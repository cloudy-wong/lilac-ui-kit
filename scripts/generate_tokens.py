#!/usr/bin/env python3
"""生成 Lilac 设计 Token、三主题 JSON 与基础主题 CSS（纯相对路径）。"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEYS = ["background", "surface", "surface-alt", "text", "text-muted", "primary", "on-primary",
        "border", "border-strong", "success", "warning", "danger", "info"]

THEMES = {
    "lavender": {
        "name": "Lavender", "default": True,
        "intent": "浅紫画布、白色大圆角卡片、深墨文字与紫色主色，安静友好，用于项目看板与课程首页。",
        "semantic": {"background": "#EEEAFB", "surface": "#FFFFFF", "surface-alt": "#F7F5FE",
                     "text": "#17152B", "text-muted": "#5F5B78", "primary": "#5B4AD6", "on-primary": "#FFFFFF",
                     "border": "#E1DBF5", "border-strong": "#776F96", "success": "#157A52",
                     "warning": "#8A5100", "danger": "#B9382B", "info": "#2F5FD0"},
        "accents": {"pink": "#FF8FD8", "mint": "#9EE7C3", "peach": "#FFB27A", "yellow": "#FFD166",
                    "blue": "#8AB8FF", "violet": "#8C7BFF", "coral": "#FF8A7A", "cyan": "#6FD6E8"},
        "cardRadius": 26, "controlRadius": 14, "density": "comfortable", "motionTone": "gentle"
    },
    "playful": {
        "name": "Playful", "default": False,
        "intent": "更明亮的浅紫、黑色顶栏、贴纸与连接线、高饱和功能色，用于学习计划时间线与激励场景。",
        "semantic": {"background": "#F6F1FF", "surface": "#FFFFFF", "surface-alt": "#FBF8FF",
                     "text": "#14121F", "text-muted": "#5D5776", "primary": "#5546E0", "on-primary": "#FFFFFF",
                     "border": "#E8E1FA", "border-strong": "#776F96", "success": "#157A52",
                     "warning": "#8A5100", "danger": "#B9382B", "info": "#2F5FD0"},
        "accents": {"pink": "#FF7AD9", "mint": "#7BE0C3", "peach": "#FFA56B", "yellow": "#FFD166",
                    "blue": "#7FB2FF", "violet": "#8A6CFF", "coral": "#FF8A73", "cyan": "#67D8EA"},
        "cardRadius": 30, "controlRadius": 16, "density": "comfortable", "motionTone": "bouncy"
    },
    "saas-blue": {
        "name": "SaaS Blue", "default": False,
        "intent": "蓝白主色、克制的圆角与阴影、清晰的数据排期与较高信息密度，用于课程活动与运营后台。",
        "semantic": {"background": "#F4F7FC", "surface": "#FFFFFF", "surface-alt": "#EEF4FF",
                     "text": "#10213A", "text-muted": "#52617B", "primary": "#1A5FE0", "on-primary": "#FFFFFF",
                     "border": "#DDE8F7", "border-strong": "#627590", "success": "#157A52",
                     "warning": "#8A5100", "danger": "#B9382B", "info": "#1A5FE0"},
        "accents": {"pink": "#F58BC4", "mint": "#63D6B2", "peach": "#FFAE7A", "yellow": "#F6C453",
                    "blue": "#5A9BFF", "violet": "#7C4DFF", "coral": "#F26B5E", "cyan": "#38C6DA"},
        "cardRadius": 20, "controlRadius": 12, "density": "compact", "motionTone": "restrained"
    },
}


def write_json(rel, obj):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    design_tokens = {
        "schema_version": "1.0.0",
        "meta": {"name": "Lilac UI Kit", "version": "1.0.0", "default_theme": "lavender",
                 "themes": ["lavender", "playful", "saas-blue"], "accessibility": "WCAG 2.2 AA",
                 "layers": ["palette", "semantic", "component"]},
        "color": {
            "palette": {
                "lavender": {"50": "#F7F5FE", "100": "#EEEAFB", "200": "#E1DBF5", "400": "#8C7BFF",
                             "500": "#6C5CE0", "600": "#5B4AD6", "700": "#4636B4", "900": "#17152B"},
                "playful": {"50": "#FBF8FF", "100": "#F6F1FF", "200": "#E8E1FA", "400": "#8A6CFF",
                            "500": "#6B59EC", "600": "#5546E0", "700": "#4033B8", "900": "#14121F"},
                "saas": {"50": "#EEF4FF", "100": "#DDE8F7", "400": "#5A9BFF", "500": "#2F78EC",
                         "600": "#1A5FE0", "700": "#1448AD", "900": "#10213A"},
                "neutrals": {"0": "#FFFFFF", "25": "#FCFCFE", "100": "#F4F5F9", "300": "#CBD0DC",
                             "500": "#7A8195", "700": "#3D4254", "900": "#14131F"},
                "accents": {"pink": "#FF8FD8", "mint": "#9EE7C3", "peach": "#FFB27A", "yellow": "#FFD166",
                            "blue": "#8AB8FF", "violet": "#8C7BFF", "coral": "#FF8A7A", "cyan": "#6FD6E8"}
            },
            "semantic": {k: THEMES["lavender"]["semantic"][k] for k in KEYS}
        },
        "typography": {
            "fontFamily": {
                "sans": "Segoe UI Variable, Segoe UI, PingFang SC, Microsoft YaHei UI, Microsoft YaHei, Noto Sans SC, system-ui, sans-serif",
                "display": "Segoe UI Variable Display, Segoe UI, PingFang SC, Microsoft YaHei UI, Microsoft YaHei, system-ui, sans-serif",
                "mono": "Cascadia Code, JetBrains Mono, Consolas, monospace"
            },
            "fontSize": {"xs": "12px", "sm": "13px", "md": "14px", "lg": "16px", "xl": "18px",
                         "2xl": "22px", "3xl": "28px", "4xl": "34px", "5xl": "44px", "6xl": "56px"},
            "fontWeight": {"regular": 400, "medium": 500, "semibold": 600, "bold": 700, "heavy": 800},
            "lineHeight": {"tight": 1.15, "snug": 1.3, "normal": 1.5, "relaxed": 1.65},
            "letterSpacing": {"tight": "-0.02em", "snug": "-0.01em", "normal": "0", "wide": "0.04em"}
        },
        "spacing": {"0": "0", "1": "4px", "2": "8px", "3": "12px", "4": "16px", "5": "20px", "6": "24px",
                    "7": "28px", "8": "32px", "10": "40px", "12": "48px", "14": "56px", "16": "64px", "20": "80px"},
        "radius": {"xs": "8px", "sm": "12px", "md": "16px", "lg": "24px", "xl": "28px", "2xl": "32px",
                   "card": "26px", "control": "14px", "pill": "999px"},
        "shadow": {"sm": "0 8px 24px -16px rgba(52,40,120,0.28)",
                   "md": "0 18px 44px -24px rgba(52,40,120,0.34)",
                   "lg": "0 30px 70px -32px rgba(52,40,120,0.38)",
                   "overlay": "0 24px 64px -24px rgba(22,17,48,0.38)"},
        "grid": {"container": "1440px", "columns": 12, "gap": "20px",
                 "breakpoints": {"sm": "480px", "md": "768px", "lg": "1024px", "xl": "1280px", "2xl": "1536px"}},
        "icon": {"size": {"sm": 16, "md": 20, "lg": 24, "xl": 32}, "strokeWidth": 1.8, "lineCap": "round", "lineJoin": "round"},
        "motion": {"token_ref": "tokens/motion-tokens.json", "duration": {"instant": "80ms", "fast": "140ms",
                   "normal": "200ms", "slow": "320ms", "page": "420ms"}, "easing": {
                       "standard": "cubic-bezier(0.2, 0, 0, 1)", "enter": "cubic-bezier(0, 0, 0.2, 1)",
                       "exit": "cubic-bezier(0.4, 0, 1, 1)", "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)"}},
        "zIndex": {"base": 1, "sticky": 20, "dropdown": 40, "overlay": 60, "modal": 70, "drawer": 80, "toast": 90}
    }
    write_json("tokens/design-tokens.json", design_tokens)

    for tid, th in THEMES.items():
        write_json(f"tokens/themes/{tid}.json", {
            "schema_version": "1.0.0", "id": tid, "name": th["name"], "default": th["default"],
            "intent": th["intent"],
            "color": {"semantic": th["semantic"]},
            "accents": th["accents"],
            "shape": {"card_radius": th["cardRadius"], "control_radius": th["controlRadius"]},
            "density": th["density"], "motion_tone": th["motionTone"]
        })

    motion = {
        "schema_version": "1.0.0", "name": "lilac-motion-tokens",
        "description": "Lilac 的语义动效 Token：时长、缓动、距离、缩放、编排与降级策略。",
        "duration": {"instant": "80ms", "fast": "140ms", "normal": "200ms", "slow": "320ms", "page": "420ms"},
        "easing": {"standard": "cubic-bezier(0.2, 0, 0, 1)", "enter": "cubic-bezier(0, 0, 0.2, 1)",
                   "exit": "cubic-bezier(0.4, 0, 1, 1)", "emphasized": "cubic-bezier(0.2, 0, 0, 1.12)",
                   "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)"},
        "distance": {"xs": "2px", "sm": "4px", "md": "8px", "lg": "16px", "xl": "24px"},
        "scale": {"press": 0.97, "enter": 0.98, "emphasis": 1.02},
        "stagger": {"tight": "40ms", "normal": "50ms", "relaxed": "60ms"},
        "delay": {"tooltip": "300ms", "toast": "0ms", "hover": "0ms", "search": "120ms"},
        "spring": {"soft": {"stiffness": 180, "damping": 20}, "snappy": {"stiffness": 260, "damping": 24}},
        "themes": {
            "lavender": {"tone": "gentle", "defaultDuration": "normal", "defaultEasing": "standard", "lift": "2px", "stagger": "50ms"},
            "playful": {"tone": "bouncy", "defaultDuration": "normal", "defaultEasing": "spring", "lift": "4px", "stagger": "60ms"},
            "saas-blue": {"tone": "restrained", "defaultDuration": "fast", "defaultEasing": "standard", "lift": "1px", "stagger": "30ms"}
        },
        "reducedMotion": {"strategy": "remove-transform-and-loop",
                          "keep": ["opacity", "color", "background-color", "border-color", "instant-state-change"],
                          "mediaQuery": "(prefers-reduced-motion: reduce)"},
        "performance": {"allowedProperties": ["transform", "opacity", "color", "background-color", "border-color", "box-shadow", "stroke-dashoffset"],
                        "forbiddenProperties": ["width", "height", "top", "left", "margin", "padding"],
                        "cleanupRequired": True, "pauseInfiniteOnHidden": True}
    }
    write_json("tokens/motion-tokens.json", motion)

    css = []
    css.append("/* Lilac theme tokens. 这是唯一允许出现原始色值的地方（加上 tokens/*.json）。组件只消费变量。 */\n")
    base_common = """
  --lilac-font-sans: "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
  --lilac-font-display: "Segoe UI Variable Display", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  --lilac-font-mono: "Cascadia Code", "JetBrains Mono", Consolas, monospace;
  --lilac-text-xs: 12px; --lilac-text-sm: 13px; --lilac-text-md: 14px; --lilac-text-lg: 16px; --lilac-text-xl: 18px;
  --lilac-text-2xl: 22px; --lilac-text-3xl: 28px; --lilac-text-4xl: 34px; --lilac-text-5xl: 44px; --lilac-text-6xl: 56px;
  --lilac-leading-tight: 1.15; --lilac-leading-snug: 1.3; --lilac-leading-normal: 1.5; --lilac-leading-relaxed: 1.65;
  --lilac-weight-regular: 400; --lilac-weight-medium: 500; --lilac-weight-semibold: 600; --lilac-weight-bold: 700;
  --lilac-space-1: 4px; --lilac-space-2: 8px; --lilac-space-3: 12px; --lilac-space-4: 16px; --lilac-space-5: 20px;
  --lilac-space-6: 24px; --lilac-space-7: 28px; --lilac-space-8: 32px; --lilac-space-10: 40px; --lilac-space-12: 48px;
  --lilac-space-14: 56px; --lilac-space-16: 64px; --lilac-space-20: 80px;
  --lilac-radius-xs: 8px; --lilac-radius-sm: 12px; --lilac-radius-md: 16px; --lilac-radius-lg: 24px;
  --lilac-radius-xl: 28px; --lilac-radius-2xl: 32px; --lilac-radius-pill: 999px;
  --lilac-z-sticky: 20; --lilac-z-dropdown: 40; --lilac-z-overlay: 60; --lilac-z-modal: 70; --lilac-z-drawer: 80; --lilac-z-toast: 90;
  --lilac-accent-ink: #241A3A;
