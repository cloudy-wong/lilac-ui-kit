/* Lilac UI · components.js — 主题/模式切换、菜单、Tabs、Modal、Toast、复制等轻量交互
   无依赖；所有行为通过 data-uik-* 属性挂载；公开 API 挂在 window.UIK 上。 */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var SVG_NS = "http://www.w3.org/2000/svg";
  var THEMES = ["lilac", "azure", "cream"];
  var KEY_THEME = "uik:theme";
  var KEY_MODE = "uik:mode";
  var UIK = window.UIK || (window.UIK = {});

  function readStore(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStore(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* 隐私模式下忽略 */ }
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function on(el, type, fn) { if (el) el.addEventListener(type, fn); }

  /* ---------------- theme / mode ---------------- */
  UIK.theme = function () { return root.getAttribute("data-theme") || "lilac"; };
  UIK.mode = function () { return root.getAttribute("data-mode") || "light"; };

  function announce() {
    var detail = { theme: UIK.theme(), mode: UIK.mode() };
    try { doc.dispatchEvent(new CustomEvent("uik:themechange", { detail: detail })); } catch (e) { /* 旧浏览器忽略 */ }
  }
  function syncSwitchers() {
    var theme = UIK.theme(), dark = UIK.mode() === "dark";
    each(doc.querySelectorAll("[data-uik-theme-btn]"), function (btn) {
      var active = btn.getAttribute("data-uik-theme-btn") === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    each(doc.querySelectorAll("[data-uik-theme-select]"), function (sel) { sel.value = theme; });
    each(doc.querySelectorAll("[data-uik-theme-name]"), function (el) { el.textContent = theme; });
    each(doc.querySelectorAll("[data-uik-mode-toggle]"), function (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      var use = btn.querySelector("use");
      if (use) use.setAttribute("href", dark ? "#i-moon" : "#i-sun");
      var label = btn.querySelector("[data-uik-mode-label]");
      if (label) label.textContent = dark ? "深色" : "浅色";
    });
  }
  UIK.setTheme = function (name, persist) {
    if (THEMES.indexOf(name) === -1) return;
    root.setAttribute("data-theme", name);
    if (persist !== false) writeStore(KEY_THEME, name);
    syncSwitchers();
    announce();
  };
  UIK.setMode = function (mode, persist) {
    if (mode !== "light" && mode !== "dark") return;
    root.setAttribute("data-mode", mode);
    if (persist !== false) writeStore(KEY_MODE, mode);
    syncSwitchers();
    announce();
  };
  UIK.toggleMode = function () { UIK.setMode(UIK.mode() === "dark" ? "light" : "dark"); };

  /* ---------------- dropdown ---------------- */
  function closeDropdowns(except) {
    each(doc.querySelectorAll(".uik-dropdown.is-open"), function (dd) {
      if (dd === except) return;
      dd.classList.remove("is-open");
      var t = dd.querySelector("[data-uik-dropdown-toggle]");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  }
  UIK.closeDropdowns = closeDropdowns;

  /* ---------------- modal ---------------- */
  function focusables(scope) {
    return scope.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
  }
  function openModal(modal, opener) {
    modal.hidden = false;
    modal._uikOpener = opener || null;
    doc.body.style.overflow = "hidden";
    var first = modal.querySelector("[data-uik-autofocus]") || focusables(modal.querySelector(".uik-modal__dialog"))[0];
    if (first) first.focus();
  }
  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (!doc.querySelector(".uik-modal:not([hidden])")) doc.body.style.overflow = "";
    if (modal._uikOpener && modal._uikOpener.focus) modal._uikOpener.focus();
  }
  UIK.openModal = function (selector, opener) {
    var m = typeof selector === "string" ? doc.querySelector(selector) : selector;
    if (m) openModal(m, opener);
  };
  UIK.closeModal = function (selector) {
    var list = selector ? [doc.querySelector(selector)] : doc.querySelectorAll(".uik-modal:not([hidden])");
    each(list, closeModal);
  };

  /* ---------------- toast ---------------- */
  function makeIcon(name) {
    var svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "uik-icon");
    svg.setAttribute("aria-hidden", "true");
    var use = doc.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }
  UIK.toast = function (message, options) {
    options = options || {};
    var tone = options.tone || "info";
    var region = doc.querySelector(".uik-toast-region");
    if (!region) {
      region = doc.createElement("div");
      region.className = "uik-toast-region";
      region.setAttribute("aria-live", "polite");
      doc.body.appendChild(region);
    }
    var el = doc.createElement("div");
    el.className = "uik-toast" + (tone !== "info" ? " uik-toast--" + tone : "");
    el.setAttribute("role", "status");
    el.appendChild(makeIcon(tone === "success" ? "check-circle" : tone === "danger" ? "alert" : "info"));

    var body = doc.createElement("div");
    body.className = "uik-grow";
    var title = doc.createElement("div");
    title.className = "uik-toast__title";
    title.textContent = options.title || (tone === "success" ? "已完成" : tone === "danger" ? "出错了" : "提示");
    body.appendChild(title);
    if (message) {
      var text = doc.createElement("div");
      text.className = "uik-toast__text";
      text.textContent = message;
      body.appendChild(text);
    }
    el.appendChild(body);

    var close = doc.createElement("button");
    close.type = "button";
    close.className = "uik-toast__close";
    close.setAttribute("aria-label", "关闭提示");
    close.textContent = "×";
    on(close, "click", function () { dismissToast(el); });
    el.appendChild(close);

    region.appendChild(el);
    var timer = window.setTimeout(function () { dismissToast(el); }, options.duration || 3200);
    on(el, "mouseenter", function () { window.clearTimeout(timer); });
    on(el, "mouseleave", function () { timer = window.setTimeout(function () { dismissToast(el); }, 1600); });
    return el;
  };
  function dismissToast(el) {
    if (!el || el.parentNode === null) return;
    el.classList.add("uik-toast--leaving");
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
  }

  /* ---------------- delegated events ---------------- */
  doc.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;

    var themeBtn = target.closest("[data-uik-theme-btn]");
    if (themeBtn) { UIK.setTheme(themeBtn.getAttribute("data-uik-theme-btn")); return; }

    var modeBtn = target.closest("[data-uik-mode-toggle]");
    if (modeBtn) { UIK.toggleMode(); return; }

    var ddToggle = target.closest("[data-uik-dropdown-toggle]");
    if (ddToggle) {
      var dd = ddToggle.closest(".uik-dropdown");
      if (dd) {
        var willOpen = !dd.classList.contains("is-open");
        closeDropdowns(dd);
        dd.classList.toggle("is-open", willOpen);
        ddToggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
      }
      return;
    }
    if (!target.closest(".uik-menu")) closeDropdowns(null);

    var modalOpen = target.closest("[data-uik-modal-open]");
    if (modalOpen) {
      event.preventDefault();
      var m = doc.querySelector(modalOpen.getAttribute("data-uik-modal-open"));
      if (m) openModal(m, modalOpen);
      return;
    }
    var modalClose = target.closest("[data-uik-modal-close]");
    if (modalClose) closeModal(modalClose.closest(".uik-modal"));
    else if (target.classList.contains("uik-modal__backdrop")) closeModal(target.closest(".uik-modal"));

    var dismiss = target.closest("[data-uik-dismiss]");
    if (dismiss) {
      var box = dismiss.closest(".uik-alert, .uik-toast");
      if (box) {
        if (box.classList.contains("uik-toast")) dismissToast(box);
        else box.hidden = true;
      }
      return;
    }

    var toastBtn = target.closest("[data-uik-toast]");
    if (toastBtn) {
      UIK.toast(toastBtn.getAttribute("data-uik-toast"), { tone: toastBtn.getAttribute("data-uik-toast-tone") || "info", title: toastBtn.getAttribute("data-uik-toast-title") || undefined });
      return;
    }

    var copyBtn = target.closest("[data-uik-copy]");
    if (copyBtn) { copyText(copyBtn); return; }

    var menuItem = target.closest(".uik-menu__item");
    if (menuItem) {
      var host = menuItem.closest(".uik-dropdown");
      if (host) {
        host.classList.remove("is-open");
        var t = host.querySelector("[data-uik-dropdown-toggle]");
        if (t) t.setAttribute("aria-expanded", "false");
      }
    }
  });

  doc.addEventListener("change", function (event) {
    var target = event.target;
    if (target instanceof Element && target.matches("[data-uik-theme-select]")) UIK.setTheme(target.value);
  });

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeDropdowns(null);
      var open = doc.querySelectorAll(".uik-modal:not([hidden])");
      if (open.length) closeModal(open[open.length - 1]);
      return;
    }
    if (event.key !== "Tab") return;
    var modal = doc.querySelector(".uik-modal:not([hidden])");
    if (!modal) return;
    var list = focusables(modal.querySelector(".uik-modal__dialog"));
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  /* ---------------- tabs ---------------- */
  function initTabs() {
    each(doc.querySelectorAll("[data-uik-tabs]"), function (group) {
      var tabs = Array.prototype.slice.call(group.querySelectorAll("[data-uik-tab]"));
      if (!tabs.length) return;
      var selector = group.getAttribute("data-uik-tabs") || "";
      var scope = (selector && doc.querySelector(selector)) || group.parentElement || doc;
      var isTabRole = !!group.querySelector('[data-uik-tab][role="tab"]');

      function activate(tab, focus) {
        var name = tab.getAttribute("data-uik-tab");
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          if (isTabRole) {
            t.setAttribute("aria-selected", active ? "true" : "false");
            t.setAttribute("tabindex", active ? "0" : "-1");
          } else {
            t.setAttribute("aria-pressed", active ? "true" : "false");
          }
        });
        each(scope.querySelectorAll("[data-uik-panel]"), function (panel) {
          panel.hidden = panel.getAttribute("data-uik-panel") !== name;
        });
        if (focus) tab.focus();
      }

      tabs.forEach(function (tab, index) {
        if (isTabRole) tab.setAttribute("tabindex", tab.classList.contains("is-active") ? "0" : "-1");
        else if (!tab.hasAttribute("aria-pressed")) tab.setAttribute("aria-pressed", tab.classList.contains("is-active") ? "true" : "false");
        on(tab, "click", function () { activate(tab, false); });
        if (isTabRole) {
          on(tab, "keydown", function (event) {
            var next = null;
            if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
            else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
            else if (event.key === "Home") next = tabs[0];
            else if (event.key === "End") next = tabs[tabs.length - 1];
            if (next) { event.preventDefault(); activate(next, true); }
          });
        }
      });
    });
  }

  /* ---------------- copy ---------------- */
  function copyText(btn) {
    var selector = btn.getAttribute("data-uik-copy");
    var source = selector ? doc.querySelector(selector) : null;
    if (!source) {
      var host = btn.closest("[data-uik-copy-scope]");
      if (host) source = host.querySelector("pre code, pre, code");
    }
    var text = source ? (source.innerText || source.textContent || "") : "";
    if (!text) {
      UIK.toast("没有可复制的内容", { tone: "danger" });
      return;
    }
    function done() {
      btn.classList.add("is-copied");
      UIK.toast("已复制到剪贴板", { tone: "success", duration: 1800 });
      window.setTimeout(function () { btn.classList.remove("is-copied"); }, 1500);
    }
    function fallback() {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      if (ok) done();
      else UIK.toast("复制失败，请手动选择文本复制", { tone: "danger" });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    var savedTheme = readStore(KEY_THEME);
    if (savedTheme && THEMES.indexOf(savedTheme) !== -1) root.setAttribute("data-theme", savedTheme);
    var savedMode = readStore(KEY_MODE);
    if (savedMode === "light" || savedMode === "dark") root.setAttribute("data-mode", savedMode);
    else if (!root.getAttribute("data-mode")) root.setAttribute("data-mode", "light");
    if (!root.getAttribute("data-theme")) root.setAttribute("data-theme", "lilac");
    syncSwitchers();
    initTabs();
    announce();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
