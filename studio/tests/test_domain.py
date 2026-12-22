#!/usr/bin/env python3
"""UI Kit Studio 领域单元测试（仅标准库 unittest，必须有断言）。"""
from __future__ import annotations

import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import check_contract  # noqa: E402
import check_motion  # noqa: E402
import check_tokens  # noqa: E402
import check_ux  # noqa: E402
from common import SEMANTIC_KEYS, contrast_ratio, load_json, semantic_color_checks  # noqa: E402


def _seed_to_semantic(seed: dict) -> dict:
    return {
        "background": seed["background"], "surface": seed["surface"], "surface-alt": seed["surface_alt"],
        "text": seed["ink"], "text-muted": seed["ink_muted"], "primary": seed["primary"],
        "on-primary": seed["on_primary"], "border": seed["border"], "border-strong": seed["border_strong"],
        "success": seed["success"], "warning": seed["warning"], "danger": seed["danger"], "info": seed["info"],
    }


def make_valid_output(root: Path) -> None:
    contract = load_json(ROOT / "config" / "ui-kit.contract.json")
    (root / "tokens" / "themes").mkdir(parents=True)
    default_sem = _seed_to_semantic(contract["themes"][0]["seed"])
    tokens = {
        "schema_version": "1.0", "color": {"semantic": default_sem},
        "typography": {"fontFamily": {}, "fontSize": {}, "fontWeight": {}, "lineHeight": {}},
        "spacing": {"1": "4px", "2": "8px", "3": "12px", "4": "16px"},
        "radius": {"sm": "8px", "md": "12px", "lg": "24px", "pill": "999px"},
        "shadow": {"sm": "0 1px 2px rgba(0,0,0,.06)", "md": "0 8px 24px rgba(0,0,0,.08)", "lg": "0 16px 40px rgba(0,0,0,.12)"},
        "grid": {"container": "1200px", "columns": 12, "breakpoints": {"sm": "640px", "md": "768px", "lg": "1280px"}},
        "icon": {"size": {"sm": "16px", "md": "20px", "lg": "24px"}, "strokeWidth": "1.75"},
        "motion": {"duration": "motion-tokens.json", "easing": "motion-tokens.json"},
        # 明暗 6 套：design-tokens.json 汇总三主题暗色语义，须与各主题文件一致
        "modes": {"dark": {}},
    }
    for theme in contract["themes"]:
        tid = theme["id"]
        sem = _seed_to_semantic(theme["seed"])
        dark_sem = _seed_to_semantic(theme["dark_seed"])
        tokens["modes"]["dark"][tid] = {"semantic": dark_sem}
        (root / "tokens" / "themes" / f"{tid}.json").write_text(
            json.dumps(
                {"schema_version": "1.0", "color": {"semantic": sem}, "modes": {"dark": {"semantic": dark_sem}}},
                ensure_ascii=False, indent=2),
            encoding="utf-8")
    (root / "tokens" / "design-tokens.json").write_text(json.dumps(tokens, ensure_ascii=False, indent=2), encoding="utf-8")
    motion = load_json(ROOT / "templates" / "motion-tokens.json")
    (root / "tokens" / "motion-tokens.json").write_text(json.dumps(motion, ensure_ascii=False, indent=2), encoding="utf-8")

    for rel, text in {
        "docs/ui-kit-brief.md": "# Brief\n\n" + "范围与目标。" * 80,
        "docs/style-dna.md": "# Style DNA\n\n" + "视觉 DNA。" * 80,
        "docs/design-system/foundations.md": "# Foundations\n\n" + "设计基础。" * 80,
        "docs/design-system/theme-spec.md": "# Themes\n\n" + "三主题规范。" * 80,
        "docs/qa/visual-qa.md": "# Visual QA\n\n" + "视觉检查。" * 80,
        "docs/qa/accessibility-report.md": "# A11y\n\n" + "无障碍检查。" * 80,
        "docs/reviews/independent-review.md": "# Review\n\n" + "独立评审。" * 80,
        "docs/handoff.md": "# Handoff\n\n" + "交接说明。" * 80,
        "README.md": "# UI Kit\n\n" + "使用说明。" * 80,
        "package.json": '{"name":"ui-kit","version":"1.0.0","type":"module"}',
        "docs/motion/motion-system.md": "# Motion\n\nprefers-reduced-motion 降级与动效系统。" * 30,
        "docs/motion/reduced-motion.md": "# Reduced Motion\n\nprefers-reduced-motion 下移除位移与循环。" * 30,
    }.items():
        p = root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")

    comp_sections = contract.get("component_required_sections") or []
    for cid in contract["component_tiers"]["primitives"] + contract["component_tiers"]["composites"]:
        d = root / "docs" / "components" / f"{cid}.md"
        d.parent.mkdir(parents=True, exist_ok=True)
        body = [f"# {cid}", ""]
        for sec in comp_sections:
            body += [f"## {sec}", "", f"{sec} 的规格说明。", ""]
        d.write_text("\n".join(body), encoding="utf-8")
        s = root / "src" / "components" / f"{cid}.ts"
        s.parent.mkdir(parents=True, exist_ok=True)
        cls = "Uk" + "".join(part.capitalize() for part in cid.split("-"))
        s.write_text(
            f"export class {cls} extends HTMLElement {{}}\n"
            f"if (!customElements.get('{cid}')) customElements.define('{cid}', {cls});\n",
            encoding="utf-8",
        )
    inv = root / "docs" / "components" / "inventory.md"
    inv.write_text("# Inventory\n\n" + "组件清单。" * 40, encoding="utf-8")

    pages = contract["page_templates"]
    for page in pages:
        pid = page["id"]
        body = [f"# {pid}"]
        for sec in page["required_sections"]:
            body.append(f"\n## {sec}\n\n" + f"{sec} 的说明与验收内容。" * 20)
        body.append("\nloading empty error 状态均有文案与恢复路径。")
        p = root / "docs" / "pages" / f"{pid}.md"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("\n".join(body), encoding="utf-8")
        (root / "examples" / pid).mkdir(parents=True, exist_ok=True)
        (root / "examples" / pid / "index.html").write_text(
            f"<!doctype html><html lang='zh-CN'><body><main><h1>{pid}</h1><p>示例页面内容。</p></main></body></html>\n",
            encoding="utf-8",
        )
        w = root / "docs" / "ux" / "wireframes" / f"{pid}.md"
        w.parent.mkdir(parents=True, exist_ok=True)
        w.write_text(f"# {pid} 线框\n\n" + "线框与交互说明。" * 30, encoding="utf-8")

    ux = {
        "docs/ux/ux-brief.md": "# UX Brief\n\n成功指标与设计原则。" * 40,
        "docs/ux/personas-jtbd.md": "# Personas\n\n用户画像与 JTBD。" * 40,
        "docs/ux/ia-map.md": "# IA\n\n信息架构与导航。" * 40,
        "docs/ux/user-flows.md": "# Flows\n\n## 状态流\n\n" + "".join(f"### 流程 F{i}\n\n步骤与状态。\n\n" for i in range(1, 5)),
        "docs/ux/ux-copy.md": "# Copy\n\n空数据 错误 成功 确认 文案。" * 30,
        "docs/ux/usability-test-plan.md": "# Test Plan\n\n任务脚本与观察指标。" * 40,
        "docs/ux/heuristic-review.md": "# Heuristic\n\n启发式评估。" * 40,
        "docs/ux/accessibility-requirements.md": "# A11y\n\nWCAG 2.2 AA。" * 40,
        "docs/ux/traceability.md": "# Traceability\n\n用户任务到组件。" * 40,
    }
    for rel, text in ux.items():
        p = root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")

    md = root / "src" / "motion"
    md.mkdir(parents=True, exist_ok=True)
    (md / "motion.css").write_text("@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }\n", encoding="utf-8")
    (md / "animate.ts").write_text(
        "export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;\n"
        "export function cleanup(a: Animation) { a.cancel(); }\n", encoding="utf-8")


