# 无障碍要求（WCAG 2.2 AA）

## 1. 标准与目标
- 目标标准：WCAG 2.2 AA；正文文本对比度 ≥ 4.5:1，大文本（≥ 24px 或 ≥ 18.66px 粗体）≥ 3:1，非文本边界（输入框、焦点、图形对象）≥ 3:1。
- 所有核心任务（继续课程、勾选任务、切换日期、处理通知、打开/关闭浮层、切换主题）必须可仅用键盘完成。
- 支持 `prefers-reduced-motion: reduce` 与 `data-uk-motion="reduced"` 双重降级入口；支持 200% 文本缩放与 360px 视口。

## 2. 语义与结构
- 页面使用 `header` / `nav` / `main` / `aside` / `section` / `footer` landmark；每页一个 `h1`，标题层级不跳级。
- `uk-app-shell` 提供“跳到主要内容”链接，激活后聚焦 `main`。
- 图标按钮必须有 `aria-label` 或可见文本；装饰性 SVG 与插画 `aria-hidden="true"`；图片头像有 `alt` 或 `aria-label`。
- 表单控件使用显式 `label` 关联；帮助文本与错误文本通过 `aria-describedby` 关联；无效状态 `aria-invalid="true"`。

## 3. 键盘模型
| 组件族 | 键盘要求 |
|---|---|
| Button / Icon Button | Tab 聚焦，Enter/Space 激活；disabled 不可聚焦；loading 阻止重复激活 |
| Dropdown | Enter/Space/↓ 打开；↑↓ 移动；Home/End 首尾；Esc 关闭并归还焦点 |
| Tabs / Segmented Control | ←→ 移动并激活；Home/End 首尾；Tab 进入面板 |
| Week Strip | ←→ 切换日期；Home/End 首尾；Enter/Space 选中 |
| Modal / Drawer | 打开时聚焦首个可交互元素；Tab 循环陷阱；Esc 关闭；关闭后焦点归还触发元素 |
| Schedule Timeline | 活动块为按钮；Tab 遍历；Enter/Space 选择；提供完整时间文本 |
| Data Table | 排序按钮可聚焦；行选择 checkbox 可空格切换；表头 `aria-sort` |
| Toast | 不抢焦点；关闭按钮可 Tab 到达；悬停/聚焦暂停自动消失 |

## 4. 焦点管理
- 所有交互元素 `:focus-visible` 显示 3px 高对比焦点环（`--uk-focus-ring`），不因主题切换丢失。
- 主题切换只改根元素 CSS 变量，不重建 DOM；当前焦点、输入值、选择状态保持。
- Modal/Drawer 打开时记录 `document.activeElement`，关闭后恢复；若触发元素已移除，焦点回到主内容区。
- 浮层关闭后不得让焦点落到 `body`；路由/示例跳转后焦点到页面 `h1`（可选增强）。

## 5. 动态内容与状态
- `uk-progress` / `uk-progress-ring`：`role="progressbar"`、`aria-valuenow`、`aria-valuemin`、`aria-valuemax`、`aria-valuetext`。
- `uk-toast`：信息/成功用 `role="status"`，警告/错误用 `role="alert"`；保留可读文本。
- `uk-skeleton`：容器 `aria-busy="true"`，装饰条 `aria-hidden="true"`，并提供 `aria-label`。
- `uk-badge` / `uk-task-item` 等状态：文本 + 颜色双重表达，不依赖红绿差异。
- 自动消失 Toast 在 hover/focus 时暂停；reduced-motion 下不自动移动但保留可关闭。

## 6. 动效与感知
- `prefers-reduced-motion: reduce` 或 `[data-uk-motion="reduced"]`：所有动画/过渡时长降为 0.01ms 或 `animation: none`；禁用 shimmer、脉冲、漂浮、旋转与位移动画；保留颜色/透明度即时变化。
- 不闪烁（每秒不超过 3 次）；无限循环仅用于加载/直播指示，并提供静态替代。
- 动效不阻塞输入与焦点；不因动画延迟可操作时间。

## 7. 响应式与触控
- 360px、768px、1280px 三个断点：无横向页面溢出；卡片单列或双列重排；侧栏折叠为抽屉/底部导航；时间网格允许容器内横向滚动。
- 触控目标至少 44×44 CSS px；小型图标按钮在移动端通过布局间距或尺寸提升到 44px。
- 文本不截断到不可理解；长标题换行或最多 2 行 + 可访问完整文本。

## 8. 对比度与主题
- 三主题的语义组合由 `scripts/check_local.py` 与 `tests/unit/tokens.test.ts` 自动校验：text/background、text/surface、text-muted/surface、on-primary/primary、text/surface-alt、text-muted/background、primary/background ≥ 4.5，border-strong/surface ≥ 3.0。
- 渐变只用于封面、强调卡与装饰；渐变上的文字使用深色或带足够对比的纯色叠层，不在渐变上放小号正文。
- 禁用态使用语义 `opacity` 与 `aria-disabled`，不用低对比度颜色作为唯一禁用提示。

## 9. 验证清单
- [x] 自动化对比度脚本（Token 语义层）
- [x] axe-core 浏览器扫描（四页面 × 三主题 × 桌面/移动）
- [x] 键盘路径脚本（Dropdown、Tabs、Modal、Drawer、Week Strip）
- [x] reduced-motion 样式与运行时检测
- [x] 屏幕阅读器语义抽查（landmark、label、aria-*、live region）
- [ ] 真实屏幕阅读器（NVDA/VoiceOver）人工走查（待执行，原因：当前自动化环境无读屏软件）
- [ ] 真实用户可用性测试（见可用性测试计划）
