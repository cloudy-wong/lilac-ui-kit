# 页面模板规格：course-activity（课程活动与排期）

## ux-goal
- **页面目标**：让课程运营/项目负责人一屏掌握课程完成率、本周活动排期与即将开始的课程，并能切换日/周视图与筛选课程。
- **成功标准**：核心内容在首屏可见，主操作 1 次点击可达；无键盘陷阱；三主题信息层级一致；360px 视口无页面级横向溢出。
- **主要指标**：关键任务完成率 ≥ 90%；查找时间 ≤ 8s；误点 ≤ 1 次；SUS ≥ 80（待真实用户测试验证）。
- **默认主题**：SaaS Blue；主题规则见 [theme-spec](../design-system/theme-spec.md)。

## user-tasks
- 核心任务：确认当前状态、完成主要操作、处理反馈与异常恢复。
- **演示入口**：`examples/course-activity/`；预览面板可切换主题、明暗、页面状态与动效偏好。
- **入口与出口**：全局导航、通知项、卡片操作进入；通过主操作进入下一流程，或经导航切换到其他页面；浮层关闭后焦点归还触发元素。

## layout
- **区域划分**：220px 侧栏；Topbar；标题与筛选栏；顶部课程卡 ×3 + 学习进度/升级卡；下方 8 列时间网格 + 4 列即将开始；底部表格视图。
- **网格/断点**：12 列，间距 20px，容器最大 1440px；课程卡一行 4 列，时间网格高度 460px 内部滚动。
- **滚动行为**：桌面端主内容区自然滚动，侧栏固定；移动端单列滚动，时间网格/课程列表允许容器内横向滚动，不产生页面级横向滚动。
- **视觉层级**：一个 `h1`，卡片标题 `h2/h3`；主按钮每屏一个；主要信息使用深墨文本，次要信息使用 `text-muted`。

## states
| 状态 | 触发 | 表现 | 可用操作 | 文案 | 动效 |
|---|---|---|---|---|---|
| default | 数据正常 | 完整页面内容，主操作高亮 | 全部操作可用 | 见 ux-copy | 进入 stagger ≤60ms/项 |
| loading | 首次加载/重试中 | 保留导航与标题，内容区显示同形骨架 | 可切换导航或离开 | “正在整理你的学习内容…” | shimmer 1400ms；reduced-motion 静态 |
| empty | 无项目/课程/活动/通知 | 原创插画 + 标题 + 说明 + 主/次操作 | 新建、浏览、清空筛选 | “这里还很安静，先添加第一步。” | 插画淡入 200ms |
| error | 加载失败/保存失败 | 错误插画说明内容仍在，保留重试 | 重新加载、返回工作台 | “数据没有加载出来，你的内容还在。” | 淡入，无抖动 |
| no-permission | 角色无访问权 | 只读提示，不展示业务数据 | 返回工作台、切换项目 | “暂时无法查看，你没有访问权限。” | 淡入 |
| long-content | 标题/描述超长 | 标题最多 2 行，描述换行不断词，`overflow-wrap:anywhere` | 展开/查看完整文本 | 原文保留，不截断到歧义 | 无布局抖动 |
| many-items | 列表/事件超过阈值 | 默认展示 5–6 条，其余“查看全部”/滚动/分页 | 展开、分页、滚动 | “还有 N 项，查看全部” | 新增项淡入 160ms |

- 所有状态均可通过预览面板或 `?state=` 参数切换，状态面板与默认视图互斥显示。

