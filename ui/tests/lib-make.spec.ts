// The page "Make your kit" (ui/make/) and the zip that it gives, in a browser, from the disk as a person opens them. The model without a browser: ui/make/make.test.mjs; against take.py: ui/test_make.py.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { fromSeed, newSeed, write } from '../make/kit.js';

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
    const r = (el.matches('[type="checkbox"], [type="radio"]') ? el.closest('label')! : el).getBoundingClientRect();
    return r.width < 43.9 || r.height < 43.9 ? [`${el.tagName} ${el.id || el.textContent} ${r.width.toFixed(1)} x ${r.height.toFixed(1)}`] : [];
  }));
  return [...bad, ...document.documentElement.scrollWidth > innerWidth ? ['the page scrolls to the side'] : []];
});
const accent = (page: Page, mode: string) => page.evaluate(m => { const cell = document.querySelector(`[data-of="${m}"] .host`)!.shadowRoot!.querySelector('[data-cell]')!; return getComputedStyle(cell).getPropertyValue('--accent').trim(); }, mode);

for (const width of [360, 1280]) test(`each control is 44 px or more, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(PAGE);
  for (const tab of ['Begin', 'Colour', 'Shape', 'Type']) { await page.getByRole('tab', { name: tab }).click(); expect(await small(page), tab).toEqual([]); }
  await page.getByRole('button', { name: 'Take it' }).click();
  expect(await small(page)).toEqual([]);
});

test('200 random kits: what one presses in the parts stays 44 px, and nothing goes out at the side', async ({ page }) => {
  await page.goto(PAGE);
  let n = 7;
  const kits = Array.from({ length: 200 }, () => write(fromSeed(newSeed(() => (n = n * 16807 % 2147483647) / 2147483647))));
  const bad = await page.evaluate(async list => {
    const root = document.querySelector('[data-of="light"] .host')!.shadowRoot!, out: string[] = [];
    for (const kit of list) {
      await new Promise(done => { addEventListener('hashchange', () => setTimeout(done), { once: true }); location.hash = kit; });
      for (const el of root.querySelectorAll<HTMLElement>('button, input:not([type="checkbox"])')) { const r = el.getBoundingClientRect(); if (r.width && (r.width < 43.9 || r.height < 43.9)) out.push(`${kit}: ${el.textContent} ${r.width} x ${r.height}`); }
      for (const tile of root.querySelectorAll('.tile')) if (tile.scrollWidth > tile.clientWidth + 1) out.push(`${kit}: ${tile.parentElement!.dataset.cell} is ${tile.scrollWidth - tile.clientWidth} px too wide`);
    }
    return out;
  }, kits);
  expect(bad.slice(0, 5)).toEqual([]);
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

const HARD = ['main=1d57c4', 'main=ec08d2&contrast=0&press=soft&lead=main', 'main=ffd400&ground=10&contrast=0&press=block&line=3', 'main=ffffff&ground=-10&press=raised&lead=main', 'main=000000&contrast=10&press=soft', 'main=777777&ground=5&contrast=0&lead=main'];
test('what the browser paints can be read: at rest, near a hand and pressed', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  for (const kit of HARD) {
    await page.goto('about:blank');
    await page.goto(`${PAGE}#${kit}&motion=none`);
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
  await page.goto(`${PAGE}#k7f3q`);
  await page.locator('#stage').focus();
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
  await page.goto(`${PAGE}#main=ff0000&corner=9`);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#desk')).toBeFocused();
  expect(page.url()).toContain('main=ff0000');
  await page.evaluate(() => { location.hash = 'hello'; });
  await expect.poll(() => page.url()).toContain('corner=9');
});

