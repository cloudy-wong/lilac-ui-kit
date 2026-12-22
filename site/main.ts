import '../src/foundations/theme.css';
import '../src/foundations/reset.css';
import '../src/foundations/typography.css';
import '../src/motion/motion.css';
import '../examples/shared/base.css';
import './styles.css';
import '../src/index';
import { icon, type IconName } from '../src/core/icons';
import { THEMES, applyTheme, applyMode, applyMotionMode, initMotion, initTheme, initMode, currentMotionMode, isMode, type ThemeId, type ModeId } from '../src/utils/theme';

function hydrateIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-site-icon]').forEach((el) => {
    if (el.dataset.iconReady === '1') return;
    el.innerHTML = icon((el.dataset.siteIcon || 'sparkles') as IconName, Number(el.dataset.size || '20') || 20);
    el.dataset.iconReady = '1';
  });
}

hydrateIcons(document);
initMotion();
let theme = initTheme();
let mode: ModeId = initMode();
const statusEl = document.getElementById('demoStatus');
const toastHost = document.getElementById('siteToast');
const setStatus = (text: string) => { if (statusEl) statusEl.textContent = text; };

function siteToast(title: string, message?: string, tone: 'info' | 'success' | 'warning' | 'danger' = 'success'): void {
  if (!toastHost) return;
  const toast = document.createElement('lilac-toast');
  toast.setAttribute('tone', tone);
  toast.setAttribute('title', title);
  if (message) toast.setAttribute('message', message);
  toast.setAttribute('duration', '3600');
  toast.addEventListener('lilac-toast-closed', () => toast.remove(), { once: true });
  toastHost.prepend(toast);
  while (toastHost.children.length > 3) toastHost.lastElementChild?.remove();
}

const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-btn]'));
function syncThemeButtons(): void {
  themeButtons.forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.themeBtn === theme ? 'true' : 'false'));
}
function setTheme(next: ThemeId): void {
  theme = next;
  applyTheme(next, { persist: true, animate: true });
  syncThemeButtons();
}
themeButtons.forEach((btn) => btn.addEventListener('click', () => setTheme(btn.dataset.themeBtn as ThemeId)));
syncThemeButtons();

const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mode-btn]'));
function syncModeButtons(): void {
  modeButtons.forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.modeBtn === mode ? 'true' : 'false'));
}
function setMode(next: ModeId): void {
  mode = next;
  applyMode(next, { persist: true });
  syncModeButtons();
}
modeButtons.forEach((btn) => btn.addEventListener('click', () => {
  const next = btn.dataset.modeBtn;
  if (isMode(next)) setMode(next);
}));
document.addEventListener('lilac-mode-change', (event) => {
  const detail = (event as CustomEvent<{ mode: ModeId }>).detail;
  if (detail?.mode && detail.mode !== mode) { mode = detail.mode; syncModeButtons(); }
});
syncModeButtons();

/* 演示按钮：loading 结束后允许点击 */
const loadingBtn = document.getElementById('demoLoadingBtn');
window.setTimeout(() => {
  loadingBtn?.removeAttribute('loading');
  if (loadingBtn) loadingBtn.innerHTML = '保存计划';
}, 1500);

const grid = document.querySelector('.demo-grid');
grid?.addEventListener('lilac-button-press', (event) => {
  const target = event.target as HTMLElement;
  if (target.id === 'demoAdvance') return;
  setStatus('已触发按钮操作，按钮事件可被任意框架监听。');
});
document.getElementById('demoAdvance')?.addEventListener('click', () => {
  const ring = document.getElementById('demoRing');
  if (!ring) return;
  const cur = Number(ring.getAttribute('value') || '72');
  const next = cur >= 96 ? 24 : cur + 12;
  ring.setAttribute('value', String(next));
  setStatus(`示例进度已更新为 ${next}%，环形进度使用 stroke-dashoffset 过渡。`);
});

