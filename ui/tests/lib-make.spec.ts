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
