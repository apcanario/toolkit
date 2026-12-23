// The instruments on the switchboard: a group of their own after the standard parts, with one switch for the sound.
// First: python3 ui/gallery/board_build.py --one-file --files
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { LOOKS } from './looks';

test.describe.configure({ timeout: 90_000 });
const OUT = new URL('../gallery/out/', import.meta.url), FILE = new URL('switchboard.html', OUT).href;
const TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const NAMES = ['D3', 'A3', 'B♭3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];
let server: Server, SITE = '', noise: string[] = [];
test.beforeAll(async () => {
  server = createServer((q, r) => { const path = decodeURIComponent(q.url!.split('?')[0]).replace(/\/$/, '/index.html'); try { const body = readFileSync(fileURLToPath(new URL(`.${path}`, OUT))); r.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body); } catch { r.writeHead(404).end(); } });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  SITE = `http://127.0.0.1:${(server.address() as { port: number }).port}/site/`;
});
test.afterAll(() => { server.close(); });
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(({ page }) => { noise = []; page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); }); page.on('pageerror', e => noise.push(String(e))); });
test.afterEach(() => { expect(noise).toEqual([]); });
/** The sound is counted, not heard: each tone starts six oscillators. */
const ear = (page: Page) => page.addInitScript(() => {
  const w = window as any; w.tones = 0; w.contexts = 0;
  const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a: []) { w.tones += 1 / 6; return start.apply(this, a); };
  const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(o?: AudioContextOptions) { super(o); w.contexts++; } } as any;
});
const tones = (page: Page) => page.evaluate(() => Math.round((window as any).tones));
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
const near = (page: Page) => page.locator('#instruments').evaluate(e => e.scrollIntoView({ block: 'start' }));
const fields = (page: Page) => page.locator('#played [data-el="field"]');
/** What is dressed: the class of the part. */
const dress = (page: Page) => page.locator('#played [data-part="handpan"]').getAttribute('class');
const dressOf = (look: string) => readFileSync(new URL(`site/${look}/look.json`, OUT), 'utf8').match(/data-el=\\"handpan\\" class=\\"([^"\\]*)\\"/)![1];

