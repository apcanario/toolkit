// Which part of the thread makes a change of look slow: the same change on one page, with one thing of the tile different. The variants take turns, so a slow moment of the machine meets all of them.
// node docs/plans/tk-45/cause.mjs [CPU rate] [rounds] [part in view] ["variant,variant"]; first: python3 ui/gallery/board_build.py --one-file
import { chromium } from '@playwright/test';

const [rate = '6', rounds = '3', seen = 'thread', only = ''] = process.argv.slice(2), file = new URL('../../../ui/gallery/out/switchboard.html', import.meta.url).href;
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`${file}?theme=esc&mode=dark`);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
await page.waitForTimeout(1500);
await page.locator(`.played [data-cell="${seen}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(3000);
await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +rate });
const out = await page.locator(`.played [data-cell="${seen}"]`).evaluate(async (cell, { rounds, only }) => {
  const years = cell.querySelector('[data-el="years"]'), rows = [...years?.children ?? []], box = years?.getBoundingClientRect(), near = li => { const r = li.getBoundingClientRect(); return r.top < box.bottom && r.bottom > box.top; }, on = new Set(rows.filter(near)), cv = f => () => rows.forEach(li => { li.style.contentVisibility = f(li); });
  const moons = [...cell.querySelectorAll('[data-moon]')], VARIANTS = {
    'as it is': () => {},
    'rows in view: visible': cv(li => on.has(li) ? 'visible' : ''),
    'and the others: hidden': cv(li => on.has(li) ? 'visible' : 'hidden'),
    'only the others: hidden': cv(li => on.has(li) ? '' : 'hidden'),
    'the points stand': () => moons.forEach(m => { m.style.animation = 'none'; }),
    'no points': () => moons.forEach(m => { m.style.display = 'none'; }),
    'no years': () => { if (years) years.style.display = 'none'; },
  }, clean = () => { cv(() => '')(); moons.forEach(m => { m.style.animation = m.style.display = ''; }); if (years) years.style.display = ''; };
  const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })), names = [...document.querySelectorAll('#themes [value]')].map(e => e.value), times = {}, entries = Object.entries(VARIANTS).filter(([name]) => name === 'as it is' || years && (!only || only.split(',').includes(name)));
  for (let round = 0; round <= rounds; round++) for (const [name, set] of entries) {
    clean(); set(); await frame(); await frame();
    for (const look of [...names.slice(1), names[0]]) {
      const from = performance.now();
      document.querySelector(`#themes [value="${look}"]`).click();
      await frame();
      if (round) ((times[name] ??= {})[look] ??= []).push(performance.now() - from);
      await new Promise(done => setTimeout(done, 60));
    }
  }
  return { times, elements: cell.querySelectorAll('*').length, rows: rows.length, inView: on.size, points: moons.length };
}, { rounds: +rounds, only });
await browser.close();
const middle = all => [...all].sort((a, b) => a - b)[all.length >> 1], { times, ...tile } = out, base = Math.round(middle(Object.values(times['as it is']).map(middle)));
console.log(`${seen}, CPU ${rate}x, the middle of ${rounds} rounds, ms`, tile);
console.table(Object.fromEntries(Object.entries(times).map(([name, looks]) => { const each = Object.values(looks).map(middle); return [name, { 'middle look': Math.round(middle(each)), 'worst look': Math.round(Math.max(...each)), 'less': base - Math.round(middle(each)) }]; })));
