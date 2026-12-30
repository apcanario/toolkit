// The pictures of AR-32, and the numbers of the text in the 14 themes. An app is made with take.py for each theme (it reads the committed files), with no CSS of its own for the three components.
//   node docs/plans/ar-32/pictures.mjs      writes rcl.jpg, esc.jpg, portfolio.jpg, grv.jpg and values.jpg beside itself, and prints the lowest contrast of each theme
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url)), UI = join(HERE, '../../../ui');
const FULL = ['rcl', 'esc', 'portfolio', 'grv'], VALUES = ['ram', 'wado', 'rdr', 'academy', 'rlx', 'minimal', 'fantasy', 'scifi', 'eightbit', 'tube'];
const PAGE = `<div data-part="stack" data-el="stack" data-gap="large">
<article data-part="prose" data-el="prose">
<h1>Bread for the week</h1>
<p>Write to us <a href="#form">with the form</a> until <code>18:00</code>. What comes later is baked a day later.</p>
<h2>What we need</h2>
<ul><li>Your name and a number where we can reach you</li><li>The day</li></ul>
<h3>If you are late</h3>
<blockquote><p>Bread that is ordered is baked.</p></blockquote>
<p><small>Prices are on the list in the shop.</small></p>
</article>
<hr data-el="line">
<div data-part="grid" data-el="grid" data-min="small">
<div data-part="stack" data-el="stack" data-gap="small"><strong>Rye</strong><span>12 loaves</span></div>
<div data-part="stack" data-el="stack" data-gap="small"><strong>Wheat</strong><span>30 loaves</span></div>
<div data-part="stack" data-el="stack" data-gap="small"><strong>Oats</strong><span>8 loaves</span></div>
<div data-part="stack" data-el="stack" data-gap="small"><strong>Rolls</strong><span>140</span></div>
<div data-wide>All of it goes out at 6 in the morning.</div>
</div>
<div data-part="stack" data-el="stack" data-way="row">
<button type="button" data-part="button" data-el="button" data-kind="main">Order</button>
<button type="button" data-part="button" data-el="button">Change a day</button>
<hr data-el="line">
<button type="button" data-part="button" data-el="button" data-kind="quiet">Cancel</button>
</div>
</div>`;

// The repairs after the blind review: what has no width of its own in a stack, a plain hr in a row, the small headings, and paragraphs that are not direct children.
const lib = name => readFileSync(join(UI, 'lib', 'parts', `${name}.html`), 'utf8');
const REPAIRS = cell => `<div data-part="stack" data-el="stack" data-gap="large">
<div data-part="stack" data-el="stack" data-way="row">${lib('breadcrumbs')}<button type="button" data-part="button" data-el="button">Print</button></div>
<div data-part="stack" data-el="stack" data-align="start">${lib('toolbar')}${lib('work-table')}</div>
<div data-part="stack" data-el="stack" data-way="row">${cell('card')}${cell('slider')}</div>
<div data-part="stack" data-el="stack" data-way="row"><span>Today</span><hr><span>Tomorrow</span></div>
<article data-part="prose" data-el="prose"><h4>A fourth heading</h4><p>Bread that is ordered is baked.</p><h5>A fifth heading</h5>
<ul><li><p>Rye on Monday.</p><p>Order it until Friday.</p></li></ul></article>
</div>`;

