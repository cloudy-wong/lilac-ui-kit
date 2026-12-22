import '../../src/index';
import { setupPreview, showToast, hydrateIcons } from '../shared/preview';
import { setupNotifications } from '../shared/notifications';
import './styles.css';

type KitInput = HTMLElement & { value: string };
type SelectEl = HTMLElement & { value: string };

const preview = setupPreview('project-dashboard', '项目看板');
const $id = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const toastHost = $id('toastStack');

const PROJECTS: Record<string, { title: string; desc: string; stage: string; pct: number; ring: number; ringTitle: string; ringDesc: string; stats: [string, string, string]; note: string }> = {
  sprint: {
    title: '产品设计冲刺', desc: '为求职作品集完成一个从 0 到 1 的移动端学习产品设计，本周聚焦信息架构与可用性验证。',
    stage: '当前项目 · 第 3 阶段', pct: 68, ring: 72, ringTitle: '节奏正合适', ringDesc: '再完成 2 项，就能达成本周目标。',
    stats: ['18', '3', '2'], note: '已切换到《产品设计冲刺》，今日任务与进度已更新。'
  },
  data: {
    title: '数据故事', desc: '把一组学习行为数据整理成三幕式可视化故事，练习从洞察到表达的结构化叙事。',
    stage: '当前项目 · 第 2 阶段', pct: 45, ring: 54, ringTitle: '稳步推进中', ringDesc: '本周还有 3 项任务，先完成数据清洗。',
    stats: ['9', '2', '1'], note: '已切换到《数据故事》，今日任务与进度已更新。'
  },
  portfolio: {
    title: '作品集整理', desc: '归档项目过程、复盘与视觉成果，形成可分享的个人作品集首页与案例页。',
    stage: '当前项目 · 第 1 阶段', pct: 24, ring: 38, ringTitle: '刚刚起步', ringDesc: '先完成案例结构梳理，再补充过程截图。',
    stats: ['4', '1', '0'], note: '已切换到《作品集整理》，今日任务与进度已更新。'
  }
};

function setRing(value: number, sub?: string): void {
  const ring = $id('studyRing');
  ring.setAttribute('value', String(value));
  if (sub) ring.setAttribute('sub', sub);
  const title = $id('ringTitle');
  const desc = $id('ringDesc');
  if (value >= 88) { title.textContent = '目标近在眼前'; desc.textContent = '保持节奏，本周目标就要达成啦。'; }
  else if (value >= 65) { title.textContent = '节奏正合适'; desc.textContent = '再完成几项，就能达成本周目标。'; }
  else { title.textContent = '稳步推进中'; desc.textContent = '从最重要的一项开始，慢慢积累进度。'; }
}

function applyProject(key: string): void {
  const p = PROJECTS[key] || PROJECTS.sprint;
  $id('projectTitle').textContent = p.title;
  $id('projectDesc').textContent = p.desc;
  $id('projectPct').textContent = String(p.pct);
  $id('stageBadge').textContent = p.stage;
  $id('projectProgress').setAttribute('value', String(p.pct));
  $id('studyRing').setAttribute('value', String(p.ring));
  $id('studyRing').setAttribute('sub', '本周 6/8 项');
  $id('ringTitle').textContent = p.ringTitle;
  $id('ringDesc').textContent = p.ringDesc;
  $id('statDone').textContent = p.stats[0];
  $id('statActive').textContent = p.stats[1];
  $id('statOverdue').textContent = p.stats[2];
  showToast(toastHost, { title: p.note, tone: 'success', duration: 2800 });
}

const projectSelect = $id<SelectEl>('projectSelect');
projectSelect.addEventListener('lilac-change', (event) => {
  const detail = (event as CustomEvent<{ value: string }>).detail;
  if (detail?.value) applyProject(detail.value);
});

/* ---------- 任务列表：勾选、计数与进度联动 ---------- */
const taskList = $id('taskList');
const taskCount = $id('taskCount');

function visibleTasks(): HTMLElement[] {
  return Array.from(taskList.querySelectorAll<HTMLElement>('lilac-task-item')).filter((el) => !el.hidden && !el.classList.contains('search-hidden'));
}

function updateTaskStats(notify = false): void {
  const tasks = visibleTasks();
  const done = tasks.filter((t) => t.getAttribute('status') === 'done' || t.hasAttribute('checked')).length;
  const total = tasks.length;
  taskCount.textContent = `${done}/${total} 完成`;
  taskCount.setAttribute('tone', done === total && total > 0 ? 'success' : 'info');
  if (notify) {
    const ringValue = total ? Math.min(100, 50 + Math.round((done / total) * 55)) : 50;
    setRing(ringValue, `今日 ${done}/${total} 项`);
  }
}

