#!/usr/bin/env node
// The pictures of AR-18.8 from waiting.html, in rcl by day and by night: node docs/plans/ar-18/pictures-8.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each piece is whole, with the same margin at each side. The script stops when something is cut, or when a piece does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), EDGE = 16;
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** The page shows one state: what an app would write. The line of the state must be there, or, for a good end of a wait, the thing itself. */
async function piece([section, id, is, value], wide, size, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`file://${HERE}waiting.html?size=${size}&mode=${mode}&slow=${is === 'done' ? .001 : 1e5}`); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(([own, edge]) => { const root = document.getElementById('host').shadowRoot, style = document.createElement('style'); style.textContent = `.page { padding: ${edge}px; } .page > :not(${own}) { display: none; } .d-beat, .d-fill { animation-play-state: paused !important; animation-delay: -1s !important; }`; root.append(style); }, [`#${section}`, EDGE]);
  if (is !== 'rest') await page.locator(`[data-go="${id}"]`).click();
  if (is === 'done') await page.waitForFunction(id => document.getElementById('host').shadowRoot.getElementById(id).dataset.is === 'done', id);
  if (value) await page.evaluate(([id, value]) => { const root = document.getElementById('host').shadowRoot; root.getElementById(`${id}-bar`).value = value; root.querySelector(`#${id} [data-el="value"]`).textContent = `${value} of 12`; }, [id, value]);
  if (is === 'failed') await page.evaluate(id => { document.getElementById('host').shadowRoot.getElementById(id).dataset.is = 'failed'; }, id);
  if (is === 'work' && ['address', 'invoices'].includes(id)) await page.waitForTimeout(1100);
  if (is !== 'rest') await page.locator(`#${id} [data-el="${{ work: 'start' }[is] ?? is}"]:visible`).waitFor();
  await page.locator('#host h1').first().waitFor({ state: 'hidden' }); await page.mouse.move(0, 0); await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement?.blur()); await page.waitForTimeout(700);
  const { clip, cut } = await page.evaluate(([own, edge]) => {
    const root = document.getElementById('host').shadowRoot, b = root.querySelector(own).getBoundingClientRect(), clip = { x: b.x - edge, y: b.y - edge, width: b.width + 2 * edge, height: b.height + 2 * edge };
    const out = [...root.querySelectorAll(`${own} :is(p, label, button, progress, span, li)`)].filter(e => e.checkVisibility() && e.dataset.el !== 'done' || e.checkVisibility() && e.closest('[data-part="progress"]')).filter(e => { const r = e.getBoundingClientRect(); return r.left < b.left - .5 || r.right > b.right + .5 || r.bottom > b.bottom + .5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { clip, cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`) };
  }, [`#${section}`, EDGE]);
  must(!cut.length && clip.x >= 0 && clip.y >= 0 && clip.x + clip.width <= wide && clip.y + clip.height <= 900, `${id} ${is}, ${size}, ${mode}: not whole: ${cut.join(', ') || JSON.stringify(clip)}`);
  const png = await page.screenshot({ clip }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
const both = async (what, wide, size) => (await Promise.all(['light', 'dark'].map(mode => piece(what, wide, size, mode)))).join('');
async function sheet(name, wide, rows, wideOf, size, most) {
  const phone = name.startsWith('phone'), parts = []; for (const [words, ...what] of rows) parts.push(`<section><p>${words}</p><div>${await both(what, wideOf, size)}</div></section>`);
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; ${phone ? '' : 'display: grid; grid-template-columns: 1fr 1fr; gap: 20px;'} } p { margin: 18px 0 10px; } section:first-child p { margin-top: 0; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${parts.join('')}`);
  const high = await page.evaluate(() => document.documentElement.scrollHeight);
  must(!most || high <= most, `${name} is ${high} px high, not ${most} or less`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 }); await page.close();
  console.log(`${name}.jpg: ${wide} by ${high}`);
}
const ALL = [['A job: 5 of 12', 'known', 'files', 'work', 5], ['Done', 'known', 'files', 'done'], ['Stopped', 'known', 'files', 'failed', 5], ['No known end', 'unknown', 'report', 'work'], ['No known end, stopped', 'unknown', 'report', 'failed'],
  ['A wait in a line', 'row', 'address', 'work'], ['No answer', 'row', 'address', 'failed'], ['A wait in the place of a list', 'area', 'invoices', 'work'], ['The list is there', 'area', 'invoices', 'done'], ['The list did not come', 'area', 'invoices', 'failed']];
const some = names => ALL.filter(([words]) => names.includes(words));
await Promise.all([sheet('phone-8', 800, some(['A job: 5 of 12', 'Stopped', 'No known end', 'A wait in a line', 'A wait in the place of a list', 'The list is there']), 390, 'finger', 2400), sheet('waiting-390', 1640, ALL, 390, 'finger'), sheet('waiting-dense', 1640, ALL, 452, 'dense')]);
// before and after: the same page with and without the rules of this slice
const shots = await Promise.all(['light', 'dark'].flatMap(mode => [false, true].map(async now => {
  const page = await browser.newPage({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 2 }); await page.goto(`file://${HERE}waiting.html?size=finger&mode=${mode}&slow=1e5`); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(now => {
    const root = document.getElementById('host').shadowRoot, style = document.createElement('style'); style.textContent = '.page { padding: 16px !important; } header, #bad, #heard { display: none !important; } .d-beat, .d-fill { animation-play-state: paused !important; animation-delay: -1s !important; }'; root.append(style);
    if (!now) for (const sheet of root.styleSheets) for (let i = sheet.cssRules.length - 1; i >= 0; i--) if (/\.d-(?:ways?|fill|far|what|tell|bad|wait|beat)\b/.test(sheet.cssRules[i].selectorText ?? '')) sheet.deleteRule(i);
    for (const button of root.querySelectorAll('[data-go]')) button.click();
    root.getElementById('files-bar').value = 5; root.querySelector('#files [data-el="value"]').textContent = '5 of 12';
  }, now);
  await page.waitForTimeout(1800); const png = await page.screenshot(); await page.close(); return `<img src="data:image/png;base64,${png.toString('base64')}">`;
})));
const both2 = await browser.newPage({ viewport: { width: 1640, height: 100 } });
await both2.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 25px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; } img { width: 100%; }</style>${['Before', 'After', 'Before', 'After'].map(w => `<b>${w}</b>`).join('')}${shots.join('')}`);
await both2.screenshot({ fullPage: true, path: `${to}/before-after-8.jpg`, type: 'jpeg', quality: 84 });
await browser.close();
