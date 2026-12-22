#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把每轮评审记录聚合成可比的质量标量 E。

E(P) = Σ_{d∈stop_set} w_d · v_d  /  Σ_{d∈stop_set} w_d

- stop_set = criteria.json 里 provisional=false 的判据（v2 §9：临时判据不进停机集）
- v_d ∈ {0,1}，取该判据在本轮或最近一次**仍然有效**的判据
- "有效"= 该判据支撑的槽位内容自记录那轮起未变（内容哈希相同）。这就是
  §3 内容寻址记忆的最小可用形态：没变就不用重判，分数沿用。

记录 schema（rec.py append --kind record）：
  {"round":1, "cid":"c3", "level":"C2", "slot":"Output", "span":"issues",
   "verdict":"pass|fail", "d":"unproduced", "code":"C1...", "msg":"..."}
  cid 必填；缺 cid 的行视为未归类，不计入 E。

用法
  python score.py                 # 算当前（最大轮次）的 E，只打印
  python score.py --write         # 同时把分数事件写进 ledger.jsonl
  python score.py --round 3       # 算第 3 轮的 E
退出码  0=正常  1=覆盖率不足  2=输入错误  3=P0 未确认  4=成本守卫暂停
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import config as configmod
import schema as schemamod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
CRITERIA = RUN / "criteria.json"
RECORDS = RUN / "records.jsonl"
LEDGER = RUN / "ledger.jsonl"
HISTORY = RUN / "history"

PASS_WORDS = {"pass", "ok", "true", "1"}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def canon(o) -> str:
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def sha(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]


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


def snapshot(round_n: int) -> dict | None:
    path = HISTORY / f"r{round_n:03d}.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def slot_hashes(p: dict) -> dict:
    out = {}
    for name, value in (p.get("slots") or {}).items():
        out[name] = sha(canon(value))
    return out


def support_slots(criterion: dict, record: dict | None) -> set:
    """一位判据读哪些槽位。criteria 的 support 优先，否则退回记录里的 slot，最后是全部。"""
    sup = criterion.get("support")
    if isinstance(sup, list) and sup:
        return set(sup)
    if record and isinstance(record.get("slot"), str) and record["slot"]:
        return {record["slot"]}
    return set((snapshot(0) or {}).get("slots", {}))


def verdict_to_score(value) -> float | None:
    if isinstance(value, (int, float)):
        return 1.0 if value >= 1 else 0.0
    s = str(value or "").strip().lower()
    if s in PASS_WORDS:
        return 1.0
    if s in {"fail", "reject", "rejected", "false", "0"}:
        return 0.0
    return None


