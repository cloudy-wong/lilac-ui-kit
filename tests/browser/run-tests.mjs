#!/usr/bin/env node
/**
 * Lilac UI Kit 浏览器验收：启动 dist 预览，执行真实交互、键盘、主题/状态、axe 无障碍测试。
 * 运行：npm run build && node tests/browser/run-tests.mjs
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASE = 'http://127.0.0.1:4173';
const PORT = 4173;
const results = [];
let failed = 0;
let axeReport = { generatedAt: new Date().toISOString(), pages: [] };

function assert(cond, msg) { if (!cond) throw new Error(msg); }
function record(name, ok, detail) {
  results.push({ name, ok, detail, at: new Date().toISOString() });
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`);
}
async function test(name, fn) {
  try { const detail = await fn(); record(name, true, detail || 'ok'); }
  catch (err) { record(name, false, (err && err.message) || String(err)); }
}

async function startServer() {
  const viteBin = resolve(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  child.stdout.on('data', (d) => { log += d.toString(); });
  child.stderr.on('data', (d) => { log += d.toString(); });
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/index.html`);
      if (res.ok) return { child, log: () => log };
    } catch { /* starting */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  child.kill();
  throw new Error('vite preview did not start: ' + log.slice(-400));
}

async function launchBrowser() {
  const envPath = process.env.CHROME_PATH;
  try {
    if (envPath && existsSync(envPath)) return await chromium.launch({ executablePath: envPath, headless: true });
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch (err) {
    const candidates = [
      process.env.ProgramFiles ? resolve(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe') : '',
      process.env['ProgramFiles(x86)'] ? resolve(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe') : '',
      process.env.ProgramFiles ? resolve(process.env.ProgramFiles, 'Microsoft/Edge/Application/msedge.exe') : ''
    ].filter(Boolean);
    for (const p of candidates) if (existsSync(p)) return chromium.launch({ executablePath: p, headless: true });
    throw err;
  }
}

const server = await startServer();
const browser = await launchBrowser();
const axeSource = readFileSync(resolve(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf-8');

async function newPage(viewport = { width: 1440, height: 960 }, options = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ...options });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text()); });
  return { ctx, page, errors };
}
async function goto(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
}
async function visibleCount(page, selector) {
  return await page.locator(selector).evaluateAll((els) => els.filter((el) => !el.hidden && el.offsetParent !== null).length);
}

/* ---------- 1. 页面加载与错误 ---------- */
await test('pages load without runtime errors', async () => {
  const pages = ['/index.html', '/examples/project-dashboard/index.html', '/examples/learning-home/index.html', '/examples/learning-plan/index.html', '/examples/course-activity/index.html'];
  for (const path of pages) {
    const { ctx, page, errors } = await newPage();
    await goto(page, path);
    const info = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent || '', w: document.documentElement.scrollWidth, iw: innerWidth, lilac: document.querySelectorAll('*').length }));
    assert(info.h1.trim().length > 2, `${path}: missing h1`);
    assert(info.w <= info.iw + 1, `${path}: horizontal overflow ${info.w} > ${info.iw}`);
    assert(errors.length === 0, `${path}: errors ${errors.join(' | ')}`);
    await ctx.close();
  }
  return '5 pages, 0 console/page errors, no desktop overflow';
});

await test('mobile 360px pages have no page-level horizontal overflow', async () => {
  const pages = ['/index.html', '/examples/project-dashboard/index.html', '/examples/learning-home/index.html', '/examples/learning-plan/index.html', '/examples/course-activity/index.html'];
  for (const path of pages) {
    const { ctx, page } = await newPage({ width: 360, height: 800 });
    await goto(page, path);
    const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
    assert(w.sw <= w.iw + 1, `${path}: overflow ${w.sw} > ${w.iw}`);
    await ctx.close();
  }
  return '5 pages fit in 360px viewport (container scroll only)';
});

/* ---------- 2. 状态矩阵 ---------- */
await test('all four examples render 7 preview states without errors', async () => {
  const pages = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];
  const states = ['loading', 'empty', 'error', 'no-permission', 'long-content', 'many-items'];
  let checked = 0;
  for (const id of pages) {
    const { ctx, page, errors } = await newPage();
    for (const st of states) {
      await goto(page, `/examples/${id}/index.html?state=${st}`);
      const info = await page.evaluate(() => {
        const def = document.querySelector('[data-default-view]');
        const panel = document.querySelector(`[data-state-panel="${document.documentElement.dataset.lilacState}"]`);
        const only = Array.from(document.querySelectorAll('[data-only]')).filter((el) => !el.hidden).length;
        return { state: document.documentElement.dataset.lilacState, defHidden: def ? def.hidden : null, panelHidden: panel ? panel.hidden : null, only };
      });
      assert(info.state === st, `${id}/${st}: state attr ${info.state}`);
      if (['loading', 'empty', 'error', 'no-permission'].includes(st)) {
        assert(info.defHidden === true && info.panelHidden === false, `${id}/${st}: panel visibility wrong`);
      } else {
        assert(info.defHidden === false && info.only > 0, `${id}/${st}: expected extra stress-test content`);
      }
      assert(errors.length === 0, `${id}/${st}: ${errors.join(' | ')}`);
      checked += 1;
    }
    await ctx.close();
  }
  return `${checked} page×state combinations verified`;
});

