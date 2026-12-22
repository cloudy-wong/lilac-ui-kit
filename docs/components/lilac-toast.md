# 组件规格：lilac-toast（Toast）

> 层级：primitive · 实现：`src/components/lilac-toast.ts` · 示例与覆盖：文档站实时示例 · 目录要求状态：info、success、warning、danger、dismissed。

## purpose
- 解决什么问题：状态通知条，自动消失可暂停，支持 role=status/alert 与关闭。
- 使用场景：学习与项目管理工作台中的对应任务；示例页与组件陈列直接使用。
- 不使用场景：不要用它替代具有更具体语义的原生控件，也不要在没有业务含义时堆叠装饰。

## anatomy
- 根元素：`lilac-toast`（自定义元素，Shadow DOM 封装）。
- 内部结构（Shadow DOM）：toast[role=status|alert]（icon + copy + close + progress）。
- 视觉分区：内容区、操作区与状态层通过 `part` 暴露，装饰元素 `aria-hidden="true"`。

## api
| 名称 | 类型 | 默认值 | 反射 | 说明 |
|---|---|---|---|---|
| attributes | string/boolean | 见下 | 是 | tone（info/success/warning/danger）、title、message、duration（ms，0 为常驻）、persistent |
| 属性（property） | 视组件 | — | 部分 | 复杂数据（items / events / rows / columns）优先使用 property；布尔属性按 HTML 语义反射 |
- **CSS Custom Properties**：只消费 `--lilac-*` 语义变量（如 `--lilac-color-primary`、`--lilac-radius-card`、`--lilac-duration-fast`、`--lilac-shadow-card`），不硬编码色值或时长。
- **`::part()`**：见 anatomy 与各组件的 `part` 约定；不暴露内部状态类名作为公共 API。
- **表单关联**：`lilac-input`、`lilac-textarea`、`lilac-select`、`lilac-checkbox`、`lilac-radio`、`lilac-switch` 使用 ElementInternals（不可用时静默降级）并派发 `lilac-*` 事件。

## states
| 状态 | 触发 | 视觉 | 交互 | 动效 | 无障碍 |
|---|---|---|---|---|---|
| info | 属性/交互触发 | info 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 200ms | info 状态：按语义 Token 呈现并同步 ARIA |
| success | 属性/交互触发 | success 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 200ms | success 状态：按语义 Token 呈现并同步 ARIA |
| warning | 属性/交互触发 | warning 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 200ms | warning 状态：按语义 Token 呈现并同步 ARIA |
| danger | 属性/交互触发 | danger 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | enter 200ms | danger 状态：按语义 Token 呈现并同步 ARIA |
| dismissed | 属性/交互触发 | 关闭：淡出后 hidden 并派发关闭事件（见 events） | 按组件事件处理 | enter 200ms | 关闭：淡出后 hidden 并派发关闭事件（见 events） |
- 状态变化通过属性与 ARIA 同步，不以重建 DOM 的方式切换状态，避免丢失焦点。

## variants
- 变体：info / success / warning / danger
- 语气/主题差异：只通过语义 Token 与 `data-lilac-theme` 变量覆盖实现，组件代码中无主题分支。
- 状态与语义保持跨主题一致：info、success、warning、danger、dismissed。

## sizes
- 尺寸：最大宽 420px，内边距 12–14px
- 密度：遵循主题 `--lilac-space-*` 与 `--lilac-radius-card`；移动端触控目标不小于 44px（小型工具按钮在移动布局中通过间距扩大命中区）。

## slots
- 插槽：default（附加操作，如撤销按钮）
- 空插槽隐藏逻辑由 `watchSlot` 监听 `slotchange` 处理；没有 slotted 内容时不保留空白占位。

## events
- 事件：lilac-dismiss（reason，cancelable=true）、lilac-toast-closed（退出动画后）
- 事件命名统一 `lilac-*`，默认 `bubbles: true, composed: true`；可取消事件在调用 `preventDefault()` 时保持原状态。

## accessibility
- info/success 用 role=status；warning/danger 用 role=alert；关闭按钮有名称；hover/focus 暂停自动计时；不抢焦点。
- 通用：可见焦点环、`aria-*` 状态同步、装饰图标/插画 `aria-hidden="true"`、文本与背景对比度由 Token 脚本与 axe 校验。
- 内容顺序与 DOM 顺序一致；不设置正数 `tabindex`。

## motion
- 动效：enter 200ms; exit 140ms; auto-dismiss pause on hover/focus。
- 进入/退出：浮层使用 opacity + transform（scale/translate）组合；不使用 width/height/top/left 动画。
- reduced-motion：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移、缩放、弹跳、无限循环，保留即时状态变化。
- 清理：WAAPI 动画、计时器与监听在 `disconnectedCallback` 或操作结束时取消/移除。

## content
- 标题 ≤16 字，说明 ≤40 字；明确结果与下一步。
- 空/错/加载：空状态说明下一步；错误说明发生了什么且不责怪用户；加载使用进行时短语。
- 文案长度：标题 ≤ 2 行（约 16–20 个汉字），按钮 2–6 字，标签 2–8 字。

## do_dont
**Do**
- 同时最多 3 条；重要错误提供重试或撤销；reduced-motion 下取消退出动画。
- 使用语义 Token、slot 与 `part` 扩展；保持键盘可操作与状态文本等价。

**Don't**
- 不要自动消失操作结果而不可恢复；不要用 Toast 承载长文本。
- 不要在组件内硬编码 `#hex`、`rgb()`、`hsl()` 或主题分支；不要跨 Shadow DOM 用全局选择器查找内部节点。

## testing
- **单元测试（未单独覆盖）**：当前单元测试未直接挂载 `lilac-toast`；其行为由所在示例页与浏览器交互测试验证，补充用例时请断言属性反射、事件 detail 与默认状态。
- **浏览器交互**：Playwright 浏览器验收覆盖四个示例页与文档站（`tests/browser/run-tests.mjs`），组件的交互行为由单元测试与文档站示例共同验证。
- **视觉回归**：`examples/` 页面在三主题、明暗与页面状态下进行回归；运行 `npm run test:visual` 会在本地生成截图矩阵（输出到 `evidence/`，不提交版本库）。
- **无障碍**：axe-core 扫描无 serious/critical；文本与边界对比度由 `scripts/check_local.py` 与 Token 单测校验。
- **主题与 reduced-motion**：三主题下只通过变量变化；`prefers-reduced-motion` 与 `data-lilac-motion=reduced` 下无位移动画。
- **规格测试要点**：自动计时与暂停、关闭事件取消、voice/role、reduced-motion 立即关闭。
