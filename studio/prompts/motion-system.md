# 动效系统（Motion）

## 目标

把动效作为设计系统的一等能力：统一时长、缓动、编排、组件反馈、页面过渡与降级，确保“有节奏但不干扰、可降级、可测试”。

## 输入

- Token、组件规格、主题策略、参考图动效线索。
- `templates/motion-tokens.json`、`templates/motion-spec.md`、`templates/design-tokens.schema.json`。

## 步骤

1. **动效 Token**：建立 `tokens/motion-tokens.json`，至少包含：
   - `duration`：instant（≤80ms）、fast（120–160ms）、normal（180–240ms）、slow（280–360ms）、page（360–480ms）
   - `easing`：standard、enter、exit、emphasized、spring
   - `distance`、`scale`、`stagger`、`delay`
   - 主题动效气质：Lavender 轻柔、Playful 有弹性、SaaS Blue 克制
2. **动效原则**：产出 `docs/motion/motion-system.md`，写明“为什么动、动哪里、动多久、如何编排、何时不动”。
3. **组件动效表**：为每个组件写状态—触发—动效—时长—缓动—降级，至少覆盖：
   - hover/press/focus/selected/disabled
   - 进入/退出（Modal、Drawer、Toast、Dropdown、Tooltip）
   - 进度变化（Progress、Progress Ring、Stat Card）
   - 列表增删与排序（Notification、Task、Table）
   - 加载/空/错误/成功反馈（Skeleton、Spinner、Empty State）
4. **页面与主题过渡**：页面切换、主题切换、周/日视图切换；使用 View Transitions API 时提供不支持浏览器的降级。
5. **降级**：`prefers-reduced-motion: reduce` 下移除位移、缩放、弹跳、无限循环；保留必要的即时状态变化；提供 `docs/motion/reduced-motion.md`。
6. **性能与清理**：优先动画 `transform` 与 `opacity`；颜色、阴影、描边只做离散状态过渡，不做持续动画；不动画 width/height/top/left；动画结束移除 will-change；组件卸载时取消 WAAPI 动画、清理定时器与事件监听；无限循环必须可暂停。
7. **实现**：`src/motion/motion.css` 定义 CSS 变量与 keyframes；`src/motion/animate.ts` 封装 WAAPI 辅助、清理与 reduced-motion 判断；`src/motion/view-transition.ts` 渐进增强。
8. **测试**：运行 `python3 scripts/check_motion.py --output <输出目录>`；在 Story/示例中提供 normal 与 reduced-motion 两种模式。

## 质量要求

- 所有动效都有语义名，不散落魔法数字。
- 高频操作（输入、滚动、hover）不阻塞交互，不产生布局抖动。
- 动画不遮挡焦点、不延迟可操作时间；自动消失 Toast 在 hover/focus 时暂停。
- 每个动效都有降级与测试；禁止只有“炫技”而无反馈价值的动画。

## 输出

`tokens/motion-tokens.json`、`docs/motion/motion-system.md`、`docs/motion/reduced-motion.md`、`docs/motion/components/*.md`、`src/motion/*`。
