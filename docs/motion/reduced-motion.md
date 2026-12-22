# Reduced Motion 降级规范

Lilac 同时响应系统偏好 `prefers-reduced-motion: reduce` 与页面显式设置 `html[data-lilac-motion="reduced"]`。两者任意一个生效时，组件、示例与文档站都必须进入降级模式，不依赖 JavaScript 重新渲染。

## 1. 触发方式
1. **系统偏好**：用户在操作系统或浏览器开启“减少动态效果”，CSS 媒体查询与 `window.matchMedia('(prefers-reduced-motion: reduce)')` 同时生效。
2. **页面设置**：示例右下角预览面板的“减少动态效果”开关写入 `data-lilac-motion="reduced"`，并由 `src/utils/theme.ts` 持久化到 `localStorage`（键 `lilac-motion`）。
3. **URL 参数**：`?motion=reduced` 直接以降级模式打开页面，便于截图与回归测试。
4. **运行时优先级**：`prefersReducedMotion()` 先检查 `data-lilac-motion`，再检查媒体查询；任一命中即返回 `true`。

## 2. CSS 降级（`src/motion/motion.css`）
- `@media (prefers-reduced-motion: reduce)` 与 `html[data-lilac-motion="reduced"]` 下，所有元素的 `animation-duration`、`transition-duration` 降为 `0.01ms`，迭代次数 1，`scroll-behavior: auto`。
- `.lilac-decor-float`、`.lilac-live-dot`、品牌贴纸漂移、now-line 脉冲、节点环脉冲与 skeleton 扫光在降级下 `animation: none`。
- 主题切换过渡类 `.lilac-theme-transition` 不再生效，根元素变量切换瞬间完成。
- 浮层（Modal/Drawer/Dropdown/Tooltip/Toast）不播放进出位移与缩放，直接显隐；Toast 进度条隐藏。

## 3. JavaScript 降级（`src/motion/`）
- `animateElement()` 在降级时返回 `null`，不创建 WAAPI 动画；调用方按“已到终态”处理。
- `runStagger()` 返回空清理函数，不逐项延迟显示；内容一开始就全部可见。
- `countUp()` 直接把终值写入 DOM，不启动 `requestAnimationFrame`。
- `withViewTransition()` 直接执行更新回调并返回 resolved Promise，不调用 `document.startViewTransition`。
- Modal/Drawer 的退出计时在降级下为 0，立即 `hidden` 并归还焦点；Toast 关闭同理。
- Tooltip 仍保留延迟显示（信息补充，不是位移），但不播放进入动画；Toast 的自动消失计时保留（可悬停/聚焦暂停与手动关闭），确保时间限制与可操作性不退化。

## 4. 保留与移除清单
| 能力 | 标准模式 | 降级模式 |
|---|---|---|
| 颜色/透明度即时反馈 | 有 | **保留** |
| 焦点环与选中环 | 有 | **保留** |
| 进度数值语义（aria-valuenow） | 有 | **保留**（无平滑过渡） |
| Skeleton 加载占位 | 扫光动画 | 静态占位（仍显示形状） |
| 卡片 hover 抬升 | translateY + shadow | 仅阴影/边框变化 |
| 按钮按压缩放 | scale(0.97) | 无缩放 |
| 浮层进入/退出 | translate + opacity | 直接显隐 |
| 无限循环（Skeleton / Spinner / Live 点 / Now 点） | 有 | **移除**（Spinner 改为静态双色环，Live 点保持静态颜色） |
| 数字滚动 | 320ms countUp | 立即显示终值 |
| 页面 View Transition | 支持时启用 | 禁用 |

## 5. 主题切换与焦点
- 切换 reduced-motion 不重建组件树、不移动焦点、不清空输入；预览面板按钮的 `aria-pressed` 同步变化。
- 系统偏好改变时 `subscribeReducedMotion()` 回调通知调用方；组件可在回调中取消正在运行的 WAAPI 动画。
- 若用户在系统开启 reduced-motion 的情况下显式选择“标准”，`initMotion()` 以 URL/存储为准；示例面板仍显示“减少动态效果”状态，避免误解。

## 6. 组件验收要点
- `lilac-progress` / `lilac-progress-ring`：数值仍可读，不确定状态显示静态条纹/弧段。
- `lilac-skeleton`：形状仍在，`role=status` 与 `aria-label` 保持。
- `lilac-toast`：可手动关闭，悬停/聚焦仍暂停计时；退出立即完成。
- `lilac-modal` / `lilac-drawer`：Esc、焦点陷阱、焦点归还全部保留。
- `lilac-schedule-timeline`：事件选择与 aria-label 保留；now 线静态显示。
- 装饰贴纸与品牌动效不再漂浮或摆动。

## 7. 自动化验证与证据
- 单元：`tests/unit/motion.test.ts` 断言 `prefersReducedMotion()`、`countUp` 终值、`runStagger` 在 reduced 下不调用 `animate`。
- 浏览器：`tests/browser/run-tests.mjs` 以 `reducedMotion: reduce` 上下文打开学习计划页，断言 `data-lilac-motion="reduced"`、`.lilac-decor-float` 的 `animationName === 'none'`、宿主元素 `transition-duration ≤ 1ms`，并校验预览面板动效开关 `aria-pressed="true"`。
- 人工检查：运行 `npm run test:visual` 生成标准与 reduced-motion 的本地截图，对比信息是否完整、布局是否出现遮挡。

## 8. 残余风险
- 第三方嵌入内容（视频播放器、地图等）不在本套件控制范围内，需在集成时单独提供降级。
- 浏览器对 `prefers-reduced-motion` 的实现差异以 Chromium 实测为准，Firefox/Safari 需在目标环境复验。
