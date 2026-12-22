#!/usr/bin/env python3
"""UI Kit Studio 领域检查公共工具（仅标准库）。"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEMANTIC_KEYS = [
    "background", "surface", "surface-alt", "text", "text-muted",
    "primary", "on-primary", "border", "border-strong", "success", "warning", "danger", "info",
]
HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")
PLACEHOLDER_RE = re.compile(r"(?m)^\s*(?:[-*+]\s+)?(?:TODO|TBD|待补充|待定|XXX|FIXME)\b")


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def result(checks: dict, mode: str = "workspace", output: str | None = None) -> dict:
    ok = all(bool(v.get("ok")) for v in checks.values())
    return {"ok": ok, "mode": mode, "output": output or "", "checks": checks}


def check(ok: bool, detail: str = "") -> dict:
    return {"ok": bool(ok), "detail": detail}


def hex_to_rgb(value: str) -> tuple:
    v = value.strip().lstrip("#")
    if len(v) == 3:
        v = "".join(ch * 2 for ch in v)
    if len(v) == 8:
        v = v[:6]
    if len(v) != 6:
        raise ValueError(f"invalid hex color: {value}")
    return tuple(int(v[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def _luminance(rgb: tuple) -> float:
    def channel(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (channel(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg: str, bg: str) -> float:
    l1, l2 = _luminance(hex_to_rgb(fg)), _luminance(hex_to_rgb(bg))
    hi, lo = max(l1, l2), min(l1, l2)
    return round((hi + 0.05) / (lo + 0.05), 2)


def semantic_color_checks(colors: dict, label: str, min_text: float = 4.5) -> list:
    issues = []
    for key in SEMANTIC_KEYS:
        value = colors.get(key)
        if not isinstance(value, str) or not HEX_RE.match(value):
            issues.append(f"{label}.{key} 缺失或不是合法十六进制色值")
    if issues:
        return issues
    pairs = [
        ("text", "background"), ("text", "surface"), ("text-muted", "surface"),
        ("on-primary", "primary"), ("text", "surface-alt"), ("text-muted", "background"),
        ("primary", "background"),
    ]
    for fg, bg in pairs:
        ratio = contrast_ratio(colors[fg], colors[bg])
        if ratio < min_text:
            issues.append(f"{label}: {fg}/{bg} 对比度 {ratio} < {min_text}")
    border_ratio = contrast_ratio(colors["border-strong"], colors["surface"])
    if border_ratio < 3.0:
        issues.append(f"{label}: border-strong/surface 对比度 {border_ratio} < 3.0")
    return issues


def require_files(root: Path, rels: list, label: str) -> list:
    missing = [r for r in rels if not (root / r).is_file()]
    return [f"{label} 缺失文件: {', '.join(missing)}"] if missing else []


def has_heading(text: str, name: str) -> bool:
    return bool(re.search(rf"(?im)^#{{1,6}}\s*{re.escape(name)}\b", text))


def strip_code_fences(text: str) -> str:
    return re.sub(r"```.*?```", "", text, flags=re.S)
