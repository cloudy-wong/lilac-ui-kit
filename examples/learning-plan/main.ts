import '../../src/index';
import { setupPreview, showToast, hydrateIcons } from '../shared/preview';
import { setupNotifications } from '../shared/notifications';
import './styles.css';

type KitInput = HTMLElement & { value: string };
type SelectEl = HTMLElement & { value: string };

const preview = setupPreview('learning-plan', '学习计划');
const $id = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const toastHost = $id('toastStack');
const SPECIAL = new Set(['loading', 'empty', 'error', 'no-permission']);

/* ---------- 底部工具条与新计划抽屉 ---------- */
const toolbar = $id('planToolbar');
const drawer = $id('planDrawer') as HTMLElement & { show: () => void; close: (reason?: string) => void };
const planTitle = $id<KitInput>('planTitle');
const planNote = $id<KitInput>('planNote');
const planType = $id<SelectEl>('planType');
const planDate = $id<KitInput>('planDate');
const savePlan = $id('savePlan');
const pathList = $id('pathList');
let drawerOpener: HTMLElement | null = null;

function openDrawer(opener: HTMLElement): void {
  drawerOpener = opener;
  planTitle.removeAttribute('error');
  drawer.show();
  window.setTimeout(() => planTitle.focus?.(), 80);
}

$id('addPlanTop').addEventListener('click', (e) => openDrawer(e.currentTarget as HTMLElement));
$id('addPlanBtn').addEventListener('click', (e) => openDrawer(e.currentTarget as HTMLElement));
$id('cancelPlan').addEventListener('click', () => drawer.close('cancel'));
planTitle.addEventListener('lilac-input', () => planTitle.removeAttribute('error'));
$id('planForm').addEventListener('keydown', (event) => {
  const ke = event as KeyboardEvent;
  if (ke.key === 'Enter' && (ke.target as HTMLElement)?.tagName !== 'LILAC-TEXTAREA') {
    ke.preventDefault();
    savePlan.click();
  }
});

const TYPE_LABEL: Record<string, string> = { lesson: '课程学习', task: '实践任务', review: '复盘整理' };
const TYPE_TONE: Record<string, { tone: string; icon: string }> = {
  lesson: { tone: 'blue', icon: 'book' }, task: { tone: 'violet', icon: 'edit' }, review: { tone: 'pink', icon: 'refresh' }
};

function prettyDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!m) return '本周';
  return `${Number(m[2])}月${Number(m[3])}日`;
}

savePlan.addEventListener('click', () => {
  const title = (planTitle.value || '').trim();
  if (!title) {
    planTitle.setAttribute('error', '请填写计划标题（1–60 个字）');
    planTitle.focus?.();
    return;
  }
  savePlan.setAttribute('loading', '');
  window.setTimeout(() => {
    const type = planType.value || 'lesson';
    const meta = TYPE_TONE[type] || TYPE_TONE.lesson;
    const dateText = prettyDate(planDate.value || '2026-12-24');
    const note = (planNote.value || '').trim() || '按自己的节奏完成这一步，记得回来打卡。';
    const li = document.createElement('li');
    li.className = 'node node-enter';
    li.innerHTML = `<div class="node-rail" aria-hidden="true"><span class="node-dot"><span data-icon="${meta.icon}" data-size="15"></span></span></div>
      <div class="node-card-wrap tilt-l">
        <lilac-card class="node-card" padding="md">
          <div class="node-top"><div class="chip-row"><lilac-badge tone="info">待开始</lilac-badge><lilac-badge tone="violet">${TYPE_LABEL[type] || '学习计划'}</lilac-badge><lilac-badge tone="yellow">新加入</lilac-badge></div><span class="node-date"><span data-icon="calendar" data-size="14"></span>${dateText}</span></div>
          <h3 class="node-title"></h3>
          <p class="node-desc"></p>
          <div class="node-foot"><span class="node-meta">刚刚添加到本周路径</span><button class="text-link" type="button" data-node-action="查看新计划"><span>查看计划</span> <span data-icon="arrow-right" data-size="14"></span></button></div>
        </lilac-card>
      </div>`;
    li.querySelector('.node-title')!.textContent = title;
    li.querySelector('.node-desc')!.textContent = note;
    li.style.setProperty('--node-index', '3');
    hydrateIcons(li);
    const anchor = pathList.querySelector('[data-only="long"]');
    pathList.insertBefore(li, anchor || null);
    savePlan.removeAttribute('loading');
    drawer.close('saved');
    planTitle.value = '';
    planNote.value = '';
    planTitle.removeAttribute('error');
    if (pathList.dataset.range === 'day') {
      showToast(toastHost, { title: '计划已添加', message: '当前为今日视图，切换到“本周”即可看到新节点。', tone: 'success', duration: 3600 });
    } else {
      showToast(toastHost, { title: '计划已添加，已排入本周路径。', message: `“${title}” · ${dateText} · ${TYPE_LABEL[type] || '学习计划'}`, tone: 'success', duration: 3600 });
    }
  }, 440);
});

