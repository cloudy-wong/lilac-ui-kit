#!/usr/bin/env python3
"""校验动效 Token、reduced-motion、清理与性能约束。"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, check, has_heading, load_json, result  # noqa: E402

MOTION_KEYS = {"duration", "easing", "distance", "scale", "stagger", "spring", "themes", "reducedMotion", "performance"}
FORBIDDEN_ANIM = re.compile(
    r"(?:transition|animation)\s*:\s*[^;{}]*(?:\bwidth\b|\bheight\b|\btop\b|\bleft\b|\bmargin\b|\bpadding\b)",
    re.I,
)


def _workspace_checks() -> dict:
    c = {}
    try:
        mt = load_json(ROOT / "templates" / "motion-tokens.json")
        c["motion.template_keys"] = check(MOTION_KEYS <= set(mt), f"keys={sorted(mt)}")
    except Exception as exc:  # noqa: BLE001
        return {"motion.template": check(False, f"动效模板不可读: {exc}")}

    dur = mt.get("duration") or {}
    c["motion.durations"] = check(
        all(k in dur for k in ("instant", "fast", "normal", "slow", "page")),
        f"duration={sorted(dur)}",
    )
    eas = mt.get("easing") or {}
    c["motion.easings"] = check(
        all(k in eas for k in ("standard", "enter", "exit", "emphasized", "spring")),
        f"easing={sorted(eas)}",
    )
    rm = mt.get("reducedMotion") or {}
    c["motion.reduced_motion_contract"] = check(
        bool(rm.get("strategy")) and bool(rm.get("keep")),
        f"strategy={rm.get('strategy')}",
    )
    perf = mt.get("performance") or {}
    forbidden = set(perf.get("forbiddenProperties") or [])
    c["motion.performance_contract"] = check(
        {"width", "height", "top", "left"} <= forbidden and perf.get("cleanupRequired") is True,
        f"forbidden={sorted(forbidden)} cleanup={perf.get('cleanupRequired')}",
    )
    try:
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
        need = set(contract.get("motion_required_fields") or [])
        sections = set(mt.get("specSections") or [])
        missing = sorted(need - sections)
        tpl = (ROOT / "templates" / "motion-spec.md").read_text(encoding="utf-8")
        tpl_missing = [k for k in ("enter", "state-change", "exit", "reduced-motion", "清理", "测试") if k not in tpl.lower()]
        c["motion.spec_template"] = check(
            not missing and not tpl_missing,
            f"contract_missing={missing} template_missing={tpl_missing}" if (missing or tpl_missing) else "动效规格字段与组件动效模板齐全",
        )
    except Exception as exc:  # noqa: BLE001
        c["motion.spec_template"] = check(False, str(exc))
    c["motion.prompt"] = check((ROOT / "prompts" / "motion-system.md").is_file(), "prompts/motion-system.md")
    return c


def _output_checks(out: Path) -> dict:
    c = {}
    try:
        mt = load_json(out / "tokens" / "motion-tokens.json")
        c["motion.output_parse"] = check(isinstance(mt, dict), "tokens/motion-tokens.json")
    except Exception as exc:  # noqa: BLE001
        return {"motion.output_parse": check(False, f"动效 Token 不可读: {exc}")}
    c["motion.output_keys"] = check(MOTION_KEYS <= set(mt), f"keys={sorted(mt)}")
    themes = mt.get("themes") or {}
    c["motion.output_themes"] = check(
        {"lavender", "playful", "saas-blue"} <= set(themes), f"themes={sorted(themes)}"
    )
    rm = mt.get("reducedMotion") or {}
    c["motion.output_reduced_motion_contract"] = check(bool(rm.get("strategy")), f"strategy={rm.get('strategy')}")

    docs = out / "docs" / "motion"
    d_issues = []
    for name in ("motion-system.md", "reduced-motion.md"):
        p = docs / name
        if not p.is_file():
            d_issues.append(f"missing:{name}")
            continue
        t = p.read_text(encoding="utf-8")
        if len(t.strip()) < 400:
            d_issues.append(f"short:{name}")
        if "reduced-motion" not in t.lower() and "prefers-reduced-motion" not in t.lower():
            d_issues.append(f"no-reduced-motion:{name}")
    c["motion.output_docs"] = check(not d_issues, "; ".join(d_issues) if d_issues else "动效文档齐全")

    motion_dir = out / "src" / "motion"
    src_issues = []
    css_files = list(motion_dir.glob("*.css")) if motion_dir.is_dir() else []
    ts_files = list(motion_dir.glob("*.ts")) if motion_dir.is_dir() else []
    if not css_files:
        src_issues.append("missing:src/motion/*.css")
    if not ts_files:
        src_issues.append("missing:src/motion/*.ts")
    css_text = "\n".join(p.read_text(encoding="utf-8") for p in css_files)
    ts_text = "\n".join(p.read_text(encoding="utf-8") for p in ts_files)
    if "prefers-reduced-motion" not in css_text and "prefers-reduced-motion" not in ts_text:
        src_issues.append("no prefers-reduced-motion implementation")
    if not re.search(r"matchMedia|cancel\(|disconnect\(|removeEventListener|clearTimeout", ts_text):
        src_issues.append("no reduced-motion detection or cleanup")
    if not re.search(r"cancel\(|disconnect\(|removeEventListener|clearTimeout", ts_text):
        src_issues.append("no animation cleanup")
    c["motion.output_src"] = check(not src_issues, "; ".join(src_issues) if src_issues else "动效实现包含降级与清理")

    anim_issues = []
    scan_dirs = [out / "src" / "motion", out / "src" / "components"]
    for d in scan_dirs:
        if not d.is_dir():
            continue
        for fp in sorted(list(d.rglob("*.css")) + list(d.rglob("*.ts"))):
            for i, line in enumerate(fp.read_text(encoding="utf-8").splitlines(), 1):
                if FORBIDDEN_ANIM.search(line):
                    anim_issues.append(f"{fp.relative_to(out).as_posix()}:{i}")
    c["motion.output_no_layout_animation"] = check(not anim_issues, "布局属性动画: " + ", ".join(anim_issues[:6]) if anim_issues else "未发现布局属性动画")

    comp_issues = []
    comp_dir = out / "docs" / "components"
    if comp_dir.is_dir():
        for fp in sorted(comp_dir.glob("*.md")):
            if fp.name.lower() in ("readme.md", "inventory.md"):
                continue
            if not has_heading(fp.read_text(encoding="utf-8"), "motion"):
                comp_issues.append(fp.stem)
    c["motion.output_component_specs"] = check(not comp_issues, "缺少 motion 章节: " + ", ".join(comp_issues[:8]) if comp_issues else "组件规格均含 motion 章节")

    page_issues = []
    pages_dir = out / "docs" / "pages"
    if pages_dir.is_dir():
        for fp in sorted(pages_dir.glob("*.md")):
            if not has_heading(fp.read_text(encoding="utf-8"), "motion"):
                page_issues.append(fp.stem)
    c["motion.output_page_specs"] = check(not page_issues, "缺少 motion 章节: " + ", ".join(page_issues[:8]) if page_issues else "页面模板均含 motion 章节")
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
    ap = argparse.ArgumentParser(description="校验动效系统与 reduced-motion")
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
