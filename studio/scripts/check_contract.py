#!/usr/bin/env python3
"""校验 UI Kit Studio 契约、模块清单与（可选）后续输出目录。"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, check, has_heading, load_json, require_files, result  # noqa: E402


def _workspace_checks() -> dict:
    c = {}
    contract_path = ROOT / "config" / "ui-kit.contract.json"
    try:
        contract = load_json(contract_path)
        c["contract.parse"] = check(isinstance(contract, dict), "config/ui-kit.contract.json")
    except Exception as exc:  # noqa: BLE001
        return {"contract.parse": check(False, f"契约不可读: {exc}")}

    tracks = contract.get("tracks") or []
    c["contract.tracks"] = check(tracks == ["ux", "ui", "motion", "code"], f"tracks={tracks}")

    themes = contract.get("themes") or []
    theme_ids = [t.get("id") for t in themes if isinstance(t, dict)]
    c["contract.themes"] = check(
        theme_ids == ["lavender", "playful", "saas-blue"]
        and any(t.get("default") is True for t in themes if isinstance(t, dict)),
        f"themes={theme_ids}",
    )

    stack = contract.get("stack") or {}
    c["contract.stack"] = check(
        stack.get("component_model") == "native-web-components"
        and stack.get("language") == "typescript"
        and stack.get("element_prefix") == "uk-"
        and "css-custom-properties" in str(stack.get("styling", "")),
        f"stack={stack.get('component_model')}/{stack.get('language')}/{stack.get('element_prefix')}",
    )

    missing_p = [p for p in contract.get("required_prompts", []) if not (ROOT / p).is_file()]
    c["contract.prompts"] = check(not missing_p, "缺失: " + ", ".join(missing_p) if missing_p else "全部存在")

    missing_t = [p for p in contract.get("required_templates", []) if not (ROOT / p).is_file()]
    c["contract.templates"] = check(not missing_t, "缺失: " + ", ".join(missing_t) if missing_t else "全部存在")

    missing_r = [p for p in contract.get("required_reference_docs", []) if not (ROOT / p).is_file()]
    c["contract.reference"] = check(not missing_r, "缺失: " + ", ".join(missing_r) if missing_r else "全部存在")

    try:
        catalog = load_json(ROOT / "modules" / "ui-kit-system" / "component-catalog.json")
        tiers = catalog.get("tiers") or {}
        prim = [x.get("id") for x in tiers.get("primitives", []) if isinstance(x, dict)]
        comp = [x.get("id") for x in tiers.get("composites", []) if isinstance(x, dict)]
        contract_prim = (contract.get("component_tiers") or {}).get("primitives") or []
        contract_comp = (contract.get("component_tiers") or {}).get("composites") or []
        missing_catalog = [x for x in contract_prim + contract_comp if x not in prim + comp]
        incomplete = [x.get("id") for x in tiers.get("primitives", []) + tiers.get("composites", [])
                      if not all(k in x for k in ("required_states", "motion", "accessibility"))]
        c["contract.catalog"] = check(
            not missing_catalog and not incomplete and len(prim) >= 20 and len(comp) >= 15,
            f"primitives={len(prim)} composites={len(comp)} missing={missing_catalog[:5]} incomplete={incomplete[:5]}",
        )
    except Exception as exc:  # noqa: BLE001
        c["contract.catalog"] = check(False, f"组件目录不可读: {exc}")

    try:
        manifest = load_json(ROOT / "modules" / "ui-kit-system" / "manifest.json")
        issues = []
        for rel, want in (manifest.get("files") or {}).items():
            fp = ROOT / "modules" / "ui-kit-system" / rel
            if not fp.is_file():
                issues.append(f"missing:{rel}")
            elif hashlib.sha256(fp.read_bytes()).hexdigest() != want:
                issues.append(f"hash:{rel}")
        c["contract.module_manifest"] = check(not issues, "; ".join(issues[:5]) if issues else "模块清单哈希一致")
    except Exception as exc:  # noqa: BLE001
        c["contract.module_manifest"] = check(False, f"模块清单不可读: {exc}")

    pages = contract.get("page_templates") or []
    page_issues = []
    for page in pages:
        for sec in page.get("required_sections", []):
            if not has_heading((ROOT / "templates" / "page-template-spec.md").read_text(encoding="utf-8"), sec):
                page_issues.append(f"{page.get('id')}:{sec}")
    c["contract.page_templates"] = check(
        len(pages) == 4 and not page_issues,
        f"pages={len(pages)} template_missing={page_issues[:5]}",
    )

    a11y = contract.get("accessibility") or {}
    c["contract.accessibility"] = check(
        a11y.get("standard") == "WCAG 2.2 AA"
        and a11y.get("min_contrast_text") == 4.5
        and a11y.get("reduced_motion_required") is True
        and a11y.get("keyboard_operable") is True,
        f"standard={a11y.get('standard')} contrast={a11y.get('min_contrast_text')} reduced_motion={a11y.get('reduced_motion_required')}",
    )

    modes = contract.get("deliverable_modes") or []
    c["contract.deliverable_modes"] = check(
        {"code", "design-spec", "motion-spec", "ux-spec"} <= set(modes),
        f"modes={modes}",
    )

    comp_sections = contract.get("component_required_sections") or []
    comp_tpl_text = (ROOT / "templates" / "component-spec.md").read_text(encoding="utf-8")
    missing_cs = [sec for sec in comp_sections if not has_heading(comp_tpl_text, sec)]
    c["contract.component_sections"] = check(
        bool(comp_sections) and not missing_cs,
        f"missing={missing_cs}" if missing_cs else f"{len(comp_sections)} 个组件章节齐全",
    )

    ux_map = contract.get("ux_section_map") or {}
    ux_sections = contract.get("ux_required_sections") or []
    missing_ux = [sec for sec in ux_sections if sec not in ux_map]
    missing_ux_files = [ux_map[sec] for sec in ux_sections if sec in ux_map and not (ROOT / ux_map[sec]).is_file()]
    c["contract.ux_sections"] = check(
        bool(ux_sections) and not missing_ux and not missing_ux_files,
        f"unmapped={missing_ux} missing_files={missing_ux_files[:4]}",
    )

    try:
        gates = contract.get("quality_gates") or []
        module_gates = load_json(ROOT / "modules" / "ui-kit-system" / "quality-gates.json").get("gates") or []
        gate_ids = [g.get("id") for g in module_gates if isinstance(g, dict)]
        c["contract.quality_gates"] = check(
            bool(gates) and set(gates) == set(gate_ids),
            f"contract={gates} module={gate_ids}",
        )
    except Exception as exc:  # noqa: BLE001
        c["contract.quality_gates"] = check(False, f"质量闸门不可读: {exc}")
    return c


def _output_checks(out: Path) -> dict:
    c = {}
    try:
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
    except Exception as exc:  # noqa: BLE001
        return {"output.contract": check(False, str(exc))}
    pages = contract.get("page_templates") or []
    req = [
        "tokens/design-tokens.json", "tokens/motion-tokens.json",
        "docs/ui-kit-brief.md", "docs/style-dna.md",
        "docs/design-system/foundations.md", "docs/design-system/theme-spec.md",
        "docs/components/inventory.md",
        "docs/motion/motion-system.md", "docs/motion/reduced-motion.md",
        "docs/qa/visual-qa.md", "docs/qa/accessibility-report.md",
        "docs/reviews/independent-review.md", "docs/handoff.md",
        "README.md", "package.json",
    ] + [f"tokens/themes/{t}.json" for t in ("lavender", "playful", "saas-blue")]
    missing = [r for r in req if not (out / r).is_file()]
    c["output.required_files"] = check(not missing, "缺失: " + ", ".join(missing) if missing else "全部存在")

    page_issues = []
    for page in pages:
        pid = page.get("id")
        p = out / "docs" / "pages" / f"{pid}.md"
        if not p.is_file():
            page_issues.append(f"{pid}:missing")
            continue
        text = p.read_text(encoding="utf-8")
        for sec in page.get("required_sections", []):
            if not has_heading(text, sec):
                page_issues.append(f"{pid}:{sec}")
        ex = out / "examples" / pid
        if not ex.is_dir():
            page_issues.append(f"{pid}:no-example")
        else:
            entry = next((ex / n for n in ("index.html", "README.md") if (ex / n).is_file()), None)
            if entry is None or len(entry.read_text(encoding="utf-8").strip()) < 40:
                page_issues.append(f"{pid}:example-content")
    c["output.pages"] = check(not page_issues, "; ".join(page_issues[:8]) if page_issues else "四类页面模板与示例齐全")

    tiers = (contract.get("component_tiers") or {})
    wanted = list(tiers.get("primitives") or []) + list(tiers.get("composites") or [])
    comp_sections = contract.get("component_required_sections") or []
    comp_issues = []
    for cid in wanted:
        doc = out / "docs" / "components" / f"{cid}.md"
        if not doc.is_file():
            comp_issues.append(f"doc:{cid}")
        else:
            dt = doc.read_text(encoding="utf-8")
            missing_sec = [sec for sec in comp_sections if not has_heading(dt, sec)]
            if missing_sec:
                comp_issues.append(f"doc-section:{cid}:{missing_sec[0]}")
        src = out / "src" / "components" / f"{cid}.ts"
        if not src.is_file():
            comp_issues.append(f"src:{cid}")
        else:
            st = src.read_text(encoding="utf-8")
            if "customElements.define" not in st or "HTMLElement" not in st:
                comp_issues.append(f"src-stub:{cid}")
    c["output.components"] = check(
        not comp_issues,
        f"expected={len(wanted)} issues={comp_issues[:8]}" if comp_issues else f"{len(wanted)} 个组件规格与实现齐全",
    )

    docs_required = [
        "docs/ux/ux-brief.md", "docs/ux/personas-jtbd.md", "docs/ux/ia-map.md",
        "docs/ux/user-flows.md", "docs/ux/ux-copy.md", "docs/ux/usability-test-plan.md",
        "docs/ux/heuristic-review.md", "docs/ux/accessibility-requirements.md",
    ]
    missing_ux = [r for r in docs_required if not (out / r).is_file()]
    c["output.ux_docs"] = check(not missing_ux, "缺失: " + ", ".join(missing_ux) if missing_ux else "UX 文档齐全")

    wireframes = out / "docs" / "ux" / "wireframes"
    wf = list(wireframes.glob("*.md")) if wireframes.is_dir() else []
    c["output.wireframes"] = check(len(wf) >= len(pages), f"wireframes={len(wf)} need>={len(pages)}")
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
    ap = argparse.ArgumentParser(description="校验 UI Kit Studio 契约与输出结构")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--output", default=None, help="校验后续生成的 UI Kit 输出目录")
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
