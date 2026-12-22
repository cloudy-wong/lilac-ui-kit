import '../../src/index';
import { setupPreview, showToast, hydrateIcons } from '../shared/preview';
import { setupNotifications } from '../shared/notifications';
import './styles.css';

type KitInput = HTMLElement & { value: string };
type Course = { title: string; chapter: string; lesson: string; meta: string; pct: number; done: number; total: number; minutes: number; label: string; chapterLabel: string; note: string };

const COURSES: Record<string, Course> = {
  sprint: { title: '产品设计冲刺', chapter: '第 3 章', lesson: '访谈提纲怎么写', meta: '第 3 章 · 8/12 节', pct: 72, done: 8, total: 12, minutes: 8, label: '产品设计冲刺 · 用户洞察', chapterLabel: '继续学习 · 第 3 章', note: '继续课程后，先读 8 分钟的访谈提纲指南。' },
  data: { title: '数据故事', chapter: '第 2 章', lesson: '找到图表里的主角', meta: '第 2 章 · 6/14 节', pct: 45, done: 6, total: 14, minutes: 12, label: '数据故事 · 从数据到叙事', chapterLabel: '继续学习 · 第 2 章', note: '这一节会把一张普通折线图改写成三幕式故事。' },
  research: { title: '用户研究实战', chapter: '第 2 章', lesson: '从访谈记录到洞察卡片', meta: '第 2 章 · 3/8 节', pct: 30, done: 3, total: 8, minutes: 10, label: '用户研究实战 · 洞察提炼', chapterLabel: '继续学习 · 第 2 章', note: '准备好上一节的访谈摘录，这一节会直接用到。' },
  story: { title: '叙事与表达', chapter: '第 1 章', lesson: '用三段式讲清一个项目', meta: '第 1 章 · 2/10 节', pct: 20, done: 2, total: 10, minutes: 9, label: '叙事与表达 · 项目叙事', chapterLabel: '继续学习 · 第 1 章', note: '学完可以顺手更新作品集里的项目摘要。' },
  metrics: { title: '学习指标入门', chapter: '第 1 章', lesson: '完成率之外，还要看什么', meta: '第 1 章 · 1/6 节', pct: 16, done: 1, total: 6, minutes: 11, label: '学习指标入门 · 学习健康度', chapterLabel: '继续学习 · 第 1 章', note: '用三个指标判断学习节奏是否可持续。' },
  writing: { title: '研究写作工坊', chapter: '第 2 章', lesson: '把观察写成可验证的洞察', meta: '第 2 章 · 4/9 节', pct: 44, done: 4, total: 9, minutes: 10, label: '研究写作工坊 · 洞察表达', chapterLabel: '继续学习 · 第 2 章', note: '这一节附有 3 个改写练习。' },
  facilitation: { title: '工作坊引导', chapter: '第 1 章', lesson: '开场 5 分钟建立安全感', meta: '第 1 章 · 2/8 节', pct: 25, done: 2, total: 8, minutes: 7, label: '工作坊引导 · 开场设计', chapterLabel: '继续学习 · 第 1 章', note: '适合下次小组评审前快速复习。' },
  prototype: { title: '原型与可用性测试', chapter: '第 1 章', lesson: '先测任务，不测喜好', meta: '第 1 章 · 1/7 节', pct: 14, done: 1, total: 7, minutes: 12, label: '原型与可用性测试 · 任务设计', chapterLabel: '继续学习 · 第 1 章', note: '把“你喜欢吗”换成可观察的任务。' },
  longcourse: { title: '跨学科用户研究、信息架构与数据叙事综合实践专题课程（超长标题压测）', chapter: '第 12 章', lesson: '综合实践：从研究到展示', meta: '第 12 章 · 28/40 节 · 预计还需 6 小时 40 分钟', pct: 62, done: 28, total: 40, minutes: 15, label: '跨学科综合实践 · 第 12 章', chapterLabel: '继续学习 · 第 12 章', note: '这是用于验证超长课程名的压力测试条目。' }
};

const preview = setupPreview('learning-home', '课程首页');
const $id = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const toastHost = $id('toastStack');
const heroTitle = $id('heroTitle');
let currentKey = 'sprint';

