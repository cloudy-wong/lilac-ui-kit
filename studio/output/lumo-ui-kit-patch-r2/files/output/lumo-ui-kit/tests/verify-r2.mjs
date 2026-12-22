#!/usr/bin/env node
/**
 * 第 2 轮修复验收（R2 verify）：
 * 1) 间距实测 20px：文档站演示区列流、课程首页卡片、课程活动右栏；
 * 2) 通知在 1280 / 1024 / 760 视口内可点击，面板不越出视口；
 * 3) 三主题 × 明暗 6 套语义 Token 对比度达 AA，CSS 实际生效；
 * 4) 通知面板：未读/全部已读/删除/新增、Esc/点击外部关闭、焦点返回；
 * 5) tooltip 贴边视口夹紧。
 * 输出：evidence/checks/r2-verify.json
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4195;
const BASE = `http://127.0.0.1:${PORT}`;
const THEMES = ['lavender', 'playful', 'saas-blue'];
const MODES = ['light', 'dark'];
const KEYS = ['background', 'surface', 'surface-alt', 'text', 'text-muted', 'primary', 'on-primary', 'border', 'border-strong', 'success', 'warning', 'danger', 'info'];
const PAIRS = [
  ['text', 'background', 4.5], ['text', 'surface', 4.5], ['text-muted', 'surface', 4.5], ['on-primary', 'primary', 4.5],
  ['text', 'surface-alt', 4.5], ['text-muted', 'background', 4.5], ['primary', 'background', 4.5], ['border-strong', 'surface', 3]
];
const NOTIF_WIDTHS = [{ label: '1280', width: 1280, height: 860 }, { label: '1024', width: 1024, height: 768 }, { label: '760', width: 760, height: 900 }];
const EXAMPLES = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];

const report = { generatedAt: new Date().toISOString(), checks: [], ok: true };
function record(name, ok, detail) {
  report.checks.push({ id: name, ok: Boolean(ok), detail });
  if (!ok) report.ok = false;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`);
}

const child = spawn(process.execPath, [resolve(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
let ready = false;
for (let i = 0; i < 80; i++) {
  try { const r = await fetch(`${BASE}/index.html`); if (r.ok) { ready = true; break; } } catch { /* waiting */ }
  await new Promise((r) => setTimeout(r, 250));
}
if (!ready) { child.kill(); throw new Error('preview server not ready'); }

