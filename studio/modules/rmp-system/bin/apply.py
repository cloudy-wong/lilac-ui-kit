#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""应用一个局部补丁：只替换一个槽位，落盘前先过 C0/C1。

补丁粒度 = 槽位，|I(s)| ≤ 1 由构造保证。整篇重写被拒绝。
槽位名必须已在 run/schema.json 声明；改结构要显式改 schema.json（那是宏观编辑）。

用法
  python apply.py --slot Procedure --file new_slot.json
  python apply.py --slot Procedure --json '{"steps":[...]}'
  python apply.py --schema S.json --slot Steps --file new.json
退出码  0=已写入  1=被机械门拒绝（未写入）  2=用法错误  3=P0 未确认
        4=成本守卫暂停（写盘前用候选 P 自动检查，不依赖 agent 跑 cost.py check）
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import check
import cost as costmod
import invariant as invariantmod
import schema as schemamod
import spec as specmod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
PROMPT = RUN / "prompt.json"
HISTORY = RUN / "history"
PENDING = RUN / "p0.pending"
COST_PAUSE = RUN / "cost.pause"


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def main(argv: list) -> None:
    args = argv[1:]
    slot = None
    payload = None
    schema_path = None
    i = 0
    while i < len(args):
        a = args[i]
        if a == "--slot" and i + 1 < len(args):
            slot = args[i + 1]
            i += 2
        elif a == "--schema" and i + 1 < len(args):
            schema_path = Path(args[i + 1])
            i += 2
        elif a == "--file" and i + 1 < len(args):
            payload = json.loads(Path(args[i + 1]).read_text(encoding="utf-8"))
            i += 2
        elif a == "--json" and i + 1 < len(args):
            payload = json.loads(args[i + 1])
            i += 2
        else:
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return

    if slot is None or payload is None:
        emit({"ok": False, "error": "需要 --slot 与 --file/--json"}, 2)
        return

    # P0 硬闸：P0 没交给用户确认之前，禁止进入迭代
    if PENDING.exists():
        emit(
            {
                "ok": False,
                "applied": False,
                "error": "P0 尚未确认（run/p0.pending 存在），拒绝迭代",
                "hint": "先把 P0 给用户看；用户点头后运行 bin/p0_ack.py，再 apply",
            },
            3,
        )
        return

    # 成本闸：消耗指标超限时暂停，先让用户看风险
    if COST_PAUSE.exists():
        try:
            data = json.loads(COST_PAUSE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            data = {}
        emit(
            {
                "ok": False,
                "applied": False,
                "error": "成本守卫暂停：消耗指标超限",
                "reasons": data.get("reasons", []),
                "hint": "先看 bin/cost.py show 并向用户报告风险；用户确认后跑 bin/cost.py ack",
            },
            4,
        )
        return

    sch, err = schemamod.load(schema_path)
    if err:
        emit({"ok": False, "error": err}, 2)
        return

    # 判据冻结检查：run 内不许改判据，否则停机条件失去可比性
    drift = specmod.drift()
    if drift and "--accept-criteria-change" not in argv:
        emit(
            {
                "ok": False,
                "applied": False,
                "error": "判据与冻结锁不一致（criteria.json 被改动）",
                "drift_hash": drift,
                "hint": "判据是停机判据的基准，run 内不可改。确需修改请显式加 --accept-criteria-change，并重跑 spec.py freeze。",
            },
            3,
        )
        return

    declared = schemamod.slot_names(sch)
    if slot not in declared:
        emit(
            {
                "ok": False,
                "error": f"槽位 {slot} 未在槽位表声明",
                "declared": declared,
                "hint": "改结构请直接改 run/schema.json（属宏观编辑，需全量校准）",
            },
            2,
        )
        return

    try:
        p = json.loads(PROMPT.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError) as exc:
        emit({"ok": False, "error": str(exc)}, 2)
        return

    cand = json.loads(json.dumps(p))
    cand["slots"][slot] = payload
    res = check.validate(cand, sch)

    if not res["ok"]:
        emit(
            {
                "ok": False,
                "applied": False,
                "level": res["level"],
                "rejects": res["rejects"],
                "hint": "被机械门拒绝，未写入。修正后重试。",
            },
            1,
        )
        return

    # 回归检测：改前成立、改后不成立的不变式 → 否决本轮（v2 §10）
    bad = invariantmod.regress(p, cand, sch)
    if bad:
        emit(
            {
                "ok": False,
                "applied": False,
                "level": "REGRESS",
                "regressions": bad,
                "hint": "破坏了既有不变式，未写入。要么改回，要么先显式修改 run/invariants.json。",
            },
            1,
        )
        return

    nxt = int(cand.get("meta", {}).get("round", 0)) + 1
    cand.setdefault("meta", {})["round"] = nxt

    # 成本闸：写盘前自动用候选 P 算一次（不依赖 agent 记得跑 cost.py check）。
    # 超限直接退出 4 并落 run/cost.pause；agent 必须停手向用户报告，ack 后才放行。
    cost_res = costmod.evaluate(cand, sch)
    costmod.persist(cost_res)
    if cost_res["status"] == "pause":
        emit(
            {
                "ok": False,
                "applied": False,
                "error": "成本守卫暂停：本次写盘会把消耗推过阈值",
                "reasons": cost_res["reasons"],
                "surge": {
                    k: cost_res["metrics"][k]
                    for k in ("prompt_chars", "prompt_growth", "payload_ratio")
                },
                "hint": "已自动检查（apply 写盘前）。停手：把 reasons / surge 告知用户，问是否继续；用户同意后跑 bin/cost.py ack 再重试。",
            },
            4,
        )
        return

    if not HISTORY.exists():
        HISTORY.mkdir(parents=True)
    if not sorted(HISTORY.glob("r*.json")):
        (HISTORY / "r000.json").write_text(
            json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    snap = HISTORY / f"r{nxt:03d}.json"
    snap.write_text(json.dumps(cand, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PROMPT.write_text(json.dumps(cand, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    emit(
        {
            "ok": True,
            "applied": True,
            "round": nxt,
            "slot": slot,
            "role": schemamod.role_of(sch, slot),
            "snapshot": str(snap),
            "warnings": res["warnings"],
            "cost": {
                "status": cost_res["status"],
                "warnings": cost_res["warnings"],
                "acked": bool(cost_res.get("acked")),
            },
            "next": "运行 index.py 重建索引，再用 diff.py 看载荷边界",
        }
    )


if __name__ == "__main__":
    main(sys.argv)
