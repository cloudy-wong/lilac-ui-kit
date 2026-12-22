/**
 * Lumo UI Kit 公共入口：按需注册 40 个自定义元素，并导出主题/动效辅助。
 * 仅引入本文件不会在模块求值阶段访问 window/document；组件注册前会检测 customElements。
 */
export { UkElement, defineElement, clamp, escapeHtml } from './core/uk-element';
export { icon } from './core/icons';
export type { IconName } from './core/icons';
export { applyTheme, initTheme, applyMotionMode, initMotion, currentMotionMode, THEMES, THEME_LABELS, isTheme } from './utils/theme';
export type { ThemeId, MotionMode } from './utils/theme';
export { prefersReducedMotion, subscribeReducedMotion, motionDuration } from './motion/reduced-motion';
export { animateElement, cancelAnimations, cancelAllAnimations, runStagger, countUp, afterDelay, dispose } from './motion/animate';
export { withViewTransition, supportsViewTransitions } from './motion/view-transition';
export { focusFirst, restoreFocus, getFocusable, trapTabKey } from './utils/focus';

export { UkButton } from './components/uk-button';
export { UkIconButton } from './components/uk-icon-button';
export { UkInput } from './components/uk-input';
export { UkTextarea } from './components/uk-textarea';
export { UkSelect } from './components/uk-select';
export { UkCheckbox } from './components/uk-checkbox';
export { UkRadio } from './components/uk-radio';
export { UkSwitch } from './components/uk-switch';
export { UkBadge } from './components/uk-badge';
export { UkAvatar } from './components/uk-avatar';
export { UkProgress } from './components/uk-progress';
export { UkProgressRing } from './components/uk-progress-ring';
export { UkTooltip } from './components/uk-tooltip';
export { UkDropdown } from './components/uk-dropdown';
export { UkTabs } from './components/uk-tabs';
export { UkSegmentedControl } from './components/uk-segmented-control';
export { UkBreadcrumb } from './components/uk-breadcrumb';
export { UkPagination } from './components/uk-pagination';
export { UkSkeleton } from './components/uk-skeleton';
export { UkToast } from './components/uk-toast';
export { UkModal } from './components/uk-modal';
export { UkDrawer } from './components/uk-drawer';
export { UkAppShell } from './components/uk-app-shell';
export { UkSidebar } from './components/uk-sidebar';
export { UkTopbar } from './components/uk-topbar';
export { UkCard } from './components/uk-card';
export { UkStatCard } from './components/uk-stat-card';
export { UkProgressCard } from './components/uk-progress-card';
export { UkCourseCard } from './components/uk-course-card';
export { UkTaskItem } from './components/uk-task-item';
export { UkNotificationItem } from './components/uk-notification-item';
export { UkWeekStrip } from './components/uk-week-strip';
export { UkScheduleTimeline } from './components/uk-schedule-timeline';
export { UkEventCard } from './components/uk-event-card';
export { UkAssignmentCard } from './components/uk-assignment-card';
export { UkMeetingCard } from './components/uk-meeting-card';
export { UkUpgradeCard } from './components/uk-upgrade-card';
export { UkDataTable } from './components/uk-data-table';
export { UkFilterBar } from './components/uk-filter-bar';
export { UkEmptyState } from './components/uk-empty-state';
