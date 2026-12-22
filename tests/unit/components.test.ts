import { afterEach, describe, expect, it } from 'vitest';
import '../../src/index';

function mount<T extends HTMLElement>(tag: string, attrs: Record<string, string> = {}, html = ''): T {
  const el = document.createElement(tag) as T;
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (html) el.innerHTML = html;
  document.body.appendChild(el);
  return el;
}

afterEach(() => { document.body.innerHTML = ''; });

describe('web components behaviour', () => {
  it('lilac-button blocks clicks while loading and emits press events otherwise', () => {
    const el = mount('lilac-button', { loading: '' }, '保存');
    let presses = 0;
    el.addEventListener('lilac-button-press', () => { presses += 1; });
    const inner = el.shadowRoot!.querySelector('button')!;
    expect(inner.disabled).toBe(true);
    inner.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(presses).toBe(0);
    el.removeAttribute('loading');
    inner.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(presses).toBe(1);
  });

  it('lilac-progress exposes progressbar semantics and clamps values', () => {
    const el = mount('lilac-progress', { value: '140', max: '100', label: '项目进度' });
    const bar = el.shadowRoot!.querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(bar.getAttribute('aria-valuetext')).toBe('100%');
    expect(bar.getAttribute('aria-label')).toBe('项目进度');
    el.setAttribute('value', '42');
    expect(bar.getAttribute('aria-valuenow')).toBe('42');
    expect((bar as HTMLElement).style.getPropertyValue('--lilac-progress-ratio')).toBe('0.42');
  });

  it('lilac-switch is cancelable and keeps state when a listener prevents the change', () => {
    const el = mount('lilac-switch', { label: '减少动态效果' });
    const btn = el.shadowRoot!.querySelector('button')!;
    let prevented = 0;
    el.addEventListener('lilac-change', (e) => { e.preventDefault(); prevented += 1; });
    btn.click();
    expect(prevented).toBe(1);
    expect(el.hasAttribute('checked')).toBe(false);
    expect(btn.getAttribute('aria-checked')).toBe('false');
  });

  it('lilac-task-item rolls back the checkbox when toggle is canceled', () => {
    const el = mount('lilac-task-item', { title: '完成草图', status: 'pending' });
    el.addEventListener('lilac-task-toggle', (e) => e.preventDefault());
    const input = el.shadowRoot!.querySelector('input')!;
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(el.getAttribute('status')).toBe('pending');
    expect(input.checked).toBe(false);
  });

  it('lilac-notification-item marks read / dismisses with cancelable events', () => {
    const el = mount('lilac-notification-item', { title: '作业已评阅', unread: '', dismissible: '' });
    let reads = 0;
    el.addEventListener('lilac-notification-read', () => { reads += 1; });
    (el.shadowRoot!.querySelector('.read') as HTMLButtonElement).click();
    expect(reads).toBe(1);
    expect(el.hasAttribute('unread')).toBe(false);
  });

  it('lilac-empty-state emits action details from primary and secondary buttons', () => {
    const el = mount('lilac-empty-state', { variant: 'error', 'primary-label': '重新加载', 'secondary-label': '返回' });
    const seen: string[] = [];
    el.addEventListener('lilac-empty-action', (e) => seen.push((e as CustomEvent).detail.action));
    (el.shadowRoot!.querySelector('.primary') as HTMLButtonElement).click();
    (el.shadowRoot!.querySelector('.secondary') as HTMLButtonElement).click();
    expect(seen).toEqual(['primary', 'secondary']);
  });

  it('lilac-input reflects values, clear button and lilac-input event', () => {
    const el = mount('lilac-input', { label: '任务标题', value: '初稿', clearable: '' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(input.value).toBe('初稿');
    const seen: string[] = [];
    el.addEventListener('lilac-input', (e) => seen.push((e as CustomEvent).detail.value));
    input.value = '新标题';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(seen).toEqual(['新标题']);
    expect(el.shadowRoot!.querySelector('.clear')!.hasAttribute('hidden')).toBe(false);
    (el.shadowRoot!.querySelector('.clear') as HTMLButtonElement).click();
    expect(input.value).toBe('');
    expect(seen[seen.length - 1]).toBe('');
  });

  it('lilac-segmented-control switches value by click and exposes radio semantics', () => {
    const el = mount('lilac-segmented-control', { value: 'week' }, '<button data-value="day">日</button><button data-value="week">周</button>');
    const buttons = Array.from(el.querySelectorAll('button'));
    expect(buttons[1].getAttribute('aria-checked')).toBe('true');
    buttons[0].click();
    expect(el.getAttribute('value')).toBe('day');
    expect(buttons[0].getAttribute('aria-checked')).toBe('true');
    expect(buttons[1].getAttribute('aria-checked')).toBe('false');
  });

  it('lilac-tabs switches hidden panels and emits tab change', () => {
    const el = mount('lilac-tabs', {}, '<div data-tab-label="概览">A</div><div data-tab-label="任务">B</div>');
    const tabs = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab'));
    expect(tabs.length).toBe(2);
    expect((el.children[0] as HTMLElement).hidden).toBe(false);
    expect((el.children[1] as HTMLElement).hidden).toBe(true);
    const labels: string[] = [];
    el.addEventListener('lilac-tab-change', (e) => labels.push((e as CustomEvent).detail.label));
    tabs[1].click();
    expect((el.children[0] as HTMLElement).hidden).toBe(true);
    expect((el.children[1] as HTMLElement).hidden).toBe(false);
    expect(labels).toEqual(['任务']);
  });

  it('lilac-week-strip renders 7 days and emits date select', () => {
    const el = mount('lilac-week-strip', { start: '2026-12-21', selected: '2026-12-22', today: '2026-12-22' });
    const days = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.day'));
    expect(days.length).toBe(7);
    expect(days[1].getAttribute('aria-checked')).toBe('true');
    const seen: string[] = [];
    el.addEventListener('lilac-date-select', (e) => seen.push((e as CustomEvent).detail.date));
    days[2].click();
    expect(seen).toEqual(['2026-12-23']);
    expect(el.getAttribute('selected')).toBe('2026-12-23');
  });

  it('lilac-breadcrumb parses items, marks the current page and emits cancelable lilac-navigate', () => {
    const el = mount('lilac-breadcrumb', { items: JSON.stringify([{ label: '工作台', href: '#' }, { label: '课程', href: '#' }, { label: '学习计划' }]) });
    const links = Array.from(el.shadowRoot!.querySelectorAll<HTMLAnchorElement>('a[data-index]'));
    const current = el.shadowRoot!.querySelector('.current')!;
    expect(links.length).toBe(2);
    expect(current.textContent).toBe('学习计划');
    expect(current.getAttribute('aria-current')).toBe('page');
    const seen: number[] = [];
    el.addEventListener('lilac-navigate', (e) => { e.preventDefault(); seen.push((e as CustomEvent).detail.index); });
    links[1].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
    expect(seen).toEqual([1]);
  });

  it('lilac-event-card reflects type/status text and builds an aria-label summary', () => {
    const el = mount('lilac-event-card', { title: '信息架构工作坊', type: 'live', status: 'live', time: '今天 19:00–20:30', location: '线上 · 会议室 A' });
    expect(el.shadowRoot!.querySelector('.type')!.textContent).toBe('直播');
    expect(el.shadowRoot!.querySelector('.status-text')!.textContent).toBe('进行中');
    expect(el.shadowRoot!.querySelector('.event')!.getAttribute('aria-label')).toBe('直播：信息架构工作坊，今天 19:00–20:30，线上 · 会议室 A，进行中');
    el.setAttribute('status', 'cancelled');
    expect(el.shadowRoot!.querySelector('.status-text')!.textContent).toBe('已取消');
    expect((el.shadowRoot!.querySelector('.event') as HTMLElement).dataset.status).toBe('cancelled');
  });

  it('lilac-dropdown syncs menu visibility when the open attribute is added or removed externally', () => {
    const el = mount('lilac-dropdown', { open: '', label: '更多操作' }, '<button slot="trigger">更多</button><button role="menuitem" data-value="rename">重命名</button>');
    const menu = el.shadowRoot!.querySelector('.menu') as HTMLElement;
    expect(menu.hidden).toBe(false);
    el.removeAttribute('open');
    expect(menu.hidden).toBe(true);
    expect((el.querySelector('[slot="trigger"]') as HTMLElement).getAttribute('aria-expanded')).toBe('false');
    el.setAttribute('open', '');
    expect(menu.hidden).toBe(false);
    expect((el.querySelector('[slot="trigger"]') as HTMLElement).getAttribute('aria-expanded')).toBe('true');
  });

  it('lilac-tooltip toggles by open attribute and describes the trigger with a same-root hidden node', () => {
    const el = mount('lilac-tooltip', { content: '专注 25 分钟，完成后回来打卡', open: '' }, '<button type="button">开始专注</button>');
    const bubble = el.shadowRoot!.querySelector('.bubble') as HTMLElement;
    expect(bubble.hidden).toBe(false);
    const trigger = el.querySelector('button')!;
    const descId = trigger.getAttribute('aria-describedby')!;
    expect(descId).toBeTruthy();
    expect(document.getElementById(descId)?.textContent).toBe('专注 25 分钟，完成后回来打卡');
    expect(el.shadowRoot!.getElementById(descId)).toBeNull();
    el.removeAttribute('open');
    expect(bubble.hidden).toBe(true);
  });

  it('lilac-tabs marks disabled panels with aria-disabled and skips them on arrow keys', () => {
    const el = mount('lilac-tabs', {}, '<div data-tab-label="概览">A</div><div data-tab-label="任务">B</div><div data-tab-label="受限" data-tab-disabled>C</div>');
    const tabs = Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.tab'));
    expect(tabs[2].disabled).toBe(true);
    expect(tabs[2].getAttribute('aria-disabled')).toBe('true');
    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    // 禁用项被跳过，方向键只在可用标签间循环
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[2].getAttribute('aria-selected')).toBe('false');
  });
});
