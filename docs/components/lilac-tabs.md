# 组件规格：lilac-tabs（Tabs）

> 层级：primitive · 实现：`src/components/lilac-tabs.ts` · 示例与覆盖：文档站实时示例、course-activity 示例、单元测试 · 目录要求状态：default、hover、selected、disabled。

## purpose
- 解决什么问题：标签页面板切换，支持方向键与滑动指示器；面板由直接子元素提供。
- 使用场景：学习与项目管理工作台中的对应任务；示例页与组件陈列直接使用。
- 不使用场景：不要用它替代具有更具体语义的原生控件，也不要在没有业务含义时堆叠装饰。

## anatomy
- 根元素：`lilac-tabs`（自定义元素，Shadow DOM 封装）。
- 内部结构（Shadow DOM）：tablist（生成的 tab 按钮 + indicator）+ panels（默认 slot，子元素作为 tabpanel）。
- 视觉分区：内容区、操作区与状态层通过 `part` 暴露，装饰元素 `aria-hidden="true"`。

## api
| 名称 | 类型 | 默认值 | 反射 | 说明 |
|---|---|---|---|---|
| attributes | string/boolean | 见下 | 是 | selected（索引）、label、variant（default/pills）；子元素 data-tab-label、data-tab-id、data-selected、data-tab-disabled |
| 属性（property） | 视组件 | — | 部分 | 复杂数据（items / events / rows / columns）优先使用 property；布尔属性按 HTML 语义反射 |
- **CSS Custom Properties**：只消费 `--lilac-*` 语义变量（如 `--lilac-color-primary`、`--lilac-radius-card`、`--lilac-duration-fast`、`--lilac-shadow-card`），不硬编码色值或时长。
- **`::part()`**：见 anatomy 与各组件的 `part` 约定；不暴露内部状态类名作为公共 API。
- **表单关联**：`lilac-input`、`lilac-textarea`、`lilac-select`、`lilac-checkbox`、`lilac-radio`、`lilac-switch` 使用 ElementInternals（不可用时静默降级）并派发 `lilac-*` 事件。

## states
| 状态 | 触发 | 视觉 | 交互 | 动效 | 无障碍 |
|---|---|---|---|---|---|
| default | 属性/交互触发 | 默认视觉；正常交互 | 按组件事件处理 | indicator-slide 200ms | 默认视觉；正常交互 |
| hover | 属性/交互触发 | 指针悬停：轻抬升/浅色底，不位移布局 | 按组件事件处理 | indicator-slide 200ms | 指针悬停：轻抬升/浅色底，不位移布局 |
| selected | 属性/交互触发 | 选中：主色底/环 + aria-pressed 或 aria-current | 按组件事件处理 | indicator-slide 200ms | 选中：主色底/环 + aria-pressed 或 aria-current |
| disabled | 属性/交互触发 | 禁用：opacity 0.55 + 禁止指针 + aria-disabled | 按组件事件处理 | indicator-slide 200ms | 禁用：opacity 0.55 + 禁止指针 + aria-disabled |
- 状态变化通过属性与 ARIA 同步，不以重建 DOM 的方式切换状态，避免丢失焦点。

## variants
- 变体：default 下划线 / pills 胶囊
- 语气/主题差异：只通过语义 Token 与 `data-lilac-theme` 变量覆盖实现，组件代码中无主题分支。
- 状态与语义保持跨主题一致：default、hover、selected、disabled。

## sizes
- 尺寸：标签高 40px；移动端横向滚动
- 密度：遵循主题 `--lilac-space-*` 与 `--lilac-radius-card`；移动端触控目标不小于 44px（小型工具按钮在移动布局中通过间距扩大命中区）。

## slots
- 插槽：default（每个直接子元素即一个面板，需 data-tab-label）
- 空插槽隐藏逻辑由 `watchSlot` 监听 `slotchange` 处理；没有 slotted 内容时不保留空白占位。

## events
- 事件：lilac-tab-change（detail: {index,id,label}，cancelable=true）
- 事件命名统一 `lilac-*`，默认 `bubbles: true, composed: true`；可取消事件在调用 `preventDefault()` 时保持原状态。

## accessibility
- role=tablist/tab/tabpanel；aria-selected 与 roving tabindex；禁用标签带 disabled + aria-disabled（不参与方向键切换）；左右方向键与 Home/End 切换。面板为浅层子元素，不写跨根 aria-controls。
- 通用：可见焦点环、`aria-*` 状态同步、装饰图标/插画 `aria-hidden="true"`、文本与背景对比度由 Token 脚本与 axe 校验。
- 内容顺序与 DOM 顺序一致；不设置正数 `tabindex`。

## motion
- 动效：indicator-slide 200ms; panel-fade 160ms。
- 进入/退出：浮层使用 opacity + transform（scale/translate）组合；不使用 width/height/top/left 动画。
- reduced-motion：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移、缩放、弹跳、无限循环，保留即时状态变化。
- 清理：WAAPI 动画、计时器与监听在 `disconnectedCallback` 或操作结束时取消/移除。

## content
- 标签 2–6 字；面板标题与标签一致。
- 空/错/加载：空状态说明下一步；错误说明发生了什么且不责怪用户；加载使用进行时短语。
- 文案长度：标题 ≤ 2 行（约 16–20 个汉字），按钮 2–6 字，标签 2–8 字。

## do_dont
**Do**
- 选中指示器用 transform 过渡；隐藏面板同步 hidden 与 aria。
- 使用语义 Token、slot 与 `part` 扩展；保持键盘可操作与状态文本等价。

**Don't**
- 不要嵌套 Tabs；不要只靠颜色表示选中。
- 不要在组件内硬编码 `#hex`、`rgb()`、`hsl()` 或主题分支；不要跨 Shadow DOM 用全局选择器查找内部节点。

## testing
- **单元测试（已覆盖）**：`tests/unit/components.test.ts` 挂载 `lilac-tabs`，断言属性反射、事件 detail 与默认/回退状态。
- **浏览器交互**：Playwright 在 Chromium 中驱动四个示例页（本组件所在页见文件头“示例与覆盖”），校验点击/键盘/焦点与 `aria-*` 状态（`tests/browser/run-tests.mjs`）。
- **视觉回归**：`examples/` 页面在三主题、明暗与页面状态下进行回归；运行 `npm run test:visual` 会在本地生成截图矩阵（输出到 `evidence/`，不提交版本库）。
- **无障碍**：axe-core 扫描无 serious/critical；文本与边界对比度由 `scripts/check_local.py` 与 Token 单测校验。
- **主题与 reduced-motion**：三主题下只通过变量变化；`prefers-reduced-motion` 与 `data-lilac-motion=reduced` 下无位移动画。
- **规格测试要点**：初始 selected、方向键切换、取消事件、指示器位置与面板 hidden。