/* ---------- 3. 项目看板 ---------- */
await test('dashboard: task toggle updates count, ring and toast; toggle back restores', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/project-dashboard/index.html');
  assert((await page.locator('#taskCount').innerText()).includes('2/5'), 'initial count should be 2/5');
  const task = page.locator('lilac-task-item[title="完成信息架构草图"]');
  await task.locator('input').click();
  await page.waitForTimeout(250);
  assert((await task.getAttribute('status')) === 'done', 'task status should become done');
  assert((await page.locator('#taskCount').innerText()).includes('3/5'), 'count should become 3/5');
  const ring = Number(await page.locator('#studyRing').getAttribute('value'));
  assert(ring === 83, `ring should be 83, got ${ring}`);
  assert((await page.locator('#toastStack lilac-toast').count()) >= 1, 'toast should appear');
  await task.locator('input').click();
  await page.waitForTimeout(200);
  assert((await task.getAttribute('status')) === 'pending', 'task should return pending');
  assert(Number(await page.locator('#studyRing').getAttribute('value')) === 72, 'ring should return to 72');
  await ctx.close();
  return 'toggle done → 3/5, ring 83, toast; rollback → pending, 72';
});

await test('dashboard: modal validates title, blocks duplicate submit, adds task and restores focus', async () => {
  const { ctx, page, errors } = await newPage();
  await goto(page, '/examples/project-dashboard/index.html');
  await page.locator('#newTaskBtn button').click();
  await page.waitForTimeout(250);
  const overlay = page.locator('#taskModal .overlay');
  assert(await overlay.isVisible(), 'modal overlay should be visible');
  assert((await page.locator('#taskModal .panel').getAttribute('aria-modal')) === 'true', 'aria-modal');
  const activeInModal = await page.evaluate(() => Boolean(document.querySelector('#taskModal')?.shadowRoot?.activeElement || document.activeElement?.closest?.('#taskModal')));
  assert(activeInModal, 'focus should move into modal');
  await page.locator('#saveTask button').click();
  await page.waitForTimeout(100);
  assert((await page.locator('#taskTitle').getAttribute('error'))?.includes('请填写'), 'empty title should show inline error');
  await page.locator('#taskTitle input').fill('整理卡片分类结果');
  await page.locator('#taskNote textarea').fill('输出 6 张卡片与 2 个待验证假设');
  await page.locator('#saveTask button').click();
  await page.waitForTimeout(900);
  assert(!(await overlay.isVisible()), 'modal should close after save');
  const newTask = page.locator('lilac-task-item[title="整理卡片分类结果"]');
  assert(await newTask.count() === 1, 'new task should be in list');
  assert((await page.locator('#taskCount').innerText()).includes('/6'), 'total should become 6');
  const focusId = await page.evaluate(() => document.activeElement?.id || '');
  assert(focusId === 'newTaskBtn', `focus should return to trigger, got ${focusId}`);
  assert(errors.length === 0, errors.join(' | '));
  await ctx.close();
  return 'validation error shown; task added; total 6; focus restored to trigger';
});

await test('dashboard: week strip arrow keys change selected date and summary', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/project-dashboard/index.html');
  await page.locator('#weekStrip .day[aria-checked="true"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(150);
  assert((await page.locator('#weekStrip').getAttribute('selected')) === '2026-12-23', 'selected should be 2026-12-23');
  assert((await page.locator('#weekFocus').innerText()).includes('信息架构草图'), 'week focus should update');
  await page.keyboard.press('End');
  await page.waitForTimeout(150);
  assert((await page.locator('#weekStrip').getAttribute('selected')) === '2026-12-27', 'End should select 2026-12-27');
  await ctx.close();
  return 'ArrowRight → 12-23, End → 12-27, summary updated';
});

