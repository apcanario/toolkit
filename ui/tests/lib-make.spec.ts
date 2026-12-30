// The page "Make your kit" (ui/make/) and the zip that it gives, in a browser, from the disk as a person opens them. The model without a browser: ui/make/make.test.mjs; against take.py: ui/test_make.py.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { LOOKS, fromSeed, newSeed, read, start, write } from '../make/kit.js';
import { measure } from '../make/measure.mjs';
import { bare, joined } from '../make/pack.js';
import { fontsHere } from './drawn';

const MAKE = fileURLToPath(new URL('../make/', import.meta.url));
let tmp = '', PAGE = '', noise: string[] = [];
test.beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), 'kit-')); execFileSync('python3', [join(MAKE, 'build.py'), '--to', join(tmp, 'page.html')]); PAGE = pathToFileURL(join(tmp, 'page.html')).href; });
test.afterAll(() => rmSync(tmp, { recursive: true, force: true }));
test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
const listen = (page: Page) => {
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e)));
  page.on('request', r => { if (!/^(data|blob|file):/.test(r.url())) noise.push(r.url()); });
};
test.beforeEach(({ page }) => { noise = []; listen(page); });
test.afterEach(() => expect(noise).toEqual([]));

/** What one can press that is under 44 px high or wide, and what goes out at the side. In the page and in its two shadow roots. */
const small = (page: Page) => page.evaluate(() => {
  const roots = [document, ...[...document.querySelectorAll('.host')].map(h => h.shadowRoot!)];
  const bad = roots.flatMap(root => [...root.querySelectorAll<HTMLElement>('button, input, summary, select, a')].flatMap(el => {
    if (!el.checkVisibility() || el.matches('.skip')) return [];
    const r = (el.matches('[type="checkbox"], [type="radio"]') ? el.closest('label') ?? el : el).getBoundingClientRect();
    return r.width < 43.9 || r.height < 43.9 ? [`${el.tagName} ${el.id || el.textContent} ${r.width.toFixed(1)} x ${r.height.toFixed(1)}`] : [];
  }));
  return [...bad, ...document.documentElement.scrollWidth > innerWidth ? ['the page scrolls to the side'] : []];
});
// the page begins with "Your own" now; what stands here is of the drawn themes, so it begins with the starter
const go = async (page: Page, address = '#look=starter') => { await page.goto(PAGE + address); await page.waitForSelector('html[data-ready]'); };
const tab = (page: Page, name: string) => page.getByRole('tab', { name }).click();
const accent = (page: Page, mode: string) => page.evaluate(m => { const cell = document.querySelector(`[data-of="${m}"] .host`)!.shadowRoot!.querySelector('[data-cell]')!; return getComputedStyle(cell).getPropertyValue('--accent').trim(); }, mode);

