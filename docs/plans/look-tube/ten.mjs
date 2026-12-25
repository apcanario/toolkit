// The ten parts beside the switchboard in the look tube, night at the left and day at the right, each 390 px wide: node docs/plans/look-tube/ten.mjs <file.jpg>
// First: python3 docs/plans/lib-em/build.py
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page0 = new URL('../lib-em/ten.html', import.meta.url).href;
const shots = await Promise.all(['dark', 'light'].map(async mode => {
  const page = await browser.newPage({ viewport: { width: 390, height: 3300 }, deviceScaleFactor: 2 });
  await page.goto(`${page0}#look=tube&mode=${mode}&at=2.8`);
  await page.addStyleTag({ content: 'header { display: none } body { min-height: 0 !important }' });
  // three states of the bands that nobody sees at rest: a hand has hit one, the app has played one, and a finger is on one
  await page.evaluate(() => { const of = document.querySelector('[data-of="bands"]').shadowRoot.querySelectorAll('[data-el="field"]'); of[3].dataset.hit = 'hand'; of[5].dataset.hit = 'app'; of[7].dataset.down = ''; });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  const height = await page.evaluate(() => Math.ceil(Math.max(...[...document.querySelectorAll('figure')].map(f => f.getBoundingClientRect().bottom))) + 14);
  const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 390, height } });
  await page.close();
  return `data:image/png;base64,${shot.toString('base64')}`;
}));
const page = await browser.newPage({ viewport: { width: 780, height: 200 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><style>body { margin: 0; display: flex; align-items: flex-start; } img { width: 390px; display: block; }</style>${shots.map(s => `<img src="${s}">`).join('')}`);
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 84, fullPage: true });
await browser.close();
