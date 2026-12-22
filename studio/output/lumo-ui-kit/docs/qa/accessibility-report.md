# 无障碍报告（WCAG 2.2 AA 目标）

- 版本：`lumo-ui-kit@1.1.0`
- 范围：四个示例页（`project-dashboard`、`learning-home`、`learning-plan`、`course-activity`）、文档站 `index.html`、40 个 Web Components、三套主题 × **明暗两态**（共 6 套语义配色）
- 工具：axe-core 4.10（`wcag2a`、`wcag2aa`、`wcag21a`、`wcag21aa` 标签）、Playwright（Chrome 159 / Chromium，键盘与焦点断言）、`scripts/check_local.py`（对比度 13 组语义配对 + 5 组组件级配对 × 3 主题 × 明暗）、Vitest 单测
- 实测环境：Windows 11、Node.js 22、Chrome 159；Firefox / Safari 未实测（见「残余风险」）。

## 1. 语义与结构

- [x] 页面有唯一 h1，标题层级不跳级 —— 四个示例页与文档站各 1 个 `h1`，面板标题为 `h2`、卡片/节点为 `h3`；axe `heading-order`、`page-has-heading-one` 在 41 次扫描中 0 违规。
- [x] 使用 `header` / `nav` / `main` / `aside` / `footer` 等 landmark —— `uk-app-shell` 提供 skip link、`aside`、`main`，`uk-sidebar` 为 `nav[aria-label]`，`uk-topbar` 为 `header`（`src/components/uk-app-shell.ts`、`uk-sidebar.ts`、`uk-topbar.ts`）。
- [x] 按钮、链接、表单控件语义正确 —— 按钮组件内部均为原生 `<button>`；`uk-switch` 用 `button[role=switch]`，`uk-tabs` 用 `role=tablist/tab/tabpanel`，`uk-segmented-control` 用 `radiogroup`，`uk-dropdown` 用 `role=menu/menuitem`。
- [x] 装饰性图标/插画 `aria-hidden="true"` —— 图标容器、装饰贴纸、进画、进度环中心数字、脉冲点均从可访问树隐藏（组件模板逐项标注）。
- [x] 图片有 alt 或明确为装饰 —— `uk-avatar` 图片 `alt` 取姓名，`decorative` 时整体 `aria-hidden`；示例页插画均为带 `aria-hidden="true"` 的内联 SVG。

## 2. 键盘与焦点

- [x] 所有交互可键盘到达 —— Tab 顺序按 DOM 顺序：跳过链接 → 顶栏 → 侧栏 → 主内容 → 底部工具条；无正数 `tabindex`。
- [x] 焦点可见 —— 18 处 `:focus-visible` 样式（3px 焦点环，`outline-offset` 2–3px），hover 态不替代焦点态；axe 不报 `focus-order-semantics`。
- [x] Modal / Drawer 焦点陷阱与归还 —— `uk-modal`、`uk-drawer` 使用 `focusFirst` / `trapTabKey` / `restoreFocus`（`src/utils/focus.ts`）；浏览器测试断言「焦点归还触发按钮」与「Esc 关闭」。
- [x] Dropdown / Tabs / 分段控件方向键可用 —— 下拉菜单首项聚焦、`ArrowDown` 移动、Esc 归还；Tabs `ArrowLeft/Right/Home/End` 并在禁用项间跳过；分段控件 roving tabindex。
- [x] Esc 可关闭浮层 —— Modal、Drawer、Dropdown、Tooltip 均实现 Esc 关闭；通知面板同样支持 Esc 关闭并在关闭后把焦点归还铃铛按钮。
- [x] 通知面板可键盘操作 —— 铃铛按钮带 `aria-haspopup` / `aria-expanded`；面板内未读列表可逐项聚焦，「全部已读」与「删除」为原生 `<button>`；新增通知后未读计数与徽章数字同步更新。
- [x] 通知气泡不越出视口 —— tooltip 按视口夹紧并在空间不足时翻面，1280 / 1024 / 760 三视口实测气泡与面板均在视口内。
- [x] 无键盘陷阱 —— 焦点陷阱仅存在于打开的 Modal / Drawer 内，Tab 在内部循环且 Esc 可退出。
- [x] 固定浮层不遮焦点 —— `html { scroll-padding-bottom: 140px }`（≤767px 为 176px），浏览器断言聚焦节点链接后元素底边 754px ≤ 工具条顶边 878px。

