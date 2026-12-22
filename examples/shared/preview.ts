import '../../src/foundations/theme.css';
import '../../src/foundations/reset.css';
import '../../src/foundations/typography.css';
import '../../src/motion/motion.css';
import { icon, type IconName } from '../../src/core/icons';
import './base.css';
import './preview.css';
import {
  THEMES, THEME_LABELS, MODE_LABELS, applyTheme, applyMode, applyMotionMode, currentMotionMode, initMotion, initTheme, initMode, isMode, type ThemeId, type ModeId, type MotionMode
} from '../../src/utils/theme';

export type PageState = 'default' | 'loading' | 'empty' | 'error' | 'no-permission' | 'long-content' | 'many-items';

const STATES: Array<{ id: PageState; label: string }> = [
  { id: 'default', label: '默认' },
  { id: 'loading', label: '加载中' },
  { id: 'empty', label: '空数据' },
  { id: 'error', label: '加载失败' },
  { id: 'no-permission', label: '无权限' },
  { id: 'long-content', label: '超长内容' },
  { id: 'many-items', label: '超多数据' }
];

const LINKS: Array<{ id: string; label: string }> = [
  { id: 'project-dashboard', label: '项目看板' },
  { id: 'learning-home', label: '课程首页' },
  { id: 'learning-plan', label: '学习计划' },
  { id: 'course-activity', label: '课程活动' }
];

const SPECIAL = new Set<PageState>(['loading', 'empty', 'error', 'no-permission']);
export const ALL_STATES = STATES.map((s) => s.id);

function isState(v: string | null): v is PageState {
  return Boolean(v && ALL_STATES.includes(v as PageState));
}

function app(): HTMLElement {
  return document.getElementById('app') || document.body;
}

function applyStateDom(state: PageState): void {
  const root = app();
  root.dataset.appState = state;
  document.documentElement.dataset.lilacState = state;
  const special = SPECIAL.has(state);
  document.querySelectorAll<HTMLElement>('[data-default-view]').forEach((el) => { el.hidden = special; });
  document.querySelectorAll<HTMLElement>('[data-state-panel]').forEach((el) => { el.hidden = el.dataset.statePanel !== state; });
  const key = state === 'long-content' ? 'long' : state === 'many-items' ? 'many' : state;
  document.querySelectorAll<HTMLElement>('[data-only]').forEach((el) => {
    const modes = (el.dataset.only || '').split(/\s+/).filter(Boolean);
    el.hidden = !modes.includes(key);
  });
}

export interface PreviewApi {
  pageId: string;
  getState: () => PageState;
  setState: (state: PageState) => void;
  setTheme: (theme: ThemeId, persist?: boolean) => void;
  setMotion: (mode: MotionMode, persist?: boolean) => void;
  getMode: () => ModeId;
  setMode: (mode: ModeId, persist?: boolean) => void;
}

/** 将页面中的 <span data-icon="name" data-size="18"> 填充为原创线性图标。 */
export function hydrateIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => {
    if (el.dataset.iconReady === '1') return;
    const size = Number(el.dataset.size || '20') || 20;
    const stroke = Number(el.dataset.stroke || '1.8') || 1.8;
    el.innerHTML = icon((el.dataset.icon || 'sparkles') as IconName, size, stroke);
    el.dataset.iconReady = '1';
  });
}

