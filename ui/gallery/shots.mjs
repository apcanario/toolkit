// Writes gallery/shots/: one picture of the top of each system page (390 px wide, scale 2) and one overview of compare.html.
//   VERIFY_CHROMIUM=<path> node ui/gallery/shots.mjs
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { serve } from '../../verify/dist/index.js';

const root = fileURLToPath(new URL('../', import.meta.url)), s = await serve(root);
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const shots = [['rdr', 'dark'], ['ram', 'light'], ['esc', 'dark'], ['plain', 'light'], ['compare', 'light']];
await Promise.all(shots.map(async ([name, colorScheme]) => {
  const wide = name === 'compare';
  const page = await browser.newPage({ viewport: { width: wide ? 1400 : 390, height: 844 }, deviceScaleFactor: wide ? 1 : 2, colorScheme, reducedMotion: 'reduce' });
  await page.goto(`${s.origin}/gallery/${name}.html`);
  await page.evaluate(() => document.fonts.ready);
  // a fixed ground covers one screen: make the screen as tall as the page
  await page.setViewportSize({ width: wide ? 1400 : 390, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  await page.screenshot({ path: `${root}gallery/shots/${name}.jpg`, type: 'jpeg', quality: wide ? 65 : 34 });
}));
await browser.close(); s.close();