for (const width of [360, 1280]) test(`each control is 44 px or more, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await go(page);
  for (const name of ['Theme', 'Colour', 'Shape', 'Effects']) { await tab(page, name); expect(await small(page), name).toEqual([]); }
  // what an effect opens too
  await page.getByRole('radio', { name: 'Raised' }).click();
  await page.getByRole('radio', { name: 'Yes' }).click();
  expect(await small(page)).toEqual([]);
  await page.getByRole('button', { name: 'Take it' }).click();
  expect(await small(page)).toEqual([]);
});

test('200 random kits on all looks: what one presses in the parts stays as large as it is drawn, and 44 px', async ({ page }) => {
  // WebKit takes 100 new addresses in ten seconds and no more: the kits come through the field, and the address stays
  await page.addInitScript(() => { history.replaceState = () => {}; });
  await go(page);
  let n = 7;
  const kits = Array.from({ length: 200 }, () => fromSeed(newSeed(() => (n = n * 16807 % 2147483647) / 2147483647))).map(kit => ({ ...kit, tilt: 0, lean: 0 })); // a card that leans is measured straight
  const bad = await page.evaluate(async list => {
    const root = document.querySelector('[data-of="light"] .host')!.shadowRoot!, out: string[] = [];
    const show = async (kit: string) => { if (document.documentElement.dataset.kit !== kit) { document.querySelector<HTMLInputElement>('#k-text')!.value = kit; document.querySelector<HTMLFormElement>('#k-open')!.requestSubmit(); for (let i = 0; i < 400 && !(root.querySelector('.page')!.childElementCount && document.documentElement.dataset.kit === kit); i++) await new Promise(r => setTimeout(r, 2)); } };
    const sizes = () => [...root.querySelectorAll<HTMLElement>('button, input:not([type="checkbox"], [type="number"])')].map(el => { const r = el.getBoundingClientRect(); return [Math.min(r.width, 44), Math.min(r.height, 44)]; });
    const drawn: Record<string, number[][]> = {};
    for (const kit of list) {
      const look = /^look=([\w-]+)/.exec(kit)![1];
      if (!drawn[look]) { await show(`look=${look}`); drawn[look] = sizes(); }
      await show(kit);
      const now = sizes();
      if (now.length !== drawn[look].length) out.push(`${kit}: ${now.length} controls, not ${drawn[look].length}`);
      now.forEach(([w, h], i) => { if (w < drawn[look][i]?.[0] - .6 || h < drawn[look][i]?.[1] - .6) out.push(`${kit}: control ${i} has ${w} x ${h}`); });
      if (document.documentElement.scrollWidth > innerWidth) out.push(`${kit}: scrolls to the side`);
    }
    return out;
  }, kits.map(write));
  expect(bad.slice(0, 5)).toEqual([]);
});

// 200 kits in pixels: node ui/make/sweep.mjs. Here one of each look, with the strongest effects, in one file for each project
for (const mode of ['light', 'dark']) for (const half of [0, 1]) test(`each word of each look can be read with the strongest effects, in pixels, ${mode}, ${half + 1} of 2`, async ({ browser }) => {
  test.setTimeout(60_000);
  const data = JSON.parse(readFileSync(join(MAKE, 'out/data.json'), 'utf8')), names = Object.keys(LOOKS).filter(n => n !== 'own'), bad: string[] = [];          // own carries no effect: it has a test of its own
  const surfaces = ['gloss', 'glass', 'metal', 'paper', 'lines'], depths = ['raised', 'pressed', 'floating'], shadows = ['soft', 'long', 'hard', 'coloured', 'glow'], mains = ['1f6feb', 'ffd400', 'e0457b', '0a9a6e'];
  await Promise.all([half, half + 2].map(async k => {
    const page = await browser.newPage({ viewport: { width: 940, height: 760 } }), eye = await browser.newPage();
    for (const [i, name] of names.entries()) if (i % 4 === k) {
      const look = async (kit: ReturnType<typeof read>) => { await page.setContent(bare(data, kit, ['button', 'choice', 'card', 'slider', 'tabs', 'switch', 'field', 'alert'], 'body { grid-template-columns: repeat(3, 1fr) !important; }').replace('<!doctype html>', `<!doctype html><html data-mode="${mode}"><head>`)); await page.evaluate(() => document.fonts.ready); return measure(page, eye); };
      const drawn = await look(start(name)), kit = read(`look=${name}&main=${mains[i % 4]}&ground=${i % 2 ? 10 : -10}&surface=${surfaces[i % 5]}&depth=${depths[i % 3]}&height=10&shadow=${shadows[(i + 2) % 5]}&strength=10&blend=two&edge=10`);
      for (const w of await look(kit)) { const was = drawn.filter((o: typeof w) => o.cell === w.cell && o.text === w.text && o.ratio).map((o: typeof w) => o.ratio); if (w.ratio && w.ratio < Math.min(w.least, ...was) - (w.ink ? .06 : .2)) bad.push(`${mode} ${write(kit)}: ${w.cell} "${w.text}" ${w.ratio.toFixed(2)}`); }
    }
    await page.close(); await eye.close();
  }));
  expect(bad).toEqual([]);
});

/** The colours that the browser paints, of each word and each edge that one must find: the ones under 4.5:1 or 3:1. It knows nothing of kit.js, so a formula and a style sheet that differ are found. */
const weak = (page: Page, only = '*') => page.evaluate(which => {
  const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const paint = (layers: string[]) => { ink.clearRect(0, 0, 1, 1); for (const c of layers) { ink.fillStyle = c; ink.fillRect(0, 0, 1, 1); } return [...ink.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a: number[], b: number[]) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const out: string[] = [];
  for (const host of document.querySelectorAll('.host')) for (const el of host.shadowRoot!.querySelectorAll<HTMLElement>(which)) {
    if (!el.checkVisibility() || el.closest(':disabled, [aria-disabled="true"], label:has(:disabled)')) continue;
    const behind = (from: Element | null) => { const all: string[] = []; for (let at = from; at; at = at.parentElement) { const plate = getComputedStyle(at, '::before'); all.unshift(getComputedStyle(at).backgroundColor, ...at.matches('.key') && plate.position === 'absolute' ? [plate.backgroundColor] : []); } return all; };
    const words = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()), say = `${host.parentElement!.dataset.of} ${el.tagName}.${el.className} "${el.textContent!.trim().slice(0, 20)}"`;
    if (words) { const r = ratio(paint([...behind(el), getComputedStyle(el).color]), paint(behind(el))); if (r < 4.45) out.push(`${say} word ${r.toFixed(2)}`); }
    const edge = el.matches('.key:not(.tab, [aria-checked="true"], [aria-pressed="true"], .first)') ? getComputedStyle(el, '::before') : el.matches('.text, .rail, .mark') ? getComputedStyle(el) : null;
    if (edge) { const r = ratio(paint([...behind(el.parentElement), edge.borderTopColor]), paint(behind(el.parentElement))); if (r < 2.95) out.push(`${say} edge ${r.toFixed(2)}`); }
  }
  return out;
}, only);

const HARD = ['main=1d57c4', 'main=ec08d2&contrast=0&lead=main', 'main=ffd400&ground=10&contrast=0&line=3', 'main=ffffff&ground=-10&lead=main', 'main=000000&contrast=10', 'main=777777&ground=5&contrast=0&lead=main'];
test('what the browser paints can be read: at rest, near a hand and pressed', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  for (const kit of HARD) {
    await page.goto('about:blank');
    await go(page, `#${kit}&motion=still`);
    expect(await weak(page), kit).toEqual([]);
    for (const mode of ['light', 'dark']) for (const name of ['Start', 'Repeat', 'Low', 'Mid', 'Rain']) {
      await page.locator(`[data-of="${mode}"]`).getByText(name, { exact: true }).hover();
      expect(await weak(page, '.key'), `${kit}: a hand is near ${name}`).toEqual([]);
      await page.mouse.down();
      expect(await weak(page, '.key'), `${kit}: ${name} is pressed`).toEqual([]);
      await page.mouse.move(700, 5);
      await page.mouse.up();
    }
  }
});

