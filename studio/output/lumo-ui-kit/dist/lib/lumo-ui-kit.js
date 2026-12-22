const vt = `
:host { box-sizing: border-box; font-family: var(--uk-font-sans); color: var(--uk-color-text); -webkit-tap-highlight-color: transparent; }
:host([hidden]) { display: none !important; }
*, *::before, *::after { box-sizing: border-box; }
button, input, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }
a { color: inherit; }
[hidden] { display: none !important; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
svg { display: block; flex: none; }
`;
class h extends HTMLElement {
  constructor() {
    super(), this.rendered = !1, this.root = this.attachShadow({ mode: "open" });
  }
  /** 首次模板渲染并挂载后为 true；用于过滤升级阶段的 attributeChangedCallback。 */
  get isReady() {
    return this.rendered;
  }
  connectedCallback() {
    this.rendered || (this.root.innerHTML = `<style>${vt}${this.styles()}</style>${this.template()}`, this.rendered = !0), this.onMount();
  }
  disconnectedCallback() {
    this.onUnmount();
  }
  onMount() {
  }
  onUnmount() {
  }
  attr(t, e = "") {
    return this.getAttribute(t) ?? e;
  }
  flag(t) {
    return this.hasAttribute(t);
  }
  setFlag(t, e) {
    e ? this.setAttribute(t, "") : this.removeAttribute(t);
  }
  q(t) {
    return this.root.querySelector(t);
  }
  qa(t) {
    return Array.from(this.root.querySelectorAll(t));
  }
  emit(t, e, a = {}) {
    return this.dispatchEvent(new CustomEvent(t, {
      detail: e,
      bubbles: a.bubbles ?? !0,
      composed: !0,
      cancelable: a.cancelable ?? !1
    }));
  }
  /** 键盘事件是否来自文本输入控件（避免全局快捷键抢占输入）。 */
  isTypingTarget(t) {
    const e = t;
    if (!e) return !1;
    const a = e.tagName.toLowerCase();
    return a === "input" || a === "textarea" || a === "select" || e.isContentEditable;
  }
}
function p(s, t) {
  if (typeof customElements < "u" && !customElements.get(s)) {
    const e = t.prototype, a = e.attributeChangedCallback;
    a && !e.__ukWrapped && (e.attributeChangedCallback = function(...o) {
      this.isReady && a.apply(this, o);
    }, e.__ukWrapped = !0), customElements.define(s, t);
  }
}
function w(s, t) {
  if (!s) return () => {
  };
  const e = () => {
    const a = s.assignedNodes({ flatten: !0 }).some((r) => r.nodeType === Node.ELEMENT_NODE ? !0 : r.nodeType === Node.TEXT_NODE && !!r.textContent?.trim());
    t(a);
  };
  return s.addEventListener("slotchange", e), e(), () => s.removeEventListener("slotchange", e);
}
function D(s, t, e) {
  return Math.min(e, Math.max(t, s));
}
function m(s) {
  return String(s ?? "").replace(/[&<>"']/g, (t) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[t]);
}
const kt = {
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  book: '<path d="M4 5.5c2.8-.8 5.4-.5 8 1 2.6-1.5 5.2-1.8 8-1v12c-2.8-.8-5.4-.5-8 1-2.6-1.5-5.2-1.8-8-1z"/><path d="M12 6.5v12"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
  activity: '<path d="M3 12h4l2.2-6 4.3 12 2.2-6H21"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5 2.5 6H3.5C4.5 15 6 14 6 10z"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
  home: '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.5-3.2 2.6-5 5.5-5s5 1.8 5.5 5"/><path d="M15.5 6a3 3 0 0 1 0 5.8M16.5 14.3c2.3.5 3.6 2.1 4 4.7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  "chevron-left": '<path d="m14.5 6-6 6 6 6"/>',
  "chevron-right": '<path d="m9.5 6 6 6-6 6"/>',
  "chevron-down": '<path d="m6 9.5 6 6 6-6"/>',
  "chevron-up": '<path d="m6 14.5 6-6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  flame: '<path d="M12 21c3.5 0 6-2.5 6-6 0-2.6-1.5-4.4-3-6.3-.5 1.4-1.4 2.3-2.4 2.7C12.5 8 11.2 5 8.8 3c.2 2.8-.8 4.8-2 6.6C5.8 10.8 6 11.9 6 13c0 4.2 2.5 8 6 8z"/>',
  star: '<path d="m12 3.8 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 10l5.9-.9z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.5" r="1"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  filter: '<path d="M4 6h16l-6 7v5l-4 2v-7z"/>',
  sparkles: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m18.5 15 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  folder: '<path d="M3.5 7.5a2.5 2.5 0 0 1 2.5-2.5h4l2 2.5h6a2.5 2.5 0 0 1 2.5 2.5v7.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z"/>',
  "arrow-up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
  "arrow-down": '<path d="M12 5v14M6 13l6 6 6-6"/>',
  "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  layers: '<path d="m12 3.5 8.5 4.5L12 12.5 3.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  video: '<rect x="3" y="6" width="12.5" height="12" rx="3"/><path d="m15.5 10.5 5.5-3v9l-5.5-3z"/>',
  "map-pin": '<path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6M12 3v2"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.5h.01"/>',
  alert: '<path d="M12 4 3.5 19h17z"/><path d="M12 9.5v4M12 16.5h.01"/>',
  "check-circle": '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  sort: '<path d="M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3"/>',
  "search-off": '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  "wifi-off": '<path d="M3.5 9.5a14 14 0 0 1 4-2.5M10 6.2a14 14 0 0 1 10.5 3.3M6.5 13a9 9 0 0 1 2.8-1.8M13.5 11.2a9 9 0 0 1 4 1.8M9.5 16.4a4 4 0 0 1 5 0M12 20h.01M4 4l16 16"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M4.5 20h15"/>',
  message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4.2A2.5 2.5 0 0 1 4 13.5z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 8 7.5 5 7.5-5"/>'
};
function u(s, t = 20, e = 1.8) {
  return `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${kt[s]}</svg>`;
}
const qe = ["lavender", "playful", "saas-blue"], $e = {
  lavender: "Lavender",
  playful: "Playful",
  "saas-blue": "SaaS Blue"
}, rt = "uk-theme", it = "uk-motion";
function st(s) {
  try {
    return window.localStorage.getItem(s);
  } catch {
    return null;
  }
}
function ot(s, t) {
  try {
    window.localStorage.setItem(s, t);
  } catch {
  }
}
function Z(s) {
  return s === "lavender" || s === "playful" || s === "saas-blue";
}
function xt(s, t = {}) {
  const e = document.documentElement, a = e.dataset.ukTheme !== s;
  t.animate && a && yt() !== "reduced" && (e.classList.add("uk-theme-transition"), window.setTimeout(() => e.classList.remove("uk-theme-transition"), 240)), e.dataset.ukTheme = s, t.persist && ot(rt, s), document.dispatchEvent(new CustomEvent("uk-theme-change", { detail: { theme: s } }));
}
function ze() {
  const t = new URLSearchParams(window.location.search).get("theme"), e = st(rt), a = Z(t) ? t : Z(e) ? e : "lavender";
  return xt(a, { animate: !1 }), a;
}
function yt() {
  return document.documentElement.dataset.ukMotion === "reduced" ? "reduced" : "auto";
}
function wt(s, t = {}) {
  const e = document.documentElement;
  s === "reduced" ? e.dataset.ukMotion = "reduced" : delete e.dataset.ukMotion, t.persist && ot(it, s), document.dispatchEvent(new CustomEvent("uk-motion-change", { detail: { mode: s } }));
}
function Ee() {
  const t = new URLSearchParams(window.location.search).get("motion"), e = st(it), a = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1, r = t === "reduced" || e === "reduced" || a && e !== "auto" ? "reduced" : "auto";
  return wt(r, { persist: !1 }), r;
}
function $() {
  return typeof document > "u" || typeof window > "u" ? !1 : document.documentElement.dataset.ukMotion === "reduced" ? !0 : !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function Te(s) {
  if (typeof window > "u") return () => {
  };
  const t = window.matchMedia?.("(prefers-reduced-motion: reduce)"), e = (r) => s(r.matches || document.documentElement.dataset.ukMotion === "reduced"), a = () => s($());
  return t?.addEventListener?.("change", e), document.addEventListener("uk-motion-change", a), () => {
    t?.removeEventListener?.("change", e), document.removeEventListener("uk-motion-change", a);
  };
}
function Le(s) {
  return $() ? 0.01 : s;
}
const U = /* @__PURE__ */ new WeakMap();
function At(s, t, e) {
  if ($() || typeof s.animate != "function") return null;
  nt(s);
  let a = null;
  try {
    a = s.animate(t, { ...e, fill: e.fill ?? "both" });
  } catch {
    return null;
  }
  let r = U.get(s);
  r || (r = /* @__PURE__ */ new Set(), U.set(s, r)), r.add(a);
  const o = () => {
    r?.delete(a), r && r.size === 0 && U.delete(s);
  };
  return a.finished.then(o).catch(o), a;
}
function nt(s) {
  const t = U.get(s);
  t && (t.forEach((e) => {
    try {
      e.cancel();
    } catch {
    }
  }), U.delete(s));
}
function Ct(s) {
  s.querySelectorAll("*").forEach((t) => nt(t));
}
function Se(s, t = [
  { opacity: 0, transform: "translateY(8px)" },
  { opacity: 1, transform: "translateY(0)" }
], e = {}) {
  if ($()) return () => {
  };
  const a = e.duration ?? 240, r = e.stagger ?? 50, o = e.easing ?? "cubic-bezier(0, 0, 0.2, 1)", i = [];
  return s.forEach((n, l) => {
    const d = At(n, t, { duration: a, delay: l * r, easing: o });
    d && i.push(d);
  }), () => i.forEach((n) => {
    try {
      n.cancel();
    } catch {
    }
  });
}
function Mt(s, t, e, a = {}) {
  const r = a.format ?? ((c) => String(Math.round(c)));
  if ($() || typeof requestAnimationFrame != "function")
    return s.textContent = r(e), () => {
    };
  const o = a.duration ?? 320;
  let i = 0, n = 0, l = !1;
  const d = (c) => {
    if (l) return;
    n || (n = c);
    const f = Math.min(1, (c - n) / o), v = 1 - Math.pow(1 - f, 3);
    s.textContent = r(t + (e - t) * v), f < 1 && (i = requestAnimationFrame(d));
  };
  return i = requestAnimationFrame(d), () => {
    l = !0, cancelAnimationFrame(i);
  };
}
function Ue(s, t) {
  const e = window.setTimeout(s, t);
  return () => window.clearTimeout(e);
}
function De(s, t, e, a) {
  s.removeEventListener(t, e), a && Ct(a);
}
function je(s, t = "uk-view") {
  if (typeof document > "u") return Promise.resolve(s()).then(() => {
  });
  const e = document;
  if ($() || typeof e.startViewTransition != "function")
    return Promise.resolve(s()).then(() => {
    });
  document.documentElement.dataset.ukViewTransition = t;
  try {
    return e.startViewTransition(s).finished.catch(() => {
    }).then(() => {
      delete document.documentElement.dataset.ukViewTransition;
    });
  } catch {
    return delete document.documentElement.dataset.ukViewTransition, Promise.resolve(s()).then(() => {
    });
  }
}
function He() {
  return typeof document < "u" && typeof document.startViewTransition == "function";
}
const _ = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
  "audio[controls]",
  "video[controls]",
  '[contenteditable="true"]'
].join(",");
function Y(s) {
  if (s.hidden || s.closest?.("[hidden]")) return !1;
  const t = (s.ownerDocument.defaultView || window).getComputedStyle(s);
  return t.display !== "none" && t.visibility !== "hidden";
}
function qt(s) {
  const t = s.shadowRoot;
  return t ? Array.from(t.querySelectorAll(_)).find((a) => !a.hasAttribute("disabled") && a.tabIndex >= 0 && Y(a)) ?? null : null;
}
function K(s, t) {
  const e = [], a = (r) => {
    if (r.matches(_)) {
      !r.hasAttribute("disabled") && r.tabIndex >= 0 && Y(r) && e.push({ host: r, target: r });
      return;
    }
    if (r.shadowRoot) {
      const o = qt(r);
      o && Y(r) && e.push({ host: r, target: o });
    }
  };
  return t && t.querySelectorAll("*").forEach((r) => {
    (r.matches(_) || r.shadowRoot) && a(r);
  }), s.querySelectorAll("*").forEach((r) => {
    r.closest("[data-uk-focus-skip]") || a(r);
  }), e;
}
function $t(s, t) {
  return K(s, t).map((e) => e.target);
}
function lt(s, t) {
  const e = K(s, t)[0];
  return e ? (e.target.focus({ preventScroll: !1 }), !0) : !1;
}
function zt(s) {
  let t = s, e = 0;
  for (; e < 4 && t.shadowRoot; ) {
    const r = t.shadowRoot.querySelector(_);
    if (!r) break;
    t = r, e += 1;
  }
  return t;
}
function dt(s) {
  s instanceof HTMLElement && document.contains(s) && (zt(s) || s).focus({ preventScroll: !0 });
}
function ct(s, t, e) {
  if (s.key !== "Tab") return !1;
  const a = K(t, e);
  if (a.length === 0)
    return s.preventDefault(), !0;
  const r = a[0], o = a[a.length - 1];
  let i = e?.activeElement || document.activeElement;
  for (; i?.shadowRoot?.activeElement; ) i = i.shadowRoot.activeElement;
  const n = !i || i === r.target || i === r.host, l = i === o.target || i === o.host;
  if (s.shiftKey) {
    if (n)
      return s.preventDefault(), o.target.focus(), !0;
  } else if (l)
    return s.preventDefault(), r.target.focus(), !0;
  return !1;
}
class Et extends h {
  constructor() {
    super(...arguments), this.button = null;
  }
  static {
    this.observedAttributes = ["variant", "size", "type", "disabled", "loading", "selected", "full"];
  }
  styles() {
    return `
      :host { display: inline-block; vertical-align: middle; }
      :host([full]) { display: block; width: 100%; }
      :host([hidden]) { display: none; }
      .btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        width: 100%; min-height: 44px; padding: 0 20px; border: 1px solid transparent;
        border-radius: var(--uk-radius-pill); background: var(--uk-color-primary); color: var(--uk-color-on-primary);
        font-family: var(--uk-font-sans); font-size: var(--uk-text-md); font-weight: 600; line-height: 1;
        white-space: nowrap; cursor: pointer; user-select: none;
        box-shadow: 0 10px 20px -14px var(--uk-color-primary);
        transition: transform var(--uk-duration-fast) var(--uk-ease-standard),
          background-color var(--uk-duration-fast) var(--uk-ease-standard),
          box-shadow var(--uk-duration-fast) var(--uk-ease-standard),
          border-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard);
      }
      .btn:hover:not(:disabled) { background: var(--uk-primary-hover); transform: translateY(-1px); box-shadow: 0 16px 26px -16px var(--uk-color-primary); }
      .btn:active:not(:disabled) { transform: scale(0.97); box-shadow: none; }
      .btn:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .btn:disabled { cursor: not-allowed; opacity: 0.56; box-shadow: none; transform: none; }
      .btn[data-loading] { cursor: progress; }
      .btn[data-loading] .label, .btn[data-loading] .icon { opacity: 0.55; }
      .btn[data-selected] { box-shadow: 0 0 0 2px var(--uk-color-surface), 0 0 0 4px var(--uk-color-primary); }
      :host([variant="secondary"]) .btn { background: var(--uk-color-surface); color: var(--uk-color-text); border-color: var(--uk-color-border-strong); box-shadow: var(--uk-shadow-sm); }
      :host([variant="secondary"]) .btn:hover:not(:disabled) { background: var(--uk-primary-softer); border-color: var(--uk-color-primary); box-shadow: var(--uk-shadow-md); }
      :host([variant="soft"]) .btn { background: var(--uk-primary-soft); color: var(--uk-color-primary); box-shadow: none; }
      :host([variant="soft"]) .btn:hover:not(:disabled) { background: var(--uk-color-primary); color: var(--uk-color-on-primary); }
      :host([variant="ghost"]) .btn { background: transparent; color: var(--uk-color-text); box-shadow: none; }
      :host([variant="ghost"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      :host([variant="danger"]) .btn { background: var(--uk-color-danger); color: var(--uk-color-on-danger); box-shadow: 0 10px 20px -14px var(--uk-color-danger); }
      :host([variant="danger"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--uk-color-danger) 88%, var(--uk-color-text)); }
      :host([variant="dark"]) .btn { background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); box-shadow: none; }
      :host([variant="dark"]) .btn:hover:not(:disabled) { background: color-mix(in srgb, var(--uk-header-dark-bg) 84%, var(--uk-color-surface)); }
      :host([variant="outline"]) .btn { background: transparent; color: var(--uk-color-primary); border-color: var(--uk-color-primary); box-shadow: none; }
      :host([variant="outline"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); }
      :host([size="sm"]) .btn { min-height: 36px; padding: 0 14px; font-size: var(--uk-text-sm); gap: 6px; }
      :host([size="lg"]) .btn { min-height: 52px; padding: 0 26px; font-size: var(--uk-text-lg); }
      .icon { display: inline-flex; align-items: center; justify-content: center; }
      .icon:empty { display: none; }
      .spinner { display: none; width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: uk-spin 0.8s linear infinite; }
      .btn[data-loading] .spinner { display: inline-block; }
      @keyframes uk-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .spinner { animation: none; border-right-color: currentColor; opacity: 0.6; } .btn:hover:not(:disabled) { transform: none; } }
      html[data-uk-motion="reduced"] .btn { transition: none; }
      html[data-uk-motion="reduced"] .spinner { animation: none; }
    `;
  }
  template() {
    return '<button part="button" class="btn" type="button"><span class="spinner" part="spinner" aria-hidden="true"></span><span class="icon" part="start"><slot name="start"></slot></span><span class="label" part="label"><slot></slot></span><span class="icon" part="end"><slot name="end"></slot></span></button>';
  }
  onMount() {
    this.button = this.q("button"), this.button?.addEventListener("click", (t) => {
      if (this.flag("disabled") || this.flag("loading")) {
        t.preventDefault(), t.stopImmediatePropagation();
        return;
      }
      this.emit("uk-button-press", { variant: this.attr("variant", "primary") });
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    const t = this.button;
    if (!t || !this.isConnected) return;
    const e = this.flag("loading"), a = this.flag("disabled");
    t.disabled = a || e, e ? t.dataset.loading = "true" : delete t.dataset.loading, t.setAttribute("aria-busy", e ? "true" : "false"), this.flag("selected") ? t.setAttribute("aria-pressed", "true") : t.removeAttribute("aria-pressed"), t.type = this.attr("type", "button") || "button";
    const r = this.getAttribute("aria-label");
    r ? t.setAttribute("aria-label", r) : t.removeAttribute("aria-label"), this.flag("disabled") ? t.setAttribute("aria-disabled", "true") : t.removeAttribute("aria-disabled");
  }
}
p("uk-button", Et);
class Tt extends h {
  constructor() {
    super(...arguments), this.button = null;
  }
  static {
    this.observedAttributes = ["label", "title", "variant", "size", "disabled", "selected", "badge"];
  }
  styles() {
    return `
      :host { display: inline-block; vertical-align: middle; }
      .btn {
        position: relative; display: inline-flex; align-items: center; justify-content: center;
        width: 44px; height: 44px; padding: 0; border: 1px solid transparent; border-radius: 50%;
        background: transparent; color: var(--uk-color-text); cursor: pointer;
        transition: transform var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard);
      }
      .btn:hover:not(:disabled) { background: var(--uk-primary-soft); color: var(--uk-color-primary); transform: translateY(-1px); }
      .btn:active:not(:disabled) { transform: scale(0.94); }
      .btn:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .btn[data-selected] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 10px 20px -12px var(--uk-color-primary); }
      :host([variant="soft"]) .btn { background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-sm); }
      :host([variant="soft"]) .btn:hover:not(:disabled) { background: var(--uk-primary-soft); }
      :host([variant="solid"]) .btn { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 12px 24px -14px var(--uk-color-primary); }
      :host([variant="solid"]) .btn:hover:not(:disabled) { background: var(--uk-primary-hover); color: var(--uk-color-on-primary); }
      :host([variant="outline"]) .btn { border-color: var(--uk-color-border-strong); background: transparent; }
      :host([variant="dark"]) .btn { background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); }
      :host([size="sm"]) .btn { width: 36px; height: 36px; }
      :host([size="lg"]) .btn { width: 52px; height: 52px; }
      ::slotted(svg) { width: 20px; height: 20px; }
      :host([size="sm"]) ::slotted(svg) { width: 18px; height: 18px; }
      :host([size="lg"]) ::slotted(svg) { width: 24px; height: 24px; }
      .badge { position: absolute; top: 3px; right: 1px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--uk-color-danger); color: var(--uk-color-on-danger); font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; border: 2px solid var(--uk-color-surface); }
      @media (hover: none) { .btn { min-width: 44px; min-height: 44px; } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover:not(:disabled), .btn:active:not(:disabled) { transform: none; } }
    `;
  }
  template() {
    return '<button part="button" class="btn" type="button"><slot></slot><span class="badge" part="badge" hidden></span></button>';
  }
  onMount() {
    this.button = this.q("button"), this.button?.addEventListener("click", (t) => {
      this.flag("disabled") && (t.preventDefault(), t.stopImmediatePropagation());
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    const t = this.button;
    if (!t || !this.isConnected) return;
    t.disabled = this.flag("disabled"), t.setAttribute("aria-label", this.attr("label", this.attr("title", "图标按钮"))), this.attr("title") ? t.title = this.attr("title") : t.removeAttribute("title"), this.flag("selected") ? t.setAttribute("aria-pressed", "true") : t.removeAttribute("aria-pressed"), this.flag("selected") ? t.dataset.selected = "true" : delete t.dataset.selected;
    const e = this.q(".badge"), a = this.attr("badge");
    e && (e.hidden = !a, e.textContent = a, e.setAttribute("aria-label", a ? `${a} 条未读` : ""));
  }
}
p("uk-icon-button", Tt);
let Lt = 0;
class St extends h {
  constructor() {
    super(), this.uid = `uk-input-${++Lt}`, this.input = null, this.verbatim = !1, this.internals = null;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["label", "placeholder", "helper", "error", "value", "type", "name", "required", "disabled", "readonly", "clearable", "size", "invalid", "hide-label"];
  }
  styles() {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text); line-height: 1.35; }
      .label .req { color: var(--uk-color-danger); margin-left: 2px; }
      .control { position: relative; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; border-radius: var(--uk-radius-control); background: var(--uk-color-surface); border: 1px solid var(--uk-color-border-strong); transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .control:hover { border-color: var(--uk-color-primary); }
      .control:focus-within { border-color: var(--uk-color-primary); box-shadow: var(--uk-focus-ring); }
      :host([invalid]) .control, .control[data-invalid] { border-color: var(--uk-color-danger); box-shadow: 0 0 0 3px var(--uk-danger-soft); }
      .control[data-disabled] { background: var(--uk-surface-alt, var(--uk-color-surface-alt)); opacity: 0.72; cursor: not-allowed; }
      input { flex: 1; min-width: 0; height: 42px; border: 0; outline: 0; background: transparent; color: var(--uk-color-text); font-size: var(--uk-text-md); line-height: 1.4; }
      input::placeholder { color: var(--uk-color-text-muted); opacity: 1; }
      input:disabled { cursor: not-allowed; }
      .affix { display: inline-flex; align-items: center; color: var(--uk-color-text-muted); font-size: var(--uk-text-sm); flex: none; }
      .affix:empty { display: none; }
      .clear { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: var(--uk-color-text-muted); flex: none; }
      .clear:hover { background: var(--uk-neutral-soft); color: var(--uk-color-text); }
      .msg { font-size: var(--uk-text-xs); line-height: 1.45; color: var(--uk-color-text-muted); }
      .msg.error { color: var(--uk-color-danger); font-weight: 500; }
      :host([size="sm"]) .control { min-height: 38px; padding: 0 10px; }
      :host([size="sm"]) input { height: 36px; font-size: var(--uk-text-sm); }
      .field[data-invalid] input { caret-color: var(--uk-color-danger); }
      .field[data-invalid] { animation: uk-shake-subtle 180ms var(--uk-ease-standard) 1; }
      @keyframes uk-shake-subtle { 0%,100% { transform: translateX(0); } 33% { transform: translateX(-2px); } 66% { transform: translateX(2px); } }
      :host([hide-label]) .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .field[data-invalid] { animation: none; } .control { transition: none; } }
    `;
  }
  template() {
    return `<div class="field" part="field">
      <label class="label" part="label" for="${this.uid}"><span class="label-text"></span><span class="req" aria-hidden="true">*</span></label>
      <div class="control" part="control">
        <span class="affix" part="prefix"><slot name="prefix"></slot></span>
        <input part="input" id="${this.uid}" autocomplete="off" />
        <button class="clear" part="clear" type="button" hidden aria-label="清除输入">${u("x", 16)}</button>
        <span class="affix" part="suffix"><slot name="suffix"></slot></span>
      </div>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }
  onMount() {
    this.input = this.q("input");
    const t = this.input;
    if (!t) return;
    const e = this.attr("value");
    e && (t.value = e), t.addEventListener("input", () => {
      this.emit("uk-input", { value: t.value, name: this.attr("name") }), this.syncClear(), this.internals?.setFormValue(t.value);
    }), t.addEventListener("change", () => {
      this.emit("uk-change", { value: t.value, name: this.attr("name") });
    }), this.q(".clear")?.addEventListener("click", () => {
      t.value = "", t.focus(), t.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 })), this.emit("uk-clear", { name: this.attr("name") });
    }), this.update();
  }
  get value() {
    return this.input?.value ?? this.attr("value");
  }
  set value(t) {
    this.verbatim = !0;
    const e = t ?? "";
    this.input && (this.input.value = e), this.internals?.setFormValue(e), this.syncClear(), this.verbatim = !1;
  }
  get name() {
    return this.attr("name");
  }
  get disabled() {
    return this.flag("disabled");
  }
  set disabled(t) {
    this.setFlag("disabled", t);
  }
  get invalid() {
    return this.flag("invalid");
  }
  set invalid(t) {
    this.setFlag("invalid", t);
  }
  formResetCallback() {
    this.value = this.attr("value");
  }
  focus(t) {
    this.input?.focus(t);
  }
  attributeChangedCallback(t, e, a) {
    t === "value" && this.input && !this.verbatim && (this.input.value = a ?? "", this.internals?.setFormValue(a ?? "")), this.update();
  }
  syncClear() {
    const t = this.q(".clear");
    if (!t) return;
    const e = !!this.input?.value;
    t.hidden = !(this.flag("clearable") && e && !this.flag("disabled") && !this.flag("readonly"));
  }
  update() {
    const t = this.input;
    if (!t || !this.isConnected) return;
    t.type = this.attr("type", "text"), t.name = this.attr("name"), t.placeholder = this.attr("placeholder"), t.required = this.flag("required"), t.disabled = this.flag("disabled"), t.readOnly = this.flag("readonly");
    const e = this.attr("error"), a = !!e || this.flag("invalid"), r = this.q(".label-text");
    r && (r.textContent = this.attr("label", "输入框"));
    const o = this.q(".req");
    o && (o.hidden = !this.flag("required"));
    const i = this.q(".field");
    i && i.toggleAttribute("data-invalid", a), this.q(".control")?.toggleAttribute("data-disabled", this.flag("disabled"));
    const l = this.q(".msg");
    l && (l.textContent = e || this.attr("helper"), l.hidden = !l.textContent, l.classList.toggle("error", !!e)), t.setAttribute("aria-invalid", a ? "true" : "false"), t.setAttribute("aria-describedby", `${this.uid}-msg`), this.flag("required") && t.setAttribute("aria-required", "true"), this.internals && (e ? this.internals.setValidity({ customError: !0 }, e, t) : this.flag("required") && !t.value ? this.internals.setValidity({ valueMissing: !0 }, "请填写此字段", t) : this.internals.setValidity({}, "", t)), this.syncClear();
  }
}
p("uk-input", St);
let Ut = 0;
class Dt extends h {
  constructor() {
    super(), this.uid = `uk-textarea-${++Ut}`, this.textarea = null, this.internals = null;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["label", "placeholder", "helper", "error", "value", "name", "required", "disabled", "readonly", "maxlength", "rows", "counter", "invalid", "hide-label"];
  }
  styles() {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
      .label { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text); }
      .counter { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
      textarea { width: 100%; min-height: 104px; padding: 11px 12px; resize: vertical; border-radius: var(--uk-radius-control); border: 1px solid var(--uk-color-border-strong); background: var(--uk-color-surface); color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-md); line-height: 1.55; transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      textarea::placeholder { color: var(--uk-color-text-muted); opacity: 1; }
      textarea:hover:not(:disabled) { border-color: var(--uk-color-primary); }
      textarea:focus { outline: 0; border-color: var(--uk-color-primary); box-shadow: var(--uk-focus-ring); }
      textarea[data-invalid] { border-color: var(--uk-color-danger); box-shadow: 0 0 0 3px var(--uk-danger-soft); }
      textarea:disabled { background: var(--uk-color-surface-alt); opacity: 0.72; cursor: not-allowed; }
      .msg { font-size: var(--uk-text-xs); line-height: 1.45; color: var(--uk-color-text-muted); }
      .msg.error { color: var(--uk-color-danger); font-weight: 500; }
      :host([hide-label]) .label-row { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
      @media (prefers-reduced-motion: reduce) { textarea { transition: none; } }
    `;
  }
  template() {
    return `<div class="field" part="field">
      <div class="label-row">
        <label class="label" part="label" for="${this.uid}"></label>
        <span class="counter" part="counter" hidden></span>
      </div>
      <textarea part="textarea" id="${this.uid}"></textarea>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }
  onMount() {
    this.textarea = this.q("textarea");
    const t = this.textarea;
    t && (t.value = this.attr("value"), t.addEventListener("input", () => {
      this.emit("uk-input", { value: t.value, name: this.attr("name") }), this.internals?.setFormValue(t.value), this.updateCounter(), this.updateValidity();
    }), t.addEventListener("change", () => this.emit("uk-change", { value: t.value, name: this.attr("name") })), this.update());
  }
  get value() {
    return this.textarea?.value ?? this.attr("value");
  }
  set value(t) {
    const e = t ?? "";
    this.textarea && (this.textarea.value = e), this.internals?.setFormValue(e), this.updateCounter();
  }
  get name() {
    return this.attr("name");
  }
  formResetCallback() {
    this.value = this.attr("value");
  }
  focus(t) {
    this.textarea?.focus(t);
  }
  attributeChangedCallback(t, e, a) {
    t === "value" && this.textarea && this.textarea.value !== (a ?? "") && (this.textarea.value = a ?? "", this.internals?.setFormValue(a ?? "")), this.update();
  }
  updateCounter() {
    const t = this.textarea, e = this.q(".counter");
    if (!t || !e) return;
    const a = Number(this.attr("maxlength", "0")) || 0, r = this.flag("counter") || a > 0;
    e.hidden = !r, e.textContent = a > 0 ? `${t.value.length} / ${a}` : `${t.value.length} 字`;
  }
  updateValidity() {
    const t = this.textarea;
    if (!t || !this.internals) return;
    const e = this.attr("error");
    e ? this.internals.setValidity({ customError: !0 }, e, t) : this.flag("required") && !t.value.trim() ? this.internals.setValidity({ valueMissing: !0 }, "请填写此字段", t) : this.internals.setValidity({}, "", t);
  }
  update() {
    const t = this.textarea;
    if (!t || !this.isConnected) return;
    t.name = this.attr("name"), t.placeholder = this.attr("placeholder"), t.required = this.flag("required"), t.disabled = this.flag("disabled"), t.readOnly = this.flag("readonly");
    const e = Number(this.attr("maxlength", "0")) || 0;
    e > 0 ? t.maxLength = e : t.removeAttribute("maxlength"), t.rows = Number(this.attr("rows", "3")) || 3;
    const a = this.attr("error"), r = !!a || this.flag("invalid");
    t.toggleAttribute("data-invalid", r), t.setAttribute("aria-invalid", r ? "true" : "false"), t.setAttribute("aria-describedby", `${this.uid}-msg`);
    const o = this.q(".label");
    o && (o.textContent = this.attr("label", "多行输入"));
    const i = this.q(".msg");
    i && (i.textContent = a || this.attr("helper"), i.hidden = !i.textContent, i.classList.toggle("error", !!a)), this.updateCounter(), this.updateValidity();
  }
}
p("uk-textarea", Dt);
let jt = 0;
class Ht extends h {
  constructor() {
    super(), this.uid = `uk-select-${++jt}`, this.select = null, this.internals = null, this._options = null;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["label", "placeholder", "helper", "error", "name", "value", "disabled", "required", "invalid", "size", "hide-label"];
  }
  styles() {
    return `
      :host { display: block; }
      .field { display: flex; flex-direction: column; gap: 6px; }
      .label { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text); }
      .label .req { color: var(--uk-color-danger); margin-left: 2px; }
      .wrap { position: relative; display: flex; align-items: center; }
      select { appearance: none; -webkit-appearance: none; width: 100%; min-height: 44px; padding: 0 38px 0 12px; border-radius: var(--uk-radius-control); border: 1px solid var(--uk-color-border-strong); background: var(--uk-color-surface); color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-md); line-height: 1.4; cursor: pointer; transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      select:hover:not(:disabled) { border-color: var(--uk-color-primary); }
      select:focus-visible { outline: 0; border-color: var(--uk-color-primary); box-shadow: var(--uk-focus-ring); }
      select:disabled { background: var(--uk-color-surface-alt); opacity: 0.72; cursor: not-allowed; }
      select[data-invalid] { border-color: var(--uk-color-danger); box-shadow: 0 0 0 3px var(--uk-danger-soft); }
      .chevron { position: absolute; right: 12px; color: var(--uk-color-text-muted); pointer-events: none; display: inline-flex; }
      .msg { font-size: var(--uk-text-xs); line-height: 1.45; color: var(--uk-color-text-muted); }
      .msg.error { color: var(--uk-color-danger); font-weight: 500; }
      :host([size="sm"]) select { min-height: 38px; font-size: var(--uk-text-sm); }
      :host([hide-label]) .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
      @media (prefers-reduced-motion: reduce) { select { transition: none; } }
    `;
  }
  template() {
    return `<div class="field" part="field">
      <label class="label" part="label" for="${this.uid}"><span class="label-text"></span><span class="req" aria-hidden="true">*</span></label>
      <div class="wrap">
        <select part="select" id="${this.uid}"></select>
        <span class="chevron" aria-hidden="true">${u("chevron-down", 18)}</span>
      </div>
      <div class="msg" part="message" id="${this.uid}-msg"></div>
    </div>`;
  }
  onMount() {
    this.select = this.q("select");
    const t = this.select;
    t && (this.populate(), t.addEventListener("change", () => {
      this.internals?.setFormValue(t.value), this.emit("uk-change", { value: t.value, name: this.attr("name") });
    }), this.update());
  }
  get options() {
    return this._options ?? this.readLightOptions();
  }
  set options(t) {
    this._options = t ?? [], this.select && (this.populate(), this.update());
  }
  get value() {
    return this.select?.value ?? this.attr("value");
  }
  set value(t) {
    this.select && (this.select.value = t ?? "", this.internals?.setFormValue(this.select.value));
  }
  readLightOptions() {
    return Array.from(this.querySelectorAll("option")).map((t) => ({
      label: t.textContent?.trim() || t.value,
      value: t.getAttribute("value") ?? t.textContent?.trim() ?? "",
      disabled: t.hasAttribute("disabled")
    }));
  }
  populate() {
    const t = this.select;
    if (!t) return;
    const e = this.options, a = this.attr("placeholder"), r = [];
    a && r.push(`<option value="" disabled>${m(a)}</option>`), e.forEach((i) => r.push(`<option value="${m(i.value)}"${i.disabled ? " disabled" : ""}>${m(i.label)}</option>`)), t.innerHTML = r.join("");
    const o = this.attr("value");
    o && e.some((i) => i.value === o) ? t.value = o : !a && e.length > 0 && (t.value = e[0].value);
  }
  formResetCallback() {
    this.value = this.attr("value");
  }
  attributeChangedCallback(t) {
    if (t === "value" && this.select) {
      const e = this.attr("value");
      e && (this.select.value = e), this.internals?.setFormValue(this.select.value);
    }
    this.update();
  }
  update() {
    const t = this.select;
    if (!t || !this.isConnected) return;
    t.name = this.attr("name"), t.disabled = this.flag("disabled"), t.required = this.flag("required");
    const e = this.attr("error"), a = !!e || this.flag("invalid");
    t.toggleAttribute("data-invalid", a), t.setAttribute("aria-invalid", a ? "true" : "false"), t.setAttribute("aria-describedby", `${this.uid}-msg`);
    const r = this.q(".label-text");
    r && (r.textContent = this.attr("label", "请选择"));
    const o = this.q(".req");
    o && (o.hidden = !this.flag("required"));
    const i = this.q(".msg");
    i && (i.textContent = e || this.attr("helper"), i.hidden = !i.textContent, i.classList.toggle("error", !!e)), this.internals && (e ? this.internals.setValidity({ customError: !0 }, e, t) : this.flag("required") && !t.value ? this.internals.setValidity({ valueMissing: !0 }, "请选择一项", t) : this.internals.setValidity({}, "", t), this.internals.setFormValue(t.value));
  }
}
p("uk-select", Ht);
class Nt extends h {
  constructor() {
    super(), this.input = null, this.internals = null, this.syncing = !1;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["label", "description", "checked", "indeterminate", "disabled", "invalid", "name", "value", "required"];
  }
  styles() {
    return `
      :host { display: inline-block; }
      .row { display: inline-flex; align-items: flex-start; gap: 10px; cursor: pointer; min-height: 44px; padding: 10px 0; }
      .row[data-disabled] { cursor: not-allowed; opacity: 0.6; }
      .box { position: relative; width: 20px; height: 20px; flex: none; margin-top: 1px; }
      input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; z-index: 1; }
      .mark { position: absolute; inset: 0; border-radius: 6px; border: 1.5px solid var(--uk-color-border-strong); background: var(--uk-color-surface); color: var(--uk-color-on-primary); display: flex; align-items: center; justify-content: center; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), border-color var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard); }
      .mark svg { opacity: 0; transform: scale(0.6); transition: opacity var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      input:checked + .mark, input:indeterminate + .mark { background: var(--uk-color-primary); border-color: var(--uk-color-primary); }
      input:checked + .mark svg, input:indeterminate + .mark .dash { opacity: 1; transform: scale(1); }
      .dash { position: absolute; width: 10px; height: 2px; border-radius: 2px; background: var(--uk-color-on-primary); opacity: 0; transform: scale(0.6); transition: opacity var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      input:indeterminate + .mark .check { opacity: 0; }
      input:focus-visible + .mark { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .row:hover .mark { border-color: var(--uk-color-primary); }
      .box[data-invalid] .mark { border-color: var(--uk-color-danger); }
      input:active + .mark { transform: scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 2px; font-size: var(--uk-text-md); line-height: 1.4; }
      .label { font-weight: 500; color: var(--uk-color-text); }
      .desc { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { .mark, .mark svg, .dash { transition: none; } input:active + .mark { transform: none; } }
    `;
  }
  template() {
    return `<label class="row" part="wrapper"><span class="box" part="box">
      <input type="checkbox" part="input" />
      <span class="mark" part="mark" aria-hidden="true"><svg class="check" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7.2 5.6 10.2 11.5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="dash"></span></span>
      </span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></label>`;
  }
  onMount() {
    this.input = this.q("input");
    const t = this.input;
    t && (t.addEventListener("change", () => {
      this.syncing = !0, this.setFlag("checked", t.checked), t.checked && this.removeAttribute("indeterminate"), this.syncing = !1, this.internals?.setFormValue(t.checked ? this.attr("value", "on") : null), this.emit("uk-change", { checked: t.checked, value: this.attr("value", "on"), name: this.attr("name") });
    }), this.sync());
  }
  get checked() {
    return this.input?.checked ?? this.flag("checked");
  }
  set checked(t) {
    this.setFlag("checked", t), this.input && (this.input.checked = t);
  }
  formResetCallback() {
    this.checked = this.flag("default-checked");
  }
  attributeChangedCallback(t) {
    this.syncing || (t === "checked" || t === "indeterminate" || t === "disabled") && this.sync();
  }
  sync() {
    const t = this.input;
    if (!t || !this.isConnected) return;
    t.checked = this.flag("checked"), t.indeterminate = this.flag("indeterminate"), t.disabled = this.flag("disabled"), t.required = this.flag("required"), t.name = this.attr("name"), t.value = this.attr("value", "on"), t.setAttribute("aria-invalid", this.flag("invalid") ? "true" : "false");
    const e = this.q(".label");
    e && (e.textContent = this.attr("label"), e.hidden = !e.textContent);
    const a = this.q(".desc");
    a && (a.textContent = this.attr("description")), this.q(".row")?.toggleAttribute("data-disabled", this.flag("disabled")), this.q(".box")?.toggleAttribute("data-invalid", this.flag("invalid")), this.q(".mark")?.classList.toggle("visible", this.flag("checked") || this.flag("indeterminate")), this.internals && (this.internals.setFormValue(t.checked ? t.value : null), this.flag("required") && !t.checked ? this.internals.setValidity({ valueMissing: !0 }, "请勾选此项", t) : this.internals.setValidity({}, "", t));
  }
}
p("uk-checkbox", Nt);
class _t extends h {
  constructor() {
    super(), this.internals = null;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["label", "description", "checked", "disabled", "invalid", "name", "value"];
  }
  styles() {
    return `
      :host { display: inline-block; outline: none; }
      .row { display: inline-flex; align-items: flex-start; gap: 10px; min-height: 44px; padding: 10px 0; cursor: pointer; }
      :host([disabled]) .row { cursor: not-allowed; opacity: 0.58; }
      .dot { position: relative; width: 20px; height: 20px; flex: none; margin-top: 1px; border-radius: 50%; border: 1.5px solid var(--uk-color-border-strong); background: var(--uk-color-surface); display: inline-flex; align-items: center; justify-content: center; transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard); }
      .dot::after { content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--uk-color-primary); transform: scale(0); transition: transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      :host([checked]) .dot { border-color: var(--uk-color-primary); }
      :host([checked]) .dot::after { transform: scale(1); }
      .row:hover .dot { border-color: var(--uk-color-primary); }
      :host(:focus-visible) .dot { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      :host([invalid]) .dot { border-color: var(--uk-color-danger); }
      :host(:active) .dot { transform: scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 2px; font-size: var(--uk-text-md); line-height: 1.4; }
      .label { font-weight: 500; }
      .desc { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { .dot, .dot::after { transition: none; } }
    `;
  }
  template() {
    return '<div class="row" part="wrapper"><span class="dot" part="dot" aria-hidden="true"></span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></div>';
  }
  onMount() {
    this.setAttribute("role", "radio"), this.hasAttribute("tabindex") || this.setAttribute("tabindex", this.flag("checked") ? "0" : "-1"), this.addEventListener("click", () => this.select()), this.addEventListener("keydown", (t) => {
      if (!this.flag("disabled")) {
        if (t.key === " " || t.key === "Enter")
          t.preventDefault(), this.select();
        else if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(t.key)) {
          t.preventDefault();
          const e = t.key === "ArrowRight" || t.key === "ArrowDown" ? 1 : -1;
          this.moveFocus(e, !0);
        }
      }
    }), this.reflect();
  }
  get checked() {
    return this.flag("checked");
  }
  set checked(t) {
    t ? (this.peers().forEach((e) => {
      e !== this && e.removeAttribute("checked");
    }), this.setAttribute("checked", "")) : this.removeAttribute("checked"), this.reflect();
  }
  get value() {
    return this.attr("value", "on");
  }
  peers() {
    const t = this.getRootNode(), e = this.attr("name");
    return Array.from(t.querySelectorAll("uk-radio")).filter((a) => a.attr("name") === e);
  }
  select() {
    if (this.flag("disabled")) return;
    const t = !this.flag("checked");
    this.checked = !0, t && this.emit("uk-change", { value: this.value, name: this.attr("name") });
  }
  moveFocus(t, e) {
    const a = this.peers().filter((i) => !i.flag("disabled"));
    if (a.length === 0) return;
    const r = a.indexOf(this), o = a[(r + t + a.length) % a.length];
    a.forEach((i) => i.setAttribute("tabindex", i === o ? "0" : "-1")), o.focus(), e && o.select();
  }
  attributeChangedCallback(t, e, a) {
    t === "checked" && a !== null && this.peers().forEach((r) => {
      r !== this && r.removeAttribute("checked");
    }), this.reflect();
  }
  reflect() {
    if (!this.isConnected) return;
    this.setAttribute("aria-checked", this.flag("checked") ? "true" : "false"), this.setAttribute("aria-disabled", this.flag("disabled") ? "true" : "false"), this.setAttribute("aria-label", this.attr("label", this.attr("value", "选项")));
    const t = this.q(".desc");
    t && (t.textContent = this.attr("description"));
    const e = this.q(".label");
    e && (e.textContent = this.attr("label")), (this.flag("checked") || !this.hasAttribute("tabindex")) && this.setAttribute("tabindex", this.flag("disabled") ? "-1" : this.flag("checked") ? "0" : this.getAttribute("tabindex") || "-1"), this.flag("disabled") && this.setAttribute("tabindex", "-1"), this.internals?.setFormValue(this.flag("checked") ? this.value : null);
  }
}
p("uk-radio", _t);
class Ft extends h {
  constructor() {
    super(), this.button = null, this.internals = null;
    try {
      this.internals = this.attachInternals?.() ?? null;
    } catch {
      this.internals = null;
    }
  }
  static {
    this.formAssociated = !0;
  }
  static {
    this.observedAttributes = ["checked", "disabled", "label", "description", "name", "value", "size"];
  }
  styles() {
    return `
      :host { display: inline-block; }
      .switch { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 4px 2px; border: 0; background: transparent; text-align: left; border-radius: var(--uk-radius-sm); cursor: pointer; }
      .switch:disabled { cursor: not-allowed; opacity: 0.55; }
      .track { position: relative; width: 44px; height: 26px; flex: none; border-radius: 999px; background: var(--uk-color-border-strong); transition: background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .thumb { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--uk-color-surface); box-shadow: var(--uk-shadow-sm); transition: transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      :host([checked]) .track { background: var(--uk-color-primary); }
      :host([checked]) .thumb { transform: translateX(18px); }
      .switch:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .switch:active .thumb { transform: scale(0.92); }
      :host([checked]) .switch:active .thumb { transform: translateX(18px) scale(0.92); }
      .copy { display: flex; flex-direction: column; gap: 1px; }
      .label { font-size: var(--uk-text-md); font-weight: 500; color: var(--uk-color-text); line-height: 1.35; }
      .desc { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); line-height: 1.4; }
      :host([size="sm"]) .track { width: 38px; height: 22px; }
      :host([size="sm"]) .thumb { width: 16px; height: 16px; }
      :host([size="sm"][checked]) .thumb { transform: translateX(16px); }
      @media (prefers-reduced-motion: reduce) { .track, .thumb { transition: none; } }
    `;
  }
  template() {
    return '<button type="button" class="switch" part="switch" role="switch" aria-checked="false"><span class="track" part="track" aria-hidden="true"><span class="thumb" part="thumb"></span></span><span class="copy"><span class="label" part="label"></span><span class="desc" part="description"></span></span></button>';
  }
  onMount() {
    this.button = this.q("button"), this.button?.addEventListener("click", () => this.toggle()), this.sync();
  }
  get checked() {
    return this.flag("checked");
  }
  set checked(t) {
    this.setFlag("checked", t), this.sync();
  }
  toggle() {
    if (this.flag("disabled")) return;
    const t = !this.flag("checked");
    this.emit("uk-change", { checked: t, name: this.attr("name") }, { cancelable: !0 }) && (this.setFlag("checked", t), this.internals?.setFormValue(t ? this.attr("value", "on") : null));
  }
  formResetCallback() {
    this.checked = !1;
  }
  attributeChangedCallback() {
    this.sync();
  }
  sync() {
    const t = this.button;
    if (!t || !this.isConnected) return;
    t.disabled = this.flag("disabled"), t.setAttribute("aria-checked", this.flag("checked") ? "true" : "false"), t.setAttribute("aria-label", this.attr("label", "开关")), t.name = this.attr("name");
    const e = this.q(".label");
    e && (e.textContent = this.attr("label"), e.hidden = !e.textContent);
    const a = this.q(".desc");
    a && (a.textContent = this.attr("description")), this.internals?.setFormValue(this.flag("checked") ? this.attr("value", "on") : null);
  }
}
p("uk-switch", Ft);
class It extends h {
  constructor() {
    super(...arguments), this.badge = null;
  }
  static {
    this.observedAttributes = ["tone", "variant", "dot", "pulse", "dismissible", "label"];
  }
  styles() {
    return `
      :host { display: inline-flex; vertical-align: middle; }
      .badge { display: inline-flex; align-items: center; gap: 6px; min-height: 26px; padding: 3px 10px; border-radius: var(--uk-radius-pill); background: var(--uk-neutral-soft); color: var(--uk-color-text); font-size: var(--uk-text-xs); font-weight: 600; line-height: 1.35; white-space: nowrap; border: 1px solid transparent; }
      .badge[data-variant="solid"] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); }
      .badge[data-variant="outline"] { background: transparent; border-color: currentColor; }
      .badge[data-tone="info"] { background: var(--uk-info-soft); color: var(--uk-color-info); }
      .badge[data-tone="success"] { background: var(--uk-success-soft); color: var(--uk-color-success); }
      .badge[data-tone="warning"] { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      .badge[data-tone="danger"] { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .badge[data-tone="pink"] { background: color-mix(in srgb, var(--uk-accent-pink) 26%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-tone="mint"] { background: color-mix(in srgb, var(--uk-accent-mint) 34%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-tone="yellow"] { background: color-mix(in srgb, var(--uk-accent-yellow) 36%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-tone="blue"] { background: color-mix(in srgb, var(--uk-accent-blue) 28%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-tone="violet"] { background: color-mix(in srgb, var(--uk-accent-violet) 24%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-tone="coral"] { background: color-mix(in srgb, var(--uk-accent-coral) 28%, var(--uk-color-surface)); color: var(--uk-color-text); }
      .badge[data-variant="solid"][data-tone="info"] { background: var(--uk-color-info); color: var(--uk-color-on-info); }
      .badge[data-variant="solid"][data-tone="success"] { background: var(--uk-color-success); color: var(--uk-color-on-success); }
      .badge[data-variant="solid"][data-tone="warning"] { background: var(--uk-color-warning); color: var(--uk-color-on-warning); }
      .badge[data-variant="solid"][data-tone="danger"] { background: var(--uk-color-danger); color: var(--uk-color-on-danger); }
      .badge[data-variant="solid"][data-tone="pink"] { background: var(--uk-accent-pink); color: var(--uk-accent-ink); }
      .badge[data-variant="solid"][data-tone="mint"] { background: var(--uk-accent-mint); color: var(--uk-accent-ink); }
      .badge[data-variant="solid"][data-tone="yellow"] { background: var(--uk-accent-yellow); color: var(--uk-accent-ink); }
      .badge[data-variant="solid"][data-tone="blue"] { background: var(--uk-accent-blue); color: var(--uk-accent-ink); }
      .badge[data-variant="solid"][data-tone="violet"] { background: var(--uk-accent-violet); color: var(--uk-color-on-primary); }
      .badge[data-variant="solid"][data-tone="coral"] { background: var(--uk-accent-coral); color: var(--uk-accent-ink); }
      .badge[data-variant="outline"] { background: transparent; }
      .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }
      .dot[data-pulse] { animation: uk-pulse-dot 1200ms var(--uk-ease-standard) infinite; }
      .close { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-right: -6px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; }
      .close:hover { background: color-mix(in srgb, currentColor 16%, transparent); }
      .close:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
      @keyframes uk-pulse-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .dot[data-pulse] { animation: none; } }
    `;
  }
  template() {
    return `<span class="badge" part="badge"><span class="dot" part="dot" hidden></span><slot></slot><button class="close" part="close" type="button" hidden aria-label="移除标签">${u("x", 12)}</button></span>`;
  }
  onMount() {
    this.badge = this.q(".badge"), this.q(".close")?.addEventListener("click", (t) => {
      t.stopPropagation(), this.emit("uk-dismiss", { label: this.textContent?.trim() ?? "" }, { cancelable: !0 }) && this.remove();
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    const t = this.badge;
    if (!t || !this.isConnected) return;
    t.dataset.tone = this.attr("tone", "neutral"), t.dataset.variant = this.attr("variant", "soft");
    const e = this.q(".dot");
    e && (e.hidden = !this.flag("dot"), this.flag("pulse") ? e.setAttribute("data-pulse", "") : e.removeAttribute("data-pulse"));
    const a = this.q(".close");
    a && (a.hidden = !this.flag("dismissible"));
    const r = this.attr("label");
    r && t.setAttribute("aria-label", r);
  }
}
p("uk-badge", It);
class Bt extends h {
  constructor() {
    super(...arguments), this.img = null;
  }
  static {
    this.observedAttributes = ["src", "name", "alt", "size", "status", "shape", "count", "decorative", "tone"];
  }
  styles() {
    return `
      :host { display: inline-flex; align-items: center; vertical-align: middle; }
      .wrap { position: relative; display: inline-flex; align-items: center; }
      .avatar { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; overflow: visible; flex: none; background: var(--uk-gradient-violet); color: var(--uk-on-dark); font-family: var(--uk-font-display); font-weight: 700; font-size: 14px; line-height: 1; letter-spacing: -0.02em; box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--uk-on-dark) 45%, transparent); }
      :host([shape="rounded"]) .avatar { border-radius: 30%; }
      .avatar[data-tone="1"] { background: var(--uk-gradient-blue); }
      .avatar[data-tone="2"] { background: var(--uk-gradient-coral); color: var(--uk-accent-ink); }
      .avatar[data-tone="3"] { background: var(--uk-gradient-mint); color: var(--uk-accent-ink); }
      .avatar[data-tone="4"] { background: var(--uk-gradient-pink); color: var(--uk-accent-ink); }
      img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; opacity: 0; transition: opacity var(--uk-duration-fast) var(--uk-ease-standard); }
      img[data-loaded="true"] { opacity: 1; }
      .initials { user-select: none; }
      .status { position: absolute; right: -1px; bottom: -1px; width: 11px; height: 11px; border-radius: 50%; background: var(--uk-color-border-strong); border: 2px solid var(--uk-color-surface); }
      .status[data-status="online"] { background: var(--uk-color-success); }
      .status[data-status="busy"] { background: var(--uk-color-danger); }
      .status[data-status="away"] { background: var(--uk-color-warning); }
      .more { display: inline-flex; align-items: center; justify-content: center; min-width: 34px; height: 34px; margin-left: -10px; padding: 0 8px; border-radius: 999px; background: var(--uk-color-surface); color: var(--uk-color-text); border: 2px solid var(--uk-color-border); font-size: var(--uk-text-xs); font-weight: 700; box-shadow: var(--uk-shadow-sm); }
      :host([size="xs"]) .avatar { width: 26px; height: 26px; font-size: 10px; } :host([size="xs"]) .status { width: 8px; height: 8px; }
      :host([size="sm"]) .avatar { width: 32px; height: 32px; font-size: 11px; }
      :host([size="lg"]) .avatar { width: 52px; height: 52px; font-size: 17px; }
      :host([size="xl"]) .avatar { width: 68px; height: 68px; font-size: 22px; }
      @media (prefers-reduced-motion: reduce) { img { transition: none; } }
    `;
  }
  template() {
    return '<span class="wrap" part="wrap"><span class="avatar" part="avatar"><span class="initials" part="initials" aria-hidden="true"></span><img part="image" alt="" hidden /><span class="status" part="status" hidden></span></span><span class="more" part="more" hidden></span></span>';
  }
  onMount() {
    this.img = this.q("img"), this.img?.addEventListener("load", () => {
      this.img && (this.img.dataset.loaded = "true");
    }), this.img?.addEventListener("error", () => {
      this.img && (this.img.hidden = !0, this.img.dataset.loaded = "false"), this.q(".avatar")?.setAttribute("data-fallback", "true");
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  initials(t) {
    const e = t.trim().split(/\s+/).filter(Boolean);
    if (e.length === 0) return "?";
    if (e.length === 1) {
      const a = e[0];
      return /[\u4e00-\u9fff]/.test(a) ? a.slice(0, 2) : a.slice(0, 2).toUpperCase();
    }
    return (e[0][0] + e[e.length - 1][0]).toUpperCase();
  }
  update() {
    const t = this.q(".avatar");
    if (!t || !this.isConnected) return;
    const e = this.attr("name", "访客"), a = this.img, r = this.attr("src"), o = this.attr("alt", e), i = this.flag("decorative"), n = this.q(".initials");
    n && (n.textContent = this.initials(e)), a && (a.alt = i ? "" : o, r ? (a.hidden = !1, a.getAttribute("src") !== r && (a.dataset.loaded = "false", a.src = r)) : (a.hidden = !0, a.removeAttribute("src")));
    const l = this.q(".status"), d = this.attr("status");
    l && (l.hidden = !d, l.dataset.status = d);
    const c = Number(this.attr("count", "0")), f = this.q(".more");
    f && (f.hidden = !(c > 0), f.textContent = `+${c}`);
    let v = this.attr("tone");
    if (!v) {
      let C = 0;
      for (const k of e) C = (C * 31 + k.charCodeAt(0)) % 5;
      v = String(C);
    }
    t.dataset.tone = v, i ? (this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-label")) : (this.removeAttribute("aria-hidden"), this.setAttribute("role", "img"), this.setAttribute("aria-label", c > 0 ? `${m(o)}，以及另外 ${c} 位成员` : o));
  }
}
p("uk-avatar", Bt);
class Vt extends h {
  constructor() {
    super(...arguments), this.bar = null;
  }
  static {
    this.observedAttributes = ["value", "max", "indeterminate", "tone", "size", "label", "hide-label"];
  }
  styles() {
    return `
      :host { display: block; width: 100%; }
      .wrap { display: flex; flex-direction: column; gap: 6px; }
      .top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      .top[hidden] { display: none; }
      .top .name { font-weight: 600; color: var(--uk-color-text); }
      .bar { position: relative; width: 100%; height: 8px; border-radius: 999px; background: var(--uk-primary-soft); overflow: hidden; }
      .fill { position: absolute; inset: 0; border-radius: inherit; background: var(--uk-gradient-primary); transform: scaleX(var(--uk-progress-ratio, 0)); transform-origin: left center; transition: transform var(--uk-duration-slow) var(--uk-ease-standard); }
      .bar[data-tone="success"] { background: var(--uk-success-soft); } .bar[data-tone="success"] .fill { background: var(--uk-color-success); }
      .bar[data-tone="warning"] { background: var(--uk-warning-soft); } .bar[data-tone="warning"] .fill { background: var(--uk-color-warning); }
      .bar[data-tone="danger"] { background: var(--uk-danger-soft); } .bar[data-tone="danger"] .fill { background: var(--uk-color-danger); }
      .bar[data-indeterminate] .fill { inset: 0 auto 0 0; width: 42%; transform: translateX(-110%); animation: uk-indeterminate 1400ms var(--uk-ease-standard) infinite; }
      :host([size="sm"]) .bar { height: 5px; } :host([size="lg"]) .bar { height: 12px; }
      @keyframes uk-indeterminate { 0% { transform: translateX(-110%); } 100% { transform: translateX(340%); } }
      @media (prefers-reduced-motion: reduce) {
        .fill { transition: none; }
        .bar[data-indeterminate] .fill { animation: none; transform: none; opacity: 0.55; }
      }
      html[data-uk-motion="reduced"] .bar[data-indeterminate] .fill { animation: none; transform: none; opacity: 0.55; }
      html[data-uk-motion="reduced"] .fill { transition: none; }
    `;
  }
  template() {
    return `<div class="wrap" part="wrapper">
      <div class="top" part="labels" hidden><span class="name"></span><span class="pct"></span></div>
      <div class="bar" part="track" role="progressbar" aria-valuemin="0"><div class="fill" part="fill"></div></div>
    </div>`;
  }
  onMount() {
    this.bar = this.q(".bar"), this.update();
  }
  get value() {
    return Number(this.attr("value", "0")) || 0;
  }
  set value(t) {
    this.setAttribute("value", String(t));
  }
  get max() {
    return Math.max(1, Number(this.attr("max", "100")) || 100);
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    const t = this.bar;
    if (!t || !this.isConnected) return;
    const e = this.max, a = D(this.value, 0, e), r = a / e, o = Math.round(r * 100), i = this.flag("indeterminate");
    t.dataset.tone = this.attr("tone", "primary"), t.toggleAttribute("data-indeterminate", i), t.style.setProperty("--uk-progress-ratio", i ? "0" : String(r)), t.setAttribute("aria-valuemax", String(e)), i ? (t.removeAttribute("aria-valuenow"), t.setAttribute("aria-valuetext", "正在加载")) : (t.setAttribute("aria-valuenow", String(a)), t.setAttribute("aria-valuetext", `${o}%`));
    const n = this.attr("label");
    t.setAttribute("aria-label", this.attr("aria-label", n || "进度"));
    const l = this.q(".top"), d = this.q(".name"), c = this.q(".pct");
    if (l && d && c) {
      const f = !!n && !this.flag("hide-label") && !i;
      l.hidden = !f, d.textContent = n, c.textContent = `${o}%`;
    }
  }
}
p("uk-progress", Vt);
class Ot extends h {
  constructor() {
    super(...arguments), this.ring = null, this.circumference = 2 * Math.PI * 42;
  }
  static {
    this.observedAttributes = ["value", "max", "size", "stroke", "tone", "label", "sub", "indeterminate", "hide-value"];
  }
  styles() {
    return `
      :host { display: inline-flex; vertical-align: middle; }
      .ring { position: relative; width: 104px; height: 104px; display: inline-flex; align-items: center; justify-content: center; color: var(--uk-color-primary); }
      .ring[data-size="sm"] { width: 68px; height: 68px; }
      .ring[data-size="md"] { width: 104px; height: 104px; }
      .ring[data-size="lg"] { width: 132px; height: 132px; }
      .ring[data-size="xl"] { width: 168px; height: 168px; }
      svg { width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
      .track { fill: none; stroke: var(--uk-primary-soft); }
      .value-arc { fill: none; stroke: currentColor; stroke-linecap: round; transition: stroke-dashoffset var(--uk-duration-slow) var(--uk-ease-standard); }
      .ring[data-tone="success"] { color: var(--uk-color-success); } .ring[data-tone="success"] .track { stroke: var(--uk-success-soft); }
      .ring[data-tone="warning"] { color: var(--uk-color-warning); } .ring[data-tone="warning"] .track { stroke: var(--uk-warning-soft); }
      .ring[data-tone="accent"] { color: var(--uk-accent-violet); } .ring[data-tone="accent"] .track { stroke: color-mix(in srgb, var(--uk-accent-violet) 20%, var(--uk-color-surface)); }
      .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1; pointer-events: none; }
      .num { font-family: var(--uk-font-display); font-weight: 700; font-size: 24px; letter-spacing: -0.03em; color: var(--uk-color-text); font-variant-numeric: tabular-nums; }
      .num .unit { font-size: 0.55em; font-weight: 600; color: var(--uk-color-text-muted); margin-left: 1px; }
      .sub { margin-top: 5px; font-size: 10px; font-weight: 600; color: var(--uk-color-text-muted); letter-spacing: 0.02em; }
      .ring[data-size="sm"] .num { font-size: 16px; } .ring[data-size="sm"] .sub { display: none; }
      .ring[data-size="lg"] .num { font-size: 28px; } .ring[data-size="xl"] .num { font-size: 36px; }
      .ring[data-indeterminate] svg { animation: uk-spin 0.9s linear infinite; }
      .ring[data-indeterminate] .value-arc { stroke-dashoffset: 0 !important; }
      @keyframes uk-spin { to { transform: rotate(270deg); } }
      @media (prefers-reduced-motion: reduce) { .value-arc { transition: none; } .ring[data-indeterminate] svg { animation: none; } }
    `;
  }
  template() {
    return `<div class="ring" part="ring" role="progressbar" aria-valuemin="0">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="42" stroke-width="8"></circle><circle class="value-arc" part="arc" cx="50" cy="50" r="42" stroke-width="8" stroke-dasharray="${this.circumference}" stroke-dashoffset="${this.circumference}"></circle></svg>
      <span class="center" part="center"><span class="num"><span class="n">0</span><span class="unit">%</span></span><span class="sub"></span></span>
    </div>`;
  }
  onMount() {
    this.ring = this.q(".ring"), this.q(".value-arc")?.style.setProperty("stroke-dasharray", String(this.circumference)), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    const t = this.ring;
    if (!t || !this.isConnected) return;
    const e = Math.max(1, Number(this.attr("max", "100")) || 100), a = D(Number(this.attr("value", "0")) || 0, 0, e), r = a / e, o = Math.round(r * 100), i = this.flag("indeterminate");
    t.dataset.size = this.attr("size", "md"), t.dataset.tone = this.attr("tone", "primary"), t.toggleAttribute("data-indeterminate", i);
    const n = this.q(".value-arc"), l = Number(this.attr("stroke", "8")) || 8;
    n && (n.style.strokeDashoffset = String(i ? this.circumference * 0.72 : this.circumference * (1 - r)), n.setAttribute("stroke-width", String(l))), this.q(".track")?.setAttribute("stroke-width", String(l));
    const c = this.q(".n"), f = this.q(".unit");
    c && (c.textContent = i ? "" : String(o)), f && (f.hidden = i || this.flag("hide-value"));
    const v = this.q(".sub");
    v && (v.textContent = i ? "加载中" : this.attr("sub"));
    const C = this.attr("aria-label", this.attr("label", "完成进度"));
    t.setAttribute("aria-label", C), t.setAttribute("aria-valuemax", String(e)), i ? (t.removeAttribute("aria-valuenow"), t.setAttribute("aria-valuetext", "正在加载")) : (t.setAttribute("aria-valuenow", String(a)), t.setAttribute("aria-valuetext", `${o}%${this.attr("sub") ? "，" + this.attr("sub") : ""}`));
  }
}
p("uk-progress-ring", Ot);
let Rt = 0;
class Pt extends h {
  constructor() {
    super(...arguments), this.uid = `uk-tip-${++Rt}`, this.timer = 0, this.bubble = null, this.desc = null, this.scheduleShow = () => {
      if (this.flag("disabled")) return;
      window.clearTimeout(this.timer);
      const t = Number(this.attr("delay", "300")) || 0;
      this.timer = window.setTimeout(() => this.show(), t);
    }, this.show = () => {
      if (window.clearTimeout(this.timer), this.flag("disabled")) return;
      const t = this.bubble;
      t && (this.updateContent(), t.hidden = !1, t.style.visibility = "hidden", this.positionBubble(t), t.style.visibility = "", this.setAttribute("open", ""));
    }, this.reposition = () => {
      this.bubble && !this.bubble.hidden && this.positionBubble(this.bubble);
    }, this.hide = () => {
      window.clearTimeout(this.timer), this.bubble && (this.bubble.hidden = !0, this.removeAttribute("open"));
    };
  }
  static {
    this.observedAttributes = ["content", "placement", "delay", "disabled", "open"];
  }
  styles() {
    return `
      :host { display: inline-flex; position: relative; vertical-align: middle; }
      .anchor { display: inline-flex; }
      .bubble { position: fixed; z-index: 130; top: 0; left: 0; max-width: min(240px, calc(100vw - 16px)); width: max-content; padding: 7px 10px; border-radius: 10px; background: var(--uk-header-dark-bg); color: var(--uk-header-dark-text); font-size: var(--uk-text-xs); line-height: 1.45; font-weight: 500; box-shadow: var(--uk-shadow-overlay); pointer-events: none; animation: uk-tip-in var(--uk-duration-fast) var(--uk-ease-enter) both; }
      .bubble::after { content: ""; position: absolute; left: var(--tip-arrow-x, 50%); top: 100%; transform: translateX(-50%); border: 5px solid transparent; border-top-color: var(--uk-header-dark-bg); }
      .bubble[data-placement="bottom"]::after { top: auto; bottom: 100%; border-top-color: transparent; border-bottom-color: var(--uk-header-dark-bg); }
      .bubble[data-placement="left"]::after, .bubble[data-placement="right"]::after { display: none; }
      @keyframes uk-tip-in { from { opacity: 0; } to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { .bubble { animation: none; } }
    `;
  }
  template() {
    return `<span class="anchor" part="anchor"><slot></slot></span><span class="bubble" part="bubble" role="tooltip" id="${this.uid}" hidden></span>`;
  }
  onMount() {
    this.bubble = this.q(".bubble"), this.addEventListener("mouseenter", this.scheduleShow), this.addEventListener("mouseleave", this.hide), this.addEventListener("focusin", this.scheduleShow), this.addEventListener("focusout", this.hide), this.addEventListener("keydown", (t) => {
      t.key === "Escape" && this.hide();
    }), this.addEventListener("click", (t) => {
      window.matchMedia?.("(hover: none)").matches && (t.preventDefault(), this.show());
    }), window.addEventListener("resize", this.reposition, { passive: !0 }), this.updateContent(), this.flag("open") && this.show();
  }
  onUnmount() {
    window.clearTimeout(this.timer);
  }
  /** 外部设置/移除 open 属性时同步气泡显隐；content 与 placement 变化做局部更新。 */
  attributeChangedCallback(t, e, a) {
    this.isReady && (t === "open" ? a !== null && this.bubble?.hidden ? this.show() : a === null && this.bubble && !this.bubble.hidden && this.hide() : t === "content" || t === "placement" ? this.updateContent() : t === "disabled" && a !== null && this.hide());
  }
  /** 触发元素优先取浅层可聚焦控件；否则取第一个 slotted 元素（如 uk-button 宿主）作为说明挂载点。 */
  triggerTarget() {
    const t = this.querySelector("button, a, [tabindex]");
    return t || Array.from(this.children).find((e) => !e.hasAttribute("data-uk-tooltip-desc")) || null;
  }
  updateContent() {
    const t = this.bubble;
    if (!t) return;
    const e = this.attr("content");
    t.textContent = e, t.dataset.placement = this.attr("placement", "top");
    const a = this.triggerTarget();
    a && (this.desc || (this.desc = document.createElement("span"), this.desc.id = `${this.uid}-desc`, this.desc.hidden = !0, this.desc.dataset.ukTooltipDesc = "", this.appendChild(this.desc)), this.desc.textContent = e, a.setAttribute("aria-describedby", this.desc.id));
  }
  /** 气泡固定定位并按视口边界夹紧与翻面：触发器贴边时也不会越出视口或被裁切。 */
  positionBubble(t) {
    const a = (this.triggerTarget() || this).getBoundingClientRect(), r = window.innerWidth || document.documentElement.clientWidth, o = window.innerHeight || document.documentElement.clientHeight, i = 10, n = 8, l = t.getBoundingClientRect(), d = l.width, c = l.height, f = this.attr("placement", "top"), v = (y) => Math.min(Math.max(n, y), Math.max(n, r - d - n)), C = (y) => Math.min(Math.max(n, y), Math.max(n, o - c - n));
    let k, A, b;
    f === "left" || f === "right" ? (A = f === "left" ? a.left - d - i : a.right + i, b = f, f === "left" && A < n ? (A = a.right + i, b = "right") : f === "right" && A + d > r - n && (A = a.left - d - i, b = "left"), k = C(a.top + a.height / 2 - c / 2), A = v(A)) : (b = f === "bottom" ? "bottom" : "top", k = b === "bottom" ? a.bottom + i : a.top - c - i, b === "top" && k < n ? (k = a.bottom + i, b = "bottom") : b === "bottom" && k + c > o - n && (k = a.top - c - i, b = "top"), k = C(k), A = v(a.left + a.width / 2 - d / 2)), t.style.left = `${Math.round(A)}px`, t.style.top = `${Math.round(k)}px`, t.dataset.placement = b;
    const M = Math.min(Math.max(12, a.left + a.width / 2 - A), Math.max(12, d - 12));
    t.style.setProperty("--tip-arrow-x", `${Math.round(M)}px`);
  }
}
p("uk-tooltip", Pt);
let Xt = 0;
class Yt extends h {
  constructor() {
    super(...arguments), this.uid = `uk-menu-${++Xt}`, this.triggerSlot = null, this.menu = null, this.triggerEl = null, this.onOutside = (t) => {
      this.flag("open") && (t.composedPath().includes(this) || this.close(!1));
    };
  }
  static {
    this.observedAttributes = ["open", "placement", "label", "disabled"];
  }
  styles() {
    return `
      :host { display: inline-block; position: relative; }
      .wrap { position: relative; display: inline-block; }
      .menu { position: absolute; z-index: 50; top: calc(100% + 8px); left: 0; min-width: 210px; padding: 6px; border-radius: var(--uk-radius-md); background: var(--uk-color-surface); border: 1px solid var(--uk-color-border); box-shadow: var(--uk-shadow-overlay); animation: uk-menu-in var(--uk-duration-fast) var(--uk-ease-enter) both; }
      .menu[data-placement="bottom-end"] { left: auto; right: 0; }
      .menu[data-placement="top-start"] { top: auto; bottom: calc(100% + 8px); }
      .menu[data-placement="top-end"] { top: auto; bottom: calc(100% + 8px); left: auto; right: 0; }
      ::slotted([role="menuitem"]) { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 40px; padding: 8px 10px; border: 0; border-radius: 10px; background: transparent; color: var(--uk-color-text); font-size: var(--uk-text-sm); font-weight: 500; text-align: left; text-decoration: none; cursor: pointer; }
      ::slotted([role="menuitem"]:hover), ::slotted([role="menuitem"]:focus-visible) { background: var(--uk-primary-soft); color: var(--uk-color-primary); outline: none; }
      ::slotted([role="menuitem"][disabled]) { opacity: 0.45; pointer-events: none; }
      ::slotted([role="menuitem"][data-tone="danger"]) { color: var(--uk-color-danger); }
      ::slotted([role="separator"]) { display: block; height: 1px; margin: 5px 4px; background: var(--uk-color-border); }
      .slot { display: contents; }
      @keyframes uk-menu-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @media (prefers-reduced-motion: reduce) { .menu { animation: none; } }
    `;
  }
  template() {
    return `<div class="wrap" part="wrap">
      <span class="trigger" part="trigger"><slot name="trigger"></slot></span>
      <div class="menu" part="menu" role="menu" id="${this.uid}" hidden><slot></slot></div>
    </div>`;
  }
  onMount() {
    this.menu = this.q(".menu"), this.triggerSlot = this.q('slot[name="trigger"]'), this.q("slot:not([name])")?.addEventListener("slotchange", () => this.syncItems()), this.triggerSlot?.addEventListener("slotchange", () => this.bindTrigger()), this.bindTrigger(), this.addEventListener("click", (t) => {
      const a = t.composedPath().find((r) => r instanceof HTMLElement && r.getAttribute("role") === "menuitem");
      a && (t.preventDefault(), this.emit("uk-select", { value: a.dataset.value ?? "", label: a.textContent?.trim() ?? "" }), this.close(!0));
    }), this.addEventListener("keydown", (t) => this.onKeydown(t)), document.addEventListener("pointerdown", this.onOutside, !0), this.flag("open") && this.open(!1);
  }
  onUnmount() {
    document.removeEventListener("pointerdown", this.onOutside, !0);
  }
  /** 外部设置/移除 open 属性时同步菜单显隐；placement 与 disabled 变化做局部更新。 */
  attributeChangedCallback(t, e, a) {
    !this.isReady || !this.menu || (t === "open" ? a !== null && this.menu.hidden ? this.open(!1) : a === null && !this.menu.hidden && this.close(!1) : t === "placement" ? this.menu.dataset.placement = a || "bottom-start" : t === "disabled" && a !== null && !this.menu.hidden && this.close(!1));
  }
  get trigger() {
    return this.triggerSlot?.assignedElements({ flatten: !0 })[0] || null;
  }
  /** 触发元素本身与内部原生按钮（例如 uk-button 的 Shadow DOM button）同步 ARIA 与焦点。 */
  triggerFocusTarget() {
    const t = this.triggerEl;
    return t ? t.shadowRoot?.querySelector('button, a[href], [tabindex]:not([tabindex="-1"])') || t : null;
  }
  setTriggerAria(t, e) {
    [this.triggerEl, this.triggerFocusTarget()].filter(Boolean).forEach((r) => {
      e === null ? r.removeAttribute(t) : r.setAttribute(t, e);
    });
  }
  bindTrigger() {
    this.triggerEl = this.trigger, this.triggerEl && (this.setTriggerAria("aria-haspopup", "menu"), this.setTriggerAria("aria-expanded", this.flag("open") ? "true" : "false"), this.triggerEl.onclick = (t) => {
      t.preventDefault(), !this.flag("disabled") && (this.flag("open") ? this.close(!0) : this.open(!0));
    });
  }
  items() {
    return this.q("slot:not([name])")?.assignedElements({ flatten: !0 })?.filter((e) => e.getAttribute("role") === "menuitem" && !e.hasAttribute("disabled")) || [];
  }
  syncItems() {
    this.items().forEach((t) => {
      t.hasAttribute("tabindex") || (t.tabIndex = -1);
    });
  }
  open(t) {
    this.flag("disabled") || this.menu && (this.menu.dataset.placement = this.attr("placement", "bottom-start"), this.menu.setAttribute("aria-label", this.attr("label", "操作菜单")), this.menu.hidden = !1, this.setAttribute("open", ""), this.setTriggerAria("aria-expanded", "true"), this.syncItems(), this.emit("uk-dropdown-open", {}), t && window.setTimeout(() => this.items()[0]?.focus(), 0));
  }
  close(t) {
    this.menu && (this.menu.hidden && !this.flag("open") || (this.menu.hidden = !0, this.removeAttribute("open"), this.setTriggerAria("aria-expanded", "false"), this.emit("uk-dropdown-close", {}), t && this.triggerFocusTarget()?.focus()));
  }
  onKeydown(t) {
    const e = this.items(), a = this.flag("open"), r = this.getRootNode().activeElement || document.activeElement;
    if (t.key === "Escape" && a) {
      t.preventDefault(), this.close(!0);
      return;
    }
    if (!a) {
      t.key === "ArrowDown" && this.triggerFocusTarget() && t.composedPath().includes(this.triggerFocusTarget()) && (t.preventDefault(), this.open(!0));
      return;
    }
    if (t.key === "Tab") {
      this.close(!1);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(t.key) || (t.preventDefault(), e.length === 0)) return;
    const o = r ? e.indexOf(r) : -1;
    let i = 0;
    t.key === "ArrowDown" ? i = o < 0 ? 0 : (o + 1) % e.length : t.key === "ArrowUp" ? i = o <= 0 ? e.length - 1 : o - 1 : t.key === "End" && (i = e.length - 1), e[i].focus();
  }
}
p("uk-dropdown", Yt);
let Kt = 0;
class Wt extends h {
  constructor() {
    super(...arguments), this.uid = `uk-tabs-${++Kt}`, this.panels = [], this.tabButtons = [], this.list = null, this.indicator = null, this.activeIndex = 0, this.onChange = (t) => this.selectFromEvent(t), this.onResize = () => this.positionIndicator();
  }
  static {
    this.observedAttributes = ["selected", "label", "variant"];
  }
  styles() {
    return `
      :host { display: block; }
      .tablist { position: relative; display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--uk-color-border); overflow-x: auto; scrollbar-width: none; }
      .tablist::-webkit-scrollbar { display: none; }
      .tab { position: relative; z-index: 1; flex: none; min-height: 40px; padding: 8px 14px; border: 0; border-radius: 10px 10px 0 0; background: transparent; color: var(--uk-color-text-muted); font: inherit; font-size: var(--uk-text-sm); font-weight: 600; white-space: nowrap; cursor: pointer; transition: color var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .tab:hover { color: var(--uk-color-text); background: var(--uk-primary-softer); }
      .tab[aria-selected="true"] { color: var(--uk-color-primary); }
      .tab:disabled { opacity: 0.55; cursor: not-allowed; }
      .tab:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: -2px; }
      .indicator { position: absolute; left: 0; bottom: -1px; height: 3px; width: var(--tab-w, 0px); border-radius: 3px 3px 0 0; background: var(--uk-color-primary); transform: translateX(var(--tab-x, 0px)); transition: transform var(--uk-duration-normal) var(--uk-ease-standard); pointer-events: none; }
      :host([variant="pills"]) .tablist { border-bottom: 0; padding: 4px; border-radius: var(--uk-radius-pill); background: var(--uk-color-surface-alt); display: inline-flex; }
      :host([variant="pills"]) .tab { border-radius: var(--uk-radius-pill); min-height: 36px; }
      :host([variant="pills"]) .tab[aria-selected="true"] { background: var(--uk-color-surface); box-shadow: var(--uk-shadow-sm); }
      :host([variant="pills"]) .indicator { display: none; }
      .panels { padding-top: 16px; }
      ::slotted([hidden]) { display: none !important; }
      @media (prefers-reduced-motion: reduce) { .indicator, .tab { transition: none; } }
    `;
  }
  template() {
    return '<div class="tablist" part="tablist" role="tablist"><span class="indicator" part="indicator" aria-hidden="true"></span></div><div class="panels" part="panels"><slot></slot></div>';
  }
  onMount() {
    this.list = this.q(".tablist"), this.indicator = this.q(".indicator"), this.list?.addEventListener("click", this.onChange), this.list?.addEventListener("keydown", (t) => this.onKeydown(t)), window.addEventListener("resize", this.onResize), this.build();
  }
  onUnmount() {
    window.removeEventListener("resize", this.onResize);
  }
  attributeChangedCallback(t, e, a) {
    t === "selected" && a !== null && this.select(Number(a) || 0, !1, !0);
  }
  build() {
    const t = this.list;
    if (!t) return;
    this.panels = Array.from(this.children).filter((o) => o instanceof HTMLElement), this.tabButtons = [];
    const e = this.indicator;
    if (t.querySelectorAll(".tab").forEach((o) => o.remove()), this.panels.forEach((o, i) => {
      const n = `${this.uid}-${i}`;
      o.id = `${n}-panel`, o.setAttribute("role", "tabpanel"), o.setAttribute("aria-label", o.dataset.tabLabel || `标签 ${i + 1}`), o.setAttribute("tabindex", "0");
      const l = document.createElement("button");
      l.type = "button", l.className = "tab", l.id = n, l.setAttribute("role", "tab"), l.setAttribute("part", "tab"), l.textContent = o.dataset.tabLabel || `标签 ${i + 1}`, o.hasAttribute("data-tab-disabled") && (l.disabled = !0, l.setAttribute("aria-disabled", "true")), t.insertBefore(l, e), this.tabButtons.push(l);
    }), this.panels.length === 0) return;
    let a = Number(this.attr("selected", "0")) || 0;
    const r = this.panels.findIndex((o) => o.hasAttribute("data-selected"));
    r >= 0 && !this.hasAttribute("selected") && (a = r), this.select(a, !1, !0);
  }
  select(t, e = !0, a = !1) {
    if (this.panels.length === 0) return;
    const r = Math.min(this.panels.length - 1, Math.max(0, t)), o = this.tabButtons[r];
    if (o?.disabled) return;
    const i = this.panels[r].dataset.tabId || String(r);
    e && !this.emit("uk-tab-change", { index: r, id: i, label: o?.textContent ?? "" }, { cancelable: !0 }) || (this.activeIndex = r, this.tabButtons.forEach((n, l) => {
      n.setAttribute("aria-selected", l === r ? "true" : "false"), n.tabIndex = l === r ? 0 : -1;
    }), this.panels.forEach((n, l) => {
      n.hidden = l !== r;
    }), a || this.setAttribute("selected", String(r)), this.positionIndicator());
  }
  positionIndicator() {
    const t = this.tabButtons[this.activeIndex];
    !t || !this.indicator || (this.indicator.style.setProperty("--tab-w", `${t.offsetWidth}px`), this.indicator.style.setProperty("--tab-x", `${t.offsetLeft}px`));
  }
  selectFromEvent(t) {
    const e = t.target?.closest?.(".tab");
    if (!e) return;
    const a = this.tabButtons.indexOf(e);
    a >= 0 && this.select(a);
  }
  onKeydown(t) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(t.key)) return;
    const a = this.tabButtons.map((n, l) => ({ b: n, i: l })).filter(({ b: n }) => !n.disabled);
    if (a.length === 0) return;
    const r = a.findIndex(({ i: n }) => n === this.activeIndex);
    let o = r;
    t.key === "ArrowRight" ? o = (r + 1) % a.length : t.key === "ArrowLeft" ? o = (r - 1 + a.length) % a.length : t.key === "Home" ? o = 0 : o = a.length - 1, t.preventDefault();
    const i = a[o];
    i.b.focus(), this.select(i.i);
  }
  /** 供外部设置选中面板（也会同步指示器位置）。 */
  selectTab(t) {
    this.select(t);
  }
}
p("uk-tabs", Wt);
class Jt extends h {
  constructor() {
    super(...arguments), this.segments = [], this.group = null, this.thumb = null, this.current = "", this.onResize = () => this.positionThumb();
  }
  static {
    this.observedAttributes = ["value", "label", "disabled", "size", "aria-label"];
  }
  styles() {
    return `
      :host { display: inline-block; max-width: 100%; }
      .group { position: relative; display: inline-flex; align-items: center; padding: 4px; border-radius: var(--uk-radius-pill); background: var(--uk-color-surface-alt); border: 1px solid var(--uk-color-border); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
      .group::-webkit-scrollbar { display: none; }
      .thumb { position: absolute; z-index: 0; top: 4px; left: 0; height: calc(100% - 8px); width: var(--seg-w, 0px); border-radius: var(--uk-radius-pill); background: var(--uk-color-surface); box-shadow: var(--uk-shadow-sm); transform: translateX(var(--seg-x, 0px)); transition: transform var(--uk-duration-normal) var(--uk-ease-emphasized); pointer-events: none; }
      ::slotted(button) { position: relative; z-index: 1; flex: none; min-height: 36px; padding: 6px 14px; border: 0; border-radius: var(--uk-radius-pill); background: transparent; color: var(--uk-color-text-muted); font: inherit; font-size: var(--uk-text-sm); font-weight: 600; white-space: nowrap; cursor: pointer; transition: color var(--uk-duration-fast) var(--uk-ease-standard); }
      ::slotted(button:hover) { color: var(--uk-color-text); }
      ::slotted(button[aria-checked="true"]) { color: var(--uk-color-text); }
      ::slotted(button:disabled) { opacity: 0.45; cursor: not-allowed; }
      ::slotted(button:focus-visible) { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 1px; }
      :host([size="sm"]) ::slotted(button) { min-height: 30px; padding: 4px 11px; font-size: var(--uk-text-xs); }
      :host([disabled]) .group { opacity: 0.65; }
      @media (prefers-reduced-motion: reduce) { .thumb, ::slotted(button) { transition: none; } }
    `;
  }
  template() {
    return '<div class="group" part="group" role="radiogroup"><span class="thumb" part="thumb" aria-hidden="true"></span><slot></slot></div>';
  }
  onMount() {
    this.group = this.q(".group"), this.thumb = this.q(".thumb"), this.addEventListener("click", (t) => {
      const a = t.composedPath().find((r) => r instanceof HTMLButtonElement);
      a && this.choose(a.dataset.value ?? a.textContent?.trim() ?? "", a.textContent?.trim() ?? "", !0);
    }), this.addEventListener("keydown", (t) => this.onKeydown(t)), window.addEventListener("resize", this.onResize), this.group?.setAttribute("aria-label", this.attr("aria-label", this.attr("label", "视图切换"))), this.setup();
  }
  onUnmount() {
    window.removeEventListener("resize", this.onResize);
  }
  setup() {
    const t = Array.from(this.children).filter((a) => a instanceof HTMLButtonElement);
    this.segments = t.filter((a) => !a.hasAttribute("data-segment-ignore")), this.segments.forEach((a, r) => {
      a.dataset.value || (a.dataset.value = a.textContent?.trim() ?? String(r)), a.setAttribute("role", "radio"), a.type = "button";
    });
    const e = this.attr("value") || this.segments.find((a) => a.getAttribute("aria-checked") === "true")?.dataset.value || this.segments[0]?.dataset.value || "";
    this.current = "", this.choose(e, "", !1);
  }
  get value() {
    return this.current;
  }
  set value(t) {
    this.choose(t, "", !1);
  }
  choose(t, e, a) {
    if (this.flag("disabled")) return;
    const r = this.segments.find((o) => o.dataset.value === t);
    if (!(!r || r.disabled)) {
      if (t === this.current) {
        this.positionThumb();
        return;
      }
      a && !this.emit("uk-change", { value: t, label: e || r.textContent?.trim() || "" }, { cancelable: !0 }) || (this.current = t, this.segments.forEach((o) => {
        const i = o.dataset.value === t;
        o.setAttribute("aria-checked", i ? "true" : "false"), o.tabIndex = i ? 0 : -1;
      }), this.attr("value") !== t && this.setAttribute("value", t), this.positionThumb());
    }
  }
  positionThumb() {
    const t = this.segments.find((e) => e.dataset.value === this.current);
    !t || !this.thumb || (this.thumb.style.setProperty("--seg-w", `${t.offsetWidth}px`), this.thumb.style.setProperty("--seg-x", `${t.offsetLeft - 4}px`));
  }
  onKeydown(t) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(t.key)) return;
    const e = this.segments.filter((i) => !i.disabled);
    if (e.length === 0) return;
    const a = e.findIndex((i) => i.dataset.value === this.current);
    let r = a;
    t.key === "ArrowRight" || t.key === "ArrowDown" ? r = (a + 1) % e.length : t.key === "ArrowLeft" || t.key === "ArrowUp" ? r = (a - 1 + e.length) % e.length : t.key === "Home" ? r = 0 : r = e.length - 1, t.preventDefault();
    const o = e[r];
    o.focus(), this.choose(o.dataset.value ?? "", o.textContent?.trim() ?? "", !0);
  }
  attributeChangedCallback(t, e, a) {
    t === "value" && a !== null && this.segments.length > 0 && this.choose(a, "", !1), (t === "aria-label" || t === "label") && this.group?.setAttribute("aria-label", this.attr("aria-label", this.attr("label", "视图切换")));
  }
}
p("uk-segmented-control", Jt);
class Gt extends h {
  constructor() {
    super(...arguments), this._items = null;
  }
  static {
    this.observedAttributes = ["items", "label"];
  }
  styles() {
    return `
      :host { display: block; }
      nav { min-width: 0; }
      ol { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
      li { display: inline-flex; align-items: center; gap: 2px; min-width: 0; }
      a, button.link { display: inline-flex; align-items: center; min-height: 32px; padding: 4px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--uk-color-text-muted); font: inherit; text-decoration: none; cursor: pointer; }
      a:hover, button.link:hover { color: var(--uk-color-primary); background: var(--uk-primary-softer); }
      .current { padding: 4px 6px; color: var(--uk-color-text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 220px; }
      .sep { display: inline-flex; color: var(--uk-color-text-muted); opacity: 0.7; }
    `;
  }
  template() {
    return '<nav part="nav" aria-label="面包屑"><ol class="list"></ol></nav>';
  }
  onMount() {
    this.q("nav")?.setAttribute("aria-label", this.attr("label", "面包屑")), this.root.addEventListener("click", (t) => {
      const e = t.target?.closest?.("[data-index]");
      if (!e) return;
      const a = Number(e.dataset.index), r = this.items[a];
      r && ((e.tagName === "BUTTON" || e.getAttribute("href") === "#") && t.preventDefault(), this.emit("uk-navigate", { index: a, item: r }, { cancelable: !0 }));
    }), this.render();
  }
  get items() {
    if (this._items) return this._items;
    try {
      const t = JSON.parse(this.attr("items", "[]"));
      return Array.isArray(t) ? t.filter((e) => e && typeof e.label == "string") : [];
    } catch {
      return [];
    }
  }
  set items(t) {
    this._items = t, this.isConnected && this.render();
  }
  attributeChangedCallback(t, e, a) {
    t === "items" && (this._items = null, this.render());
  }
  render() {
    const t = this.q(".list");
    if (!t) return;
    const e = this.items;
    if (e.length === 0) {
      t.innerHTML = '<li><span class="current">页面</span></li>';
      return;
    }
    t.innerHTML = e.map((a, r) => {
      const o = r === e.length - 1, i = o ? "" : `<span class="sep" aria-hidden="true">${u("chevron-right", 14)}</span>`;
      return o ? `<li><span class="current" aria-current="page">${m(a.label)}</span></li>` : `<li>${a.href ? `<a href="${m(a.href)}" data-index="${r}">${m(a.label)}</a>` : `<button type="button" class="link" data-index="${r}">${m(a.label)}</button>`}${i}</li>`;
    }).join("");
  }
}
p("uk-breadcrumb", Gt);
class Zt extends h {
  static {
    this.observedAttributes = ["page", "total-pages", "total", "page-size", "compact", "label", "siblings"];
  }
  styles() {
    return `
      :host { display: inline-block; }
      nav { display: inline-flex; align-items: center; gap: 4px; }
      button { display: inline-flex; align-items: center; justify-content: center; min-width: 38px; height: 38px; padding: 0 8px; border: 1px solid transparent; border-radius: 12px; background: transparent; color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard); }
      button:hover:not(:disabled):not([aria-current="page"]) { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      button:active:not(:disabled) { transform: scale(0.95); }
      button[aria-current="page"] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 8px 16px -10px var(--uk-color-primary); cursor: default; }
      button:disabled { opacity: 0.38; cursor: not-allowed; }
      .ellipsis { display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 38px; color: var(--uk-color-text-muted); }
      .compact-label { padding: 0 8px; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }
    `;
  }
  template() {
    return '<nav part="nav" aria-label="分页导航"></nav>';
  }
  onMount() {
    this.root.addEventListener("click", (t) => {
      const e = t.target?.closest?.("button[data-page]");
      if (!e || e.disabled) return;
      const a = Number(e.dataset.page);
      !a || a === this.current || !this.emit("uk-page-change", { page: a, previous: this.current }, { cancelable: !0 }) || this.setAttribute("page", String(a));
    }), this.render();
  }
  get totalPages() {
    const t = Number(this.attr("total-pages", "0"));
    if (t > 0) return Math.max(1, Math.floor(t));
    const e = Number(this.attr("total", "0")), a = Math.max(1, Number(this.attr("page-size", "10")) || 10);
    return Math.max(1, Math.ceil(e / a));
  }
  get current() {
    return D(Number(this.attr("page", "1")) || 1, 1, this.totalPages);
  }
  attributeChangedCallback() {
    this.render();
  }
  render() {
    const t = this.q("nav");
    if (!t || !this.isConnected) return;
    t.setAttribute("aria-label", this.attr("label", "分页导航"));
    const e = this.totalPages, a = this.current;
    if (this.flag("compact")) {
      t.innerHTML = `<button type="button" data-page="${a - 1}" ${a <= 1 ? "disabled" : ""} aria-label="上一页">${u("chevron-left", 18)}</button><span class="compact-label">第 ${a} / ${e} 页</span><button type="button" data-page="${a + 1}" ${a >= e ? "disabled" : ""} aria-label="下一页">${u("chevron-right", 18)}</button>`;
      return;
    }
    const r = Math.max(0, Math.floor(Number(this.attr("siblings", "1")) || 0)), o = /* @__PURE__ */ new Set([1, e]);
    for (let d = a - r; d <= a + r; d++) d >= 1 && d <= e && o.add(d);
    const i = Array.from(o).sort((d, c) => d - c), n = [`<button type="button" data-page="${a - 1}" ${a <= 1 ? "disabled" : ""} aria-label="上一页">${u("chevron-left", 18)}</button>`];
    let l = 0;
    i.forEach((d) => {
      l && d - l > 1 && n.push('<span class="ellipsis" aria-hidden="true">…</span>'), n.push(`<button type="button" data-page="${d}" ${d === a ? 'aria-current="page" aria-label="第 ' + d + ' 页，当前页"' : 'aria-label="第 ' + d + ' 页"'}>${d}</button>`), l = d;
    }), n.push(`<button type="button" data-page="${a + 1}" ${a >= e ? "disabled" : ""} aria-label="下一页">${u("chevron-right", 18)}</button>`), t.innerHTML = n.join("");
  }
}
p("uk-pagination", Zt);
class Qt extends h {
  static {
    this.observedAttributes = ["variant", "lines", "width", "height", "label", "static"];
  }
  styles() {
    return `
      :host { display: block; }
      .sk { display: flex; flex-direction: column; gap: 10px; }
      .bone { position: relative; overflow: hidden; border-radius: 10px; background: var(--uk-color-surface-alt); }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 78%, transparent), transparent); animation: uk-sk-shimmer 1400ms var(--uk-ease-standard) infinite; }
      :host([static]) .bone::after, :host([variant="circle"]) .bone--plain::after { animation: none; }
      .line { height: 12px; width: 100%; } .line.short { width: 62%; } .line.mid { width: 82%; }
      .title { height: 20px; width: 48%; border-radius: 8px; }
      .circle { width: var(--sk-w, 44px); height: var(--sk-w, 44px); border-radius: 50%; flex: none; }
      .rect { height: var(--sk-h, 16px); width: var(--sk-w, 100%); }
      .row { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: var(--uk-color-surface); }
      .row .grow { flex: 1; display: flex; flex-direction: column; gap: 8px; }
      .card { padding: 16px; border-radius: var(--uk-radius-card); background: var(--uk-color-surface); box-shadow: var(--uk-shadow-card); display: flex; flex-direction: column; gap: 12px; }
      .card .media { height: 112px; border-radius: 16px; width: 100%; }
      .card .foot { display: flex; align-items: center; gap: 10px; margin-top: 4px; }
      .pill { height: 28px; width: 84px; border-radius: 999px; }
      @keyframes uk-sk-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .bone::after { animation: none; display: none; } }
      html[data-uk-motion="reduced"] .bone::after { animation: none; display: none; }
    `;
  }
  template() {
    return '<div class="sk" part="skeleton"></div>';
  }
  onMount() {
    this.render();
  }
  attributeChangedCallback() {
    this.render();
  }
  bone(t, e = "") {
    return `<span class="bone ${t}" ${e ? `style="${e}"` : ""} aria-hidden="true"></span>`;
  }
  render() {
    const t = this.q(".sk");
    if (!t || !this.isConnected) return;
    const e = this.attr("variant", "text"), a = this.attr("width"), r = this.attr("height"), o = Math.max(1, Number(this.attr("lines", e === "text" ? "3" : "2")) || 2);
    a ? t.style.width = a : t.style.removeProperty("width");
    const i = this.attr("label");
    i ? (this.setAttribute("role", "status"), this.setAttribute("aria-busy", "true"), this.setAttribute("aria-label", i), this.removeAttribute("aria-hidden")) : (this.setAttribute("aria-hidden", "true"), this.removeAttribute("role"), this.removeAttribute("aria-busy"), this.removeAttribute("aria-label"));
    const n = (l) => Array.from({ length: l }, (d, c) => this.bone(`line ${c === l - 1 && l > 1 ? "short" : c === 0 && l > 2 ? "mid" : ""}`)).join("");
    if (e === "circle") {
      t.innerHTML = this.bone("circle", `--sk-w:${m(a || "44px")}`);
      return;
    }
    if (e === "title") {
      t.innerHTML = this.bone("title");
      return;
    }
    if (e === "rect") {
      t.innerHTML = this.bone("rect", `--sk-h:${m(r || "96px")};--sk-w:${m(a || "100%")}`);
      return;
    }
    if (e === "row") {
      t.innerHTML = `<div class="row"><span class="bone circle" style="--sk-w:40px" aria-hidden="true"></span><span class="grow">${this.bone("line mid")}${this.bone("line short")}</span><span class="bone pill" aria-hidden="true"></span></div>`;
      return;
    }
    if (e === "card") {
      t.innerHTML = `<div class="card">${this.bone("media")}${this.bone("title")}${this.bone("line")}${this.bone("line mid")}<div class="foot">${this.bone("circle", "--sk-w:28px")}${this.bone("pill")}</div></div>`;
      return;
    }
    t.innerHTML = n(o);
  }
}
p("uk-skeleton", Qt);
class te extends h {
  constructor() {
    super(...arguments), this.toast = null, this.timer = 0, this.closeTimer = 0, this.remaining = 0, this.startedAt = 0, this.running = !1, this.closed = !1, this.pause = () => {
      !this.running || this.closed || (window.clearTimeout(this.timer), this.remaining = Math.max(200, this.remaining - (Date.now() - this.startedAt)), this.running = !1, this.toast?.setAttribute("data-paused", ""));
    }, this.resume = () => {
      if (!(this.running || this.closed) && !this.matches(":hover") && !this.contains(document.activeElement)) {
        if (this.toast?.matches(":focus-within")) return;
        this.toast?.removeAttribute("data-paused"), this.startTimer();
      }
    };
  }
  static {
    this.observedAttributes = ["tone", "title", "message", "duration", "persistent"];
  }
  styles() {
    return `
      :host { display: block; max-width: 420px; }
      .toast { position: relative; display: flex; align-items: flex-start; gap: 10px; padding: 12px 12px 14px 14px; border-radius: 16px; background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-overlay); border: 1px solid var(--uk-color-border); overflow: hidden; animation: uk-toast-in var(--uk-duration-normal) var(--uk-ease-enter) both; }
      .toast[data-closing] { animation: uk-toast-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      .icon { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 10px; flex: none; background: var(--uk-info-soft); color: var(--uk-color-info); }
      .toast[data-tone="success"] .icon { background: var(--uk-success-soft); color: var(--uk-color-success); }
      .toast[data-tone="warning"] .icon { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      .toast[data-tone="danger"] .icon { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .copy { flex: 1; min-width: 0; padding-top: 1px; }
      .title { display: block; font-size: var(--uk-text-sm); font-weight: 700; line-height: 1.4; }
      .msg { margin-top: 2px; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
      .msg:empty { display: none; }
      .close { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 9px; background: transparent; color: var(--uk-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--uk-neutral-soft); color: var(--uk-color-text); }
      .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--uk-color-primary); transform-origin: left center; animation: uk-toast-bar linear forwards; animation-duration: var(--toast-duration, 4000ms); opacity: 0.65; }
      .toast[data-paused] .bar { animation-play-state: paused; }
      :host([tone="success"]) .bar { background: var(--uk-color-success); }
      :host([tone="warning"]) .bar { background: var(--uk-color-warning); }
      :host([tone="danger"]) .bar { background: var(--uk-color-danger); }
      @keyframes uk-toast-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes uk-toast-out { to { opacity: 0; transform: translateY(6px) scale(0.98); } }
      @keyframes uk-toast-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
      @media (prefers-reduced-motion: reduce) { .toast { animation: none; } .bar { display: none; } }
    `;
  }
  template() {
    return `<div class="toast" part="toast" role="status"><span class="icon" part="icon" aria-hidden="true"></span><div class="copy"><strong class="title" part="title"></strong><p class="msg" part="message"></p><slot></slot></div><button class="close" part="close" type="button" aria-label="关闭通知">${u("x", 16)}</button><span class="bar" part="progress" aria-hidden="true"></span></div>`;
  }
  onMount() {
    this.toast = this.q(".toast");
    const t = this.toast;
    t && (t.addEventListener("mouseenter", this.pause), t.addEventListener("mouseleave", this.resume), t.addEventListener("focusin", this.pause), t.addEventListener("focusout", this.resume), this.q(".close")?.addEventListener("click", () => this.dismiss("user")), this.update(), this.startTimer());
  }
  onUnmount() {
    window.clearTimeout(this.timer), window.clearTimeout(this.closeTimer), this.flag("persistent") || this.removeAttribute("open");
  }
  attributeChangedCallback(t) {
    t === "duration" || t === "persistent" ? (this.update(), this.isConnected && (this.remaining = 0, this.startTimer())) : this.update();
  }
  update() {
    const t = this.toast;
    if (!t) return;
    const e = this.attr("tone", "info");
    t.dataset.tone = e, t.setAttribute("role", e === "warning" || e === "danger" ? "alert" : "status"), t.setAttribute("aria-live", e === "warning" || e === "danger" ? "assertive" : "polite");
    const a = this.q(".title"), r = this.q(".msg"), o = this.q(".icon"), i = { info: "info", success: "check-circle", warning: "alert", danger: "alert" }[e] ?? "info";
    o && (o.innerHTML = u(i, 18)), a && (a.textContent = this.attr("title", "通知")), r && (r.textContent = this.attr("message"));
    const n = this.duration;
    t.style.setProperty("--toast-duration", `${n}ms`);
    const l = this.q(".bar");
    l && (l.hidden = n <= 0);
  }
  get duration() {
    if (this.flag("persistent")) return 0;
    const t = this.getAttribute("duration"), e = t === null ? 4e3 : Number(t);
    return Number.isFinite(e) && e > 0 ? e : 0;
  }
  startTimer() {
    window.clearTimeout(this.timer);
    const t = this.duration;
    t <= 0 || this.closed || (this.remaining <= 0 && (this.remaining = t), this.startedAt = Date.now(), this.running = !0, this.toast?.removeAttribute("data-paused"), this.timer = window.setTimeout(() => this.dismiss("timeout"), this.remaining));
  }
  /** 请求关闭：可取消事件 uk-dismiss；退出动画结束后隐藏并触发 uk-toast-closed。 */
  dismiss(t = "api") {
    if (this.closed || !this.emit("uk-dismiss", { reason: t, tone: this.attr("tone", "info") }, { cancelable: !0 })) return;
    this.closed = !0, this.running = !1, window.clearTimeout(this.timer), this.toast?.setAttribute("data-closing", "");
    const a = $() ? 0 : 140;
    this.closeTimer = window.setTimeout(() => {
      this.hidden = !0, this.emit("uk-toast-closed", { reason: t });
    }, a);
  }
  /** 重新显示（用于撤销场景）。 */
  reopen() {
    this.closed = !1, this.remaining = 0, this.hidden = !1, this.toast?.removeAttribute("data-closing"), this.startTimer();
  }
}
p("uk-toast", te);
let ee = 0;
class ae extends h {
  constructor() {
    super(...arguments), this.uid = `uk-modal-${++ee}`, this.overlay = null, this.panel = null, this.previousFocus = null, this.closeTimer = 0, this.applying = !1, this.onDocKeydown = (t) => {
      if (this.isOpen) {
        if (t.key === "Escape") {
          this.flag("persistent") || (t.preventDefault(), this.close("escape"));
          return;
        }
        t.key === "Tab" && ct(t, this, this.root);
      }
    };
  }
  static {
    this.observedAttributes = ["open", "title", "size", "persistent", "close-label"];
  }
  styles() {
    return `
      :host { display: contents; }
      .overlay { position: fixed; inset: 0; z-index: var(--uk-z-modal, 70); display: flex; align-items: center; justify-content: center; padding: 24px; background: color-mix(in srgb, var(--uk-color-text) 46%, transparent); backdrop-filter: blur(5px); animation: uk-overlay-in var(--uk-duration-normal) var(--uk-ease-enter) both; }
      .overlay[data-closing] { animation: uk-overlay-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      .panel { width: min(100%, var(--modal-w, 560px)); max-height: calc(100vh - 48px); overflow: auto; border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-overlay); border: 1px solid var(--uk-color-border); animation: uk-modal-in var(--uk-duration-normal) var(--uk-ease-emphasized) both; }
      .overlay[data-closing] .panel { animation: uk-modal-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      .panel:focus { outline: none; }
      header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 22px 24px 0; }
      .title { font-family: var(--uk-font-display); font-weight: 700; font-size: var(--uk-text-xl); line-height: 1.3; letter-spacing: -0.01em; margin: 0; }
      .title:empty::before { content: "对话框"; }
      .close { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin: -6px -8px 0 0; border: 0; border-radius: 50%; background: transparent; color: var(--uk-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--uk-neutral-soft); color: var(--uk-color-text); }
      .body { padding: 16px 24px 22px; color: var(--uk-color-text); font-size: var(--uk-text-md); line-height: 1.6; }
      footer { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 10px; padding: 0 24px 22px; }
      footer:empty { display: none; }
      :host([size="sm"]) .panel { --modal-w: 420px; } :host([size="lg"]) .panel { --modal-w: 760px; }
      @keyframes uk-overlay-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes uk-overlay-out { to { opacity: 0; } }
      @keyframes uk-modal-in { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes uk-modal-out { to { opacity: 0; transform: translateY(8px) scale(0.98); } }
      @media (max-width: 600px) { .overlay { padding: 12px; align-items: flex-end; } .panel { max-height: calc(100vh - 24px); } header { padding-top: 18px; } }
      @media (prefers-reduced-motion: reduce) { .overlay, .panel, .overlay[data-closing] .panel { animation: none; } }
    `;
  }
  template() {
    return `<div class="overlay" part="overlay" hidden><div class="panel" part="panel" role="dialog" aria-modal="true" aria-labelledby="${this.uid}-title" tabindex="-1">
      <header part="header"><h2 class="title" part="title" id="${this.uid}-title"><span class="title-text"></span><slot name="title"></slot></h2><button class="close" part="close" type="button" aria-label="关闭对话框">${u("x", 20)}</button></header>
      <div class="body" part="body"><slot></slot></div>
      <footer part="footer"><slot name="footer"></slot></footer>
    </div></div>`;
  }
  onMount() {
    this.overlay = this.q(".overlay"), this.panel = this.q(".panel"), this.q(".close")?.addEventListener("click", () => this.close("close-button")), this.overlay?.addEventListener("mousedown", (t) => {
      t.target === this.overlay && !this.flag("persistent") && this.close("overlay");
    }), document.addEventListener("keydown", this.onDocKeydown, !0), this.flag("open") && this.show();
  }
  onUnmount() {
    document.removeEventListener("keydown", this.onDocKeydown, !0), window.clearTimeout(this.closeTimer), this.unlockScroll();
  }
  get isOpen() {
    return !!(this.panel && !this.overlay?.hidden);
  }
  show() {
    const t = this.overlay;
    !t || this.isOpen || (window.clearTimeout(this.closeTimer), this.previousFocus = document.activeElement, t.hidden = !1, t.removeAttribute("data-closing"), this.setFlag("open", !0), this.q(".title-text").textContent = this.attr("title"), this.q(".close")?.setAttribute("aria-label", this.attr("close-label", "关闭对话框")), this.lockScroll(), window.requestAnimationFrame(() => {
      lt(this, this.root) || this.panel?.focus();
    }), this.emit("uk-open", {}));
  }
  close(t = "api") {
    const e = this.overlay;
    if (!e || e.hidden || e.hasAttribute("data-closing") || !this.emit("uk-modal-close", { reason: t }, { cancelable: !0 })) return;
    e.setAttribute("data-closing", "");
    const r = () => {
      e.hidden = !0, e.removeAttribute("data-closing"), this.hasAttribute("open") && (this.applying = !0, this.removeAttribute("open"), this.applying = !1), this.unlockScroll(), dt(this.previousFocus), this.previousFocus = null, this.emit("uk-close", { reason: t });
    };
    $() ? r() : this.closeTimer = window.setTimeout(r, 140);
  }
  attributeChangedCallback(t, e, a) {
    this.applying || !this.isConnected || t === "open" && (a !== null ? this.show() : this.close("attribute"));
  }
  lockScroll() {
    document.documentElement.dataset.ukModalOpen = String(Number(document.documentElement.dataset.ukModalOpen || "0") + 1), document.documentElement.style.overflow = "hidden";
  }
  unlockScroll() {
    const t = Math.max(0, Number(document.documentElement.dataset.ukModalOpen || "0") - 1);
    t === 0 ? (delete document.documentElement.dataset.ukModalOpen, document.documentElement.style.removeProperty("overflow")) : document.documentElement.dataset.ukModalOpen = String(t);
  }
  /** 当前可聚焦元素数量（测试辅助）。 */
  focusableCount() {
    return $t(this, this.root).length;
  }
}
p("uk-modal", ae);
class re extends h {
  constructor() {
    super(...arguments), this.overlay = null, this.panel = null, this.previousFocus = null, this.closeTimer = 0, this.applying = !1, this.onDocKeydown = (t) => {
      if (this.isOpen) {
        if (t.key === "Escape") {
          this.flag("persistent") || (t.preventDefault(), this.close("escape"));
          return;
        }
        t.key === "Tab" && ct(t, this, this.root);
      }
    };
  }
  static {
    this.observedAttributes = ["open", "side", "size", "title", "persistent"];
  }
  styles() {
    return `
      :host { display: contents; }
      .overlay { position: fixed; inset: 0; z-index: var(--uk-z-drawer, 80); display: flex; justify-content: flex-end; background: color-mix(in srgb, var(--uk-color-text) 42%, transparent); backdrop-filter: blur(4px); animation: uk-drawer-overlay-in var(--uk-duration-fast) var(--uk-ease-enter) both; }
      .overlay[data-closing] { animation: uk-drawer-overlay-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      .panel { width: min(100%, var(--drawer-w, 440px)); height: 100%; max-height: 100dvh; display: flex; flex-direction: column; background: var(--uk-color-surface); color: var(--uk-color-text); box-shadow: var(--uk-shadow-overlay); animation: uk-drawer-right-in var(--uk-duration-normal) var(--uk-ease-emphasized) both; outline: none; }
      .overlay[data-side="left"] { justify-content: flex-start; } .overlay[data-side="left"] .panel { animation-name: uk-drawer-left-in; }
      .overlay[data-side="bottom"] { align-items: flex-end; justify-content: center; } .overlay[data-side="bottom"] .panel { width: min(100%, 720px); height: auto; max-height: 86dvh; border-radius: var(--uk-radius-lg) var(--uk-radius-lg) 0 0; animation-name: uk-drawer-bottom-in; }
      .overlay[data-closing] .panel { animation: uk-drawer-out var(--uk-duration-fast) var(--uk-ease-exit) both; }
      :host([size="sm"]) .panel { --drawer-w: 360px; } :host([size="lg"]) .panel { --drawer-w: 560px; }
      header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 22px 14px; border-bottom: 1px solid var(--uk-color-border); flex: none; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-xl); font-weight: 700; line-height: 1.3; }
      .title:empty::before { content: "面板"; }
      .close { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border: 0; border-radius: 50%; background: transparent; color: var(--uk-color-text-muted); cursor: pointer; }
      .close:hover { background: var(--uk-neutral-soft); color: var(--uk-color-text); }
      .body { padding: 20px 22px; overflow: auto; flex: 1; font-size: var(--uk-text-md); line-height: 1.6; }
      footer { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; padding: 14px 22px 20px; border-top: 1px solid var(--uk-color-border); flex: none; }
      footer:empty { display: none; }
      @keyframes uk-drawer-overlay-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes uk-drawer-overlay-out { to { opacity: 0; } }
      @keyframes uk-drawer-right-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
      @keyframes uk-drawer-left-in { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      @keyframes uk-drawer-bottom-in { from { transform: translateY(100%); } to { transform: translateY(0); } }
      @keyframes uk-drawer-out { to { transform: translateY(16px); opacity: 0; } }
      @media (max-width: 600px) { .panel { --drawer-w: 100%; } }
      @media (prefers-reduced-motion: reduce) { .overlay, .panel, .overlay[data-closing] .panel { animation: none; } }
    `;
  }
  template() {
    return `<div class="overlay" part="overlay" hidden><aside class="panel" part="panel" role="dialog" aria-modal="true" aria-labelledby="uk-drawer-title" tabindex="-1">
      <header><h2 class="title" id="uk-drawer-title"><span class="title-text"></span><slot name="title"></slot></h2><button class="close" type="button" aria-label="关闭面板">${u("x", 20)}</button></header>
      <div class="body" part="body"><slot></slot></div>
      <footer part="footer"><slot name="footer"></slot></footer>
    </aside></div>`;
  }
  onMount() {
    this.overlay = this.q(".overlay"), this.panel = this.q(".panel"), this.q(".close")?.addEventListener("click", () => this.close("close-button")), this.overlay?.addEventListener("mousedown", (t) => {
      t.target === this.overlay && !this.flag("persistent") && this.close("overlay");
    }), document.addEventListener("keydown", this.onDocKeydown, !0), this.flag("open") && this.show();
  }
  onUnmount() {
    document.removeEventListener("keydown", this.onDocKeydown, !0), window.clearTimeout(this.closeTimer), delete document.documentElement.dataset.ukDrawerOpen, document.documentElement.style.removeProperty("overflow");
  }
  get isOpen() {
    return !!(this.panel && !this.overlay?.hidden);
  }
  show() {
    const t = this.overlay;
    !t || this.isOpen || (window.clearTimeout(this.closeTimer), this.previousFocus = document.activeElement, t.hidden = !1, t.removeAttribute("data-closing"), t.dataset.side = this.attr("side", "right"), this.setFlag("open", !0), this.q(".title-text").textContent = this.attr("title"), document.documentElement.dataset.ukDrawerOpen = "1", document.documentElement.style.overflow = "hidden", window.requestAnimationFrame(() => {
      lt(this, this.root) || this.panel?.focus();
    }), this.emit("uk-open", {}));
  }
  close(t = "api") {
    const e = this.overlay;
    if (!e || e.hidden || e.hasAttribute("data-closing") || !this.emit("uk-drawer-close", { reason: t }, { cancelable: !0 })) return;
    e.setAttribute("data-closing", "");
    const r = () => {
      e.hidden = !0, e.removeAttribute("data-closing"), this.hasAttribute("open") && (this.applying = !0, this.removeAttribute("open"), this.applying = !1), delete document.documentElement.dataset.ukDrawerOpen, document.documentElement.style.removeProperty("overflow"), dt(this.previousFocus), this.previousFocus = null, this.emit("uk-close", { reason: t });
    };
    $() ? r() : this.closeTimer = window.setTimeout(r, 140);
  }
  attributeChangedCallback(t, e, a) {
    this.applying || !this.isConnected || (t === "open" ? a !== null ? this.show() : this.close("attribute") : t === "side" && this.overlay && (this.overlay.dataset.side = this.attr("side", "right")));
  }
}
p("uk-drawer", re);
class ie extends h {
  static {
    this.observedAttributes = ["sidebar-width", "collapsed", "label"];
  }
  styles() {
    return `
      :host { display: block; min-height: 100vh; background: var(--uk-color-background); color: var(--uk-color-text); }
      .skip { position: fixed; top: -64px; left: 16px; z-index: 120; padding: 10px 16px; border-radius: var(--uk-radius-pill); background: var(--uk-color-primary); color: var(--uk-color-on-primary); font-size: var(--uk-text-sm); font-weight: 600; transition: transform var(--uk-duration-fast) var(--uk-ease-enter); }
      .skip:focus { transform: translateY(76px); }
      .shell { display: grid; grid-template-columns: var(--uk-shell-side, 248px) minmax(0, 1fr); min-height: 100vh; }
      .side { position: sticky; top: 0; align-self: start; height: 100vh; overflow: auto; z-index: 30; background: var(--uk-color-surface); }
      .content { min-width: 0; display: flex; flex-direction: column; }
      .top { flex: none; }
      main { flex: 1; min-width: 0; outline: none; }
      .mobile-bar { display: none; }
      :host([collapsed]) .shell { grid-template-columns: var(--uk-shell-side-collapsed, 84px) minmax(0, 1fr); }
      @media (max-width: 980px) {
        .shell, :host([collapsed]) .shell { grid-template-columns: minmax(0, 1fr); }
        .side { display: none; }
        .mobile-bar { display: flex; align-items: center; gap: 6px; padding: 10px 16px; background: var(--uk-color-surface); border-bottom: 1px solid var(--uk-color-border); overflow-x: auto; }
        .mobile-bar:empty { display: none; }
      }
      @media (prefers-reduced-motion: reduce) { .skip { transition: none; } }
    `;
  }
  template() {
    return `<a class="skip" href="#uk-main">跳到主要内容</a>
      <div class="shell" part="shell">
        <aside class="side" part="sidebar"><slot name="sidebar"></slot></aside>
        <div class="content" part="content">
          <div class="mobile-bar" part="mobile-bar"><slot name="mobile-nav"></slot></div>
          <div class="top" part="topbar"><slot name="topbar"></slot></div>
          <main id="uk-main" part="main" tabindex="-1"><slot></slot></main>
        </div>
      </div>`;
  }
  onMount() {
    this.q(".skip")?.addEventListener("click", (t) => {
      t.preventDefault();
      const e = this.q("main");
      e?.focus(), e?.scrollIntoView({ block: "start" });
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("sidebar-width", "248px");
    this.style.setProperty("--uk-shell-side", /^\d+$/.test(t) ? `${t}px` : t), this.q(".side")?.setAttribute("aria-label", this.attr("label", "侧边栏"));
  }
}
p("uk-app-shell", ie);
class se extends h {
  constructor() {
    super(...arguments), this._items = null;
  }
  static {
    this.observedAttributes = ["items", "active", "collapsed", "label", "width"];
  }
  styles() {
    return `
      :host { display: flex; flex-direction: column; height: 100%; width: var(--uk-sidebar-w, 236px); background: var(--uk-sidebar-bg, var(--uk-color-surface)); border-right: 1px solid var(--uk-color-border); }
      nav { display: flex; flex-direction: column; height: 100%; padding: 22px 14px 18px; gap: 18px; min-height: 0; }
      .brand { display: flex; align-items: center; gap: 10px; padding: 2px 8px 0; min-height: 40px; overflow: hidden; }
      .brand ::slotted(*) { flex: none; }
      .items { display: flex; flex-direction: column; gap: 4px; flex: 1; overflow-y: auto; overflow-x: hidden; }
      .item { position: relative; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 8px 10px; border-radius: 14px; color: var(--uk-color-text-muted); font-size: var(--uk-text-md); font-weight: 500; text-decoration: none; white-space: nowrap; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard); }
      .item:hover { background: var(--uk-primary-softer); color: var(--uk-color-text); transform: translateX(2px); }
      .item:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 1px; }
      .item[aria-current="page"] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 12px 22px -14px var(--uk-color-primary); font-weight: 600; }
      .item[aria-current="page"]:hover { background: var(--uk-primary-hover); color: var(--uk-color-on-primary); transform: none; }
      .ico { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex: none; border-radius: 9px; }
      .item[aria-current="page"] .ico { background: color-mix(in srgb, var(--uk-color-surface) 18%, transparent); }
      .label { flex: 1; overflow: hidden; text-overflow: ellipsis; }
      .badge { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px; background: var(--uk-primary-soft); color: var(--uk-color-primary); font-size: 11px; font-weight: 700; }
      .item[aria-current="page"] .badge { background: color-mix(in srgb, var(--uk-color-surface) 24%, transparent); color: var(--uk-color-on-primary); }
      .foot { padding-top: 12px; border-top: 1px solid var(--uk-border-subtle); display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
      :host([collapsed]) { width: 76px; }
      :host([collapsed]) nav { padding: 20px 11px 16px; }
      :host([collapsed]) .brand { justify-content: center; padding: 2px 0 0; }
      :host([collapsed]) .label, :host([collapsed]) .badge { display: none; }
      :host([collapsed]) .item { justify-content: center; padding: 8px; }
      :host([collapsed]) .foot { align-items: center; }
      @media (prefers-reduced-motion: reduce) { :host, .item { transition: none; } .item:hover { transform: none; } }
    `;
  }
  template() {
    return '<nav part="nav"><div class="brand" part="brand"><slot name="brand"></slot></div><div class="items" part="items"><slot></slot></div><div class="foot" part="foot"><slot name="footer"></slot></div></nav>';
  }
  onMount() {
    this.q("nav")?.setAttribute("aria-label", this.attr("label", "主导航")), this.root.addEventListener("click", (t) => {
      const e = t.target?.closest?.("[data-nav-index]");
      if (!e) return;
      const a = this.items[Number(e.dataset.navIndex)];
      if (!a) return;
      (!this.emit("uk-navigate", { item: a, index: Number(e.dataset.navIndex) }, { cancelable: !0 }) || !a.href || a.href === "#") && t.preventDefault();
    }), this.render();
  }
  get items() {
    if (!this._items)
      try {
        const t = JSON.parse(this.attr("items", "[]"));
        this._items = Array.isArray(t) ? t : [];
      } catch {
        this._items = [];
      }
    return this._items;
  }
  set items(t) {
    this._items = t, this.render();
  }
  attributeChangedCallback(t) {
    t === "items" && (this._items = null), t === "width" && this.style.setProperty("--uk-sidebar-w", /^\d+$/.test(this.attr("width")) ? `${this.attr("width")}px` : this.attr("width")), this.render();
  }
  render() {
    const t = this.q(".items");
    if (!t || !this.isConnected) return;
    const e = this.attr("active");
    t.innerHTML = this.items.map((a, r) => {
      const o = e ? a.id === e || a.label === e : !!a.active, i = u(a.icon || "grid", 18), n = a.badge ? `<span class="badge">${m(a.badge)}</span>` : "";
      return `<a class="item" part="item" href="${m(a.href || "#")}" data-nav-index="${r}"${o ? ' aria-current="page"' : ""} title="${m(a.label)}"><span class="ico" aria-hidden="true">${i}</span><span class="label">${m(a.label)}</span>${n}</a>`;
    }).join("");
  }
}
p("uk-sidebar", se);
class oe extends h {
  static {
    this.observedAttributes = ["title", "subtitle", "sticky", "label"];
  }
  styles() {
    return `
      :host { display: block; }
      header { display: flex; align-items: center; gap: 16px; min-height: 72px; padding: 14px 32px; background: color-mix(in srgb, var(--uk-color-background) 82%, transparent); backdrop-filter: blur(14px); }
      :host([sticky]) header { position: sticky; top: 0; z-index: var(--uk-z-sticky, 20); }
      .left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 0 1 auto; }
      .titles { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .title { font-family: var(--uk-font-display); font-size: var(--uk-text-xl); font-weight: 700; letter-spacing: -0.015em; line-height: 1.25; color: var(--uk-color-text); white-space: nowrap; }
      .title:empty { display: none; }
      .sub { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); white-space: nowrap; }
      .sub:empty { display: none; }
      .search { flex: 1 1 280px; max-width: 440px; margin-left: auto; min-width: 0; }
      .actions { display: flex; align-items: center; gap: 8px; flex: none; margin-left: 0; }
      .search[hidden] + .actions { margin-left: auto; }
      @media (max-width: 860px) {
        header { flex-wrap: wrap; padding: 12px 16px; gap: 10px; min-height: 64px; }
        .search { order: 3; flex-basis: 100%; max-width: none; }
        .title { font-size: var(--uk-text-lg); }
      }
    `;
  }
  template() {
    return `<header part="header">
      <div class="left" part="leading"><slot name="leading"></slot><div class="titles"><span class="title" part="title"></span><span class="sub" part="subtitle"></span></div></div>
      <div class="search" part="search" role="search"><slot name="search"></slot></div>
      <div class="actions" part="actions"><slot name="actions"></slot></div>
    </header>`;
  }
  onMount() {
    w(this.q('slot[name="search"]'), (t) => {
      const e = this.q(".search");
      e && (e.hidden = !t);
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    this.isConnected && (this.q(".title").textContent = this.attr("title"), this.q(".sub").textContent = this.attr("subtitle"), this.q("header")?.setAttribute("aria-label", this.attr("label", this.attr("title", "顶部工具栏"))));
  }
}
p("uk-topbar", oe);
class ne extends h {
  static {
    this.observedAttributes = ["variant", "padding", "interactive", "selected", "loading", "label"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .card { position: relative; display: flex; flex-direction: column; height: 100%; padding: var(--card-pad, 24px); border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); color: var(--uk-color-text); transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .inner { display: flex; flex-direction: column; gap: var(--card-gap, 14px); min-height: 0; flex: 1; }
      .media { margin: calc(-1 * var(--card-pad, 24px)) calc(-1 * var(--card-pad, 24px)) 0; border-radius: var(--uk-radius-card) var(--uk-radius-card) 0 0; overflow: hidden; }
      .content { flex: 1; min-width: 0; }
      .foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      :host([padding="none"]) .card { --card-pad: 0px; }
      :host([padding="sm"]) .card { --card-pad: 16px; --card-gap: 10px; }
      :host([padding="lg"]) .card { --card-pad: 28px; --card-gap: 18px; }
      :host([variant="tinted"]) .card { background: var(--uk-color-surface-alt); box-shadow: none; border-color: var(--uk-color-border); }
      :host([variant="flat"]) .card { box-shadow: none; border-color: var(--uk-color-border); }
      :host([variant="outline"]) .card { box-shadow: none; background: transparent; border-color: var(--uk-color-border-strong); }
      :host([variant="primary"]) .card { background: var(--uk-gradient-primary); color: var(--uk-color-on-primary); border-color: transparent; }
      :host([variant="primary"]) .card ::slotted(*) { color: inherit; }
      :host([variant="dark"]) .card { background: var(--uk-gradient-upgrade); color: var(--uk-on-dark); border-color: transparent; }
      :host([variant="dark"]) .content ::slotted(*) { color: inherit; }
      :host([interactive]) .card { cursor: pointer; }
      :host([interactive]) .card:hover { transform: translateY(var(--uk-hover-lift, -3px)); box-shadow: var(--uk-shadow-card-hover); }
      :host([interactive]) .card:active { transform: translateY(0) scale(0.995); }
      :host([interactive]) .card:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 3px; }
      :host([selected]) .card { box-shadow: 0 0 0 2px var(--uk-color-surface), 0 0 0 4px var(--uk-color-primary), var(--uk-shadow-card); }
      :host([loading]) .inner { visibility: hidden; }
      .loader { position: absolute; inset: var(--card-pad, 24px); display: flex; flex-direction: column; gap: 12px; }
      .bone { height: 14px; border-radius: 8px; background: var(--uk-color-surface-alt); position: relative; overflow: hidden; }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 80%, transparent), transparent); animation: uk-card-shimmer 1400ms var(--uk-ease-standard) infinite; }
      .bone.tall { height: 36px; width: 46%; } .bone.short { width: 62%; }
      @keyframes uk-card-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } :host([interactive]) .card:hover { transform: none; } .bone::after { animation: none; display: none; } }
    `;
  }
  template() {
    return '<article class="card" part="card"><div class="loader" part="loader" hidden aria-hidden="true"><span class="bone tall"></span><span class="bone"></span><span class="bone short"></span></div><div class="inner"><div class="media" part="media-slot"><slot name="media"></slot></div><header class="head" part="header"><slot name="header"></slot></header><div class="content" part="content"><slot></slot></div><footer class="foot" part="footer"><slot name="footer"></slot></footer></div></article>';
  }
  onMount() {
    w(this.q('slot[name="media"]'), (t) => this.q(".media")?.toggleAttribute("hidden", !t)), w(this.q('slot[name="header"]'), (t) => this.q(".head")?.toggleAttribute("hidden", !t)), w(this.q('slot[name="footer"]'), (t) => this.q(".foot")?.toggleAttribute("hidden", !t)), this.q(".card")?.addEventListener("keydown", (t) => {
      this.flag("interactive") && (t.key === "Enter" || t.key === " ") && (t.preventDefault(), this.emit("uk-card-activate", {}), t.target.click?.());
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.flag("loading"), e = this.q(".loader");
    e && (e.hidden = !t);
    const a = this.q(".card");
    if (a) {
      a.setAttribute("aria-busy", t ? "true" : "false"), this.flag("interactive") ? (a.hasAttribute("tabindex") || (a.tabIndex = 0), a.setAttribute("role", "group")) : (a.removeAttribute("tabindex"), a.removeAttribute("role"));
      const r = this.attr("label");
      r ? a.setAttribute("aria-label", r) : a.removeAttribute("aria-label");
    }
  }
}
p("uk-card", ne);
class le extends h {
  constructor() {
    super(...arguments), this.cancelCount = null;
  }
  static {
    this.observedAttributes = ["label", "value", "delta", "trend", "tone", "hint", "icon", "prefix", "suffix", "loading", "animate-number"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .stat { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); height: 100%; overflow: hidden; }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .label { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text-muted); line-height: 1.4; }
      .ico { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 13px; background: var(--uk-primary-soft); color: var(--uk-color-primary); flex: none; }
      .stat[data-tone="success"] .ico { background: var(--uk-success-soft); color: var(--uk-color-success); }
      .stat[data-tone="warning"] .ico { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      .stat[data-tone="danger"] .ico { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .stat[data-tone="info"] .ico { background: var(--uk-info-soft); color: var(--uk-color-info); }
      .value-row { display: flex; align-items: baseline; gap: 3px; flex-wrap: wrap; min-width: 0; }
      .num { font-family: var(--uk-font-display); font-size: clamp(26px, 2.4vw, 36px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.05; color: var(--uk-color-text); font-variant-numeric: tabular-nums; }
      .prefix, .suffix { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-text-muted); }
      .meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; min-height: 20px; }
      .trend { display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px; font-size: var(--uk-text-xs); font-weight: 700; background: var(--uk-neutral-soft); color: var(--uk-color-text-muted); }
      .trend[data-trend="up"] { background: var(--uk-success-soft); color: var(--uk-color-success); }
      .trend[data-trend="down"] { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .trend[data-trend="flat"] { background: var(--uk-info-soft); color: var(--uk-color-info); }
      .hint { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      .real { display: flex; flex-direction: column; gap: 10px; }
      .loader { display: flex; flex-direction: column; gap: 12px; }
      .bone { height: 12px; border-radius: 8px; background: var(--uk-color-surface-alt); position: relative; overflow: hidden; }
      .bone.big { height: 34px; width: 55%; } .bone.short { width: 42%; }
      .bone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 80%, transparent), transparent); animation: uk-stat-shimmer 1400ms var(--uk-ease-standard) infinite; }
      :host([loading]) .real { display: none; }
      :host(:not([loading])) .loader { display: none; }
      @keyframes uk-stat-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .bone::after { animation: none; display: none; } }
    `;
  }
  template() {
    return `<div class="stat" part="card" data-tone="default">
      <div class="loader" aria-hidden="true"><span class="bone short"></span><span class="bone big"></span><span class="bone short"></span></div>
      <div class="real">
        <div class="top"><span class="label" part="label"></span><span class="ico" part="icon" aria-hidden="true"></span></div>
        <div class="value-row"><span class="prefix"></span><span class="num" part="value">0</span><span class="suffix"></span></div>
        <div class="meta"><span class="trend" part="trend" hidden><span class="arrow" aria-hidden="true"></span><span class="delta"></span></span><span class="hint" part="hint"></span></div>
      </div>
    </div>`;
  }
  onMount() {
    this.update(), this.animateValue();
  }
  onUnmount() {
    this.cancelCount?.();
  }
  attributeChangedCallback() {
    this.update(), this.animateValue();
  }
  animateValue() {
    if (!this.isConnected) return;
    const t = this.q(".num");
    if (!t) return;
    const e = this.attr("value", "0");
    if (this.cancelCount?.(), this.cancelCount = null, this.flag("animate-number") && !this.flag("loading")) {
      const a = Number(e.replace(/,/g, ""));
      if (Number.isFinite(a)) {
        t.textContent = "0", this.cancelCount = Mt(t, 0, a, { duration: 320, format: (r) => Math.round(r).toLocaleString("zh-CN") });
        return;
      }
    }
    t.textContent = e;
  }
  update() {
    if (!this.isConnected) return;
    const t = this.q(".stat");
    if (!t) return;
    const e = this.attr("trend", this.attr("delta") ? "up" : "flat"), a = this.attr("tone", e === "down" ? "danger" : "default");
    t.dataset.tone = a, this.q(".label").textContent = this.attr("label", "统计"), this.q(".prefix").textContent = this.attr("prefix"), this.q(".suffix").textContent = this.attr("suffix"), this.q(".hint").textContent = this.attr("hint");
    const r = this.q(".ico");
    r && (r.innerHTML = this.attr("icon") ? u(this.attr("icon"), 19) : "");
    const o = this.q(".trend"), i = this.attr("delta");
    if (o) {
      o.hidden = !i, o.dataset.trend = e;
      const n = this.q(".arrow");
      n && (n.innerHTML = u(e === "up" ? "arrow-up" : e === "down" ? "arrow-down" : "arrow-right", 13, 2.2)), this.q(".delta").textContent = i, o.setAttribute("aria-label", e === "up" ? `上升 ${i}` : e === "down" ? `下降 ${i}` : `持平 ${i}`);
    }
    t.setAttribute("aria-label", `${this.attr("label", "统计")}：${this.attr("value", "0")}${this.attr("suffix")}${i ? `，${e === "up" ? "上升" : e === "down" ? "下降" : "持平"} ${m(i)}` : ""}`), this.flag("animate-number") || (this.q(".num").textContent = this.attr("value", "0"));
  }
}
p("uk-stat-card", le);
class de extends h {
  constructor() {
    super(...arguments), this.progressEl = null;
  }
  static {
    this.observedAttributes = ["title", "subtitle", "value", "max", "status", "tone", "icon", "meta"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .pc { display: flex; flex-direction: column; gap: 14px; padding: 20px; height: 100%; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); }
      .head { display: flex; align-items: flex-start; gap: 12px; }
      .ico { width: 42px; height: 42px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .copy { flex: 1; min-width: 0; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.3; letter-spacing: -0.01em; color: var(--uk-color-text); overflow-wrap: anywhere; }
      .sub { margin-top: 3px; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); line-height: 1.45; }
      .sub:empty { display: none; }
      .badge { flex: none; display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--uk-info-soft); color: var(--uk-color-info); white-space: nowrap; }
      :host([status="complete"]) .badge { background: var(--uk-success-soft); color: var(--uk-color-success); }
      :host([status="overdue"]) .badge { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      :host([status="complete"]) .ico { background: var(--uk-success-soft); color: var(--uk-color-success); }
      :host([status="overdue"]) .ico { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      :host([tone="accent"]) .ico { background: color-mix(in srgb, var(--uk-accent-pink) 28%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .barrow { display: flex; align-items: center; gap: 10px; }
      uk-progress { flex: 1; }
      .pct { font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; font-variant-numeric: tabular-nums; min-width: 44px; text-align: right; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
      .meta { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      @media (prefers-reduced-motion: reduce) { * { transition: none; } }
    `;
  }
  template() {
    return `<article class="pc" part="card">
      <div class="head"><span class="ico" part="icon" aria-hidden="true"></span><div class="copy"><h3 class="title" part="title"></h3><p class="sub" part="subtitle"></p></div><span class="badge" part="badge"></span></div>
      <div class="barrow"><uk-progress part="progress" value="0" max="100" hide-label></uk-progress><span class="pct" part="value">0%</span></div>
      <div class="foot"><span class="meta" part="meta"></span><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }
  onMount() {
    w(this.q('slot[name="action"]'), (t) => this.q(".action")?.toggleAttribute("hidden", !t)), this.progressEl = this.q("uk-progress"), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = Math.max(1, Number(this.attr("max", "100")) || 100), e = D(Number(this.attr("value", "0")) || 0, 0, t), a = Math.round(e / t * 100), r = this.attr("status", "active");
    this.q(".title").textContent = this.attr("title", "进度"), this.q(".sub").textContent = this.attr("subtitle"), this.q(".pct").textContent = `${a}%`, this.q(".meta").textContent = this.attr("meta");
    const o = { active: "进行中", complete: "已完成", overdue: "已逾期", upcoming: "待开始" }[r] || "进行中";
    this.q(".badge").textContent = o;
    const i = this.q(".ico"), n = this.attr("icon", r === "complete" ? "check-circle" : r === "overdue" ? "alert" : "book");
    i && (i.innerHTML = u(n, 21));
    const l = this.progressEl;
    l && (l.setAttribute("value", String(e)), l.setAttribute("max", String(t)), l.setAttribute("tone", this.attr("tone", r === "complete" ? "success" : r === "overdue" ? "danger" : "primary")));
  }
}
p("uk-progress-card", de);
class ce extends h {
  constructor() {
    super(...arguments), this.bar = null, this.coverIcon = null;
  }
  static {
    this.observedAttributes = ["title", "category", "meta", "duration", "progress", "tone", "status", "compact", "badge"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; height: 100%; }
      .card { position: relative; display: flex; flex-direction: column; height: 100%; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); overflow: hidden; transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .card:hover { transform: translateY(var(--uk-hover-lift, -3px)); box-shadow: var(--uk-shadow-card-hover); }
      .card:focus-within { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .cover { position: relative; height: 128px; flex: none; overflow: hidden; background: var(--uk-gradient-violet); color: var(--uk-on-dark); }
      .cover[data-tone="blue"] { background: var(--uk-gradient-blue); }
      .cover[data-tone="coral"] { background: var(--uk-gradient-coral); color: var(--uk-on-dark); }
      .cover[data-tone="mint"] { background: var(--uk-gradient-mint); color: var(--uk-accent-ink); }
      .cover[data-tone="yellow"] { background: var(--uk-gradient-yellow); color: var(--uk-accent-ink); }
      .cover[data-tone="pink"] { background: var(--uk-gradient-pink); color: var(--uk-accent-ink); }
      .shape { position: absolute; border-radius: 50%; background: color-mix(in srgb, currentColor 16%, transparent); pointer-events: none; }
      .s1 { width: 150px; height: 150px; right: -46px; top: -58px; }
      .s2 { width: 92px; height: 92px; right: 54px; bottom: -48px; border: 2px solid color-mix(in srgb, currentColor 26%, transparent); background: transparent; }
      .s3 { position: absolute; width: 68px; height: 68px; right: 26px; top: 26px; border: 2px dashed color-mix(in srgb, currentColor 34%, transparent); border-radius: 22px; transform: rotate(18deg); }
      .cover-ico { position: absolute; left: 20px; bottom: 16px; width: 48px; height: 48px; border-radius: 15px; display: inline-flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--uk-on-dark) 22%, transparent); backdrop-filter: blur(8px); }
      .cover-ico svg { width: 26px; height: 26px; }
      .flag { position: absolute; top: 14px; left: 16px; display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: color-mix(in srgb, var(--uk-color-surface) 86%, transparent); color: var(--uk-accent-ink); font-size: 11px; font-weight: 700; line-height: 1.35; backdrop-filter: blur(8px); }
      .body { display: flex; flex-direction: column; gap: 8px; padding: 16px 18px 18px; flex: 1; min-width: 0; }
      .eyebrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; color: var(--uk-color-text-muted); }
      .category { color: var(--uk-color-primary); text-transform: uppercase; letter-spacing: 0.06em; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.34; letter-spacing: -0.012em; color: var(--uk-color-text); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
      .desc { font-size: var(--uk-text-xs); line-height: 1.55; color: var(--uk-color-text-muted); }
      .bar { display: none; align-items: center; gap: 8px; margin-top: 2px; }
      .bar uk-progress { flex: 1; }
      .pct { font-size: var(--uk-text-xs); font-weight: 700; font-variant-numeric: tabular-nums; color: var(--uk-color-text); min-width: 34px; text-align: right; }
      :host([status="enrolled"]) .bar, :host([status="completed"]) .bar { display: flex; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; padding-top: 6px; }
      .meta { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .action { flex: none; }
      :host([status="locked"]) .card { background: var(--uk-color-surface-alt); }
      :host([status="locked"]) .title, :host([status="locked"]) .meta { color: var(--uk-color-text-muted); }
      :host([status="locked"]) .cover { filter: saturate(0.45); }
      :host([status="completed"]) .title { color: var(--uk-color-text); }
      :host([compact]) .cover { height: 88px; }
      :host([compact]) .cover-ico { width: 38px; height: 38px; left: 14px; bottom: 12px; border-radius: 12px; }
      :host([compact]) .body { padding: 12px 14px 14px; gap: 6px; }
      :host([compact]) .title { font-size: var(--uk-text-md); }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } .card:hover { transform: none; } }
    `;
  }
  template() {
    return `<article class="card" part="card">
      <div class="cover" part="cover" data-tone="violet" aria-hidden="true"><span class="shape s1"></span><span class="shape s2"></span><span class="s3"></span><span class="cover-ico"></span><span class="flag" hidden></span></div>
      <div class="body">
        <div class="eyebrow"><span class="category" part="category"></span><span class="duration" part="duration"></span></div>
        <h3 class="title" part="title"></h3>
        <div class="desc" part="description"><slot></slot></div>
        <div class="bar"><uk-progress value="0" max="100" hide-label></uk-progress><span class="pct"></span></div>
        <div class="foot"><span class="meta" part="meta"></span><span class="action"><slot name="action"></slot></span></div>
      </div>
    </article>`;
  }
  onMount() {
    this.bar = this.q("uk-progress"), this.coverIcon = this.q(".cover-ico"), w(this.q("slot:not([name])"), (t) => this.q(".desc")?.toggleAttribute("hidden", !t)), w(this.q('slot[name="action"]'), (t) => this.q(".action")?.toggleAttribute("hidden", !t)), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("tone", "violet"), e = this.attr("status", "default"), a = this.q(".cover");
    a && (a.dataset.tone = t);
    const r = { violet: "sparkles", blue: "chart", coral: "target", mint: "book", yellow: "timer", pink: "layers" };
    this.coverIcon && (this.coverIcon.innerHTML = u(r[t] ?? "book", 26, 2)), this.q(".category").textContent = this.attr("category"), this.q(".duration").textContent = this.attr("duration"), this.q(".title").textContent = this.attr("title", "课程"), this.q(".meta").textContent = this.attr("meta");
    const o = Number(this.attr("progress", "0")), i = D(Number.isFinite(o) ? o : 0, 0, 100), n = this.bar;
    n && (n.setAttribute("value", String(i)), n.setAttribute("tone", e === "completed" || i >= 100 ? "success" : "primary")), this.q(".pct").textContent = `${Math.round(i)}%`;
    const l = this.q(".flag"), d = { enrolled: "已加入", locked: "未解锁", completed: "已完成", default: this.attr("badge") };
    if (l) {
      const c = d[e] || this.attr("badge");
      l.hidden = !c, l.innerHTML = `${e === "locked" ? u("lock", 12) : e === "completed" ? u("check", 12) : ""}<span>${c}</span>`;
      const f = this.q(".cover-ico");
      f && e === "locked" && (f.innerHTML = u("lock", 24, 2));
    }
    this.setAttribute("aria-label", `${this.attr("title", "课程")}，${this.attr("category", "课程")}，进度 ${Math.round(i)}%`);
  }
}
p("uk-course-card", ce);
class ue extends h {
  constructor() {
    super(...arguments), this.input = null;
  }
  static {
    this.observedAttributes = ["title", "meta", "due", "status", "priority", "checked", "disabled", "tag"];
  }
  styles() {
    return `
      :host { display: block; }
      .row { display: flex; align-items: flex-start; gap: 10px; padding: 10px 10px; border-radius: 14px; min-height: 52px; background: transparent; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .row:hover { background: var(--uk-primary-softer); }
      :host([status="done"]) .row { background: color-mix(in srgb, var(--uk-color-success) 6%, transparent); }
      .check { position: relative; width: 24px; height: 24px; flex: none; margin-top: 1px; cursor: pointer; }
      input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; z-index: 1; }
      .box { position: absolute; inset: 2px; border-radius: 8px; border: 1.5px solid var(--uk-color-border-strong); background: var(--uk-color-surface); display: flex; align-items: center; justify-content: center; color: var(--uk-color-on-primary); transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), border-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .box svg { opacity: 0; transform: scale(0.5); transition: opacity var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-emphasized); }
      input:checked + .box { background: var(--uk-color-success); border-color: var(--uk-color-success); }
      input:checked + .box svg { opacity: 1; transform: scale(1); }
      input:focus-visible + .box { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      input:disabled + .box { opacity: 0.5; cursor: not-allowed; }
      .copy { flex: 1; min-width: 0; }
      .title-row { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 4px 8px; }
      .title { font-size: var(--uk-text-md); font-weight: 600; line-height: 1.4; color: var(--uk-color-text); overflow-wrap: anywhere; }
      :host([status="done"]) .title { text-decoration: line-through; color: var(--uk-color-text-muted); font-weight: 500; }
      .chips { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 5px; }
      .chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 700; line-height: 1.4; background: var(--uk-neutral-soft); color: var(--uk-color-text-muted); white-space: nowrap; }
      .chip:empty { display: none; }
      .chip[data-priority="high"] { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .chip[data-priority="medium"] { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      .chip.due[data-overdue="true"] { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      .chip.tag { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .meta-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; min-height: 28px; }
      .meta { font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
      .meta:empty { display: none; }
      .actions { display: inline-flex; align-items: center; gap: 4px; flex: none; margin-left: auto; }
      .status-text { font-size: 11px; font-weight: 700; color: var(--uk-color-text-muted); }
      :host([status="done"]) .status-text { color: var(--uk-color-success); }
      :host([status="overdue"]) .status-text { color: var(--uk-color-danger); }
      :host([status="in-progress"]) .status-text { color: var(--uk-color-primary); }
      @media (prefers-reduced-motion: reduce) { .row, .box, .box svg { transition: none; } }
    `;
  }
  template() {
    return `<div class="row" part="row">
      <label class="check"><input type="checkbox" part="checkbox" aria-label="完成任务" /><span class="box" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.4 7.2 5.6 10.3 11.6 3.9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></label>
      <div class="copy">
        <div class="title-row"><span class="title" part="title"></span><span class="chips"><span class="chip priority"></span><span class="chip tag"></span><span class="chip due"></span></span></div>
        <div class="meta-row"><span class="meta"><span class="meta-text"></span><span class="status-text"></span></span><span class="actions"><slot name="actions"></slot></span></div>
      </div>
    </div>`;
  }
  onMount() {
    w(this.q('slot[name="actions"]'), (e) => this.q(".actions")?.toggleAttribute("hidden", !e)), this.input = this.q("input");
    const t = this.input;
    t && (t.addEventListener("change", () => {
      const e = t.checked;
      if (!this.emit("uk-task-toggle", { done: e, title: this.attr("title") }, { cancelable: !0 })) {
        this.sync();
        return;
      }
      this.syncFromState(e), this.emit("uk-task-change", { done: e, title: this.attr("title"), status: this.attr("status", "pending") });
    }), this.sync());
  }
  syncFromState(t) {
    t ? (this.setAttribute("checked", ""), this.setAttribute("status", "done")) : (this.removeAttribute("checked"), this.setAttribute("status", "pending")), this.sync();
  }
  attributeChangedCallback() {
    this.sync();
  }
  sync() {
    const t = this.input;
    if (!t || !this.isConnected) return;
    const e = this.flag("checked") || this.attr("status") === "done";
    t.checked = e, t.disabled = this.flag("disabled"), t.setAttribute("aria-checked", e ? "true" : "false");
    const a = this.attr("title", "任务");
    t.setAttribute("aria-label", `${e ? "标记为未完成" : "标记为完成"}：${a}`), this.q(".title").textContent = a;
    const r = this.q(".meta-text");
    r && (r.textContent = this.attr("meta"));
    const o = this.attr("priority", "low"), i = this.q(".priority");
    i && (i.dataset.priority = o, i.textContent = o === "high" ? "高优先级" : o === "medium" ? "中优先级" : "");
    const n = this.q(".tag");
    n && (n.textContent = this.attr("tag"));
    const l = this.attr("due"), d = this.q(".due"), c = this.attr("status") === "overdue" && !e;
    d && (d.hidden = !l, d.dataset.overdue = c ? "true" : "false", d.textContent = c && l ? `已逾期 · ${l}` : l);
    const f = { pending: "", "in-progress": "进行中", overdue: "已逾期", done: "已完成" };
    this.q(".status-text").textContent = f[this.attr("status", "pending")] ?? "";
  }
}
p("uk-task-item", ue);
class he extends h {
  constructor() {
    super(...arguments), this.collapseTimer = 0;
  }
  static {
    this.observedAttributes = ["title", "message", "time", "tone", "unread", "dismissible"];
  }
  styles() {
    return `
      :host { display: block; }
      .item { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 16px; border: 1px solid transparent; background: transparent; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), opacity var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard); }
      .item:hover { background: var(--uk-primary-softer); }
      :host([unread]) .item { background: var(--uk-color-surface); border-color: var(--uk-color-border); box-shadow: var(--uk-shadow-sm); }
      .item[data-closing] { opacity: 0; transform: scale(0.96); }
      .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; margin-top: 7px; background: var(--uk-color-border-strong); }
      :host([unread]) .dot { background: var(--uk-color-primary); }
      :host([tone="success"]) .dot { background: var(--uk-color-success); } :host([tone="warning"]) .dot { background: var(--uk-color-warning); } :host([tone="danger"]) .dot { background: var(--uk-color-danger); } :host([tone="info"]) .dot { background: var(--uk-color-info); }
      .ico { width: 34px; height: 34px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      :host([tone="success"]) .ico { background: var(--uk-success-soft); color: var(--uk-color-success); }
      :host([tone="warning"]) .ico { background: var(--uk-warning-soft); color: var(--uk-color-warning); }
      :host([tone="danger"]) .ico { background: var(--uk-danger-soft); color: var(--uk-color-danger); }
      :host([tone="info"]) .ico { background: var(--uk-info-soft); color: var(--uk-color-info); }
      .copy { flex: 1; min-width: 0; }
      .head { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
      .title { flex: 1; min-width: 0; font-size: var(--uk-text-sm); font-weight: 700; line-height: 1.45; color: var(--uk-color-text); overflow-wrap: anywhere; }
      :host(:not([unread])) .title { font-weight: 600; color: var(--uk-color-text-muted); }
      .state { flex: none; font-size: 11px; font-weight: 700; color: var(--uk-color-primary); }
      :host(:not([unread])) .state { color: var(--uk-color-text-muted); }
      .msg { margin-top: 2px; font-size: var(--uk-text-xs); line-height: 1.55; color: var(--uk-color-text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
      .msg:empty { display: none; }
      .time { display: block; margin-top: 4px; font-size: 11px; color: var(--uk-color-text-muted); }
      .actions { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex: none; }
      .act { display: inline-flex; align-items: center; justify-content: center; min-height: 32px; padding: 4px 8px; border: 0; border-radius: 9px; background: transparent; color: var(--uk-color-text-muted); font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; }
      .act:hover { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .act.close { width: 32px; padding: 0; border-radius: 50%; }
      @media (prefers-reduced-motion: reduce) { .item { transition: none; } }
    `;
  }
  template() {
    return `<article class="item" part="item" role="listitem">
      <span class="dot" aria-hidden="true"></span>
      <span class="ico" aria-hidden="true"></span>
      <div class="copy"><div class="head"><span class="title" part="title"></span><span class="state" part="state"></span></div><p class="msg" part="message"></p><div class="extra"><slot></slot></div><time class="time" part="time"></time></div>
      <div class="actions"><button class="act read" type="button">标为已读</button><button class="act close" type="button" aria-label="关闭通知">${u("x", 15)}</button></div>
    </article>`;
  }
  onMount() {
    w(this.q("slot:not([name])"), (t) => this.q(".extra")?.toggleAttribute("hidden", !t)), this.q(".read")?.addEventListener("click", () => {
      if (!this.flag("unread")) return;
      this.emit("uk-notification-read", { title: this.attr("title") }, { cancelable: !0 }) && (this.removeAttribute("unread"), this.sync());
    }), this.q(".close")?.addEventListener("click", () => {
      if (!this.emit("uk-notification-dismiss", { title: this.attr("title") }, { cancelable: !0 })) return;
      this.q(".item")?.setAttribute("data-closing", ""), this.collapseTimer = window.setTimeout(() => {
        this.hidden = !0, this.emit("uk-notification-dismissed", { title: this.attr("title") });
      }, 180);
    }), this.sync();
  }
  onUnmount() {
    window.clearTimeout(this.collapseTimer);
  }
  attributeChangedCallback() {
    this.sync();
  }
  sync() {
    if (!this.isConnected) return;
    const t = this.attr("tone", "default"), e = this.flag("unread");
    this.q(".title").textContent = this.attr("title", "通知"), this.q(".msg").textContent = this.attr("message");
    const a = this.q(".time");
    a && (a.textContent = this.attr("time"), a.hidden = !a.textContent), this.q(".state").textContent = e ? "未读" : "已读";
    const r = { info: "info", success: "check-circle", warning: "alert", danger: "alert", default: "bell" };
    this.q(".ico").innerHTML = u(r[t] ?? "bell", 17);
    const o = this.q(".read");
    o && (o.hidden = !e, o.setAttribute("aria-label", `将“${this.attr("title", "通知")}”标为已读`));
    const i = this.q(".close");
    i && (i.hidden = !this.flag("dismissible")), this.q(".item")?.setAttribute("aria-label", `${e ? "未读通知" : "已读通知"}：${this.attr("title", "通知")}`);
  }
}
p("uk-notification-item", he);
const Q = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
function V(s) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return t ? new Date(Date.UTC(Number(t[1]), Number(t[2]) - 1, Number(t[3]))) : null;
}
function O(s) {
  return `${s.getUTCFullYear()}-${String(s.getUTCMonth() + 1).padStart(2, "0")}-${String(s.getUTCDate()).padStart(2, "0")}`;
}
function ut(s, t) {
  const e = new Date(s.getTime());
  return e.setUTCDate(e.getUTCDate() + t), e;
}
function tt(s) {
  const t = s.getUTCDay();
  return ut(s, t === 0 ? -6 : 1 - t);
}
class pe extends h {
  static {
    this.observedAttributes = ["start", "selected", "today", "label"];
  }
  styles() {
    return `
      :host { display: block; }
      .strip { display: grid; grid-template-columns: repeat(7, minmax(48px, 1fr)); gap: 6px; }
      .day { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; min-height: 76px; padding: 8px 4px; border: 1px solid transparent; border-radius: 18px; background: transparent; color: var(--uk-color-text-muted); font: inherit; cursor: pointer; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .day:hover { background: var(--uk-primary-softer); color: var(--uk-color-text); transform: translateY(-1px); }
      .day:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .day[aria-checked="true"] { background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 14px 24px -16px var(--uk-color-primary); }
      .w { font-size: 11px; font-weight: 600; color: var(--uk-color-text-muted); }
      .n { font-family: var(--uk-font-display); font-size: 20px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; color: inherit; }
      .m { font-size: 10px; font-weight: 600; color: var(--uk-color-text-muted); }
      .day[aria-checked="true"] .w, .day[aria-checked="true"] .m { color: var(--uk-color-on-primary); }
      .dot { position: absolute; left: 50%; bottom: 6px; width: 5px; height: 5px; border-radius: 50%; background: var(--uk-accent-coral); transform: translateX(-50%); }
      .day[aria-checked="true"] .dot { background: var(--uk-color-on-primary); }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .day { transition: none; } .day:hover { transform: none; } }
    `;
  }
  template() {
    return '<div class="strip" part="strip" role="radiogroup"></div>';
  }
  get startDate() {
    const t = V(this.attr("start"));
    return tt(t || V(this.attr("today")) || /* @__PURE__ */ new Date());
  }
  onMount() {
    const t = this.q(".strip");
    t?.addEventListener("click", (e) => {
      const a = e.target?.closest?.(".day");
      a && this.select(a.dataset.date || "");
    }), t?.addEventListener("keydown", (e) => this.onKeydown(e)), this.render();
  }
  attributeChangedCallback() {
    this.render();
  }
  days() {
    const t = this.startDate, e = this.attr("today");
    return Array.from({ length: 7 }, (a, r) => {
      const o = ut(t, r);
      return { date: O(o), label: `${Q[r]}，${o.getUTCMonth() + 1}月${o.getUTCDate()}日${O(o) === e ? "，今天" : ""}`, weekday: Q[r] };
    });
  }
  render() {
    const t = this.q(".strip");
    if (!t || !this.isConnected) return;
    t.setAttribute("aria-label", this.attr("label", "选择日期"));
    const e = this.attr("today"), a = this.attr("selected", e || O(this.startDate));
    t.innerHTML = this.days().map(({ date: r, label: o, weekday: i }) => {
      const n = V(r), l = r === a;
      return `<button type="button" class="day" role="radio" part="day" data-date="${r}" aria-checked="${l}" tabindex="${l ? "0" : "-1"}" aria-label="${o}"><span class="w">${i}</span><span class="n">${n.getUTCDate()}</span><span class="m">${n.getUTCMonth() + 1}月</span>${r === e ? '<span class="dot" aria-hidden="true"></span>' : ""}</button>`;
    }).join("");
  }
  select(t) {
    if (!t || t === this.attr("selected") || !this.emit("uk-date-select", { date: t, previous: this.attr("selected") }, { cancelable: !0 })) return;
    this.setAttribute("selected", t), this.q(`.day[data-date="${t}"]`)?.focus();
  }
  onKeydown(t) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(t.key)) return;
    const e = this.days().map((i) => i.date), a = this.attr("selected", e[0]);
    let r = Math.max(0, e.indexOf(a));
    t.key === "ArrowLeft" ? r = Math.max(0, r - 1) : t.key === "ArrowRight" ? r = Math.min(e.length - 1, r + 1) : t.key === "Home" ? r = 0 : r = e.length - 1, t.preventDefault();
    const o = e[r];
    if (o !== a) {
      if (!this.emit("uk-date-select", { date: o, previous: a }, { cancelable: !0 })) return;
      this.setAttribute("selected", o);
    }
    window.setTimeout(() => this.q(`.day[data-date="${o}"]`)?.focus(), 0);
  }
}
p("uk-week-strip", pe);
const me = ["周一", "周二", "周三", "周四", "周五"], et = ["blue", "violet", "coral", "mint", "yellow", "pink"];
function R(s) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return t ? new Date(Date.UTC(Number(t[1]), Number(t[2]) - 1, Number(t[3]))) : null;
}
function E(s) {
  return `${s.getUTCFullYear()}-${String(s.getUTCMonth() + 1).padStart(2, "0")}-${String(s.getUTCDate()).padStart(2, "0")}`;
}
function N(s, t) {
  const e = new Date(s.getTime());
  return e.setUTCDate(e.getUTCDate() + t), e;
}
function P(s) {
  const t = s.getUTCDay();
  return N(s, t === 0 ? -6 : 1 - t);
}
function H(s) {
  const [t, e] = (s || "09:00").split(":").map(Number);
  return (Number.isFinite(t) ? t : 9) * 60 + (Number.isFinite(e) ? e : 0);
}
function X(s) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
class fe extends h {
  constructor() {
    super(...arguments), this._events = null;
  }
  static {
    this.observedAttributes = ["view", "start", "today", "selected-day", "events", "start-hour", "end-hour", "now", "loading", "selected-id", "label", "empty-text"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .tl { position: relative; display: flex; flex-direction: column; border-radius: 18px; background: var(--uk-color-surface); overflow: hidden; }
      .head { display: flex; align-items: stretch; border-bottom: 1px solid var(--uk-color-border); background: var(--uk-color-surface); flex: none; }
      .gutter { flex: none; width: 54px; }
      .day-heads { display: grid; flex: 1; min-width: 0; }
      .day-head { padding: 10px 8px; text-align: center; font-size: 11px; font-weight: 600; color: var(--uk-color-text-muted); border-left: 1px solid var(--uk-border-subtle); }
      .day-head b { display: block; margin-top: 2px; font-family: var(--uk-font-display); font-size: 15px; color: var(--uk-color-text); letter-spacing: -0.01em; }
      .day-head[data-today="true"] b { color: var(--uk-color-primary); }
      .scroller { overflow: auto; max-height: var(--tl-max-h, 468px); }
      .canvas { display: flex; min-width: var(--tl-min-w, 560px); position: relative; }
      .times { flex: none; width: 54px; padding-top: 4px; }
      .time { height: var(--hour-h, 52px); padding: 0 8px 0 0; text-align: right; font-size: 10px; font-weight: 600; color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; transform: translateY(-6px); }
      .cols { flex: 1; display: grid; min-width: 0; }
      .col { position: relative; border-left: 1px solid var(--uk-border-subtle); height: calc(var(--hour-h, 52px) * var(--hours, 12)); background-image: repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--hour-h, 52px) - 1px), var(--uk-border-subtle) calc(var(--hour-h, 52px) - 1px), var(--uk-border-subtle) var(--hour-h, 52px)); }
      .col[data-today="true"] { background-color: color-mix(in srgb, var(--uk-primary-softer) 70%, transparent); }
      .ev { position: absolute; left: 4px; right: 4px; top: var(--ev-top); height: var(--ev-h); padding: 6px 7px; border: 0; border-left: 3px solid var(--uk-color-primary); border-radius: 9px; background: color-mix(in srgb, var(--uk-accent-blue) 28%, var(--uk-color-surface)); color: var(--uk-accent-ink); font: inherit; text-align: left; cursor: pointer; overflow: hidden; display: flex; flex-direction: column; gap: 2px; box-shadow: 0 6px 12px -10px var(--uk-color-text); transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .ev:hover { transform: translateY(-1px); box-shadow: 0 10px 18px -12px var(--uk-color-text); z-index: 2; }
      .ev:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 1px; z-index: 3; }
      .ev[data-tone="violet"] { background: color-mix(in srgb, var(--uk-accent-violet) 24%, var(--uk-color-surface)); border-left-color: var(--uk-accent-violet); }
      .ev[data-tone="coral"] { background: color-mix(in srgb, var(--uk-accent-coral) 26%, var(--uk-color-surface)); border-left-color: var(--uk-accent-coral); }
      .ev[data-tone="mint"] { background: color-mix(in srgb, var(--uk-accent-mint) 34%, var(--uk-color-surface)); border-left-color: var(--uk-accent-mint); }
      .ev[data-tone="yellow"] { background: color-mix(in srgb, var(--uk-accent-yellow) 32%, var(--uk-color-surface)); border-left-color: var(--uk-accent-yellow); }
      .ev[data-tone="pink"] { background: color-mix(in srgb, var(--uk-accent-pink) 28%, var(--uk-color-surface)); border-left-color: var(--uk-accent-pink); }
      .ev[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--uk-color-surface), 0 0 0 4px var(--uk-color-primary); z-index: 2; }
      .ev-title { font-size: 11px; font-weight: 700; line-height: 1.3; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
      .ev-time { font-size: 10px; font-weight: 600; opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ev-loc { font-size: 10px; opacity: 0.78; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .now { position: absolute; left: 0; right: 0; height: 0; border-top: 2px solid var(--uk-color-danger); z-index: 4; pointer-events: none; }
      .now::before { content: ""; position: absolute; left: -4px; top: -5px; width: 8px; height: 8px; border-radius: 50%; background: var(--uk-color-danger); animation: uk-now-pulse 1600ms var(--uk-ease-standard) infinite; }
      .now-tag { position: absolute; left: 4px; top: -9px; padding: 1px 5px; border-radius: 6px; background: var(--uk-color-danger); color: var(--uk-color-on-danger); font-size: 9px; font-weight: 700; }
      .empty, .loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; color: var(--uk-color-text-muted); font-size: var(--uk-text-sm); background: color-mix(in srgb, var(--uk-color-surface) 82%, transparent); pointer-events: none; padding: 20px; }
      .empty-ico { width: 44px; height: 44px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .loading { align-items: stretch; justify-content: flex-start; gap: 12px; padding: 22px 20px 20px 64px; }
      .lbone { height: 46px; border-radius: 10px; background: var(--uk-color-surface-alt); position: relative; overflow: hidden; }
      .lbone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 80%, transparent), transparent); animation: uk-tl-shimmer 1400ms var(--uk-ease-standard) infinite; }
      .lbone:nth-child(2) { width: 68%; margin-left: 24%; } .lbone:nth-child(3) { width: 52%; margin-left: 12%; }
      @keyframes uk-tl-shimmer { to { transform: translateX(100%); } }
      @keyframes uk-now-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .ev { transition: none; } .ev:hover { transform: none; } .now::before { animation: none; } .lbone::after { animation: none; display: none; } }
    `;
  }
  template() {
    return '<div class="tl" part="timeline" role="group"></div>';
  }
  onMount() {
    this.q(".tl")?.addEventListener("click", (t) => {
      const e = t.target?.closest?.(".ev");
      if (!e) return;
      const a = this.events.find((r) => r.id === e.dataset.id);
      a && this.emit("uk-event-select", { event: a, id: a.id }, { cancelable: !0 });
    }), this.render();
  }
  get events() {
    if (this._events) return this._events;
    try {
      const t = JSON.parse(this.attr("events", "[]"));
      return Array.isArray(t) ? t : [];
    } catch {
      return [];
    }
  }
  set events(t) {
    this._events = t ?? [], this.render();
  }
  attributeChangedCallback(t, e, a) {
    t === "events" && (this._events = null), this.render();
  }
  startDate() {
    const t = R(this.attr("start"));
    return P(t || R(this.attr("today")) || /* @__PURE__ */ new Date());
  }
  render() {
    const t = this.q(".tl");
    if (!t || !this.isConnected) return;
    const e = this.startDate(), a = Array.from({ length: 5 }, (g, q) => N(e, q)), r = this.attr("today"), o = this.attr("view", "week"), i = Math.max(0, Math.min(23, Number(this.attr("start-hour", "8")) || 8)), n = Math.max(i + 1, Math.min(24, Number(this.attr("end-hour", "20")) || 20)), l = n - i, d = 52, c = this.flag("loading"), f = this.attr("selected-day", r || E(a[0]));
    let v = a;
    if (o === "day") {
      const g = R(f);
      v = g ? [P(g)] : [a[0]];
      const q = Math.max(0, Math.min(4, Math.round((Date.parse((f || "") + "T00:00:00Z") - e.getTime()) / 864e5)));
      v = [N(e, q)];
    }
    const k = `repeat(${v.length}, minmax(0, 1fr))`;
    t.style.setProperty("--hours", String(l)), t.style.setProperty("--hour-h", `${d}px`), t.style.setProperty("--tl-min-w", o === "day" ? "240px" : "640px"), t.setAttribute("aria-label", this.attr("label", o === "day" ? "日排期" : "周排期"));
    const A = `<div class="head"><div class="gutter"></div><div class="day-heads" style="grid-template-columns:${k}">${v.map((g) => `<div class="day-head" data-today="${E(g) === r}"><span>${me[g.getUTCDay() === 0 ? 6 : g.getUTCDay() - 1]}</span><b>${g.getUTCMonth() + 1}/${g.getUTCDate()}</b></div>`).join("")}</div></div>`, b = Array.from({ length: l + 1 }, (g, q) => `<div class="time">${X((i + q) * 60)}</div>`).join(""), M = c ? [] : this.events.filter((g) => {
      const q = typeof g.day == "number" ? g.day : a.findIndex((L) => E(L) === String(g.day)), z = Math.max(i * 60, H(g.start)), j = Math.min(n * 60, H(g.start) + Math.max(30, g.duration || 60));
      return q >= 0 && v.some((L) => E(L) === E(N(e, q))) && j > i * 60 && z < n * 60;
    }), y = this.attr("now") ? H(this.attr("now")) : -1, T = v.map((g, q) => {
      const z = E(g), j = Math.round((g.getTime() - e.getTime()) / 864e5);
      let L = "";
      M.filter((x) => (typeof x.day == "number" ? x.day : a.findIndex((F) => E(F) === String(x.day))) === j).forEach((x, F) => {
        const I = H(x.start), W = Math.min(n * 60, I + Math.max(30, x.duration || 60)), pt = Math.max(30, W - Math.max(I, i * 60)), mt = (Math.max(I, i * 60) - i * 60) / 60 * d + 2, B = Math.max(32, pt / 60 * d - 4), ft = x.tone || et[(j + F) % et.length], J = `${x.start}–${X(W)}`, bt = x.id === this.attr("selected-id"), G = B >= 62 && x.location ? x.location : "", gt = `${x.title}${J}${G}，${z}${x.location && !G ? "，" + x.location : ""}`;
        L += `<button type="button" class="ev" part="event" data-id="${m(x.id)}" data-tone="${ft}" aria-pressed="${bt}" aria-label="${m(gt)}" style="--ev-top:${mt}px;--ev-h:${B}px"><span class="ev-title">${m(x.title)}</span><span class="ev-time">${J}</span>${B >= 62 && x.location ? `<span class="ev-loc">${m(x.location)}</span>` : ""}</button>`;
      });
      const ht = (o === "week" && z === r || o === "day" && (z === r || z === f) || !1) && y >= i * 60 && y <= n * 60 ? `<div class="now" aria-hidden="true" style="top:${(y - i * 60) / 60 * d}px"><span class="now-tag">${X(y)}</span></div>` : "";
      return `<div class="col" data-date="${z}" data-today="${z === r}">${L}${ht}</div>`;
    }).join("");
    let S = "";
    c ? S = '<div class="loading" role="status" aria-label="正在加载排期"><div class="lbone"></div><div class="lbone"></div><div class="lbone"></div></div>' : this.events.length === 0 && (S = `<div class="empty" role="status"><span class="empty-ico" aria-hidden="true">${u("calendar", 22)}</span><span>${m(this.attr("empty-text", "本周还没有安排"))}</span></div>`), t.innerHTML = `${A}<div class="scroller"><div class="canvas"><div class="times" aria-hidden="true">${b}</div><div class="cols" style="grid-template-columns:${k}">${T}</div>${S}</div></div>`;
  }
}
p("uk-schedule-timeline", fe);
class be extends h {
  static {
    this.observedAttributes = ["title", "time", "location", "type", "status", "tone", "meta"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .event { position: relative; display: flex; align-items: flex-start; gap: 11px; padding: 12px 12px 12px 14px; border-radius: 16px; background: var(--uk-color-surface); border: var(--uk-card-border); box-shadow: var(--uk-shadow-sm); overflow: hidden; }
      .event::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; width: 3px; border-radius: 0 3px 3px 0; background: var(--uk-color-primary); }
      .event[data-tone="violet"]::before { background: var(--uk-accent-violet); } .event[data-tone="coral"]::before { background: var(--uk-accent-coral); } .event[data-tone="mint"]::before { background: var(--uk-accent-mint); } .event[data-tone="yellow"]::before { background: var(--uk-accent-yellow); } .event[data-tone="pink"]::before { background: var(--uk-accent-pink); }
      .ico { width: 38px; height: 38px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .event[data-tone="violet"] .ico { background: color-mix(in srgb, var(--uk-accent-violet) 18%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .event[data-tone="coral"] .ico { background: color-mix(in srgb, var(--uk-accent-coral) 20%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .event[data-tone="mint"] .ico { background: color-mix(in srgb, var(--uk-accent-mint) 26%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .event[data-tone="yellow"] .ico { background: color-mix(in srgb, var(--uk-accent-yellow) 26%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .event[data-tone="pink"] .ico { background: color-mix(in srgb, var(--uk-accent-pink) 20%, var(--uk-color-surface)); color: var(--uk-accent-ink); }
      .copy { flex: 1; min-width: 0; }
      .top { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 3px; }
      .type { font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--uk-color-primary); background: var(--uk-primary-soft); padding: 2px 7px; border-radius: 999px; }
      .status { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--uk-color-text-muted); }
      .status .pdot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      .event[data-status="live"] .status { color: var(--uk-color-danger); }
      .event[data-status="live"] .pdot { animation: uk-ev-pulse 1200ms var(--uk-ease-standard) infinite; }
      .event[data-status="done"] .status { color: var(--uk-color-success); }
      .event[data-status="cancelled"] .status { color: var(--uk-color-text-muted); }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-md); font-weight: 700; line-height: 1.4; letter-spacing: -0.008em; color: var(--uk-color-text); overflow-wrap: anywhere; }
      .event[data-status="cancelled"] .title { text-decoration: line-through; color: var(--uk-color-text-muted); }
      .meta { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 5px; font-size: 11px; color: var(--uk-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
      .meta .loc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
      .meta span:empty { display: none; }
      .desc { margin-top: 5px; font-size: var(--uk-text-xs); line-height: 1.5; color: var(--uk-color-text-muted); }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @keyframes uk-ev-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { .event[data-status="live"] .pdot { animation: none; } }
    `;
  }
  template() {
    return `<article class="event" part="card" data-tone="blue" data-status="default">
      <span class="ico" part="icon" aria-hidden="true"></span>
      <div class="copy"><div class="top"><span class="type" part="type"></span><span class="status" part="status"><span class="pdot" aria-hidden="true"></span><span class="status-text"></span></span></div><h3 class="title" part="title"></h3><div class="meta"><span class="time-wrap"><span class="t-ico"></span><span class="time"></span></span><span class="loc-wrap"><span class="l-ico"></span><span class="loc"></span></span></div><div class="desc"><slot></slot></div></div>
      <div class="action"><slot name="action"></slot></div>
    </article>`;
  }
  onMount() {
    w(this.q("slot:not([name])"), (t) => this.q(".desc")?.toggleAttribute("hidden", !t)), w(this.q('slot[name="action"]'), (t) => this.q(".action")?.toggleAttribute("hidden", !t)), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("type", "lesson"), e = this.attr("status", "default"), a = this.attr("tone", t === "live" || t === "webinar" ? "violet" : t === "task" ? "yellow" : "blue"), r = this.q(".event");
    r && (r.dataset.tone = a, r.dataset.status = e);
    const o = { live: "直播", webinar: "工作坊", lesson: "课程", task: "任务" }, i = { live: "video", webinar: "users", lesson: "book", task: "edit" };
    this.q(".type").textContent = o[t] ?? "活动", this.q(".ico").innerHTML = u(i[t] ?? "calendar", 19);
    const n = { default: "", live: "进行中", done: "已结束", cancelled: "已取消" };
    this.q(".status-text").textContent = n[e] || "";
    const l = this.q(".status");
    l && (l.hidden = !n[e]), this.q(".title").textContent = this.attr("title", "活动"), this.q(".time").textContent = this.attr("time"), this.q(".loc").textContent = this.attr("location"), this.q(".t-ico").innerHTML = this.attr("time") ? u("clock", 13) : "", this.q(".l-ico").innerHTML = this.attr("location") ? u("map-pin", 13) : "";
    const d = `${o[t] ?? "活动"}：${this.attr("title", "活动")}${this.attr("time") ? "，" + this.attr("time") : ""}${this.attr("location") ? "，" + this.attr("location") : ""}${n[e] ? "，" + n[e] : ""}`;
    r?.setAttribute("aria-label", d);
  }
}
p("uk-event-card", be);
class ge extends h {
  static {
    this.observedAttributes = ["title", "course", "due", "priority", "status", "points", "tone"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .card { display: flex; flex-direction: column; gap: 8px; padding: 16px 16px 14px; border-radius: var(--uk-radius-card); background: var(--uk-color-surface); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .card:hover { transform: translateY(var(--uk-hover-lift, -3px)); box-shadow: var(--uk-shadow-card-hover); }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .kind { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--uk-color-primary); background: var(--uk-primary-soft); padding: 4px 9px; border-radius: 999px; }
      .prio { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--uk-color-text-muted); }
      .prio[data-high="true"] { color: var(--uk-color-danger); }
      .title { margin: 2px 0 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.35; letter-spacing: -0.01em; color: var(--uk-color-text); overflow-wrap: anywhere; }
      .meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 4px; }
      .meta span:empty { display: none; }
      .meta .due.danger { color: var(--uk-color-danger); font-weight: 600; }
      .desc { font-size: var(--uk-text-xs); line-height: 1.55; color: var(--uk-color-text-muted); }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 4px; }
      .status { display: inline-flex; align-items: center; gap: 5px; font-size: var(--uk-text-xs); font-weight: 700; color: var(--uk-color-text-muted); }
      .status[data-status="submitted"] { color: var(--uk-color-success); }
      .status[data-status="overdue"] { color: var(--uk-color-danger); }
      .action { margin-left: auto; flex: none; }
      @media (prefers-reduced-motion: reduce) { .card { transition: none; } .card:hover { transform: none; } }
    `;
  }
  template() {
    return `<article class="card" part="card">
      <div class="top"><span class="kind"><span class="k-ico"></span><span class="k-text"></span></span><span class="prio"></span></div>
      <h3 class="title" part="title"></h3>
      <div class="meta"><span class="course"></span><span class="due"></span><span class="points"></span></div>
      <div class="desc"><slot></slot></div>
      <div class="foot"><span class="status" part="status"></span><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }
  onMount() {
    w(this.q("slot:not([name])"), (t) => this.q(".desc")?.toggleAttribute("hidden", !t)), w(this.q('slot[name="action"]'), (t) => this.q(".action")?.toggleAttribute("hidden", !t)), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("status", "default"), e = this.attr("priority") === "high" || t === "high-priority";
    this.q(".k-ico").innerHTML = u("edit", 13), this.q(".k-text").textContent = this.attr("tone", "作业");
    const a = this.q(".prio");
    a && (a.hidden = !e, a.dataset.high = e ? "true" : "false", a.innerHTML = e ? `${u("alert", 13)}<span>高优先级</span>` : ""), this.q(".title").textContent = this.attr("title", "作业");
    const r = this.q(".course");
    r && (r.hidden = !this.attr("course"), r.innerHTML = this.attr("course") ? `${u("book", 13)}<span>${this.attr("course")}</span>` : "");
    const o = this.q(".due");
    if (o) {
      const f = t === "overdue";
      o.hidden = !this.attr("due"), o.classList.toggle("danger", f), o.innerHTML = this.attr("due") ? `${u("calendar", 13)}<span>${f ? "已逾期 · " : ""}${this.attr("due")}</span>` : "";
    }
    const i = this.q(".points");
    i && (i.hidden = !this.attr("points"), i.textContent = this.attr("points"));
    const n = { default: ["", "edit"], submitted: ["已提交", "check-circle"], overdue: ["已逾期", "alert"], "high-priority": ["高优先级", "alert"] }, [l, d] = n[t] || ["", "edit"], c = this.q(".status");
    c && (c.dataset.status = t, c.hidden = !l, c.innerHTML = l ? `${u(d, 14)}<span>${l}</span>` : "");
  }
}
p("uk-assignment-card", ge);
class ve extends h {
  static {
    this.observedAttributes = ["title", "time", "duration", "location", "status", "attendees", "label"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .meeting { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: var(--uk-radius-card); background: var(--uk-card-bg); border: var(--uk-card-border); box-shadow: var(--uk-shadow-card); overflow: hidden; height: 100%; }
      .meeting::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 4px; background: var(--uk-gradient-primary); }
      :host([status="soon"]) .meeting::before { background: linear-gradient(90deg, var(--uk-accent-coral), var(--uk-accent-yellow)); }
      :host([status="cancelled"]) .meeting::before { background: var(--uk-color-border-strong); }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .kind { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: var(--uk-primary-soft); color: var(--uk-color-primary); font-size: 11px; font-weight: 700; letter-spacing: 0.03em; }
      .state { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; color: var(--uk-color-text-muted); }
      .state .sdot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      :host([status="soon"]) .state { color: var(--uk-color-warning); }
      :host([status="soon"]) .state .sdot { animation: uk-meet-pulse 1200ms var(--uk-ease-standard) infinite; }
      :host([status="past"]) .state { color: var(--uk-color-text-muted); }
      :host([status="cancelled"]) .state { color: var(--uk-color-danger); }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); font-weight: 700; line-height: 1.35; letter-spacing: -0.012em; color: var(--uk-color-text); overflow-wrap: anywhere; }
      :host([status="cancelled"]) .title { text-decoration: line-through; color: var(--uk-color-text-muted); }
      .meta { display: flex; flex-direction: column; gap: 5px; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
      .meta span { display: inline-flex; align-items: center; gap: 6px; }
      .meta span:empty { display: none; }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: auto; padding-top: 4px; }
      .people { display: inline-flex; align-items: center; }
      .people ::slotted(*) { margin-left: -8px; }
      .people > *:first-child { margin-left: 0; }
      .avatars { display: inline-flex; align-items: center; }
      .avatars uk-avatar + uk-avatar { margin-left: -8px; }
      .name-list { margin-left: 8px; font-size: 11px; color: var(--uk-color-text-muted); }
      .action { margin-left: auto; }
      @keyframes uk-meet-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.72); } }
      @media (prefers-reduced-motion: reduce) { :host([status="soon"]) .state .sdot { animation: none; } }
    `;
  }
  template() {
    return `<article class="meeting" part="card">
      <div class="top"><span class="kind"><span class="k-ico"></span><span class="k-text">会议</span></span><span class="state"><span class="sdot" aria-hidden="true"></span><span class="state-text"></span></span></div>
      <h3 class="title" part="title"></h3>
      <div class="meta"><span class="time"></span><span class="loc"></span><span class="dur"></span></div>
      <div class="foot"><div class="people"><span class="avatars"></span><span class="name-list"></span></div><span class="action"><slot name="action"></slot></span></div>
    </article>`;
  }
  onMount() {
    w(this.q('slot[name="action"]'), (t) => this.q(".action")?.toggleAttribute("hidden", !t)), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("status", "default");
    this.q(".k-ico").innerHTML = u("video", 13);
    const e = { default: "", soon: "即将开始", past: "已结束", cancelled: "已取消" }[t] || "";
    this.q(".state-text").textContent = e, this.q(".state").hidden = !e, this.q(".title").textContent = this.attr("title", "会议");
    const a = this.q(".time");
    a.hidden = !this.attr("time"), a.innerHTML = this.attr("time") ? `${u("clock", 15)}<span>${m(this.attr("time"))}</span>` : "";
    const r = this.q(".loc");
    r.hidden = !this.attr("location"), r.innerHTML = this.attr("location") ? `${u("map-pin", 15)}<span>${m(this.attr("location"))}</span>` : "";
    const o = this.q(".dur");
    o.hidden = !this.attr("duration"), o.textContent = this.attr("duration");
    let i = [];
    try {
      const c = JSON.parse(this.attr("attendees", "[]"));
      Array.isArray(c) && (i = c.map((f) => typeof f == "string" ? f : f?.name).filter(Boolean).map(String));
    } catch {
      i = this.attr("attendees").split(",").map((c) => c.trim()).filter(Boolean);
    }
    const n = this.q(".avatars");
    n && (n.innerHTML = i.slice(0, 3).map((c) => `<uk-avatar name="${m(c)}" size="sm"></uk-avatar>`).join("") + (i.length > 3 ? `<uk-avatar name="更多" size="sm" count="${i.length - 3}"></uk-avatar>` : ""));
    const l = this.q(".name-list");
    l && (l.textContent = i.length ? i.slice(0, 2).join("、") + (i.length > 2 ? ` +${i.length - 2}` : "") : "暂无参会人", l.setAttribute("aria-label", i.length ? `参会人：${i.join("、")}` : "暂无参会人")), this.q(".meeting")?.setAttribute("aria-label", `${this.attr("title", "会议")}${this.attr("time") ? "，" + this.attr("time") : ""}${t === "soon" ? "，即将开始" : t === "past" ? "，已结束" : t === "cancelled" ? "，已取消" : ""}`);
  }
}
p("uk-meeting-card", ve);
class ke extends h {
  static {
    this.observedAttributes = ["title", "description", "cta-label", "eyebrow", "tone", "compact"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; height: 100%; }
      .uc { position: relative; display: flex; align-items: stretch; gap: 8px; height: 100%; min-height: 176px; padding: 22px; border-radius: var(--uk-radius-card); background: var(--uk-gradient-upgrade); color: var(--uk-on-dark); overflow: hidden; box-shadow: var(--uk-shadow-md); }
      .uc[data-tone="playful"] { background: var(--uk-gradient-hero); }
      .uc[data-tone="blue"] { background: linear-gradient(135deg, var(--uk-color-primary), var(--uk-accent-blue)); }
      .uc::before { content: ""; position: absolute; inset: 0; background: linear-gradient(95deg, color-mix(in srgb, var(--uk-color-text) 46%, transparent) 0%, transparent 72%); pointer-events: none; }
      .copy { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 7px; flex: 1; min-width: 0; max-width: 78%; }
      .eyebrow { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: color-mix(in srgb, var(--uk-on-dark) 18%, transparent); font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
      .eyebrow:empty { display: none; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-xl); font-weight: 700; line-height: 1.25; letter-spacing: -0.02em; color: var(--uk-on-dark); text-shadow: 0 1px 12px color-mix(in srgb, var(--uk-accent-ink) 30%, transparent); overflow-wrap: anywhere; }
      .desc { font-size: var(--uk-text-xs); line-height: 1.55; color: color-mix(in srgb, var(--uk-on-dark) 86%, transparent); }
      .desc:empty { display: none; }
      .feat { font-size: 11px; color: color-mix(in srgb, var(--uk-on-dark) 84%, transparent); }
      .cta { display: inline-flex; align-items: center; gap: 6px; margin-top: auto; min-height: 38px; padding: 0 14px; border: 0; border-radius: 999px; background: var(--uk-on-dark); color: var(--uk-accent-ink); font: inherit; font-size: var(--uk-text-sm); font-weight: 700; cursor: pointer; box-shadow: 0 10px 20px -12px color-mix(in srgb, var(--uk-accent-ink) 55%, transparent); transition: transform var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .cta:hover { transform: translateY(-1px); box-shadow: 0 14px 24px -12px color-mix(in srgb, var(--uk-accent-ink) 60%, transparent); }
      .cta:focus-visible { outline: 3px solid var(--uk-on-dark); outline-offset: 2px; }
      .cta[hidden] { display: none; }
      .art { position: absolute; right: -8px; bottom: -8px; width: 150px; height: 150px; color: var(--uk-on-dark); opacity: 0.92; pointer-events: none; animation: uk-upgrade-float 3200ms var(--uk-ease-standard) infinite; transform-origin: center; }
      :host([compact]) .uc { min-height: 132px; padding: 18px; }
      :host([compact]) .art { width: 112px; height: 112px; right: -12px; bottom: -14px; }
      :host([compact]) .title { font-size: var(--uk-text-lg); }
      @keyframes uk-upgrade-float { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-6px) rotate(2deg); } }
      @media (prefers-reduced-motion: reduce) { .art { animation: none; } .cta { transition: none; } .cta:hover { transform: none; } }
      html[data-uk-motion="reduced"] .art { animation: none; }
    `;
  }
  template() {
    return `<div class="uc" part="card" data-tone="default">
      <div class="copy"><span class="eyebrow" part="eyebrow"></span><h3 class="title" part="title"></h3><p class="desc" part="description"></p><div class="feat"><slot></slot></div><button class="cta" part="cta" type="button"><span class="cta-text"></span>${u("arrow-right", 16)}</button></div>
      <div class="art" part="art" aria-hidden="true"><svg viewBox="0 0 160 160" fill="none"><circle cx="108" cy="96" r="46" fill="var(--uk-color-surface)" fill-opacity="0.14"/><circle cx="108" cy="96" r="31" stroke="var(--uk-color-surface)" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="5 7"/><rect x="74" y="62" width="48" height="48" rx="14" transform="rotate(-12 74 62)" fill="var(--uk-color-surface)" fill-opacity="0.18"/><rect x="84" y="73" width="48" height="48" rx="14" transform="rotate(8 84 73)" fill="var(--uk-gradient-primary)"/><path d="M100 89l8 8 14-16" stroke="var(--uk-color-surface)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 38l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="var(--uk-accent-yellow)"/><circle cx="128" cy="44" r="6" fill="var(--uk-accent-pink)"/><circle cx="58" cy="126" r="4" fill="var(--uk-accent-mint)"/><path d="M24 96c8-10 18-10 26 0" stroke="var(--uk-color-surface)" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/></svg></div>
    </div>`;
  }
  onMount() {
    w(this.q("slot:not([name])"), (t) => this.q(".feat")?.toggleAttribute("hidden", !t)), this.q(".cta")?.addEventListener("click", () => {
      const t = this.attr("cta-label", "立即体验");
      this.emit("uk-upgrade-click", { label: t, tone: this.attr("tone", "default") }, { cancelable: !0 });
    }), this.update();
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.q(".uc");
    t && (t.dataset.tone = this.attr("tone", "default"));
    const e = this.q(".eyebrow");
    e && (e.textContent = this.attr("eyebrow", "LUMO PLUS")), this.q(".title").textContent = this.attr("title", "解锁完整学习旅程"), this.q(".desc").textContent = this.attr("description", "获得更多学习模板、深度复盘与跨项目进度洞察。");
    const a = this.attr("cta-label", "了解 Lumo Plus"), r = this.q(".cta");
    r && (r.hidden = !a, this.q(".cta-text").textContent = a), t?.setAttribute("aria-label", `${this.attr("title", "升级")}：${this.attr("description", "")}`);
  }
}
p("uk-upgrade-card", ke);
class xe extends h {
  constructor() {
    super(...arguments), this._columns = null, this._rows = null, this.selected = /* @__PURE__ */ new Set();
  }
  static {
    this.observedAttributes = ["columns", "rows", "caption", "density", "selectable", "loading", "empty-text", "sort-key", "sort-dir", "row-key"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .wrap { position: relative; overflow-x: auto; border-radius: 18px; border: 1px solid var(--uk-color-border); background: var(--uk-color-surface); }
      table { width: 100%; border-collapse: collapse; font-size: var(--uk-text-sm); min-width: 560px; }
      caption { text-align: left; padding: 14px 16px 0; font-weight: 700; font-family: var(--uk-font-display); font-size: var(--uk-text-lg); color: var(--uk-color-text); }
      th { text-align: left; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--uk-color-text-muted); background: var(--uk-color-surface-alt); padding: 11px 14px; white-space: nowrap; border-bottom: 1px solid var(--uk-color-border); }
      td { padding: 12px 14px; border-bottom: 1px solid var(--uk-border-subtle); color: var(--uk-color-text); vertical-align: middle; }
      tbody tr:last-child td { border-bottom: 0; }
      tbody tr:hover td { background: color-mix(in srgb, var(--uk-primary-softer) 70%, transparent); }
      tbody tr[aria-selected="true"] td { background: var(--uk-primary-softer); }
      .align-center { text-align: center; } .align-right { text-align: right; }
      .sort { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px; margin: -2px -4px; border: 0; border-radius: 6px; background: transparent; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; }
      .sort:hover { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .sort .ind { display: inline-flex; opacity: 0.45; }
      th[aria-sort="ascending"] .sort .ind, th[aria-sort="descending"] .sort .ind { opacity: 1; color: var(--uk-color-primary); }
      th[aria-sort="descending"] .sort .ind { transform: rotate(180deg); }
      .sel { width: 40px; text-align: center; padding-left: 12px; padding-right: 6px; }
      input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--uk-color-primary); cursor: pointer; }
      .cell-wrap { overflow-wrap: anywhere; }
      .state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 34px 20px; color: var(--uk-color-text-muted); font-size: var(--uk-text-sm); text-align: center; }
      .state-ico { width: 42px; height: 42px; border-radius: 13px; display: inline-flex; align-items: center; justify-content: center; background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      :host([density="compact"]) th, :host([density="compact"]) td { padding: 7px 10px; }
      :host([density="compact"]) table { font-size: var(--uk-text-xs); }
      .lbone { display: inline-block; height: 12px; width: 78%; border-radius: 6px; background: var(--uk-color-surface-alt); position: relative; overflow: hidden; }
      .lbone::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--uk-color-surface) 80%, transparent), transparent); animation: uk-dt-shimmer 1400ms var(--uk-ease-standard) infinite; }
      @keyframes uk-dt-shimmer { to { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .lbone::after { animation: none; display: none; } }
    `;
  }
  template() {
    return '<div class="wrap" part="wrapper"><table part="table"><caption class="sr-only"></caption><thead></thead><tbody></tbody></table><div class="state" hidden></div></div>';
  }
  onMount() {
    this.root.addEventListener("click", (t) => {
      const e = t.target?.closest?.(".sort");
      e && this.onSort(e.dataset.key || "");
      const a = t.target?.closest?.(".row-toggle");
      a && this.onRowToggle(a.dataset.key || "", a.checked);
    }), this.q(".select-all")?.addEventListener("change", () => {
    }), this.root.addEventListener("change", (t) => {
      const e = t.target;
      e.classList.contains("select-all") && this.toggleAll(e.checked);
    }), this.render();
  }
  get columns() {
    if (!this._columns)
      try {
        const t = JSON.parse(this.attr("columns", "[]"));
        this._columns = Array.isArray(t) ? t : [];
      } catch {
        this._columns = [];
      }
    return this._columns || [];
  }
  set columns(t) {
    this._columns = t ?? [], this.render();
  }
  get rows() {
    if (!this._rows)
      try {
        const t = JSON.parse(this.attr("rows", "[]"));
        this._rows = Array.isArray(t) ? t : [];
      } catch {
        this._rows = [];
      }
    return this._rows || [];
  }
  set rows(t) {
    this._rows = t ?? [], this.selected.clear(), this.render();
  }
  attributeChangedCallback(t) {
    t === "columns" && (this._columns = null), t === "rows" && (this._rows = null, this.selected.clear()), this.render();
  }
  keyOf(t, e) {
    const a = this.attr("row-key", "id");
    return String(t[a] ?? t.id ?? e);
  }
  onSort(t) {
    if (!t) return;
    const e = this.attr("sort-key"), a = this.attr("sort-dir", "asc"), r = e === t && a === "asc" ? "desc" : "asc";
    this.emit("uk-sort", { key: t, dir: r }, { cancelable: !0 }) && (this.setAttribute("sort-key", t), this.setAttribute("sort-dir", r));
  }
  onRowToggle(t, e) {
    e ? this.selected.add(t) : this.selected.delete(t), this.emit("uk-row-select", { selectedKeys: Array.from(this.selected) }), this.render();
  }
  toggleAll(t) {
    t ? this.rows.forEach((e, a) => this.selected.add(this.keyOf(e, a))) : this.selected.clear(), this.emit("uk-row-select", { selectedKeys: Array.from(this.selected) }), this.render();
  }
  sortedRows() {
    const t = this.attr("sort-key");
    if (!t) return this.rows;
    const e = this.attr("sort-dir", "asc") === "desc" ? -1 : 1;
    return [...this.rows].sort((a, r) => {
      const o = a[t], i = r[t];
      return typeof o == "number" && typeof i == "number" ? (o - i) * e : String(o ?? "").localeCompare(String(i ?? ""), "zh-CN") * e;
    });
  }
  cellHtml(t) {
    if (t == null || t === "") return '<span class="uk-muted">—</span>';
    if (typeof t == "object" && !Array.isArray(t)) {
      const e = t;
      return e.badge ? `<uk-badge tone="${m(e.tone || "neutral")}" variant="${m(e.variant || "soft")}">${m(e.badge)}</uk-badge>` : m(e.text ?? JSON.stringify(t));
    }
    return m(t);
  }
  render() {
    const t = this.q("table"), e = this.q("thead"), a = this.q("tbody"), r = this.q(".state"), o = this.q("caption");
    if (!t || !e || !a || !r || !o || !this.isConnected) return;
    const i = this.columns, n = this.sortedRows(), l = this.flag("loading"), d = this.flag("selectable"), c = this.attr("caption", "数据表格");
    o.textContent = c, t.setAttribute("aria-label", c), t.setAttribute("aria-busy", l ? "true" : "false");
    const f = this.attr("sort-key"), v = this.attr("sort-dir", "asc"), C = u("chevron-up", 13, 2.2), k = n.length > 0 && n.every((b, M) => this.selected.has(this.keyOf(b, M)));
    e.innerHTML = `<tr>${d ? `<th class="sel" scope="col"><input type="checkbox" class="select-all" aria-label="选择全部行" ${k ? "checked" : ""}/></th>` : ""}${i.map((b) => {
      const M = b.align === "right" ? " align-right" : b.align === "center" ? " align-center" : "", y = b.sortable ? f === b.key ? v === "desc" ? "descending" : "ascending" : "none" : "", T = b.sortable ? `<button type="button" class="sort" data-key="${m(b.key)}">${m(b.label)}<span class="ind" aria-hidden="true">${C}</span></button>` : m(b.label);
      return `<th scope="col" class="${M.trim()}" ${y ? `aria-sort="${y}"` : ""} ${b.width ? `style="width:${m(b.width)}"` : ""}>${T}</th>`;
    }).join("")}</tr>`;
    const A = this.q(".select-all");
    if (A) {
      A.checked = k;
      const b = n.some((M, y) => this.selected.has(this.keyOf(M, y)));
      A.indeterminate = b && !k;
    }
    if (l) {
      a.innerHTML = Array.from({ length: 4 }, () => `<tr>${d ? '<td class="sel"></td>' : ""}${i.map(() => '<td><span class="lbone"></span></td>').join("")}</tr>`).join(""), r.hidden = !0;
      return;
    }
    if (n.length === 0) {
      a.innerHTML = "", r.hidden = !1, r.innerHTML = `<span class="state-ico" aria-hidden="true">${u("search-off", 20)}</span><span>${m(this.attr("empty-text", "暂时没有数据"))}</span>`;
      return;
    }
    r.hidden = !0, a.innerHTML = n.map((b, M) => {
      const y = this.keyOf(b, M), T = this.selected.has(y), S = i[0] ? this.cellHtml(b[i[0].key]).replace(/<[^>]+>/g, "") : "";
      return `<tr aria-selected="${T}" data-key="${m(y)}">${d ? `<td class="sel"><input type="checkbox" class="row-toggle" data-key="${m(y)}" aria-label="选择 ${m(S)}" ${T ? "checked" : ""}/></td>` : ""}${i.map((g) => `<td class="cell-wrap ${g.align === "right" ? "align-right" : g.align === "center" ? "align-center" : ""}">${this.cellHtml(b[g.key])}</td>`).join("")}</tr>`;
    }).join("");
  }
}
p("uk-data-table", xe);
let ye = 0;
class we extends h {
  constructor() {
    super(...arguments), this.uid = `uk-filter-${++ye}`, this._chips = null, this.searchInput = null, this.active = /* @__PURE__ */ new Set();
  }
  static {
    this.observedAttributes = ["placeholder", "query", "chips", "collapsible", "expanded", "hide-search", "label"];
  }
  styles() {
    return `
      :host { display: block; min-width: 0; }
      .bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 10px; border-radius: 20px; background: var(--uk-color-surface); border: var(--uk-card-border); box-shadow: var(--uk-shadow-sm); }
      .search { position: relative; display: flex; align-items: center; gap: 6px; flex: 1 1 220px; min-width: 180px; min-height: 40px; padding: 0 10px; border-radius: var(--uk-radius-pill); background: var(--uk-color-surface-alt); border: 1px solid transparent; transition: border-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .search:focus-within { border-color: var(--uk-color-primary); box-shadow: var(--uk-focus-ring); background: var(--uk-color-surface); }
      .s-ico { display: inline-flex; color: var(--uk-color-text-muted); flex: none; }
      input { flex: 1; min-width: 0; height: 38px; border: 0; outline: 0; background: transparent; color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-sm); }
      input::placeholder { color: var(--uk-color-text-muted); opacity: 1; }
      input::-webkit-search-cancel-button { display: none; }
      .clear-x { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: var(--uk-color-text-muted); cursor: pointer; }
      .clear-x:hover { background: var(--uk-primary-soft); color: var(--uk-color-primary); }
      .chips { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .chip { display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding: 0 11px; border: 1px solid var(--uk-color-border); border-radius: 999px; background: var(--uk-color-surface); color: var(--uk-color-text-muted); font: inherit; font-size: var(--uk-text-xs); font-weight: 600; cursor: pointer; white-space: nowrap; transition: background-color var(--uk-duration-fast) var(--uk-ease-standard), color var(--uk-duration-fast) var(--uk-ease-standard), border-color var(--uk-duration-fast) var(--uk-ease-standard); }
      .chip:hover { border-color: var(--uk-color-primary); color: var(--uk-color-primary); }
      .chip[aria-pressed="true"] { background: var(--uk-color-primary); border-color: var(--uk-color-primary); color: var(--uk-color-on-primary); }
      .chip:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .clear { display: inline-flex; align-items: center; min-height: 34px; padding: 0 8px; border: 0; border-radius: 9px; background: transparent; color: var(--uk-color-primary); font: inherit; font-size: var(--uk-text-xs); font-weight: 700; cursor: pointer; }
      .clear:hover { background: var(--uk-primary-soft); }
      .extra { display: flex; align-items: center; gap: 6px; }
      :host([collapsible]) .extra { display: none; flex-basis: 100%; }
      :host([collapsible][expanded]) .extra { display: flex; }
      .more { display: none; align-items: center; gap: 5px; min-height: 34px; padding: 0 10px; border: 1px solid var(--uk-color-border); border-radius: 999px; background: var(--uk-color-surface); color: var(--uk-color-text); font: inherit; font-size: var(--uk-text-xs); font-weight: 600; cursor: pointer; }
      :host([collapsible]) .more { display: inline-flex; }
      .more[aria-expanded="true"] { background: var(--uk-primary-soft); color: var(--uk-color-primary); border-color: transparent; }
      .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
      @media (prefers-reduced-motion: reduce) { .search, .chip { transition: none; } }
    `;
  }
  template() {
    return `<div class="bar" part="bar" role="search">
      <label class="search" for="${this.uid}"><span class="s-ico" aria-hidden="true">${u("search", 18)}</span><span class="sr">搜索与筛选</span><input id="${this.uid}" type="search" autocomplete="off" /><button class="clear-x" type="button" hidden aria-label="清除搜索">${u("x", 15)}</button></label>
      <div class="chips" role="group" aria-label="快捷筛选"></div>
      <div class="extra"><slot></slot></div>
      <button class="more" type="button" aria-expanded="false">${u("filter", 15)}<span>更多筛选</span></button>
      <button class="clear" type="button" hidden>清除筛选</button>
    </div>`;
  }
  onMount() {
    w(this.q("slot:not([name])"), (e) => {
      const a = this.q(".extra");
      a && (a.hidden = !e);
    }), this.searchInput = this.q("input");
    const t = this.searchInput;
    t && (t.placeholder = this.attr("placeholder", "搜索…"), t.value = this.attr("query"), t.addEventListener("input", () => this.emitChange())), this.q(".clear-x")?.addEventListener("click", () => {
      t && (t.value = "", t.focus()), this.emitChange();
    }), this.q(".clear")?.addEventListener("click", () => this.clearAll()), this.q(".more")?.addEventListener("click", (e) => {
      const a = e.currentTarget, r = !this.flag("expanded");
      this.toggleAttribute("expanded", r), a.setAttribute("aria-expanded", r ? "true" : "false");
    }), this.q(".more")?.setAttribute("aria-expanded", this.flag("expanded") ? "true" : "false"), this.root.addEventListener("click", (e) => {
      const a = e.target?.closest?.(".chip");
      if (!a) return;
      const r = a.dataset.id || "";
      this.active.has(r) ? this.active.delete(r) : this.active.add(r), a.setAttribute("aria-pressed", this.active.has(r) ? "true" : "false"), this.emitChange();
    }), this.renderChips();
  }
  get chips() {
    if (!this._chips)
      try {
        const t = JSON.parse(this.attr("chips", "[]"));
        this._chips = Array.isArray(t) ? t : [];
      } catch {
        this._chips = [];
      }
    return this._chips || [];
  }
  set chips(t) {
    this._chips = t ?? [], this.active = new Set(this.chips.filter((e) => e.active).map((e) => e.id)), this.renderChips();
  }
  get query() {
    return this.searchInput?.value ?? this.attr("query");
  }
  attributeChangedCallback(t, e, a) {
    t === "chips" && (this._chips = null, this.active = new Set(this.chips.filter((r) => r.active).map((r) => r.id)), this.renderChips()), t === "query" && this.searchInput && this.searchInput.value !== (a ?? "") && (this.searchInput.value = a ?? ""), t === "placeholder" && this.searchInput && (this.searchInput.placeholder = a ?? ""), t === "expanded" && this.q(".more")?.setAttribute("aria-expanded", a !== null ? "true" : "false");
  }
  renderChips() {
    const t = this.q(".chips");
    !t || !this.isConnected || (this.active = new Set(Array.from(this.active).filter((e) => this.chips.some((a) => a.id === e))), this.chips.forEach((e) => {
      e.active && this.active.add(e.id);
    }), t.innerHTML = this.chips.map((e) => `<button type="button" class="chip" data-id="${m(e.id)}" aria-pressed="${this.active.has(e.id)}">${m(e.label)}</button>`).join(""), this.syncButtons());
  }
  emitChange() {
    const t = this.searchInput?.value ?? "";
    this.syncButtons(), this.emit("uk-filter-change", { query: t, active: Array.from(this.active) });
  }
  syncButtons() {
    const t = !!this.query || this.active.size > 0;
    this.q(".clear").hidden = !t, this.q(".clear-x").hidden = !this.query;
  }
  clearAll() {
    this.searchInput && (this.searchInput.value = ""), this.active.clear(), this.querySelectorAll?.(".chip"), this.root.querySelectorAll(".chip").forEach((t) => t.setAttribute("aria-pressed", "false")), this.removeAttribute("query"), this.emitChange(), this.searchInput?.focus();
  }
}
p("uk-filter-bar", we);
const at = {
  "no-data": '<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--uk-primary-soft)"/><rect x="56" y="54" width="88" height="62" rx="18" fill="var(--uk-gradient-violet)"/><rect x="70" y="42" width="60" height="22" rx="11" fill="var(--uk-color-surface)" stroke="var(--uk-color-primary)" stroke-width="2.5"/><path d="M72 86h56M72 98h34" stroke="var(--uk-color-surface)" stroke-width="5" stroke-linecap="round" opacity="0.85"/><path d="M164 38l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--uk-accent-yellow)"/><circle cx="36" cy="66" r="7" fill="var(--uk-accent-pink)"/><path d="M30 112c8-8 16-8 24 0" stroke="var(--uk-accent-mint)" stroke-width="4" stroke-linecap="round"/></svg>',
  "no-results": '<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--uk-primary-soft)"/><circle cx="94" cy="68" r="34" fill="var(--uk-color-surface)" stroke="var(--uk-color-primary)" stroke-width="5"/><path d="m120 94 24 24" stroke="var(--uk-color-primary)" stroke-width="7" stroke-linecap="round"/><path d="M80 68h28M80 80h16" stroke="var(--uk-accent-blue)" stroke-width="5" stroke-linecap="round"/><path d="M44 42l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--uk-accent-yellow)"/><circle cx="158" cy="56" r="6" fill="var(--uk-accent-pink)"/></svg>',
  error: '<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="130" rx="64" ry="9" fill="var(--uk-danger-soft)"/><path d="M62 92a24 24 0 1 1 10-46 30 30 0 0 1 56 12 20 20 0 0 1 4 39z" fill="var(--uk-color-surface)" stroke="var(--uk-color-danger)" stroke-width="4"/><path d="m102 58-12 22h14l-6 20 20-28h-14l8-14z" fill="var(--uk-accent-yellow)"/><circle cx="44" cy="106" r="5" fill="var(--uk-accent-coral)"/><circle cx="162" cy="88" r="7" fill="var(--uk-primary-soft)"/></svg>',
  permission: '<svg viewBox="0 0 200 150" fill="none"><ellipse cx="100" cy="128" rx="64" ry="10" fill="var(--uk-primary-soft)"/><rect x="66" y="66" width="68" height="54" rx="16" fill="var(--uk-gradient-blue)"/><path d="M80 66V54a20 20 0 0 1 40 0v12" stroke="var(--uk-color-primary)" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="90" r="6" fill="var(--uk-color-surface)"/><path d="M100 96v10" stroke="var(--uk-color-surface)" stroke-width="4" stroke-linecap="round"/><path d="M154 44l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--uk-accent-yellow)"/><circle cx="42" cy="72" r="7" fill="var(--uk-accent-pink)"/></svg>'
}, Ae = {
  "no-data": ["这里还很安静", "先添加第一步，我们会帮你记住接下来的节奏。"],
  "no-results": ["没有找到匹配内容", "换一个关键词，或清除筛选后再试。"],
  error: ["数据没有加载出来", "可能是网络短暂波动，你的内容还在。"],
  permission: ["暂时无法查看", "你没有访问这个内容的权限，可以返回工作台。"]
};
class Ce extends h {
  static {
    this.observedAttributes = ["variant", "title", "description", "primary-label", "secondary-label", "compact"];
  }
  styles() {
    return `
      :host { display: block; }
      .empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; padding: 36px 24px; border-radius: var(--uk-radius-card); background: var(--uk-color-surface); border: 1px dashed var(--uk-color-border-strong); }
      .art { width: 200px; height: 150px; margin-bottom: 4px; }
      .art svg { width: 100%; height: 100%; }
      .title { margin: 0; font-family: var(--uk-font-display); font-size: var(--uk-text-xl); font-weight: 700; letter-spacing: -0.015em; color: var(--uk-color-text); }
      .desc { max-width: 380px; font-size: var(--uk-text-sm); line-height: 1.6; color: var(--uk-color-text-muted); }
      .desc:empty { display: none; }
      .actions { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
      .actions:has(button[hidden]:first-child):has(button[hidden]:last-child) { display: none; }
      .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 42px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: var(--uk-text-sm); font-weight: 700; cursor: pointer; transition: transform var(--uk-duration-fast) var(--uk-ease-standard), background-color var(--uk-duration-fast) var(--uk-ease-standard), box-shadow var(--uk-duration-fast) var(--uk-ease-standard); }
      .btn:hover { transform: translateY(-1px); }
      .btn:focus-visible { outline: 3px solid var(--uk-focus-color, var(--uk-color-primary)); outline-offset: 2px; }
      .primary { border: 0; background: var(--uk-color-primary); color: var(--uk-color-on-primary); box-shadow: 0 10px 20px -14px var(--uk-color-primary); }
      .primary:hover { background: var(--uk-primary-hover); }
      .secondary { border: 1px solid var(--uk-color-border-strong); background: var(--uk-color-surface); color: var(--uk-color-text); }
      .secondary:hover { background: var(--uk-primary-softer); }
      :host([compact]) .empty { padding: 22px 16px; }
      :host([compact]) .art { width: 132px; height: 100px; }
      :host([compact]) .title { font-size: var(--uk-text-lg); }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
    `;
  }
  template() {
    return '<div class="empty" part="empty"><div class="art" part="illustration" aria-hidden="true"></div><h3 class="title" part="title"></h3><p class="desc" part="description"></p><div class="actions" part="actions"><button class="btn primary" type="button"></button><button class="btn secondary" type="button"></button></div><div class="extra"><slot></slot></div></div>';
  }
  onMount() {
    w(this.q("slot:not([name])"), (t) => this.q(".extra")?.toggleAttribute("hidden", !t)), this.q(".primary")?.addEventListener("click", () => this.act("primary")), this.q(".secondary")?.addEventListener("click", () => this.act("secondary")), this.update();
  }
  act(t) {
    this.emit("uk-empty-action", { action: t, variant: this.attr("variant", "no-data") }, { cancelable: !0 });
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    if (!this.isConnected) return;
    const t = this.attr("variant", "no-data"), e = t in at ? t : "no-data", a = this.q(".art");
    a && (a.innerHTML = at[e]);
    const [r, o] = Ae[e];
    this.q(".title").textContent = this.attr("title", r), this.q(".desc").textContent = this.attr("description", o);
    const i = this.q(".primary"), n = this.q(".secondary"), l = this.attr("primary-label"), d = this.attr("secondary-label");
    i && (i.hidden = !l, i.textContent = l), n && (n.hidden = !d, n.textContent = d);
    const c = this.q(".empty");
    c?.setAttribute("role", e === "error" ? "alert" : "status"), c?.setAttribute("aria-label", `${this.attr("title", r)}：${this.attr("description", o)}`);
  }
}
p("uk-empty-state", Ce);
export {
  qe as THEMES,
  $e as THEME_LABELS,
  ie as UkAppShell,
  ge as UkAssignmentCard,
  Bt as UkAvatar,
  It as UkBadge,
  Gt as UkBreadcrumb,
  Et as UkButton,
  ne as UkCard,
  Nt as UkCheckbox,
  ce as UkCourseCard,
  xe as UkDataTable,
  re as UkDrawer,
  Yt as UkDropdown,
  h as UkElement,
  Ce as UkEmptyState,
  be as UkEventCard,
  we as UkFilterBar,
  Tt as UkIconButton,
  St as UkInput,
  ve as UkMeetingCard,
  ae as UkModal,
  he as UkNotificationItem,
  Zt as UkPagination,
  Vt as UkProgress,
  de as UkProgressCard,
  Ot as UkProgressRing,
  _t as UkRadio,
  fe as UkScheduleTimeline,
  Jt as UkSegmentedControl,
  Ht as UkSelect,
  se as UkSidebar,
  Qt as UkSkeleton,
  le as UkStatCard,
  Ft as UkSwitch,
  Wt as UkTabs,
  ue as UkTaskItem,
  Dt as UkTextarea,
  te as UkToast,
  Pt as UkTooltip,
  oe as UkTopbar,
  ke as UkUpgradeCard,
  pe as UkWeekStrip,
  Ue as afterDelay,
  At as animateElement,
  wt as applyMotionMode,
  xt as applyTheme,
  Ct as cancelAllAnimations,
  nt as cancelAnimations,
  D as clamp,
  Mt as countUp,
  yt as currentMotionMode,
  p as defineElement,
  De as dispose,
  m as escapeHtml,
  lt as focusFirst,
  $t as getFocusable,
  u as icon,
  Ee as initMotion,
  ze as initTheme,
  Z as isTheme,
  Le as motionDuration,
  $ as prefersReducedMotion,
  dt as restoreFocus,
  Se as runStagger,
  Te as subscribeReducedMotion,
  He as supportsViewTransitions,
  ct as trapTabKey,
  je as withViewTransition
};
//# sourceMappingURL=lumo-ui-kit.js.map
