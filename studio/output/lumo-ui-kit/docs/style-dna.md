# 风格 DNA：从 R1–R4 到 Lumo 统一设计语言

> 本文只提炼视觉规则与交互语汇，不复制参考图像素、人物、插画、商标、课程文案、价格或整页布局。所有结论可追溯到 `reference/visual-dna.md`、`reference/theme-mapping.md` 与用户需求。

## 1. 四张参考图拆解

| 编号 | 画面主题 | 布局结构 | 色彩与表面 | 形状与阴影 | 核心组件 | 气质 |
|---|---|---|---|---|---|---|
| R1 | 项目看板 / 学习管理 Bento 面板 | 浅紫画布 + 左侧导航 + 顶部工具 + 不等宽 Bento 卡片；局部通知浮层压在主卡边缘 | 浅紫画布、纯白卡片、深墨标题、紫色主操作；粉/薄荷/橙只做标签与插画点缀 | 24–28px 大圆角；冷紫大扩散轻阴影；无硬边框 | 统计卡、任务行、周条、进度环、日历、头像堆叠、升级卡、通知浮层 | 友好、轻盈、信息丰富但不拥挤 |
| R2 | 课程学习首页 | 左侧窄图标栏 + 顶部搜索 + 宽幅横幅 + 中部进度卡/文章卡 + 右侧课程列表 | 浅紫底、白卡、紫色 CTA；薄荷与橙色进度辅助；文字深墨 | 大圆角卡片、胶囊标签、很轻的冷色阴影 | 横幅、进度卡、课程卡、列表行、搜索框、周日期条、图标按钮 | 柔和、鼓励式、内容驱动 |
| R3 | 学习计划时间线 | 黑色顶栏 + 白色应用框 + 中央纵向时间线 + 右侧事件流 + 底部悬浮工具条 | 白色应用内浅紫内容区；黑顶栏强对比；紫/粉/黄/青多色节点；深色文字 | 30px 左右大圆角；贴纸、虚线连接、轻微旋转与 3D 渐变块 | 时间线节点、计划卡、统计卡、事件流、底部工具条、奖励贴纸 | 活泼、游戏化、有路径感 |
| R4 | 课程活动与排期 | 左侧白色导航 + 顶部搜索/筛选 + 中央彩色课程卡 + 右侧进度环/升级卡 + 下方周计划时间网格 | 浅灰蓝底、白卡、蓝色主色；紫/黄/珊瑚/青作为课程与事件分类色 | 20–24px 圆角；极轻阴影；清晰分隔线；较高信息密度 | 课程卡、进度环、周网格、事件块、升级卡、筛选工具条 | 清爽、SaaS、数据与排期导向 |

### 1.1 逐图色彩与动效线索

- **R1**：画布 `#EEEAFB` 方向，表面纯白，文字深墨；主色紫；功能色粉、薄荷、橙。静态图推断：卡片 hover 轻抬升 120–160ms，标签切换有轻微滑动，通知浮层淡入上移。
- **R2**：画布浅紫，横幅使用多色渐变；薄荷进度与橙色小徽标。静态图推断：进度条平滑增长 240–320ms，课程卡 hover 轻抬升，列表项逐条淡入。
- **R3**：黑顶栏与白/浅紫工作区对比；高饱和节点色（粉、黄、青、紫）面积克制。静态图推断：时间线节点 stagger 进入、贴纸轻微摆动、底部工具条弹性出现；均可降级。
- **R4**：蓝白为主，功能色块用于课程封面与日程事件；表格/时间网格线细。静态图推断：视图切换线性快速、进度环 280–320ms、排序指示器 120ms。

## 2. 共同视觉 DNA（必须继承）

