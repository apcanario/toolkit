#!/usr/bin/env node
// The pictures of AR-18.5 from side-crumbs.html, in rcl by day and by night: node docs/plans/ar-18/pictures-5.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when something is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); }, away = page => page.mouse.move(page.viewportSize().width - 5, page.viewportSize().height - 5);
const DO = {
  rest: async () => {},
  group: async page => { await page.locator('#menu [data-el="head"]').first().click(); await away(page); },
  words: async page => { await page.locator('#menu [data-el="head"]').nth(1).hover(); await page.locator('[role="tooltip"]:popover-open').waitFor(); },
  menu: async page => { await page.locator('#opener').click(); await away(page); },
  steps: async page => { await page.locator('#way [data-el="open"]').click(); await away(page); },
};
/** What a window of this width must show: the menu, and is the middle of the way folded? */
const WANT = { 1440: 'full, all steps', 1024: 'rail, all steps', 390: 'over, folded' };
async function piece(what, wide, size, mode, high) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 });
  await page.goto(`file://${HERE}side-crumbs.html?size=${size}&mode=${mode}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  await DO[what](page); await page.waitForTimeout(400);
  const { is, cut, marks } = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, menu = root.getElementById('menu'), top = root.querySelector(':popover-open');
    const out = [...root.querySelectorAll('h1, p, a, span, button')].filter(e => e.checkVisibility() && e.textContent.trim() && !e.matches('.d-skip')).filter(e => { const b = e.getBoundingClientRect(); return b.left < -.5 || b.right > innerWidth + .5 || b.top < 0 || b.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { is: `${menu.hasAttribute('popover') ? 'over' : menu.hasAttribute('data-rail') ? 'rail' : 'full'}, ${root.getElementById('between').hasAttribute('popover') ? 'folded' : 'all steps'}`, cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`), marks: [...menu.querySelectorAll('[aria-current]')].filter(e => e.checkVisibility()).length, top: !!top };
  });
  must(is === WANT[wide], `at ${wide} px, ${size}: ${is}`); must(marks || wide === 390 && what !== 'menu', `at ${wide} px, ${size}, ${what}: no row has the mark`); must(!cut.length, `${what}, ${wide}, ${size}, ${mode}: not whole: ${cut.join(', ')}`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, width of the window, height, one under the other]. */
async function sheet(name, wide, rows, size, columns, most) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, px, high, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, px, size, mode, high)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  const high = await page.evaluate(() => document.documentElement.scrollHeight);
  must(!most || high <= most, `${name} is ${high} px high, not ${most} or less`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 }); await page.close();
  console.log(`${name}.jpg: ${wide} by ${high}`);
}
await Promise.all([
  sheet('phone-5', 800, [['At 1440 px: the menu in full', 'rest', 1440, 640, true], ['At 1024 px: a rail, with a group open', 'group', 1024, 560, true], ['At 390 px: over the page', 'menu', 390, 620]], 'finger', 1, 2700),
  sheet('side-menu', 1500, [['In full, at 1440 px', 'rest', 1440, 640, true], ['A rail at 1024 px, with a group open', 'group', 1024, 560], ['The words of a row, with the mouse', 'words', 1024, 560], ['On a phone', 'rest', 390, 640], ['On a phone, open', 'menu', 390, 640]], 'finger', 2),
  sheet('crumbs', 1500, [['All steps, at 1024 px', 'rest', 1024, 480], ['Folded at 390 px, and open', 'steps', 390, 480]], 'finger', 2),
  sheet('side-dense', 1500, [['Dense, at 1440 px', 'rest', 1440, 520, true], ['Dense, a rail at 1024 px, with a group open', 'group', 1024, 480], ['Dense, 390 px', 'steps', 390, 420]], 'dense', 2),
]);
await browser.close();
