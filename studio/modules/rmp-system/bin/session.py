#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""会话身份与迭代参数。

run/session.json 记录两件事：
  1. 本次会话的 slug —— 决定只允许访问 output/<slug>/
  2. 复杂度档与轮数上限 K —— K 不再由模型每轮现编

复杂度档 → K（轮数上限）
  simple   4
  normal   8
  complex 14
硬上限 30。K 只作上限，不是目标；能提前满足停机条件就提前停。

用法
  python session.py show
  python session.py set --slug meeting-notes [--complexity normal] [--max-rounds 6] [--force]
  python session.py clear
退出码  0=正常  2=用法错误  3=拒绝接管

并发闸：run/ 同一时刻只归一个会话。已有 slug 且 run/ 有活跃状态时，
换 slug 会被拒绝（防另一个会话把现有 run/ 清掉）；确要接管加 --force。
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
SESSION = RUN / "session.json"

TIERS = {"simple": 4, "normal": 8, "complex": 14}
CAP = 30
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def load() -> dict | None:
    try:
        return json.loads(SESSION.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def save(data: dict) -> None:
    RUN.mkdir(parents=True, exist_ok=True)
    SESSION.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def current_slug() -> str | None:
    data = load()
    return (data or {}).get("slug")


def k_of(data: dict | None) -> int:
    """轮数上限：显式 max_rounds 优先，否则按复杂度档。"""
    if not data:
        return TIERS["normal"]
    explicit = data.get("max_rounds")
    if isinstance(explicit, int) and 1 <= explicit <= CAP:
        return explicit
    return TIERS.get(data.get("complexity", "normal"), TIERS["normal"])


def active_state() -> dict:
    """run/ 里是否有正在进行的工作。判据：轮次 > 0、快照 > r000、或有契约/判据。"""
    prompt = RUN / "prompt.json"
    hist = RUN / "history"
    round_no = 0
    if prompt.exists():
        try:
            round_no = int(json.loads(prompt.read_text(encoding="utf-8")).get("meta", {}).get("round", 0))
        except (json.JSONDecodeError, ValueError, TypeError):
            round_no = 0
    snaps = len(list(hist.glob("r*.json"))) if hist.exists() else 0
    has_spec = (RUN / "output-spec.json").exists()
    has_criteria = (RUN / "criteria.json").exists()
    active = round_no > 0 or snaps > 1 or has_spec or has_criteria
    detail = f"round={round_no}，快照 {snaps} 个，契约={has_spec}，判据={has_criteria}"
    return {
        "active": active,
        "round": round_no,
        "snapshots": snaps,
        "has_spec": has_spec,
        "has_criteria": has_criteria,
        "detail": detail,
    }


def can_takeover(slug: str, force: bool = False) -> dict:
    """换会话身份前的检查。OK 返回 {ok: True}；否则返回拒绝原因。"""
    cur = current_slug()
    if not cur or cur == slug or force:
        return {"ok": True}
    st = active_state()
    if not st["active"]:
        return {"ok": True}
    return {
        "ok": False,
        "reason": f"run/ 正被会话 {cur} 使用（{st['detail']}）",
        "hint": "确实要接管就加 --force；否则先让原会话归档/结束",
        "active": st,
    }


def set_session(slug: str, complexity: str = "normal", max_rounds: int | None = None) -> dict:
    data = {
        "version": 1,
        "slug": slug,
        "complexity": complexity,
        "max_rounds": k_of({"complexity": complexity, "max_rounds": max_rounds}),
        "tier_default": TIERS.get(complexity, TIERS["normal"]),
        "cap": CAP,
        "created_at": datetime.now().astimezone().isoformat(timespec="seconds"),
    }
    save(data)
    return data


def clear() -> None:
    if SESSION.exists():
        SESSION.unlink()


def main(argv: list) -> None:
    cmd = argv[1] if len(argv) > 1 else "show"

    if cmd == "show":
        data = load()
        if not data:
            emit({"ok": False, "session": None, "hint": "先用 session.py set --slug <slug> 设定本次会话"})
        emit({"ok": True, "session": data, "K": k_of(data)})
        return

    if cmd == "clear":
        clear()
        emit({"ok": True, "cleared": True})
        return

    if cmd == "set":
        slug = None
        complexity = "normal"
        max_rounds = None
        force = False
        i = 2
        while i < len(argv):
            a = argv[i]
            if a == "--slug" and i + 1 < len(argv):
                slug = argv[i + 1]
                i += 2
            elif a == "--force":
                force = True
                i += 1
            elif a == "--complexity" and i + 1 < len(argv):
                complexity = argv[i + 1]
                i += 2
            elif a == "--max-rounds" and i + 1 < len(argv):
                try:
                    max_rounds = int(argv[i + 1])
                except ValueError:
                    emit({"ok": False, "error": "--max-rounds 必须是整数"}, 2)
                    return
                i += 2
            else:
                emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
                return

        if not slug:
            emit({"ok": False, "error": "需要 --slug <slug>"}, 2)
            return
        if not SLUG_RE.match(slug):
            emit({"ok": False, "error": "slug 只能是小写字母、数字、连字符，且不超过 64 字符"}, 2)
            return
        if complexity not in TIERS:
            emit({"ok": False, "error": f"--complexity 须为 {sorted(TIERS)} 之一"}, 2)
            return
        if max_rounds is not None and not (1 <= max_rounds <= CAP):
            emit({"ok": False, "error": f"--max-rounds 须在 1..{CAP}"}, 2)
            return

        guard = can_takeover(slug, force)
        if not guard["ok"]:
            emit(guard, 3)
            return

        data = set_session(slug, complexity, max_rounds)
        emit({"ok": True, "session": data, "K": k_of(data), "output_dir": f"output/{slug}/"})
        return

    emit({"ok": False, "error": f"未知命令：{cmd}"}, 2)


if __name__ == "__main__":
    main(sys.argv)