let browser;
try { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
catch {
  const cands = [
    process.env.CHROME_PATH,
    process.env.ProgramFiles ? resolve(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe') : '',
    process.env['ProgramFiles(x86)'] ? resolve(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe') : ''
  ].filter((p) => p && existsSync(p));
  browser = await chromium.launch({ executablePath: cands[0], headless: true });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
};
const lum = (rgb) => {
  const v = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const contrast = (a, b) => { const la = lum(hexToRgb(a)); const lb = lum(hexToRgb(b)); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
const near = (v, target, tol = 1) => Math.abs(v - target) <= tol;

try {
  // ---------- 1. 间距实测 ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`${BASE}/examples/learning-home/index.html`, { waitUntil: 'networkidle' });
    await sleep(350);
    const lh = await page.evaluate(() => {
      const box = (s) => { const e = document.querySelector(s); const b = e?.getBoundingClientRect(); return b ? { left: b.left, right: b.right, top: b.top, bottom: b.bottom } : null; };
      const arts = Array.from(document.querySelectorAll('#articleGrid .article-card')).map((e) => e.getBoundingClientRect());
      return {
        articleGap: arts.length >= 2 ? arts[1].left - arts[0].right : -1,
        gapArtToRec: box('#recommendCard').top - Math.max(...arts.map((a) => a.bottom)),
        gapRecToFocus: box('.focus-card').left - box('#recommendCard').right
      };
    });
    record('spacing.learning-home', near(lh.articleGap, 20) && near(lh.gapArtToRec, 20) && near(lh.gapRecToFocus, 20), JSON.stringify(lh));

    await page.goto(`${BASE}/examples/course-activity/index.html`, { waitUntil: 'networkidle' });
    await sleep(350);
    const ca = await page.evaluate(() => {
      const box = (s) => { const e = document.querySelector(s); const b = e?.getBoundingClientRect(); return b ? { left: b.left, right: b.right, top: b.top, bottom: b.bottom } : null; };
      return {
        progressToMeeting: box('#caMeeting').top - box('.ca-progress-card').bottom,
        topGridToLower: box('.ca-lower-grid').top - box('.ca-top-grid').bottom,
        sideGap: box('.ca-side uk-assignment-card').top - box('#caMeeting').bottom
      };
    });
    record('spacing.course-activity', near(ca.progressToMeeting, 20) && near(ca.topGridToLower, 20) && near(ca.sideGap, 16), JSON.stringify(ca));

    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
    await sleep(400);
    const home = await page.evaluate(() => {
      const grid = document.querySelector('.demo-grid');
      const cs = getComputedStyle(grid);
      const cards = Array.from(grid.querySelectorAll('.demo-card'));
      const colX = [...new Set(cards.map((c) => Math.round(c.getBoundingClientRect().left)))];
      const firstCol = cards.filter((c) => Math.round(c.getBoundingClientRect().left) === colX[0])
        .map((c) => c.getBoundingClientRect()).sort((a, b) => a.top - b.top);
      const gaps = firstCol.slice(1).map((r, i) => Math.round(r.top - firstCol[i].bottom));
      const cardPad = getComputedStyle(cards[0]).paddingTop;
      return { display: cs.display, columnCount: cs.columnCount, columnGap: cs.columnGap, cols: colX.length, cards: cards.length, colGaps: gaps, cardPad, overflowX: document.documentElement.scrollWidth > innerWidth };
    });
    record('spacing.home-demo-grid', home.display === 'block' && home.columnCount === '3' && home.cols === 3 && home.cards === 9 && home.colGaps.every((g) => near(g, 20)) && !home.overflowX, JSON.stringify(home));
    record('errors.examples-no-pageerror', errs.length === 0, `pageerrors=${errs.length}`);
    await ctx.close();
  }

  // ---------- 2. 通知在 1280 / 1024 / 760 视口内可点击 ----------
  for (const w of NOTIF_WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w.width, height: w.height } });
    const page = await ctx.newPage();
    const detail = [];
    let ok = true;
    for (const id of EXAMPLES) {
      await page.goto(`${BASE}/examples/${id}/index.html`, { waitUntil: 'networkidle' });
      await sleep(250);
      const bellSel = id === 'learning-plan' ? '#planNotif' : '#notifBtn, #homeNotif, #caNotif';
      const bell = page.locator(bellSel).first();
      await bell.click({ timeout: 4000 });
      await sleep(200);
      const st = await page.evaluate(() => {
        const p = document.querySelector('.uk-notif-panel');
        if (!p || p.hidden) return { open: false };
        const b = p.getBoundingClientRect();
        return { open: true, left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom), vw: innerWidth, vh: innerHeight, items: p.querySelectorAll('uk-notification-item').length };
      });
      const within = st.open && st.left >= 0 && st.top >= 0 && st.right <= st.vw && st.bottom <= st.vh;
      if (!within || !st.items) ok = false;
      detail.push({ id, ...st, within });
      await page.keyboard.press('Escape');
      await sleep(120);
      const closed = await page.evaluate(() => {
        const p = document.querySelector('.uk-notif-panel');
        const trig = document.querySelector('#planNotif, #notifBtn, #homeNotif, #caNotif');
        const active = document.activeElement;
        return { hidden: !p || p.hidden, focusInside: Boolean(trig && active && (active === trig || trig.contains(active) || trig.shadowRoot?.contains(active))) };
      });
      if (!closed.hidden || !closed.focusInside) { ok = false; detail.push({ id, closed }); }
    }
    record(`notifications.viewport-${w.label}`, ok, JSON.stringify(detail));
    await ctx.close();
  }

  // ---------- 3. 6 组合对比度 AA + 明暗切换 API ----------
  for (const theme of THEMES) {
    for (const mode of MODES) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/index.html?theme=${theme}&mode=${mode}`, { waitUntil: 'networkidle' });
      await sleep(250);
      const data = await page.evaluate((keys) => {
        const cs = getComputedStyle(document.documentElement);
        const vals = {};
        for (const k of keys) vals[k] = cs.getPropertyValue(`--uk-color-${k}`).trim().toUpperCase();
        return { vals, ukMode: document.documentElement.dataset.ukMode, ukResolved: document.documentElement.dataset.ukResolved, bodyBg: getComputedStyle(document.body).backgroundColor };
      }, KEYS);
      const bad = [];
      for (const [fg, bg, min] of PAIRS) {
        const okHex = /^#[0-9A-F]{6}$/.test(data.vals[fg] || '') && /^#[0-9A-F]{6}$/.test(data.vals[bg] || '');
        if (!okHex) { bad.push(`${fg}/${bg} missing`); continue; }
        const ratio = contrast(data.vals[fg], data.vals[bg]);
        if (ratio < min) bad.push(`${fg}/${bg}=${ratio.toFixed(2)}<${min}`);
      }
      const modeOk = data.ukMode === mode && data.ukResolved === mode;
      record(`contrast.${theme}.${mode}`, bad.length === 0 && modeOk, bad.length ? bad.join('; ') : `6 pairs AA ok; ukMode=${data.ukMode}; bg=${data.bodyBg}`);
      await ctx.close();
    }
  }

  // ---------- 4. 通知面板交互 + 明暗切换 UI + 持久化 + auto 跟随系统 ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/examples/project-dashboard/index.html`, { waitUntil: 'networkidle' });
    await sleep(300);
    await page.locator('#notifBtn').click();
    await sleep(200);
    const opened = await page.evaluate(() => ({ hidden: document.querySelector('.uk-notif-panel').hidden, items: document.querySelectorAll('.uk-notif-list uk-notification-item').length, expanded: document.querySelector('#notifBtn').getAttribute('aria-expanded') }));
    await page.locator('.uk-notif-input').fill('验收：新增一条通知');
    await page.locator('.uk-notif-add').click();
    await sleep(150);
    const afterAdd = await page.evaluate(() => ({ items: document.querySelectorAll('.uk-notif-list uk-notification-item').length, count: document.querySelector('.uk-notif-count').textContent, badge: document.querySelector('#notifBtn').getAttribute('badge'), first: document.querySelector('.uk-notif-list uk-notification-item')?.getAttribute('title') }));
    await page.locator('.uk-notif-readall').click();
    await sleep(150);
    const afterRead = await page.evaluate(() => ({ unread: document.querySelectorAll('.uk-notif-list uk-notification-item[unread]').length, count: document.querySelector('.uk-notif-count').textContent, badge: document.querySelector('#notifBtn').getAttribute('badge'), disabled: document.querySelector('.uk-notif-readall').disabled }));
    await page.locator('.uk-notif-list uk-notification-item .close').first().click();
    await sleep(350);
    const afterDel = await page.evaluate(() => ({ items: document.querySelectorAll('.uk-notif-list uk-notification-item').length }));
    await page.keyboard.press('Escape');
    await sleep(150);
    const afterEsc = await page.evaluate(() => {
      const trig = document.querySelector('#notifBtn'); const active = document.activeElement;
      return { hidden: document.querySelector('.uk-notif-panel').hidden, focusReturned: Boolean(active && (active === trig || trig.shadowRoot?.contains(active))), expanded: trig.getAttribute('aria-expanded') };
    });
    // 点击外部关闭
    await page.locator('#notifBtn').click();
    await sleep(150);
    await page.mouse.click(500, 400);
    await sleep(150);
    const afterOutside = await page.evaluate(() => ({ hidden: document.querySelector('.uk-notif-panel').hidden, expanded: document.querySelector('#notifBtn').getAttribute('aria-expanded') }));
    const ok = !opened.hidden && opened.items === 3 && opened.expanded === 'true' && afterAdd.items === 4 && afterAdd.first === '自定义通知' && afterAdd.badge === '4'
      && afterRead.unread === 0 && afterRead.badge === null && afterRead.disabled === true
      && afterDel.items === 3 && afterEsc.hidden && afterEsc.focusReturned && afterEsc.expanded === 'false'
      && afterOutside.hidden && afterOutside.expanded === 'false';
    record('notifications.interaction', ok, JSON.stringify({ opened, afterAdd, afterRead, afterDel, afterEsc, afterOutside }));

    // 预览面板明暗切换 + 持久化 + 主题切换后保持
    await page.locator('.uk-preview-toggle').click();
    await sleep(150);
    await page.locator('.uk-preview-modes [data-mode="dark"]').click();
    await sleep(200);
    const pd = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved, bg: getComputedStyle(document.body).backgroundColor, pressed: document.querySelector('.uk-preview-modes [data-mode="dark"]').getAttribute('aria-pressed') }));
    await page.locator('.uk-preview-themes [data-theme="playful"]').click();
    await sleep(200);
    const afterTheme = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved, theme: document.documentElement.dataset.ukTheme, stored: localStorage.getItem('uk-mode') }));
    await page.reload({ waitUntil: 'networkidle' });
    await sleep(250);
    const afterReload = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved, theme: document.documentElement.dataset.ukTheme }));
    record('mode.preview-panel', pd.mode === 'dark' && pd.resolved === 'dark' && pd.pressed === 'true' && afterTheme.mode === 'dark' && afterTheme.theme === 'playful' && afterTheme.stored === 'dark' && afterReload.mode === 'dark' && afterReload.resolved === 'dark', JSON.stringify({ pd, afterTheme, afterReload }));
    await ctx.close();
  }
  {
    // auto 跟随 prefers-color-scheme: dark
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
    await sleep(250);
    const autoDark = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved, bg: getComputedStyle(document.body).backgroundColor }));
    await page.locator('.site-mode [data-mode-btn="light"]').click();
    await sleep(150);
    const light = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved }));
    await page.locator('.site-mode [data-mode-btn="auto"]').click();
    await sleep(150);
    const auto2 = await page.evaluate(() => ({ mode: document.documentElement.dataset.ukMode, resolved: document.documentElement.dataset.ukResolved }));
    record('mode.auto-follows-system', autoDark.mode === 'auto' && autoDark.resolved === 'dark' && light.mode === 'light' && light.resolved === 'light' && auto2.mode === 'auto' && auto2.resolved === 'dark', JSON.stringify({ autoDark, light, auto2 }));
    await ctx.close();
  }

  // ---------- 5. tooltip 贴边夹紧 ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/examples/project-dashboard/index.html`, { waitUntil: 'networkidle' });
    await sleep(250);
    const tip = await page.evaluate(async () => {
      const results = [];
      for (const pos of [{ right: '2px', top: '40%' }, { left: '2px', top: '40%' }]) {
        const btn = document.createElement('button'); btn.textContent = 'edge'; btn.style.cssText = `position:fixed;${pos.left ? 'left:' + pos.left + ';' : ''}${pos.right ? 'right:' + pos.right + ';' : ''}top:${pos.top};width:40px;height:32px;z-index:9999`;
        const el = document.createElement('uk-tooltip'); el.setAttribute('content', '这是一条很长的边缘提示文本用于验证视口夹紧'); el.appendChild(btn);
        document.body.appendChild(el); await new Promise((r) => setTimeout(r, 60));
        el.setAttribute('open', ''); await new Promise((r) => setTimeout(r, 90));
        const b = el.shadowRoot.querySelector('.bubble').getBoundingClientRect();
        results.push({ left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), vw: innerWidth, within: b.left >= 0 && b.right <= innerWidth && b.top >= 0 });
        el.remove();
      }
      return results;
    });
    record('tooltip.viewport-clamp', tip.every((t) => t.within), JSON.stringify(tip));
    await ctx.close();
  }
} finally {
  await browser.close();
  child.kill();
}

mkdirSync(resolve(ROOT, 'evidence', 'checks'), { recursive: true });
writeFileSync(resolve(ROOT, 'evidence', 'checks', 'r2-verify.json'), JSON.stringify(report, null, 2) + '\n', 'utf-8');
console.log(`\nR2 VERIFY: ${report.checks.filter((c) => c.ok).length}/${report.checks.length} passed`);
process.exit(report.ok ? 0 : 1);
