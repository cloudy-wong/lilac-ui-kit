#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""账本与记录：只追加（O(N)），终局 fold 一次。

  ledger.jsonl   改稿事件流（谁在第几轮改了哪个槽位，哈希前后）
  records.jsonl  评审记录 r_n = (round, level, slot, span, d, verdict, dh, claim, code, msg)

命令
  python rec.py append --kind record|ledger --json '{...}'
  python rec.py append --kind record --file row.json
  python rec.py stats                      # 轮数、C2 触发率 p2、否决分布
  python rec.py fold [--out run/history.md]# 渲染改稿史（只在终局跑一次）
退出码  0=正常  2=用法/输入错误
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
FILES = {"record": RUN / "records.jsonl", "ledger": RUN / "ledger.jsonl"}
FAIL_VERDICTS = {"fail", "reject", "rejected"}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def read_jsonl(path: Path) -> list:
    if not path.exists():
        return []
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return rows


def cmd_append(argv: list) -> None:
    kind = None
    row = None
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--kind" and i + 1 < len(argv):
            kind = argv[i + 1]
            i += 2
        elif a == "--json" and i + 1 < len(argv):
            row = json.loads(argv[i + 1])
            i += 2
        elif a == "--file" and i + 1 < len(argv):
            row = json.loads(Path(argv[i + 1]).read_text(encoding="utf-8"))
            i += 2
        else:
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return

    if kind not in FILES:
        emit({"ok": False, "error": "需要 --kind record|ledger"}, 2)
        return
    if not isinstance(row, dict):
        emit({"ok": False, "error": "需要 --json '{...}' 或 --file"}, 2)
        return

    path = FILES[kind]
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
    emit({"ok": True, "kind": kind, "file": str(path), "total": len(read_jsonl(path))})


def cmd_stats(argv: list) -> None:
    recs = read_jsonl(FILES["record"])
    led = read_jsonl(FILES["ledger"])
    rounds = max((int(r.get("round", 0)) for r in recs), default=0)
    c2 = [r for r in recs if r.get("level") == "C2"]
    # p2 定义为「进入 C2 的轮次占比」，一轮内多次 C2 只计一次
    rounds_with_c2 = len({int(r.get("round", 0)) for r in c2})
    codes = Counter(r.get("code", "?") for r in recs if r.get("code"))
    fails = [r for r in recs if str(r.get("verdict", "")).lower() in FAIL_VERDICTS]
    emit(
        {
            "rounds": rounds,
            "records": len(recs),
            "ledger_events": len(led),
            "c2_calls": len(c2),
            "c2_rounds": rounds_with_c2,
            "p2": round(rounds_with_c2 / rounds, 4) if rounds else 0.0,
            "c2_per_round": round(len(c2) / rounds, 4) if rounds else 0.0,
            "fails": len(fails),
            "reject_codes": dict(codes.most_common()),
            "targets": {"p2_should_be": "显著小于 1", "records_growth": "O(N)，不重渲染"},
        }
    )


def render_history() -> str:
    """把 records.jsonl 与 ledger.jsonl 折叠成改稿史文本（纯函数，供 archive.py 复用）。"""
    recs = read_jsonl(FILES["record"])
    led = read_jsonl(FILES["ledger"])

    by_round: dict = {}
    for r in recs:
        if str(r.get("verdict", "")).lower() not in FAIL_VERDICTS:
            continue
        by_round.setdefault(int(r.get("round", 0)), []).append(r)

    lines = ["# 改稿史", "", "> 由 records.jsonl 与 ledger.jsonl 折叠生成，仅记录未通过项。", ""]
    for rnd in sorted(by_round):
        lines.append(f"## 第 {rnd} 轮")
        lines.append("")
        for r in by_round[rnd]:
            slot = r.get("slot", "?")
            span = r.get("span", "")
            loc = f"`{slot}`" + (f" / `{span}`" if span else "")
            level = r.get("level", "?")
            code = r.get("code", "")
            dim = r.get("d", "")
            claim = r.get("claim")
            cdir = f"（声称 {claim.get('d', '')}{'↑' if claim.get('dir') in ('up', '↑') else '↓'}）" if isinstance(claim, dict) else ""
            msg = r.get("msg", "")
            tags = " · ".join(x for x in [level, dim, code] if x)
            lines.append(f"- {loc} — [{tags}] {msg}{cdir}")
        lines.append("")

    for ev in led:
        if ev.get("event") == "apply":
            lines.append(
                f"> 第 {ev.get('round')} 轮应用：`{ev.get('slot')}` {ev.get('dh_before')} → {ev.get('dh_after')}"
            )
    lines.append("")
    return "\n".join(lines)


def cmd_fold(argv: list) -> None:
    out = None
    for i, a in enumerate(argv):
        if a == "--out" and i + 1 < len(argv):
            out = Path(argv[i + 1])
    text = render_history()
    if out:
        out.write_text(text, encoding="utf-8")
        emit({"ok": True, "out": str(out)})
        return
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(text + "\n")


def main(argv: list) -> None:
    if len(argv) < 2:
        emit({"ok": False, "error": "用法：rec.py append|stats|fold"}, 2)
        return
    cmd, rest = argv[1], argv[2:]
    if cmd == "append":
        cmd_append(rest)
    elif cmd == "stats":
        cmd_stats(rest)
    elif cmd == "fold":
        cmd_fold(rest)
    else:
        emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
