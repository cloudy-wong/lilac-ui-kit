# 组件规格：lilac-dropdown（Dropdown）

> 层级：primitive · 实现：`src/components/lilac-dropdown.ts` · 示例与覆盖：文档站实时示例、单元测试 · 目录要求状态：closed、open、focus-within。

## purpose
- 解决什么问题：带菜单按钮的下拉菜单，支持方向键、Home/End 与 Esc。
- 使用场景：学习与项目管理工作台中的对应任务；示例页与组件陈列直接使用。
- 不使用场景：不要用它替代具有更具体语义的原生控件，也不要在没有业务含义时堆叠装饰。

## anatomy
- 根元素：`lilac-dropdown`（自定义元素，Shadow DOM 封装）。
- 内部结构（Shadow DOM）：trigger slot + menu[role=menu]（默认 slot 放 menuitem）。
- 视觉分区：内容区、操作区与状态层通过 `part` 暴露，装饰元素 `aria-hidden="true"`。

## api
| 名称 | 类型 | 默认值 | 反射 | 说明 |
|---|---|---|---|---|
| attributes | string/boolean | 见下 | 是 | open、placement（bottom-start/bottom-end/top-start/top-end）、label、disabled |
| 属性（property） | 视组件 | — | 部分 | 复杂数据（items / events / rows / columns）优先使用 property；布尔属性按 HTML 语义反射 |
- **CSS Custom Properties**：只消费 `--lilac-*` 语义变量（如 `--lilac-color-primary`、`--lilac-radius-card`、`--lilac-duration-fast`、`--lilac-shadow-card`），不硬编码色值或时长。
- **`::part()`**：见 anatomy 与各组件的 `part` 约定；不暴露内部状态类名作为公共 API。
- **表单关联**：`lilac-input`、`lilac-textarea`、`lilac-select`、`lilac-checkbox`、`lilac-radio`、`lilac-switch` 使用 ElementInternals（不可用时静默降级）并派发 `lilac-*` 事件。

## states
| 状态 | 触发 | 视觉 | 交互 | 动效 | 无障碍 |
|---|---|---|---|---|---|
| closed | 属性/交互触发 | 关闭：hidden，焦点归还 | 按组件事件处理 | menu-enter 140ms | 关闭：hidden，焦点归还 |
| open | 属性/交互触发 | 展开：aria-expanded=true，浮层进入 | 按组件事件处理 | menu-enter 140ms | 展开：aria-expanded=true，浮层进入 |
| focus-within | 属性/交互触发 | focus-within 状态：按语义 Token 呈现并同步 ARIA | 按组件事件处理 | menu-enter 140ms | focus-within 状态：按语义 Token 呈现并同步 ARIA |
- 状态变化通过属性与 ARIA 同步，不以重建 DOM 的方式切换状态，避免丢失焦点。

## variants
- 变体：4 种对齐位置；支持危险菜单项 data-tone=danger
- 语气/主题差异：只通过语义 Token 与 `data-lilac-theme` 变量覆盖实现，组件代码中无主题分支。
- 状态与语义保持跨主题一致：closed、open、focus-within。

## sizes
- 尺寸：菜单项最小高度 40px；菜单最小宽 210px
- 密度：遵循主题 `--lilac-space-*` 与 `--lilac-radius-card`；移动端触控目标不小于 44px（小型工具按钮在移动布局中通过间距扩大命中区）。

## slots
- 插槽：trigger、default（role=menuitem / separator）
- 空插槽隐藏逻辑由 `watchSlot` 监听 `slotchange` 处理；没有 slotted 内容时不保留空白占位。

## events
- 事件：lilac-select（detail: {value,label}）、lilac-dropdown-open、lilac-dropdown-close
- 事件命名统一 `lilac-*`，默认 `bubbles: true, composed: true`；可取消事件在调用 `preventDefault()` 时保持原状态。

## accessibility
- trigger 写 aria-haspopup=menu 与 aria-expanded（菜单在 Shadow 根内，不写跨根 aria-controls）；菜单方向键移动、Esc 关闭并归还焦点；点击外部关闭；open 属性可读写。
- 通用：可见焦点环、`aria-*` 状态同步、装饰图标/插画 `aria-hidden="true"`、文本与背景对比度由 Token 脚本与 axe 校验。
- 内容顺序与 DOM 顺序一致；不设置正数 `tabindex`。

## motion
- 动效：menu-enter 140ms; item-highlight 80ms。
- 进入/退出：浮层使用 opacity + transform（scale/translate）组合；不使用 width/height/top/left 动画。
- reduced-motion：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移、缩放、弹跳、无限循环，保留即时状态变化。
- 清理：WAAPI 动画、计时器与监听在 `disconnectedCallback` 或操作结束时取消/移除。

## content
- 菜单项使用动词短语；危险操作放分隔线后。
- 空/错/加载：空状态说明下一步；错误说明发生了什么且不责怪用户；加载使用进行时短语。
- 文案长度：标题 ≤ 2 行（约 16–20 个汉字），按钮 2–6 字，标签 2–8 字。

## do_dont
**Do**
- 打开后焦点进入首项；Tab 关闭菜单；不阻塞页面。
- 使用语义 Token、slot 与 `part` 扩展；保持键盘可操作与状态文本等价。

**Don't**
- 不要在菜单中放表单；不要省略触发按钮的展开状态。
- 不要在组件内硬编码 `#hex`、`rgb()`、`hsl()` 或主题分支；不要跨 Shadow DOM 用全局选择器查找内部节点。

## testing
- **单元测试（已覆盖）**：`tests/unit/components.test.ts` 挂载 `lilac-dropdown`，断言属性反射、事件 detail 与默认/回退状态。
- **浏览器交互**：Playwright 浏览器验收覆盖四个示例页与文档站（`tests/browser/run-tests.mjs`），组件的交互行为由单元测试与文档站示例共同验证。
- **视觉回归**：`examples/` 页面在三主题、明暗与页面状态下进行回归；运行 `npm run test:visual` 会在本地生成截图矩阵（输出到 `evidence/`，不提交版本库）。
- **无障碍**：axe-core 扫描无 serious/critical；文本与边界对比度由 `scripts/check_local.py` 与 Token 单测校验。
- **主题与 reduced-motion**：三主题下只通过变量变化；`prefers-reduced-motion` 与 `data-lilac-motion=reduced` 下无位移动画。
- **规格测试要点**：Trigger click/键盘、方向键循环、Esc 归还焦点、menu item 选择事件。
