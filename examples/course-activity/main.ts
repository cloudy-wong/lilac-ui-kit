import '../../src/index';
import { setupPreview, showToast } from '../shared/preview';
import { setupNotifications } from '../shared/notifications';
import './styles.css';

type KitInput = HTMLElement & { value: string };
type SelectEl = HTMLElement & { value: string };
type EventType = 'live' | 'workshop' | 'lesson' | 'task';
type Activity = { id: string; title: string; day: number | string; start: string; duration: number; tone: string; location: string; courseKey: string; type: EventType };

const COURSE_NAMES: Record<string, string> = { product: '产品设计冲刺', data: '数据故事', research: '用户研究实战' };
const TYPE_LABEL: Record<EventType, string> = { live: '直播', workshop: '工作坊', lesson: '课程', task: '任务' };
const TYPE_TONE: Record<EventType, string> = { live: 'violet', workshop: 'coral', lesson: 'blue', task: 'yellow' };
const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'a1', title: '用户访谈复盘', day: 0, start: '09:30', duration: 90, tone: 'blue', location: '线上 · 会议室 B', courseKey: 'product', type: 'lesson' },
  { id: 'a2', title: '直播：访谈问题怎么问', day: 0, start: '14:00', duration: 60, tone: 'violet', location: '直播间 A', courseKey: 'product', type: 'live' },
  { id: 'a3', title: '信息架构工作坊', day: 1, start: '10:00', duration: 90, tone: 'coral', location: '线上 · 白板 2', courseKey: 'product', type: 'workshop' },
  { id: 'a4', title: '数据故事 · 第 2 章测验', day: 1, start: '15:30', duration: 60, tone: 'yellow', location: '学习平台 · 在线测验', courseKey: 'data', type: 'task' },
  { id: 'a5', title: '内容日历与课程节奏', day: 2, start: '09:00', duration: 60, tone: 'blue', location: '线上 · 会议室 A', courseKey: 'research', type: 'lesson' },
  { id: 'a6', title: '用户研究实战 · 访谈演练', day: 2, start: '13:30', duration: 90, tone: 'coral', location: '小组研讨室 3', courseKey: 'research', type: 'workshop' },
  { id: 'a7', title: '数据可视化点评', day: 3, start: '10:30', duration: 60, tone: 'mint', location: '直播间 B', courseKey: 'data', type: 'live' },
  { id: 'a8', title: '助教答疑：信息架构', day: 3, start: '16:00', duration: 45, tone: 'pink', location: '线上 · 答疑室', courseKey: 'product', type: 'live' },
  { id: 'a9', title: '第 3 章测验：信息架构', day: 4, start: '11:00', duration: 60, tone: 'yellow', location: '学习平台 · 在线测验', courseKey: 'product', type: 'task' }
];

function parseDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null;
}
function iso(d: Date): string { return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; }
function addDays(d: Date, n: number): Date { const c = new Date(d.getTime()); c.setUTCDate(c.getUTCDate() + n); return c; }
function mondayOf(d: Date): Date { const day = d.getUTCDay(); return addDays(d, day === 0 ? -6 : 1 - day); }
function prettyMonthDay(d: Date): string { return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; }
function weekdayOf(d: Date): string { return WEEKDAYS[d.getUTCDay() === 0 ? 6 : d.getUTCDay() - 1]; }
function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0) + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

const preview = setupPreview('course-activity', '课程活动');
const $id = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const toastHost = $id('toastStack');
const activities = [...INITIAL_ACTIVITIES];
let seq = 100;

let weekStart = new Date(Date.UTC(2026, 11, 21));
let dayOffset = 1;
let selectedDate = '2026-12-22';
let view: 'week' | 'day' = 'week';
let query = '';
let activeChips = new Set<string>();
let courseKey = 'all';
let currentPage = 1;
const PAGE_SIZE = 4;
let selectedEventId: string | null = null;

const timeline = $id('caTimeline') as HTMLElement & { events: Activity[] };
const weekStrip = $id('caWeek');
const rangeText = $id('caRangeText');
const listCount = $id('listCount');
const table = $id('activityTable') as HTMLElement & { columns: unknown[]; rows: unknown[] };
const pager = $id('activityPager');
const detail = $id('eventDetail');
const filterBar = $id('caFilter');
const topSearch = $id<KitInput>('caTopSearch');
const courseFilter = $id<SelectEl>('courseFilter');