/* ---------- 4. 课程首页 ---------- */
await test('learning-home: course switch, search filter and enroll flow', async () => {
  const { ctx, page, errors } = await newPage();
  await goto(page, '/examples/learning-home/index.html');
  await page.locator('.course-row[data-course="data"]').click();
  await page.waitForTimeout(150);
  assert((await page.locator('#heroCourse').innerText()).includes('数据故事'), 'hero course label');
  assert((await page.locator('#homeRing').getAttribute('value')) === '45', 'ring should be 45');
  assert((await page.locator('.course-row[data-course="data"]').getAttribute('aria-current')) === 'true', 'active row aria-current');
  await page.locator('#homeSearch input').fill('不存在');
  await page.waitForTimeout(120);
  assert(await page.locator('#courseSearchEmpty').isVisible(), 'empty search message should show');
  await page.locator('#homeSearch input').fill('研究');
  await page.waitForTimeout(120);
  const shown = await page.locator('#courseList .course-row').evaluateAll((els) => els.filter((el) => el.offsetParent !== null).length);
  assert(shown === 1, `search 研究 should show 1 visible course, got ${shown}`);
  await page.locator('#homeSearch input').fill('');
  await page.waitForTimeout(120);
  await page.locator('#joinCourseBtn button').click();
  await page.waitForTimeout(650);
  assert((await page.locator('#recommendCard').getAttribute('status')) === 'enrolled', 'recommended course should enroll');
  assert((await page.locator('#joinCourseBtn').innerText()).includes('继续学习'), 'button label should update');
  assert(errors.length === 0, errors.join(' | '));
  await ctx.close();
  return 'switch updates hero/ring; search empty + 1 match; enroll → enrolled + label';
});

/* ---------- 5. 学习计划 ---------- */
await test('learning-plan: drawer validates, creates node and restores focus; Esc closes', async () => {
  const { ctx, page, errors } = await newPage();
  await goto(page, '/examples/learning-plan/index.html');
  const before = await page.locator('#pathList .node').evaluateAll((els) => els.filter((e) => !e.hidden).length);
  await page.locator('#addPlanBtn button').click();
  await page.waitForTimeout(250);
  assert(await page.locator('#planDrawer .overlay').isVisible(), 'drawer visible');
  await page.locator('#savePlan button').click();
  await page.waitForTimeout(100);
  assert((await page.locator('#planTitle').getAttribute('error'))?.includes('请填写'), 'plan title error');
  await page.locator('#planTitle input').fill('整理卡片分类测试');
  await page.locator('#planType select').selectOption('task');
  await page.locator('#planNote textarea').fill('邀请 3 位同学完成卡片分类，记录第一反应。');
  await page.locator('#savePlan button').click();
  await page.waitForTimeout(850);
  assert(!(await page.locator('#planDrawer .overlay').isVisible()), 'drawer closes after save');
  const after = await page.locator('#pathList .node').evaluateAll((els) => els.filter((e) => !e.hidden).length);
  assert(after === before + 1, `node count ${before} → ${after}`);
  assert((await page.locator('#pathList').innerText()).includes('整理卡片分类测试'), 'new node visible');
  const focusId = await page.evaluate(() => document.activeElement?.id || '');
  assert(focusId === 'addPlanBtn', `focus should return to addPlanBtn, got ${focusId}`);
  await page.locator('#addPlanBtn button').click();
  await page.waitForTimeout(220);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(280);
  assert(!(await page.locator('#planDrawer .overlay').isVisible()), 'Esc should close drawer');
  assert(errors.length === 0, errors.join(' | '));
  await ctx.close();
  return `nodes ${before} → ${after}; focus restored; Esc closes`;
});

await test('learning-plan: mark all read, dismiss + undo, range toggle and focus timer', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/learning-plan/index.html');
  assert((await page.locator('#eventCount').innerText()).includes('3 条未读'), 'initial unread 3');
  await page.locator('#markAllRead button').click();
  await page.waitForTimeout(200);
  assert((await page.locator('#eventCount').innerText()).includes('全部已读'), 'all read');
  const before = await page.locator('#eventList lilac-notification-item').evaluateAll((els) => els.filter((e) => !e.hidden).length);
  await page.locator('#eventList lilac-notification-item .close').first().click();
  await page.waitForTimeout(350);
  const afterDismiss = await page.locator('#eventList lilac-notification-item').evaluateAll((els) => els.filter((e) => !e.hidden).length);
  assert(afterDismiss === before - 1, `dismiss ${before} → ${afterDismiss}`);
  await page.locator('#toastStack .toast-action').first().click();
  await page.waitForTimeout(250);
  const afterUndo = await page.locator('#eventList lilac-notification-item').evaluateAll((els) => els.filter((e) => !e.hidden).length);
  assert(afterUndo === before, `undo should restore count to ${before}, got ${afterUndo}`);
  await page.locator('#planRange button[data-value="day"]').click();
  await page.waitForTimeout(180);
  const shownDay = await page.locator('#pathList .node').evaluateAll((els) => els.filter((e) => !e.hidden && e.offsetParent !== null).length);
  assert(shownDay === 1, `day range should focus 1 node, got ${shownDay}`);
  await page.locator('#planRange button[data-value="week"]').click();
  await page.waitForTimeout(180);
  await page.locator('#focusBtn button').click();
  assert((await page.locator('#focusLabel').innerText()).startsWith('暂停'), 'focus timer should start');
  await page.locator('#focusBtn button').click();
  assert((await page.locator('#focusLabel').innerText()).startsWith('继续'), 'focus timer should pause');
  await ctx.close();
  return 'unread→0; dismiss→-1; undo restores; day view 1 node; timer starts/pauses';
});

