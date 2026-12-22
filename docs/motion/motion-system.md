# Lilac 动效系统（Motion System）

Lilac 的动效是一等设计能力：用统一时长、缓动、距离与编排解释“发生了什么变化”，而不是为了炫技。Token 源文件为 `tokens/motion-tokens.json`，实现位于 `src/motion/`。

## 1. 动效原则
1. **有反馈才动**：每次动效必须对应状态变化、层级进入/退出或进度变化；没有语义的循环动画不进入组件。
2. **短、轻、可中断**：交互反馈 90–160ms，浮层进入 180–220ms，页面级过渡 ≤420ms；任何动画都不阻塞输入与焦点。
3. **只动合成友好属性**：优先 `transform`、`opacity`、`color`、`background-color`、`border-color`、`box-shadow`、`stroke-dashoffset`；禁止动画 `width`、`height`、`top`、`left`、`margin`、`padding`。
4. **主题决定气质**：Lavender 轻柔短促（standard）；Playful 允许 60ms stagger 与轻量 spring；SaaS Blue 线性快速（fast）。
5. **可降级**：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 时移除位移、缩放、弹跳、无限循环，保留即时状态变化。

## 2. 动效 Token
| 类别 | Token | 值 | 用途 |
|---|---|---|---|
| 时长 | `instant` | 80ms | press、芯片高亮 |
| 时长 | `fast` | 140ms | hover 抬升、浮层退出、开关滑块 |
| 时长 | `normal` | 200ms | 浮层进入、主题过渡、分段滑块 |
| 时长 | `slow` | 320ms | 进度环、进度条、列表 stagger 总和 |
| 时长 | `page` | 420ms | 视图/页面过渡上限 |
| 缓动 | `standard` | `cubic-bezier(0.2, 0, 0, 1)` | 通用状态变化 |
| 缓动 | `enter` / `exit` | `cubic-bezier(0,0,0.2,1)` / `(0.4,0,1,1)` | 元素进入 / 退出 |
| 缓动 | `emphasized` | `cubic-bezier(0.2, 0, 0, 1.12)` | 轻量越界反馈 |
| 缓动 | `spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful 主题的滑块/勾选 |
| 距离 | `xs`–`xl` | 2 / 4 / 8 / 16 / 24px | 进入与抬升位移 |
| 缩放 | `press` / `enter` / `emphasis` | 0.97 / 0.98 / 1.02 | 按压、菜单进入、强调 |
| 编排 | `stagger` | 40 / 50 / 60ms | 卡片/节点/列表逐项进入 |

运行时变量由 `src/motion/motion.css` 定义：`--lilac-duration-*`、`--lilac-ease-*`、`--lilac-stagger-*`。主题只在 `tokens/motion-tokens.json` 的 `themes` 中声明差异，组件不读取主题名。

## 3. 编排（Choreography）
- **一次性只编排一组**：进入页面时卡片按 50–60ms stagger 淡入上移，总时长不超过 360ms；不同时让多个区域弹跳。
- **父子关系**：浮层（Modal / Drawer / Dropdown / Toast）先遮罩淡入，再面板 scale/translate；退出先面板/遮罩淡出，完成后 `hidden` 并归还焦点。
- **反馈优先级**：输入与滚动即时响应，不排队等待动画；进度条数值变化用 280–320ms 平滑追赶。
- **装饰动效可选**：`lilac-decor-float`（贴纸漂移 3200ms）与 `lilac-pulse-dot`（live 状态 1200ms）仅为氛围或状态提示，不承载唯一信息。

## 4. 组件动效表

| 组件 / 状态 | 触发 | 动效 | 时长 / 缓动 | reduced-motion |
|---|---|---|---|---|
| `lilac-button` hover / active / loading | 指针、按下、提交 | translateY(-1px) + shadow；scale(0.97)；spinner 旋转 | 140ms / 90ms（fast/standard） | 无位移；spinner 静止边框 |
| `lilac-icon-button` hover / active | 指针、按下 | 背景浅主色 + translateY(-1px)；scale(0.94) | 140ms / 90ms | 仅颜色变化 |
| `lilac-card` interactive / selected | hover、选中 | translateY(var(--lilac-hover-lift)) + shadow；选中环 | 140ms / standard | 无抬升，仅阴影/环 |
| `lilac-course-card` hover / enroll | hover、加入 | 轻抬升 140ms；徽标与进度状态 220ms 过渡 | fast / normal | 无抬升，直接切换 |
| `lilac-input` / `lilac-textarea` / `lilac-select` invalid | 聚焦、校验失败 | 边框/焦点环 140ms；错误轻微横向 shake 180ms 1 次 | fast | 无 shake |
| `lilac-checkbox` / `lilac-radio` | 勾选、单选 | 勾号 draw/dash 缩放 140ms；圆点 scale 140ms | fast / emphasized | 直接显示 |
| `lilac-switch` | 切换 | 滑块 translateX 140ms；轨道颜色 140ms | fast / emphasized | 直接跳转 |
| `lilac-progress` / `lilac-progress-ring` | 数值变化 | scaleX 或 stroke-dashoffset 过渡 | 280–320ms / standard | 直接跳到终值 |
| `lilac-tabs` / `lilac-segmented-control` | 切换 | 指示器/滑块 translateX；面板内容即时切换 | 180–200ms / emphasized | 瞬时切换 |
| `lilac-dropdown` / `lilac-tooltip` | 打开/关闭 | 淡入 + translateY/scale 140ms（Tooltip 140ms 延迟） | fast / enter | 直接显隐 |
| `lilac-modal` / `lilac-drawer` | 打开/关闭 | 遮罩 opacity 200ms；面板 translateY/scale 或 translateX 200ms；退出 140ms | normal / fast | 阻尼为 0，直接显隐 |
| `lilac-toast` | 出现/自动消失/关闭 | 上移淡入 200ms；退出 140ms；进度条 scaleX 匀速 | normal / fast | 无进出动画，进度条隐藏 |
| `lilac-skeleton` | 加载中 | 扫光 translateX 1400ms 循环 | 1400ms linear | 扫光隐藏，静态占位 |
| `lilac-week-strip` | 选中日期 | 选中背景/指示 140ms，日期内容即时更新 | fast | 瞬时 |
| `lilac-schedule-timeline` | 加载/事件选择/now | 事件块选中环 160ms；now 点 1600ms 脉冲；加载扫光 1400ms | fast / standard | 脉冲与扫光关闭 |
| `lilac-notification-item` | 已读/关闭 | 已读颜色 140ms；关闭 opacity + scale 180ms 后收起 | fast / standard | 直接隐藏 |
| `lilac-empty-state` | 状态出现 | 插画淡入 200ms；CTA 即时可用 | normal | 直接可见 |
| 页面/主题切换 | 路由或主题切换 | View Transitions 渐进增强；主题只过渡颜色/阴影 200ms | page / normal | 瞬时完成，不重建 DOM |

## 5. 页面与主题过渡
- **页面切换**：`src/motion/view-transition.ts` 的 `withViewTransition(update)` 在支持 `document.startViewTransition` 且未开启 reduced-motion 时使用，否则同步执行更新；Promise 始终完成，不阻塞业务。
- **主题切换**：`src/utils/theme.ts` 只在根元素写 `data-lilac-theme`，短暂添加 `.lilac-theme-transition` 类过渡颜色/背景/阴影 200ms，随后移除；焦点、输入值、展开状态完全保留。
- **周/日视图切换**：`lilac-schedule-timeline` 直接重绘网格，不播放整页滑动；依赖 `lilac-segmented-control` 滑块反馈视图变化。

## 6. 性能约束
- 只对 `transform`、`opacity`、颜色、阴影与 `stroke-dashoffset` 做过渡；`src/motion` 与 `src/components` 的实现与测试共同约束布局属性动画。
- 无限循环仅限 Skeleton、Spinner、Live 点、Now 线与可关闭装饰；WAI/动画指南要求不闪烁（频率远低于每秒 3 次）。
- 动画元素在结束后移除 `will-change`；不长期保留合成层。
- 列表一次进入项不超过 6 项，长列表用滚动/分页，避免一次渲染与动画全部节点。

## 7. 清理（Cleanup）
- `src/motion/animate.ts` 维护 `WeakMap<Element, Set<Animation>>`；`cancelAnimations(el)` / `cancelAllAnimations(root)` 在重播、关闭或卸载时取消 WAAPI 动画。
- 计时器（Tooltip 延迟、Toast 自动消失、通知收起、Modal/Drawer 退出）在组件 `disconnectedCallback` 或关闭时 `clearTimeout`。
- 文档级监听（Modal/Drawer 的 keydown、Dropdown 的 pointerdown）在卸载时 `removeEventListener`；媒体查询监听 `subscribeReducedMotion` 返回取消函数。
- 页面示例在 `beforeunload` 清理专注计时器；Toast 关闭后从栈中移除节点。

## 8. 测试
- 静态：`npm run check:tokens` 校验 Token、组件规格与文档覆盖。
- 单元：`tests/unit/motion.test.ts` 测试降级判断、计时器清理、`countUp` 终值与 `runStagger` 在 reduced 下无动画。
- 浏览器：`tests/browser/run-tests.mjs` 切换 `?motion=reduced` 后读取计算样式 `animation-name: none` 与 `transition-duration: 0.01ms`，并验证主题切换瞬时完成。
- 视觉：运行 `npm run test:visual` 在本地生成三主题、明暗与 reduced-motion 截图矩阵（输出到 `evidence/`，不提交版本库）。
## 9. 降级与取舍
当 reduced-motion 开启时，不改变信息结构与操作路径：浮层直接显隐，Toast 仍自动消失或常驻（由 `duration` 决定），进度直接跳到终值，Skeleton 显示静态占位。降级是标准交付的一部分，不视为“缺失动效”。
