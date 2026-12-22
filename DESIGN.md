# 设计规范 · Lilac UI Kit

版本 1.0.0 · 对应预览页 `preview/foundations.html` · 所有取值以 `tokens/tokens.json` 为准

## 1. 设计定位

Lilac UI 是一套面向 **仪表盘 / 学习平台 / 工作台类产品** 的轻量设计系统。四张参考图被抽象成同一套组件语言，再由主题令牌还原各自的色彩气质：

| 参考图 | 气质 | 对应主题 | 代表组件 |
|---|---|---|---|
| 图 1 项目管理仪表盘 | 紫调、柔和投影、胶囊 Tabs | `lilac` | 通知卡、任务分配卡、周历条、待办列表、进度环、升级卡 |
| 图 2 学习平台首页 | 粉紫、三色进度卡、圆角画框 | `lilac` | 图标侧轨、Banner、进度卡、文章卡、选课日历、课程卡 |
| 图 3 学习计划 | 黑框米白 + 糖果色、时间线 | `cream` | 深色外框、时间线计划卡、糖果色事件卡、底部 Palette |
| 图 4 课程活动 | 电光蓝、三段式工作台、时间块 | `azure` | 三段式布局、渐变课程卡、环形进度、周计划网格 |

五条设计原则：

1. **卡片承载内容**：画布只做底色与氛围，信息放在大圆角卡片里，用投影分层而不是用重边框。
2. **圆润而克制**：按钮、标签、搜索框用胶囊；卡片 20–28px 圆角；不使用尖角与重描边。
3. **主色克制、辅色点缀**：每屏一个主操作；薄荷 / 橙 / 粉 / 黄 / 蓝只做状态、图标底、进度与装饰，一屏不超过 3 种辅色。
4. **粗标题 + 灰说明**：标题粗黑紧字距，说明用小号灰字；信息层级靠字重、字色与留白。
5. **可切换即正确**：颜色只引用语义令牌，主题与深浅模式切换后无需改任何组件代码。

## 2. 色彩

- **原始色板（Primitives）**：`ink`（中性墨蓝 12 阶）、`violet`、`blue`、`mint`、`orange`、`pink`、`yellow`、`red`（各 8 阶）。只用于定义语义令牌、固定糖果色场景（如课程卡、周日程色块、调色盘）。
- **语义令牌（Semantic）**：组件唯一允许使用的颜色来源。完整清单见 `TOKENS.md`。
  - 表面：`bg`、`bg-subtle`、`surface`、`surface-2`、`surface-3`、`surface-inverse`
  - 文字：`text`、`text-muted`、`text-subtle`、`text-inverse`、`text-on-primary`
  - 边框：`border`、`border-subtle`、`border-strong`（装饰）、`border-control`（表单控件边界，≥ 3:1）
  - 主色：`primary`、`primary-hover`、`primary-active`、`primary-soft`、`primary-contrast`
  - 强调与状态：`accent`、`accent-soft`、`blue`、`mint`、`orange`、`pink`、`yellow`、`red`、`violet` 及对应 `-soft`
  - 其他：`focus`、`overlay`
- **主题 × 模式**：`lilac` / `azure` / `cream` 各含 light 与 dark 两套语义取值，共 6 组；深色不是简单反色，而是单独调过的深底与提亮主色（见 `TOKENS.md`）。

使用约定：

- 页面背景 `--uik-bg`；卡片 / 弹层 `--uik-surface`；卡片内嵌次级区域 `--uik-surface-2` 或 `--uik-surface-3`。
- 正文 `--uik-text`；说明 `--uik-text-muted`；元信息 `--uik-text-subtle`。
- 主按钮 / 选中态 `--uik-primary` + `--uik-text-on-primary`；柔和强调用 `--uik-primary-soft` + `--uik-primary`。
- 需要"半透明同色"时用 `color-mix(in srgb, var(--uik-...) N%, transparent)`，不要引入新色值。

## 3. 字体与层级