await test('learning-plan: search filters nodes and clears on preview state change', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/learning-plan/index.html');
  await page.locator('#planSearch').fill('可用性');
  await page.waitForTimeout(120);
  const shown = await page.locator('#pathList .node').evaluateAll((els) => els.filter((e) => !e.hidden && e.offsetParent !== null).length);
  assert(shown === 1, `search 可用性 should show 1 node, got ${shown}`);
  await page.locator('#planSearch').fill('zzz-不存在');
  await page.waitForTimeout(120);
  assert(await page.locator('#planSearchEmpty').isVisible(), 'search empty hint visible');
  await page.evaluate(() => window.__lilacPreview?.setState('empty'));
  await page.waitForTimeout(150);
  await page.evaluate(() => window.__lilacPreview?.setState('default'));
  await page.waitForTimeout(150);
  assert(!(await page.locator('#planSearchEmpty').isVisible()), 'state change should reset search hint');
  await ctx.close();
  return 'filter 1 node, no-result hint, state reset works';
});

/* ---------- 6. 课程活动 ---------- */
await test('course-activity: tabs, table rows, pagination and sorting', async () => {
  const { ctx, page, errors } = await newPage();
  await goto(page, '/examples/course-activity/index.html');
  assert(await page.locator('#caTimeline .ev').count() === 9, 'timeline should show 9 events');
  await page.locator('#caTabs .tab', { hasText: '活动列表' }).click();
  await page.waitForTimeout(250);
  assert(await page.locator('#activityTable tbody tr').count() === 4, 'page 1 should show 4 rows');
  assert((await page.locator('#tableSummary').innerText()).includes('第 1–4 场'), 'summary page 1');
  await page.locator('#activityPager button[aria-label="下一页"]').click();
  await page.waitForTimeout(200);
  assert((await page.locator('#tableSummary').innerText()).includes('第 5–8 场'), 'summary page 2');
  await page.locator('#activityTable .sort[data-key="title"]').click();
  await page.waitForTimeout(200);
  assert(await page.locator('#activityTable th[aria-sort="ascending"]').count() === 1, 'aria-sort ascending after sort');
  await page.locator('#caTabs .tab', { hasText: '排期视图' }).click();
  await page.waitForTimeout(200);
  assert(errors.length === 0, errors.join(' | '));
  await ctx.close();
  return '9 events; table 4 rows/page; pagination 5–8; sort aria-sort set';
});

await test('course-activity: filter chips, no-results, clear; day view; event detail', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/course-activity/index.html');
  await page.locator('#caFilter .chip[data-id="live"]').click();
  await page.waitForTimeout(200);
  assert(await page.locator('#caTimeline .ev').count() === 3, 'live filter should show 3 events');
  assert((await page.locator('#caRangeText').innerText()).includes('共 3 场'), 'range text count 3');
  await page.locator('#caFilter input').fill('不存在');
  await page.waitForTimeout(200);
  assert(await page.locator('#caTimeline .empty').isVisible(), 'timeline empty overlay should show');
  await page.locator('#caFilter .clear').click();
  await page.waitForTimeout(250);
  assert(await page.locator('#caTimeline .ev').count() === 9, 'clear filter restores 9');
  await page.locator('#viewToggle button[data-value="day"]').click();
  await page.waitForTimeout(200);
  assert((await page.locator('#caTimeline').getAttribute('view')) === 'day', 'timeline view=day');
  const evCount = await page.locator('#caTimeline .ev').count();
  assert(evCount >= 1 && evCount < 9, `day view should show subset, got ${evCount}`);
  await page.locator('#caTimeline .ev').first().click();
  await page.waitForTimeout(180);
  assert(await page.locator('#eventDetail').isVisible(), 'event detail should appear');
  await ctx.close();
  return `live=3; no-result overlay; clear=9; day view=${evCount}; detail shown`;
});

