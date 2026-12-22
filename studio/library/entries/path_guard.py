#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""自建代码库条目：路径隔离守卫（stdlib only）。

用途：确认目标路径位于授权根目录内，防止项目/工作区之间的越界读取或修改。
"""
from __future__ import annotations

from pathlib import Path


def is_within(root: Path, target: Path) -> bool:
    root = Path(root).resolve()
    target = Path(target).resolve()
    return target == root or root in target.parents


def safe_join(root: Path, *parts: str) -> Path:
    root = Path(root).resolve()
    target = (root / Path(*parts)).resolve()
    if not is_within(root, target):
        raise ValueError("目标路径越出授权根目录")
    return target


if __name__ == "__main__":
    import json
    import sys

    if len(sys.argv) < 3:
        print(json.dumps({"error": "用法：path_guard.py <root> <target>", "ok": False}))
        raise SystemExit(2)
    ok = is_within(Path(sys.argv[1]), Path(sys.argv[2]))
    print(json.dumps({"ok": ok, "root": sys.argv[1], "target": sys.argv[2]}, ensure_ascii=False))
    raise SystemExit(0 if ok else 1)
