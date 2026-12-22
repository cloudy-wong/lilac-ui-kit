# 组件规格：lilac-badge（Badge）

> 层级：primitive · 实现：`src/components/lilac-badge.ts` · 示例与覆盖：文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 · 目录要求状态：default、info、success、warning、danger、neutral。

## purpose
- 解决什么问题：胶囊标签与状态标识，支持颜色、状态点、脉冲和可关闭。
- 使用场景：学习与项目管理工作台中的对应任务；示例页与组件陈列直接使用。
- 不使用场景：不要用它替代具有更具体语义的原生控件，也不要在没有业务含义时堆叠装饰。

## anatomy
- 根元素：`lilac-badge`（自定义元素，Shadow DOM 封装）。
- 内部结构（Shadow DOM）：span.badge（dot + slot + close button）。
- 视觉分区：内容区、操作区与状态层通过 `part` 暴露，装饰元素 `aria-hidden="true"`。

## api
| 名称 | 类型 | 默认值 | 反射 | 说明 |
|---|---|---|---|---|
| attributes | string/boolean | 见下 | 是 | tone（neutral/info/success/warning/danger/pink/mint/yellow/blue/violet/coral）、variant（soft/solid/outline）、dot、pulse、dismissible、label |
| 属性（property） | 视组件 | — | 部分 | 复杂数据（items / events / rows / columns）优先使用 property；布尔属性按 HTML 语义反射 |
- **CSS Custom Properties**：只消费 `--lilac-*` 语义变量（如 `--lilac-color-primary`、`--lilac-radius-card`、`--lilac-duration-fast`、`--lilac-shadow-card`），不硬编码色值或时长。
- **`::part()`**：见 anatomy 与各组件的 `part` 约定；不暴露内部状态类名作为公共 API。
- **表单关联**：`lilac-input`、`lilac-textarea`、`lilac-select`、`lilac-checkbox`、`lilac-radio`、`lilac-switch` 使用 ElementInternals（不可用时静默降级）并派发 `lilac-*` 事件。

## states
| 状态 | 触发 | 视觉 | 交互 | 动效 | 无障碍 |
|---|---|---|---|---|---|
| default | 属性/交互触发 | 默认视觉；正常交互 | 按组件事件处理 | enter 120ms | 默认视觉；正常交互 |
| info | 属性/交互触发 | info 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 120ms | info 状态：按语义 Token 呈现并同步 ARIA |
| success | 属性/交互触发 | success 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 120ms | success 状态：按语义 Token 呈现并同步 ARIA |
| warning | 属性/交互触发 | warning 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 120ms | warning 状态：按语义 Token 呈现并同步 ARIA |
| danger | 属性/交互触发 | danger 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 120ms | danger 状态：按语义 Token 呈现并同步 ARIA |
| neutral | 属性/交互触发 | neutral 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 120ms | neutral 状态：按语义 Token 呈现并同步 ARIA |
- 状态变化通过属性与 ARIA 同步，不以重建 DOM 的方式切换状态，避免丢失焦点。

## variants
- 变体：soft / solid / outline；多 tone
- 语气/主题差异：只通过语义 Token 与 `data-lilac-theme` 变量覆盖实现，组件代码中无主题分支。
- 状态与语义保持跨主题一致：default、info、success、warning、danger、neutral。

## sizes
- 尺寸：高 26px，字体 12px
- 密度：遵循主题 `--lilac-space-*` 与 `--lilac-radius-card`；移动端触控目标不小于 44px（小型工具按钮在移动布局中通过间距扩大命中区）。

## slots
- 插槽：default（标签文本）
- 空插槽隐藏逻辑由 `watchSlot` 监听 `slotchange` 处理；没有 slotted 内容时不保留空白占位。

## events
- 事件：lilac-dismiss（cancelable=true；未取消则移除标签）
- 事件命名统一 `lilac-*`，默认 `bubbles: true, composed: true`；可取消事件在调用 `preventDefault()` 时保持原状态。

## accessibility
- 文本 + 颜色双重编码；dismissible 的关闭按钮有“移除标签”名称；pulse 仅用于实时状态。
- 通用：可见焦点环、`aria-*` 状态同步、装饰图标/插画 `aria-hidden="true"`、文本与背景对比度由 Token 脚本与 axe 校验。
- 内容顺序与 DOM 顺序一致；不设置正数 `tabindex`。

## motion
- 动效：enter 120ms; pulse 1200ms 仅用于 live 状态。
- 进入/退出：浮层使用 opacity + transform（scale/translate）组合；不使用 width/height/top/left 动画。
- reduced-motion：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移、缩放、弹跳、无限循环，保留即时状态变化。
- 清理：WAAPI 动画、计时器与监听在 `disconnectedCallback` 或操作结束时取消/移除。

## content
- 名词短语，2–8 字；避免句号；状态标签与文案一致。
- 空/错/加载：空状态说明下一步；错误说明发生了什么且不责怪用户；加载使用进行时短语。
- 文案长度：标题 ≤ 2 行（约 16–20 个汉字），按钮 2–6 字，标签 2–8 字。

## do_dont
**Do**
- 颜色只做辅助；重要状态附文字。
- 使用语义 Token、slot 与 `part` 扩展；保持键盘可操作与状态文本等价。

**Don't**
- 不要仅靠红绿区分；不要用脉冲表达非实时状态。
- 不要在组件内硬编码 `#hex`、`rgb()`、`hsl()` 或主题分支；不要跨 Shadow DOM 用全局选择器查找内部节点。

## testing
- **单元测试（未单独覆盖）**：当前单元测试未直接挂载 `lilac-badge`；其行为由所在示例页与浏览器交互测试验证，补充用例时请断言属性反射、事件 detail 与默认状态。
- **浏览器交互**：Playwright 在 Chromium 中驱动四个示例页（本组件所在页见文件头“示例与覆盖”），校验点击/键盘/焦点与 `aria-*` 状态（`tests/browser/run-tests.mjs`）。
- **视觉回归**：`examples/` 页面在三主题、明暗与页面状态下进行回归；运行 `npm run test:visual` 会在本地生成截图矩阵（输出到 `evidence/`，不提交版本库）。
- **无障碍**：axe-core 扫描无 serious/critical；文本与边界对比度由 `scripts/check_local.py` 与 Token 单测校验。
- **主题与 reduced-motion**：三主题下只通过变量变化；`prefers-reduced-motion` 与 `data-lilac-motion=reduced` 下无位移动画。
- **规格测试要点**：tone/variant 渲染、关闭事件取消与默认移除、对比度。