const COLUMNS = [
  { key: 'title', label: '活动', sortable: true },
  { key: 'type', label: '类型' },
  { key: 'when', label: '时间', sortable: true },
  { key: 'course', label: '课程' },
  { key: 'location', label: '地点' }
];

function filtered(): Activity[] {
  const q = query.trim().toLowerCase();
  return activities.filter((a) => {
    if (activeChips.size > 0 && !activeChips.has(a.type)) return false;
    if (courseKey !== 'all' && a.courseKey !== courseKey) return false;
    if (!q) return true;
    const hay = `${a.title} ${COURSE_NAMES[a.courseKey]} ${TYPE_LABEL[a.type]} ${a.location}`.toLowerCase();
    return hay.includes(q);
  });
}

function eventDate(a: Activity): Date {
  const start = parseDate(iso(weekStart)) as Date;
  if (typeof a.day === 'number') return addDays(weekStart, a.day);
  return parseDate(String(a.day)) || start;
}

function selectedEvent(): Activity | null {
  if (!selectedEventId) return null;
  return filtered().find((a) => a.id === selectedEventId) || null;
}

function hideDetail(): void {
  selectedEventId = null;
  detail.hidden = true;
  timeline.removeAttribute('selected-id');
}

function showDetail(a: Activity): void {
  selectedEventId = a.id;
  timeline.setAttribute('selected-id', a.id);
  const d = eventDate(a);
  $id('edTitle').textContent = a.title;
  $id('edMeta').textContent = `${TYPE_LABEL[a.type]} · ${COURSE_NAMES[a.courseKey] || '课程'} · ${prettyMonthDay(d)} ${weekdayOf(d)} ${a.start}–${addMinutes(a.start, a.duration)} · ${a.location}`;
  detail.hidden = false;
}

function updateRangeText(): void {
  const list = filtered();
  if (view === 'day') {
    const d = parseDate(selectedDate) || weekStart;
    rangeText.textContent = `${prettyMonthDay(d)} · ${weekdayOf(d)} · 共 ${list.length} 场活动`;
  } else {
    rangeText.textContent = `${prettyMonthDay(weekStart)} – ${prettyMonthDay(addDays(weekStart, 6))} · 共 ${list.length} 场活动`;
  }
  listCount.textContent = `共 ${list.length} 场`;
}

