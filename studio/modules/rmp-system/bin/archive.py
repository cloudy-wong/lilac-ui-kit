#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把当前会话的产出归档到 output/<slug>/。

每个会话一个子目录，结构固定：

  output/<slug>/
    README.md          会话摘要（需求、轮次、指标、文件清单）
    report.json        指标快照（rounds / p2 / rho_C0 / 停机信息）
    prompt.json        最终提示词 P*
    schema.json        槽位表
    output-spec.json   交付物契约
    criteria.json      判据
    history.md         改稿史（由 records/ledger 折叠）
    history/r*.json    逐轮快照
    files/             --include 指定的额外文件

用法
  python archive.py --slug meeting-notes
  python archive.py --slug meeting-notes --include notes.md,run.log
  python archive.py --slug meeting-notes --dry-run
  python archive.py --slug meeting-notes --force      # 覆盖已存在目录
退出码  0=已归档  1=已存在（未覆盖）  2=输入错误
"""
from __future__ import annotations

import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

import history as historymod
import rec as recmod
import session as sessionmod
import spec as specmod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
OUT = ROOT / "output"

CONFIG_FILES = ["prompt.json", "schema.json", "output-spec.json", "criteria.json"]


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def build_report() -> dict:
    recs = recmod.read_jsonl(recmod.FILES["record"])
    ledger = recmod.read_jsonl(recmod.FILES["ledger"])
    rounds = max((int(r.get("round", 0)) for r in recs), default=0)
    c2 = [r for r in recs if r.get("level") == "C2"]
    c2_rounds = len({int(r.get("round", 0)) for r in c2})

    criteria = read_json(RUN / "criteria.json") or {}
    cs = criteria.get("criteria", [])
    total_w = sum(c.get("weight", 0) for c in cs) or 1
    mech_w = sum(c.get("weight", 0) for c in cs if c.get("judge_artifact") == "program")
    prompt = read_json(RUN / "prompt.json") or {}
    sess = sessionmod.load() or {}

    return {
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "session": {
            "slug": sess.get("slug"),
            "complexity": sess.get("complexity"),
            "max_rounds": sessionmod.k_of(sess),
        },
        "rounds": rounds,
        "records": len(recs),
        "ledger_events": len(ledger),
        "c2_calls": len(c2),
        "c2_rounds": c2_rounds,
        "p2": round(c2_rounds / rounds, 4) if rounds else 0.0,
        "criteria": {
            "count": len(cs),
            "rho_C0": round(mech_w / total_w, 4) if cs else 0.0,
            "frozen": bool(criteria.get("frozen")),
        },
        "slots": list((prompt.get("slots") or {}).keys()),
        "canonical_hash": None,
    }


def task_summary(prompt: dict) -> str:
    """从 text 角色的槽位里取第一句作为需求摘要。"""
    slots = prompt.get("slots") or {}
    for value in slots.values():
        if isinstance(value, dict) and isinstance(value.get("text"), str):
            text = " ".join(value["text"].split())
            if text:
                return text[:120]
    return "（未从槽位中提取到需求摘要）"


def render_readme(slug: str, report: dict, files: list) -> str:
    prompt = read_json(RUN / "prompt.json") or {}
    lines = [
        f"# {slug}",
        "",
        f"> 由 `bin/archive.py` 生成于 {report['generated_at']}。本目录是这次会话的完整产出，不要手改。",
        "",
        "## 需求",
        "",
        task_summary(prompt),
        "",
        "## 指标",
        "",
        "| 项 | 值 |",
        "|---|---|",
        f"| 轮次 | {report['rounds']} |",
        f"| 评审记录 | {report['records']} 条 |",
        f"| 进入 C2 的轮次占比 p2 | {report['p2']} |",
        f"| 判据数 / 机械可判占比 rho_C0 | {report['criteria']['count']} / {report['criteria']['rho_C0']} |",
        f"| 判据已冻结 | {'是' if report['criteria']['frozen'] else '否'} |",
        "",
        "## 文件",
        "",
    ]
    for name in files:
        lines.append(f"- `{name}`")
    lines.append("")
    return "\n".join(lines)


def main(argv: list) -> None:
    args = argv[1:]
    slug = None
    dry = False
    force = False
    includes: list = []
    i = 0
    while i < len(args):
        a = args[i]
        if a == "--slug" and i + 1 < len(args):
            slug = args[i + 1]
            i += 2
        elif a.startswith("--slug="):
            slug = a.split("=", 1)[1]
            i += 1
        elif a == "--include" and i + 1 < len(args):
            includes += [x.strip() for x in args[i + 1].split(",") if x.strip()]
            i += 2
        elif a == "--dry-run":
            dry = True
            i += 1
        elif a == "--force":
            force = True
            i += 1
        else:
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return

    if not slug:
        emit({"ok": False, "error": "需要 --slug NAME（本会话的子目录名）"}, 2)
        return
    if "/" in slug or "\\" in slug or slug in (".", ".."):
        emit({"ok": False, "error": "--slug 只能是单层目录名"}, 2)
        return

    # 会话边界：只能写自己那一个目录
    sess = sessionmod.load()
    cur = (sess or {}).get("slug")
    if cur and cur != slug:
        emit(
            {
                "ok": False,
                "error": f"当前会话 slug 是 {cur}，不能写入 output/{slug}/",
                "hint": "若要换会话身份，先显式执行 session.py set --slug ...",
            },
            3,
        )
        return

    if (RUN / "p0.pending").exists() and not force:
        emit(
            {
                "ok": False,
                "error": "P0 尚未确认（run/p0.pending 存在），不归档",
                "hint": "先把 P0 给用户看并运行 bin/p0_ack.py；确要归档 P0 再加 --force",
            },
            3,
        )
        return

    if (RUN / "cost.pause").exists() and not force:
        try:
            data = json.loads((RUN / "cost.pause").read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            data = {}
        emit(
            {
                "ok": False,
                "error": "成本守卫暂停：消耗指标超限，不归档",
                "reasons": data.get("reasons", []),
                "hint": "先看 bin/cost.py show 并向用户报告；用户确认后跑 bin/cost.py ack，或加 --force",
            },
            4,
        )
        return

    target = OUT / slug
    if target.exists() and not force:
        emit(
            {
                "ok": False,
                "error": f"output/{slug} 已存在",
                "hint": "换一个 slug，或加 --force 覆盖",
            },
            1,
        )
        return

    plan = [f"建立 output/{slug}/"]
    plan += [f"复制 run/{f}" for f in CONFIG_FILES if (RUN / f).exists()]
    plan.append("折叠改稿史 → history.md")
    plan.append("渲染完整改稿史 → history-full.md")
    snaps = sorted((RUN / "history").glob("r*.json")) if (RUN / "history").exists() else []
    if snaps:
        plan.append(f"复制 {len(snaps)} 个快照 → history/")
    if includes:
        plan.append(f"复制额外文件：{', '.join(includes)}")
    plan.append("写 README.md 与 report.json")

    if dry:
        emit({"ok": True, "dry_run": True, "target": str(target), "plan": plan})
        return

    target.mkdir(parents=True, exist_ok=True)

    copied: list = []
    for f in CONFIG_FILES:
        src = RUN / f
        if src.exists():
            shutil.copy2(src, target / f)
            copied.append(f)

    hist_text = recmod.render_history()
    (target / "history.md").write_text(hist_text, encoding="utf-8")
    copied.append("history.md")

    full_text = historymod.render_full()
    (target / "history-full.md").write_text(full_text, encoding="utf-8")
    copied.append("history-full.md")

    if snaps:
        hdir = target / "history"
        hdir.mkdir(exist_ok=True)
        for s in snaps:
            shutil.copy2(s, hdir / s.name)
        copied.append(f"history/ （{len(snaps)} 个快照）")

    if includes:
        fdir = target / "files"
        fdir.mkdir(exist_ok=True)
        for name in includes:
            src = Path(name)
            if not src.is_absolute():
                src = ROOT / name
            if not src.exists():
                emit({"ok": False, "error": f"找不到要归档的文件：{name}"}, 2)
                return
            shutil.copy2(src, fdir / src.name)
            copied.append(f"files/{src.name}")

    report = build_report()
    prompt = read_json(RUN / "prompt.json") or {}
    import index as indexmod

    report["canonical_hash"] = indexmod.sha(indexmod.canon(prompt)) if prompt else None
    (target / "report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    files = copied + ["report.json", "README.md"]
    (target / "README.md").write_text(render_readme(slug, report, files), encoding="utf-8")

    if not cur:
        sessionmod.set_session(slug, "normal")

    emit(
        {
            "ok": True,
            "archived_to": str(target),
            "files": files,
            "report": report,
            "next": "本次会话的产出已集中，run/ 仍保留工作状态",
        }
    )


if __name__ == "__main__":
    main(sys.argv)