- 字体栈：`--uik-font-sans`（Inter / SF Pro Display / Segoe UI / PingFang SC / Microsoft YaHei / system-ui）；代码：`--uik-font-mono`。不加载远程字体。
- 字阶（rem / 约 px）：`2xs .6875`(11) · `xs .75`(12) · `sm .8125`(13) · `base .9375`(15) · `lg 1.0625`(17) · `xl 1.25`(20) · `2xl 1.5`(24) · `3xl 1.875`(30) · `4xl 2.25`(36) · `5xl 3`(48) · `6xl 3.5`(56)
- 字重：400 / 500 / 600 / 700 / 800；标题用 700–800，卡片标题 700，标签 600，正文 400。
- 行高：标题 `1.12`–`1.3`；正文 `1.5`；长说明 `1.65`。
- 字距：大标题 `-0.02em`（`--uik-tracking-tight`）；全大写 eyebrow 标签 `0.06em`。

| 角色 | 类 / 令牌 | 用法 |
|---|---|---|
| Display | `.uik-display` | 落地页 / 门户 hero 大标题 |
| Title XL / LG | `.uik-title-xl` / `.uik-title-lg` | 页面主标题 |
| Title | `.uik-title` | 区块标题、卡片大标题 |
| Subtitle | `.uik-subtitle` | 卡片标题、小标题 |
| Body | 默认正文 `--uik-text-base` | 段落、列表正文 |
| Small / Caption | `.uik-small` / `.uik-caption` | 辅助说明、时间戳、元信息 |
| Eyebrow | `.uik-eyebrow` | 分区小标签（大写 + 加宽字距） |

## 4. 间距、圆角、阴影

- 间距：4px 基准（`--uik-space-1` = 4px … `--uik-space-12` = 96px）。卡片内边距 18–24px，卡片间距 14–20px，区块间距 24–36px。
- 圆角：`xs 8` · `sm 12` · `md 16` · `lg 20` · `xl 24` · `2xl 28` · `3xl 36` · `pill 999`。卡片默认 `xl`，hero / 大容器 `2xl`–`3xl`，按钮 / 标签 / 搜索框 `pill`，输入框 `sm`。
- 阴影：`sm`（浮起小元素）、`md`（菜单 / 提示）、`lg`（下拉 / Modal 边缘）、`xl`（画框 / 浮层）、`card`（卡片默认）。深色模式有独立的更深阴影。
- 高度层级：页面（无阴影）→ 卡片（`shadow-card`）→ 浮层（`shadow-lg` / `xl`）。同屏不叠加三层以上阴影。

## 5. 动效

- 时长：`--uik-dur-fast` 120ms（悬停、聚焦）、`--uik-dur` 200ms（展开、弹层）、`--uik-dur-slow` 320ms（进度、较大位移）。
- 缓动：`--uik-ease` 标准缓出；`--uik-ease-spring` 用于 Modal / Toast / 勾选等入场回弹。
- 只动 `transform` / `opacity` / 颜色 / 宽度（进度条）；禁止无限循环动画（骨架屏除外）。
- 所有过渡在 `prefers-reduced-motion: reduce` 下被压缩为 0.01ms（`base.css` 已处理）。

## 6. 图标与插画

- 图标：`js/icons.js` 内联 SVG sprite，47 个原创线性图标，24×24 视窗、1.8 描边、圆角端点，颜色继承 `currentColor`。
- 用法：`<svg class="uik-icon" aria-hidden="true"><use href="#i-home"></use></svg>`，尺寸修饰 `uik-icon--sm` / `--lg`。
- 插画：全部为原创几何形状（圆、圆角矩形、弧线、点），使用 `.uik-art-fill` / `.uik-art-soft` / `.uik-art-strong` / `.uik-art-surface` / `.uik-art-line` 类，颜色跟随 `currentColor` 并按主题联动。**不复制参考图中受版权保护的插画、Logo 或图片。**

## 7. 布局

- 容器：`.uik-container` 1200px（`--wide` 1360 / `--narrow` 880）。
- 断点：`480 / 768 / 1024 / 1280`；栅格工具 `.uik-grid`（2 / 3 / 4 列）在 1024 与 768 自动降列。
- 应用外壳：`.uik-app` = 侧栏 `248px` + 主区（`--rail` 为 88px 图标轨）；`<= 960px` 侧栏折叠为顶部横向导航，主区内边距缩小。
- 页面密度：桌面端主区间距 32px，卡片内边距 18–24px；移动端降到 16px。
- 典型布局公式：侧栏 / 图标轨 + 顶栏（标题 + 搜索 + 头像）+ 卡片栅格 / 两栏（主内容 + 右栏）。

