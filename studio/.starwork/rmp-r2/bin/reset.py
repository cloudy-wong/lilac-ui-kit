#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""重置：把 run/ 归零。

两种范围
  --scope work （默认）重置本轮工作状态
      清 history/、records.jsonl、ledger.jsonl、index.json、history.md
      轮次归 0，重建 r000 与索引
      保留 prompt.json / schema.json / output-spec.json / criteria.json

  --scope all         重置到出厂模板（换新需求时用）
      在 work 之上，再把配置回默认：
        schema.json      ← 内置默认五槽位表
        output-spec.json / criteria.json / criteria.lock.json  ← 删除
        prompt.json      ← 最小合法模板（占位内容待替换）
      换新需求 = 复制一份文件夹后跑这个；或原地跑它开新需求

用法
  python reset.py                          # 只重置工作状态
  python reset.py --scope all              # 回出厂模板
  python reset.py --dry-run --scope all    # 只看会删什么
  python reset.py --from <slug|目录>        # 装入配置（先找 output/<slug>，再找 samples/<slug>）
  python reset.py 新提示词.json [新槽位表.json]
  python reset.py --scope all --force       # run/ 有活跃状态时清空需显式确认
退出码  0=已重置  2=输入错误  3=拒绝（有别的会话在跑）
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import config as configmod
import index as indexmod
import invariant as invariantmod
import schema as schemamod
import session as sessionmod
import spec as specmod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
PROMPT = RUN / "prompt.json"
SCHEMA = RUN / "schema.json"
HISTORY = RUN / "history"

STATE_FILES = ["records.jsonl", "ledger.jsonl", "index.json", "history.md", "p0.pending", "cost.json", "cost.pause"]
CONFIG_FILES = ["output-spec.json", "criteria.json", "criteria.lock.json", "cost-limits.json"]

