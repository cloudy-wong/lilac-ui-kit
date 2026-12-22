# 流程证据 · 06 design

- 架构分层：`tokens.json`（单一来源）→ `build_tokens.py` → `tokens.css` → `base.css` → `components.css` → `composites.css` → `templates/*.html` / `preview/*.html`；`js/icons.js` + `js/components.js` 仅做渐进增强。
- 命名与边界：类 `.uik-*`、变量 `--uik-*`、行为 `data-uik-*`；令牌层不引用组件，组件只引用令牌；页面只组合组件。
- 主题策略：统一主风格 + 3 套主题预设（lilac / azure / cream）× light / dark；组件样式零硬编码颜色。
- 对比度策略：浅色状态色取 700 阶深色值，深色状态色取提亮 300–400 阶；新增 `--uik-border-control` 满足控件边界 ≥3:1；组件派生文字使用实色或主色底反色。
- 评审策略：3 轮外部独立子代理评审（只读），制作方不自评；机械检查 `tools/check.py` 12 项作为回归基线。