## 8. 组件设计约定

- **按钮**：默认胶囊 40px 高；一屏只保留一个 `primary` 主按钮；次要操作依次降级为 `--soft` / `--secondary` / `--ghost`；危险操作 `--danger`。
- **卡片**：`surface` + `radius-xl` + `shadow-card`；标题 15–17px 粗体，副标题 12px 灰字；卡片内操作区优先使用图标按钮。
- **标签**：状态 / 分类用 `.uik-chip`（常规）或 `.uik-badge`（小号大写）；文字必须同时可读（不能只靠颜色区分状态）。
- **进度**：条形 `.uik-progress` 通过 `--uik-progress-value` 设百分比；环形 `.uik-ring` 通过 `--uik-ring-value`（0–100）设置；必须带 `role="progressbar"` 或 `role="img"` + `aria-label`。
- **表单**：标签始终可见（`label for`），帮助与错误文字放在控件下方；错误态同时给 `aria-invalid="true"` 与文字说明。
- **反馈**：内联提示用 Alert；操作结果用 Toast（自动消失，可悬停暂停）；破坏性操作或需要聚焦的任务用 Modal。
- **导航**：一级导航用侧栏 `.uik-nav`；同一视图内切换用胶囊 Tabs；仅筛选 / 模式切换用 Segmented。

## 9. 可访问性

- 目标 WCAG 2.1 AA：正文对比度 ≥ 4.5:1，大字 ≥ 3:1（用 `preview/theme-lab.html` 的对比度检查器验证）。
- 全键盘可达：按钮 / 链接 / 表单原生元素；`:focus-visible` 2px 主色轮廓 + 2px 偏移；Modal 内 Tab 循环并在关闭后归还焦点；Esc 关闭 Modal / 菜单。
- 交互组件补齐 ARIA：`aria-expanded`、`aria-selected`、`aria-pressed`、`aria-modal`、`aria-label`、`aria-live`（Toast 区域）。
- 状态不只用颜色表达；装饰性 SVG 加 `aria-hidden="true"`，有语义的图表 / 插画用 `role="img"` + `aria-label`。
- 触控目标：主操作 40px，最小 32px；图标按钮必须有 `aria-label` 或可见文字。
- 尊重 `prefers-reduced-motion`；不禁用浏览器缩放（`base.css` 不做 `user-scalable=no`）。

## 10. 文案语气

- 中文说明 + 英文界面文案混排（模板保留参考图的英文内容，文档用中文）。
- 标题简洁动词 / 名词短语；按钮用动词（Buy course / Accept invite / Enroll）；错误信息说明原因与下一步。

## 11. Do & Don't

| Do | Don't |
|---|---|
| 颜色只引用 `--uik-*` 语义令牌 | 在组件里写死 `#hex` / `rgb()` |
| 页面最多一个主按钮 | 同屏堆叠多个高饱和主按钮 |
| 卡片 20–28px 圆角、轻投影 | 0 圆角、重描边、多重阴影 |
| 辅色做点缀（≤ 3 种 / 屏） | 大面积铺糖果色导致主次不分 |
| 状态配文字 / 图标 | 只用红绿颜色表达状态 |
| 原创几何插画 | 直接截取参考图的插画或 Logo |

## 12. 维护约定

- 新增颜色 / 圆角 / 阴影先改 `tokens/tokens.json` 并运行 `tools/build_tokens.py`，再在组件中使用。
- 新增组件：`.uik-` 前缀、令牌驱动、补 `COMPONENTS.md` 与预览示例、更新 `CHANGELOG.md`，最后运行 `python tools/check.py`。
- 命名：块 `.uik-block`、元素 `__element`、修饰 `--modifier`；行为通过 `data-uik-*` 属性；JS 只暴露 `window.UIK`。