class WorkspaceChecks(unittest.TestCase):
    def test_contract_workspace_passes(self):
        res = check_contract.run()
        self.assertTrue(res["ok"], json.dumps(res, ensure_ascii=False)[:1200])

    def test_tokens_workspace_passes(self):
        res = check_tokens.run()
        self.assertTrue(res["ok"], json.dumps(res, ensure_ascii=False)[:1200])

    def test_ux_workspace_passes(self):
        res = check_ux.run()
        self.assertTrue(res["ok"], json.dumps(res, ensure_ascii=False)[:1200])

    def test_motion_workspace_passes(self):
        res = check_motion.run()
        self.assertTrue(res["ok"], json.dumps(res, ensure_ascii=False)[:1200])

    def test_prompt_index_files_exist(self):
        idx = load_json(ROOT / "prompts" / "index.json")
        missing = [m["path"] for m in idx["modules"] if not (ROOT / m["path"]).is_file()]
        self.assertEqual(missing, [])
        self.assertGreaterEqual(len(idx["modules"]), 15)

    def test_module_manifest_hashes(self):
        import hashlib
        manifest = load_json(ROOT / "modules" / "ui-kit-system" / "manifest.json")
        for rel, want in manifest["files"].items():
            got = hashlib.sha256((ROOT / "modules" / "ui-kit-system" / rel).read_bytes()).hexdigest()
            self.assertEqual(got, want, rel)

    def test_no_absolute_paths_in_docs_or_code(self):
        slash = chr(47)
        bs = chr(92)
        # 真实绝对路径形态：盘符需位于非标识符边界之后且带路径段，POSIX 家目录/挂载点需带路径段。
        # 形如 [A-Za-z]:<反斜杠> 的正则字面量、单独的目录前缀与 URL 均不算真实路径。
        # 反斜杠分隔符类须写成两个反斜杠，单个会被当作转义序列而漏配。
        drive = "(?:^|[^A-Za-z0-9_.-])[A-Za-z]:" + "[" + bs + bs + slash + "]{1,2}[A-Za-z0-9_.-]"
        posix = "(?:" + slash + "(?:home|mnt)" + slash + ")[A-Za-z0-9_.-]"
        pat = re.compile(drive + "|" + posix)
        # 第三方依赖与构建产物不是工作区作者内容：排除 node_modules / dist，
        # 否则 output/<kit>/node_modules 里第三方文档中的示例绝对路径会被误判。
        # .patch-backups 是补丁应用器的运行时备份目录（含机器专属 root 元数据），同样排除。
        # .workbuddy 是工具生成的记忆区，不属于作者交付内容。
        skip = {".inherit", "evidence", ".starwork", "__pycache__", ".git", "node_modules", "dist",
                ".patch-backups", ".workbuddy"}
        # 继承基线锁定文件内容不可改（含 Windows 平台路径常量），按清单精确排除而非整目录排除。
        inherit_locked = set(load_json(ROOT / ".inherit" / "manifest.json").get("files", {}))
        issues = []
        for p in ROOT.rglob("*"):
            if not p.is_file() or p.suffix.lower() not in {".py", ".md", ".json", ".txt", ".css", ".ts", ".cmd"}:
                continue
            rel = p.relative_to(ROOT)
            if any(part in skip for part in rel.parts):
                continue
            if rel.as_posix() in inherit_locked:
                continue
            if pat.search(p.read_text(encoding="utf-8", errors="ignore")):
                issues.append(rel.as_posix())
        self.assertEqual(issues, [])