taskList.addEventListener('lilac-task-change', (event) => {
  const detail = (event as CustomEvent<{ done: boolean; title: string }>).detail;
  updateTaskStats(true);
  if (detail) {
    showToast(toastHost, {
      title: detail.done ? `已完成：${detail.title}` : `已恢复为待办：${detail.title}`,
      message: detail.done ? '今天的进度又向前一步。' : '可以稍后继续，截止日期保持不变。',
      tone: detail.done ? 'success' : 'info',
      duration: 2600
    });
  }
});

/* 搜索过滤当前可见任务 */
const searchEl = $id<KitInput>('globalSearch');
const searchEmpty = $id('searchEmpty');
searchEl.addEventListener('lilac-input', (event) => {
  const query = ((event as CustomEvent<{ value: string }>).detail?.value ?? searchEl.value ?? '').trim().toLowerCase();
  let matches = 0;
  Array.from(taskList.querySelectorAll<HTMLElement>('lilac-task-item')).forEach((el) => {
    if (el.hidden) return;
    const text = `${el.getAttribute('title') || ''} ${el.getAttribute('tag') || ''} ${el.getAttribute('meta') || ''}`.toLowerCase();
    const hit = !query || text.includes(query);
    el.classList.toggle('search-hidden', !hit);
    if (hit) matches += 1;
  });
  searchEmpty.hidden = !(query && matches === 0);
  searchEmpty.textContent = query && matches === 0 ? `没有找到匹配“${query}”的任务，试试更短的关键词或清除搜索。` : '';
});

/* 超多数据/长内容/默认切换时复位搜索与计数 */
window.addEventListener('lilac-preview-state', (event) => {
  const state = (event as CustomEvent<{ state: string }>).detail.state;
  searchEl.value = '';
  taskList.querySelectorAll('.search-hidden').forEach((el) => el.classList.remove('search-hidden'));
  searchEmpty.hidden = true;
  updateTaskStats(false);
  updateAllTasksLabel(state);
  const weekEyebrow = document.querySelector<HTMLElement>('.week-focus .lilac-eyebrow');
  if (weekEyebrow && state === 'default') weekEyebrow.textContent = '周三 · 12月23日';
});

/* ---------- 新建任务 Modal ---------- */
const modal = $id('taskModal') as HTMLElement & { show: () => void; close: (r?: string) => void };
const taskTitle = $id<KitInput>('taskTitle');
const taskNote = $id<KitInput>('taskNote');
const taskPriority = $id<SelectEl>('taskPriority');
const taskProject = $id<SelectEl>('taskProject');
const taskDue = $id<KitInput>('taskDue');
const saveTask = $id('saveTask');

$id('newTaskBtn').addEventListener('click', () => {
  taskTitle.removeAttribute('error');
  modal.show();
  window.setTimeout(() => taskTitle.focus?.(), 80);
});
$id('cancelTask').addEventListener('click', () => modal.close('cancel'));
taskTitle.addEventListener('lilac-input', () => taskTitle.removeAttribute('error'));
$id('taskForm').addEventListener('keydown', (event) => {
  const ke = event as KeyboardEvent;
  if (ke.key === 'Enter' && (ke.target as HTMLElement)?.tagName !== 'LILAC-TEXTAREA') {
    ke.preventDefault();
    saveTask.click();
  }
});

const PRIORITY_LABEL: Record<string, string> = { low: '低优先级', medium: '中优先级', high: '高优先级' };

saveTask.addEventListener('click', () => {
  const title = (taskTitle.value || '').trim();
  if (!title) {
    taskTitle.setAttribute('error', '请填写任务标题（1–60 个字）');
    taskTitle.focus?.();
    return;
  }
  if (title.length > 60) {
    taskTitle.setAttribute('error', '任务标题最多 60 个字');
    taskTitle.focus?.();
    return;
  }
  saveTask.setAttribute('loading', '');
  window.setTimeout(() => {
    const item = document.createElement('lilac-task-item') as HTMLElement;
    const priority = taskPriority.value || 'medium';
    item.setAttribute('title', title);
    item.setAttribute('meta', `刚刚 · ${taskNote.value ? '含说明' : '快速添加'} · 预计 25 分钟`);
    item.setAttribute('due', taskDue.value || '今天');
    item.setAttribute('status', 'pending');
    item.setAttribute('priority', priority);
    item.setAttribute('tag', PRIORITY_LABEL[priority] || '新任务');
    item.setAttribute('data-new', 'true');
    taskList.prepend(item);
    hydrateIcons(item);
    saveTask.removeAttribute('loading');
    modal.close('saved');
    taskTitle.value = '';
    taskNote.value = '';
    taskTitle.removeAttribute('error');
    updateTaskStats(true);
    showToast(toastHost, {
      title: '任务已添加，已加入今日计划。',
      message: `“${title}” · ${PRIORITY_LABEL[priority] || '中优先级'}`,
      tone: 'success', duration: 3600
    });
  }, 420);
});