"""
    css.append(":root,\n[data-lilac-theme=\"lavender\"] {" + base_common)
    def theme_vars(tid):
        th = THEMES[tid]; s = th["semantic"]; a = th["accents"]
        lines = [
            f"  color-scheme: light;",
            f"  --lilac-color-background: {s['background']};",
            f"  --lilac-color-surface: {s['surface']};",
            f"  --lilac-color-surface-alt: {s['surface-alt']};",
            f"  --lilac-color-text: {s['text']};",
            f"  --lilac-color-text-muted: {s['text-muted']};",
            f"  --lilac-color-primary: {s['primary']};",
            f"  --lilac-color-on-primary: {s['on-primary']};",
            f"  --lilac-color-border: {s['border']};",
            f"  --lilac-color-border-strong: {s['border-strong']};",
            f"  --lilac-color-success: {s['success']};",
            f"  --lilac-color-warning: {s['warning']};",
            f"  --lilac-color-danger: {s['danger']};",
            f"  --lilac-color-info: {s['info']};",
            f"  --lilac-accent-pink: {a['pink']}; --lilac-accent-mint: {a['mint']}; --lilac-accent-peach: {a['peach']};",
            f"  --lilac-accent-yellow: {a['yellow']}; --lilac-accent-blue: {a['blue']}; --lilac-accent-violet: {a['violet']};",
            f"  --lilac-accent-coral: {a['coral']}; --lilac-accent-cyan: {a['cyan']};",
        ]
        return "\n".join(lines) + "\n"

    lav = theme_vars("lavender") + """
  --lilac-primary-soft: #EAE5FC; --lilac-primary-softer: #F3F0FE; --lilac-success-soft: #DDF5E9;
  --lilac-warning-soft: #FFF0D6; --lilac-danger-soft: #FCE4E1; --lilac-info-soft: #E4EDFF; --lilac-neutral-soft: #F2F1F7;
  --lilac-border-subtle: #EFEBFA; --lilac-primary-hover: #4C3CC4; --lilac-focus-color: #5B4AD6;
  --lilac-focus-ring: 0 0 0 3px rgba(91,74,214,0.28);
  --lilac-header-dark-bg: #1A162E; --lilac-header-dark-text: #FFFFFF; --lilac-header-dark-muted: #C5BEDF;
  --lilac-gradient-primary: linear-gradient(135deg, #5B4AD6 0%, #7B5CFF 55%, #9D7BFF 100%);
  --lilac-gradient-hero: linear-gradient(125deg, #5B4AD6 0%, #7A5CFF 42%, #A984FF 72%, #FF9BDC 100%);
  --lilac-gradient-hero-2: linear-gradient(150deg, #FFD1EC 0%, #E6D8FF 48%, #C9D8FF 100%);
  --lilac-gradient-violet: linear-gradient(140deg, #6A4CFF 0%, #9B7BFF 55%, #D6BEFF 100%);
  --lilac-gradient-blue: linear-gradient(140deg, #4D7DFF 0%, #6E9BFF 55%, #B7D0FF 100%);
  --lilac-gradient-coral: linear-gradient(140deg, #FF7A6E 0%, #FF9D7E 55%, #FFD0A8 100%);
  --lilac-gradient-mint: linear-gradient(140deg, #2EBF96 0%, #6EDDBD 55%, #D4F8EA 100%);
  --lilac-gradient-yellow: linear-gradient(140deg, #F2A93B 0%, #FFCC5C 55%, #FFE7B0 100%);
  --lilac-gradient-pink: linear-gradient(140deg, #F56BC1 0%, #FF93D8 55%, #FFD4F0 100%);
  --lilac-gradient-dark: linear-gradient(140deg, #211B3A 0%, #3A2C68 60%, #5A469E 100%);
  --lilac-gradient-upgrade: linear-gradient(140deg, #241D46 0%, #43318A 52%, #6C4FE0 100%);
  --lilac-card-bg: #FFFFFF; --lilac-radius-card: 26px; --lilac-radius-control: 14px;
  --lilac-shadow-sm: 0 8px 24px -18px rgba(58,42,130,0.30);
  --lilac-shadow-md: 0 20px 48px -28px rgba(58,42,130,0.34);
  --lilac-shadow-lg: 0 32px 76px -36px rgba(58,42,130,0.40);
  --lilac-shadow-card: 0 16px 40px -26px rgba(64,48,140,0.30);
  --lilac-shadow-card-hover: 0 26px 56px -28px rgba(64,48,140,0.40);
  --lilac-shadow-overlay: 0 28px 72px -24px rgba(24,18,52,0.42);
  --lilac-page-pattern: none;
  --lilac-card-border: 1px solid rgba(225,219,245,0.72);
  --lilac-hover-lift: -3px;
  --lilac-font-display-weight: 700;
  --lilac-illustration-opacity: 1;
  --lilac-on-dark: #FFFFFF;
"""
    css.append(lav + "}\n")
    for tid in ("playful", "saas-blue"):
        if tid == "playful":
            extra = """
  --lilac-primary-soft: #ECE8FD; --lilac-primary-softer: #F4F1FE; --lilac-success-soft: #DDF5E9;
  --lilac-warning-soft: #FFF0D6; --lilac-danger-soft: #FCE4E1; --lilac-info-soft: #E4EDFF; --lilac-neutral-soft: #F3F0F9;
  --lilac-border-subtle: #F0ECFA; --lilac-primary-hover: #4738CC; --lilac-focus-color: #5546E0;
  --lilac-focus-ring: 0 0 0 3px rgba(85,70,224,0.30);
  --lilac-header-dark-bg: #161320; --lilac-header-dark-text: #FFFFFF; --lilac-header-dark-muted: #B9B2D2;
  --lilac-gradient-primary: linear-gradient(135deg, #5546E0 0%, #7A5DFF 55%, #A78BFF 100%);
  --lilac-gradient-hero: linear-gradient(125deg, #5B49E8 0%, #8C62FF 40%, #FF7AD9 78%, #FFD166 100%);
  --lilac-gradient-hero-2: linear-gradient(150deg, #FFE0F5 0%, #E7D9FF 50%, #FFF0C2 100%);
  --lilac-gradient-violet: linear-gradient(140deg, #5B45F0 0%, #906EFF 55%, #D9C6FF 100%);
  --lilac-gradient-blue: linear-gradient(140deg, #3E7BFF 0%, #70A6FF 55%, #C5DEFF 100%);
  --lilac-gradient-coral: linear-gradient(140deg, #FF6F7C 0%, #FF9B72 55%, #FFD47E 100%);
  --lilac-gradient-mint: linear-gradient(140deg, #18B894 0%, #67DCC2 55%, #D6F8EE 100%);
  --lilac-gradient-yellow: linear-gradient(140deg, #F1A72F 0%, #FFD166 55%, #FFF0B8 100%);
  --lilac-gradient-pink: linear-gradient(140deg, #F25DC4 0%, #FF86DB 55%, #FFD2F1 100%);
  --lilac-gradient-dark: linear-gradient(140deg, #171321 0%, #2E2550 60%, #56409F 100%);
  --lilac-gradient-upgrade: linear-gradient(140deg, #1D1830 0%, #43307E 50%, #7653E8 100%);
  --lilac-card-bg: #FFFFFF; --lilac-radius-card: 30px; --lilac-radius-control: 16px;
  --lilac-shadow-sm: 0 10px 26px -18px rgba(46,30,110,0.32);
  --lilac-shadow-md: 0 20px 46px -24px rgba(46,30,110,0.38);
  --lilac-shadow-lg: 0 34px 78px -34px rgba(46,30,110,0.44);
  --lilac-shadow-card: 0 16px 0 -6px rgba(85,70,224,0.08), 0 22px 44px -28px rgba(46,30,110,0.34);
  --lilac-shadow-card-hover: 0 18px 0 -6px rgba(85,70,224,0.10), 0 30px 56px -28px rgba(46,30,110,0.42);
  --lilac-shadow-overlay: 0 30px 76px -24px rgba(12,9,26,0.50);
  --lilac-page-pattern: radial-gradient(circle at 1px 1px, rgba(85,70,224,0.11) 1px, transparent 1.2px);
  --lilac-card-border: 1px solid rgba(232,225,250,0.85);
  --lilac-hover-lift: -4px;
  --lilac-font-display-weight: 800;
  --lilac-illustration-opacity: 1;
  --lilac-on-dark: #FFFFFF;
"""
        else:
            extra = """
  --lilac-primary-soft: #E6EEFD; --lilac-primary-softer: #F0F5FE; --lilac-success-soft: #DDF5E9;
  --lilac-warning-soft: #FFF0D6; --lilac-danger-soft: #FCE4E1; --lilac-info-soft: #E4EDFF; --lilac-neutral-soft: #F0F3F8;
  --lilac-border-subtle: #EAF1FA; --lilac-primary-hover: #1552C7; --lilac-focus-color: #1A5FE0;
  --lilac-focus-ring: 0 0 0 3px rgba(26,95,224,0.28);
  --lilac-header-dark-bg: #10213A; --lilac-header-dark-text: #FFFFFF; --lilac-header-dark-muted: #AFC0DA;
  --lilac-gradient-primary: linear-gradient(135deg, #1A5FE0 0%, #3B82F6 58%, #6FB1FF 100%);
  --lilac-gradient-hero: linear-gradient(125deg, #1A5FE0 0%, #3F88FF 42%, #6FC5FF 76%, #9BE7F5 100%);
  --lilac-gradient-hero-2: linear-gradient(150deg, #DDEBFF 0%, #E9F5FF 55%, #DDF8FB 100%);
  --lilac-gradient-violet: linear-gradient(140deg, #6A3FE8 0%, #8D64FF 55%, #C6B4FF 100%);
  --lilac-gradient-blue: linear-gradient(140deg, #1A5FE0 0%, #3F86FF 55%, #9BC6FF 100%);
  --lilac-gradient-coral: linear-gradient(140deg, #F05C52 0%, #FF8A6B 55%, #FFC39C 100%);
  --lilac-gradient-mint: linear-gradient(140deg, #19B393 0%, #4BD6BA 55%, #B8F2E6 100%);
  --lilac-gradient-yellow: linear-gradient(140deg, #E9A62F 0%, #F7C655 55%, #FFE4A6 100%);
  --lilac-gradient-pink: linear-gradient(140deg, #E55BB2 0%, #F58BCB 55%, #FFD1EA 100%);
  --lilac-gradient-dark: linear-gradient(140deg, #0F2039 0%, #1D3D6E 60%, #2C63B8 100%);
  --lilac-gradient-upgrade: linear-gradient(140deg, #10213A 0%, #1D4380 55%, #2F72E8 100%);
  --lilac-card-bg: #FFFFFF; --lilac-radius-card: 20px; --lilac-radius-control: 12px;
  --lilac-shadow-sm: 0 6px 18px -14px rgba(20,50,100,0.26);
  --lilac-shadow-md: 0 14px 34px -22px rgba(20,50,100,0.28);
  --lilac-shadow-lg: 0 26px 60px -32px rgba(20,50,100,0.32);
  --lilac-shadow-card: 0 10px 28px -22px rgba(22,56,112,0.26);
  --lilac-shadow-card-hover: 0 18px 40px -24px rgba(22,56,112,0.32);
  --lilac-shadow-overlay: 0 26px 68px -24px rgba(8,24,50,0.38);
  --lilac-page-pattern: linear-gradient(180deg, rgba(26,95,224,0.04), transparent 320px);
  --lilac-card-border: 1px solid rgba(221,232,247,0.9);
  --lilac-hover-lift: -2px;
  --lilac-font-display-weight: 700;
  --lilac-illustration-opacity: 1;
  --lilac-on-dark: #FFFFFF;
"""
        css.append(f'[data-lilac-theme="{tid}"] {{\n{theme_vars(tid)}{extra}}}\n')

    p = ROOT / "src" / "foundations" / "theme.css"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(css), encoding="utf-8")
    print("tokens + theme.css written")


if __name__ == "__main__":
    main()