class Validators(unittest.TestCase):
    def test_contrast_ratio_black_white(self):
        self.assertEqual(contrast_ratio("#000000", "#FFFFFF"), 21.0)
        self.assertEqual(contrast_ratio("#6C5CE7", "#6C5CE7"), 1.0)

    def test_theme_seed_contrast_passes(self):
        contract = load_json(ROOT / "config" / "ui-kit.contract.json")
        for theme in contract["themes"]:
            sem = _seed_to_semantic(theme["seed"])
            self.assertEqual(set(sem), set(SEMANTIC_KEYS))
            self.assertEqual(semantic_color_checks(sem, theme["id"]), [])

    def test_valid_minimal_output_passes(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "out"
            make_valid_output(out)
            for name, mod in (("contract", check_contract), ("tokens", check_tokens), ("ux", check_ux), ("motion", check_motion)):
                res = mod.run(str(out))
                self.assertTrue(res["ok"], name + ": " + json.dumps(res, ensure_ascii=False)[:1600])

    def test_invalid_outputs_are_rejected(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "out"
            out.mkdir()
            self.assertFalse(check_contract.run(str(out))["ok"])
            self.assertFalse(check_tokens.run(str(out))["ok"])
            self.assertFalse(check_ux.run(str(out))["ok"])
            self.assertFalse(check_motion.run(str(out))["ok"])

    def test_hardcoded_color_in_component_rejected(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "out"
            make_valid_output(out)
            (out / "src" / "components" / "uk-button.ts").write_text(
                "export const style = 'color: #ff00ff';\n", encoding="utf-8")
            res = check_tokens.run(str(out))
            self.assertFalse(res["ok"])
            self.assertIn("tokens.output_no_hardcoded_theme", res["checks"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
