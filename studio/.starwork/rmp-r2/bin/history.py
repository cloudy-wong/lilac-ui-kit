#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 run/history/r*.json 渲染成**完整**改稿史。

与 history.md 的分工：
  history.md       由 rec.py fold 生成，只记未通过项 + 应用链哈希（速览）
  history-full.md  本脚本生成，逐轮列出**改动槽位的全文** + 哈希（完整稿）

用法
  python history.py                      # 打印到 stdout
  python history.py --out output/<slug>/history-full.md
  python history.py --full               # 每轮渲染整篇提示词（更长）
  python history.py --from DIR           # 渲染指定快照目录
退出码  0=正常  2=输入错误
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import render as rendermod

ROOT = Path(__file__).resolve().parent.parent
RUN = ROOT / "run"
HISTORY = RUN / "history"
SCHEMA = RUN / "schema.json"
SESSION = RUN / "session.json"


def emit(obj, code: int = 0) -> None:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")
    raise SystemExit(code)


def sha(o) -> str:
    s = json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]


def infer_role(value) -> str:
    if isinstance(value, dict):
        if "vars" in value:
            return "input_decl"
        if "steps" in value:
            return "procedure"
        if "schema" in value:
            return "output_decl"
        if "rules" in value:
            return "rules"
        if "text" in value:
            return "text"
    return "text"


def load_schema(schema_path: Path) -> dict:
    try:
        data = json.loads(schema_path.read_text(encoding="utf-8"))
        slots = data.get("slots")
        if isinstance(slots, dict) and slots:
            return slots
    except (FileNotFoundError, json.JSONDecodeError):
        pass
    return {}


def slot_hashes(p: dict) -> dict:
    out = {}
    for name, value in (p.get("slots") or {}).items():
        out[name] = sha(value)
    return out


def read_session(session_path: Path | None = None) -> dict:
    try:
        return json.loads((session_path or SESSION).read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def render_full(history_dir: Path | None = None, schema_path: Path | None = None, full: bool = False) -> str:
    history_dir = history_dir or HISTORY
    schema_path = schema_path or SCHEMA
    sch = load_schema(schema_path)
    snaps = sorted(history_dir.glob("r*.json")) if history_dir.exists() else []

    lines = [
        "# 改稿史（完整）",
        "",
        "> 逐轮全文快照渲染，由 run/history/r*.json 生成；"
        "与 history.md（仅记未通过项）互补。",
        "",
    ]

    # --from 读的是别的归档时，不要把当前 run/ 的会话身份串进去
    session_path = SESSION if history_dir == HISTORY else history_dir.parent / "session.json"
    sess = read_session(session_path)
    if sess:
        lines += [
            f"> 会话：`{sess.get('slug', '?')}`　复杂度：`{sess.get('complexity', '?')}`"
            f"　K：{sess.get('max_rounds', sess.get('tier_default', '?'))}",
            "",
        ]

    if not snaps:
        lines.append("（没有快照）")
        lines.append("")
        return "\n".join(lines)

    # 汇总表
    prev = None
    summary = []
    rounds = []
    for i, path in enumerate(snaps):
        try:
            p = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            continue
        round_no = int((p.get("meta") or {}).get("round", i))
        changed = list((p.get("slots") or {}).keys()) if prev is None else [
            name for name in (p.get("slots") or {})
            if sha(p["slots"][name]) != sha((prev.get("slots") or {}).get(name))
        ]
        summary.append((round_no, changed, sha(p)))
        rounds.append((round_no, p, prev, changed))
        prev = p

    lines += ["| 轮次 | 改动槽位 | 规范哈希 |", "|---|---|---|"]
    for round_no, changed, h in summary:
        lines.append(f"| {round_no} | {'、'.join(changed) if changed else '（无变化）'} | `{h}` |")
    lines.append("")

    for round_no, p, prev, changed in rounds:
        if full:
            lines += [f"## 第 {round_no} 轮（全文）", ""]
            lines += rendermod.render_prompt(p, sch).splitlines()
            lines.append("")
            continue

        title = f"## 第 {round_no} 轮"
        if changed:
            title += " · " + "、".join(changed)
        else:
            title += " · 无变化"
        lines += [title, ""]

        if prev is not None and changed:
            lines.append("> 槽位哈希（上轮 → 本轮）：")
            for name in changed:
                old = sha((prev.get("slots") or {}).get(name))
                new = sha(p["slots"][name])
                lines.append(f"> - `{name}` {old} → {new}")
            lines.append("")

        for name in changed:
            value = p["slots"][name]
            role = sch.get(name) or infer_role(value)
            lines += rendermod.render_slot(name, role, value)

    return "\n".join(lines).rstrip() + "\n"


def main(argv: list) -> None:
    out = None
    full = "--full" in argv
    history_dir = None
    schema_path = None
    i = 1
    while i < len(argv):
        a = argv[i]
        if a == "--out" and i + 1 < len(argv):
            out = Path(argv[i + 1])
            i += 2
        elif a == "--from" and i + 1 < len(argv):
            history_dir = Path(argv[i + 1])
            i += 2
        elif a == "--schema" and i + 1 < len(argv):
            schema_path = Path(argv[i + 1])
            i += 2
        elif a == "--full":
            i += 1
        else:
            emit({"ok": False, "error": f"无法识别的参数：{a}"}, 2)
            return

    text = render_full(history_dir, schema_path, full)
    if out:
        out.write_text(text, encoding="utf-8", newline="\n")
        emit({"ok": True, "out": str(out), "chars": len(text)})
        return
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.stdout.write(text)
    raise SystemExit(0)


if __name__ == "__main__":
    main(sys.argv)