/** 初始化示例页面：主题、状态、动效偏好与右下角预览面板。 */
export function setupPreview(pageId: string, pageTitle: string): PreviewApi {
  hydrateIcons(document);
  document.body.dataset.previewPage = pageId;
  let theme = initTheme();
  let mode: ModeId = initMode();
  initMotion();
  const params = new URLSearchParams(window.location.search);
  let state: PageState = isState(params.get('state')) ? (params.get('state') as PageState) : 'default';

  const dock = document.createElement('div');
  dock.className = 'lilac-preview';
  dock.innerHTML = `
    <button class="lilac-preview-toggle" type="button" aria-expanded="false" aria-controls="lilac-preview-panel" aria-label="打开预览设置">
      <span class="lilac-preview-toggle-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m18.5 15 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/></svg></span>
      <span class="lilac-preview-toggle-text">预览</span>
    </button>
    <section class="lilac-preview-panel" id="lilac-preview-panel" role="dialog" aria-label="预览设置" hidden>
      <div class="lilac-preview-head"><div><span class="lilac-preview-eyebrow">LILAC PREVIEW</span><h2 class="lilac-preview-title">${pageTitle}</h2></div><button class="lilac-preview-close" type="button" aria-label="关闭预览设置"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="lilac-preview-block"><span class="lilac-preview-label">主题 THEME</span><div class="lilac-preview-grid lilac-preview-themes"></div></div>
      <div class="lilac-preview-block"><span class="lilac-preview-label">明暗 MODE</span><div class="lilac-preview-grid lilac-preview-modes"></div></div>
      <div class="lilac-preview-block"><span class="lilac-preview-label">页面状态 STATE</span><div class="lilac-preview-states"></div></div>
      <div class="lilac-preview-block"><span class="lilac-preview-label">动效 MOTION</span><button class="lilac-preview-motion" type="button" aria-pressed="false"><span>减少动态效果</span><span class="lilac-preview-motion-val"></span></button></div>
      <div class="lilac-preview-block"><span class="lilac-preview-label">页面 PAGES</span><div class="lilac-preview-links"></div></div>
      <a class="lilac-preview-home" href="../../index.html">返回文档与组件总览 →</a>
    </section>`;
  document.body.appendChild(dock);

  const toggle = dock.querySelector<HTMLButtonElement>('.lilac-preview-toggle')!;
  const panel = dock.querySelector<HTMLElement>('.lilac-preview-panel')!;
  const themeBox = dock.querySelector<HTMLElement>('.lilac-preview-themes')!;
  const modeBox = dock.querySelector<HTMLElement>('.lilac-preview-modes')!;
  const stateBox = dock.querySelector<HTMLElement>('.lilac-preview-states')!;
  const motionBtn = dock.querySelector<HTMLButtonElement>('.lilac-preview-motion')!;
  const motionVal = dock.querySelector<HTMLElement>('.lilac-preview-motion-val')!;
  const linksBox = dock.querySelector<HTMLElement>('.lilac-preview-links')!;

  themeBox.innerHTML = THEMES.map((t) => `<button type="button" class="lilac-preview-btn" data-theme="${t}">${THEME_LABELS[t]}</button>`).join('');
  modeBox.innerHTML = (['light', 'dark', 'auto'] as ModeId[]).map((m) => `<button type="button" class="lilac-preview-btn" data-mode="${m}">${MODE_LABELS[m]}</button>`).join('');
  stateBox.innerHTML = STATES.map((s) => `<button type="button" class="lilac-preview-btn lilac-preview-state" data-state="${s.id}">${s.label}</button>`).join('');
  linksBox.innerHTML = LINKS.map((l) => `<a class="lilac-preview-link${l.id === pageId ? ' is-current' : ''}" href="../${l.id}/index.html"${l.id === pageId ? ' aria-current="page"' : ''}>${l.label}</a>`).join('');

  const syncUrl = () => {
    try {
      const url = new URL(window.location.href);
      if (Object.is(theme, 'lavender')) url.searchParams.delete('theme'); else url.searchParams.set('theme', theme);
      if (mode === 'auto') url.searchParams.delete('mode'); else url.searchParams.set('mode', mode);
      if (state === 'default') url.searchParams.delete('state'); else url.searchParams.set('state', state);
      if (currentMotionMode() === 'auto') url.searchParams.delete('motion'); else url.searchParams.set('motion', 'reduced');
      window.history.replaceState(null, '', url.toString());
    } catch { /* file:// 或无 history 权限时忽略 */ }
  };

  const syncControls = () => {
    themeBox.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', Object.is(b.dataset.theme, theme) ? 'true' : 'false'));
    modeBox.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'));
    stateBox.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.state === state ? 'true' : 'false'));
    const reduced = currentMotionMode() === 'reduced';
    motionBtn.setAttribute('aria-pressed', reduced ? 'true' : 'false');
    motionVal.textContent = reduced ? '已开启' : '标准';
  };

  const setTheme = (next: ThemeId, persist = true) => {
    theme = next;
    applyTheme(next, { persist, animate: true });
    syncControls(); syncUrl();
  };
  const setMotion = (nextMotion: MotionMode, persist = true) => {
    applyMotionMode(nextMotion, { persist });
    syncControls(); syncUrl();
  };
  const setMode = (next: ModeId, persist = true) => {
    mode = next;
    applyMode(next, { persist });
    syncControls(); syncUrl();
  };
  const setState = (next: PageState) => {
    const prev = state;
    state = next;
    applyStateDom(next);
    syncControls(); syncUrl();
    window.dispatchEvent(new CustomEvent('lilac-preview-state', { detail: { state: next, previous: prev } }));
  };

  toggle.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) panel.querySelector<HTMLButtonElement>('button')?.focus();
  });
  dock.querySelector<HTMLButtonElement>('.lilac-preview-close')!.addEventListener('click', () => {
    panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });
  themeBox.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-theme]');
    if (btn) setTheme(btn.dataset.theme as ThemeId);
  });
  modeBox.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-mode]');
    const next = btn?.dataset.mode;
    if (isMode(next)) setMode(next);
  });
  stateBox.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-state]');
    if (btn) setState(btn.dataset.state as PageState);
  });
  motionBtn.addEventListener('click', () => setMotion(currentMotionMode() === 'reduced' ? 'auto' : 'reduced'));

  document.addEventListener('lilac-empty-action', (event) => {
    if (SPECIAL.has(state)) {
      (event as CustomEvent).preventDefault();
      setState('default');
    }
  });

  applyStateDom(state);
  syncControls();

  document.addEventListener('lilac-mode-change', (event) => {
    const detail = (event as CustomEvent<{ mode: ModeId }>).detail;
    if (detail?.mode && detail.mode !== mode) { mode = detail.mode; syncControls(); syncUrl(); }
  });
  const api: PreviewApi = { pageId, getState: () => state, setState, setTheme, setMotion, getMode: () => mode, setMode };
  (window as unknown as { __lilacPreview?: PreviewApi }).__lilacPreview = api;
  return api;
}

/** 页面内反馈 Toast：统一挂载到 .toast-stack，自动清理。 */
export function showToast(host: ParentNode, options: { title: string; message?: string; tone?: 'info' | 'success' | 'warning' | 'danger'; duration?: number; actionLabel?: string; onAction?: () => void }): HTMLElement | null {
  const stack = host instanceof HTMLElement && host.classList.contains('toast-stack')
    ? host
    : host.querySelector<HTMLElement>('.toast-stack');
  if (!stack) return null;
  const toast = document.createElement('lilac-toast') as HTMLElement & { dismiss?: (reason?: string) => void };
  toast.setAttribute('tone', options.tone || 'info');
  toast.setAttribute('title', options.title);
  if (options.message) toast.setAttribute('message', options.message);
  toast.setAttribute('duration', String(options.duration ?? 4000));
  if (options.actionLabel) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = options.actionLabel;
    btn.addEventListener('click', () => { options.onAction?.(); toast.dismiss?.('action'); });
    toast.appendChild(btn);
  }
  toast.addEventListener('lilac-toast-closed', () => toast.remove(), { once: true });
  stack.prepend(toast);
  while (stack.children.length > 3) stack.lastElementChild?.remove();
  return toast;
}
