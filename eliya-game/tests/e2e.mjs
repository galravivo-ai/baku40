// End-to-end smoke test: plays every world from start to reward like a child
// (and a parent) would, taking screenshots and failing on any page error.
// Usage: npm run build && node tests/e2e.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Uses a globally installed Playwright (npm i -g playwright) or a local one.
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(here, 'shots');
mkdirSync(shots, { recursive: true });
const PORT = 4179;
const server = spawn(path.join(here, '..', 'node_modules', '.bin', 'vite'), ['preview', '--port', String(PORT), '--strictPort'], { cwd: path.join(here, '..'), stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 2500));

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const url = `http://localhost:${PORT}/?fast`;
const shot = (n) => page.screenshot({ path: path.join(shots, n + '.png') });
const sleep = (ms) => page.waitForTimeout(ms);

async function startFresh() {
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.goto(url);
  await sleep(1200);
}

/** Behaves like a child + parent: taps whatever glows, sometimes marks a response, presses continue. */
async function autoplay(label, maxMs = 240000) {
  const t0 = Date.now();
  let n = 0;
  const seen = new Set();
  while (Date.now() - t0 < maxMs) {
    await sleep(250);
    const state = await page.evaluate(() => {
      const cap = document.querySelector('#caption');
      return {
        home: !!document.querySelector('.landmark'),
        caption: cap && !cap.hidden ? cap.textContent : '',
        invites: document.querySelectorAll('#layer .invite').length,
        cont: !!document.querySelector('.continue-btn'),
        strip: !document.querySelector('#strip')?.hidden,
        drag: document.querySelectorAll('#layer .draggable').length,
        mud: document.querySelectorAll('.mud:not(.clean)').length,
      };
    });
    if (state.home && n > 3) return true;
    if (state.caption && !seen.has(state.caption)) { seen.add(state.caption); if (seen.size % 6 === 1) await shot(`${label}-${String(seen.size).padStart(3, '0')}`); }
    if (state.strip && Math.random() < 0.5) {
      const marks = await page.$$('#strip .marks button');
      if (marks.length) await marks[Math.floor(Math.random() * marks.length)].click();
    }
    if (state.mud && Math.random() < 0.7) { const m = await page.$('.mud:not(.clean)'); await m?.click({ force: true }); n++; continue; }
    if (state.drag && Math.random() < 0.5) { const d = await page.$$('#layer .draggable'); await d[Math.floor(Math.random() * d.length)]?.click({ force: true }); n++; continue; }
    if (state.invites && Math.random() < 0.8) {
      const els = await page.$$('#layer .invite');
      const el = els[Math.floor(Math.random() * els.length)];
      const box = await el?.boundingBox();
      if (box) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); n++; continue; }
    }
    if (state.cont) { await page.click('.continue-btn', { force: true }).catch(() => {}); n++; }
  }
  return false;
}

async function enterWorld(id) {
  const lm = page.locator(`.landmark[data-world=${id}]`);
  await lm.waitFor();
  await lm.click({ force: true });
}

const results = {};
try {
  await startFresh();
  await shot('00-title');
  await page.click('.big-round');
  await sleep(1500);
  await page.locator('.landmark').first().waitFor();
  await sleep(800);
  await shot('01-home');

  for (const w of ['jungle', 'farm', 'cars']) {
    await enterWorld(w);
    await sleep(1500);
    await shot(`10-${w}-start`);
    results[w] = await autoplay(w);
    await shot(`19-${w}-end`);
    await sleep(1000);
  }

  // Sticker album
  await page.click('.hb-book');
  await sleep(1500);
  await shot('30-stickers');
  await page.click('.hb-home');
  await sleep(1500);

  // "Coming soon" world
  await enterWorld('kitchen');
  await sleep(1500);
  await shot('31-soon');

  // Parent area (press and hold)
  const pb = await page.$('.hb-parent');
  const b = await pb.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await sleep(2100);
  await page.mouse.up();
  await sleep(500);
  for (const tab of ['summary', 'words', 'adventure', 'journal', 'sound', 'look', 'guide', 'data']) {
    await page.click(`#parent nav button[data-tab=${tab}]`);
    await sleep(300);
    await page.screenshot({ path: path.join(shots, `40-parent-${tab}.png`), fullPage: true });
  }
  // Add a note and a word, change level.
  await page.click('#parent nav button[data-tab=journal]');
  await page.fill('#note', 'בדיקה: ביקש עוד לבד');
  await page.click('[data-act=add-note]');
  await page.click('#parent nav button[data-tab=words]');
  await page.click('[data-act=add-word]');
  await page.click('#parent nav button[data-tab=adventure]');
  await page.click('label.radio:nth-child(2)');
  const saved = await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('eliya-magic-land.v1'));
    return { level: d.settings.level, notes: d.notes.length, words: d.words.length, logs: d.logs.length, sessions: d.sessions.length, stickers: d.stickers.length };
  });
  console.log('saved data:', saved);
  await page.click('[data-act=close]');
  await sleep(800);
  await shot('50-after-parent');

  // Tablet / phone landscape sizes
  for (const [wd, ht] of [[1024, 768], [844, 390]]) {
    await page.setViewportSize({ width: wd, height: ht });
    await sleep(400);
    await shot(`60-viewport-${wd}x${ht}`);
  }
  console.log('world results:', results);
} catch (e) {
  errors.push('test: ' + e.message);
  await shot('99-failure');
} finally {
  await browser.close();
  server.kill();
}
console.log('world results:', results);
if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
const failed = Object.entries(results).filter(([, ok]) => !ok);
if (failed.length) { console.error('Did not finish:', failed); process.exit(1); }
console.log('OK');
process.exit(0);
