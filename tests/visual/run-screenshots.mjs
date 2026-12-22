#!/usr/bin/env node
/**
 * 三主题 × 明暗两态 × 四页面 × 桌面/移动 + 六状态 + 文档站截图矩阵。
 * 运行：npm run build && node tests/visual/run-screenshots.mjs
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = resolve(ROOT, 'evidence', 'screenshots');
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) {
  if (f.startsWith('_')) rmSync(resolve(OUT, f), { force: true });
}

const PAGES = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];
const THEMES = ['lavender', 'playful', 'saas-blue'];
const STATES = ['loading', 'empty', 'error', 'no-permission', 'long-content', 'many-items'];
const VIEWPORTS = [
  { label: 'desktop', width: 1440, height: 1180 },
  { label: 'mobile', width: 360, height: 800 }
];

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

const manifest = { generatedAt: new Date().toISOString(), browser: await browser.version(), base: 'relative evidence/screenshots', shots: [], errors: [] };

async function capture({ name, path, theme, viewport, fullPage = true, state = 'default', reducedMotion = 'no-preference', mode = 'light' }) {
  const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, reducedMotion });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text()); });
  const url = `${BASE}${path}?theme=${theme}&state=${state}&mode=${mode}${reducedMotion === 'reduce' ? '&motion=reduced' : ''}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(750);
  const file = resolve(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage });
  const buf = (await import('node:fs')).readFileSync(file);
  const dims = await page.evaluate(() => ({ docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight, innerW: innerWidth }));
  const resolvedMode = await page.evaluate(() => document.documentElement.getAttribute('data-lilac-resolved') || 'light');
  manifest.shots.push({
    file: `evidence/screenshots/${name}.png`, page: path, theme, state, mode, resolvedMode, viewport: viewport.label, viewportSize: `${viewport.width}x${viewport.height}`,
    reducedMotion, fullPage, bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex'), docWidth: dims.docW, docHeight: dims.docH
  });
  if (buf.length < 5000) manifest.errors.push(`${name}: screenshot too small (${buf.length} bytes)`);
  if (dims.docW > dims.innerW + 1) manifest.errors.push(`${name}: horizontal overflow ${dims.docW} > ${dims.innerW}`);
  if (mode === 'dark' && resolvedMode !== 'dark') manifest.errors.push(`${name}: 期望暗色模式，实际 ${resolvedMode}`);
  if (errs.length) manifest.errors.push(`${name}: ${errs.join(' | ')}`);
  console.log(`shot ${name} ${Math.round(buf.length / 1024)}KB ${dims.docW}x${dims.docH}${errs.length ? ' ERR:' + errs[0] : ''}`);
  await ctx.close();
}

/* 1) 三主题 × 四页面 × 桌面/移动 */
for (const theme of THEMES) {
  for (const id of PAGES) {
    for (const vp of VIEWPORTS) {
      await capture({ name: `${theme}-${id}-${vp.label}`, path: `/examples/${id}/index.html`, theme, viewport: vp, state: 'default' });
    }
  }
}

/* 1b) 暗色模式 × 三主题 × 四页面（桌面）——明暗 6 套的视觉证据 */
for (const theme of THEMES) {
  for (const id of PAGES) {
    await capture({ name: `${theme}-${id}-desktop-dark`, path: `/examples/${id}/index.html`, theme, viewport: VIEWPORTS[0], state: 'default', mode: 'dark' });
  }
}

/* 1c) 暗色模式下的文档站与移动视口 */
for (const theme of THEMES) {
  await capture({ name: `landing-${theme}-desktop-dark`, path: '/index.html', theme, viewport: VIEWPORTS[0], state: 'default', mode: 'dark' });
}
await capture({ name: 'lavender-learning-home-mobile-dark', path: '/examples/learning-home/index.html', theme: 'lavender', viewport: VIEWPORTS[1], state: 'default', mode: 'dark' });

/* 2) 六状态 × 四页面（Lavender 桌面 1440） */
for (const id of PAGES) {
  for (const state of STATES) {
    await capture({ name: `${id}-state-${state}`, path: `/examples/${id}/index.html`, theme: 'lavender', viewport: VIEWPORTS[0], state });
  }
}

/* 3) 文档站三主题 + 移动 */
for (const theme of THEMES) {
  await capture({ name: `landing-${theme}-desktop`, path: '/index.html', theme, viewport: VIEWPORTS[0], state: 'default' });
}
await capture({ name: 'landing-lavender-mobile', path: '/index.html', theme: 'lavender', viewport: VIEWPORTS[1], state: 'default' });

/* 4) reduced-motion 与关键浮层状态 */
await capture({ name: 'learning-plan-reduced-motion', path: '/examples/learning-plan/index.html', theme: 'playful', viewport: VIEWPORTS[0], state: 'default', reducedMotion: 'reduce' });
await capture({ name: 'learning-home-playful-desktop', path: '/examples/learning-home/index.html', theme: 'playful', viewport: VIEWPORTS[0], state: 'default' });
await capture({ name: 'course-activity-playful-desktop', path: '/examples/course-activity/index.html', theme: 'playful', viewport: VIEWPORTS[0], state: 'default' });

manifest.total = manifest.shots.length;
const outFile = resolve(ROOT, 'evidence', 'checks', 'screenshot-manifest.json');
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
console.log(`\nSCREENSHOTS: ${manifest.total}; errors: ${manifest.errors.length}`);
if (manifest.errors.length) console.log(manifest.errors.join('\n'));
await browser.close();
child.kill();
process.exit(manifest.errors.length ? 1 : 0);
