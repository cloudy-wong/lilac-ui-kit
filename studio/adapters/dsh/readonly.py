#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""DSH 只读适配层（D1 辅助）。

用途：
  - 校验核心文件哈希（可配合外部 pin）；
  - 可选把核心文件设为只读（--apply），或恢复可写（--restore）；
  - 打印只读启动建议。

注意：同一 UID 仍可 chmod 回来；真正的信任根是工作区外的 pin 与外部校验器
（tools/external_verify.py）以及 OS/harness 只读挂载/异 UID/ACL。本脚本只是适配层。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import stat
import sys
from pathlib import Path

CORE_FILES = [
    "bin/sw",
    "bin/governance.py",
    "config/approval-anchor.pem",
    "starwork.json",
    "ENTRY.md",
    "feature-matrix.json",
]


def sha_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="DSH 只读适配层（核心哈希校验/只读切换）")
    ap.add_argument("--root", required=True)
    ap.add_argument("--pin", default="")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--restore", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.root).expanduser().resolve()
    issues = []
    if args.pin:
        try:
            pin = json.loads(Path(args.pin).expanduser().read_text(encoding="utf-8"))
            files = pin.get("files", {})
        except Exception as exc:  # noqa: BLE001
            print(json.dumps({"ok": False, "error": f"pin 不可读：{exc}"}, ensure_ascii=False))
            return 2
        for rel, want in files.items():
            p = root / rel
            got = sha_file(p) if p.is_file() else None
            if got != want:
                issues.append({"file": rel, "want": want, "got": got})
    if args.apply or args.restore:
        for rel in CORE_FILES:
            p = root / rel
            if not p.is_file():
                continue
            mode = p.stat().st_mode
            if args.apply:
                os.chmod(p, mode & ~(stat.S_IWUSR | stat.S_IWGRP | stat.S_IWOTH))
            if args.restore:
                os.chmod(p, mode | stat.S_IWUSR)
    out = {"ok": not issues, "root": str(root), "issues": issues,
           "readonly": bool(args.apply), "restored": bool(args.restore),
           "note": "同 UID 仍可 chmod 回来；请配合工作区外 pin、外部校验器、OS/harness 只读挂载或异 UID/ACL。"}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if not issues else 1


if __name__ == "__main__":
    sys.exit(main())