test('Undo while a finger holds a slider takes one step', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('tab', { name: 'Shape' }).click();
  await page.getByRole('radio', { name: 'Block' }).click();
  await page.getByRole('slider', { name: 'Corner' }).evaluate((el: HTMLInputElement) => { el.value = '20'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.keyboard.press('Control+z');
  await expect(page.getByRole('slider', { name: 'Corner' })).toHaveValue('2');
  await expect(page.getByRole('radio', { name: 'Block' })).toBeChecked();
});

test('a change shows in light and dark at once, Undo takes it back, and the address holds it', async ({ page }) => {
  await page.goto(PAGE);
  const before = await accent(page, 'light');
  await page.getByRole('tab', { name: 'Colour' }).click();
  await page.locator('#hex').fill('#ffd400');
  await page.locator('#hex').press('Tab');
  await expect(page.locator('#said')).toContainText('By day your colour is darker');
  const [light, dark] = [await accent(page, 'light'), await accent(page, 'dark')];
  expect(light).not.toBe(before);
  expect(dark).toBe('#ffd400');
  await page.getByRole('tab', { name: 'Shape' }).click();
  await page.getByRole('slider', { name: 'Corner' }).focus();
  await page.keyboard.press('End');
  const address = page.url();
  expect(address).toContain('main=ffd400');
  expect(address).toContain('corner=22');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('slider', { name: 'Corner' })).toHaveValue('2');
  await page.getByRole('button', { name: 'Undo' }).click();
  expect(await accent(page, 'light')).toBe(before);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  const other = await page.context().newPage();
  listen(other);
  await other.goto(address);
  expect(await accent(other, 'light')).toBe(light);
});

test('a surprise has a seed, and the seed gives it again', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Surprise me' }).click();
  const seed = (await page.locator('#seed').textContent())!.replace('Seed ', ''), kit = page.url().split('#')[1];
  expect(kit).toBe(write(fromSeed(seed)));
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByLabel('Or open a seed').fill(seed);
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  expect(page.url().split('#')[1]).toBe(kit);
  await page.getByLabel('Or open a seed').fill('what is this');
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('#said')).toContainText('no seed');
});

for (const mode of ['light', 'dark'] as const) test(`the zip opens from the disk and its parts work, ${mode}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: mode });
  await page.goto(`${PAGE}#k7f3q`);
  await page.getByRole('button', { name: 'Take it' }).click();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Take the zip' }).click()]);
  const to = join(tmp, mode);
  await download.saveAs(`${to}.zip`);
  execFileSync('python3', ['-m', 'zipfile', '-e', `${to}.zip`, to]);
  execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), '--check', join(to, 'my-kit/lib')]);
  await page.goto(pathToFileURL(join(to, 'my-kit/index.html')).href);
  const values = readFileSync(join(to, 'my-kit/look/look.css'), 'utf8'), ground = [...values.matchAll(/--ground: (#\w+)/g)][mode === 'light' ? 0 : 1][1];
  expect(await page.locator('[data-cell="card"]').evaluate(el => getComputedStyle(el).getPropertyValue('--ground').trim())).toBe(ground);
  await page.getByRole('switch', { name: 'Motion' }).first().click();
  await expect(page.getByRole('switch', { name: 'Motion' }).first()).toBeChecked();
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

for (const part of ['tabs', 'handpan']) test(`own-page.html of a kit works from a server: ${part}`, async ({ page }) => {
  const kit = join(tmp, `own-${part}`), types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
  execFileSync('node', [join(MAKE, 'make.mjs'), 'k7f3q', kit, part]);
  const server = createServer((q, r) => { try { const body = readFileSync(join(kit, q.url!)); r.writeHead(200, { 'content-type': types[extname(q.url!)] ?? 'text/plain' }).end(body); } catch { r.writeHead(404).end(); } });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  try {
    page.removeAllListeners('request');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(`http://127.0.0.1:${(server.address() as { port: number }).port}/own-page.html`);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    if (part === 'tabs') { await page.getByRole('tab', { name: 'Week' }).click(); await expect(page.getByText('Three days are free.')).toBeVisible(); }
    else { const field = page.locator('[data-el="field"]').first(); await field.dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true, bubbles: true, pointerType: 'touch' }); await expect(field).toHaveAttribute('data-hit'); }
    noise = noise.filter(n => !n.includes('favicon') && !n.includes('404'));
  } finally { server.close(); }
});
