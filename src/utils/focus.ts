/** 焦点工具：跨 Shadow DOM 与 slotted 内容收集可聚焦目标，支持焦点陷阱与归还。 */
const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
  'audio[controls]', 'video[controls]', '[contenteditable="true"]'
].join(',');

export interface FocusEntry { host: HTMLElement; target: HTMLElement; }

function visible(el: HTMLElement): boolean {
  if (el.hidden || el.closest?.('[hidden]')) return false;
  const style = (el.ownerDocument.defaultView || window).getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

function innerFocusable(host: Element): HTMLElement | null {
  const shadow = (host as HTMLElement).shadowRoot;
  if (!shadow) return null;
  const found = Array.from(shadow.querySelectorAll<HTMLElement>(FOCUSABLE)).find((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0 && visible(el));
  return found ?? null;
}

/** 按 DOM 顺序返回可聚焦条目；自定义元素取其 Shadow DOM 内首个可聚焦控件。 */
export function focusEntries(scope: HTMLElement, shadow?: ShadowRoot | null): FocusEntry[] {
  const entries: FocusEntry[] = [];
  const consider = (el: HTMLElement) => {
    if (el.matches(FOCUSABLE)) {
      if (!el.hasAttribute('disabled') && el.tabIndex >= 0 && visible(el)) entries.push({ host: el, target: el });
      return;
    }
    if (el.shadowRoot) {
      const inner = innerFocusable(el);
      if (inner && visible(el)) entries.push({ host: el, target: inner });
    }
  };
  if (shadow) {
    shadow.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.matches(FOCUSABLE) || el.shadowRoot) consider(el);
    });
  }
  scope.querySelectorAll<HTMLElement>('*').forEach((el) => {
    if (!el.closest('[data-lilac-focus-skip]')) consider(el);
  });
  return entries;
}

export function getFocusable(scope: HTMLElement, shadow?: ShadowRoot | null): HTMLElement[] {
  return focusEntries(scope, shadow).map((entry) => entry.target);
}

export function focusFirst(scope: HTMLElement, shadow?: ShadowRoot | null): boolean {
  const entry = focusEntries(scope, shadow)[0];
  if (!entry) return false;
  entry.target.focus({ preventScroll: false });
  return true;
}

/** 找到元素本身或其 Shadow DOM 内可实际接收焦点的目标。 */
export function deepFocusable(element: HTMLElement): HTMLElement | null {
  let target: HTMLElement = element;
  let guard = 0;
  while (guard < 4 && target.shadowRoot) {
    const shadow: ShadowRoot = target.shadowRoot;
    const inner: HTMLElement | null = shadow.querySelector<HTMLElement>(FOCUSABLE);
    if (!inner) break;
    target = inner;
    guard += 1;
  }
  return target;
}

export function restoreFocus(element: Element | null): void {
  if (element instanceof HTMLElement && document.contains(element)) {
    const target = deepFocusable(element) || element;
    target.focus({ preventScroll: true });
  }
}

/** 让 Tab 在 [first, last] 之间循环；返回是否已处理该事件。 */
export function trapTabKey(event: KeyboardEvent, scope: HTMLElement, shadow?: ShadowRoot | null): boolean {
  if (event.key !== 'Tab') return false;
  const entries = focusEntries(scope, shadow);
  if (entries.length === 0) { event.preventDefault(); return true; }
  const first = entries[0];
  const last = entries[entries.length - 1];
  let active = (shadow?.activeElement || document.activeElement) as HTMLElement | null;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
  const isFirst = !active || active === first.target || active === first.host;
  const isLast = active === last.target || active === last.host;
  if (event.shiftKey) {
    if (isFirst) { event.preventDefault(); last.target.focus(); return true; }
  } else if (isLast) {
    event.preventDefault(); first.target.focus(); return true;
  }
  return false;
}