for (const width of [390, 1440]) test(`a group after the standard parts; each look and mode dresses the tile, it plays, and nothing moves, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(FILE);
  const place = () => page.evaluate(() => { const box = (id: string) => { const r = document.getElementById(id)!.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }; return { grid: box('grid'), section: box('instruments'), played: box('played'), under: box('under').slice(0, 3), wide: document.documentElement.scrollWidth }; });
  const first = await place();
  expect(first.section[1]).toBeGreaterThanOrEqual(first.grid[1] + first.grid[3]);
  expect(first.under[1]).toBeGreaterThanOrEqual(first.section[1] + first.section[3]);
  await expect(page.getByRole('heading', { name: 'Instruments' })).toHaveCount(1);
  await near(page);
  await page.evaluate(() => { (window as any).nodes = [...document.getElementById('played')!.shadowRoot!.querySelectorAll('[data-el]')]; });
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page), look).toBe(dressOf(look));
    for (const mode of ['dark', 'light']) {
      if ((await page.locator('#mode').getAttribute('aria-pressed') === 'true') !== (mode === 'dark')) await page.locator('#mode').click();
      await expect(page.locator('#played')).toHaveAttribute('data-mode', mode);
    }
    const seen = await page.locator('#played').evaluate(host => { const root = host.shadowRoot!, box = root.querySelector('[data-cell]')!.getBoundingClientRect(); return [...root.querySelectorAll('[data-el="field"]')].map(f => { const r = f.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return { name: f.textContent, inside: r.x >= box.x - 1 && r.right <= box.right + 1 && r.y >= box.y - 1 && r.bottom <= box.bottom + 1, finger: [[0, 0], [23, 0], [-23, 0], [0, 23], [0, -23]].every(([a, b]) => root.elementFromPoint(x + a, y + b)?.closest('[data-el="field"]') === f) }; }); });
    expect(seen, look).toEqual(NAMES.map(name => ({ name, inside: true, finger: true })));
    await fields(page).nth(4).click();
    await expect(fields(page).nth(4), look).toHaveAttribute('data-hit', 'hand');
    expect(await place(), `${look}: the page moved`).toEqual(first);
  }
  expect(await page.evaluate(() => { const now = [...document.getElementById('played')!.shadowRoot!.querySelectorAll('[data-el]')], was = (window as any).nodes; return now.length === was.length && now.every((n, i) => was.includes(n)); }), 'the live nodes are the same').toBe(true);
});

test('a look draws on the tile again after a change of look and of mode: the picture is not the old one, and it is not empty', async ({ page }) => {
  await page.goto(`${FILE}?theme=rdr&mode=dark`);
  await near(page);
  const inks = () => page.locator('#played canvas').evaluate((c: HTMLCanvasElement) => { const copy = new OffscreenCanvas(c.width, c.height).getContext('2d', { willReadFrequently: true })!; copy.drawImage(c, 0, 0); const d = copy.getImageData(0, 0, c.width, c.height).data; let light = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; light += d[i] + d[i + 1] + d[i + 2]; } return { n, light: n && light / n / 3 }; });
  await expect.poll(async () => (await inks()).n).toBeGreaterThan(50);
  const dark = await inks();
  await page.locator('#mode').click();
  // the ground of a place is drawn too, so the most of it goes from dark to light
  await expect.poll(async () => (await inks()).light).toBeGreaterThan(dark.light + 100);
  await theme(page, 'esc').click();
  await expect(page.locator('#played canvas')).toHaveCount(0);
  await theme(page, 'portfolio').click();
  await expect.poll(async () => (await inks()).n).toBeGreaterThan(50);
});

test('near but not in view while the looks change fast: a look that draws on a canvas is all there when a person comes to it', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const last of ['scifi', 'rdr', 'portfolio', 'rstr']) {
    await page.goto(FILE);
    for (const look of [...LOOKS, last]) await theme(page, look).evaluate((el: HTMLElement) => el.click());
    await page.waitForTimeout(100);
    await near(page);
    await expect.poll(() => dress(page), last).toBe(dressOf(last));
    await expect.poll(() => page.locator('#played canvas').evaluate((c: HTMLCanvasElement) => { const copy = new OffscreenCanvas(c.width, c.height).getContext('2d')!; copy.drawImage(c, 0, 0); return copy.getImageData(0, 0, c.width, c.height).data.filter((v, i) => i % 4 === 3 && v > 40).length; }), { message: `${last}: the canvas is empty` }).toBeGreaterThan(400);
  }
});

test('out of sight the instrument costs a change of look nothing; it is in the look of the page when a person comes to it', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc`);
  await page.waitForTimeout(300);
  await page.locator('#played').evaluate(host => { (window as any).writes = 0; new MutationObserver(l => { (window as any).writes += l.length; }).observe(host.shadowRoot!, { subtree: true, childList: true, attributes: true }); });
  for (const look of ['ram', 'scifi', 'rlx']) { await theme(page, look).click(); await expect(theme(page, look)).toBeChecked(); }
  expect(await page.evaluate(() => (window as any).writes)).toBe(0);
  await near(page);
  await expect.poll(() => dress(page)).toBe(dressOf('rlx'));
});

test('sound: off until a person turns it on, one switch for the page, also in the view of all looks', async ({ page }) => {
  await ear(page);
  await page.goto(`${FILE}?theme=ram`);
  await near(page);
  const button = page.getByRole('button', { name: 'Sound', exact: true });
  await expect(button).toHaveCount(1);
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await fields(page).nth(1).click();
  await fields(page).nth(1).press('Enter');
  expect(await tones(page), 'off at the start').toBe(0);
  expect(await page.evaluate(() => (window as any).contexts), 'and nothing is made ready').toBe(0);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await fields(page).nth(1).click();
  expect(await tones(page)).toBe(1);
  await page.locator('#grid [data-el="button"]').first().evaluate((b: HTMLElement) => b.click());
  expect(await tones(page), 'a standard part has no sound').toBe(1);
  await page.getByRole('button', { name: 'Handpan in all looks' }).click();
  await expect(button).toBeInViewport();
  await page.locator('#compare-list [data-el="field"]').nth(9 + 2).click();
  expect(await tones(page), 'the same switch').toBe(2);
  await button.click();
  await page.locator('#compare-list [data-el="field"]').nth(9 + 3).click();
  expect(await tones(page), 'off again').toBe(2);
});