function renderTable(): void {
  let list = filtered();
  const sortKey = table.getAttribute('sort-key');
  const sortDir = table.getAttribute('sort-dir') === 'desc' ? -1 : 1;
  if (sortKey === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN') * sortDir);
  if (sortKey === 'when') {
    list = [...list].sort((a, b) => {
      const da = eventDate(a).getTime() + (Number(a.start.split(':')[0]) * 60 + Number(a.start.split(':')[1]));
      const db = eventDate(b).getTime() + (Number(b.start.split(':')[0]) * 60 + Number(b.start.split(':')[1]));
      return (da - db) * sortDir;
    });
  }
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  currentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const slice = list.slice(startIdx, startIdx + PAGE_SIZE);
  pager.setAttribute('page', String(currentPage));
  pager.setAttribute('total-pages', String(totalPages));
  $id('tableSummary').textContent = total === 0 ? '共 0 场活动' : `第 ${startIdx + 1}–${startIdx + slice.length} 场，共 ${total} 场`;
  table.columns = COLUMNS;
  table.rows = slice.map((a) => {
    const d = eventDate(a);
    return {
      id: a.id,
      title: a.title,
      type: { badge: TYPE_LABEL[a.type], tone: TYPE_TONE[a.type] },
      when: `${prettyMonthDay(d)} ${weekdayOf(d)} ${a.start}`,
      course: COURSE_NAMES[a.courseKey] || '课程',
      location: a.location
    };
  });
}

function applyFilters(): void {
  const list = filtered();
  const visibleIds = new Set(list.map((a) => a.id));
  weekStrip.setAttribute('start', iso(weekStart));
  weekStrip.setAttribute('selected', selectedDate);
  weekStrip.setAttribute('today', '2026-12-22');
  timeline.setAttribute('start', iso(weekStart));
  timeline.setAttribute('view', view);
  timeline.setAttribute('selected-day', selectedDate);
  timeline.setAttribute('today', '2026-12-22');
  timeline.setAttribute('now', '13:20');
  timeline.events = list;
  if (selectedEventId && !visibleIds.has(selectedEventId)) hideDetail();
  const sel = selectedEvent();
  if (sel) showDetail(sel); else detail.hidden = true;
  updateRangeText();
  renderTable();
}

function resetFilters(): void {
  query = '';
  activeChips = new Set();
  courseKey = 'all';
  currentPage = 1;
  topSearch.value = '';
  filterBar.setAttribute('query', '');
  const chips = filterBar.getAttribute('chips') || '[]';
  try {
    const parsed = JSON.parse(chips) as Array<{ id: string; label: string; active?: boolean }>;
    filterBar.setAttribute('chips', JSON.stringify(parsed.map((c) => ({ ...c, active: false }))));
  } catch { /* ignore malformed demo attr */ }
  courseFilter.value = 'all';
}

/* ---------- 筛选交互 ---------- */
topSearch.addEventListener('lilac-input', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail?.value ?? topSearch.value ?? '';
  const input = filterBar.shadowRoot?.querySelector<HTMLInputElement>('input');
  if (input) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

filterBar.addEventListener('lilac-filter-change', (event) => {
  const detailData = (event as CustomEvent<{ query: string; active: string[] }>).detail;
  query = detailData?.query ?? '';
  activeChips = new Set(detailData?.active ?? []);
  currentPage = 1;
  if (topSearch.value !== query) topSearch.value = query;
  applyFilters();
});

courseFilter.addEventListener('lilac-change', (event) => {
  courseKey = (event as CustomEvent<{ value: string }>).detail?.value || 'all';
  currentPage = 1;
  applyFilters();
});

/* ---------- 排期视图 ---------- */
$id('viewToggle').addEventListener('lilac-change', (event) => {
  view = ((event as CustomEvent<{ value: string }>).detail?.value === 'day') ? 'day' : 'week';
  if (view === 'day') {
    dayOffset = Math.max(0, Math.min(4, Math.round(((parseDate(selectedDate) as Date).getTime() - weekStart.getTime()) / 86400000)));
  }
  applyFilters();
  showToast(toastHost, { title: view === 'day' ? '已切换到日视图' : '已切换到周视图', message: view === 'day' ? `${prettyMonthDay(parseDate(selectedDate) as Date)} · ${weekdayOf(parseDate(selectedDate) as Date)} 的课程活动` : `${prettyMonthDay(weekStart)} – ${prettyMonthDay(addDays(weekStart, 6))} 的全部活动`, tone: 'info', duration: 2200 });
});

weekStrip.addEventListener('lilac-date-select', (event) => {
  selectedDate = (event as CustomEvent<{ date: string }>).detail.date || selectedDate;
  const d = parseDate(selectedDate) as Date;
  dayOffset = Math.max(0, Math.min(4, Math.round((d.getTime() - weekStart.getTime()) / 86400000)));
  applyFilters();
  if (view === 'week') {
    showToast(toastHost, { title: `已选择 ${prettyMonthDay(d)} · ${weekdayOf(d)}`, message: '切换到「日」视图可查看当天的时间安排。', tone: 'info', duration: 2400 });
  } else {
    showToast(toastHost, { title: `已切换到 ${prettyMonthDay(d)} · ${weekdayOf(d)} 的排期`, tone: 'info', duration: 2000 });
  }
});

function shiftWeek(delta: number): void {
  weekStart = addDays(weekStart, delta * 7);
  selectedDate = iso(addDays(weekStart, dayOffset));
  applyFilters();
  showToast(toastHost, { title: `已切换到 ${prettyMonthDay(weekStart)} – ${prettyMonthDay(addDays(weekStart, 6))}`, message: '示例排期按周循环展示，便于验证周切换交互。', tone: 'info', duration: 2400 });
}
$id('prevWeek').addEventListener('click', () => shiftWeek(-1));
$id('nextWeek').addEventListener('click', () => shiftWeek(1));

timeline.addEventListener('lilac-event-select', (event) => {
  const a = (event as CustomEvent<{ event: Activity }>).detail?.event;
  if (!a) return;
  if (selectedEventId === a.id) { hideDetail(); return; }
  showDetail(a);
});

$id('edJoin').addEventListener('click', () => {
  const a = selectedEvent();
  if (a) showToast(toastHost, { title: `已加入日程：${a.title}`, message: `${prettyMonthDay(eventDate(a))} ${weekdayOf(eventDate(a))} ${a.start}–${addMinutes(a.start, a.duration)} · ${a.location}`, tone: 'success', duration: 3200 });
});
$id('edOpen').addEventListener('click', () => {
  const a = selectedEvent();
  if (a) showToast(toastHost, { title: `活动详情：${a.title}`, message: `${COURSE_NAMES[a.courseKey]} · ${TYPE_LABEL[a.type]} · ${a.duration} 分钟。完整产品会打开活动详情抽屉。`, tone: 'info', duration: 3000 });
});

/* ---------- 表格分页与排序 ---------- */
pager.addEventListener('lilac-page-change', (event) => {
  currentPage = (event as CustomEvent<{ page: number }>).detail?.page || 1;
  renderTable();
});
table.addEventListener('lilac-sort', () => window.setTimeout(renderTable, 0));

/* ---------- 课程卡、会议、作业、升级 ---------- */
$id('courseGrid').addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest<HTMLElement>('[data-course-action]');
  if (!btn) return;
  const name = btn.dataset.courseAction || '课程';
  if (btn.hasAttribute('loading')) return;
  btn.setAttribute('loading', '');
  window.setTimeout(() => {
    btn.removeAttribute('loading');
    showToast(toastHost, { title: `已打开《${name}》课程空间`, message: '继续上次的进度，或查看本周活动与作业安排。', tone: 'success', duration: 2600 });
  }, 380);
});