test('each stop of the Tab key in the parts has a mark of 2 px', async ({ page }) => {
  await go(page, '#look=starter&main=802e52&corner=12');
  await page.locator('#k-stage').focus();
  let seen = 0;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => { const host = document.activeElement!, el = host.shadowRoot?.activeElement; if (!el) return null; const mark = [el, ...el.closest('[data-part="dial"]')?.querySelectorAll('i') ?? []].flatMap(e => [getComputedStyle(e), getComputedStyle(e, '::before')]).some(s => s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) >= 2); return { mark, name: el.outerHTML.slice(0, 80) }; });
    if (!at) continue;
    seen++;
    expect(at.mark, at.name).toBe(true);
  }
  expect(seen).toBeGreaterThan(9);
});

test('the link to the controls and a wrong address leave the kit in the address', async ({ page }) => {
  await go(page, '#main=ff0000&corner=9');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#k-desk')).toBeFocused();
  expect(page.url()).toContain('main=ff0000');
  await page.evaluate(() => { location.hash = 'hello'; });
  await expect.poll(() => page.url()).toContain('corner=9');
});

test('Undo while a finger holds a slider takes one step', async ({ page }) => {
  await go(page);
  await page.getByRole('tab', { name: 'Shape' }).click();
  await page.getByRole('radio', { name: 'As the corner' }).click();
  await page.getByRole('slider', { name: 'Corner' }).evaluate((el: HTMLInputElement) => { el.value = '20'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.keyboard.press('Control+z');
  await expect(page.getByRole('slider', { name: 'Corner' })).toHaveValue('2');
  await expect(page.getByRole('radio', { name: 'As the corner' })).toBeChecked();
});

test('a change shows in light and dark at once, Undo takes it back, and the address holds it', async ({ page }) => {
  await go(page);
  const before = await accent(page, 'light');
  await page.getByRole('tab', { name: 'Colour' }).click();
  await page.locator('#k-hex').fill('#ffd400');
  await page.locator('#k-hex').press('Tab');
  await expect(page.locator('#k-said')).toContainText('By day your colour is #');
  const [light, dark] = [await accent(page, 'light'), await accent(page, 'dark')];
  expect(light).not.toBe(before);
  expect(dark).toBe('#ffd400');
  await page.getByRole('tab', { name: 'Shape' }).click();
  await page.getByRole('slider', { name: 'Corner' }).focus();
  await page.keyboard.press('End');
  const address = page.url();
  expect(address).toContain('main=ffd400');
  expect(address).toContain('corner=24');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('slider', { name: 'Corner' })).toHaveValue('2');
  await page.getByRole('button', { name: 'Undo' }).click();
  expect(await accent(page, 'light')).toBe(before);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  const other = await page.context().newPage();
  listen(other);
  await other.goto(address);
  await other.waitForSelector('html[data-ready]');
  expect(await accent(other, 'light')).toBe(light);
});

test('a surprise has a seed, and the seed gives it again', async ({ page }) => {
  await go(page);
  await page.getByRole('button', { name: 'Surprise me' }).click();
  await expect(page.locator('#k-seed')).toBeVisible();
  const seed = (await page.locator('#k-seed').textContent())!.replace('Seed ', ''), kit = page.url().split('#')[1];
  expect(kit).toBe(write(fromSeed(seed)));
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByLabel('Or open a seed').fill(seed);
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect.poll(() => page.url().split('#')[1]).toBe(kit);
  await page.getByLabel('Or open a seed').fill('what is this');
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('#k-said')).toContainText('no seed');
});