/* ---------- 搜索与视图 ---------- */
const pathEmpty = $id('planSearchEmpty');
const planSearchInput = $id<HTMLInputElement>('planSearch');
planSearchInput.addEventListener('input', () => {
  const q = (planSearchInput.value || '').trim().toLowerCase();
  let shown = 0;
  pathList.querySelectorAll<HTMLElement>('.node').forEach((node) => {
    if (node.hidden) { node.classList.remove('search-hidden'); return; }
    const text = (node.textContent || '').toLowerCase();
    const hit = !q || text.includes(q);
    node.classList.toggle('search-hidden', !hit);
    if (hit) shown += 1;
  });
  pathEmpty.hidden = !(q && shown === 0);
  pathEmpty.textContent = q && shown === 0 ? `没有找到匹配“${q}”的计划节点，试试“信息架构”或“复盘”。` : '';
});

$id('planRange').addEventListener('lilac-change', (event) => {
  const value = (event as CustomEvent<{ value: string; label: string }>).detail?.value || 'week';
  pathList.dataset.range = value;
  if (value === 'day') {
    showToast(toastHost, { title: '已切换到今日视图', message: '当前只聚焦进行中的「信息架构」节点。', tone: 'info', duration: 2400 });
  } else {
    showToast(toastHost, { title: '已切换到本周视图', message: '显示全部计划节点与完成进度。', tone: 'info', duration: 2200 });
  }
});

/* ---------- 专注计时 ---------- */
const focusBtn = $id('focusBtn');
const focusLabel = $id('focusLabel');
let remaining = 25 * 60;
let focusTimer = 0;
let focusRunning = false;
let hasStarted = false;
function renderFocus(): void {
  const m = String(Math.floor(remaining / 60)).padStart(2, '0');
  const s = String(remaining % 60).padStart(2, '0');
  const prefix = focusRunning ? '暂停' : hasStarted ? '继续' : '专注';
  focusLabel.textContent = remaining <= 0 ? '专注完成' : `${prefix} ${m}:${s}`;
  const startIcon = focusBtn.querySelector<HTMLElement>('[slot="start"]');
  if (startIcon) {
    startIcon.dataset.icon = focusRunning ? 'pause' : 'timer';
    delete startIcon.dataset.iconReady;
    hydrateIcons(focusBtn);
  }
}
focusBtn.addEventListener('click', () => {
  if (remaining <= 0) { remaining = 25 * 60; hasStarted = false; renderFocus(); return; }
  if (focusRunning) {
    window.clearInterval(focusTimer);
    focusRunning = false;
    renderFocus();
    showToast(toastHost, { title: '专注计时已暂停', message: '休息一下，准备好再继续。', tone: 'info', duration: 2000 });
    return;
  }
  focusRunning = true;
  hasStarted = true;
  renderFocus();
  showToast(toastHost, { title: '专注计时开始：25:00', message: '先完成一个小步骤，结束后回来勾选计划。', tone: 'success', duration: 2400 });
  focusTimer = window.setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      remaining = 0;
      focusRunning = false;
      window.clearInterval(focusTimer);
      renderFocus();
      showToast(toastHost, { title: '专注完成，做得不错！', message: '起来走走，喝口水，再决定下一步。', tone: 'success', duration: 3600 });
    } else renderFocus();
  }, 1000);
});
window.addEventListener('beforeunload', () => window.clearInterval(focusTimer));

$id('sortPlanBtn').addEventListener('click', () => {
  pathList.querySelectorAll('.node-enter').forEach((n) => n.classList.remove('node-enter'));
  void pathList.offsetWidth;
  pathList.querySelectorAll('.node').forEach((n) => n.classList.add('node-enter'));
  showToast(toastHost, { title: '已按本周节奏重新排序', message: '当前节点优先，待开始节点按日期从近到远排列。', tone: 'info', duration: 2400 });
});

/* 节点内动作与继续学习 */
pathList.addEventListener('click', (event) => {
  const btn = (event.target as HTMLElement).closest<HTMLElement>('[data-node-action]');
  if (btn) showToast(toastHost, { title: `已打开：${btn.dataset.nodeAction}`, message: '示例中为演示跳转，完整产品会展开对应阶段内容。', tone: 'info', duration: 2400 });
});
const continueNode = $id('continueNode');
continueNode.addEventListener('click', () => {
  if (continueNode.hasAttribute('loading')) return;
  continueNode.setAttribute('loading', '');
  window.setTimeout(() => {
    continueNode.removeAttribute('loading');
    showToast(toastHost, { title: '已进入《信息架构》学习', message: '下一步：完成卡片分类（约 20 分钟）。', tone: 'success', duration: 3200 });
  }, 420);
});

