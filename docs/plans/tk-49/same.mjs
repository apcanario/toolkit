// Is the picture of the chart the same as before? node docs/plans/tk-49/same.mjs <commit before> <page of the board before> <page of the board now>
// 1. The markup that the library writes, with each place in it, letter by letter: each kind, five widths, both directions, and again after other letters and another height.
// 2. The tile of the board, dot by dot: the looks that draw it, light and dark, 390 and 1440 px, reached by a change of look.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [base, before, after] = process.argv.slice(2), lib = new URL('../../../ui/lib/', import.meta.url), read = f => readFileSync(new URL(f, lib), 'utf8');
const old = execFileSync('git', ['show', `${base}:ui/lib/chart.js`], { encoding: 'utf8', cwd: new URL('../../../', import.meta.url).pathname }), CSS = read('chart.css') + read('draw/chart.css'), oldCSS = execFileSync('git', ['show', `${base}:ui/lib/chart.css`], { encoding: 'utf8', cwd: new URL('../../../', import.meta.url).pathname }) + read('draw/chart.css');
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), differ = [];
let marks = 0, dots = 0, shots = 0;
const open = async (js, css) => {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.route('http://chart.test/**', r => { const f = new URL(r.request().url()).pathname.slice(1); return f ? r.fulfill({ contentType: 'text/javascript', body: f === 'chart.js' ? js : read(f) }) : r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><style>${css}</style><style id="more"></style><div id="host"></div>` }); });
  await page.goto('http://chart.test/');
  await page.evaluate(async () => { const { mount, sync } = await import('/core.js'); await import('/chart.js'); window.sync = sync; mount(document); });
  return page;
};
const [one, two] = [await open(old, oldCSS), await open(read('chart.js'), CSS)];
const parts = ['chart', 'chart.orders', 'chart.sold', 'chart.drinks', 'chart.bad-zero'].map(name => [name, read(`parts/${name}.html`).replace(/<!--.*?-->|<script.*?<\/script>|<link[^>]*>|<!doctype[^>]*>|<title>.*?<\/title>|<style>.*?<\/style>/gs, '')]);
parts.push(['chart, a pile', parts[1][1].replace('data-kind="bars"', 'data-kind="bars" data-pile')], ['chart.sold, long names', parts[2][1].replace(/(<th scope="row"[^>]*>)/g, '$1A name that is much longer than its bar and needs two lines ')]);
for (const [name, html] of parts) for (const width of [288, 390, 560, 760, 1300]) for (const dir of ['ltr', 'rtl']) for (const now of ['drawn', 'other letters', 'another height']) {
  const [a, b] = await Promise.all([one, two].map(page => page.evaluate(async ({ html, width, dir, now }) => {
    const host = document.getElementById('host'), more = document.getElementById('more');
    if (now === 'drawn') { more.textContent = '[data-el="tick"], [data-el="day"], [data-el="name"], [data-el="along"] { font: 14px/1.2 monospace !important }'; host.dir = dir; host.style.width = `${width}px`; host.innerHTML = html; }
    if (now === 'other letters') more.textContent = '[data-el="tick"], [data-el="day"], [data-el="name"], [data-el="along"] { font: 34px/1.5 serif !important }';
    if (now === 'another height') host.style.setProperty('--chart-high', '520px'); else if (now === 'drawn') host.style.removeProperty('--chart-high');
    for (let i = 0; i < 3; i++) await new Promise(done => requestAnimationFrame(() => setTimeout(done)));
    return host.innerHTML;
  }, { html, width, dir, now })));
  marks++;
  // the dots too, on the white page, with the hand in focus
  if (now === 'drawn') { const [x, y] = await Promise.all([one, two].map(async page => { await page.locator('[data-el="hand"]').focus(); return page.locator('#host').screenshot(); })); shots++; if (!x.equals(y)) differ.push(`${name} ${width} px ${dir}, dot by dot`); }
  if (a !== b || !a.includes('data-el="frame"')) differ.push(`${name} ${width} px ${dir}, ${now}`);
}
for (const width of [390, 1440]) {
  const pages = await Promise.all([before, after].map(async file => {
    const page = await browser.newPage({ viewport: { width, height: 1100 }, reducedMotion: 'reduce' });
    await page.goto(`file://${file}?theme=esc&mode=dark&seed=1`);
    await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
    await page.waitForTimeout(1500);
    return page;
  })), tile = page => page.locator('#grid [data-cell="chart"]');
  for (const look of ['portfolio', 'rcl', 'grv', 'esc']) for (const mode of ['light', 'dark']) {
    const [a, b] = await Promise.all(pages.map(async page => {
      await page.evaluate(({ look, mode }) => { document.querySelector(`#themes [value="${look}"]`).click(); if ((document.getElementById('mode').getAttribute('aria-pressed') === 'true') !== (mode === 'dark')) document.getElementById('mode').click(); }, { look, mode });
      await tile(page).evaluate(e => e.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(800);
      const { x, y, width, height } = await tile(page).boundingBox();
      return page.screenshot({ clip: { x, y, width, height } });
    }));
    dots++;
    if (!a.equals(b)) differ.push(`the tile, ${look} ${mode} ${width} px`);
  }
}
await browser.close();
console.log(`${marks} pictures as markup, ${shots} of them dot by dot, and ${dots} pairs of tiles, ${differ.length} differ${differ.map(d => `\n  ${d}`).join('')}`);
if (differ.length) process.exitCode = 1;
