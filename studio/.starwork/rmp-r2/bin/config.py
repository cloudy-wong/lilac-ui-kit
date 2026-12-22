#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""迭代参数：run/config.json。

规范里 B / r / q / ε / μ 一直是悬空符号，运行时由模型现编。这里给默认值并落盘。

  budget              单次会话的 token 预算；null = 不设
  calibration_period  每 r 轮做一次全量校准（刷新全局维度）
  global_period       每 q 轮做一次全局/执行评审（C3）
  tie_epsilon         |ΔE| ≤ ε 视为平局，交成对裁决
  locality_mu         单轮允许变动的槽位数上限
  min_coverage        E 的有效覆盖率下限，低于它 score.py 判定不可信

用法
  python config.py show
  python config.py set tie_epsilon 0.05
  python config.py reset
退出码  0=正常  2=输入错误
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
CONFIG = RUN / "config.json"

DEFAULTS = {
    "version": 1,
    "budget": None,
    "calibration_period": 5,
    "global_period": 5,
    "tie_epsilon": 0.02,
    "locality_mu": 1,
    "min_coverage": 0.8,
}

NUMERIC = {
    "calibration_period": (1, 100),
    "global_period": (1, 100),
    "tie_epsilon": (0.0, 0.5),
    "locality_mu": (1, 20),
    "min_coverage": (0.0, 1.0),
}


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def load():
    """返回 (config, error)。缺失时用默认值。"""
    try:
        raw = json.loads(CONFIG.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return dict(DEFAULTS), None
    except json.JSONDecodeError as exc:
        return None, f"config.json 语法错误：{exc}"
    merged = dict(DEFAULTS)
    if isinstance(raw, dict):
        merged.update(raw)
    return merged, None


def validate(cfg: dict) -> list:
    out = []
    if cfg.get("budget") is not None and not isinstance(cfg.get("budget"), int):
        out.append({"code": "CFG.BUDGET", "msg": "budget 必须是整数或 null"})
    for key, (lo, hi) in NUMERIC.items():
        v = cfg.get(key)
        if not isinstance(v, (int, float)) or not (lo <= v <= hi):
            out.append({"code": "CFG.RANGE", "msg": f"{key} 须在 {lo}..{hi}，实际 {v}"})
    return out


def save(cfg: dict) -> None:
    RUN.mkdir(parents=True, exist_ok=True)
    CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def ensure() -> dict:
    cfg, err = load()
    if err:
        return dict(DEFAULTS)
    if not CONFIG.exists():
        save(cfg)
    return cfg


def main(argv: list) -> None:
    cmd = argv[1] if len(argv) > 1 else "show"

    if cmd == "show":
        cfg, err = load()
        if err:
            emit({"ok": False, "error": err}, 2)
        emit({"ok": True, "path": str(CONFIG), "config": cfg, "issues": validate(cfg)})
        return

    if cmd == "reset":
        save(dict(DEFAULTS))
        emit({"ok": True, "config": DEFAULTS})
        return

    if cmd == "set":
        if len(argv) < 4:
            emit({"ok": False, "error": "用法：config.py set <key> <value>"}, 2)
        key, raw = argv[2], argv[3]
        if key not in DEFAULTS:
            emit({"ok": False, "error": f"未知键 {key}", "known": list(DEFAULTS)}, 2)
        cfg, err = load()
        if err:
            emit({"ok": False, "error": err}, 2)
        if key == "budget":
            if raw.lower() in ("null", "none", ""):
                cfg[key] = None
            else:
                try:
                    cfg[key] = int(raw)
                except ValueError:
                    emit({"ok": False, "error": "budget 必须是整数或 null"}, 2)
        else:
            try:
                cfg[key] = float(raw) if "." in raw else int(raw)
            except ValueError:
                emit({"ok": False, "error": f"{key} 必须是数值"}, 2)
        issues = validate(cfg)
        if issues:
            emit({"ok": False, "error": "取值越界", "issues": issues}, 2)
        save(cfg)
        emit({"ok": True, "config": cfg})
        return

    emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