/* ---------- 事件流：未读数、已读、关闭与撤销 ---------- */
const eventList = $id('eventList');
const eventCount = $id('eventCount');
const markAllBtn = $id('markAllRead') as HTMLElement & { disabled?: boolean };

function itemEls(): HTMLElement[] {
  return Array.from(eventList.querySelectorAll<HTMLElement>('lilac-notification-item')).filter((el) => !el.hidden);
}
function updateUnread(): void {
  const unread = itemEls().filter((el) => el.hasAttribute('unread')).length;
  eventCount.textContent = unread > 0 ? `${unread} 条未读` : '全部已读';
  eventCount.setAttribute('tone', unread > 0 ? 'info' : 'success');
  eventCount.toggleAttribute('dot', unread > 0);
  markAllBtn.toggleAttribute('disabled', unread === 0);
  markAllBtn.setAttribute('aria-disabled', unread === 0 ? 'true' : 'false');
}
eventList.addEventListener('lilac-notification-read', () => window.setTimeout(updateUnread, 0));
eventList.addEventListener('lilac-notification-dismissed', (event) => {
  const item = event.currentTarget === eventList ? (event.target as HTMLElement) : null;
  if (!item) return;
  const title = (event as CustomEvent<{ title?: string }>).detail?.title || '通知';
  const wasUnread = item.hasAttribute('unread');
  const index = Array.from(eventList.children).indexOf(item);
  const template = item.outerHTML;
  item.remove();
  updateUnread();
  showToast(toastHost, {
    title: '通知已收起', message: `“${title}”已从事件流移除。`, tone: 'info', duration: 5200, actionLabel: '撤销',
    onAction: () => {
      const wrap = document.createElement('div');
      wrap.innerHTML = template;
      const restored = wrap.firstElementChild as HTMLElement;
      restored.removeAttribute('hidden');
      if (wasUnread) restored.setAttribute('unread', ''); else restored.removeAttribute('unread');
      const shadowItem = restored.shadowRoot?.querySelector('.item');
      shadowItem?.removeAttribute('data-closing');
      eventList.insertBefore(restored, eventList.children[index] || null);
      window.setTimeout(updateUnread, 0);
    }
  });
});

markAllBtn.addEventListener('click', () => {
  const unread = itemEls().filter((el) => el.hasAttribute('unread'));
  if (unread.length === 0) return;
  unread.forEach((el) => el.removeAttribute('unread'));
  window.setTimeout(updateUnread, 0);
  showToast(toastHost, { title: '已全部标为已读。', message: `共处理了 ${unread.length} 条未读事件。`, tone: 'success', duration: 2600 });
});

let eventSeq = 0;
$id('addEventBtn').addEventListener('click', () => {
  eventSeq += 1;
  const item = document.createElement('lilac-notification-item');
  item.setAttribute('unread', '');
  item.setAttribute('dismissible', '');
  item.setAttribute('tone', 'info');
  item.setAttribute('title', '已添加自定义事件');
  item.setAttribute('message', '提醒：今晚 21:00 留 15 分钟整理信息架构卡片。');
  item.setAttribute('time', '刚刚');
  eventList.prepend(item);
  hydrateIcons(item);
  updateUnread();
  showToast(toastHost, { title: '事件已添加到本周事件流。', message: '今晚 21:00 · 整理信息架构卡片 · 15 分钟', tone: 'success', duration: 3000 });
});

$id('challengeCard').addEventListener('lilac-upgrade-click', () => {
  showToast(toastHost, { title: '每周挑战：节奏大师', message: '再完成 2 个节点即可点亮贴纸，当前进度 1/3。', tone: 'info', duration: 3200 });
});
setupNotifications($id('planNotif'), [
  { title: '直播即将开始', message: '“信息架构工作坊”将在 15 分钟后开始，点击进入直播间。', time: '19:00 · 今天', tone: 'info' },
  { title: '任务即将截止', message: '《第 3 章测验》将在周五 23:59 截止，预计还需要 30 分钟。', time: '周五 · 23:59', tone: 'warning' },
  { title: '阶段作业已评阅', message: '《用户洞察》作业得分 92，评语：访谈摘录很有画面感。', time: '10:20 · 今天', tone: 'success' }
]);

window.addEventListener('lilac-preview-state', (event) => {
  const state = (event as CustomEvent<{ state: string }>).detail.state;
  toolbar.hidden = SPECIAL.has(state);
  planSearchInput.value = '';
  pathList.querySelectorAll('.node').forEach((n) => n.classList.remove('search-hidden'));
  pathEmpty.hidden = true;
  if (state === 'empty') {
    planTitle.value = '';
    planNote.value = '';
  }
  window.setTimeout(updateUnread, 0);
});

toolbar.hidden = SPECIAL.has(preview.getState());
updateUnread();
renderFocus();