function applyCourse(key: string): void {
  const c = COURSES[key] || COURSES.sprint;
  currentKey = key in COURSES ? key : 'sprint';
  $id('heroChapter').textContent = c.chapterLabel;
  $id('heroCourse').textContent = c.label;
  $id('heroNext').textContent = `下一节：${c.lesson} · ${c.minutes} 分钟`;
  const ring = $id('homeRing');
  ring.setAttribute('value', String(c.pct));
  ring.setAttribute('sub', `${c.chapter} · ${c.done}/${c.total} 节`);
  $id('wpTitle').textContent = `${c.title} 已学 ${c.pct}%`;
  $id('wpDesc').textContent = c.note;
  document.querySelectorAll<HTMLButtonElement>('.course-row').forEach((row) => {
    const active = row.dataset.course === currentKey;
    row.classList.toggle('is-active', active);
    if (active) row.setAttribute('aria-current', 'true'); else row.removeAttribute('aria-current');
  });
}

const courseList = $id('courseList');
courseList.addEventListener('click', (event) => {
  const row = (event.target as HTMLElement).closest<HTMLButtonElement>('.course-row');
  if (!row || !row.dataset.course) return;
  if (row.dataset.course === currentKey) {
    showToast(toastHost, { title: `正在学习《${COURSES[currentKey].title}》`, message: `下一节：${COURSES[currentKey].lesson} · ${COURSES[currentKey].minutes} 分钟`, tone: 'info', duration: 2400 });
    return;
  }
  applyCourse(row.dataset.course);
  const c = COURSES[currentKey];
  heroTitle.focus?.();
  showToast(toastHost, { title: `已切换到《${c.title}》`, message: `下一节：${c.lesson} · ${c.minutes} 分钟`, tone: 'success', duration: 2800 });
});

/* 继续学习 */
const continueBtn = $id('continueBtn');
continueBtn.addEventListener('click', () => {
  if (continueBtn.hasAttribute('loading')) return;
  continueBtn.setAttribute('loading', '');
  window.setTimeout(() => {
    continueBtn.removeAttribute('loading');
    const c = COURSES[currentKey] || COURSES.sprint;
    showToast(toastHost, { title: `已打开：${c.title} · ${c.lesson}`, message: `预计 ${c.minutes} 分钟，完成后回来勾选今日任务。`, tone: 'success', duration: 3200 });
  }, 420);
});

$id('syllabusBtn').addEventListener('click', () => {
  showToast(toastHost, { title: '课程大纲', message: '共 6 章 · 24 节，你已完成 72%，下一节位于第 3 章。', tone: 'info', duration: 3000 });
});

/* 推荐课程加入 */
const joinBtn = $id('joinCourseBtn');
const recommendCard = $id('recommendCard');
let joined = false;
joinBtn.addEventListener('click', () => {
  if (joined) {
    showToast(toastHost, { title: '已加入《研究的方法》，继续第 1 节吧。', message: '第 1 节：研究问题从哪里来 · 10 分钟', tone: 'info', duration: 2600 });
    return;
  }
  joinBtn.setAttribute('loading', '');
  window.setTimeout(() => {
    joinBtn.removeAttribute('loading');
    joined = true;
    recommendCard.setAttribute('status', 'enrolled');
    recommendCard.setAttribute('progress', '0');
    joinBtn.textContent = '继续学习';
    joinBtn.setAttribute('variant', 'soft');
    showToast(toastHost, { title: '已加入《研究的方法》', message: '课程已同步到右侧课程列表，开始你的第一节吧。', tone: 'success', duration: 3200 });
  }, 460);
});

/* 周日期条 */
const weekNotes: Record<string, string> = {
  '2026-12-21': '周一 · 用户洞察第 3 章已更新，适合先看 8 分钟导读。',
  '2026-12-22': '周二 · 今晚 20:00 有直播答疑「访谈问题怎么问」。',
  '2026-12-23': '周三 · 推荐完成《访谈提纲怎么写》并做 1 次练习。',
  '2026-12-24': '周四 · 信息架构工作坊 19:00 开始，记得提前加入日程。',
  '2026-12-25': '周五 · 本周复盘日，回看笔记并整理 1 张洞察卡。',
  '2026-12-26': '周六 · 轻松阅读日，推荐《把访谈写成故事》。',
  '2026-12-27': '周日 · 留一点时间给下周计划，别把节奏排太满。'
};
$id('homeWeek').addEventListener('lilac-date-select', (event) => {
  const date = (event as CustomEvent<{ date: string }>).detail.date;
  const note = weekNotes[date] || weekNotes['2026-12-22'];
  const parts = note.split(' · ');
  $id('homeWeekNote').innerHTML = `<span data-icon="calendar" data-size="15"></span><span>${parts[0]} · ${parts[1]}</span>`;
  hydrateIcons($id('homeWeekNote'));
  showToast(toastHost, { title: `已选择 ${parts[0]}`, message: parts[1], tone: 'info', duration: 2400 });
});