TEMPLATE = {
    "meta": {"id": "template", "round": 0, "lang": "zh"},
    "slots": {
        "Task": {"text": "（在此写任务描述，可含 {变量}）"},
        "Inputs": {"vars": {}},
        "Procedure": {
            "steps": [
                {"id": "s1", "text": "（在此写步骤）", "uses": [], "produces": ["out.result"]}
            ]
        },
        "Output": {"schema": {"result": {"type": "text", "desc": "（在此写输出说明）"}}},
        "Checks": {"rules": ["（在此写约束）"]},
    },
}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def main(argv: list) -> None:
    args = argv[1:]
    scope = "work"
    dry = False
    force = False
    example = None  # 兼容旧参数名，统一指向 output/ 下的一个会话目录
    positional: list = []
    i = 0
    while i < len(args):
        a = args[i]
        if a == "--force":
            force = True
            i += 1
        elif a == "--scope" and i + 1 < len(args):
            scope = args[i + 1]
            i += 2
        elif a.startswith("--scope="):
            scope = a.split("=", 1)[1]
            i += 1
        elif a == "--from" and i + 1 < len(args):
            example = args[i + 1]
            i += 2
        elif a.startswith("--from="):
            example = a.split("=", 1)[1]
            i += 1
        elif a == "--example" and i + 1 < len(args):
            example = args[i + 1]
            i += 2
        elif a == "--dry-run":
            dry = True
            i += 1
        elif a.startswith("--"):
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return
        else:
            positional.append(a)
            i += 1

    if scope not in ("work", "all"):
        emit({"ok": False, "error": "--scope 只能是 work 或 all"}, 2)
        return
    if len(positional) > 2:
        emit({"ok": False, "error": "最多两个位置参数：提示词.json [槽位表.json]"}, 2)
        return
    if example is not None:
        ref = Path(example)
        if not ref.is_absolute() and not ref.is_dir():
            # 先找 output/<slug>，再找 samples/<slug>（samples 是随仓库分发的参考）
            for base in (ROOT / "output", ROOT / "samples"):
                cand = base / example
                if cand.is_dir():
                    ref = cand
                    break
        if not ref.is_dir():
            names = []
            for base in (ROOT / "output", ROOT / "samples"):
                if base.exists():
                    names += sorted(p.name for p in base.glob("*/") if p.is_dir())
            emit({"ok": False, "error": f"没有配置目录 {example}", "available": names}, 2)
            return
        if scope == "all":
            emit({"ok": False, "error": "--from 与 --scope all 互斥：被引用的目录本身就是一套配置"}, 2)
            return
        example = str(ref)

    plan: list = [f"清空 {RUN.name}/history/ 并重建 r000", "轮次归 0"]
    plan += [f"删除 run/{f}" for f in STATE_FILES if (RUN / f).exists()]
    if scope == "all":
        plan.append("schema.json ← 内置默认槽位表")
        plan += [f"删除 run/{f}" for f in CONFIG_FILES if (RUN / f).exists()]
        if not positional:
            plan.append("prompt.json ← 最小合法模板")
    if positional:
        plan.append(f"prompt.json ← {positional[0]}")
    if len(positional) > 1:
        plan.append(f"schema.json ← {positional[1]}")
    if example:
        plan.append(f"从 {example} 装入 prompt / schema / output-spec / criteria")

    if dry:
        emit({"ok": True, "dry_run": True, "scope": scope, "plan": plan})
        return

    # 并发闸：全清会把别的会话正在用的 run/ 抹掉，必须显式 --force
    if scope == "all" and not force:
        st = sessionmod.active_state()
        if st["active"]:
            emit(
                {
                    "ok": False,
                    "error": "run/ 有活跃状态，reset --scope all 需要 --force",
                    "active": st,
                    "hint": "先确认没有别的会话在使用这个 run/；确要清空再加 --force",
                },
                3,
            )
            return

    if not SCHEMA.exists():
        schemamod.emit_default(SCHEMA)

    # 装入引用的会话配置（先于位置参数，位置参数优先）
    if example:
        src = Path(example)
        for f in ("prompt.json", "schema.json", "output-spec.json", "criteria.json"):
            if (src / f).exists():
                (RUN / f).write_text((src / f).read_text(encoding="utf-8"), encoding="utf-8")

    # 位置参数优先
    if positional:
        try:
            data = json.loads(Path(positional[0]).read_text(encoding="utf-8"))
            PROMPT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            if len(positional) > 1:
                sd = json.loads(Path(positional[1]).read_text(encoding="utf-8"))
                SCHEMA.write_text(json.dumps(sd, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        except (FileNotFoundError, json.JSONDecodeError) as exc:
            emit({"ok": False, "error": str(exc)}, 2)
            return

    if scope == "all":
        if len(positional) < 2:
            schemamod.emit_default(SCHEMA)
        if not positional:
            PROMPT.write_text(json.dumps(TEMPLATE, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        for f in CONFIG_FILES:
            (RUN / f).unlink(missing_ok=True)
        # 回出厂模板 = 新会话，身份作废
        sessionmod.clear()

    sch, err = schemamod.load()
    if err:
        emit({"ok": False, "error": err}, 2)
        return
    configmod.ensure()
    if not invariantmod.INV.exists():
        invariantmod.save(dict(invariantmod.DEFAULT))
    probs = schemamod.problems(sch)
    if probs:
        emit({"ok": False, "error": "槽位表自身不合法", "problems": probs}, 2)
        return

    p = json.loads(PROMPT.read_text(encoding="utf-8"))
    p.setdefault("meta", {})["round"] = 0
    PROMPT.write_text(json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    for f in STATE_FILES:
        (RUN / f).unlink(missing_ok=True)
    if HISTORY.exists():
        shutil.rmtree(HISTORY)
    HISTORY.mkdir(parents=True)
    (HISTORY / "r000.json").write_text(
        json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    idx = indexmod.build(p, sch)
    (RUN / "index.json").write_text(
        json.dumps(idx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    locked = None
    if (RUN / "criteria.json").exists():
        crit = json.loads((RUN / "criteria.json").read_text(encoding="utf-8"))
        # reset 只是重新加锁，不代表用户确认判据：不要顺手把临时判据转正
        locked = specmod.freeze(crit, 0, confirm=False)

    nxt = (
        ["第 0 步：写 run/output-spec.json → bin/spec.py derive → freeze",
         "然后出 P₀ 并停下给人看"]
        if scope == "all" or not (RUN / "criteria.json").exists()
        else ["直接出 P₀ 或继续迭代"]
    )

    emit(
        {
            "ok": True,
            "scope": scope,
            "round": 0,
            "slots": schemamod.slot_names(sch),
            "canonical_hash": idx["canonical_hash"],
            "criteria_lock": locked,
            "plan": plan,
            "authorized_read": example,
            "session": sessionmod.load(),
            "next": nxt,
        }
    )


if __name__ == "__main__":
    main(sys.argv)
