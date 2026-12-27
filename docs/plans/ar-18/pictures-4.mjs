#!/usr/bin/env node
// The pictures of AR-18.4 from many-bar.html, in rcl by day and by night: node docs/plans/ar-18/pictures-4.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each piece is whole. The script stops when something is cut, or when a piece does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), EDGE = 16;
const must = (ok, says) => { if (!ok) throw new Error(says); }, keys = async (page, ...all) => { for (const key of all) await page.keyboard.press(key); }, shown = page => page.locator('#pick [data-el="option"]:visible').count();
const count = (page, id) => page.locator(`#${id}`).evaluate(e => e.closest('[data-part]').querySelector('[data-el="count"]').textContent);
const DO = {
  bar: async () => {},
  pages: async page => { await page.locator('#bar [popovertarget="pages"]').click(); await page.mouse.move(0, 880); },
  find: async page => { await page.locator('#bar [popovertarget="find"]').click(); await page.keyboard.type('mill'); await page.mouse.move(0, 880); },
  skip: async page => { await keys(page, 'Tab'); },
  some: async page => { await page.locator('#customers').pressSequentially('mill b'); await keys(page, 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowDown'); must(await count(page, 'customers') === '2 picked', 'not two'); must(await shown(page) > 7, 'too few answers'); },
  closed: async page => { await page.locator('#customers').pressSequentially('mill b'); await keys(page, 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'Enter', 'Escape'); await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement.blur()); must(await page.locator('#customers').inputValue() === '', 'the words are still there'); },
  slow: async page => { await page.locator('#goods').pressSequentially('paper'); await page.locator('[data-asks] [data-el="wait"]').waitFor(); },
  none: async page => { await page.locator('#customers').pressSequentially('zebra'); await page.locator('#pick [data-el="none"]').first().waitFor(); },
  wrong: async page => { await page.locator('#customers').focus(); await keys(page, 'Tab'); await page.locator('#pick .wrong').first().waitFor(); },
  sent: async page => { await page.locator('#customers').pressSequentially('mill b'); await keys(page, 'ArrowDown', 'Enter', 'ArrowDown', 'Enter'); await page.locator('#goods').pressSequentially('ink'); await page.waitForTimeout(400); await page.locator('[data-asks] [data-el="list"]:not([aria-busy]) [data-el="option"]:visible').first().waitFor(); await keys(page, 'Tab', 'Enter', 'Escape', 'Enter'); const said = await page.locator('#said').textContent(); must(said === 'Sent: customers=c32&customers=c35&goods=ink-black&goods=ink-blue', `it says "${said}"`); await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement?.blur()); },
};
const OF_BAR = ['bar', 'pages', 'find', 'skip'];
async function piece(what, wide, size, mode, high = 900) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), own = OF_BAR.includes(what);
  await page.goto(`file://${HERE}many-bar.html?size=${size}&mode=${mode}&wait=${what === 'slow' ? 1e6 : 10}`); await page.evaluate(() => document.fonts.ready);
  if (!own) await page.evaluate(edge => { const root = document.getElementById('host').shadowRoot, style = document.createElement('style'); style.textContent = `.root > :not(#content), .over { display: none !important; } .page.page { padding: ${edge}px; }`; root.append(style); }, EDGE);
  await DO[what](page); await page.waitForTimeout(400);
  const { clip, cut, row } = await page.evaluate(([own, edge, sent]) => {
    const root = document.getElementById('host').shadowRoot, open = [...root.querySelectorAll(':popover-open')], seen = [...own ? [root.getElementById('bar'), root.querySelector('.over')] : [root.getElementById('pick'), ...sent ? [root.getElementById('said')] : []], ...open].map(e => e.getBoundingClientRect());
    const clip = { x: 0, y: 0, width: innerWidth, height: Math.max(...seen.map(b => b.bottom)) + edge }, bar = root.getElementById('bar');
    const out = [...root.querySelectorAll('h2, p, a, label, button, input:not([hidden]), [popover]')].filter(e => e.checkVisibility() && !e.matches('.d-skip:not(:focus), .d-names')).filter(e => { const b = e.getBoundingClientRect(); return b.left < -.5 || b.right > innerWidth + .5 || b.top < 0 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { clip, cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`), row: [...bar.querySelectorAll('[data-el="fold"][popover]')].map(e => e.id).join() };
  }, [own, EDGE, what === 'sent']);
  if (own) must(row === (wide >= 1024 ? '' : 'pages,find'), `at ${wide} px, ${size}: folded is "${row}"`);
  must(!cut.length && clip.height <= high, `${what}, ${wide}, ${size}, ${mode}: not whole: ${cut.join(', ') || JSON.stringify(clip)}`);
  const png = await page.screenshot({ clip }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, width of the window, one under the other]. */
async function sheet(name, wide, rows, size, columns, most) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, px, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, px, size, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  const high = await page.evaluate(() => document.documentElement.scrollHeight);
  must(!most || high <= most, `${name} is ${high} px high, not ${most} or less`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 }); await page.close();
  console.log(`${name}.jpg: ${wide} by ${high}`);
}
const BAR = [['The bar at 1440 px', 'bar', 1440, true], ['At 1024 px', 'bar', 1024, true], ['At 390 px: it folds, and the button says the page', 'bar', 390]];
const MANY = [['500 customers, some letters typed, two picked', 'some', 390], ['Closed: how many, and which', 'closed', 390], ['A slow app', 'slow', 390], ['None found', 'none', 390], ['Left with nothing picked', 'wrong', 390], ['Sent: each value goes out', 'sent', 390]];
await Promise.all([
  sheet('phone-4', 800, [...BAR.slice(0, 1), ['At 390 px: it folds, and the button says the page', 'pages', 390], ...MANY.filter(([, what]) => ['some', 'none', 'sent'].includes(what))], 'finger', 1, 2400),
  sheet('top-bar', 1500, [...BAR, ['The pages, open', 'pages', 390], ['The search, open', 'find', 390]], 'finger', 1),
  sheet('many-390', 1640, MANY, 'finger', 2),
  sheet('many-bar-dense', 1500, [['Dense, at 1440 px', 'bar', 1440, true], ['At 1024 px, with the link to the content', 'skip', 1024, true], ['Some letters typed, two picked', 'some', 452], ['Sent', 'sent', 452]], 'dense', 2),
]);
await browser.close();