const meetingJoin = $id('meetingJoin');
let meetingJoined = false;
meetingJoin.addEventListener('click', () => {
  if (meetingJoined) { showToast(toastHost, { title: '这场工作坊已在你的日程中。', tone: 'info', duration: 2000 }); return; }
  meetingJoin.setAttribute('loading', '');
  window.setTimeout(() => {
    meetingJoin.removeAttribute('loading');
    meetingJoin.setAttribute('selected', '');
    meetingJoin.textContent = '已加入日程';
    meetingJoined = true;
    showToast(toastHost, { title: '已加入日程：信息架构工作坊', message: '今天 19:00–20:30 · 线上直播间 A · 开始前 10 分钟提醒。', tone: 'success', duration: 3200 });
  }, 420);
});
$id('openAssignment').addEventListener('click', () => showToast(toastHost, { title: '已打开《第 3 章测验：信息架构》', message: '共 20 题，预计 30 分钟；截止 12月25日 23:59。', tone: 'info', duration: 3000 }));

const side = document.querySelector<HTMLElement>('.ca-side');
side?.addEventListener('lilac-upgrade-click', () => showToast(toastHost, { title: 'Lilac 团队版', message: '跨课程完成率、周报与逾期提醒会在团队版中提供。', tone: 'info', duration: 3000 }));
$id('exportBtn').addEventListener('click', () => {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lilac UI Kit//Schedule Demo//ZH', ...filtered().map((a) => {
    const d = eventDate(a).toISOString().slice(0, 10).replace(/-/g, '');
    return `BEGIN:VEVENT\nSUMMARY:${a.title}\nDTSTART:${d}T${a.start.replace(':', '')}00\nDESCRIPTION:${COURSE_NAMES[a.courseKey]} · ${TYPE_LABEL[a.type]}\nEND:VEVENT`;
  }), 'END:VCALENDAR'].join('\r\n');
  try {
    const blob = new Blob([lines], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lilac-schedule.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch { /* 忽略不支持下载的环境 */ }
  showToast(toastHost, { title: '已导出本周排期', message: `已生成 lilac-schedule.ics，共 ${filtered().length} 场活动。`, tone: 'success', duration: 2800 });
});
setupNotifications($id('caNotif'), [
  { title: '信息架构工作坊即将开始', message: '今天 19:00–20:30 · 线上直播间 A，已加入日程。', time: '今天 · 13:10', tone: 'warning' },
  { title: '2 条作业待批改', message: '《第 3 章测验》新增 2 份提交，等待批改。', time: '今天 · 11:20', tone: 'info' },
  { title: '课程更新', message: '《产品设计冲刺》新增 1 节补充案例：如何写访谈提纲。', time: '昨天 · 16:40', tone: 'info' },
  { title: '活动排期变更', message: '周五「用户访谈实战」直播调整至 14:00 开始。', time: '昨天 · 09:05', tone: 'danger' }
]);