for (const [look, mode, more] of [['starter', 'light', 'shadow=hard'], ['esc', 'dark', 'depth=floating&tilt=6'], ['academy', 'light', 'surface=paper&main=1f6feb'], ['rstr', 'dark', 'thick=5&face=saira'], ['rcl', 'light', '']]) test(`the zip opens from the disk and its parts work: ${look}, ${mode}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: mode as 'light' });
  await go(page, `#look=${look}&${more}`);
  await page.getByRole('button', { name: 'Take it' }).click();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Take the zip' }).click()]);
  const to = join(tmp, look);
  await download.saveAs(`${to}.zip`);
  execFileSync('python3', ['-m', 'zipfile', '-e', `${to}.zip`, to]);
  execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), '--check', join(to, 'my-kit/lib')]);
  await page.goto(pathToFileURL(join(to, 'my-kit/index.html')).href);
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
  // the look asks for art, and the kit brings it
  if (look === 'rcl') await expect(page.locator('[data-cell="card"] [data-art]')).toBeVisible();
  const motion = page.getByRole('switch', { name: 'Motion' }).first();
  await motion.click();
  await expect(motion).toBeChecked();
  await page.getByRole('tab', { name: 'Week' }).click();
  await expect(page.getByRole('heading', { name: 'Week 52' })).toBeVisible();
  await page.getByRole('button', { name: 'Open sheet' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeHidden();
  const field = page.locator('[data-cell="handpan"] [data-el="field"]').first();
  await field.dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true, bubbles: true, pointerType: 'touch' });
  await expect(field).toHaveAttribute('data-hit');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('the download looks as the preview did: each part, pixel by pixel', async ({ page, browser }) => {
  const eye = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 1000 });
  await go(page, '#look=esc&main=c2410c&corner=8&space=125&face=garamond&shadow=soft&surface=gloss&motion=still');
  await fontsHere(page);
  await page.addStyleTag({ content: '#k-stage { background: #888 !important; }' });
  const pictures: Record<string, string> = {}, at = page.locator('[data-of="dark"] [data-cell]');
  let wide = 0;
  const quiet = (p: Page) => p.evaluate(() => { for (const a of document.getAnimations()) a.cancel(); });
  for (const form of ['button', 'choice', 'card', 'tabs', 'field', 'slider', 'checkbox']) { const cell = at.and(page.locator(`[data-cell="${form}"]`)); await cell.scrollIntoViewIfNeeded(); await quiet(page); wide = (await cell.boundingBox())!.width; pictures[form] = (await cell.screenshot({ animations: 'disabled' })).toString('base64'); }
  await page.getByRole('button', { name: 'Take it' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Take the zip' }).click()]);
  await download.saveAs(join(tmp, 'same.zip'));
  execFileSync('python3', ['-m', 'zipfile', '-e', join(tmp, 'same.zip'), join(tmp, 'same')]);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(pathToFileURL(join(tmp, 'same/my-kit/index.html')).href);
  await page.addStyleTag({ content: `main { display: block !important; width: ${wide}px; margin: 0 !important; padding: 40px !important; box-sizing: content-box; } section { margin-bottom: 40px; } h2 { height: 20px; }` });
  await fontsHere(page);
  for (const [form, before] of Object.entries(pictures)) {
    const cell = page.locator(`[data-cell="${form}"]`);
    await cell.scrollIntoViewIfNeeded(); await quiet(page);
    const now = (await cell.screenshot({ animations: 'disabled' })).toString('base64');
    const other = await eye.evaluate(async two => {
      const [a, b] = await Promise.all(two.map(async d => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), g = new OffscreenCanvas(i.width, i.height).getContext('2d')!; g.drawImage(i, 0, 0);
        // the browser smooths the same letter with coloured edges in one place and with grey ones in another: the mean of 3 by 3 pixels is the same in both
        const from = g.getImageData(0, 0, i.width, i.height), to = new Uint8ClampedArray(from.data);
        for (let y = 1; y < i.height - 1; y++) for (let x = 1; x < i.width - 1; x++) for (let c = 0; c < 3; c++) { let sum = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) sum += from.data[((y + v) * i.width + x + u) * 4 + c]; to[(y * i.width + x) * 4 + c] = sum / 9; }
        return new ImageData(to, i.width, i.height);
      }));
      if (Math.abs(a.width - b.width) > 1 || Math.abs(a.height - b.height) > 1) return `${a.width} x ${a.height}, not ${b.width} x ${b.height}`;
      // a part can stand between two pixels, so the one picture may be a pixel beside the other
      let least = Infinity, where = '';
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
        let n = 0, box = [1e9, 1e9, 0, 0], one = '';
        for (let y = 3; y < Math.min(a.height, b.height) - 3; y++) for (let x = 3; x < Math.min(a.width, b.width) - 3; x++) { const i = (y * a.width + x) * 4, j = ((y + dy) * b.width + x + dx) * 4; if (Math.abs(a.data[i] - b.data[j]) + Math.abs(a.data[i + 1] - b.data[j + 1]) + Math.abs(a.data[i + 2] - b.data[j + 2]) > 60) { n++; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; if (n === 200) one = `at ${x},${y}: ${[...a.data.slice(i, i + 3)]}, now ${[...b.data.slice(j, j + 3)]}`; } }
        if (n < least) { least = n; where = `${n} pixels of ${a.width} x ${a.height}, from ${box[0]},${box[1]} to ${box[2]},${box[3]}; ${one}`; }
      }
      return least / a.width / a.height < .004 ? 'the same' : where;
    }, [before, now]);
    expect(other, form).toBe('the same');
  }
  await eye.close();
});

