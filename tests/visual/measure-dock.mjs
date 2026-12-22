#!/usr/bin/env node
/**
 * 浮层遮挡审计：测量右下角预览浮钮 / 学习计划底部工具栏是否压住文字或可交互元素。
 * 运行：node tests/visual/measure-dock.mjs   （需先 npm run build）
 * 输出：evidence/checks/dock-overlap.json
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = 4184;
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];
const VIEWPORTS = [
  { label: 'desktop', width: 1440, height: 960 },
  { label: 'mobile', width: 360, height: 800 }
];
const SCROLLS = ['top', 'bottom'];

const child = spawn(process.execPath, [resolve(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
let log = '';
child.stdout.on('data', (d) => { log += d.toString(); });
child.stderr.on('data', (d) => { log += d.toString(); });
let ready = false;
for (let i = 0; i < 80; i++) {
  try { const r = await fetch(`${BASE}/index.html`); if (r.ok) { ready = true; break; } } catch { /* waiting */ }
  await new Promise((r) => setTimeout(r, 250));
}
if (!ready) { child.kill(); throw new Error('preview server not ready: ' + log.slice(-300)); }

let browser;
try { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
catch {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.ProgramFiles ? resolve(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe') : '',
    process.env['ProgramFiles(x86)'] ? resolve(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe') : ''
  ].filter((p) => p && existsSync(p));
  browser = await chromium.launch({ executablePath: candidates[0], headless: true });
}

function audit() {
  const docks = Array.from(document.querySelectorAll('.lilac-preview-toggle, .plan-toolbar, .toast-stack'));
  const boxes = [];
  for (const d of docks) {
    const r = d.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    boxes.push({ selector: d.className.split(' ')[0], rect: { x: r.x, y: r.y, w: r.width, h: r.height } });
  }
  const overlaps = [];
  for (const box of boxes) {
    const b = { left: box.rect.x, top: box.rect.y, right: box.rect.x + box.rect.w, bottom: box.rect.y + box.rect.h };
    const dockEl = document.querySelector('.' + box.selector);
    const hits = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      if (dockEl.contains(el) || el.contains(dockEl)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      const ix = Math.min(b.right, r.right) - Math.max(b.left, r.left);
      const iy = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
      if (ix <= 2 || iy <= 2) continue;
      hits.push({ el, ix, iy, area: ix * iy });
    }
    // 仅保留“最内层”被遮挡元素：没有同样被遮挡的子元素
    const innermost = hits.filter((h) => !hits.some((o) => o !== h && h.el.contains(o.el)));
    for (const h of innermost) {
      const el = h.el;
      const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 1);
      const interactive = Boolean(el.closest('a,button,input,select,textarea,summary,[role="button"],[role="tab"],[tabindex]'));
      if (!ownText && !interactive) continue; // 只统计真正被压住的文字或可交互元素，容器留白不计
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      overlaps.push({
        dock: box.selector,
        element: el.tagName.toLowerCase() + cls,
        text: text.slice(0, 40),
        interactive,
        kind: interactive ? 'interactive' : 'text',
        overlap: `${Math.round(h.ix)}x${Math.round(h.iy)}`,
        area: Math.round(h.area)
      });
    }
  }
  return { docks: boxes, overlaps, doc: { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight } };
}

const report = { generatedAt: new Date().toISOString(), browser: await browser.version(), base: 'relative evidence/checks', results: [], totalOverlaps: 0, interactiveOverlaps: 0, textOverlaps: 0 };

for (const vp of VIEWPORTS) {
  for (const id of PAGES) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/examples/${id}/index.html?theme=lavender`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    for (const scroll of SCROLLS) {
      await page.evaluate((where) => {
        window.scrollTo(0, where === 'bottom' ? document.documentElement.scrollHeight : 0);
      }, scroll);
      await page.waitForTimeout(250);
      const data = await page.evaluate(audit);
      report.results.push({ page: id, viewport: vp.label, scroll, ...data });
      report.totalOverlaps += data.overlaps.length;
      report.interactiveOverlaps += data.overlaps.filter((o) => o.interactive).length;
      report.textOverlaps += data.overlaps.filter((o) => !o.interactive).length;
      console.log(`${vp.label}/${scroll} ${id}: docks=${data.docks.length} overlaps=${data.overlaps.length} (interactive=${data.overlaps.filter((o) => o.interactive).length})`);
      for (const o of data.overlaps) console.log(`   - ${o.dock} covers ${o.element} "${o.text}" (${o.overlap})${o.interactive ? ' [交互]' : ''}`);
    }
    await ctx.close();
  }
}

const all = report.results.flatMap((r) => r.overlaps.map((o) => ({ ...o, viewport: r.viewport, page: r.page, scroll: r.scroll })));
report.summary = {
  dockText: all.filter((o) => o.dock === 'lilac-preview-toggle' && o.kind === 'text').length,
  dockInteractive: all.filter((o) => o.dock === 'lilac-preview-toggle' && o.interactive).length,
  toolbarText: all.filter((o) => o.dock === 'plan-toolbar' && o.kind === 'text').length,
  toolbarInteractive: all.filter((o) => o.dock === 'plan-toolbar' && o.interactive).length,
  dockTextDesktop: all.filter((o) => o.dock === 'lilac-preview-toggle' && o.kind === 'text' && o.viewport === 'desktop').length,
  dockTextMobile: all.filter((o) => o.dock === 'lilac-preview-toggle' && o.kind === 'text' && o.viewport === 'mobile').length
};

const outFile = resolve(ROOT, 'evidence', 'checks', 'dock-overlap.json');
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n', 'utf-8');
console.log(`\nDOCK OVERLAPS: ${report.totalOverlaps} | dock-text=${report.summary.dockText} (desktop=${report.summary.dockTextDesktop}, mobile=${report.summary.dockTextMobile}) | dock-interactive=${report.summary.dockInteractive} | toolbar-text=${report.summary.toolbarText} | toolbar-interactive=${report.summary.toolbarInteractive}`);
await browser.close();
child.kill();
process.exit(report.summary.dockInteractive || report.summary.toolbarInteractive ? 1 : 0);
