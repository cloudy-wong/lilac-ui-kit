#!/usr/bin/env python3
"""Lilac UI Kit 质量检查（纯标准库，零依赖）。

用法:
  python tools/check.py            # 人类可读结果；全部通过退出 0，否则退出 1
  python tools/check.py --json     # 输出 JSON（便于归档到 evidence/）
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_tokens  # noqa: E402

TOKENS_JSON = ROOT / "tokens" / "tokens.json"
TOKENS_CSS = ROOT / "tokens" / "tokens.css"
BASE_CSS = ROOT / "css" / "base.css"
COMPONENTS_CSS = ROOT / "css" / "components.css"
COMPOSITES_CSS = ROOT / "css" / "composites.css"
PREVIEW_CSS = ROOT / "preview" / "preview.css"
ICONS_JS = ROOT / "js" / "icons.js"
COMPONENTS_JS = ROOT / "js" / "components.js"
# 仅检查 Lilac UI Kit 自身的页面；studio/ 是独立工作区，其产物有自己的检查脚本
HTML_FILES = sorted(
    p for p in [ROOT / "index.html", *ROOT.glob("templates/*.html"), *ROOT.glob("preview/*.html")]
    if p.is_file()
)

REQUIRED_FILES = [
    "tokens/tokens.json", "tokens/tokens.css",
    "css/base.css", "css/components.css", "css/composites.css",
    "js/icons.js", "js/components.js",
    "templates/project-dashboard.html", "templates/learning-home.html",
    "templates/learning-plan.html", "templates/course-activity.html", "templates/starter.html",
    "preview/index.html", "preview/foundations.html", "preview/components.html", "preview/theme-lab.html",
    "preview/preview.css",
    "README.md", "DESIGN.md", "TOKENS.md", "COMPONENTS.md", "CHANGELOG.md", "LICENSE",
    "tools/build_tokens.py", "tools/check.py",
]
REQUIRED_SEMANTIC = [
    "bg", "bg-subtle", "surface", "surface-2", "surface-3", "surface-inverse",
    "text", "text-muted", "text-subtle", "text-inverse", "text-on-primary",
    "border", "border-strong", "border-subtle", "border-control",
    "primary", "primary-hover", "primary-active", "primary-soft", "primary-contrast",
    "accent", "accent-soft", "focus", "overlay",
    "blue", "blue-soft", "mint", "mint-soft", "orange", "orange-soft", "pink", "pink-soft",
    "yellow", "yellow-soft", "red", "red-soft", "violet", "violet-soft",
]
SIZE_BUDGET_KB = 250

HEX_RE = re.compile(r"#[0-9a-fA-F]{3,8}\b")
COLOR_FN_RE = re.compile(r"\b(?:rgba?|hsla?|hwb|oklab|oklch)\s*\(")
VAR_DEF_RE = re.compile(r"(--uik-[a-z0-9-]+)\s*:")
VAR_USE_RE = re.compile(r"var\(\s*(--uik-[a-z0-9-]+)\s*(,)?")
STYLE_BLOCK_RE = re.compile(r"<style[^>]*>(.*?)</style>", re.S)
STYLE_ATTR_RE = re.compile(r'style="([^"]*)"')
TAG_RE_CACHE: dict[str, re.Pattern] = {}


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def add(checks: list, cid: str, ok: bool, detail: str, errors: list | None = None) -> None:
    checks.append({"id": cid, "ok": bool(ok), "detail": detail, "errors": (errors or [])[:12]})


def html_style_regions(text: str) -> list[str]:
    regions = STYLE_BLOCK_RE.findall(text)
    regions += STYLE_ATTR_RE.findall(text)
    return regions


def extract_icon_names() -> list[str]:
    src = read(ICONS_JS)
    m = re.search(r"var ICONS = \{(.*?)\n  \};", src, re.S)
    if not m:
        return []
    return re.findall(r'^ {4}"?([a-z0-9-]+)"?:\s*\'', m.group(1), re.M)


def check_tokens_sync() -> tuple[bool, str, list]:
    data = json.loads(read(TOKENS_JSON))
    expected = build_tokens.build_css(data)
    actual = read(TOKENS_CSS)
    if expected == actual:
        return True, f"tokens.css 与 tokens.json 一致（{len(actual)} 字节）", []
    return False, "tokens.css 与 tokens.json 不一致，请运行 python tools/build_tokens.py", []


def check_theme_coverage() -> tuple[bool, str, list]:
    data = json.loads(read(TOKENS_JSON))
    shared = data["shared"]
    issues = []
    for theme_id, theme in data["themes"].items():
        for mode in ("light", "dark"):
            keys = set(theme[mode]) | set(shared[mode])
            missing = [k for k in REQUIRED_SEMANTIC if k not in keys]
            if missing:
                issues.append(f"{theme_id}.{mode} 缺少: {', '.join(missing)}")
    ok = not issues
    return ok, f"3 主题 × 2 模式均覆盖 {len(REQUIRED_SEMANTIC)} 个必需语义令牌" if ok else "语义令牌缺失", issues


def check_required_files() -> tuple[bool, str, list]:
    missing = [f for f in REQUIRED_FILES if not (ROOT / f).is_file()]
    return (not missing), ("必需文件齐全（%d 个）" % len(REQUIRED_FILES)) if not missing else "缺少必需文件", missing


def check_hardcoded_colors() -> tuple[bool, str, list]:
    targets: list[tuple[str, str]] = []
    for path in (BASE_CSS, COMPONENTS_CSS, COMPOSITES_CSS, PREVIEW_CSS):
        targets.append((path.relative_to(ROOT).as_posix(), read(path)))
    for path in HTML_FILES:
        for i, region in enumerate(html_style_regions(read(path))):
            targets.append((f"{path.relative_to(ROOT).as_posix()}#style{i}", region))
    errors = []
    for label, content in targets:
        for regex, kind in ((HEX_RE, "hex"), (COLOR_FN_RE, "rgb/hsl")):
            for m in regex.finditer(content):
                start = max(0, m.start() - 26)
                snippet = content[start:m.end() + 18].replace("\n", " ").strip()
                errors.append(f"{label}: {kind} 色值 `{m.group(0)}` … {snippet}")
    ok = not errors
    return ok, "组件样式与内联样式中无写死颜色（仅 tokens.css 允许原始色值）" if ok else "发现写死颜色", errors


def check_token_refs() -> tuple[bool, str, list]:
    tokens_css = read(TOKENS_CSS)
    defined = set(VAR_DEF_RE.findall(tokens_css))
    local: set[str] = set()
    css_texts = [read(p) for p in (BASE_CSS, COMPONENTS_CSS, COMPOSITES_CSS, PREVIEW_CSS)]
    for text in css_texts:
        local.update(VAR_DEF_RE.findall(text))
    html_texts = [read(p) for p in HTML_FILES]
    for text in html_texts:
        for region in html_style_regions(text):
            local.update(VAR_DEF_RE.findall(region))
    known = defined | local
    errors = []
    for label, texts in [
        ("css", [(p.relative_to(ROOT).as_posix(), read(p)) for p in (BASE_CSS, COMPONENTS_CSS, COMPOSITES_CSS, PREVIEW_CSS)]),
        ("html", [(p.relative_to(ROOT).as_posix(), read(p)) for p in HTML_FILES]),
    ]:
        for name, text in texts:
            scopes = [text] if label == "css" else html_style_regions(text)
            for scope in scopes:
                for m in VAR_USE_RE.finditer(scope):
                    if m.group(2) == ",":  # var(--x, fallback) 允许未定义
                        continue
                    if m.group(1) not in known:
                        errors.append(f"{name}: var({m.group(1)}) 未定义（无 fallback）")
    ok = not errors
    return ok, f"令牌引用全部有效（定义 {len(defined)} 个，局部可调变量 {len(local - defined)} 个）" if ok else "存在未定义的令牌引用", errors


def check_html_links() -> tuple[bool, str, list]:
    errors = []
    external = []
    for path in HTML_FILES:
        rel = path.relative_to(ROOT).as_posix()
        text = read(path)
        text = re.sub(r"<pre\b.*?</pre>", "", text, flags=re.S)  # 代码示例不是真实链接
        for attr in ("href", "src"):
            for m in re.finditer(rf'{attr}="([^"]+)"', text):
                value = m.group(1).strip()
                if value.startswith("#") or value.startswith("data:"):
                    continue
                if value.startswith(("http://", "https://", "//")):
                    external.append(f"{rel}: {attr}={value}")
                    continue
                if value.startswith(("mailto:", "javascript:", "tel:")):
                    errors.append(f"{rel}: 不推荐的协议 {attr}={value}")
                    continue
                target = value.split("#", 1)[0].split("?", 1)[0]
                if not target:
                    continue
                resolved = (path.parent / target).resolve()
                if not resolved.exists():
                    errors.append(f"{rel}: {attr}={value} -> 目标不存在")
    if external:
        errors.extend("外部依赖: " + e for e in external)
    ok = not errors
    return ok, f"{len(HTML_FILES)} 个页面相对链接 / 资源均可达，无外部网络依赖" if ok else "链接或外部依赖问题", errors


def check_icons() -> tuple[bool, str, list]:
    names = set(extract_icon_names())
    if not names:
        return False, "未能在 js/icons.js 解析出图标", []
    errors = []
    used = 0
    for path in HTML_FILES:
        rel = path.relative_to(ROOT).as_posix()
        for name in re.findall(r'<use href="#i-([a-z0-9-]+)"', read(path)):
            used += 1
            if name not in names:
                errors.append(f"{rel}: #i-{name} 不存在")
    for name in re.findall(r"#i-[a-z0-9-]+", read(COMPONENTS_JS)):
        used += 1
        if name[3:] not in names:
            errors.append(f"js/components.js: {name} 不存在")
    ok = not errors
    return ok, f"图标 {len(names)} 个，页面引用 {used} 处全部有效" if ok else "存在无效图标引用", errors


def check_a11y() -> tuple[bool, str, list]:
    errors = []
    for path in HTML_FILES:
        rel = path.relative_to(ROOT).as_posix()
        text = read(path)
        if not re.search(r'<html[^>]*\blang="[A-Za-z-]+"', text):
            errors.append(f"{rel}: <html> 缺少 lang")
        if not re.search(r'<meta[^>]*name="viewport"', text):
            errors.append(f"{rel}: 缺少 viewport meta")
        if not re.search(r"<title>[^<]+</title>", text):
            errors.append(f"{rel}: 缺少 <title>")
        # duplicate ids
        ids = re.findall(r'\bid="([^"]+)"', text)
        seen, dups = set(), set()
        for i in ids:
            (dups if i in seen else seen).add(i)
        for d in sorted(dups):
            errors.append(f"{rel}: 重复 id=\"{d}\"")
        # images
        for tag in re.findall(r"<img\b[^>]*>", text):
            if "alt=" not in tag:
                errors.append(f"{rel}: <img> 缺少 alt")
        # external target blank
        for tag in re.findall(r"<a\b[^>]*>", text):
            if 'target="_blank"' in tag and "noopener" not in tag:
                errors.append(f"{rel}: target=_blank 链接缺少 rel=noopener")
        # buttons: type + accessible name
        for m in re.finditer(r"<button\b([^>]*)>(.*?)</button>", text, re.S):
            attrs, body = m.group(1), m.group(2)
            if not re.search(r'\btype="', attrs):
                errors.append(f"{rel}: <button> 缺少 type 属性: {attrs.strip()[:60]}")
            text_content = re.sub(r"<[^>]+>", "", body)
            text_content = re.sub(r"\s+", "", text_content)
            named = ("aria-label=" in attrs) or ("aria-labelledby=" in attrs) or bool(text_content)
            if not named:
                errors.append(f"{rel}: 图标按钮缺少可访问名称: {attrs.strip()[:70]}")
        # form controls accessible names
        label_spans = [(m.start(), m.end()) for m in re.finditer(r"<label\b[^>]*>.*?</label>", text, re.S)]
        for_fors = set(re.findall(r'<label\b[^>]*\bfor="([^"]+)"', text))
        for m in re.finditer(r"<(input|select|textarea)\b([^>]*)>", text, re.S):
            attrs = m.group(2)
            pos = m.start()
            if "aria-label=" in attrs or "aria-labelledby=" in attrs:
                continue
            id_m = re.search(r'\bid="([^"]+)"', attrs)
            if id_m and id_m.group(1) in for_fors:
                continue
            if any(a <= pos <= b for a, b in label_spans):
                continue
            errors.append(f"{rel}: <{m.group(1)}> 缺少可访问名称: {attrs.strip()[:70]}")
    ok = not errors
    return ok, f"{len(HTML_FILES)} 个页面通过基础可访问性检查（lang / viewport / 按钮名称 / 表单标签 / 唯一 id）" if ok else "可访问性问题", errors


def check_snippets() -> tuple[bool, str, list]:
    errors = []
    for path in HTML_FILES:
        rel = path.relative_to(ROOT).as_posix()
        text = read(path)
        if "onclick=" in text:
            errors.append(f"{rel}: 避免内联 onclick（用 data-uik-* 委托）")
        if re.search(r"<script[^>]*>[^<]*\beval\s*\(", text):
            errors.append(f"{rel}: 避免 eval")
    ok = not errors
    return ok, "无内联事件属性与 eval" if ok else "不安全脚本写法", errors


def check_budget() -> tuple[bool, str, list]:
    core = [TOKENS_CSS, BASE_CSS, COMPONENTS_CSS, COMPOSITES_CSS, ICONS_JS, COMPONENTS_JS]
    total = sum(p.stat().st_size for p in core)
    kb = total / 1024
    detail = f"核心运行时（tokens + css + js）共 {kb:.1f} KB / 预算 {SIZE_BUDGET_KB} KB"
    return kb <= SIZE_BUDGET_KB, detail, []


def _hex_rgb(value: str):
    value = value.strip().lstrip("#")
    if len(value) == 3:
        value = "".join(ch * 2 for ch in value)
    if len(value) != 6:
        return None
    try:
        return tuple(int(value[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    except ValueError:
        return None


def _channel(c: float) -> float:
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def _luminance(hex_value: str) -> float:
    rgb = _hex_rgb(hex_value)
    r, g, b = (_channel(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _contrast(a: str, b: str) -> float:
    la, lb = _luminance(a), _luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def check_contrast() -> tuple[bool, str, list]:
    """按 WCAG 2.1 校验语义令牌关键配对：正文/状态文字 ≥ 4.5:1，控件边框 ≥ 3:1。"""
    data = json.loads(read(TOKENS_JSON))
    shared = data["shared"]
    issues = []
    pairs_total = 0
    for theme_id, theme in data["themes"].items():
        for mode in ("light", "dark"):
            tok = {**shared[mode], **theme[mode]}
            text_checks = []
            for text_key in ("text", "text-muted", "text-subtle"):
                for bg_key in ("bg", "surface", "surface-2"):
                    text_checks.append((text_key, bg_key))
            text_checks += [
                ("text-on-primary", "primary"), ("text-inverse", "surface-inverse"),
                ("primary", "bg"), ("primary", "surface"), ("primary", "primary-soft"),
                ("accent", "accent-soft"), ("accent", "bg"),
            ]
            for key in (k for k in tok if k in ("blue", "mint", "orange", "pink", "yellow", "red", "violet")):
                text_checks.append((key, key + "-soft"))
                text_checks.append((key, "surface"))
            for fg_key, bg_key in text_checks:
                fg, bg = tok.get(fg_key), tok.get(bg_key)
                if _hex_rgb(fg) is None or _hex_rgb(bg) is None:
                    issues.append(f"{theme_id}.{mode}: {fg_key} 或 {bg_key} 不是可校验的 hex 色值")
                    continue
                pairs_total += 1
                ratio = _contrast(fg, bg)
                if ratio < 4.5:
                    issues.append(f"{theme_id}.{mode}: {fg_key} on {bg_key} = {ratio:.2f} < 4.5")
            pairs_total += 1
            control_ratio = _contrast(tok["border-control"], tok["surface"])
            if control_ratio < 3.0:
                issues.append(f"{theme_id}.{mode}: border-control on surface = {control_ratio:.2f} < 3.0")
    ok = not issues
    return ok, f"WCAG 对比度：{pairs_total} 组关键配色全部达标（文字 ≥ 4.5:1，控件边框 ≥ 3:1）" if ok else "对比度不达标", issues


def check_class_usage() -> tuple[bool, str, list]:
    """HTML 中出现的 uik- 类名应能在 CSS 中找到定义（允许 JS 动态添加的少量状态类）。"""
    css_all = "\n".join(read(p) for p in (BASE_CSS, COMPONENTS_CSS, COMPOSITES_CSS, PREVIEW_CSS))
    defined = set(re.findall(r"\.(uik-[a-z0-9_-]+)", css_all))
    allowed_dynamic = {"uik-dropdown", "is-open", "is-active", "is-copied", "uik-toast--leaving", "uik-copied"}
    errors = []
    for path in HTML_FILES:
        rel = path.relative_to(ROOT).as_posix()
        text = read(path)
        candidates = set()
        for m in re.finditer(r'class="([^"]*)"', text):
            for cls in m.group(1).split():
                if cls.startswith("uik-"):
                    candidates.add(cls)
        for cls in sorted(candidates):
            if cls in allowed_dynamic:
                continue
            if cls not in defined:
                errors.append(f"{rel}: 类 .{cls} 在 CSS 中未定义")
    ok = not errors
    return ok, "HTML 使用的 .uik-* 类均已在 CSS 中定义" if ok else "存在未定义的组件类名", errors


def run() -> dict:
    checks = []
    for cid, fn, label in [
        ("files.required", check_required_files, None),
        ("tokens.sync", check_tokens_sync, None),
        ("tokens.theme_coverage", check_theme_coverage, None),
        ("tokens.contrast_wcag", check_contrast, None),
        ("css.hardcoded_colors", check_hardcoded_colors, None),
        ("css.token_refs", check_token_refs, None),
        ("css.class_usage", check_class_usage, None),
        ("html.links", check_html_links, None),
        ("html.icons", check_icons, None),
        ("html.a11y", check_a11y, None),
        ("html.safe_script", check_snippets, None),
        ("size.budget", check_budget, None),
    ]:
        ok, detail, errors = fn()
        add(checks, cid, ok, detail, errors)
    failed = [c for c in checks if not c["ok"]]
    return {
        "ok": not failed,
        "suite": "Lilac UI Kit tools/check.py",
        "checked_at": __import__("datetime").datetime.now().astimezone().isoformat(timespec="seconds"),
        "pages": [p.relative_to(ROOT).as_posix() for p in HTML_FILES],
        "passed": len(checks) - len(failed),
        "failed": len(failed),
        "checks": checks,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Lilac UI Kit quality checks")
    ap.add_argument("--json", action="store_true", help="print JSON only")
    args = ap.parse_args()
    result = run()
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        for c in result["checks"]:
            print(("[PASS] " if c["ok"] else "[FAIL] ") + c["id"] + " — " + c["detail"])
            for e in c["errors"]:
                print("       - " + e)
        print(f"\nSUMMARY: {result['passed']} passed, {result['failed']} failed")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
