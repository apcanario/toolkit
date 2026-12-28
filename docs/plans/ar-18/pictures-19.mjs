#!/usr/bin/env node
// The pictures of AR-18.19 from edit-files.html, in rcl by day and by night: node docs/plans/ar-18/pictures-19.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when Escape does not give the old value back, when a file does not end as it should, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); }, file = (name, size, mimeType = 'application/pdf') => ({ name, mimeType, buffer: Buffer.alloc(size) });
const MAY = file('may.pdf', 412_000), JULY = file('july.png', 1_200_000, 'image/png'), SLOW = file('slow-june.pdf', 2_400_000), NOTES = file('notes.txt', 14_000, 'text/plain');
/** ask: the address; edit: the company is open with new words; back: and Escape is pressed; failed: the net is gone and Enter is pressed; saved: the net is good; wrong: the amount is emptied; files: by key, one is there, one on its way, one failed and one was refused; over: a file is held over the place. */
async function piece({ ask = '', wide, high, edit, back, failed, saved, wrong, files, over }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, press = async (...all) => { for (const key of all) await page.keyboard.press(key); }, seen = words => page.getByText(words, { exact: true }).first().isVisible();
  page.on('filechooser', () => {}); // from the start: a listener that comes with the press is too late now and then
  await page.goto(`file://${HERE}edit-files.html?quick=1&mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  const net = value => page.locator(`#net [value="${value}"]`).evaluate(e => e.click()), pick = async (...all) => { const window = page.waitForEvent('filechooser', { timeout: 8000 }); await press('Enter'); await (await window).setFiles(all); await page.waitForTimeout(80); };
  if (files) { // the net is gone for one of them
    await page.locator('#files').focus(); await net('gone'); await pick(JULY); await net('good'); await pick(MAY, SLOW, NOTES); await page.waitForTimeout(250);
    must(await page.locator('[data-el="row"]:not([hidden])').evaluateAll(all => all.map(e => `${e.querySelector('[data-el="label"]').textContent}:${e.querySelector('[data-part="progress"]').dataset.is}${e.hasAttribute('data-refused') ? ':refused' : ''}`).join(' ')) === 'july.png:failed may.pdf:done slow-june.pdf:work notes.txt:failed:refused', `${name}: the files do not stand as they should`);
  }
  if (edit) {
    await page.getByRole('button', { name: /^Company/ }).focus(); await press('Enter'); await page.keyboard.type('North Mill and Sons');
    if (back) { await press('Escape'); must(await seen('North Mill') && !await page.locator('#company').isVisible() && await page.locator('#company').inputValue() === 'North Mill', `${name}: Escape did not give the old value back`); }
    if (failed || saved) { await net(failed ? 'gone' : 'good'); await press('Enter'); await page.waitForTimeout(100); must(await seen(failed ? 'Not saved. Your words are still here' : 'Saved') && await page.locator('#company').inputValue() === 'North Mill and Sons', `${name}: the end of the write is not told`); }
  }
  if (wrong) { await page.getByRole('button', { name: /^Amount/ }).focus(); await press('Enter', 'Delete', 'Enter'); must(await seen('Write a number from 1 to 99999'), `${name}: no error`); }
  if (over) await page.locator('#files').evaluate(e => { const data = new DataTransfer(); data.items.add(new File(['x'], 'may.pdf')); e.dispatchEvent(new DragEvent('dragenter', { bubbles: true, composed: true, dataTransfer: data })); });
  await page.mouse.move(0, 0); await page.waitForTimeout(700);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-put *, .d-load *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && (b.left < 0 || b.right > innerWidth || !e.matches('input, textarea') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.outerHTML.slice(0, 80)));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: wide, height: high }, fullPage: true }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-19', 800, [['Before: fields that are always open, and the file input of the browser', at(390, 700, 'old=1')], ['After: values that one reads, with a pen at each', at(390, 750, '')], ['The company is open, with new words', at(390, 370, '', { edit: true })], ['Escape: the old value is back, and the focus is on it', at(390, 370, '', { edit: true, back: true })], ['The net is gone: it stays open, and the words are still there', at(390, 370, '', { edit: true, failed: true })], ['Files picked by key: one failed and can be tried again, one is here, one is on its way, one is no picture', at(390, 1100, '', { files: true, edit: true, saved: true })]], 1),
  sheet('desktop-19', 1500, [['Before, at 1440 px', at(1440, 460, 'old=1'), true], ['After, at 1440 px, dense: one value is open, and files in each state', at(1440, 460, 'size=dense', { files: true, edit: true }), true], ['At 1024 px: a file is held over the place, and an amount is wrong', at(1024, 520, '', { over: true, wrong: true })], ['At 1024 px, from right to left, with the colour taken out', at(1024, 640, 'dir=rtl&grey=1', { files: true, edit: true, failed: true })]], 1),
]);
await browser.close();