const demoInput = document.getElementById('demoInput') as (HTMLElement & { value: string }) | null;
demoInput?.addEventListener('lilac-input', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail?.value ?? '';
  setStatus(value ? `正在输入：“${value.slice(0, 24)}”${value.length > 24 ? '…' : ''}` : '输入已清空，可以重新开始。');
});
demoInput?.addEventListener('lilac-clear', () => setStatus('已清除输入内容，焦点仍停留在输入框。'));

const demoTasks = document.querySelector('.demo-tasks');
demoTasks?.addEventListener('lilac-task-change', (event) => {
  const detail = (event as CustomEvent<{ done: boolean; title: string }>).detail;
  setStatus(detail?.done ? `已完成：${detail.title}` : `已恢复为待办：${detail?.title ?? '任务'}`);
});

document.getElementById('demoTabs')?.addEventListener('lilac-tab-change', (event) => {
  const detail = (event as CustomEvent<{ label: string }>).detail;
  setStatus(`已切换到“${detail?.label ?? ''}”标签页，方向键 ← → 也可切换。`);
});
document.getElementById('demoDropdown')?.addEventListener('lilac-select', (event) => {
  const detail = (event as CustomEvent<{ label: string }>).detail;
  setStatus(`菜单已选择：${detail?.label ?? ''}。Esc 可关闭并归还焦点。`);
});
document.getElementById('demoEmpty')?.addEventListener('lilac-empty-action', (event) => {
  const detail = (event as CustomEvent<{ action: string }>).detail;
  setStatus(detail?.action === 'primary' ? '已触发主操作：清除筛选。' : '已触发次操作：返回全部。');
});

/* 面包屑与分页：数据驱动示例 */
const demoCrumb = document.getElementById('demoCrumb') as (HTMLElement & { items?: Array<{ label: string; href?: string }> }) | null;
if (demoCrumb) {
  demoCrumb.items = [{ label: '工作台', href: '#' }, { label: '课程', href: '#' }, { label: '学习计划' }];
  demoCrumb.addEventListener('lilac-navigate', (event) => {
    const detail = (event as CustomEvent<{ item: { label: string } }>).detail;
    event.preventDefault();
    setStatus(`面包屑导航事件：准备前往「${detail?.item?.label ?? ''}」；示例页保持当前位置。`);
  });
}
const demoPager = document.getElementById('demoPager');
demoPager?.addEventListener('lilac-page-change', (event) => {
  const detail = (event as CustomEvent<{ page: number; previous: number }>).detail;
  setStatus(`分页已从第 ${detail?.previous ?? '-'} 页切换到第 ${detail?.page ?? '-'} 页（共 6 页）。`);
});

const demoToggle = document.getElementById('demoSwitch');if (demoToggle) {
  if (currentMotionMode() === 'reduced') demoToggle.setAttribute('checked', '');
  else demoToggle.removeAttribute('checked');
  demoToggle.addEventListener('lilac-change', (event) => {
    const reduced = Boolean((event as CustomEvent<{ checked: boolean }>).detail?.checked);
    applyMotionMode(reduced ? 'reduced' : 'auto', { persist: true });
    setStatus(reduced ? '已开启减少动态效果：位移、缩放与无限循环已停用。' : '已恢复标准动效。');
  });
}

/* 复制安装命令 */
const copyBtn = document.getElementById('copyInstall');
copyBtn?.addEventListener('click', async () => {
  const code = "npm install lilac-ui-kit && import 'lilac-ui-kit'";
  try {
    await navigator.clipboard.writeText(code);
    siteToast('已复制引入命令', code);
  } catch {
    siteToast('复制失败，请手动选择命令文本。', undefined, 'warning');
  }
});

/* 主题卡片：点击卡片应用对应主题（方便对比视觉气质） */
document.querySelectorAll<HTMLElement>('[data-theme-card]').forEach((card) => {
  card.addEventListener('click', () => setTheme(card.dataset.themeCard as ThemeId));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTheme(card.dataset.themeCard as ThemeId); }
  });
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
});
