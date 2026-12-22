#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""成本守卫：用可观测的代理指标判断消耗是否异常，必要时暂停并提醒用户。

RMP 的脚本本身 0 token，看不到模型的真实 token 数；这里用每轮都能拿到的代理：
  prompt_chars      当前 P 的 canonical 字符数（每轮上下文的大头）
  prompt_growth     相对上一轮快照的增幅
  payload_ratio     本轮载荷 / 全文（diff.py 的口径，越接近 1 越贵）
  p2                进入 C2 的轮次占比（模型评审的触发率）
  records_per_round 每轮评审记录数
  no_improve_streak 连续无改善轮数（来自 ledger 的 score 事件）
  usage_tokens      模型上报的 token 合计（可选；来自 cost.py record）

超限时落 run/cost.pause；apply.py / score.py --write / archive.py 见到它就拒绝，
直到用户确认后跑 cost.py ack。apply.py 写盘前还会用候选 P 自动再算一次
（compute(target)），超限直接退出 4——这条不依赖 agent 记得跑 check。
真实 token 需要 harness 用 cost.py record 写入。

用法
  python cost.py check                 # 计算并落 run/cost.json；超限则落 run/cost.pause
  python cost.py show                  # 看当前成本状态
  python cost.py record --input N --output N [--cache-read N] [--cache-write N] [--round N]
  python cost.py ack                   # 用户确认风险后清除暂停
  python cost.py limits                # 看有效阈值
退出码  0=ok/warn  1=pause  2=输入错误
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

import config as configmod
import diff as diffmod
import schema as schemamod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
PROMPT = RUN / "prompt.json"
HISTORY = RUN / "history"
RECORDS = RUN / "records.jsonl"
LEDGER = RUN / "ledger.jsonl"
COST = RUN / "cost.json"
PAUSE = RUN / "cost.pause"
LIMITS = RUN / "cost-limits.json"

DEFAULT_LIMITS = {
    "prompt_chars": 8000,
    "prompt_growth": 0.5,
    "payload_ratio": 0.9,
    "p2": 0.8,
    "records_per_round": 30,
    "no_improve_streak": 2,
}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def canon(o) -> str:
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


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


def load_limits() -> dict:
    limits = dict(DEFAULT_LIMITS)
    raw = read_json(LIMITS)
    if isinstance(raw, dict):
        for k, v in raw.items():
            if k in limits and isinstance(v, (int, float)):
                limits[k] = v
    return limits


def _snapshots() -> list:
    return sorted(HISTORY.glob("r*.json")) if HISTORY.exists() else []


def _payload_ratio() -> float | None:
    snaps = _snapshots()
    if len(snaps) < 2:
        return None
    sch, err = schemamod.load()
    if err:
        return None
    try:
        prev = json.loads(snaps[-2].read_text(encoding="utf-8"))
        cur = json.loads(snaps[-1].read_text(encoding="utf-8"))
        d = diffmod.diff(prev, cur, sch)
        full = d.get("full_chars") or 0
        return round(d.get("payload_chars", 0) / full, 4) if full else None
    except (json.JSONDecodeError, KeyError):
        return None


def _prompt_growth() -> float | None:
    snaps = _snapshots()
    if len(snaps) < 2:
        return None
    try:
        prev = json.loads(snaps[-2].read_text(encoding="utf-8"))
        cur = json.loads(snaps[-1].read_text(encoding="utf-8"))
        a, b = len(canon(prev)), len(canon(cur))
        return round((b - a) / a, 4) if a else None
    except json.JSONDecodeError:
        return None


def _no_improve_streak(ledger: list) -> int:
    streak = 0
    for ev in reversed(ledger):
        if ev.get("event") != "score":
            continue
        if ev.get("improved") is False:
            streak += 1
        else:
            break
    return streak


def _usage(ledger: list) -> dict:
    total = {"input_tokens": 0, "output_tokens": 0, "cache_read": 0, "cache_write": 0}
    for ev in ledger:
        if ev.get("event") != "usage":
            continue
        for k in total:
            v = ev.get(k)
            if isinstance(v, (int, float)):
                total[k] += int(v)
    total["total_tokens"] = (
        total["input_tokens"] + total["output_tokens"]
        + total["cache_read"] + total["cache_write"]
    )
    return total


def _candidate_metrics(target: dict, sch: dict | None = None) -> dict:
    """候选 P（即将写盘的版本）的代理指标：与上一版快照对比。"""
    prev = None
    for path in reversed(_snapshots()):
        prev = read_json(path)
        if isinstance(prev, dict):
            break
    if not isinstance(prev, dict):
        prev = read_json(PROMPT)

    growth = None
    ratio = None
    if isinstance(prev, dict) and prev.get("slots") and target.get("slots"):
        a, b = len(canon(prev)), len(canon(target))
        if a:
            growth = round((b - a) / a, 4)
        if sch is None:
            sch, err = schemamod.load()
            if err:
                sch = None
        if sch is not None:
            try:
                d = diffmod.diff(prev, target, sch)
                full = d.get("full_chars") or 0
                ratio = round(d.get("payload_chars", 0) / full, 4) if full else None
            except (KeyError, TypeError):
                ratio = None
    return {
        "prompt_chars": len(canon(target)) if target else 0,
        "prompt_growth": growth,
        "payload_ratio": ratio,
    }