/* ---------- 新建活动 Modal ---------- */
const modal = $id('activityModal') as HTMLElement & { show: () => void; close: (r?: string) => void };
const actTitle = $id<KitInput>('activityTitle');
const actCourse = $id<SelectEl>('activityCourse');
const actType = $id<SelectEl>('activityType');
const actDate = $id<KitInput>('activityDate');
const actStart = $id<KitInput>('activityStart');
const actDuration = $id<SelectEl>('activityDuration');
const actLocation = $id<KitInput>('activityLocation');
const saveActivity = $id('saveActivity');
const tabs = $id('caTabs');

function openActivityModal(): void {
  actTitle.removeAttribute('error');
  modal.show();
  window.setTimeout(() => actTitle.focus?.(), 80);
}
$id('newActivityBtn').addEventListener('click', openActivityModal);
$id('cancelActivity').addEventListener('click', () => modal.close('cancel'));
actTitle.addEventListener('lilac-input', () => actTitle.removeAttribute('error'));
$id('activityForm').addEventListener('keydown', (event) => {
  const ke = event as KeyboardEvent;
  if (ke.key === 'Enter' && (ke.target as HTMLElement)?.tagName !== 'LILAC-TEXTAREA') {
    ke.preventDefault();
    saveActivity.click();
  }
});

saveActivity.addEventListener('click', () => {
  const title = (actTitle.value || '').trim();
  if (!title) {
    actTitle.setAttribute('error', '请填写活动标题（1–60 个字）');
    actTitle.focus?.();
    return;
  }
  saveActivity.setAttribute('loading', '');
  window.setTimeout(() => {
    const type = (actType.value || 'live') as EventType;
    const dateStr = actDate.value || '2026-12-23';
    const d = parseDate(dateStr) || new Date(Date.UTC(2026, 11, 23));
    const start = actStart.value || '10:00';
    const duration = Number(actDuration.value || '60');
    const activity: Activity = {
      id: `new-${++seq}`, title, day: iso(d), start, duration,
      tone: TYPE_TONE[type] || 'violet', location: (actLocation.value || '线上 · 直播间 A').trim(), courseKey: actCourse.value || 'product', type
    };
    activities.push(activity);
    weekStart = mondayOf(d);
    dayOffset = Math.max(0, Math.min(4, Math.round((d.getTime() - weekStart.getTime()) / 86400000)));
    selectedDate = iso(d);
    view = 'week';
    const vt = $id('viewToggle') as HTMLElement & { value: string };
    vt.value = 'week';
    resetFilters();
    tabs.setAttribute('selected', '0');
    selectAfterAdd(activity.id);
    saveActivity.removeAttribute('loading');
    modal.close('saved');
    actTitle.value = '';
    actTitle.removeAttribute('error');
    showToast(toastHost, { title: '活动已创建，已排入本周计划。', message: `“${title}” · ${prettyMonthDay(d)} ${weekdayOf(d)} ${start} · ${TYPE_LABEL[type]}`, tone: 'success', duration: 3600 });
  }, 420);
});

function selectAfterAdd(id: string): void {
  applyFilters();
  const a = activities.find((x) => x.id === id);
  if (a) showDetail(a);
}

/* ---------- 预览状态复位 ---------- */
window.addEventListener('lilac-preview-state', (event) => {
  const state = (event as CustomEvent<{ state: string }>).detail.state;
  if (state === 'default' || state === 'long-content' || state === 'many-items') {
    resetFilters();
    view = 'week';
    const vt = $id('viewToggle') as HTMLElement & { value: string };
    vt.value = 'week';
    hideDetail();
    applyFilters();
  }
});

/* ---------- 初始化 ---------- */
resetFilters();
applyFilters();