test('it is a page of the documentation: in the menu, a look comes when it is chosen, and the download works there', async ({ page }) => {
  const site = join(tmp, 'site'), types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
  execFileSync('python3', [join(MAKE, '../docs/build.py'), site]);
  const asked: string[] = [], server = createServer((q, r) => { const file = q.url!.split('?')[0].slice(8); asked.push(file); try { const body = readFileSync(join(site, file)); r.writeHead(200, { 'content-type': types[extname(file)] ?? 'text/plain' }).end(body); } catch { r.writeHead(404).end(); } });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const at = `http://127.0.0.1:${(server.address() as { port: number }).port}/folder/`;
  page.removeAllListeners('request');
  page.on('request', r => { if (!r.url().startsWith(at) && !/^(data|blob):/.test(r.url())) noise.push(r.url()); });
  try {
    await page.goto(`${at}index.html`);
    await page.locator('main').getByRole('link', { name: 'Make your kit' }).click();
    await page.waitForSelector('html[data-ready]');
    expect(asked.filter(f => /^make\/\w+\.json$/.test(f))).toEqual(['make/own.json']);
    await page.getByRole('radio', { name: 'Ram' }).click();
    await expect.poll(() => page.url()).toContain('#look=ram');
    expect(await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])).toEqual([0, 0]);
    await page.getByRole('button', { name: 'Take it' }).click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Take the zip' }).click()]);
    await download.saveAs(join(tmp, 'docs.zip'));
    execFileSync('python3', ['-m', 'zipfile', '-e', join(tmp, 'docs.zip'), join(tmp, 'docs')]);
    execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), '--check', join(tmp, 'docs/my-kit/lib')]);
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'armory', exact: true }).click();
    await expect(page).toHaveURL(/\/index\.html(\?|$)/);
  } finally { server.close(); }
});

