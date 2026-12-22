/**
 * 示例页共享通知面板：点击铃铛打开，支持未读列表、全部已读、删除/取消通知、
 * 自行添加通知内容、Esc 与点击外部关闭、关闭后焦点返回触发按钮。
 * 组件只消费语义 Token，不硬编码色值；四个示例页的铃铛统一走这里。
 */
export type NotificationTone = 'info' | 'success' | 'warning' | 'danger';

export interface NotificationSeed {
  title: string;
  message: string;
  time?: string;
  tone?: NotificationTone;
  unread?: boolean;
}

interface NotificationRecord extends Required<NotificationSeed> {
  id: string;
}

let panelSeq = 0;

export function setupNotifications(trigger: HTMLElement, seeds: NotificationSeed[]): void {
  if (!trigger || trigger.dataset.notifReady === '1') return;
  trigger.dataset.notifReady = '1';

  const items: NotificationRecord[] = seeds.map((seed, index) => ({
    id: `seed-${index + 1}`,
    title: seed.title,
    message: seed.message,
    time: seed.time || '刚刚',
    tone: seed.tone || 'info',
    unread: seed.unread !== false
  }));

  const pid = `lilac-notif-panel-${++panelSeq}`;
  const wrap = document.createElement('div');
  wrap.className = 'lilac-notif';
  wrap.innerHTML = `
    <section class="lilac-notif-panel" id="${pid}" role="dialog" aria-label="通知" tabindex="-1" hidden>
      <header class="lilac-notif-head">
        <div><p class="lilac-notif-eyebrow">NOTIFICATIONS</p><h2 class="lilac-notif-title">通知 <span class="lilac-notif-count" aria-live="polite" aria-atomic="true"></span></h2></div>
        <div class="lilac-notif-tools">
          <button type="button" class="lilac-notif-readall">全部已读</button>
          <button type="button" class="lilac-notif-close" aria-label="关闭通知"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
      </header>
      <div class="lilac-notif-list" role="list" aria-label="通知列表"></div>
      <form class="lilac-notif-form" novalidate>
        <input class="lilac-notif-input" type="text" name="note" maxlength="60" placeholder="添加一条通知…" aria-label="添加通知内容" autocomplete="off">
        <button type="submit" class="lilac-notif-add">添加</button>
      </form>
    </section>`;
  document.body.appendChild(wrap);

  const panel = wrap.querySelector<HTMLElement>('.lilac-notif-panel')!;
  const list = wrap.querySelector<HTMLElement>('.lilac-notif-list')!;
  const countEl = wrap.querySelector<HTMLElement>('.lilac-notif-count')!;
  const readAllBtn = wrap.querySelector<HTMLButtonElement>('.lilac-notif-readall')!;
  const closeBtn = wrap.querySelector<HTMLButtonElement>('.lilac-notif-close')!;
  const form = wrap.querySelector<HTMLFormElement>('.lilac-notif-form')!;
  const input = wrap.querySelector<HTMLInputElement>('.lilac-notif-input')!;
  let open = false;
  let seq = items.length;

  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', pid);
  trigger.setAttribute('aria-expanded', 'false');

  const unreadCount = (): number => items.filter((it) => it.unread).length;

  function labelBase(): string {
    const stored = trigger.dataset.notifLabel;
    if (stored) return stored;
    const raw = (trigger.getAttribute('label') || trigger.getAttribute('aria-label') || '通知').split('，')[0] || '通知';
    trigger.dataset.notifLabel = raw;
    return raw;
  }

  function syncBadge(): void {
    const n = unreadCount();
    const labelText = n > 0 ? `${labelBase()}，${n} 条未读` : `${labelBase()}，全部已读`;
    if (trigger.hasAttribute('badge') || trigger.tagName.toLowerCase() === 'lilac-icon-button') {
      if (n > 0) trigger.setAttribute('badge', String(n));
      else trigger.removeAttribute('badge');
    }
    if (trigger.hasAttribute('label')) trigger.setAttribute('label', labelText);
    trigger.setAttribute('aria-label', labelText);
    const dot = trigger.querySelector<HTMLElement>('.pt-badge');
    if (dot) {
      dot.textContent = String(n);
      dot.hidden = n === 0;
    }
  }

  function syncMeta(): void {
    const n = unreadCount();
    countEl.textContent = n > 0 ? `${n} 条未读` : '全部已读';
    readAllBtn.disabled = n === 0;
    readAllBtn.setAttribute('aria-disabled', n === 0 ? 'true' : 'false');
    syncBadge();
  }

  function ensureEmptyHint(): void {
    if (items.length > 0) {
      list.querySelector('.lilac-notif-empty')?.remove();
      return;
    }
    if (!list.querySelector('.lilac-notif-empty')) {
      const empty = document.createElement('p');
      empty.className = 'lilac-notif-empty';
      empty.textContent = '暂时没有通知，可以在下方添加一条。';
      list.appendChild(empty);
    }
  }

  function render(): void {
    list.innerHTML = '';
    for (const it of items) {
      const el = document.createElement('lilac-notification-item') as HTMLElement;
      el.setAttribute('data-id', it.id);
      el.setAttribute('title', it.title);
      el.setAttribute('message', it.message);
      el.setAttribute('time', it.time);
      el.setAttribute('tone', it.tone);
      el.setAttribute('dismissible', '');
      if (it.unread) el.setAttribute('unread', '');
      list.appendChild(el);
    }
    ensureEmptyHint();
    syncMeta();
  }

  function itemHost(target: EventTarget | null): HTMLElement | null {
    return target instanceof Element ? target.closest<HTMLElement>('lilac-notification-item') : null;
  }

  list.addEventListener('lilac-notification-read', (event) => {
    const host = itemHost(event.target);
    const rec = host ? items.find((it) => it.id === host.dataset.id) : undefined;
    if (!rec) return;
    rec.unread = false;
    syncMeta();
  });

  list.addEventListener('lilac-notification-dismissed', (event) => {
    const host = itemHost(event.target);
    if (!host) return;
    const index = items.findIndex((it) => it.id === host.dataset.id);
    if (index >= 0) items.splice(index, 1);
    host.remove();
    ensureEmptyHint();
    syncMeta();
  });

  readAllBtn.addEventListener('click', () => {
    if (unreadCount() === 0) return;
    items.forEach((it) => { it.unread = false; });
    list.querySelectorAll<HTMLElement>('lilac-notification-item').forEach((el) => el.removeAttribute('unread'));
    syncMeta();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    seq += 1;
    items.unshift({ id: `custom-${seq}`, title: '自定义通知', message: text, time: '刚刚', tone: 'info', unread: true });
    input.value = '';
    render();
    input.focus();
  });

  function positionPanel(): void {
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const r = trigger.getBoundingClientRect();
    const width = Math.min(360, Math.max(260, vw - 16));
    panel.style.width = `${width}px`;
    let right = vw - r.right;
    right = Math.max(8, Math.min(right, Math.max(8, vw - width - 8)));
    panel.style.right = `${right}px`;
    const maxTop = Math.max(8, (window.innerHeight || 720) - 180);
    panel.style.top = `${Math.max(8, Math.min(r.bottom + 8, maxTop))}px`;
  }

  function openPanel(): void {
    if (open) return;
    open = true;
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    positionPanel();
    panel.focus({ preventScroll: true });
  }

  function focusTrigger(): void {
    const inner = trigger.shadowRoot?.querySelector<HTMLElement>('button, a, [tabindex]');
    if (inner) { inner.focus({ preventScroll: true }); return; }
    const light = trigger.querySelector<HTMLElement>('button, a, [tabindex]');
    if (light) { light.focus({ preventScroll: true }); return; }
    trigger.focus({ preventScroll: true });
  }

  function closePanel(): void {
    if (!open) return;
    open = false;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    focusTrigger();
  }

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    if (open) closePanel();
    else openPanel();
  });
  closeBtn.addEventListener('click', () => closePanel());

  document.addEventListener('pointerdown', (event) => {
    if (!open) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (panel.contains(target) || trigger.contains(target) || target === trigger) return;
    closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      closePanel();
    }
  });

  window.addEventListener('resize', () => { if (open) positionPanel(); });

  render();
}
