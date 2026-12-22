# 评审发现 → 修复对照表

> 行号供 StarWork 缺陷 / RCA 证据引用（`evidence/review-fixes.md:<行>`）。

## DEF1 · 对比度与令牌校准（第 1/2 轮）

- 状态色浅色模式改为 700 阶深色值（blue #155CCB / mint #0A7A58 / orange #A8530A / pink #A82C7E / yellow #7A5A00 / red #B23632），在各自 -soft 底与 surface 上 ≥ 4.76:1。
- `--uik-text-subtle` 6 组全部校到 ≥ 4.83:1（lilac #67668C / azure #556886 / cream #6C675F 及对应 dark）。
- azure light primary 改为 #155CCB（hover #1049A6 / active #0C3B88）。
- 新增 `--uik-border-control`（38 个语义令牌），输入框 / 文本域 / 下拉 / 复选 / 单选 / 开关 / 搜索框统一使用，surface / bg 上均 ≥ 3.27:1。
- 进度卡子文字、danger hover、course desc、upgrade text、calstrip active span、btn--soft hover/active 全部改为实色或主色底反色文字。
- `tools/check.py` 新增 `tokens.contrast_wcag`：自动校验 6 组主题/模式 × 186 对关键配色。

## DEF2 · 组件样式与布局（第 1/2/3 轮）

- `.uik-tile`、`.uik-course__link` 补齐 button UA 重置（border/padding/background/appearance/font/cursor）。
- `.uik-dock__swatch` 改为 32×32（padding 7 + background-clip: content-box，去除重叠伪元素热区），`.uik-dock` 重排。
- `.uik-alert__close` 32、`.uik-toast__close` 32、`.uik-segmented__item` 32、`.pv-snippet__copy` 32。
- starter 顶栏加右侧留白避让 dock；learning-home / learning-plan / course-activity 顶部留白 76–78px，dock 不再压住画框。
- `preview/theme-lab.html` 导出区 pre 允许折行 + 网格子项 min-width:0，修复长导出行的横向溢出；Card chip 改 surface 底 + text 字。

## DEF3 · 交互、语义与 DOM 结构（第 1/2/3 轮）

- `js/components.js`：modal-close 不再提前 return，同按钮的 data-uik-toast 正常触发；copyText 失败时给 danger Toast，不再假成功。
- Tabs：role=tab 支持 ←/→/Home/End 与 roving tabindex，aria-selected/aria-controls 联动；按钮组模式使用 aria-pressed。
- `templates/project-dashboard.html`：6 个阶段按钮（role=group + aria-pressed）真实切换 8 张 Overview 卡与 5 个空状态面板。
- `templates/course-activity.html`：This week / Next week / This Month / This Year 对应 4 个真实周日程面板，全部位于 `#ca-plan-panels`；修复多余 `</div>` 造成的面板错位。
- `preview/components.html`：tabs 补 tablist/tab/tabpanel/aria-controls，Modal 确认按钮同时关闭弹窗并触发 Toast。

## DEF4 · 文档、合规与校验盲区（第 1/2/3 轮）

- 四套模板与组件图鉴的英文文案全部改写为原创表述；保留界面结构、不复制参考图插画/文案。
- 修正文档：语义令牌 38 个（含 border-control）、47 个图标、复合组件 21 个；补录 RingStat 与 Frame；删除 ring--on-color 死代码、data-uik-tool、未使用的装饰类与假"配色审计"表述；theme-lab 导出含 primary-hover 与自动对比度 on-primary；设计规范页展示全部 38 个语义令牌。
- `tools/check.py` 新增：图标引用存在性、令牌对比度、HTML 可访问性（按钮可访问名称 / 表单标签 / 唯一 id）、class 使用校验、无内联事件/eval；链接扫描忽略 `<pre>` 代码示例。
- `requirements.md` 更新确认状态与确认后修订记录；`evidence/requirements-confirmation.md` 记录签署回执、确认哈希与 MD 文档当前哈希差异说明（cb256dc6…）——签署对象是 `.starwork/requirements.json` 摘要，不是 MD 文件字节。

## 未关闭 / 需用户知悉

- StarWork v0.12.0 的 feature 校验要求 `test` 名注册于 `<root>/bin/sw`；隔离产物根目录不含 StarWork 核心，因此 features 的 test（`tools/check.py:<id>`）会被判 `unknown-test`；未伪造 `bin/sw` 规避。
- 真实 token 用量（usage import）在本环境无 harness 会话事件文件，completion 闸门按 fail-closed 需要用户确认。
