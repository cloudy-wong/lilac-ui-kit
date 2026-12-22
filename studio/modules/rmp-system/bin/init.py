#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""写入初稿 P0 —— 唯一允许整篇生成的一步。

权限矩阵要求 agent 不直接编辑 run/*.json，所以 P0 由本脚本代写：
校验（C0/C1 + 不变式）→ 落 prompt.json → 落 history/r000.json → 重建索引。

用法
  python init.py --file p0.json
  python init.py --json '{"slots":{...}}'
  python init.py --force            # 已有非零轮次时强制重写
退出码  0=已写入  1=被校验拒绝  2=输入错误  3=判据缺失
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

import check
import index as indexmod
import invariant as invariantmod
import schema as schemamod
import session as sessionmod
import spec as specmod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
PROMPT = RUN / "prompt.json"
HISTORY = RUN / "history"
INDEX = RUN / "index.json"
PENDING = RUN / "p0.pending"


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def write_p0(candidate: dict, sch: dict, force: bool = False) -> dict:
    """校验并写入 P0。返回结果字典（不抛异常）。"""
    res = check.validate(candidate, sch)
    if not res["ok"]:
        return {"ok": False, "level": res["level"], "rejects": res["rejects"],
                "hint": "初稿没过机械门，未写入。"}

    if PROMPT.exists() and not force:
        try:
            cur = json.loads(PROMPT.read_text(encoding="utf-8"))
            if int(cur.get("meta", {}).get("round", 0)) > 0:
                return {"ok": False, "level": "ROUND",
                        "error": f"当前已是第 {cur['meta']['round']} 轮，P0 只用于开新会话",
                        "hint": "确认要覆盖就加 --force，或先 reset.py --scope all"}
        except (json.JSONDecodeError, KeyError):
            pass

    prompt = json.loads(json.dumps(candidate))
    prompt.setdefault("meta", {})["round"] = 0
    PROMPT.parent.mkdir(parents=True, exist_ok=True)
    PROMPT.write_text(json.dumps(prompt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    HISTORY.mkdir(parents=True, exist_ok=True)
    (HISTORY / "r000.json").write_text(
        json.dumps(prompt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    idx = indexmod.build(prompt, sch)
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    PENDING.write_text(
        json.dumps(
            {
                "status": "pending",
                "round": 0,
                "canonical_hash": idx["canonical_hash"],
                "slug": sessionmod.current_slug(),
                "created_at": datetime.now().astimezone().isoformat(timespec="seconds"),
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    return {
        "ok": True,
        "round": 0,
        "canonical_hash": idx["canonical_hash"],
        "pending": True,
        "warnings": res.get("warnings", []),
        "invariants": invariantmod.evaluate(prompt, sch),
        "next": "P0 已写入并锁住迭代。现在必须停下：把 P0 给用户看；用户点头后跑 bin/p0_ack.py 解锁",
    }


def main(argv: list) -> None:
    sch, err = schemamod.load()
    if err:
        emit({"ok": False, "error": err}, 2)
        return

    audit = specmod.audit(*[specmod.read_json(p)[0] for p in (specmod.SPEC, specmod.CRITERIA)])
    if audit["verdict"] == "REFUSE":
        emit({"ok": False, "level": "CRITERIA", "error": "判据未成形（REFUSE），不该出 P0",
              "audit": audit}, 3)
        return

    candidate = None
    force = "--force" in argv
    i = 1
    while i < len(argv):
        a = argv[i]
        if a == "--file" and i + 1 < len(argv):
            try:
                candidate = json.loads(Path(argv[i + 1]).read_text(encoding="utf-8"))
            except (FileNotFoundError, json.JSONDecodeError) as exc:
                emit({"ok": False, "error": str(exc)}, 2)
            i += 2
        elif a == "--json" and i + 1 < len(argv):
            try:
                candidate = json.loads(argv[i + 1])
            except json.JSONDecodeError as exc:
                emit({"ok": False, "error": f"JSON 语法错误：{exc}"}, 2)
            i += 2
        elif a == "--force":
            i += 1
        else:
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return

    if not isinstance(candidate, dict):
        emit({"ok": False, "error": "需要 --file 或 --json 提供完整提示词"}, 2)
        return

    res = write_p0(candidate, sch, force)
    emit(res, 0 if res["ok"] else 1)


if __name__ == "__main__":
    main(sys.argv)
