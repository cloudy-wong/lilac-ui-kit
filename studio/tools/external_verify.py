#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""外部校验器（D1）：不导入被校验工作区的任何代码，只按外部 pin 校验核心文件哈希。

用法：
  python3 tools/external_verify.py --root <工作区> --pin <工作区外的 pin.json>

退出码：0=一致；1=不一致或缺失；2=用法错误。
"""
from __future__ import annotations

import argparse
import hashlib
import json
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
    ap = argparse.ArgumentParser(description="外部 pin 校验 StarWork 核心文件（D1）")
    ap.add_argument("--root", required=True)
    ap.add_argument("--pin", required=True)
    args = ap.parse_args(argv)
    root = Path(args.root).expanduser().resolve()
    pin_path = Path(args.pin).expanduser()
    try:
        pin = json.loads(pin_path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        print(json.dumps({"ok": False, "error": f"pin 不可读：{exc}"}, ensure_ascii=False))
        return 2
    files = pin.get("files") if isinstance(pin, dict) else None
    if not isinstance(files, dict):
        print(json.dumps({"ok": False, "error": "pin 缺少 files"}, ensure_ascii=False))
        return 2
    mismatches = []
    for rel in sorted(set(CORE_FILES) | set(files)):
        want = files.get(rel)
        p = root / rel
        got = sha_file(p) if p.is_file() else None
        if want != got:
            mismatches.append({"file": rel, "want": want, "got": got})
    out = {"ok": not mismatches, "root": str(root), "pin": str(pin_path), "mismatches": mismatches}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if not mismatches else 1


if __name__ == "__main__":
    sys.exit(main())
