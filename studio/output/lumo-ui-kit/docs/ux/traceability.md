# UX 追踪矩阵

| 用户任务 / JTBD | 流程 | 页面模板 | 关键组件 | 动效 | 验收证据 |
|---|---|---|---|---|---|
| J1 首次进入并选中项目 | F1 | project-dashboard | uk-app-shell、uk-sidebar、uk-topbar、uk-select、uk-card | 侧栏选中指示 160ms、卡片进入 180ms | `evidence/checks/domain-checks.json`、`evidence/screenshots/lavender-project-dashboard-desktop.png`、`tests/browser/run-tests.mjs` |
| J2 拆解并完成任务 | F2、F3 | project-dashboard、learning-plan | uk-modal、uk-input、uk-task-item、uk-progress、uk-toast | check-draw 160ms、row-fade 180ms、toast enter 200ms | 浏览器交互测试（任务勾选/弹窗）、`docs/qa/accessibility-report.md` |
| J3 继续最近课程 | F3 | learning-home | uk-progress-ring、uk-progress-card、uk-course-card、uk-button | ring 320ms、hover-lift 140ms | `evidence/screenshots/` 三主题 × learning-home、浏览器测试 |
| J4 规划一周学习 | F4 | learning-plan | uk-week-strip、uk-schedule-timeline、uk-drawer、uk-tabs | stagger 50ms、drawer slide 220ms、reduced-motion 降级 | 时间线示例截图、键盘与 reduced-motion 测试 |
| J5 查看活动排期 | F4 | course-activity | uk-schedule-timeline、uk-event-card、uk-segmented-control、uk-filter-bar | block-enter 180ms、thumb-slide 180ms | `evidence/screenshots/saas-blue-course-activity-desktop.png`、axe 报告 |
| J6 发现进度落后 | F3、F5 | project-dashboard、course-activity | uk-progress-card、uk-badge、uk-task-item、uk-stat-card | 进度变化 280ms、trend-fade 160ms | 进度/逾期状态测试与截图 |
| J7 处理通知 | F5 | project-dashboard、learning-plan | uk-notification-item、uk-toast、uk-icon-button | unread-dot-fade 160ms、dismiss-collapse 180ms | 浏览器交互测试（未读/关闭/撤销） |
| 异常恢复 | F6 | 全部页面 | uk-empty-state、uk-skeleton、uk-toast | 骨架 shimmer、空状态淡入 200ms | 四页面 × loading/empty/error/no-permission 状态截图 |
| 主题与动效偏好 | F7 | 全部示例 | 全部主题化组件 | 200ms 颜色过渡，reduced-motion 瞬时 | `tokens/themes/*.json`、`tests/browser/theme`、`docs/qa/visual-qa.md` |
| 无障碍与键盘 | 全部 | 全部页面 | 全部交互组件 | focus-visible 即时、浮层焦点陷阱 | `docs/qa/accessibility-report.md`、axe 扫描 JSON |

## 覆盖说明
- 页面模板覆盖：`project-dashboard`、`learning-home`、`learning-plan`、`course-activity` 四类全部有流程、线框、规格、示例与截图。
- 状态覆盖：loading、empty、error、no-permission、long-content、many-items 在每个示例页均可通过预览面板或 URL 参数切换。
- 组件覆盖：22 个 primitive 与 18 个 composite 全部有规格、实现、示例（文档站组件陈列）与自动化测试。
- 未覆盖项：真实后端、真实用户测试、真实读屏软件人工走查；已在 `docs/handoff.md` 列为残余风险。
