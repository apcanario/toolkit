#!/usr/bin/env node
// The two halves of read-42.py that need Node.   node read-42.mjs pictures <folder>: the drawn component as PNG, and what each must say.   node read-42.mjs jsqr <folder>: reads each *.raw there with jsQR.     VERIFY_CHROMIUM: another Chromium
import { chromium } from '@playwright/test';
import jsQR from 'jsqr';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), [what, folder] = process.argv.slice(2);
const TEXTS = { menu: 'https://example.org/menu', letter: 'a', network: 'WIFI:T:nopass;S:Bakery guests;;', letters: 'Pão de centeio, 3 € – „Brötchen“ 日本語', long: `https://example.org/orders?${Array.from({ length: 22 }, (_, i) => `loaf-${i}=rye`).join('&')}`, longest: `https://example.org/${'0123456789abcdef'.repeat(41).slice(0, 646)}` };
if (what === 'pictures') {
  const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), says = {};
  for (const scale of [1, 2]) for (const look of scale === 1 ? ['rcl', 'esc', 'portfolio', 'grv'] : ['rcl']) for (const mode of ['light', 'dark']) for (const size of scale === 1 ? ['finger', 'dense'] : ['finger']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: scale });
    await page.goto(`file://${HERE}phone-code.html?look=${look}&mode=${mode}&size=${size}`); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.evaluate(() => document.fonts.ready);
    for (const [name, text] of Object.entries(TEXTS)) {
      const box = await page.evaluate(async text => { const el = document.getElementById('host').shadowRoot.getElementById('menu'); el.dataset.text = text; await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); const r = el.querySelector('[data-el="place"]').getBoundingClientRect(); return { x: r.x - 12, y: r.y - 12, width: r.width + 24, height: r.height + 24 }; }, text);
      const file = `${look}-${mode}-${size}-${name}-x${scale}`; says[file] = text; await page.screenshot({ path: `${folder}/${file}.png`, clip: box }); // with a piece of the page round it: the decoder must find the code
    }
    await page.close();
  }
  await browser.close(); writeFileSync(`${folder}/says.json`, JSON.stringify(says));
} else {
  const out = {};
  for (const file of readdirSync(folder).filter(f => f.endsWith('.raw'))) { const [, width, height] = file.match(/\.(\d+)x(\d+)\.raw$/).map(Number); out[file.replace(/\.\d+x\d+\.raw$/, '')] = jsQR(new Uint8ClampedArray(readFileSync(`${folder}/${file}`)), width, height)?.data ?? null; }
  console.log(JSON.stringify(out));
}