/* 搜索过滤课程 */
const searchEl = $id<KitInput>('homeSearch');
const searchEmpty = $id('courseSearchEmpty');
searchEl.addEventListener('lilac-input', (event) => {
  const q = ((event as CustomEvent<{ value: string }>).detail?.value ?? '').trim().toLowerCase();
  let matches = 0;
  courseList.querySelectorAll<HTMLElement>('li').forEach((li) => {
    if (li.hidden) return;
    const row = li.querySelector<HTMLElement>('.course-row');
    const text = (row?.textContent || '').toLowerCase();
    const hit = !q || text.includes(q);
    li.classList.toggle('search-hidden', !hit);
    if (hit) matches += 1;
  });
  searchEmpty.hidden = !(q && matches === 0);
  searchEmpty.textContent = q && matches === 0 ? `没有找到匹配“${q}”的课程，试试“研究”或“数据”。` : '';
});

/* 文章 / 专注 / 通知 */
document.querySelectorAll<HTMLButtonElement>('.article-open').forEach((btn) => {
  btn.addEventListener('click', () => {
    showToast(toastHost, { title: `正在打开：${btn.dataset.article}`, message: '示例中为演示跳转，完整产品会进入阅读器。', tone: 'info', duration: 2400 });
  });
});
$id('allArticlesBtn').addEventListener('click', () => showToast(toastHost, { title: '文章库', message: '共 24 篇学习笔记，当前展示与你最近课程最相关的 2 篇。', tone: 'info', duration: 2400 }));
setupNotifications($id('homeNotif'), [
  { title: '直播答疑今晚开始', message: '今晚 20:00 直播答疑「访谈问题怎么问」，记得提前准备问题。', time: '昨天 · 20:00', tone: 'warning' },
  { title: '作业已评阅', message: '你的作业《访谈提纲》已评阅，得分 90。', time: '昨天 · 16:30', tone: 'success' }
]);

const focusBtn = $id('startFocusBtn');
let focusing = false;
focusBtn.addEventListener('click', () => {
  focusing = !focusing;
  focusBtn.innerHTML = focusing ? '<span slot="start" data-icon="pause" data-size="15"></span>专注中 · 25:00' : '<span slot="start" data-icon="timer" data-size="16"></span>开始专注';
  hydrateIcons(focusBtn);
  showToast(toastHost, { title: focusing ? '专注计时开始：25:00' : '专注计时已暂停', message: focusing ? '先学 25 分钟，结束后回来勾选今日任务。' : '休息一下，准备好再继续。', tone: focusing ? 'success' : 'info', duration: 2400 });
});

/* 查看全部课程 */
const allCoursesBtn = $id('allCoursesBtn');
function updateCoursesLabel(state: string): void {
  allCoursesBtn.innerHTML = state === 'many-items'
    ? '收起额外课程 <span data-icon="chevron-up" data-size="14"></span>'
    : '查看全部 9 门课程 <span data-icon="arrow-right" data-size="14"></span>';
  hydrateIcons(allCoursesBtn);
}
allCoursesBtn.addEventListener('click', () => {
  if (preview.getState() === 'many-items') {
    preview.setState('default');
    showToast(toastHost, { title: '已收起额外课程，保留最近学习的 5 门。', tone: 'info', duration: 2200 });
  } else {
    preview.setState('many-items');
    showToast(toastHost, { title: '已展开全部 9 门课程。', tone: 'info', duration: 2200 });
  }
});

window.addEventListener('lilac-preview-state', (event) => {
  const state = (event as CustomEvent<{ state: string }>).detail.state;
  searchEl.value = '';
  courseList.querySelectorAll('.search-hidden').forEach((el) => el.classList.remove('search-hidden'));
  searchEmpty.hidden = true;
  updateCoursesLabel(state);
  if (state === 'default') {
    const note = weekNotes['2026-12-22'];
    const parts = note.split(' · ');
    $id('homeWeekNote').innerHTML = `<span data-icon="calendar" data-size="15"></span><span>${parts[0]} · ${parts[1]}</span>`;
    hydrateIcons($id('homeWeekNote'));
  }
});

applyCourse('sprint');
updateCoursesLabel(preview.getState());