test('the handpan in all looks: each tile is its look and plays, one mode for all, and the way back', async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: 'Handpan in all looks' }).click();
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  await expect(page.locator('#compare-list > li > .one [data-part="handpan"]')).toHaveCount(LOOKS.length);
  expect(new URL(page.url()).searchParams.get('part')).toBe('handpan');
  await expect(page.locator('#played')).toBeHidden();
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), part = root.querySelector('[data-part]')!; return { dress: part.className, names: [...root.querySelectorAll('[data-el="field"]')].map(f => f.textContent), inside: [...root.querySelectorAll('[data-el="field"]')].every(f => { const r = f.getBoundingClientRect(); return Math.min(r.width, r.height) >= 48 && r.x >= box.x - 1 && r.right <= box.right + 1 && r.y >= box.y - 1 && r.bottom <= box.bottom + 1; }) }; }));
  expect(tiles).toEqual(LOOKS.map(look => ({ dress: dressOf(look), names: NAMES, inside: true })));
  await page.locator('#compare-list [data-el="field"]').nth(9 * 3 + 5).click();
  await expect(page.locator('#compare-list > li').nth(3).locator('[data-hit]')).toHaveCount(1);
  await expect(page.locator('#compare-list > li').nth(2).locator('[data-hit]')).toHaveCount(0);
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Handpan in all looks' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Handpan in all looks' })).toBeInViewport();
  // and from an address, with no way back to take
  await page.goto(`${FILE}?part=handpan`);
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  await page.getByRole('button', { name: 'All parts', exact: true }).click();
  await expect(page.locator('#played')).toBeInViewport();
});

test('files: the instrument of a look comes with its look and its script, one time, and a page of one look has none', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => asked.push(new URL(r.url()).pathname));
  await page.goto(`${SITE}?theme=scifi`);
  await near(page);
  await expect.poll(() => dress(page)).toBe(dressOf('scifi'));
  await fields(page).first().click();
  await expect(fields(page).first()).toHaveAttribute('data-hit', 'hand');
  expect(asked.filter(p => p.endsWith('/scifi/instruments.js'))).toHaveLength(1);
  expect(asked.filter(p => p.endsWith('/rlx/instruments.js'))).toHaveLength(0);
  await page.goto(`${SITE}ram/`);
  await expect(page.locator('#instruments')).toHaveCount(0);
});

test('a look that does not draw the instrument: the group stays away in it, and comes back', async ({ page }) => {
  await page.route('**/ram/look.json', async r => { const look = JSON.parse(readFileSync(new URL('site/ram/look.json', OUT), 'utf8')); delete look.instruments; await r.fulfill({ json: look }); });
  await page.goto(`${SITE}?theme=esc`);
  await near(page);
  await expect(page.locator('#instruments')).toBeVisible();
  await theme(page, 'ram').click();
  await expect(page.locator('#instruments')).toBeHidden();
  await theme(page, 'wado').click();
  await expect(page.locator('#instruments')).toBeVisible();
  await expect.poll(() => dress(page)).toBe(dressOf('wado'));
});

test('less motion: a hit on the board moves nothing from place to place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FILE);
  await near(page);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page)).toBe(dressOf(look));
    await fields(page).nth(2).evaluate((f: HTMLElement) => f.click());
    expect(await page.locator('#played').evaluate(host => host.shadowRoot!.getAnimations().filter(a => new Set((a.effect as KeyframeEffect).getKeyframes().map(k => [k.transform, k.translate, k.left].join())).size > 1).length), look).toBe(0);
  }
});

test('axe finds no fault in the group, in any look and mode', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FILE);
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
  await near(page);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page)).toBe(dressOf(look));
    for (let i = 0; i < 2; i++) {
      await page.locator('#mode').click();
      const found = await page.evaluate(async () => (await (window as any).axe.run('#instruments', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => `${n.target.flat().join(' ')} ${n.failureSummary}`).join(' | ')}`));
      expect(found, `${look} ${await page.locator('#mode').getAttribute('aria-pressed')}`).toEqual([]);
    }
  }
});
