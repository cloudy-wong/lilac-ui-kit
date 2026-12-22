#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""索引 ℳ —— 可增量维护的地址表 + 往返校验。

地址粒度：槽位名 / 步骤 id（不做字符偏移，canonical 序列化下偏移不稳定）。
槽位名与数量取自 run/schema.json，代码不假设具体名字。

用法
  python index.py             生成 run/index.json
  python index.py --verify    只校验
退出码  0=一致  1=索引失效  2=输入错误
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import schema as schemamod

ROOT = Path(__file__).resolve().parent.parent
PROMPT = ROOT / "run" / "prompt.json"
INDEX = ROOT / "run" / "index.json"


def canon(o) -> str:
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]


def build(p: dict, sch: dict) -> dict:
    deps = schemamod.deps(sch)
    slots = {}
    for name in schemamod.slot_names(sch):
        if name not in p["slots"]:
            continue
        c = canon(p["slots"][name])
        role = schemamod.role_of(sch, name)
        slots[name] = {
            "role": role,
            "hash": sha(c),
            "chars": len(c),
            "deps": deps[name],
            "addresses": [st["id"] for st in p["slots"][name]["steps"]] if role == "procedure" else [],
        }
    return {
        "v": 2,
        "generator": "bin/index.py",
        "canonical": canon(p),
        "canonical_hash": sha(canon(p)),
        "slots": slots,
        "deps": deps,
    }


def verify(p: dict, idx: dict, sch: dict) -> list:
    problems = []
    if canon(p) != idx.get("canonical"):
        problems.append({"code": "M.STALE", "span": "$", "msg": "canonical 不一致"})
    for name in schemamod.slot_names(sch):
        if name not in p["slots"]:
            continue
        got = idx.get("slots", {}).get(name, {}).get("hash")
        if got != sha(canon(p["slots"][name])):
            problems.append({"code": "M.STALE", "span": f"slots.{name}", "msg": f"槽位哈希不一致（索引 {got}）"})
    if idx.get("deps") != schemamod.deps(sch):
        problems.append({"code": "M.DEPS", "span": "$", "msg": "耦合图与当前 schema 不一致，需重建"})
    return problems


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def main(argv: list) -> None:
    verify_only = "--verify" in argv
    schema_path = None
    for i, a in enumerate(argv):
        if a == "--schema" and i + 1 < len(argv):
            schema_path = Path(argv[i + 1])
    sch, err = schemamod.load(schema_path)
    if err:
        emit({"ok": False, "error": err}, 2)
        return
    try:
        p = json.loads(PROMPT.read_text(encoding="utf-8"))
    except FileNotFoundError:
        emit({"ok": False, "error": f"找不到 {PROMPT}"}, 2)
        return
    except json.JSONDecodeError as exc:
        emit({"ok": False, "error": f"JSON 语法错误：{exc}"}, 2)
        return

    if verify_only:
        if not INDEX.exists():
            emit({"ok": False, "error": "索引不存在，先运行 index.py"}, 1)
            return
        idx = json.loads(INDEX.read_text(encoding="utf-8"))
        probs = verify(p, idx, sch)
        emit({"ok": not probs, "problems": probs}, 0 if not probs else 1)
        return

    idx = build(p, sch)
    probs = verify(p, idx, sch)
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    emit(
        {
            "ok": not probs,
            "index": str(INDEX),
            "canonical_hash": idx["canonical_hash"],
            "slots": {k: v["hash"] for k, v in idx["slots"].items()},
            "problems": probs,
        }
    )


if __name__ == "__main__":
    main(sys.argv)
