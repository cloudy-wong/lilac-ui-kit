# 页面模板规格：project-dashboard（项目看板）

## ux-goal
- **页面目标**：让学习者在 5 秒内确认当前项目、今日重点与下一步，并在同一屏完成勾选任务、查看学习进度、处理通知与会议。
- **成功标准**：核心内容在首屏可见，主操作 1 次点击可达；无键盘陷阱；三主题信息层级一致；360px 视口无页面级横向溢出。
- **主要指标**：关键任务完成率 ≥ 90%；查找时间 ≤ 8s；误点 ≤ 1 次；SUS ≥ 80（待真实用户测试验证）。
- **默认主题**：Lavender；主题规则见 [theme-spec](../design-system/theme-spec.md)。

## user-tasks
- 核心任务：确认当前状态、完成主要操作、处理反馈与异常恢复。
- **演示入口**：`examples/project-dashboard/`；预览面板可切换主题、明暗、页面状态与动效偏好。
- **入口与出口**：全局导航、通知项、卡片操作进入；通过主操作进入下一流程，或经导航切换到其他页面；浮层关闭后焦点归还触发元素。

## layout
- **区域划分**：固定侧栏 236px；Topbar；欢迎/项目选择区；Bento 网格（项目总览 8 列 + 进度环 4 列；今日任务 5 列 + 周节奏/统计 4 列 + 会议 3 列）；非模态通知浮卡。
- **网格/断点**：12 列，间距 20px，容器最大 1440px；1280px 以上完整 Bento，768–1279px 两列重排，小于 768px 单列。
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
| `lilac-app-shell` `lilac-sidebar` `lilac-topbar` | 标准 / 折叠 | 页面骨架、导航与搜索 | 当前页 aria-current |
| `lilac-card` `lilac-stat-card` `lilac-progress-ring` `lilac-progress-card` | 默认 / 强调 | 总览、进度、统计 | 进度环含百分比文本 |
| `lilac-task-item` | pending / in-progress / done / overdue | 今日任务 | 勾选触发进度更新 |
| `lilac-week-strip` | selected / today | 本周节奏 | 方向键切换日期 |
| `lilac-meeting-card` `lilac-notification-item` | soon / unread | 会议与通知 | 通知可关闭与撤销 |
| `lilac-button` `lilac-icon-button` `lilac-select` `lilac-modal` `lilac-input` `lilac-textarea` `lilac-toast` | primary / secondary / ghost | 主操作、新建任务弹窗、反馈 | loading 防重复 |
| `lilac-empty-state` `lilac-skeleton` | error / empty / no-data | 状态面板 | 主次操作可聚焦 |

## ux-copy
- **标题/副标题**：“早上好，林夏”“这是你今天的节奏，先完成最重要的一件。”“当前项目：产品设计冲刺”。
- **空/错/成功文案**：“这里还很安静，先添加第一步。”/“数据没有加载出来，你的内容还在。”/“任务已添加，已加入今日计划。”
- **按钮/链接**：“新建任务”“继续学习”“查看全部”“加入日历”“标为已读”。
- **通知/确认**：“信息架构工作坊将在 15 分钟后开始。”“删除这条任务？删除后无法恢复。”

## motion
- **进入**：卡片以 40ms stagger 淡入上移 8px，总时长 ≤ 360ms；reduced-motion 下直接显示。
- **交互反馈**：任务勾选 check-draw 160ms + 进度更新 280ms；hover 抬升 140ms；press 缩放 90ms。
- **状态变化**：通知关闭 180ms 后收起；Toast 200ms 进入、140ms 退出，悬停/聚焦暂停计时。
- **页面/视图切换**：使用 `document.startViewTransition` 作为渐进增强；不支持时直接切换；reduced-motion 下不做视图过渡动画。
- **reduced-motion**：`prefers-reduced-motion: reduce` 或 `[data-lilac-motion="reduced"]` 下移除位移/缩放/弹跳/无限循环，保留颜色与透明度即时反馈。
- **清理**：计时器、动画、事件监听在组件卸载/连接断开时清理，Duration 结束后移除 `will-change`。

## responsive
- **桌面（≥1280）**：236px 侧栏 + 12 列 Bento，右下通知浮卡。
- **平板（768–1279）**：侧栏折叠为 76px 图标栏；卡片按 8 列重排，今日任务占整行。
- **移动（<768）**：侧栏入抽屉，卡片单列，主按钮全宽，周条横向滚动，通知浮卡变为内联通知。
- **触控目标**：所有按钮/复选/日期至少 44×44 CSS px；紧凑工具条在移动端增大点击区域。
- **文本缩放**：200% 文本缩放不截断关键操作，卡片自然增高。

## accessibility
- **landmark/标题层级**：侧栏 nav、Topbar header、主区 main；唯一 h1，卡片 h2，任务列表 h3。
- **焦点顺序**：跳到主要内容 → 侧栏 → 搜索 → 项目选择 → 新建任务 → 任务列表 → 周条 → 通知。
- **键盘操作**：项目选择器原生 select；任务按钮 Space/Enter；周条方向键；Modal 焦点陷阱/Esc/归还。
- **屏幕阅读器**：进度环 role=progressbar 与 aria-valuetext；Toast role=status；未读通知有“未读”文本。
- **对比度**：正文 ≥ 4.5:1，大文本 ≥ 3:1，非文本边界 ≥ 3:1；由 Token 脚本与 axe 扫描共同验证。
- **动效降级**：支持系统偏好与预览面板切换，焦点与状态不丢失。

## acceptance
- 切换项目后总览、任务与统计同步更新
- 新建任务校验必填、loading 防重复并插入列表
- 勾选任务更新进度环与统计文本，Toast 反馈
- 通知可标为已读、关闭与撤销
- 核心任务 2 次点击内可完成，且有明确成功反馈
- loading / empty / error / no-permission / long-content / many-items 六种状态均有表现与恢复路径
- Lavender / Playful / SaaS Blue 三主题均通过对比度与视觉检查
- 键盘可完成核心操作，焦点可见且浮层归还焦点
- reduced-motion 下无位移动画、无无限循环
- 360px / 768px / 1280px 视口无页面级横向溢出