const app = (theme, repairs) => {
  const dir = mkdtempSync(join(tmpdir(), `ar32-${theme}-`));
  execFileSync('python3', [join(UI, 'take.py'), 'stack', 'grid', 'prose', 'button', ...(repairs ? ['breadcrumbs', 'toolbar', 'work-table', 'card', 'slider'] : []), '--look', theme, '--into', join(dir, 'lib')], { stdio: 'pipe' });
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>bread</title><link rel="stylesheet" href="lib/look/look.css"><style>body { margin: 0; padding: 20px; background: var(--a-page); color: var(--a-ink); font-family: var(--a-font) }</style>${repairs ? REPAIRS(name => readFileSync(join(dir, 'lib', 'look', 'markup', `${name}.html`), 'utf8')) : PAGE}`);
  return `file://${join(dir, 'index.html')}`;
};
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const shot = async (url, width, mode, scale = 1) => {
  const page = await browser.newPage({ viewport: { width, height: 700 }, deviceScaleFactor: scale });
  await page.goto(url);
  await page.evaluate(mode => { document.documentElement.dataset.mode = mode; }, mode);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700); // a button goes to the other mode in its own time
  // each kind of text against the ground of the page (or its own, when it has one): the lowest contrast, and the sizes of the headings
  const told = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = c => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
    const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] / 255 + under[i] * (1 - top[3] / 255));
    const light = c => c.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    const probe = Object.assign(document.createElement('i'), { style: 'color: var(--a-ground)' }); document.body.append(probe);
    const ground = rgba(getComputedStyle(probe).color); probe.remove();
    const low = {};
    for (const [name, pick] of Object.entries({ text: 'p', heading: 'h1, h2, h3', quote: 'blockquote p', small: 'small', link: 'a', code: 'code' })) {
      const e = document.querySelector(`[data-part="prose"] :is(${pick})`), own = rgba(getComputedStyle(e).backgroundColor);
      const under = over(own, ground), a = light(over(rgba(getComputedStyle(e).color), under)), b = light(under);
      low[name] = Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 10) / 10;
    }
    return { low, sizes: ['h1', 'h2', 'h3', 'p'].map(s => parseFloat(getComputedStyle(document.querySelector(`[data-part="prose"] ${s}`)).fontSize)), sideways: document.documentElement.scrollWidth > innerWidth };
  });
  const image = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 80 });
  await page.close();
  return { image, told };
};
const sheet = async (file, width, shots, columns) => {
  const page = await browser.newPage({ viewport: { width, height: 400 } });
  await page.setContent(`<body style="margin:0;padding:12px;background:#777;display:grid;grid-template-columns:repeat(${columns}, auto);gap:12px;justify-content:start;align-items:start;font:700 14px sans-serif">${shots.map(([name, image, w]) => `<figure style="margin:0"><figcaption style="background:#fff;color:#000;padding:2px 6px">${name}</figcaption><img style="display:block;width:${w}px" src="data:image/jpeg;base64,${image.toString('base64')}"></figure>`).join('')}`);
  await page.screenshot({ path: join(HERE, file), fullPage: true, type: 'jpeg', quality: 80 });
  await page.close();
};
const lowest = {}, small = [];
for (const theme of [...FULL, ...VALUES]) {
  const url = app(theme), shots = [];
  for (const width of [390, 1440]) for (const mode of ['light', 'dark']) {
    const { image, told } = await shot(url, width, mode);
    shots.push([`${theme} ${width} ${mode === 'light' ? 'day' : 'night'}`, image, width === 390 ? 390 : 720]);
    for (const [name, value] of Object.entries(told.low)) lowest[theme] = !lowest[theme] || value < lowest[theme][0] ? [value, name, mode] : lowest[theme];
    if (told.sideways) console.log(`${theme} ${width}: scrolls sideways`);
    if (width === 390 && mode === 'light') console.log(theme.padEnd(10), 'h1 h2 h3 p', told.sizes.join(' '));
    if (width === 390 && VALUES.includes(theme)) small.push([`${theme} ${mode === 'light' ? 'day' : 'night'}`, image, 300]);
  }
  if (FULL.includes(theme)) await sheet(`${theme}.jpg`, 1500, [shots[0], shots[1], shots[2], shots[3]], 2);
}
await sheet('values.jpg', 1580, small, 5);
for (const theme of FULL) {
  const url = app(theme, true), shots = [];
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 700 } });
    await page.goto(url); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700);
    shots.push([`${theme} ${width}`, await page.screenshot({ fullPage: true, type: 'jpeg', quality: 80 }), width === 390 ? 390 : 1000]);
    await page.close();
  }
  await sheet(`repairs-${theme}.jpg`, 1500, shots, 2);
}
for (const [theme, [value, name, mode]] of Object.entries(lowest)) console.log(theme.padEnd(10), 'lowest contrast', value, name, mode);
await browser.close();
