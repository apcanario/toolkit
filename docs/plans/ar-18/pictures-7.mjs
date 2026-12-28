#!/usr/bin/env node
// The pictures of AR-18.7 from dialog-panel.html, in rcl by day and by night: node docs/plans/ar-18/pictures-7.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when something is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** What was there before this step: the same box as the part `sheet`, which covers the list. */
const OLD = () => {
  const root = document.getElementById('host').shadowRoot, one = root.getElementById('panel'), old = document.createElement('dialog'), body = one.querySelector('[data-el="body"]').innerHTML;
  old.className = 'reader'; old.innerHTML = `<h2 class="h">Mill Bakery</h2><button class="btn">Close</button><div class="read">${body}<button class="btn pri">Change</button></div>`;
  one.close(); root.querySelector('.root').append(old); old.showModal(); root.activeElement?.blur();
};
/** go: what a person presses, one after the other; is: which boxes are open, the lowest first. "over": the page waits. */
async function piece({ go, is, wide, high, old }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 });
  await page.goto(`file://${HERE}dialog-panel.html?size=${size}&mode=${mode}`); await page.evaluate(() => document.fonts.ready);
  for (const id of go) { await page.locator(id).click(); await page.waitForTimeout(220); }
  await page.mouse.move(2, 2); // on no button
  if (old) { await page.evaluate(OLD); await page.waitForTimeout(1300); }
  else {
    const now = await page.evaluate(() => {
      const root = document.getElementById('host').shadowRoot, boxes = [...root.querySelectorAll('dialog[open]')], over = boxes.findLast(d => d.matches(':modal')) ?? root;
      const out = [...over.querySelectorAll('h1, h2, p, button, label, input')].filter(e => e.checkVisibility() && (e.textContent.trim() || e.localName !== 'p')).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + .5 || b.top < 0 || !e.closest('main') && b.bottom > innerHeight && !e.closest('[data-el="body"][tabindex]') || e.scrollWidth > e.clientWidth + 1; });
      return { is: boxes.map(d => `${d.id}${d.matches(':modal') ? ' over' : ''}`).join(', '), cut: out.map(e => `${e.localName} "${(e.textContent.trim() || e.id).slice(0, 24)}"`) };
    });
    must(now.is === is, `${go}, ${wide} px, ${size}: open is "${now.is}", not "${is}"`); must(!now.cut.length, `${go}, ${wide} px, ${size}, ${mode}: not whole: ${now.cut.join(', ')}`);
  }
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, one under the other]. */
async function sheet(name, wide, rows, size, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode, size)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, go, is, more) => ({ wide, high, go, is, ...more }), THREE = ['#row-0', '#to-change', '#to-question'];
await Promise.all([
  sheet('phone-7', 800, [['At 1440 px: the panel, and the list stays in use', at(1440, 720, ['#row-0'], 'panel'), true], ['At 390 px it lies over the page', at(390, 760, ['#row-0'], 'panel over')], ['A question over a dialog', at(390, 760, THREE, 'panel over, change over, question over')]], 'finger', 1),
  sheet('panel-7', 1500, [['At 1440 px', at(1440, 720, ['#row-2'], 'panel'), true], ['At 1024 px', at(1024, 720, ['#row-2'], 'panel')], ['At 390 px', at(390, 760, ['#row-2'], 'panel over')]], 'finger', 2),
  sheet('dialog-7', 1500, [['Two over each other, at 1440 px', at(1440, 720, THREE, 'panel, change over, question over'), true], ['A few fields, at 1024 px', at(1024, 720, ['#to-new'], 'new over')], ['Long words, in a low window', at(1024, 480, ['#to-rules'], 'rules over')]], 'finger', 2),
  sheet('dialog-7-390', 1500, [['A few fields', at(390, 760, ['#to-new'], 'new over')], ['Long words', at(390, 600, ['#to-rules'], 'rules over')]], 'finger', 2),
  sheet('dense-7', 1500, [['Dense, at 1440 px', at(1440, 560, ['#row-0'], 'panel'), true], ['Dense, at 1024 px', at(1024, 560, THREE, 'panel, change over, question over')], ['Dense, at 390 px', at(390, 560, ['#to-new'], 'new over')]], 'dense', 2),
  sheet('before-after-7', 1500, [['Before: the part sheet covers the list', at(1440, 720, ['#row-0'], '', { old: true })], ['After: the list stays in use', at(1440, 720, ['#row-0'], 'panel')]], 'finger', 1),
]);
await browser.close();