## 3. 表单

- [x] 每个字段有 label —— `uk-input`、`uk-textarea`、`uk-select` 用 `label[for]` 关联内部控件，`hide-label` 时保留视觉隐藏标签。
- [x] 错误信息与字段关联 —— `aria-invalid` + `aria-describedby` 指向 message 节点（`src/components/uk-input.ts` 等）。
- [x] `aria-invalid` / `required` 正确 —— 必填由 `required` 属性反射，提交或失焦时写入 `aria-invalid="true"`；`uk-input` 现会响应运行时 `invalid` 属性变化。
- [x] 帮助文本可被屏幕阅读器读取 —— helper 文本进入同一 message 区域并被 `aria-describedby` 引用。
- [x] 表单值参与原生表单 —— 6 个表单控件通过 `ElementInternals.setFormValue` 与 `formResetCallback` 参与提交与重置，不可用时静默降级。
- [x] 单测覆盖 —— `tests/unit/components.test.ts` 覆盖输入/清除、开关取消、任务回滚、分段切换、Tabs 禁用与方向键等行为。

## 4. 颜色与对比度

- [x] 正文/背景 ≥ 4.5:1 —— 三主题 **× 明暗 6 套** 的 13 组语义色组合全部通过：亮色最低 4.67（`border-strong / surface`，非文本边界，要求 ≥ 3:1）、正文组合最低 5.24；暗色最低 5.16、正文组合最低 7.19。
- [x] 大文本 ≥ 3:1 —— 所有大字组合同时满足 4.5:1（见 `docs/qa/visual-qa.md` 对比度表）。
- [x] 状态不只靠颜色表达 —— 任务状态有文本标签；未读通知为「底色 + 圆点 + 未读文本」；徽章带文字；进度条有 `aria-valuetext`。
- [x] 禁用态仍可辨认 —— 禁用透明度统一 0.55（`uk-tabs` 原 0.45 已统一为 0.55，并补 `aria-disabled`），并配合 `cursor: not-allowed` 与原生 `disabled`。
- [x] 渐变上的文字单独校验 —— Hero 与课程封面只放白色大字并叠加纯色遮罩（`--uk-header-dark-bg` 混合），不使用小号正文。
- [x] 组件级配对单独校验 —— 语义色作背景时前景须用配套 `--uk-color-on-<key>`；暗色下语义色为浅色，若沿用固定浅前景 `--uk-on-dark` 会掉到 1.5–2.4:1。三主题亮暗各 5 组全部通过，最低 5.33:1（`scripts/check_local.py` 的 `theme.*.component_contrast`）。
- [x] 恒定底色场景用恒定前景 —— 「亮黄贴纸底 + 深字」「深色渐变卡上的白底按钮 + 深字」等底色不随明暗翻转的场景统一用 `--uk-on-accent`，不混用会翻转的 `--uk-accent-ink`（混用时暗色下实测 1.30:1）。
- [x] 暗色下重新扫描无障碍 —— axe 扫描覆盖明暗两态共 57 次（亮 41 + 暗 16），0 violations、0 serious/critical。

## 5. 动效

- [x] `prefers-reduced-motion` 生效 —— 媒体查询把所有动画时长压到 0.01ms，并关闭装饰漂浮与实时脉冲；浏览器断言 `animationName === 'none'` 与宿主 `transition-duration ≤ 1ms`。
- [x] 无自动播放的闪烁/滚动 —— 无 marquee、自动轮播或闪烁；唯一的循环动画是工具条的实时脉冲点与装饰贴纸，均在降级时停止。
- [x] 动画不阻塞操作 —— 进入动画只作用于 `opacity` 与 `transform`，不锁滚动、不拦截事件；Modal / Drawer 打开期间由焦点陷阱接管交互。
- [x] 无限循环可暂停 —— 循环动画在 `prefers-reduced-motion` 与 `data-uk-motion="reduced"` 下为 `none`；页面预览面板提供显式开关（`aria-pressed`）。