### 2.1 色彩
- **画布**：低对比、低噪声的浅紫/浅灰蓝，统一 `--uk-color-background`。
- **表面**：纯白高圆角卡片浮在画布上；浅色底条用于分组。
- **文字**：深墨/深蓝标题 + 灰紫/灰蓝次要文字；对比度按 WCAG 2.2 AA。
- **主色**：紫（Lavender / Playful）或蓝（SaaS Blue），只承担主按钮、选中态、进度与链接。
- **功能色**：粉、薄荷、橙、黄、青、珊瑚只做分类、状态和插画点缀，不承载小号正文。
- **边界**：靠底色差、轻阴影和留白分层，尽量少用硬边框；`border-strong` 仅用于 3:1 非文本边界。

### 2.2 形状与层级
- 大卡片圆角由主题决定：Lavender 26px、Playful 30px、SaaS Blue 20px；小控件 12–14px；胶囊全圆角。
- 阴影冷色、扩散大、透明度低；hover 只轻微抬升，不使用厚重黑投影。
- 卡片内部层级：标题 → 说明 → 元信息 → 操作；数据密集区用浅底条或 1px 语义分割线。
- 浮层可轻微旋转或越界，但不得遮挡主操作；触屏上不允许依赖 hover。

### 2.3 字体与排版
- 标题几何无衬线、字重 600–700、行高紧；正文 400–500、行高 1.5–1.6。
- 数字采用大字号 + 小号说明，强调“完成 / 总数 / 待办”。
- 标签与按钮使用 500–600 字重，胶囊形；中文界面优先系统中文无衬线，英文数字使用系统几何无衬线。

### 2.4 组件语汇
- 基础组件：按钮、图标按钮、输入、文本域、选择器、复选、单选、开关、徽标、头像、进度条、进度环、Tooltip、Dropdown、Tabs、分段控制器、面包屑、分页、骨架屏、Toast、Modal、Drawer。
- 复合组件：App Shell、Sidebar、Topbar、Card、Stat Card、Progress Card、Course Card、Task Item、Notification Item、Week Strip、Schedule Timeline、Event Card、Assignment Card、Meeting Card、Upgrade Card、Data Table、Filter Bar、Empty State。
- 页面模式：Bento 看板、图标栏 + 内容流、黑顶栏 + 时间线 + 浮动工具条、课程卡 + 周排期网格。

### 2.5 图标与插画
- 图标：24px 网格、1.8px 线宽、圆角端点、`currentColor` 跟随语义文字色。
- 插画：Lumo 原创抽象几何（圆、弧、星芒、对话气泡、书页、进度轨迹），不画具体人物或品牌角色。
- 装饰性插画统一 `aria-hidden="true"`，不承载唯一信息；空状态插画旁必须有标题、说明与可执行操作。

### 2.6 动效线索
- 交互反馈：hover 轻抬升、press 轻缩放、focus 环即时可见。
- 列表/时间线：允许 40–60ms stagger；一次只编排一组，不同时弹跳。
- 页面/主题切换：使用透明度与颜色过渡；View Transitions 作为渐进增强。
- 降级：`prefers-reduced-motion: reduce` 下移除位移、缩放、弹跳与无限循环，保留即时状态变化。

## 3. 四图差异与三主题映射

| 维度 | Lavender（R1 / R2） | Playful（R3） | SaaS Blue（R4） |
|---|---|---|---|
| 画布 | 浅紫、安静 | 浅紫 + 黑顶栏、强对比 | 浅灰蓝、清爽 |
| 主色 | 紫 | 紫 + 粉/黄/青功能色块 | 蓝 |
| 圆角/阴影 | 26px / 柔和扩散 | 30px / 中等、贴纸感 | 20px / 极轻、克制 |
| 信息密度 | 舒适 | 中等、留白更多 | 较高、紧凑 |
| 插画 | 细线抽象几何 | 贴纸、虚线路径、3D 渐变块 | 扁平图标 + 渐变课程封面 |
| 动效气质 | 轻柔短促、低弹性 | 允许轻量 spring 与 stagger | 线性、快速、克制 |
| 典型页面 | 项目看板、课程首页 | 学习计划时间线 | 课程活动与排期 |
| 默认主题 | 是 | 否 | 否 |

## 4. 可借鉴与不可照搬

