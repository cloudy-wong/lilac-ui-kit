#!/usr/bin/env python3
"""校验 Token 结构、三主题完整性与对比度（可选校验后续输出）。"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (  # noqa: E402
    ROOT, SEMANTIC_KEYS, check, load_json, result, semantic_color_checks,
)

HEX_IN_CODE = re.compile(r"#[0-9a-fA-F]{3,8}\b")
THEME_IDS = ("lavender", "playful", "saas-blue")


def _seed_to_semantic(seed: dict) -> dict:
    return {
        "background": seed.get("background", ""),
        "surface": seed.get("surface", ""),
        "surface-alt": seed.get("surface_alt", ""),
        "text": seed.get("ink", ""),
        "text-muted": seed.get("ink_muted", ""),
        "primary": seed.get("primary", ""),
        "on-primary": seed.get("on_primary", ""),
        "border": seed.get("border", ""),
        "border-strong": seed.get("border_strong", ""),
        "success": seed.get("success", ""),
        "warning": seed.get("warning", ""),
        "danger": seed.get("danger", ""),
        "info": seed.get("info", ""),
    }


def _workspace_checks() -> dict:
    c = {}
    try:
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
        c["tokens.contract"] = check(bool(contract.get("themes")), "读取主题种子")
    except Exception as exc:  # noqa: BLE001
        return {"tokens.contract": check(False, str(exc))}

    seed_issues = []
    dark_seed_issues = []
    for theme in contract.get("themes", []):
        tid = theme.get("id", "theme")
        sem = _seed_to_semantic(theme.get("seed") or {})
        seed_issues.extend(semantic_color_checks(sem, tid))
        # 三主题 × 明暗 6 套：契约须提供暗色种子，且暗色语义键与亮色一致、对比度达标
        dark_seed = theme.get("dark_seed") or {}
        if not dark_seed:
            dark_seed_issues.append(f"{tid} 契约缺少 dark_seed（明暗 6 套语义 Token 的事实来源）")
            continue
        dark_sem = _seed_to_semantic(dark_seed)
        if set(dark_sem) != set(sem):
            dark_seed_issues.append(f"{tid} 暗色种子语义键与亮色不一致")
            continue
        dark_seed_issues.extend(semantic_color_checks(dark_sem, f"{tid}.dark"))
    c["tokens.seed_themes"] = check(not seed_issues, "; ".join(seed_issues[:6]) if seed_issues else "三主题种子色语义键与对比度通过")
    c["tokens.seed_dark_themes"] = check(
        not dark_seed_issues,
        "; ".join(dark_seed_issues[:6]) if dark_seed_issues else "三主题 × 暗色 6 套契约种子语义键一致且对比度通过",
    )

    try:
        schema = load_json(ROOT / "templates" / "design-tokens.schema.json")
        req = set((schema.get("required") or []))
        need = {"schema_version", "color", "typography", "spacing", "radius", "shadow", "grid", "icon", "motion"}
        c["tokens.schema"] = check(need <= req, f"schema required={sorted(req)}")
    except Exception as exc:  # noqa: BLE001
        c["tokens.schema"] = check(False, f"schema 不可读: {exc}")

    try:
        mt = load_json(ROOT / "templates" / "motion-tokens.json")
        need = {"duration", "easing", "distance", "scale", "stagger", "spring", "themes", "reducedMotion", "performance"}
        c["tokens.motion_template"] = check(need <= set(mt), f"keys={sorted(mt)}")
    except Exception as exc:  # noqa: BLE001
        c["tokens.motion_template"] = check(False, f"motion token 模板不可读: {exc}")
    return c


def _output_checks(out: Path) -> dict:
    c = {}
    p = out / "tokens" / "design-tokens.json"
    try:
        tokens = load_json(p)
        c["tokens.output_parse"] = check(isinstance(tokens, dict), "tokens/design-tokens.json")
    except Exception as exc:  # noqa: BLE001
        return {"tokens.output_parse": check(False, f"Token 不可读: {exc}")}

    need = {"schema_version", "color", "typography", "spacing", "radius", "shadow", "grid", "icon", "motion"}
    c["tokens.output_structure"] = check(need <= set(tokens), f"keys={sorted(tokens)}")
    default_sem = ((tokens.get("color") or {}).get("semantic") or {})
    issues = semantic_color_checks(default_sem, "default")
    c["tokens.output_default_contrast"] = check(not issues, "; ".join(issues[:6]) if issues else "默认主题对比度通过")

    theme_issues = []
    base_keys = set(default_sem)
    for tid in THEME_IDS:
        tp = out / "tokens" / "themes" / f"{tid}.json"
        if not tp.is_file():
            theme_issues.append(f"缺失主题 {tid}")
            continue
        try:
            theme = load_json(tp)
        except Exception as exc:  # noqa: BLE001
            theme_issues.append(f"{tid} 不可读: {exc}")
            continue
        sem = ((theme.get("color") or {}).get("semantic") or theme.get("semantic") or {})
        if set(sem) != base_keys:
            theme_issues.append(f"{tid} 语义键与默认主题不一致")
            continue
        for e in semantic_color_checks(sem, tid):
            theme_issues.append(e)
    c["tokens.output_themes"] = check(not theme_issues, "; ".join(theme_issues[:6]) if theme_issues else "三主题键一致且对比度通过")

    dark_issues = []
    design_modes = ((tokens.get("modes") or {}).get("dark") or {})
    for tid in THEME_IDS:
        tp = out / "tokens" / "themes" / f"{tid}.json"
        if not tp.is_file():
            dark_issues.append(f"缺失主题 {tid}")
            continue
        try:
            theme = load_json(tp)
        except Exception as exc:  # noqa: BLE001
            dark_issues.append(f"{tid} 不可读: {exc}")
            continue
        dark = (((theme.get("modes") or {}).get("dark") or {}).get("semantic") or {})
        if set(dark) != base_keys:
            dark_issues.append(f"{tid} 缺少 modes.dark.semantic 或键集合与默认主题不一致")
            continue
        for e in semantic_color_checks(dark, f"{tid}.dark"):
            dark_issues.append(e)
        design_dark = (design_modes.get(tid) or {}).get("semantic") or {}
        if design_dark != dark:
            dark_issues.append(f"{tid} design-tokens.json 的 modes.dark 与主题文件不一致")
    c["tokens.output_dark_themes"] = check(not dark_issues, "; ".join(dark_issues[:6]) if dark_issues else "三主题 × 暗色 6 套语义 Token 键一致且对比度通过")

    hardcoded = []
    scan_files = []
    comp_dir = out / "src" / "components"
    if comp_dir.is_dir():
        scan_files.extend(sorted(list(comp_dir.rglob("*.ts")) + list(comp_dir.rglob("*.css"))))
    ex_dir = out / "examples"
    if ex_dir.is_dir():
        for ext in ("*.html", "*.css", "*.ts", "*.js"):
            scan_files.extend(sorted(ex_dir.rglob(ext)))
    for fp in scan_files:
        for i, line in enumerate(fp.read_text(encoding="utf-8").splitlines(), 1):
            s = line.strip()
            if s.startswith("//") or s.startswith("*") or s.startswith("/*"):
                continue
            if re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(", line):
                hardcoded.append(f"{fp.relative_to(out).as_posix()}:{i}")
            if fp.suffix == ".ts" and re.search(r"theme\s*===|data-uk-theme", line):
                hardcoded.append(f"{fp.relative_to(out).as_posix()}:{i}:theme-branch")
    c["tokens.output_no_hardcoded_theme"] = check(
        not hardcoded,
        "硬编码/主题分支: " + ", ".join(hardcoded[:6]) if hardcoded else "组件与示例未硬编码色值或主题分支",
    )
    return c


def run(output: str | None = None) -> dict:
    if output:
        out = Path(output).expanduser().resolve()
        c = {"output.root": check(out.is_dir(), str(out))}
        if out.is_dir():
            c.update(_output_checks(out))
        return result(c, mode="output", output=str(out))
    return result(_workspace_checks(), mode="workspace")


def main() -> int:
    ap = argparse.ArgumentParser(description="校验设计 Token 与三主题")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--output", default=None)
    args = ap.parse_args()
    res = run(args.output)
    if args.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        for k, v in res["checks"].items():
            print(("PASS " if v["ok"] else "FAIL ") + k + " | " + str(v["detail"]))
    return 0 if res["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