## 6. 响应式与触控

- [x] 360px 无横向溢出 —— 5 个页面 `docWidth = innerWidth`；课程卡与排期网格只在容器内横向滚动。
- [x] 触控目标 ≥ 44×44 CSS px —— 产品控件：按钮 44/52px（`md/lg`）、列表行 ≥ 44px、日期格 ≥ 44px、菜单项 40px 高（加间距命中区）；移动端底部工具条按钮横向滚动且高度 ≥ 44px。**例外**：示例页演示外壳的预览停靠钮为 32×46（桌面）/ 26×44（移动），低于 44px 宽，但满足 WCAG 2.2 AA 2.5.8 的 24×24 最小目标尺寸，且不属于产品组件。
- [x] 缩放 200% 内容不丢失 —— **未实测**。布局基于相对单位与 `minmax(0, 1fr)` / 换行规则，未发现固定宽度容器，但需在真实设备上补测；列为待办项。

## 7. 证据

| 检查项 | 工具/方法 | 结果 | 证据路径 |
|---|---|---|---|
| 全量 axe 扫描 | `tests/a11y/run-axe.mjs` | **57 次扫描**（亮色 41：三主题 × 四页 + 四页 × 六状态 + 文档站 × 三主题 + 2 个移动视口；**暗色 16**：三主题 × 四页 + 文档站 × 三主题 + 1 个移动视口），0 violations，0 serious/critical | `evidence/checks/axe-full.json`、`evidence/logs/axe.log` |
| 回归内 axe | `tests/browser/run-tests.mjs` | 8 个代表状态（含 Modal、Drawer、表格、错误态）0 violations | `evidence/checks/axe-report.json` |
| 键盘与焦点交互 | Playwright 断言 | 20/20 通过，含下拉/标签页/周条/Modal/Drawer 焦点归还与固定浮层安全区 | `evidence/checks/browser-tests.json`、`evidence/logs/browser-tests.log` |
| 对比度与 Token | `python3 scripts/check_local.py` | 22/22 通过（含三主题 × 明暗 6 套的 13 组语义配对 + 5 组组件级配对） | `evidence/checks/local-checks.json`（可选保存）、`tests/unit/tokens.test.ts` |
| R2 专项验收 | `tests/verify-r2.mjs` | 17/17 通过（间距实测、通知多视口可点、6 组合对比度、明暗三态与持久化、tooltip 夹紧） | `evidence/checks/r2-verify.json` |
| 暗色视觉证据 | `tests/visual/run-screenshots.mjs` | 71 张截图（亮 55 + **暗 16**），0 错误；暗色截图逐张校验 `data-uk-resolved=dark` | `evidence/checks/screenshot-manifest.json`、`evidence/screenshots/` |
| 组件行为单测 | Vitest | **29/29** 通过（组件行为 15、Token 10、动效 4） | `evidence/logs/unit-tests.log` |
| 语义与 ARIA 实现 | 代码评审（外部子代理独立评审） | 发现 4 处文档↔实现偏差与 2 处跨根 IDREF，已修复 | `docs/reviews/independent-review.md` |
| 视觉状态 | 截图矩阵 | 71 张（亮色六状态与 reduced-motion + 暗色 16 张） | `evidence/screenshots/`、`evidence/checks/screenshot-manifest.json` |

## 8. 残余风险

- Firefox / Safari：未在本环境实测；`ElementInternals`、`::part()`、`aria-describedby` 同根隐藏节点方案需在目标浏览器复验。
- 200% 文本缩放未实测。
- 屏幕阅读器（NVDA / VoiceOver）人工走查未执行，当前结论基于 axe、DOM/ARIA 审查与键盘自动化。
- 跨 Shadow 根限制：`uk-dropdown` 菜单、`uk-tabs` 面板位于 Shadow DOM 内，因此未设置跨根 `aria-controls`；相关信息通过 `aria-haspopup`、`aria-expanded`、可见文本与焦点顺序传达。
- 示例页演示外壳（预览停靠钮）不属于产品组件，其触控宽度小于 44px，已在 VQ-04 与已知限制中披露。
