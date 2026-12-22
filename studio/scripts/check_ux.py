#!/usr/bin/env python3
"""校验 UX 设计模板与后续输出的 UX 完整性。"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, check, has_heading, load_json, result  # noqa: E402

UX_DOCS = [
    "docs/ux/ux-brief.md", "docs/ux/personas-jtbd.md", "docs/ux/ia-map.md",
    "docs/ux/user-flows.md", "docs/ux/ux-copy.md", "docs/ux/usability-test-plan.md",
    "docs/ux/heuristic-review.md", "docs/ux/accessibility-requirements.md",
    "docs/ux/traceability.md",
]
STATE_WORDS = ("loading", "empty", "error")


def _workspace_checks() -> dict:
    c = {}
    try:
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
    except Exception as exc:  # noqa: BLE001
        return {"ux.contract": check(False, str(exc))}

    ux_tpl = ROOT / "templates" / "ux-brief.md"
    flow_tpl = ROOT / "templates" / "user-flow.md"
    copy_tpl = ROOT / "templates" / "ux-copy.md"
    page_tpl = ROOT / "templates" / "page-template-spec.md"
    tpl_issues = []
    for fp, words in ((ux_tpl, ("成功指标", "设计原则")), (flow_tpl, ("核心任务流", "状态流", "边界情况")), (copy_tpl, ("语气", "状态文案", "表单"))):
        if not fp.is_file():
            tpl_issues.append(f"missing:{fp.name}")
            continue
        text = fp.read_text(encoding="utf-8")
        for w in words:
            if w not in text:
                tpl_issues.append(f"{fp.name}:{w}")
    c["ux.templates"] = check(not tpl_issues, "; ".join(tpl_issues[:6]) if tpl_issues else "UX 模板关键章节齐全")

    page_issues = []
    page_text = page_tpl.read_text(encoding="utf-8") if page_tpl.is_file() else ""
    for page in contract.get("page_templates", []):
        for sec in page.get("required_sections", []):
            if not has_heading(page_text, sec):
                page_issues.append(f"{page.get('id')}:{sec}")
    c["ux.page_template_sections"] = check(not page_issues, "; ".join(page_issues[:6]) if page_issues else "页面模板必需章节齐全")

    prompt_issues = []
    for p in ("prompts/ux-design.md", "prompts/page-templates.md"):
        if not (ROOT / p).is_file():
            prompt_issues.append(f"missing:{p}")
    c["ux.prompts"] = check(not prompt_issues, "; ".join(prompt_issues) if prompt_issues else "UX 提示词存在")
    return c


def _output_checks(out: Path) -> dict:
    c = {}
    try:
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
    except Exception as exc:  # noqa: BLE001
        return {"ux.output_contract": check(False, str(exc))}

    missing = [r for r in UX_DOCS if not (out / r).is_file()]
    c["ux.output_docs"] = check(not missing, "缺失: " + ", ".join(missing) if missing else "UX 文档齐全")

    text_issues = []
    flows = out / "docs" / "ux" / "user-flows.md"
    if flows.is_file():
        ft = flows.read_text(encoding="utf-8")
        if "流程" not in ft and "Flow" not in ft or "状态流" not in ft and "State" not in ft:
            text_issues.append("user-flows 缺少任务流或状态流")
        import re as _re
        if len(_re.findall(r"(?m)^#{2,4}\s*(?:流程|Flow|F\d)", ft)) < 4:
            text_issues.append("user-flows 少于 4 条核心任务流")
    copy = out / "docs" / "ux" / "ux-copy.md"
    if copy.is_file():
        ct = copy.read_text(encoding="utf-8").lower()
        for label, alts in (("空", ("空", "empty")), ("错误", ("错误", "error")), ("成功", ("成功", "success")), ("确认", ("确认", "confirm"))):
            if not any(w in ct for w in alts):
                text_issues.append(f"ux-copy 缺少: {label}")
    c["ux.output_content"] = check(not text_issues, "; ".join(text_issues[:6]) if text_issues else "任务流与文案覆盖关键场景")

    pages = contract.get("page_templates") or []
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
        low = text.lower()
        for w in STATE_WORDS:
            if w not in low:
                page_issues.append(f"{pid}:state-{w}")
        if len(text.strip()) < 400:
            page_issues.append(f"{pid}:too-short")
    c["ux.output_pages"] = check(not page_issues, "; ".join(page_issues[:8]) if page_issues else "四类页面模板 UX 章节齐全")

    wf_dir = out / "docs" / "ux" / "wireframes"
    wf = sorted(wf_dir.glob("*.md")) if wf_dir.is_dir() else []
    wf_issues = [f"{p.get('id')}:no-wireframe" for p in pages if not any(p.get("id") in f.name for f in wf)]
    c["ux.output_wireframes"] = check(not wf_issues, "; ".join(wf_issues) if wf_issues else f"wireframes={len(wf)}")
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
    ap = argparse.ArgumentParser(description="校验 UX 设计与页面模板")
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