**可借鉴（规则层）**
1. 浅色画布 + 白卡 + 大圆角 + 冷色轻阴影的层级方法。
2. Bento 不等宽卡片布局、头像堆叠、进度环、周日期条、时间线与时间网格等模式。
3. 高饱和功能色克制点缀、胶囊标签与胶囊按钮。
4. 黑色顶栏与贴纸/连接线带来的游戏化路径感，但必须降级且不遮挡主操作。

**不可照搬（边界层）**
1. 不复制参考图的像素、整页布局比例、原始插画、人物头像、商标、品牌名、课程名、价格与文案。
2. 不直接把参考图颜色写入组件；所有颜色必须经过语义 Token、三主题映射与对比度校验。
3. 不让装饰插画或贴纸参与主操作命中区域，不用颜色作为唯一状态线索。
4. 不使用需要联网的字体、图标或图片素材；图标与插画均为 Lumo 原创内联 SVG。

## 5. 参考模式 → 组件映射

| 图中模式 | 组件 ID | 层级 | 必备状态 | 说明 |
|---|---|---|---|---|
| 胶囊主按钮 / 次按钮 | `uk-button` | primitive | default/hover/focus-visible/active/disabled/loading/selected | 主操作唯一，loading 防重复提交 |
| 圆形图标按钮 / 工具条 | `uk-icon-button`、`uk-tooltip` | primitive | default/hover/focus-visible/active/disabled/selected | 必须提供可访问名称 |
| 搜索与表单 | `uk-input`、`uk-textarea`、`uk-select`、`uk-checkbox`、`uk-radio`、`uk-switch` | primitive | 见各组件规格 | 参与表单关联与校验 |
| 标签 / 课程分类 | `uk-badge` | primitive | 多 tone | 文本 + 颜色双重编码 |
| 头像堆叠 | `uk-avatar` | primitive | image/initials/fallback/group | 提供 `count` 溢出计数 |
| 学习进度 | `uk-progress`、`uk-progress-ring`、`uk-progress-card` | primitive/composite | determinate/indeterminate/complete/overdue | 用 transform / stroke-dashoffset 动画 |
| 卡片与统计 | `uk-card`、`uk-stat-card`、`uk-upgrade-card` | composite | default/interactive/selected/loading | 卡片是页面布局原子 |
| 课程卡与文章卡 | `uk-course-card`、`uk-assignment-card` | composite | default/enrolled/locked/completed | 渐变色仅用于封面/强调卡 |
| 任务与事件 | `uk-task-item`、`uk-notification-item`、`uk-event-card`、`uk-meeting-card` | composite | pending/done/overdue/live/soon | 状态有文本等价 |
| 周条与排期 | `uk-week-strip`、`uk-schedule-timeline` | composite | selected/today/now-line/empty/loading | 方向键切换，事件有文本替代 |
| 导航与顶栏 | `uk-app-shell`、`uk-sidebar`、`uk-topbar`、`uk-breadcrumb` | composite/primitive | collapsed/mobile-open/searching | landmark 与跳转主内容链接 |
| 浮层与反馈 | `uk-modal`、`uk-drawer`、`uk-dropdown`、`uk-toast`、`uk-empty-state` | primitive/composite | open/closing/error/permission | 焦点陷阱、归还与可撤销 |
| 表格与筛选 | `uk-data-table`、`uk-filter-bar` | composite | loading/empty/sorted/selected/active | 排序 `aria-sort`，筛选可清除 |

## 6. 动效与降级总则

- 所有时长、缓动、距离、缩放、stagger 引用 `tokens/motion-tokens.json`，组件中不写裸时长。
- 只动画 `transform`、`opacity`、颜色、阴影、`stroke-dashoffset`；禁止动画 width、height、top、left、margin、padding。
- 无限循环仅用于加载/直播状态，必须可暂停、隐藏时暂停，并在 reduced-motion 下静止。
- 主题切换只更新根元素语义 CSS 变量，不重建组件树，不丢失焦点与表单状态。
- 图片与原创插画均声明宽高或 `viewBox`，避免布局偏移。