## components
| 组件 ID | 变体 | 使用位置 | 备注 |
|---|---|---|---|
| `lilac-app-shell` `lilac-sidebar` `lilac-topbar` `lilac-input` | 标准 / 搜索 | 骨架与搜索 | 搜索过滤活动 |
| `lilac-course-card` | default / enrolled / completed | 顶部课程卡与活动列表 | 渐变封面，进度文本 |
| `lilac-progress-ring` `lilac-upgrade-card` | default / featured | 右侧进度与升级 | 插画 aria-hidden |
| `lilac-segmented-control` `lilac-week-strip` `lilac-filter-bar` | 周/日、筛选 | 排期工具条 | 分段 thumb-slide |
| `lilac-schedule-timeline` `lilac-event-card` | week / day, live/done | 时间网格与即将开始 | 事件块为按钮 |
| `lilac-tabs` `lilac-data-table` `lilac-pagination` | 列表/表格视图 | 底部活动清单 | 排序 aria-sort |
| `lilac-modal` `lilac-input` `lilac-select` `lilac-button` `lilac-badge` `lilac-toast` `lilac-empty-state` `lilac-skeleton` | 新建/状态 | 新建活动弹窗、状态面板 | 防重复提交 |

## ux-copy
- **标题/副标题**：“课程活动”“把课程、活动与排期放在同一张清晰的节奏表里。”
- **空/错/成功文案**：“本周还没有活动，先安排第一场吧。”/“数据没有加载出来，你的内容还在。”/“活动已创建，已排入本周计划。”
- **按钮/链接**：“新建活动”“加入日程”“查看详情”“已切换到日视图”。
- **通知**：“已切换到日视图。”“筛选条件已清除。”

## motion
- **进入**：课程卡 220ms 淡入，事件块 180ms 淡入并按 30ms stagger；reduced-motion 直接显示。
- **交互反馈**：日/周分段 thumb-slide 180ms；事件块选中环 160ms；课程卡 hover 抬升 140ms。
- **状态变化**：筛选结果淡入 140ms；时间网格 `now-line` 静态显示，live-dot 1200ms 可暂停；新建活动后块淡入。
- **页面/视图切换**：使用 `document.startViewTransition` 作为渐进增强；不支持时直接切换；reduced-motion 下不做视图过渡动画。
- **reduced-motion**：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移/缩放/弹跳/无限循环，保留颜色与透明度即时反馈。
- **清理**：计时器、动画、事件监听在组件卸载/连接断开时清理，Duration 结束后移除 `will-change`。

## responsive
- **桌面（≥1280）**：四卡一行 + 8/4 列下方布局。
- **平板（768–1279）**：课程卡 2×2；时间网格与右侧信息上下排列。
- **移动（<768）**：侧栏入抽屉；课程卡横向滚动吸附；时间网格容器内横向滚动，首列时间 sticky；工具条换行。
- **触控目标**：所有按钮/复选/日期至少 44×44 CSS px；紧凑工具条在移动端增大点击区域。
- **文本缩放**：200% 文本缩放不截断关键操作，卡片自然增高。

## accessibility
- **landmark/标题层级**：侧栏 nav、Topbar header、main；h1“课程活动”，课程卡 h2/h3，时间线标题 h2。
- **焦点顺序**：跳到内容 → 侧栏 → 搜索 → 筛选/分段 → 课程卡 → 时间网格事件 → 表格/分页。
- **键盘操作**：分段控制器方向键；周条方向键；事件块 Tab/Enter/Space；表格排序按钮与行选择均可用键盘。
- **屏幕阅读器**：时间网格事件按钮 aria-label 含完整日期、时间、标题；课程分类不只靠颜色；进度环 role=progressbar。
- **对比度**：正文 ≥ 4.5:1，大文本 ≥ 3:1，非文本边界 ≥ 3:1；由 Token 脚本与 axe 扫描共同验证。
- **动效降级**：支持系统偏好与预览面板切换，焦点与状态不丢失。

## acceptance
- 课程卡切换同步右侧进度环与详情
- 日/周切换与日期导航更新网格
- 筛选无结果显示 Empty State 并可清除
- 新建活动校验、保存并插入网格，Toast 确认
- 核心任务 2 次点击内可完成，且有明确成功反馈
- loading / empty / error / no-permission / long-content / many-items 六种状态均有表现与恢复路径
- Lavender / Playful / SaaS Blue 三主题均通过对比度与视觉检查
- 键盘可完成核心操作，焦点可见且浮层归还焦点
- reduced-motion 下无位移动画、无无限循环
- 360px / 768px / 1280px 视口无页面级横向溢出
