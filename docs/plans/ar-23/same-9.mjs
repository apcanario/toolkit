#!/usr/bin/env node
// AR-23.9: doors, compare and file-preview before and after, pixel by pixel and with no tolerance, at rest and at a quarter, the half and three quarters of each movement; and what moves, how long and with which curve.
//   git worktree add --detach /tmp/before a0520151; node docs/plans/ar-23/same-9.mjs /tmp/before .     exit 1 when one picture or one movement differs     VERIFY_CHROMIUM: another Chromium
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const sides = process.argv.slice(2, 4).map(at => resolve(at)), LOOKS = ['rcl', 'esc', 'portfolio', 'grv'];
const DOOR = n => `root.querySelectorAll('[data-part="doors"]')[${n}].querySelector('[aria-expanded="false"]').click()`;
// page, what is done there
const ACTS = [['doors-compare', 'at rest', ''], ['doors-compare', 'two doors', DOOR(0)], ['doors-compare', 'five doors', DOOR(2)], ['doors-compare', 'nearer', `root.querySelector('[data-part="compare"] [data-el="more"]').click()`],
  ['file-upload', 'at rest', ''], ['file-upload', 'another picture', `{ const all = [...root.querySelectorAll('[data-part="file-preview"]')], from = all.find(e => e.dataset.is === 'picture').querySelector('img').src, img = all.find(e => e.dataset.is === 'none' && e.querySelector('img')).querySelector('img'); await new Promise(ok => { img.addEventListener('load', ok, { once: true }); img.src = from; }); }`]];
const browser = await chromium.launch({ args: ['--disable-partial-raster'], ...process.env.VERIFY_CHROMIUM && { executablePath: process.env.VERIFY_CHROMIUM } });
let pictures = 0, moved = 0, wrong = 0;
for (const look of LOOKS) for (const mode of ['light', 'dark']) for (const [size, dir, width] of [['finger', 'ltr', 1200], ['dense', 'rtl', 1200], ['finger', 'ltr', 390]]) for (const [file, name, act] of ACTS) {
  const got = [];
  for (const side of sides) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } }), shots = [];
    await page.goto(`${pathToFileURL(join(side, `docs/plans/ar-23/${file}.html`))}?look=${look}&mode=${mode}&size=${size}&dir=${dir}`); await page.waitForLoadState('networkidle'); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.evaluate(() => { window.root = document.getElementById('host').shadowRoot; return document.fonts.ready; }); await page.waitForTimeout(120);
    const moves = await page.evaluate(async act => {
      await new Function(`return (async () => { ${act} })()`)();
      window.all = window.root.getAnimations().filter(a => a instanceof CSSTransition && a.effect.target.closest('[data-part]')?.matches('[data-part="doors"], [data-part="compare"], [data-part="file-preview"]'));
      for (const a of window.all) a.pause();
      return window.all.map(a => { const t = a.effect.getTiming(), e = a.effect.target; return `${e.dataset.el ?? e.localName} ${a.transitionProperty} ${t.duration} ${t.delay} ${t.easing}`; }).sort();
    }, act);
    for (const part of moves.length ? [.25, .5, .75, 1] : [1]) { await page.evaluate(part => { for (const a of window.all) if (part === 1) a.finish(); else a.currentTime = a.effect.getTiming().duration * part; for (const a of window.root.getAnimations()) if (!window.all.includes(a)) try { a.finish(); } catch { a.cancel(); } }, part); await page.waitForTimeout(60); shots.push(await page.screenshot({ fullPage: true })); }
    got.push({ moves, shots }); await page.close();
  }
  const [a, b] = got, say = `${look} ${mode} ${size} ${dir} ${width} px, ${name}`; pictures += a.shots.length; moved += a.moves.length;
  if (a.moves.join('\n') !== b.moves.join('\n')) { wrong++; console.log(`${say}: it moves in another way`, a.moves, b.moves); }
  a.shots.forEach((shot, i) => { if (!b.shots[i] || !shot.equals(b.shots[i])) { wrong++; console.log(`${say}: picture ${i} is another one`); } });
}
await browser.close();
console.log(`${pictures} pictures and ${moved} movements on each side, ${wrong} differ`); process.exit(wrong || !moved ? 1 : 0);
