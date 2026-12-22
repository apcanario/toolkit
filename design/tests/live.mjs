// Presses every switch of live.html on a phone and reads what changed: node design/tests/live.mjs <live.html>
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { PHONE } from '../screens.mjs';

const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const page = await browser.newPage({ ...PHONE, colorScheme: 'light' }), errors = [], seen = [];
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => /^(?:file|data):/.test(r.url()) || errors.push(`asks for ${r.url()}`));
await page.goto(pathToFileURL(process.argv[2]).href);
await page.locator('#grid [type="range"]').fill('42');
const read = () => page.evaluate(() => {
  const root = document.getElementById('grid').shadowRoot, tile = root.querySelector('[data-cell="card"] > *'), button = root.querySelector('[data-part="button"]');
  return { idea: document.getElementById('idea').textContent, mode: document.documentElement.dataset.mode, wide: document.documentElement.scrollWidth, font: getComputedStyle(button).fontFamily.split(',')[0],
    slider: root.querySelector('[type="range"]').value, dressed: root.querySelectorAll('[data-cell] [data-el]').length, tile: tile.className };
});
for (const letter of ['A', 'B', 'C']) {
  await page.locator(`.switch[value="${letter}"]`).click();
  seen.push(await read());
}
await page.locator('#mode').click();
seen.push(await read());
await page.waitForTimeout(400);
const under = await page.locator('#under').textContent();
await browser.close();
console.log(JSON.stringify({ errors, seen, under }));