await test('course-activity: create activity validates, inserts into timeline/table and updates detail', async () => {
  const { ctx, page, errors } = await newPage();
  await goto(page, '/examples/course-activity/index.html');
  await page.locator('#newActivityBtn button').click();
  await page.waitForTimeout(250);
  await page.locator('#saveActivity button').click();
  await page.waitForTimeout(100);
  assert((await page.locator('#activityTitle').getAttribute('error'))?.includes('请填写'), 'activity title error');
  await page.locator('#activityTitle input').fill('直播：作品集拆解');
  await page.locator('#activityCourse select').selectOption('research');
  await page.locator('#activityType select').selectOption('live');
  await page.locator('#activityDate input').fill('2026-12-24');
  await page.locator('#activityStart input').fill('15:00');
  await page.locator('#activityLocation input').fill('直播间 C');
  await page.locator('#saveActivity button').click();
  await page.waitForTimeout(950);
  assert(!(await page.locator('#activityModal .overlay').isVisible()), 'modal should close');
  assert(await page.locator('#caTimeline .ev').count() === 10, 'timeline should have 10 events');
  assert((await page.locator('#edTitle').innerText()).includes('作品集拆解'), 'new event detail selected');
  assert(errors.length === 0, errors.join(' | '));
  await ctx.close();
  return 'validation error; new event inserted; 9 → 10; detail selected';
});

/* ---------- 7. 主题、状态、偏好 ---------- */
await test('theme, URL state and localStorage persistence work without reload loss', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/project-dashboard/index.html?theme=playful&state=loading');
  assert((await page.evaluate(() => document.documentElement.dataset.lilacTheme)) === 'playful', 'URL theme playful');
  assert((await page.evaluate(() => document.querySelector('[data-default-view]').hidden)) === true, 'loading hides default view');
  await page.locator('.lilac-preview-toggle').click();
  await page.locator('.lilac-preview-panel [data-theme="saas-blue"]').click();
  await page.locator('.lilac-preview-panel [data-state="default"]').click();
  await page.waitForTimeout(250);
  assert((await page.evaluate(() => document.documentElement.dataset.lilacTheme)) === 'saas-blue', 'theme switched');
  assert((await page.evaluate(() => document.querySelector('[data-default-view]').hidden)) === false, 'default view restored');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  assert((await page.evaluate(() => document.documentElement.dataset.lilacTheme)) === 'saas-blue', 'theme persisted after reload');
  await ctx.close();
  return 'URL params applied; panel switches theme/state; reload keeps saas-blue';
});

await test('reduced motion disables decorative animation and transition durations', async () => {
  const { ctx, page } = await newPage({ width: 1440, height: 960 }, { reducedMotion: 'reduce' });
  await goto(page, '/examples/learning-plan/index.html');
  const info = await page.evaluate(() => {
    const decor = document.querySelector('.lilac-decor-float');
    const style = decor ? getComputedStyle(decor) : null;
    const btn = document.querySelector('#addPlanBtn');
    const inner = btn?.shadowRoot?.querySelector('button');
    const motionPressed = document.querySelector('.lilac-preview-motion')?.getAttribute('aria-pressed');
    return { mode: document.documentElement.dataset.lilacMotion || '', anim: style?.animationName, duration: inner ? getComputedStyle(inner).transitionDuration : '', hostDuration: btn ? getComputedStyle(btn).transitionDuration : '', motionPressed };
  });
  assert(info.mode === 'reduced', 'data-lilac-motion=reduced set');
  assert(info.anim === 'none', `decorative animation should be none, got ${info.anim}`);
  assert(parseFloat(info.hostDuration) <= 0.001, `host transition-duration should collapse to <=1ms under reduced motion, got ${info.hostDuration}`);
  assert(info.motionPressed === 'true', 'preview motion toggle should report pressed');
  await ctx.close();
  return `system reduced-motion → data-lilac-motion=reduced; decor animation=${info.anim}; host transition-duration=${info.hostDuration}`;
});