def compute(round_n: int | None = None) -> dict:
    cfg, _ = configmod.load()
    try:
        criteria = json.loads(CRITERIA.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError) as exc:
        return {"ok": False, "error": f"读不到判据：{exc}"}

    cs = criteria.get("criteria", [])
    stop_set = [c for c in cs if not c.get("provisional")]

    records = [r for r in read_jsonl(RECORDS) if r.get("cid")]
    unclassified = len(read_jsonl(RECORDS)) - len(records)
    if round_n is None:
        round_n = max([int(r.get("round", 0)) for r in records], default=0)

    if not stop_set:
        return {
            "ok": False,
            "error": "停机集为空：判据全是临时判据（provisional=true）",
            "hint": "先 spec.py freeze（冻结=用户确认，会把临时判据转正），再记录评审并 score.py --write",
            "round": round_n,
            "criteria": len(cs),
            "stop_set": 0,
            "excluded_provisional": len(cs),
        }

    cur = snapshot(round_n)
    cur_hashes = slot_hashes(cur) if cur else {}

    rows = []
    covered_w = 0.0
    weighted = 0.0
    total_w = 0.0
    missing = []
    carried = 0

    for c in stop_set:
        cid = c.get("id")
        w = float(c.get("weight", 0) or 0)
        total_w += w
        mine = sorted(
            [r for r in records if r.get("cid") == cid and int(r.get("round", 0)) <= round_n],
            key=lambda r: int(r.get("round", 0)),
        )
        chosen = None
        score = None
        for r in reversed(mine):
            v = verdict_to_score(r.get("verdict"))
            if v is None:
                continue
            # 支撑槽位在记录轮与当前轮之间是否变化
            at = snapshot(int(r.get("round", 0)))
            at_hashes = slot_hashes(at) if at else {}
            slots = support_slots(c, r)
            if all(at_hashes.get(s) == cur_hashes.get(s) for s in slots if s in cur_hashes):
                chosen, score = r, v
                if int(r.get("round", 0)) != round_n:
                    carried += 1
                break

        if score is None:
            missing.append(cid)
            rows.append({"cid": cid, "name": c.get("name"), "weight": w, "verdict": None})
        else:
            covered_w += w
            weighted += w * score
            rows.append(
                {
                    "cid": cid,
                    "name": c.get("name"),
                    "weight": w,
                    "verdict": "pass" if score else "fail",
                    "from_round": int(chosen.get("round", 0)),
                    "carried": int(chosen.get("round", 0)) != round_n,
                }
            )

    E = round(weighted / covered_w, 4) if covered_w else 0.0
    coverage = round(covered_w / total_w, 4) if total_w else 0.0

    prev = None
    for ev in reversed(read_jsonl(LEDGER)):
        if ev.get("event") == "score" and int(ev.get("round", -1)) < round_n:
            prev = float(ev.get("E", 0.0))
            break

    eps = float(cfg.get("tie_epsilon", 0.02))
    delta = None if prev is None else round(E - prev, 4)
    improved = None if delta is None else delta > eps
    tie = None if delta is None else abs(delta) <= eps

    min_cov = float(cfg.get("min_coverage", 0.8))
    ok = coverage >= min_cov

    return {
        "ok": ok,
        "round": round_n,
        "E": E,
        "coverage": coverage,
        "min_coverage": min_cov,
        "prev_E": prev,
        "delta": delta,
        "improved": improved,
        "tie": tie,
        "tie_epsilon": eps,
        "criteria": len(cs),
        "stop_set": len(stop_set),
        "excluded_provisional": len(cs) - len(stop_set),
        "carried": carried,
        "missing": missing,
        "unclassified_records": unclassified,
        "rows": rows,
    }


def write_event(res: dict) -> None:
    if not res.get("ok"):
        return
    event = {
        "event": "score",
        "round": res["round"],
        "E": res["E"],
        "coverage": res["coverage"],
        "delta": res["delta"],
        "improved": res["improved"],
    }
    with LEDGER.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(event, ensure_ascii=False, sort_keys=True) + "\n")


def main(argv: list) -> None:
    write = "--write" in argv
    round_n = None
    for i, a in enumerate(argv):
        if a == "--round" and i + 1 < len(argv):
            try:
                round_n = int(argv[i + 1])
            except ValueError:
                emit({"ok": False, "error": "--round 必须是整数"}, 2)
                return

    if write and (RUN / "p0.pending").exists():
        emit(
            {
                "ok": False,
                "error": "P0 尚未确认（run/p0.pending 存在），拒绝写账",
                "hint": "先把 P0 给用户看；用户点头后运行 bin/p0_ack.py，再 --write",
            },
            3,
        )
        return

    if write and (RUN / "cost.pause").exists():
        try:
            data = json.loads((RUN / "cost.pause").read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            data = {}
        emit(
            {
                "ok": False,
                "error": "成本守卫暂停：消耗指标超限",
                "reasons": data.get("reasons", []),
                "hint": "先看 bin/cost.py show 并向用户报告风险；用户确认后跑 bin/cost.py ack",
            },
            4,
        )
        return

    res = compute(round_n)
    if not res.get("ok") and "error" in res:
        emit(res, 2)
    if write:
        write_event(res)
        res["written"] = True
    emit(res, 0 if res.get("ok") else 1)


if __name__ == "__main__":
    main(sys.argv)