/* ---------- 其他交互 ---------- */
const ring = $id('studyRing');
$id('continueProjectBtn').addEventListener('click', (event) => {
  const btn = event.currentTarget as HTMLElement;
  btn.setAttribute('loading', '');
  window.setTimeout(() => {
    btn.removeAttribute('loading');
    showToast(toastHost, { title: '已进入《用户洞察》下一节：访谈提纲怎么写。', message: '预计 8 分钟，学完记得回来打卡。', tone: 'info', duration: 3200 });
  }, 420);
});

$id('viewPlanBtn').addEventListener('click', () => { window.location.href = '../learning-plan/index.html'; });

const weekFocus = $id('weekFocus');
const weekEyebrow = document.querySelector<HTMLElement>('.week-focus .lilac-eyebrow');
const WEEK_PLAN: Record<string, { day: string; focus: string }> = {
  '2026-12-21': { day: '周一 · 12月21日', focus: '用户访谈复盘 · 30 分钟' },
  '2026-12-22': { day: '周二 · 12月22日', focus: '信息架构卡片整理 · 35 分钟' },
  '2026-12-23': { day: '周三 · 12月23日', focus: '信息架构草图 · 45 分钟' },
  '2026-12-24': { day: '周四 · 12月24日', focus: '可用性测试脚本 · 40 分钟' },
  '2026-12-25': { day: '周五 · 12月25日', focus: '用户测试招募 · 20 分钟' },
  '2026-12-26': { day: '周六 · 12月26日', focus: '本周复盘 · 25 分钟' },
  '2026-12-27': { day: '周日 · 12月27日', focus: '休息与下周规划 · 20 分钟' }
};
$id('weekStrip').addEventListener('lilac-date-select', (event) => {
  const date = (event as CustomEvent<{ date: string }>).detail.date;
  const info = WEEK_PLAN[date];
  if (!info) return;
  if (weekEyebrow) weekEyebrow.textContent = info.day;
  weekFocus.textContent = info.focus;
  showToast(toastHost, { title: `已切换到 ${info.day}`, message: `当天重点：${info.focus}`, tone: 'info', duration: 2400 });
});

const joinMeeting = $id('joinMeeting');
let joined = false;
joinMeeting.addEventListener('click', () => {
  if (joined) { showToast(toastHost, { title: '这场会议已在你的日历中。', tone: 'info', duration: 2000 }); return; }
  joinMeeting.setAttribute('loading', '');
  window.setTimeout(() => {
    joinMeeting.removeAttribute('loading');
    joinMeeting.setAttribute('selected', '');
    joinMeeting.textContent = '已加入日历';
    joined = true;
    showToast(toastHost, { title: '已加入日历：信息架构评审', message: '今天 14:00–14:45 · 线上会议室 A，开始前 10 分钟提醒你。', tone: 'success', duration: 3400 });
  }, 460);
});

setupNotifications($id('notifBtn'), [
  { title: '作业已评阅', message: '《用户洞察》作业得分 92，评语：访谈摘录很有画面感。', time: '10:20 · 今天', tone: 'success' },
  { title: '信息架构评审即将开始', message: '“信息架构评审”将在 30 分钟后开始，点击查看会议详情。', time: '13:30 · 今天', tone: 'warning' },
  { title: '可用性测试脚本待确认', message: '林夏提交了可用性测试脚本，等你确认后进入执行。', time: '昨天 · 18:40', tone: 'info' }
]);

const floatNote = $id('floatNote');
$id('closeFloatNote').addEventListener('click', () => {
  floatNote.classList.add('is-hidden');
  showToast(toastHost, {
    title: '已收起作业评阅提醒', tone: 'info', duration: 3600, actionLabel: '撤销',
    onAction: () => { floatNote.classList.remove('is-hidden'); }
  });
});

$id('projectMoreBtn').addEventListener('click', () => showToast(toastHost, { title: '项目操作', message: '重命名项目、归档与成员设置将在完整产品中提供。', tone: 'info', duration: 2400 }));
$id('taskMoreBtn').addEventListener('click', () => showToast(toastHost, { title: '任务排序：优先展示高优先级与今日截止。', tone: 'info', duration: 2200 }));

const allTasksBtn = $id('allTasksBtn');
function updateAllTasksLabel(state: string): void {
  allTasksBtn.innerHTML = state === 'many-items'
    ? '收起多余任务 <span data-icon="chevron-up" data-size="14"></span>'
    : '查看全部 12 项 <span data-icon="arrow-right" data-size="14"></span>';
  hydrateIcons(allTasksBtn);
}
allTasksBtn.addEventListener('click', () => {
  if (preview.getState() === 'many-items') {
    preview.setState('default');
    showToast(toastHost, { title: '已收起多余任务，保留今日优先的 5 项。', tone: 'info', duration: 2200 });
  } else {
    preview.setState('many-items');
    showToast(toastHost, { title: '已展开全部 12 项今日任务。', tone: 'info', duration: 2200 });
  }
});

/* 初始化 */
updateTaskStats(false);
updateAllTasksLabel(preview.getState());
window.setTimeout(() => { ring.classList.add('is-ready'); }, 60);
