#!/usr/bin/env node
/**
 * 独立无障碍扫描：三主题 × 四示例页 + 六状态 + 文档站，输出 axe-core WCAG 2.0/2.1 A/AA 结果。
 * 运行：npm run build && node tests/a11y/run-axe.mjs
 * 输出：evidence/checks/axe-full.json
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = 4186;
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];
const THEMES = ['lavender', 'playful', 'saas-blue'];
const STATES = ['loading', 'empty', 'error', 'no-permission', 'long-content', 'many-items'];
const axeSource = readFileSync(resolve(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf-8');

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

const report = { generatedAt: new Date().toISOString(), browser: await browser.version(), tags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], scans: [], totalViolations: 0, serious: 0, critical: 0 };

async function scan({ label, path, theme, state, mode = 'light', viewport = { width: 1440, height: 960 } }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const url = `${BASE}${path}?theme=${theme}&mode=${mode}${state && state !== 'default' ? `&state=${state}` : ''}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(async () => {
    return await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
  });
  const violations = res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  const resolvedMode = await page.evaluate(() => document.documentElement.getAttribute('data-lilac-resolved') || 'light');
  const entry = { label, theme, state: state || 'default', mode, resolvedMode, violations, passes: res.passes.length, incomplete: res.incomplete.length, seriousOrCritical: violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').length };
  report.scans.push(entry);
  report.totalViolations += violations.length;
  report.serious += violations.filter((v) => v.impact === 'serious').length;
  report.critical += violations.filter((v) => v.impact === 'critical').length;
  console.log(`${entry.seriousOrCritical || violations.length ? 'WARN' : 'PASS'} ${label} [${mode}] — violations=${violations.length} serious/critical=${entry.seriousOrCritical} passes=${entry.passes}`);
  await ctx.close();
}

for (const theme of THEMES) {
  for (const id of PAGES) await scan({ label: `${id}/${theme}`, path: `/examples/${id}/index.html`, theme });
}
for (const id of PAGES) {
  for (const state of STATES) await scan({ label: `${id}/${state}`, path: `/examples/${id}/index.html`, theme: 'lavender', state });
}
for (const theme of THEMES) await scan({ label: `home/${theme}`, path: '/index.html', theme });
await scan({ label: 'course-activity/mobile', path: '/examples/course-activity/index.html', theme: 'lavender', viewport: { width: 360, height: 800 } });
await scan({ label: 'learning-plan/mobile', path: '/examples/learning-plan/index.html', theme: 'lavender', viewport: { width: 360, height: 800 } });

/* 暗色模式扫描：明暗 6 套的无障碍证据，色觉对比与 ARIA 需在暗色下同样成立 */
for (const theme of THEMES) {
  for (const id of PAGES) await scan({ label: `${id}/${theme}/dark`, path: `/examples/${id}/index.html`, theme, mode: 'dark' });
}
for (const theme of THEMES) await scan({ label: `home/${theme}/dark`, path: '/index.html', theme, mode: 'dark' });
await scan({ label: 'course-activity/mobile/dark', path: '/examples/course-activity/index.html', theme: 'lavender', mode: 'dark', viewport: { width: 360, height: 800 } });

report.totalScans = report.scans.length;
const outFile = resolve(ROOT, 'evidence', 'checks', 'axe-full.json');
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n', 'utf-8');
console.log(`\nAXE SCANS: ${report.totalScans}; violations=${report.totalViolations}; serious=${report.serious}; critical=${report.critical}`);
await browser.close();
child.kill();
process.exit(report.serious || report.critical ? 1 : 0);