/* ---------- 8. 键盘与浮层 ---------- */
await test('home: dropdown keyboard, tabs arrow keys, empty state action', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/index.html');
  const trigger = page.locator('#demoDropdown lilac-button[slot="trigger"] button');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(220);
  assert(await page.locator('#demoDropdown .menu').isVisible(), 'dropdown should open');
  const activeText = await page.evaluate(() => {
    const dd = document.querySelector('#demoDropdown');
    const active = dd?.shadowRoot?.activeElement || document.activeElement;
    return active?.textContent?.trim() || '';
  });
  assert(activeText.includes('重命名项目'), `first menu item should be focused, got ${activeText}`);
  await page.keyboard.press('ArrowDown');
  const secondText = await page.evaluate(() => {
    const dd = document.querySelector('#demoDropdown');
    const active = dd?.shadowRoot?.activeElement || document.activeElement;
    return active?.textContent?.trim() || '';
  });
  assert(secondText.includes('导出进度'), `ArrowDown should focus second item, got ${secondText}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  assert(!(await page.locator('#demoDropdown .menu').isVisible()), 'Escape should close menu');
  const focusAfter = await page.evaluate(() => Boolean(document.querySelector('#demoDropdown')?.contains(document.activeElement)));
  assert(focusAfter, 'focus should return to trigger button inside #demoDropdown');
  const tab0 = page.locator('#demoTabs .tab').first();
  await tab0.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(150);
  assert((await page.locator('#demoTabs .tab').nth(1).getAttribute('aria-selected')) === 'true', 'ArrowRight selects second tab');
  await page.locator('#demoEmpty .primary').click();
  await page.waitForTimeout(120);
  assert((await page.locator('#demoStatus').innerText()).includes('清除筛选'), 'empty state primary action feedback');
  await ctx.close();
  return 'dropdown open/first focus/ArrowDown/Esc return; tabs ArrowRight; empty action feedback';
});

/* ---------- 8.5 固定浮层：遮挡与焦点安全区 ---------- */
await test('preview dock covers no interactive controls or desktop text; plan toolbar covers no interactive controls', async () => {
  const pages = ['project-dashboard', 'learning-home', 'learning-plan', 'course-activity'];
  const measure = () => {
    const docks = Array.from(document.querySelectorAll('.lilac-preview-toggle, .plan-toolbar'));
    const problems = [];
    for (const d of docks) {
      const r = d.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const b = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      const hits = [];
      for (const el of Array.from(document.querySelectorAll('body *'))) {
        if (d.contains(el) || el.contains(d)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
        const er = el.getBoundingClientRect();
        if (er.width < 4 || er.height < 4) continue;
        const ix = Math.min(b.right, er.right) - Math.max(b.left, er.left);
        const iy = Math.min(b.bottom, er.bottom) - Math.max(b.top, er.top);
        if (ix <= 2 || iy <= 2) continue;
        hits.push({ el });
      }
      for (const h of hits.filter((x) => !hits.some((o) => o !== x && x.el.contains(o.el)))) {
        const el = h.el;
        const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 1);
        const interactive = Boolean(el.closest('a,button,input,select,textarea,summary,[role="button"],[role="tab"],[tabindex]'));
        if (!ownText && !interactive) continue;
        problems.push({ dock: String(d.className).split(' ')[0], el: el.tagName.toLowerCase(), text: (el.textContent || '').trim().slice(0, 20), interactive });
      }
    }
    return problems;
  };
  let checked = 0;
  const toolbarText = { desktop: 0, mobile: 0 };
  for (const vp of [{ label: 'desktop', width: 1440, height: 960 }, { label: 'mobile', width: 360, height: 800 }]) {
    for (const id of pages) {
      const { ctx, page } = await newPage({ width: vp.width, height: vp.height });
      await goto(page, `/examples/${id}/index.html`);
      const problems = await page.evaluate(measure);
      const interactive = problems.filter((p) => p.interactive);
      assert(interactive.length === 0, `${id} ${vp.label}: dock covers interactive control ${JSON.stringify(interactive.slice(0, 2))}`);
      if (vp.label === 'desktop') {
        const dockText = problems.filter((p) => p.dock === 'lilac-preview-toggle');
        assert(dockText.length === 0, `${id} desktop: preview dock covers text ${JSON.stringify(dockText.slice(0, 2))}`);
      }
      // 学习计划底部悬浮工具条按页面规范固定居中（docs/pages/learning-plan.md），滚动时经过内容上方；
      // 这里只统计其覆盖的文字量作为已知设计行为，不断言为 0，但可交互元素必须为 0。
      toolbarText[vp.label] += problems.filter((p) => p.dock === 'plan-toolbar' && !p.interactive).length;
      checked += 1;
      await ctx.close();
    }
  }
  return `${checked} page×viewport combinations: 0 interactive covered; desktop preview dock covers 0 text; floating toolbar text overlaps desktop=${toolbarText.desktop} mobile=${toolbarText.mobile} (by-design floating dock)`;
});

await test('focused controls scroll clear of fixed docks (scroll-padding-bottom)', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/learning-plan/index.html');
  const info = await page.evaluate(async () => {
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
    const target = document.querySelector('.node .text-link[data-node-action^="预览"]') || Array.from(document.querySelectorAll('.node .text-link')).pop();
    target.focus();
    await new Promise((r) => setTimeout(r, 320));
    const rect = target.getBoundingClientRect();
    const toolbarTop = document.querySelector('.plan-toolbar').getBoundingClientRect().top;
    return { pad, bottom: Math.round(rect.bottom), toolbarTop: Math.round(toolbarTop), active: document.activeElement === target };
  });
  assert(info.active, 'target receives focus');
  assert(info.pad >= 120, `html scroll-padding-bottom should reserve dock space, got ${info.pad}`);
  assert(info.bottom <= info.toolbarTop, `focused control bottom ${info.bottom} must sit above toolbar top ${info.toolbarTop}`);
  await ctx.close();
  return `scroll-padding-bottom=${info.pad}px; focused control bottom ${info.bottom} <= toolbar top ${info.toolbarTop}`;
});

/* ---------- 9. axe 无障碍扫描 ---------- */
async function runAxe(page, label) {
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(async () => {
    return await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
  });
  const violations = res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  axeReport.pages.push({ label, violations, seriousCount: serious.length, passes: res.passes.length, incomplete: res.incomplete.length });
  return { violations, serious };
}

await test('axe-core: no serious/critical violations across pages, themes and dialog/list states', async () => {
  const targets = [
    ['home-lavender', '/index.html', {}],
    ['dashboard-lavender', '/examples/project-dashboard/index.html', {}],
    ['home-learning-lavender', '/examples/learning-home/index.html', {}],
    ['learning-plan-playful', '/examples/learning-plan/index.html?theme=playful', {}],
    ['course-activity-saas', '/examples/course-activity/index.html?theme=saas-blue', {}],
    ['dashboard-modal', '/examples/project-dashboard/index.html', { before: async (page) => { await page.locator('#newTaskBtn button').click(); await page.waitForTimeout(250); } }],
    ['course-activity-table', '/examples/course-activity/index.html?theme=saas-blue', { before: async (page) => { await page.locator('#caTabs .tab', { hasText: '活动列表' }).click(); await page.waitForTimeout(250); } }],
    ['learning-home-error', '/examples/learning-home/index.html?state=error', {}]
  ];
  const summary = [];
  const bad = [];
  for (const [label, path, opt] of targets) {
    const { ctx, page } = await newPage();
    await goto(page, path);
    if (opt.before) await opt.before(page);
    const { violations, serious } = await runAxe(page, label);
    summary.push(`${label}:${violations.length}(${serious.length})`);
    if (serious.length) bad.push(`${label}: ${serious.map((v) => `${v.id}@${v.targets[0]}`).join(', ')}`);
    await ctx.close();
  }
  assert(bad.length === 0, bad.join(' || '));
  return summary.join(' ');
});

await test('R3: week strip today dot keeps clearance from the month label', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/project-dashboard/index.html');
  const m = await page.evaluate(() => {
    const strip = document.querySelector('#weekStrip');
    const root = strip.shadowRoot;
    const days = [...root.querySelectorAll('.day')];
    const day = days.find((d) => d.querySelector('.dot[data-today="true"]'));
    const dot = day.querySelector('.dot').getBoundingClientRect();
    const month = day.querySelector('.m').getBoundingClientRect();
    const cs = getComputedStyle(day.querySelector('.dot'));
    const dayCs = getComputedStyle(day);
    const cell = day.getBoundingClientRect();
    const todayDotVisible = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
    // 选中态圆点必须与主色底形成对比（白/浅色前景），不能被主色吞掉
    const selectedDot = getComputedStyle(day.querySelector('.dot')).backgroundColor;
    return {
      gap: dot.top - month.bottom,
      dotBottomToDay: cell.bottom - dot.bottom,
      todayDotVisible,
      selectedDot,
      dayBg: dayCs.backgroundColor,
      cellHeights: [...new Set(days.map((d) => Math.round(d.getBoundingClientRect().height)))]
    };
  });
  await ctx.close();
  assert(m.gap >= 4, `today dot overlaps or touches the month label (gap=${m.gap}px, need >=4px)`);
  assert(m.dotBottomToDay >= 4, `today dot is not anchored inside the day cell (${m.dotBottomToDay}px)`);
  assert(m.todayDotVisible, 'the today marker dot is not rendered visibly');
  assert(m.selectedDot !== m.dayBg, `selected day dot (${m.selectedDot}) is indistinguishable from the day background (${m.dayBg})`);
  assert(m.cellHeights.length === 1, `the seven day cells must share one height, got ${m.cellHeights.join('/')}`);
  return `dot↔month gap ${m.gap}px; dot↔cell bottom ${m.dotBottomToDay}px; selected dot ${m.selectedDot} on ${m.dayBg}; cell height ${m.cellHeights[0]}px`;
});

await test('R3: focus card action button keeps spacing from the progress track', async () => {
  const { ctx, page } = await newPage();
  await goto(page, '/examples/learning-home/index.html');
  const m = await page.evaluate(() => {
    const card = document.querySelector('.focus-card');
    const btn = card.querySelector('#startFocusBtn').getBoundingClientRect();
    const track = card.querySelector('lilac-progress').shadowRoot.querySelector('.bar').getBoundingClientRect();
    // 插槽内相邻段落的间距必须一致
    const kids = [...card.children].filter((el) => el.getBoundingClientRect().height > 0);
    const gaps = [];
    for (let i = 1; i < kids.length; i += 1) {
      gaps.push(Math.round(kids[i].getBoundingClientRect().top - kids[i - 1].getBoundingClientRect().bottom));
    }
    return { gap: btn.top - track.bottom, gaps, btnWidth: btn.width };
  });
  await ctx.close();
  assert(m.gap >= 8, `focus button touches the progress track (gap=${m.gap}px, need >=8px)`);
  assert(Number.isInteger(m.gap) && m.gap % 4 === 0, `focus spacing must stay on the 4px token ladder (gap=${m.gap}px)`);
  assert(m.gaps.every((g) => g === m.gaps[0]), `focus card paragraphs must share one gap, got ${m.gaps.join('/')}`);
  assert(m.btnWidth > 0 && m.btnWidth < 200, `focus button width looks wrong (${m.btnWidth}px)`);
  return `button↔track gap ${m.gap}px; paragraph gaps ${m.gaps.join('/')}px; button width ${m.btnWidth}px`;
});

await test('R3: topbar search width stays narrow on every example page', async () => {
  const pages = [
    { path: '/examples/learning-home/index.html', sel: '#homeSearch' },
    { path: '/examples/project-dashboard/index.html', sel: '#globalSearch' },
    { path: '/examples/course-activity/index.html', sel: '#caTopSearch' }
  ];
  const summary = [];
  for (const p of pages) {
    for (const viewport of [{ width: 1440, height: 960 }, { width: 360, height: 800 }]) {
      const { ctx, page } = await newPage(viewport);
      await goto(page, p.path);
      const m = await page.evaluate((sel) => {
        const input = document.querySelector(sel).getBoundingClientRect();
        const header = document.querySelector('lilac-topbar').shadowRoot.querySelector('header').getBoundingClientRect();
        const actions = document.querySelector('lilac-topbar').shadowRoot.querySelector('.actions').getBoundingClientRect();
        const doc = document.documentElement;
        return {
          width: input.width,
          right: input.right,
          actionsLeft: actions.left,
          headerBottom: header.bottom,
          overflow: doc.scrollWidth - doc.clientWidth
        };
      }, p.sel);
      await ctx.close();
      if (viewport.width >= 860) {
        assert(m.width <= 320, `${p.path}@${viewport.width}: search too wide (${m.width}px, need <=320px)`);
        assert(m.right <= m.actionsLeft, `${p.path}@${viewport.width}: search overlaps the actions area`);
      } else {
        // ≤860px 时搜索框整行铺满并换行到 actions 上方，属预期布局，仅校验不溢出。
        assert(m.width <= viewport.width, `${p.path}@${viewport.width}: search wider than viewport (${m.width}px)`);
      }
      assert(m.overflow <= 0, `${p.path}@${viewport.width}: horizontal overflow (${m.overflow}px)`);
      summary.push(`${p.path.split('/').pop().replace('/index.html', '')}@${viewport.width}:${Math.round(m.width)}px`);
    }
  }
  return summary.join(' ');
});

await test('build artifacts exist for ESM library and type declarations', async () => {
  const files = ['dist/index.html', 'dist/lib/lilac-ui-kit.js', 'dist/types/index.d.ts', 'dist/examples/project-dashboard/index.html'];
  for (const f of files) assert(existsSync(resolve(ROOT, f)), `missing ${f}`);
  const size = readFileSync(resolve(ROOT, 'dist/lib/lilac-ui-kit.js')).length;
  assert(size > 50000, `library bundle unexpectedly small: ${size}`);
  return `ESM lib ${Math.round(size / 1024)} KB + types + 5 HTML entries`;
});

/* ---------- 输出 ---------- */
const report = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  browser: await browser.version(),
  total: results.length,
  passed: results.length - failed,
  failed,
  results
};
const outDir = resolve(ROOT, 'evidence', 'checks');
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'browser-tests.json'), JSON.stringify(report, null, 2) + '\n', 'utf-8');
writeFileSync(resolve(outDir, 'axe-report.json'), JSON.stringify(axeReport, null, 2) + '\n', 'utf-8');
console.log(`\nBROWSER TESTS: ${report.passed}/${report.total} passed, failed=${failed}`);
console.log(`AXE pages scanned: ${axeReport.pages.length}; serious/critical: ${axeReport.pages.reduce((a, p) => a + p.seriousCount, 0)}; total violations: ${axeReport.pages.reduce((a, p) => a + p.violations.length, 0)}`);

await browser.close();
server.child.kill();
process.exit(failed ? 1 : 0);