test('a card leans to the pointer, not while a slider is dragged, and not for a person who wants less motion', async ({ page }) => {
  await go(page, '#look=ram&tilt=10');
  const card = page.locator('[data-of="light"] [data-cell="slider"]'), leans = () => card.evaluate(el => el.style.getPropertyValue('--tilt-y'));
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!, range = (await card.locator('input').boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.move(box.x + box.width - 30, box.y + 30);
  await expect.poll(async () => +await leans()).toBeGreaterThan(4);
  await page.mouse.move(range.x + range.width / 2, range.y + range.height / 2);
  await page.mouse.down();
  await page.mouse.move(range.x + range.width - 12, range.y + range.height / 2);
  expect(+await leans()).toBe(0);
  await page.mouse.up();
  await page.mouse.move(2, 2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  await page.mouse.move(box.x + box.width - 30, box.y + 30);
  await page.mouse.move(box.x + box.width - 20, box.y + 40);
  expect(+await leans()).toBe(0);
  await expect.poll(() => card.evaluate(el => getComputedStyle(el).transform)).toBe('none');
});

test('while a look is on its way: a change goes to it, Undo stops it, and the zip waits for it', async ({ page }) => {
  await page.addInitScript(() => { const old = Blob.prototype.stream; Object.assign(window, { wait: 0 }); Blob.prototype.stream = function () { const { readable, writable } = new TransformStream(); setTimeout(() => old.call(this).pipeTo(writable), (window as any).wait); return readable; }; });
  await go(page);
  await page.evaluate(() => { (window as any).wait = 700; });
  await page.getByRole('radio', { name: 'Esc' }).click();
  await tab(page, 'Shape');
  await page.getByRole('slider', { name: 'Size' }).focus();
  await page.keyboard.press('End');
  await expect.poll(() => page.url()).toContain('#look=esc&size=125');
  await tab(page, 'Theme');
  await page.getByRole('radio', { name: 'Ram' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.waitForTimeout(900);
  expect(page.url()).toContain('look=esc');
  await page.getByRole('radio', { name: 'Tube' }).click();
  await page.getByRole('button', { name: 'Take it' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Take the zip' }).click()]);
  expect(readFileSync(await download.path(), 'latin1')).toContain('My kit: look=tube');
});

test('with each effect the focus mark stands on the ground, and a button does not turn from the pointer', async ({ page }) => {
  for (const kit of ['look=ram&shadow=hard&strength=10&thick=8', 'look=esc&edge=10&shadow=glow&strength=10', 'look=grv&depth=floating&height=10&tilt=10']) {
    await go(page, '#look=starter');
    await page.evaluate(k => { location.hash = k; }, kit);
    await expect(page.locator('html')).toHaveAttribute('data-kit', write(read(kit)!));
    const key = page.locator('[data-of="light"] [data-cell="choice"] button').last();
    await page.keyboard.press('Tab');
    await key.focus();
    const shadows = (await key.evaluate(el => getComputedStyle(el).getPropertyValue('--fx-bs'))).split(/,(?![^(]*\))/).map(one => one.trim());
    expect(shadows.filter(one => !one.startsWith('inset') && one !== '0 0 transparent'), kit).toEqual([]);
    expect(await key.evaluate(el => getComputedStyle(el).rotate)).toBe('none');
  }
});

test('another look keeps the colour and the effects, and what a drawing cannot carry is not shown', async ({ page }) => {
  await go(page, '#look=ram&main=1f6feb&depth=floating');
  await page.getByRole('radio', { name: 'Rlx' }).click();
  await expect.poll(() => page.url()).toContain('look=rlx&main=1f6feb&depth=floating');
  await tab(page, 'Shape');
  await expect(page.getByRole('slider', { name: 'Corner' })).toBeHidden();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('slider', { name: 'Corner' })).toBeVisible();
});

for (const [part, look] of [['tabs', 'wado'], ['handpan', 'wado'], ['line-in-place', 'own'], ['bloom', 'own']]) test(`own-page.html of a kit works from a server: ${part}, ${look}`, async ({ page }) => {
  const kit = join(tmp, `own-${part}`), types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
  execFileSync('node', [join(MAKE, 'make.mjs'), `look=${look}&tilt=4`, kit, part]);
  const server = createServer((q, r) => { try { const body = readFileSync(join(kit, q.url!)); r.writeHead(200, { 'content-type': types[extname(q.url!)] ?? 'text/plain' }).end(body); } catch { r.writeHead(404).end(); } });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  try {
    page.removeAllListeners('request');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(`http://127.0.0.1:${(server.address() as { port: number }).port}/own-page.html`);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    if (part === 'tabs') { await page.getByRole('tab', { name: 'Week' }).click(); await expect(page.getByText('Three days are free.')).toBeVisible(); }
    else if (look === 'own') { if (part === 'bloom') expect(await page.locator('canvas').evaluate(c => (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, (c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height).data.some(Boolean))).toBe(true); else await expect(page.getByText('The horn is broken.')).toBeVisible(); expect((await page.locator(`[data-part="${part}"]`).boundingBox())!.height).toBeGreaterThan(200); }     // an instrument has a height, and something to show
    else { const field = page.locator('[data-el="field"]').first(); await field.dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true, bubbles: true, pointerType: 'touch' }); await expect(field).toHaveAttribute('data-hit'); }
    noise = noise.filter(n => !n.includes('favicon') && !n.includes('404'));
  } finally { server.close(); }
});

// four components are as high as a part of the window, and this window has them all. The table of own-columns is wider than 280 px and scrolls: with two columns each of its words is seen
const TALL = 'body { grid-template-columns: repeat(10, 280px) !important; } [data-cell="own-columns"] { grid-column: span 2; } [data-cell] { contain: layout; } [data-cell]:is([data-cell="doors"], [data-cell="side-nav"], [data-cell="handles"], [data-cell="stage"]) { height: 700px; overflow: hidden; } [data-part="doors"] { height: 680px !important; }';
const OUT_OF_SIGHT = new Set(['find-all', 'code-block', 'copy', 'count', 'cut-words', 'grey-forms', 'huge-table', 'message-list', 'person', 'pick-rows', 'picture-row', 'stars', 'table', 'text-editor', 'wide', 'work-table']);
// the pixels are asked for a word, and for a control in the box of its own. These are for the ear alone (1 px), or their edge is drawn by the box round them, in the colour of the edge that ui/make/colour.js holds at 3:1
const NOT_BY_ITSELF = /^(count "(3 new|something new|Notices)"|person "(Night Shift|Front Desk)"|bloom "\(range|signature "\(radio|(date|edit-in-place|field-extras|handles|number-drag|number-field|signature|tag-field|time-field) "\((text|number|date|time|password) )/;
// "Your own": values alone, and each component that has a drawing. One page with all of them, and colours that are hard to read
for (const [mode, kit] of [['light', 'look=own&main=ffd400&lead=main&ground=10&contrast=0'], ['dark', 'look=own&main=1d2b8a&lead=main&ground=-10&contrast=0&corner=24&line=3&title=loud&space=75']]) test(`a theme from values alone: each word of all components can be read, ${mode}`, async ({ page, context }) => {
  test.setTimeout(60_000);
  const data = joined(JSON.parse(readFileSync(join(MAKE, 'out/data.json'), 'utf8'))), eye = await context.newPage(), forms = Object.keys(data.looks.own.forms);
  await page.setViewportSize({ width: 3000, height: 10500 });
  await page.setContent(bare(data, read(kit), undefined, TALL).replace('<!doctype html>', `<!doctype html><html data-mode="${mode}">`));
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(10500);          // measure() sees what is in the window
  expect(await page.locator('[data-cell]').count()).toBe(forms.length);
  // each canvas has something on it: the example of its contract is drawn too
  await expect.poll(() => page.locator('canvas').evaluateAll(all => all.filter(c => { const { width: w, height: h } = c as HTMLCanvasElement; if (!w || !h) return true; const copy = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!; copy.drawImage(c as HTMLCanvasElement, 0, 0); return !copy.getImageData(0, 0, w, h).data.some(Boolean); }).map(c => c.closest('[data-cell]')!.getAttribute('data-cell')))).toEqual([]);
  const all = await measure(page, eye);
  // a word with no pixel to see: scrolled out of its box, for the ear alone, folded, or the space at the end of a line. In another component it is a word that has the colour of its ground
  expect(all.filter((w: { ratio: number, cell: string }) => !w.ratio && !OUT_OF_SIGHT.has(w.cell)).map((w: { cell: string, text: string }) => `${w.cell} "${w.text}"`)).toEqual([]);
  const bad = all.filter((w: { ratio: number, least: number, ink?: number[] }) => w.ratio && w.ratio < w.least - (w.ink ? 0 : .2)).map((w: { cell: string, text: string, ratio: number, least: number }) => `${w.cell} "${w.text}" ${w.ratio.toFixed(2)} of ${w.least}`).filter((w: string) => !NOT_BY_ITSELF.test(w));
  expect(bad).toEqual([]);
});

// a link in a line of words is as high as the line, and the one input is what a form sends: nobody presses it. A point of the radar is 24 px, as the library has it
const IN_WORDS = /^(A .* x 2\d\.\d$|BUTTON  24\.0 x 24\.0$|INPUT street-pick-in-levels 1\.0 x 1\.0)/;
test('"Your own" is what the page begins with: a group of the components, a colour, and all of them in the zip', async ({ page }) => {
  await go(page, '');
  expect(await page.evaluate(() => document.documentElement.dataset.kit)).toBe('look=own');
  await page.getByLabel('Components', { exact: true }).selectOption('Lists and data');
  const stage = page.locator('[data-of="light"] .host');
  await expect(stage.locator('[data-part="work-table"]').first()).toBeVisible();
  await tab(page, 'Colour');
  await page.getByLabel('Main colour as a number').fill('#0a7a4b');
  await expect.poll(() => stage.locator('.page').evaluate(el => getComputedStyle(el).getPropertyValue('--a-loud'))).toBe('#0a7a4b');
  for (const group of await page.locator('#k-group option').evaluateAll(all => all.map(o => (o as HTMLOptionElement).value))) { await page.locator('#k-group').selectOption(group); expect((await small(page)).filter(w => !IN_WORDS.test(w)), group).toEqual([]); }
  await page.getByRole('button', { name: 'Take it' }).click();
  await expect(page.locator('#k-sum')).toHaveText(`${await page.locator('#k-take input').count()} components`);
  // the ticks of the other themes are a list of their own
  const start = async (name: string) => { await page.keyboard.press('Escape'); await tab(page, 'Theme'); await page.locator('#k-start').getByRole('radio', { name }).click(); await expect.poll(() => page.evaluate(() => document.documentElement.dataset.kit)).toContain(`look=${name === 'Your own' ? 'own' : name.toLowerCase()}`); await page.getByRole('button', { name: 'Take it' }).click(); };
  await start('Minimal');
  await page.locator('#t-card').uncheck();
  await start('Your own');
  await expect(page.locator('#t-card')).toBeChecked();
  await start('Minimal');
  await expect(page.locator('#t-card')).not.toBeChecked();
});
