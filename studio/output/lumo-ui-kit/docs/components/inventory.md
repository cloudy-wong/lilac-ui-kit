# 组件清单 · Lumo UI Kit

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
| `uk-button` | Button | primitive | implemented（default, hover, focus-visible, active, disabled, loading, selected） | `docs/components/uk-button.md` | `src/components/uk-button.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `uk-icon-button` | Icon Button | primitive | implemented（default, hover, focus-visible, active, disabled, selected） | `docs/components/uk-icon-button.md` | `src/components/uk-icon-button.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-input` | Input | primitive | implemented（default, hover, focus-visible, active, disabled, filled, invalid, readonly） | `docs/components/uk-input.md` | `src/components/uk-input.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `uk-textarea` | Textarea | primitive | implemented（default, hover, focus-visible, active, disabled, filled, invalid, readonly） | `docs/components/uk-textarea.md` | `src/components/uk-textarea.ts` | learning-plan / project-dashboard 示例 |
| `uk-select` | Select | primitive | implemented（default, hover, focus-visible, active, disabled, open, invalid） | `docs/components/uk-select.md` | `src/components/uk-select.ts` | 文档站实时示例、course-activity / learning-plan / project-dashboard 示例 |
| `uk-checkbox` | Checkbox | primitive | implemented（default, hover, focus-visible, active, disabled, checked, indeterminate, invalid） | `docs/components/uk-checkbox.md` | `src/components/uk-checkbox.ts` | 文档站实时示例 |
| `uk-radio` | Radio | primitive | implemented（default, hover, focus-visible, active, disabled, checked, invalid） | `docs/components/uk-radio.md` | `src/components/uk-radio.ts` | 文档站实时示例 |
| `uk-switch` | Switch | primitive | implemented（default, hover, focus-visible, active, disabled, checked） | `docs/components/uk-switch.md` | `src/components/uk-switch.ts` | 文档站实时示例、单元测试 |
| `uk-badge` | Badge | primitive | implemented（default, info, success, warning, danger, neutral） | `docs/components/uk-badge.md` | `src/components/uk-badge.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-avatar` | Avatar | primitive | implemented（image, initials, fallback, group） | `docs/components/uk-avatar.md` | `src/components/uk-avatar.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-progress` | Progress | primitive | implemented（determinate, indeterminate, success, warning） | `docs/components/uk-progress.md` | `src/components/uk-progress.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `uk-progress-ring` | Progress Ring | primitive | implemented（determinate, indeterminate, complete） | `docs/components/uk-progress-ring.md` | `src/components/uk-progress-ring.ts` | 文档站实时示例、course-activity / learning-home / project-dashboard 示例 |
| `uk-tooltip` | Tooltip | primitive | implemented（hidden, visible） | `docs/components/uk-tooltip.md` | `src/components/uk-tooltip.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |
| `uk-dropdown` | Dropdown | primitive | implemented（closed, open, focus-within） | `docs/components/uk-dropdown.md` | `src/components/uk-dropdown.ts` | 文档站实时示例、单元测试 |
| `uk-tabs` | Tabs | primitive | implemented（default, hover, selected, disabled） | `docs/components/uk-tabs.md` | `src/components/uk-tabs.ts` | 文档站实时示例、course-activity 示例、单元测试 |
| `uk-segmented-control` | Segmented Control | primitive | implemented（default, selected, disabled） | `docs/components/uk-segmented-control.md` | `src/components/uk-segmented-control.ts` | course-activity / learning-plan 示例、单元测试 |
| `uk-breadcrumb` | Breadcrumb | primitive | implemented（default, current） | `docs/components/uk-breadcrumb.md` | `src/components/uk-breadcrumb.ts` | 文档站实时示例、单元测试 |
| `uk-pagination` | Pagination | primitive | implemented（default, current, disabled） | `docs/components/uk-pagination.md` | `src/components/uk-pagination.ts` | 文档站实时示例、course-activity 示例 |
| `uk-skeleton` | Skeleton | primitive | implemented（static, shimmer） | `docs/components/uk-skeleton.md` | `src/components/uk-skeleton.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-toast` | Toast | primitive | implemented（info, success, warning, danger, dismissed） | `docs/components/uk-toast.md` | `src/components/uk-toast.ts` | 文档站实时示例 |
| `uk-modal` | Modal | primitive | implemented（closed, open, closing） | `docs/components/uk-modal.md` | `src/components/uk-modal.ts` | course-activity / project-dashboard 示例 |
| `uk-drawer` | Drawer | primitive | implemented（closed, open, closing） | `docs/components/uk-drawer.md` | `src/components/uk-drawer.ts` | learning-plan 示例 |
| `uk-app-shell` | App Shell | composite | implemented（default, collapsed-sidebar, mobile） | `docs/components/uk-app-shell.md` | `src/components/uk-app-shell.ts` | course-activity / learning-home / project-dashboard 示例 |
| `uk-sidebar` | Sidebar | composite | implemented（expanded, collapsed, mobile-open） | `docs/components/uk-sidebar.md` | `src/components/uk-sidebar.ts` | course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-topbar` | Topbar | composite | implemented（default, searching, menu-open） | `docs/components/uk-topbar.md` | `src/components/uk-topbar.ts` | course-activity / learning-home / project-dashboard 示例 |
| `uk-card` | Card | composite | implemented（default, interactive, selected, loading） | `docs/components/uk-card.md` | `src/components/uk-card.ts` | course-activity / learning-home / learning-plan / project-dashboard 示例 |
| `uk-stat-card` | Stat Card | composite | implemented（default, loading, trend-up, trend-down） | `docs/components/uk-stat-card.md` | `src/components/uk-stat-card.ts` | 文档站实时示例、learning-plan 示例 |
| `uk-progress-card` | Progress Card | composite | implemented（default, complete, overdue） | `docs/components/uk-progress-card.md` | `src/components/uk-progress-card.ts` | learning-plan 示例 |
| `uk-course-card` | Course Card | composite | implemented（default, hover, enrolled, locked, completed） | `docs/components/uk-course-card.md` | `src/components/uk-course-card.ts` | 文档站实时示例、course-activity / learning-home 示例 |
| `uk-task-item` | Task Item | composite | implemented（pending, in-progress, done, overdue） | `docs/components/uk-task-item.md` | `src/components/uk-task-item.ts` | 文档站实时示例、project-dashboard 示例、单元测试 |
| `uk-notification-item` | Notification Item | composite | implemented（unread, read, dismissed） | `docs/components/uk-notification-item.md` | `src/components/uk-notification-item.ts` | learning-plan 示例、单元测试 |
| `uk-week-strip` | Week Strip | composite | implemented（default, selected, today, disabled） | `docs/components/uk-week-strip.md` | `src/components/uk-week-strip.ts` | course-activity / learning-home / project-dashboard 示例、单元测试 |
| `uk-schedule-timeline` | Schedule Timeline | composite | implemented（default, now-line, empty, loading） | `docs/components/uk-schedule-timeline.md` | `src/components/uk-schedule-timeline.ts` | course-activity 示例 |
| `uk-event-card` | Event Card | composite | implemented（default, live, done, cancelled） | `docs/components/uk-event-card.md` | `src/components/uk-event-card.ts` | 文档站实时示例、单元测试 |
| `uk-assignment-card` | Assignment Card | composite | implemented（default, high-priority, submitted, overdue） | `docs/components/uk-assignment-card.md` | `src/components/uk-assignment-card.ts` | course-activity 示例 |
| `uk-meeting-card` | Meeting Card | composite | implemented（default, soon, past, cancelled） | `docs/components/uk-meeting-card.md` | `src/components/uk-meeting-card.ts` | course-activity / project-dashboard 示例 |
| `uk-upgrade-card` | Upgrade Card | composite | implemented（default, featured） | `docs/components/uk-upgrade-card.md` | `src/components/uk-upgrade-card.ts` | course-activity / learning-plan 示例 |
| `uk-data-table` | Data Table | composite | implemented（default, loading, empty, sorted, selected） | `docs/components/uk-data-table.md` | `src/components/uk-data-table.ts` | course-activity 示例 |
| `uk-filter-bar` | Filter Bar | composite | implemented（default, active, expanded, loading） | `docs/components/uk-filter-bar.md` | `src/components/uk-filter-bar.ts` | course-activity 示例 |
| `uk-empty-state` | Empty State | composite | implemented（no-data, no-results, error, permission） | `docs/components/uk-empty-state.md` | `src/components/uk-empty-state.ts` | 文档站实时示例、course-activity / learning-home / learning-plan / project-dashboard 示例、单元测试 |

## 未实现 / planned

无。组件目录中的 22 个 primitives 与 18 个 composites 全部在本期范围并已实现。

## 约定

- 所有自定义元素前缀 `uk-`，文件名与标签名一致。
- 表单控件通过 ElementInternals 参与表单值、校验与 reset。
- 所有主题差异只存在于 `src/foundations/theme.css` 与 `tokens/themes/*.json`。
