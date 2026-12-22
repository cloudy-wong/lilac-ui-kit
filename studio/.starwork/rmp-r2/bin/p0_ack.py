#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""确认 P0 —— 用户已看过 P0 并点头，解锁迭代。

P0 由 init.py 写入时落 run/p0.pending；apply.py 与 score.py --write
见到这个标记就拒绝执行。本脚本删掉标记，并把确认事件追加进 ledger.jsonl。

这样「出 P0 后必须停下给用户看」就不再是一条自觉遵守的软规则，
而是机械可验证的闸门。

用法
  python p0_ack.py            # 确认（幂等）
  python p0_ack.py --status   # 只看有没有待确认的 P0
退出码  0=已确认（或本来就不需要确认）  2=输入错误
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
PENDING = RUN / "p0.pending"
LEDGER = RUN / "ledger.jsonl"


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def main(argv: list) -> None:
    status_only = "--status" in argv

    if status_only:
        if PENDING.exists():
            try:
                data = json.loads(PENDING.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                data = {"status": "pending"}
            emit({"ok": False, "pending": True, "data": data})
        emit({"ok": True, "pending": False})
        return

    if not PENDING.exists():
        emit({"ok": True, "acknowledged": False, "already": True, "hint": "没有待确认的 P0"})
        return

    try:
        data = json.loads(PENDING.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        data = {"status": "pending"}

    PENDING.unlink()

    event = {
        "event": "p0_ack",
        "round": 0,
        "hash": data.get("canonical_hash"),
        "ts": datetime.now().astimezone().isoformat(timespec="seconds"),
    }
    with LEDGER.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(event, ensure_ascii=False, sort_keys=True) + "\n")

    emit(
        {
            "ok": True,
            "acknowledged": True,
            "data": data,
            "next": "解锁成功，可以开始迭代：apply.py --slot NAME --file patch.json",
        }
    )


if __name__ == "__main__":
    main(sys.argv)