def compute(target: dict | None = None, sch: dict | None = None) -> dict:
    """target 为空时检查当前 P；非空时按“待写盘的候选 P”算 prompt 类指标。"""
    limits = load_limits()
    cfg, _ = configmod.load() or (dict(configmod.DEFAULTS), None)
    recs = read_jsonl(RECORDS)
    ledger = read_jsonl(LEDGER)

    rounds = max([int(r.get("round", 0)) for r in recs], default=0)
    c2 = [r for r in recs if r.get("level") == "C2"]
    c2_rounds = len({int(r.get("round", 0)) for r in c2})
    p2 = round(c2_rounds / rounds, 4) if rounds else 0.0
    records_per_round = round(len(recs) / rounds, 2) if rounds else 0.0

    p = read_json(PROMPT) or {}
    if isinstance(target, dict):
        cand = _candidate_metrics(target, sch)
        prompt_chars = cand["prompt_chars"]
        prompt_growth = cand["prompt_growth"]
        payload_ratio = cand["payload_ratio"]
    else:
        prompt_chars = len(canon(p)) if p else 0
        prompt_growth = _prompt_growth()
        payload_ratio = _payload_ratio()

    metrics = {
        "round": rounds,
        "prompt_chars": prompt_chars,
        "prompt_growth": prompt_growth,
        "payload_ratio": payload_ratio,
        "p2": p2,
        "records_per_round": records_per_round,
        "no_improve_streak": _no_improve_streak(ledger),
        "usage": _usage(ledger),
        "budget": cfg.get("budget"),
    }

    checks = [
        ("prompt_chars", metrics["prompt_chars"], limits["prompt_chars"], ">"),
        ("prompt_growth", metrics["prompt_growth"], limits["prompt_growth"], ">"),
        ("payload_ratio", metrics["payload_ratio"], limits["payload_ratio"], ">"),
        ("p2", metrics["p2"], limits["p2"], ">"),
        ("records_per_round", metrics["records_per_round"], limits["records_per_round"], ">"),
        ("no_improve_streak", metrics["no_improve_streak"], limits["no_improve_streak"], ">="),
    ]

    reasons = []
    warned = []
    for name, value, limit, mode in checks:
        if value is None:
            continue
        over = value >= limit if mode == ">=" else value > limit
        near = value >= limit * 0.8 if mode == ">" else value >= max(1, limit - 1)
        if over:
            reasons.append(f"{name}={value} 超过阈值 {limit}")
        elif near:
            warned.append(f"{name}={value} 接近阈值 {limit}")

    budget = metrics["budget"]
    used = metrics["usage"]["total_tokens"]
    if isinstance(budget, int) and budget > 0 and used > budget:
        reasons.append(f"usage_total={used} 超过预算 {budget}")

    status = "pause" if reasons else ("warn" if warned else "ok")
    return {
        "ok": status != "pause",
        "status": status,
        "round": rounds,
        "pending": isinstance(target, dict),
        "metrics": metrics,
        "limits": limits,
        "reasons": reasons,
        "warnings": warned,
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
    }


def evaluate(target: dict | None = None, sch: dict | None = None) -> dict:
    """计算成本指标并套用用户 ack；不落盘（apply.py 与 cmd_check 共用）。"""
    res = compute(target, sch)
    prev = read_json(COST) or {}
    acked = prev.get("acked_round")
    if res["status"] == "pause" and acked == res["round"]:
        res["status"] = "warn"
        res["ok"] = True
        res["acked"] = True
    res["acked_round"] = acked if acked is not None else -1
    return res


def persist(res: dict) -> None:
    """落 run/cost.json；pause 时同时落 run/cost.pause，否则清掉。"""
    COST.parent.mkdir(parents=True, exist_ok=True)
    COST.write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if res["status"] == "pause":
        PAUSE.write_text(
            json.dumps(
                {"round": res["round"], "reasons": res["reasons"], "at": res["generated_at"]},
                ensure_ascii=False,
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
    else:
        PAUSE.unlink(missing_ok=True)


def cmd_check() -> None:
    res = evaluate()
    persist(res)
    emit(res, 1 if res["status"] == "pause" else 0)


def cmd_show() -> None:
    res = read_json(COST)
    if res is None:
        res = compute()
    emit(res, 0 if res.get("status") != "pause" else 1)


def cmd_ack() -> None:
    res = read_json(COST) or compute()
    res["acked_round"] = res.get("round", 0)
    res["status"] = "warn"
    res["ok"] = True
    COST.write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PAUSE.unlink(missing_ok=True)
    event = {
        "event": "cost_ack",
        "round": res.get("round", 0),
        "at": datetime.now().astimezone().isoformat(timespec="seconds"),
    }
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    with LEDGER.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(event, ensure_ascii=False, sort_keys=True) + "\n")
    emit({"ok": True, "acked_round": res["acked_round"], "next": "可以继续；下一轮会重新检查"})


def cmd_record(argv: list) -> None:
    row = {"event": "usage", "at": datetime.now().astimezone().isoformat(timespec="seconds")}
    i = 2
    while i < len(argv):
        a = argv[i]
        key = {
            "--input": "input_tokens",
            "--output": "output_tokens",
            "--cache-read": "cache_read",
            "--cache-write": "cache_write",
            "--round": "round",
        }.get(a)
        if key is None or i + 1 >= len(argv):
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return
        try:
            row[key] = int(argv[i + 1])
        except ValueError:
            emit({"ok": False, "error": f"{a} 必须是整数"}, 2)
            return
        i += 2
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    with LEDGER.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")
    emit({"ok": True, "recorded": row})


def main(argv: list) -> None:
    cmd = argv[1] if len(argv) > 1 else "check"
    if cmd == "check":
        cmd_check()
        return
    if cmd == "show":
        cmd_show()
        return
    if cmd == "ack":
        cmd_ack()
        return
    if cmd == "record":
        cmd_record(argv)
        return
    if cmd == "limits":
        emit({"ok": True, "limits": load_limits(), "defaults": DEFAULT_LIMITS})
        return
    emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
