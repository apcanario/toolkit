// Presses every button of live.html on a phone and reads what changed: node design/tests/live.mjs <live.html>
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { PHONE } from '../screens.mjs';

const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const page = await browser.newPage({ ...PHONE, colorScheme: 'light' }), errors = [], seen = [];
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => /^(?:file|data):/.test(r.url()) || errors.push(`asks for ${r.url()}`));
await page.goto(pathToFileURL(process.argv[2]).href);
for (const letter of ['A', 'B', 'C']) {
  await page.getByRole('button', { name: letter, exact: true }).click();
  for (const b of await page.locator('#screens button').all()) {
    await b.click();
    seen.push(await page.evaluate(() => { const c = getComputedStyle(document.body); return {
      ground: c.backgroundColor, font: c.fontFamily.split(',')[0], heading: document.querySelector('h1').textContent, wide: document.documentElement.scrollWidth, roles: document.querySelectorAll('#stage [role]').length }; }));
  }
}
await page.getByRole('button', { name: 'Dark' }).click();
seen.push({ dark: await page.evaluate(() => getComputedStyle(document.body).backgroundColor) });
await browser.close();
console.log(JSON.stringify({ errors, seen }));
