#!/usr/bin/env python3
"""Lumo UI Kit 本地自检（仅标准库，纯相对路径）：Token 与三主题对比度、动效 Token、组件清单与文档覆盖。

用法：python3 scripts/check_local.py [--json]
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_SECTIONS = ["purpose", "anatomy", "api", "states", "variants", "sizes", "slots", "events", "accessibility", "motion", "content", "do_dont", "testing"]
REQUIRED_TOKEN_KEYS = ["schema_version", "color", "typography", "spacing", "radius", "shadow", "motion"]
CONTRAST_PAIRS = [
    ("text", "background", 4.5), ("text", "surface", 4.5), ("text", "surface-alt", 4.5),
    ("text-muted", "surface", 4.5), ("text-muted", "background", 4.5),
    ("on-primary", "primary", 4.5), ("primary", "surface", 4.5), ("primary", "background", 4.5),
    ("danger", "surface", 4.5), ("success", "surface", 4.5), ("warning", "surface", 4.5), ("info", "surface", 4.5),
    ("border-strong", "surface", 3.0),
]
THEMES = ["lavender", "playful", "saas-blue"]


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def _channel(value: float) -> float:
    return value / 12.92 if value <= 0.03928 else ((value + 0.055) / 1.055) ** 2.4


def luminance(color: str) -> float:
    h = color.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return 0.2126 * _channel(r) + 0.7152 * _channel(g) + 0.0722 * _channel(b)


def contrast(a: str, b: str) -> float:
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return round((hi + 0.05) / (lo + 0.05), 2)


def check_tokens(results: list) -> None:
    design_path = ROOT / "tokens" / "design-tokens.json"
    motion_path = ROOT / "tokens" / "motion-tokens.json"
    if not design_path.exists() or not motion_path.exists():
        results.append(("tokens.files", False, "tokens/design-tokens.json 或 tokens/motion-tokens.json 缺失"))
        return
    design = load(design_path)
    missing = [k for k in REQUIRED_TOKEN_KEYS if k not in design]
    results.append(("tokens.structure", not missing, "顶层键完整" if not missing else f"缺少: {missing}"))

    semantic = design.get("color", {}).get("semantic", {})
    accents = design.get("color", {}).get("palette", {}).get("accents", {})
    results.append(("tokens.semantic", len(semantic) >= 10 and len(accents) >= 6, f"semantic={len(semantic)}, accents={len(accents)}"))

    motion = load(motion_path)
    motion_ok = all(k in motion for k in ("duration", "easing", "reducedMotion", "themes")) and "strategy" in motion.get("reducedMotion", {})
    results.append(("tokens.motion", motion_ok, f"themes={sorted(motion.get('themes', {}).keys())} strategy={motion.get('reducedMotion', {}).get('strategy')}"))

    for theme in THEMES:
        path = ROOT / "tokens" / "themes" / f"{theme}.json"
        if not path.exists():
            results.append((f"theme.{theme}", False, "主题文件缺失"))
            continue
        data = load(path)
        sem = data.get("color", {}).get("semantic", {})
        same = set(sem) == set(semantic) and set(data.get("accents", {})) == set(accents)
        results.append((f"theme.{theme}.keys", same, "语义键与基础 Token 一致" if same else "语义键/强调色键与基础 Token 不一致"))
        failures = []
        worst = 999.0
        for fg, bg, minimum in CONTRAST_PAIRS:
            if fg not in sem or bg not in sem:
                failures.append(f"{fg}/{bg} 缺键")
                continue
            ratio = contrast(sem[fg], sem[bg])
            worst = min(worst, ratio)
            if ratio < minimum:
                failures.append(f"{fg}/{bg}={ratio} < {minimum}")
        results.append((f"theme.{theme}.contrast", not failures, f"13 组对比度通过，最低 {worst}" if not failures else "; ".join(failures)))


def usage_flags(cid: str) -> dict:
    tokens = (f"<{cid}", f"'{cid}'", f'"{cid}"')
    root_files = [ROOT / "index.html"] + sorted((ROOT / "site").glob("*.ts")) + sorted((ROOT / "site").glob("*.css"))
    site = any(t in p.read_text(encoding="utf-8", errors="ignore") for p in root_files if p.exists() for t in tokens)
    examples = []
    for page in sorted((ROOT / "examples").iterdir()):
        if page.is_dir() and page.name != "shared":
            if any(t in f.read_text(encoding="utf-8", errors="ignore") for f in page.glob("*") if f.suffix in {".html", ".ts", ".css"} for t in tokens):
                examples.append(page.name)
    tests_text = "\n".join(p.read_text(encoding="utf-8", errors="ignore") for p in sorted((ROOT / "tests").rglob("*.ts")) + sorted((ROOT / "tests").rglob("*.mjs")))
    return {"site": site, "examples": examples, "tests": any(t in tests_text for t in tokens)}


def check_components(results: list) -> None:
    sources = {p.stem: p for p in sorted((ROOT / "src" / "components").glob("uk-*.ts"))}
    specs = {p.stem: p for p in sorted((ROOT / "docs" / "components").glob("uk-*.md"))}
    only_src = sorted(set(sources) - set(specs))
    only_doc = sorted(set(specs) - set(sources))
    results.append(("components.pairing", not only_src and not only_doc, f"{len(sources)} 个实现与 {len(specs)} 份规格一一对应" if not (only_src or only_doc) else f"仅实现={only_src} 仅规格={only_doc}"))

    bad_sections = []
    for cid, path in specs.items():
        headings = set(re.findall(r"^##\s+(\S+)", path.read_text(encoding="utf-8"), flags=re.M))
        missing = [s for s in REQUIRED_SECTIONS if s not in headings]
        if missing:
            bad_sections.append(f"{cid}:{missing}")
    results.append(("components.sections", not bad_sections, "40 份规格均包含 13 个必需章节" if not bad_sections else "; ".join(bad_sections)))

    uncovered = [cid for cid in sources if not any(usage_flags(cid).values())]
    results.append(("components.coverage", not uncovered, "每个组件都有文档站/示例页/测试覆盖" if not uncovered else f"无示例或测试覆盖: {uncovered}"))


def check_no_hardcoded_colors(results: list) -> None:
    hex_re = re.compile(r"#[0-9a-fA-F]{3,8}\b")
    offenders = []
    for path in sorted((ROOT / "src" / "components").glob("*.ts")):
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if hex_re.search(line) and "href" not in line and "escape" not in line:
                offenders.append(f"{path.name}:{lineno}")
    results.append(("components.no_hardcoded_hex", not offenders, "组件实现未出现硬编码十六进制色值" if not offenders else "; ".join(offenders[:8])))


def main() -> int:
    results: list = []
    check_tokens(results)
    check_components(results)
    check_no_hardcoded_colors(results)
    failed = [r for r in results if not r[1]]
    if "--json" in sys.argv:
        print(json.dumps({"ok": not failed, "checks": [{"id": i, "ok": ok, "detail": d} for i, ok, d in results]}, ensure_ascii=False, indent=2))
    else:
        for cid, ok, detail in results:
            print(f"{'PASS' if ok else 'FAIL'} {cid} — {detail}")
        print(f"\nLOCAL CHECKS: {len(results) - len(failed)}/{len(results)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
