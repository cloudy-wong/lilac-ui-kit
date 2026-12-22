# 组件清单 · Lilac UI Kit

> 本期 40 个组件全部为 `implemented`：每个组件均有规格与真实实现，并至少被文档站实时示例、四个示例页面或单元测试之一覆盖（40/40）；“示例与覆盖”列由脚本扫描真实引用生成。

## 汇总

| 指标 | 数量 |
|---|---|
| 基础组件 primitives | 22 |
| 复合组件 composites | 18 |
| 合计 | 40 |
| 文档站实时示例覆盖 | 23 |
| 示例页覆盖 | 33 |
| 单元测试覆盖 | 14 |
| 至少一处示例或测试覆盖 | 40 |

## 组件目录

| 组件 ID | 名称 | 层级 | 状态 | 规格 | 实现 | 示例与覆盖 |
|---|---|---|---|---|---|---|
| `lilac-button` | Button | primitive | implemented（default, hover, focus-visible, active, disabled, loading, selected） | `docs/components/lilac-button.md` | `src/components/lilac-button.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `lilac-icon-button` | Icon Button | primitive | implemented（default, hover, focus-visible, active, disabled, selected） | `docs/components/lilac-icon-button.md` | `src/components/lilac-icon-button.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-input` | Input | primitive | implemented（default, hover, focus-visible, active, disabled, filled, invalid, readonly） | `docs/components/lilac-input.md` | `src/components/lilac-input.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `lilac-textarea` | Textarea | primitive | implemented（default, hover, focus-visible, active, disabled, filled, invalid, readonly） | `docs/components/lilac-textarea.md` | `src/components/lilac-textarea.ts` | learning-plan / project-dashboard 示例 |
| `lilac-select` | Select | primitive | implemented（default, hover, focus-visible, active, disabled, open, invalid） | `docs/components/lilac-select.md` | `src/components/lilac-select.ts` | 文档站实时示例、course-activity / learning-plan / project-dashboard 示例 |
| `lilac-checkbox` | Checkbox | primitive | implemented（default, hover, focus-visible, active, disabled, checked, indeterminate, invalid） | `docs/components/lilac-checkbox.md` | `src/components/lilac-checkbox.ts` | 文档站实时示例 |
| `lilac-radio` | Radio | primitive | implemented（default, hover, focus-visible, active, disabled, checked, invalid） | `docs/components/lilac-radio.md` | `src/components/lilac-radio.ts` | 文档站实时示例 |
| `lilac-switch` | Switch | primitive | implemented（default, hover, focus-visible, active, disabled, checked） | `docs/components/lilac-switch.md` | `src/components/lilac-switch.ts` | 文档站实时示例、单元测试 |
| `lilac-badge` | Badge | primitive | implemented（default, info, success, warning, danger, neutral） | `docs/components/lilac-badge.md` | `src/components/lilac-badge.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-avatar` | Avatar | primitive | implemented（image, initials, fallback, group） | `docs/components/lilac-avatar.md` | `src/components/lilac-avatar.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-progress` | Progress | primitive | implemented（determinate, indeterminate, success, warning） | `docs/components/lilac-progress.md` | `src/components/lilac-progress.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `lilac-progress-ring` | Progress Ring | primitive | implemented（determinate, indeterminate, complete） | `docs/components/lilac-progress-ring.md` | `src/components/lilac-progress-ring.ts` | 文档站实时示例、course-activity / learning-home / project-dashboard 示例 |
| `lilac-tooltip` | Tooltip | primitive | implemented（hidden, visible） | `docs/components/lilac-tooltip.md` | `src/components/lilac-tooltip.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `lilac-dropdown` | Dropdown | primitive | implemented（closed, open, focus-within） | `docs/components/lilac-dropdown.md` | `src/components/lilac-dropdown.ts` | 文档站实时示例、单元测试 |
| `lilac-tabs` | Tabs | primitive | implemented（default, hover, selected, disabled） | `docs/components/lilac-tabs.md` | `src/components/lilac-tabs.ts` | 文档站实时示例、course-activity 示例、单元测试 |
| `lilac-segmented-control` | Segmented Control | primitive | implemented（default, selected, disabled） | `docs/components/lilac-segmented-control.md` | `src/components/lilac-segmented-control.ts` | course-activity / learning-plan 示例、单元测试 |
| `lilac-breadcrumb` | Breadcrumb | primitive | implemented（default, current） | `docs/components/lilac-breadcrumb.md` | `src/components/lilac-breadcrumb.ts` | 文档站实时示例、单元测试 |
| `lilac-pagination` | Pagination | primitive | implemented（default, current, disabled） | `docs/components/lilac-pagination.md` | `src/components/lilac-pagination.ts` | 文档站实时示例、course-activity 示例 |
| `lilac-skeleton` | Skeleton | primitive | implemented（static, shimmer） | `docs/components/lilac-skeleton.md` | `src/components/lilac-skeleton.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-toast` | Toast | primitive | implemented（info, success, warning, danger, dismissed） | `docs/components/lilac-toast.md` | `src/components/lilac-toast.ts` | 文档站实时示例 |
| `lilac-modal` | Modal | primitive | implemented（closed, open, closing） | `docs/components/lilac-modal.md` | `src/components/lilac-modal.ts` | course-activity / project-dashboard 示例 |
| `lilac-drawer` | Drawer | primitive | implemented（closed, open, closing） | `docs/components/lilac-drawer.md` | `src/components/lilac-drawer.ts` | learning-plan 示例 |
| `lilac-app-shell` | App Shell | composite | implemented（default, collapsed-sidebar, mobile） | `docs/components/lilac-app-shell.md` | `src/components/lilac-app-shell.ts` | course-activity / learning-home / project-dashboard 示例 |
| `lilac-sidebar` | Sidebar | composite | implemented（expanded, collapsed, mobile-open） | `docs/components/lilac-sidebar.md` | `src/components/lilac-sidebar.ts` | course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-topbar` | Topbar | composite | implemented（default, searching, menu-open） | `docs/components/lilac-topbar.md` | `src/components/lilac-topbar.ts` | course-activity / learning-home / project-dashboard 示例 |
| `lilac-card` | Card | composite | implemented（default, interactive, selected, loading） | `docs/components/lilac-card.md` | `src/components/lilac-card.ts` | course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `lilac-stat-card` | Stat Card | composite | implemented（default, loading, trend-up, trend-down） | `docs/components/lilac-stat-card.md` | `src/components/lilac-stat-card.ts` | 文档站实时示例、learning-plan 示例 |
| `lilac-progress-card` | Progress Card | composite | implemented（default, complete, overdue） | `docs/components/lilac-progress-card.md` | `src/components/lilac-progress-card.ts` | learning-plan 示例 |
| `lilac-course-card` | Course Card | composite | implemented（default, hover, enrolled, locked, completed） | `docs/components/lilac-course-card.md` | `src/components/lilac-course-card.ts` | 文档站实时示例、course-activity / learning-home 示例 |
| `lilac-task-item` | Task Item | composite | implemented（pending, in-progress, done, overdue） | `docs/components/lilac-task-item.md` | `src/components/lilac-task-item.ts` | 文档站实时示例、project-dashboard 示例、单元测试 |
| `lilac-notification-item` | Notification Item | composite | implemented（unread, read, dismissed） | `docs/components/lilac-notification-item.md` | `src/components/lilac-notification-item.ts` | learning-plan 示例、单元测试 |
| `lilac-week-strip` | Week Strip | composite | implemented（default, selected, today, disabled） | `docs/components/lilac-week-strip.md` | `src/components/lilac-week-strip.ts` | course-activity / learning-home / project-dashboard 示例、单元测试 |
| `lilac-schedule-timeline` | Schedule Timeline | composite | implemented（default, now-line, empty, loading） | `docs/components/lilac-schedule-timeline.md` | `src/components/lilac-schedule-timeline.ts` | course-activity 示例 |
| `lilac-event-card` | Event Card | composite | implemented（default, live, done, cancelled） | `docs/components/lilac-event-card.md` | `src/components/lilac-event-card.ts` | 文档站实时示例、单元测试 |
| `lilac-assignment-card` | Assignment Card | composite | implemented（default, high-priority, submitted, overdue） | `docs/components/lilac-assignment-card.md` | `src/components/lilac-assignment-card.ts` | course-activity 示例 |
| `lilac-meeting-card` | Meeting Card | composite | implemented（default, soon, past, cancelled） | `docs/components/lilac-meeting-card.md` | `src/components/lilac-meeting-card.ts` | course-activity / project-dashboard 示例 |
| `lilac-upgrade-card` | Upgrade Card | composite | implemented（default, featured） | `docs/components/lilac-upgrade-card.md` | `src/components/lilac-upgrade-card.ts` | course-activity / learning-plan 示例 |
| `lilac-data-table` | Data Table | composite | implemented（default, loading, empty, sorted, selected） | `docs/components/lilac-data-table.md` | `src/components/lilac-data-table.ts` | course-activity 示例 |
| `lilac-filter-bar` | Filter Bar | composite | implemented（default, active, expanded, loading） | `docs/components/lilac-filter-bar.md` | `src/components/lilac-filter-bar.ts` | course-activity 示例 |
| `lilac-empty-state` | Empty State | composite | implemented（no-data, no-results, error, permission） | `docs/components/lilac-empty-state.md` | `src/components/lilac-empty-state.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |

## 未实现 / planned

无。组件目录中的 22 个 primitives 与 18 个 composites 全部在本期范围并已实现。

## 约定

- 所有自定义元素前缀 `lilac-`，文件名与标签名一致。
- 表单控件通过 ElementInternals 参与表单值、校验与 reset。
- 所有主题差异只存在于 `src/foundations/theme.css` 与 `tokens/themes/*.json`。
