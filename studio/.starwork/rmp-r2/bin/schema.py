#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""槽位表 = 数据。角色固定，名字与数量自由。

schema.json
{
  "version": 1,
  "roles": {                          # 可省略，取默认值
    "text":        {"multi": true,  "min": 1},
    "input_decl":  {"multi": false, "min": 0},
    "procedure":   {"multi": false, "min": 1},
    "output_decl": {"multi": false, "min": 1},
    "rules":       {"multi": true,  "min": 0}
  },
  "slots": {                          # 槽位名 → 角色（名字随意，角色受限）
    "Task": "text", "Inputs": "input_decl", "Procedure": "procedure",
    "Output": "output_decl", "Checks": "rules"
  },
  "affects": {}                       # 可选：覆盖由角色派生的耦合 (i→[j])
}

角色语义
  text         自由文本，可含 {变量}
  input_decl   声明输入变量（vars）
  procedure    有序步骤，可产出 out.<字段>（steps）
  output_decl  声明输出字段（schema）
  rules        约束断言列表（rules）
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT = ROOT / "run" / "schema.json"

ROLES = ("text", "input_decl", "procedure", "output_decl", "rules")
# 角色 → 该角色槽位内的成员名
MEMBER = {
    "text": "text",
    "input_decl": "vars",
    "procedure": "steps",
    "output_decl": "schema",
    "rules": "rules",
}
DEFAULT_MULTI = {"text": True, "input_decl": False, "procedure": False, "output_decl": False, "rules": True}
DEFAULT_MIN = {"text": 1, "input_decl": 0, "procedure": 1, "output_decl": 1, "rules": 0}
# 按角色派生的耦合：i 的内容会影响哪些角色的槽位
BASE_AFFECTS = {
    "text": ["procedure", "output_decl"],
    "input_decl": ["procedure", "output_decl", "rules"],
    "procedure": ["output_decl", "rules"],
    "output_decl": ["rules"],
    "rules": [],
}


def load(path: Path | None = None):
    """读取并规范化 schema。返回 (schema, error)。"""
    path = Path(path) if path else DEFAULT
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None, f"找不到槽位表 {path}（运行 reset.py 可生成默认表）"
    except json.JSONDecodeError as exc:
        return None, f"槽位表 JSON 语法错误：{exc}"
    if not isinstance(raw, dict):
        return None, "槽位表根节点必须是对象"
    return normalize(raw), None


def normalize(raw: dict) -> dict:
    slots = raw.get("slots") or {}
    roles = {}
    for r in ROLES:
        cfg = (raw.get("roles") or {}).get(r) or {}
        roles[r] = {
            "multi": bool(cfg.get("multi", DEFAULT_MULTI[r])),
            "min": int(cfg.get("min", DEFAULT_MIN[r])),
            "members": MEMBER[r],
        }
    return {
        "version": raw.get("version", 1),
        "roles": roles,
        "slots": dict(slots),
        "affects": dict(raw.get("affects") or {}),
    }


def problems(sch: dict) -> list:
    """schema 自校验。"""
    out = []
    slots = sch.get("slots") or {}
    if not slots:
        out.append({"code": "S.NO_SLOTS", "span": "slots", "msg": "槽位表为空"})
    for name, role in slots.items():
        if role not in sch["roles"]:
            out.append({"code": "S.ROLE_UNKNOWN", "span": f"slots.{name}", "msg": f"未知角色：{role}"})
    counts = {}
    for name, role in slots.items():
        counts[role] = counts.get(role, 0) + 1
    for role, cfg in sch["roles"].items():
        n = counts.get(role, 0)
        if n and not cfg["multi"] and n > 1:
            out.append({"code": "S.ROLE_MULTI", "span": "slots", "msg": f"角色 {role} 只允许一个槽位，实际 {n} 个"})
        if n < cfg["min"]:
            out.append({"code": "S.ROLE_MIN", "span": "slots", "msg": f"角色 {role} 至少需要 {cfg['min']} 个槽位，实际 {n} 个"})
    for src, dst in sch.get("affects", {}).items():
        if src not in slots:
            out.append({"code": "S.AFFECTS_SRC", "span": f"affects.{src}", "msg": "affects 的键不是已声明槽位"})
        for d in dst:
            if d not in slots:
                out.append({"code": "S.AFFECTS_DST", "span": f"affects.{src}", "msg": f"目标不是已声明槽位：{d}"})
    return out


def slot_names(sch: dict) -> list:
    return list((sch.get("slots") or {}).keys())


def role_of(sch: dict, name: str) -> str:
    return (sch.get("slots") or {}).get(name, "")


def names_of_role(sch: dict, role: str) -> list:
    return [n for n, r in (sch.get("slots") or {}).items() if r == role]


def deps(sch: dict) -> dict:
    """槽位名 → 其内容会影响的槽位名列表。"""
    out = {}
    for name in slot_names(sch):
        role = role_of(sch, name)
        targets = []
        for r in BASE_AFFECTS.get(role, []):
            targets.extend(names_of_role(sch, r))
        if name in (sch.get("affects") or {}):
            targets = list(sch["affects"][name])
        out[name] = [t for t in dict.fromkeys(targets) if t != name]
    return out


def emit_default(path: Path) -> None:
    """写出默认槽位表（五个示例槽位）。"""
    data = {
        "version": 1,
        "roles": {r: {"multi": DEFAULT_MULTI[r], "min": DEFAULT_MIN[r]} for r in ROLES},
        "slots": {
            "Task": "text",
            "Inputs": "input_decl",
            "Procedure": "procedure",
            "Output": "output_decl",
            "Checks": "rules",
        },
        "affects": {},
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
