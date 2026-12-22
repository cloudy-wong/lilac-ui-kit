/**
 * Lilac UI Kit 公共入口：按需注册 40 个自定义元素，并导出主题/动效辅助。
 * 仅引入本文件不会在模块求值阶段访问 window/document；组件注册前会检测 customElements。
 */
export { LilacElement, defineElement, clamp, escapeHtml } from './core/lilac-element';
export { icon } from './core/icons';
export type { IconName } from './core/icons';
export { applyTheme, initTheme, applyMode, initMode, currentMode, resolveMode, applyMotionMode, initMotion, currentMotionMode, THEMES, THEME_LABELS, MODES, MODE_LABELS, isTheme, isMode } from './utils/theme';
export type { ThemeId, MotionMode, ModeId } from './utils/theme';
export { prefersReducedMotion, subscribeReducedMotion, motionDuration } from './motion/reduced-motion';
export { animateElement, cancelAnimations, cancelAllAnimations, runStagger, countUp, afterDelay, dispose } from './motion/animate';
export { withViewTransition, supportsViewTransitions } from './motion/view-transition';
export { focusFirst, restoreFocus, getFocusable, trapTabKey } from './utils/focus';

export { LilacButton } from './components/lilac-button';
export { LilacIconButton } from './components/lilac-icon-button';
export { LilacInput } from './components/lilac-input';
export { LilacTextarea } from './components/lilac-textarea';
export { LilacSelect } from './components/lilac-select';
export { LilacCheckbox } from './components/lilac-checkbox';
export { LilacRadio } from './components/lilac-radio';
export { LilacSwitch } from './components/lilac-switch';
export { LilacBadge } from './components/lilac-badge';
export { LilacAvatar } from './components/lilac-avatar';
export { LilacProgress } from './components/lilac-progress';
export { LilacProgressRing } from './components/lilac-progress-ring';
export { LilacTooltip } from './components/lilac-tooltip';
export { LilacDropdown } from './components/lilac-dropdown';
export { LilacTabs } from './components/lilac-tabs';
export { LilacSegmentedControl } from './components/lilac-segmented-control';
export { LilacBreadcrumb } from './components/lilac-breadcrumb';
export { LilacPagination } from './components/lilac-pagination';
export { LilacSkeleton } from './components/lilac-skeleton';
export { LilacToast } from './components/lilac-toast';
export { LilacModal } from './components/lilac-modal';
export { LilacDrawer } from './components/lilac-drawer';
export { LilacAppShell } from './components/lilac-app-shell';
export { LilacSidebar } from './components/lilac-sidebar';
export { LilacTopbar } from './components/lilac-topbar';
export { LilacCard } from './components/lilac-card';
export { LilacStatCard } from './components/lilac-stat-card';
export { LilacProgressCard } from './components/lilac-progress-card';
export { LilacCourseCard } from './components/lilac-course-card';
export { LilacTaskItem } from './components/lilac-task-item';
export { LilacNotificationItem } from './components/lilac-notification-item';
export { LilacWeekStrip } from './components/lilac-week-strip';
export { LilacScheduleTimeline } from './components/lilac-schedule-timeline';
export { LilacEventCard } from './components/lilac-event-card';
export { LilacAssignmentCard } from './components/lilac-assignment-card';
export { LilacMeetingCard } from './components/lilac-meeting-card';
export { LilacUpgradeCard } from './components/lilac-upgrade-card';
export { LilacDataTable } from './components/lilac-data-table';
export { LilacFilterBar } from './components/lilac-filter-bar';
export { LilacEmptyState } from './components/lilac-empty-state';
