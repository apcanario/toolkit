// The instruments on the switchboard: a group of their own after the standard parts, with one switch for the sound.
// First: python3 ui/gallery/board_build.py --one-file --files
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { FEW, LOOKS } from './looks';
import { openLook, serveBoard } from './board-site';
import { drawn, drawnAfter } from './drawn';

test.describe.configure({ timeout: 90_000 });
serveBoard();
// the board with few tiles of a desktop app: no test here looks at one (looks.ts)
const OUT = new URL('.', FEW), FILE = FEW;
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
// a browser that says "ResizeObserver loop" does not say who: these are the parts that were told of a new size just before
test.beforeEach(({ page }) => page.addInitScript(() => {
  const Real = window.ResizeObserver, last: string[] = [];
  window.ResizeObserver = class extends Real { constructor(call: ResizeObserverCallback) { super((list, me) => { for (const { target, contentRect: r } of list) last.push(`${target.closest('[data-part]')?.getAttribute('data-part')} ${target.getAttribute('data-el')} ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(performance.now())}`); last.splice(0, last.length - 16); call(list, me); }); } };
  addEventListener('error', e => { if (e.message.includes('ResizeObserver loop')) console.error(`sizes before it: ${last.join('; ')}`); });
}));
test.beforeEach(({ page }) => { noise = []; page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); }); page.on('pageerror', e => noise.push(String(e))); });
test.afterEach(async ({ page }) => { if (noise.some(n => n.includes('ResizeObserver loop'))) await page.waitForTimeout(500); /* who it was comes a moment later */ expect(noise).toEqual([]); });
/** The sound is counted, not heard: each tone starts six oscillators. */
const ear = (page: Page) => page.addInitScript(() => {
  const w = window as any; w.tones = 0; w.contexts = 0;
  const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a: []) { w.tones += 1 / 6; return start.apply(this, a); };
  const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(o?: AudioContextOptions) { super(o); w.contexts++; } } as any;
});
const tones = (page: Page) => page.evaluate(() => Math.round((window as any).tones));
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
const near = (page: Page) => page.locator('#group-music').evaluate(e => e.scrollIntoView({ block: 'start' }));
/** The tile of an instrument is in the middle of the window. What is in a tile out of view has no layout yet (content-visibility), so its cell is 18 to 25 px high there, and in WebKit scrollIntoViewIfNeeded of that cell does not bring the tile. The size of the tile itself is always true. */
const see = async (page: Page, part: string) => {
  await page.locator(`.played [data-cell="${part}"]`).evaluate(cell => (cell.getRootNode() as ShadowRoot).host.parentElement!.scrollIntoView({ block: 'center' }));
  await expect.poll(() => page.locator(`.played [data-cell="${part}"]`).evaluate(cell => { const r = cell.getBoundingClientRect(); return r.height > 60 && r.top >= 0 && r.bottom <= innerHeight; }), { message: `${part}: the tile is in view` }).toBe(true);
  // A tile that was out of view for a moment is reached right after the jump, left out of the next frame, and back in the one after it (docs/plans/tk-55/README.md). So first the frames, and then the question if a finger reaches it
  await drawn(page);
  await expect.poll(() => page.locator(`.played [data-cell="${part}"]`).evaluate(cell => { const r = cell.getBoundingClientRect(); return cell.contains((cell.getRootNode() as ShadowRoot).elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), { message: `${part}: a finger reaches what is in the tile` }).toBe(true);
};
const fields = (page: Page) => page.locator('.played [data-cell="handpan"] [data-el="field"]');
const ALL = ['handpan', 'touch-pad', 'harmony-pad', 'dial', 'fader', 'number-drag', 'step-grid', 'queued-switch', 'radar', 'bloom', 'strip', 'sphere', 'picked-card', 'thread', 'filter-rail', 'sphere-swap', 'task-cards', 'role-rows', 'facets', 'ladder', 'glossary', 'picture-dictionary', 'film', 'language', 'trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps'], PADS = ALL.slice(1, 3), DIALS = ALL.slice(3, 6);
/** What is dressed: the class of each instrument, in the order of the board. */
const dress = (page: Page) => page.locator('.played [data-cell] > :first-child').evaluateAll(all => all.map(p => p.matches('[data-place]') ? `${(p.getRootNode() as ShadowRoot).host?.getAttribute('data-wears')}: ${p.getAttribute('data-place')}` : p.className).join(' | ')); // what the base draws has no class: its place, and the look that its tile wears
/** The classes that a look puts on an instrument. What the base draws has none (AR-22.3): there the values of the theme say which look it is, and a test of its own asks for them. */
const drawnByBase = (look: string, name: string) => / data-place="/.test(JSON.parse(readFileSync(new URL(`site/${look}/look.json`, OUT), 'utf8')).instruments[name].html);
const classIn = (look: string, name: string) => drawnByBase(look, name) ? '' : JSON.parse(readFileSync(new URL(`site/${look}/look.json`, OUT), 'utf8')).instruments[name].html.match(/^<div (?:data-el="[\w-]+" )?class="([^"]*)"/)![1] as string;
/** As they stand on the board: in the group of their part, and there by its name (board_build.py, standing()). */
const lib = (file: string) => readFileSync(new URL(`../lib/${file}`, import.meta.url), 'utf8'), partOf = (name: string) => lib(`instruments/${name}.html`).match(/data-part="([\w-]+)"/)![1], groupOf = (name: string) => JSON.parse(lib(`instruments/${partOf(name)}.json`)).group as string;
const STAND = Object.keys(JSON.parse(lib('groups.json'))).flatMap(g => ALL.filter(name => groupOf(name) === g).sort((a, b) => partOf(a) < partOf(b) ? -1 : partOf(a) > partOf(b) ? 1 : 0));
/** An instrument of the board has its look. One that is not dressed yet has no class either, so what the base draws is known by its place. */
const dressed = (page: Page, look: string, name: string) => drawnByBase(look, name) ? expect(page.locator(`.played [data-cell="${name}"] > [data-place]`), `${look}, ${name}: dressed`).toHaveCount(1) : expect(page.locator(`.played [data-cell="${name}"] > :first-child`), `${look}, ${name}: dressed`).toHaveClass(classIn(look, name));
const dressOf = (look: string) => STAND.map(name => drawnByBase(look, name) ? `${look}: ${name}` : classIn(look, name)).join(' | ');
const surface = (page: Page, pad: string) => page.locator(`.played [data-cell="${pad}"] [data-el="surface"]`);
/** A finger on the middle of a pad: down, a little to the side, up. */
const press = async (page: Page, pad: string) => { await see(page, pad); const r = (await surface(page, pad).boundingBox())!; await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + 9, r.y + r.height / 2); await page.mouse.up(); };
/** Dots of ink on each canvas of the instruments that draw also out of view; a radar, a bloom, a strip and the ball draw when they come into it, and have tests of their own. */
const inkOn = (page: Page, where = '.played [data-cell]:not([data-cell="sphere"], [data-cell="sphere-swap"], [data-cell="radar"], [data-cell="bloom"], [data-cell="strip"]) canvas') => page.locator(where).evaluateAll(all => all.map(c => { const copy = new OffscreenCanvas((c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height).getContext('2d')!; copy.drawImage(c as HTMLCanvasElement, 0, 0); return copy.getImageData(0, 0, (c as HTMLCanvasElement).width, (c as HTMLCanvasElement).height).data.filter((v, i) => i % 4 === 3 && v > 40).length; }));

for (const width of [390, 1440]) test(`each look and mode dresses each tile, they play, and nothing moves, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(FILE);
  const place = () => page.evaluate(() => { const box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }; return { grid: box(document.getElementById('grid')!), names: [...document.querySelectorAll('.group')].map(box), played: [...document.querySelectorAll('.played')].map(box), under: box(document.getElementById('under')!).slice(0, 3), wide: document.documentElement.scrollWidth }; });
  const first = await place();
  expect(first.under[1]).toBeGreaterThanOrEqual(first.grid[1] + first.grid[3]);
  expect(first.names.length).toBeGreaterThan(first.played.length);
  await expect(page.getByRole('heading', { name: 'Music', exact: true })).toHaveCount(1);
  await near(page);
  await page.evaluate(() => { (window as any).live = () => [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).flatMap(d => d.shadowRoot ? [...d.shadowRoot.querySelectorAll('[data-el]')].filter(e => !e.parentElement!.closest('[data-el="results"], [data-el="groups"], [data-el="key"], [data-el="cards"], [data-el="beside"], [data-el="body"], [data-el="list"], [data-el="text"], [data-el="page"], [data-el="lines"], [data-el="steps"], [data-el="answer"]')) : []); (window as any).nodes = (window as any).live(); });
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page), look).toBe(dressOf(look));
    for (const mode of ['dark', 'light']) {
      if ((await page.locator('#mode').getAttribute('aria-pressed') === 'true') !== (mode === 'dark')) await page.locator('#mode').click();
      await expect(page.locator('.played').last()).toHaveAttribute('data-mode', mode);
    }
    // what is out of view waits for a moment, and the browser leaves it out: a place in it has no size until then
    await expect(page.locator('.played [data-cell][style*="hidden"]')).toHaveCount(0);
    await see(page, 'handpan');
    const seen = await page.locator('.played [data-cell="handpan"]').evaluate(cell => { const root = cell.getRootNode() as ShadowRoot, box = root.querySelector('[data-cell]')!.getBoundingClientRect(); return [...root.querySelectorAll('[data-el="field"]')].map(f => { const r = f.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return { name: f.textContent, inside: r.x >= box.x - 1 && r.right <= box.right + 1 && r.y >= box.y - 1 && r.bottom <= box.bottom + 1, finger: [[0, 0], [23, 0], [-23, 0], [0, 23], [0, -23]].every(([a, b]) => root.elementFromPoint(x + a, y + b)?.closest('[data-el="field"]') === f) }; }); });
    expect(seen, look).toEqual(NAMES.map(name => ({ name, inside: true, finger: true })));
    await fields(page).nth(4).click();
    await expect(fields(page).nth(4), look).toHaveAttribute('data-hit', 'hand');
    // each has its own root, and in it the styles of the look and of itself alone: a class of one pad is no rule for the other
    // (what is out of sight is dressed a moment later, and two looks can have one class for a tile: so it is asked again)
    // the sheets that all roots have are of the look. Beside them each has its own drawing, the last one before that of the page; and what the base draws has the names, the rules of the theme and the drawings of the parts that it holds, never the whole set
    // (a rule of which each data-part is a work-table is of its drawing: the theme names it beside others, in a rule for a part that is here)
    const own = () => page.locator('.played [data-cell]').evaluateAll(all => { const foreign = new Set<string>(), read = (s: CSSStyleSheet) => { const text = [...s.cssRules].map(r => r.cssText).join(''); if ([...s.cssRules].some(r => { const of = [...((r as CSSStyleRule).selectorText ?? '').matchAll(/\[data-part="([\w-]+)"\]/g)]; return of.length && of.every(([, part]) => part === 'work-table'); })) foreign.add(text); return text; }, own = all.map(c => (c.getRootNode() as ShadowRoot).adoptedStyleSheets.map(read)), shared = own[0].filter(s => own.every(o => o.includes(s))), hand = own.filter((_, i) => !all[i].querySelector('[data-place]')), base = own.filter(o => !hand.includes(o)); return [own.length, base.length, new Set(hand.map(o => o.length - shared.length)).size, new Set(own.map(o => o.at(-2))).size, base.every(o => o.length > shared.length + 1 && !o.some(s => !shared.includes(s) && foreign.has(s)))]; });
    await expect.poll(own, `${look}: one sheet of each is its own, the three layouts of the dial have one, and so do the four parts of the handbook, the four of a book and the five for reading`).toEqual(drawnByBase(look, 'dial') ? [29, 29, 0, 29, true] : [29, 0, 1, 17, true]); // what the base draws has a drawing for each of the 29, and nothing by hand is left
    for (const pad of PADS) {
      const found = await surface(page, pad).evaluate((s: HTMLElement) => {
        s.scrollIntoView({ block: 'center' }); // the bar of a phone lies over the foot of the page
        const root = s.getRootNode() as ShadowRoot, r = s.getBoundingClientRect(), box = s.closest('[data-cell]')!.getBoundingClientRect(), part = s.closest('[data-part]')!, q = (n: string) => part.querySelectorAll(`[data-el="${n}"]`);
        const send = (type: string, x: number, y: number) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 70, button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * y }));
        const at = [[0.5, 0.5], [0.05, 0.05], [0.95, 0.95]].every(([x, y]) => { const X = r.x + r.width * x, Y = r.y + r.height * y; return root.elementFromPoint(X, Y) === s; });
        send('pointerdown', 0.25, 0.5); send('pointermove', 0.5, 0.75);
        const down = q('finger').length + ' ' + part.querySelectorAll('[data-el="finger"][data-down]').length, hit = [...q('lane')].filter(l => l.hasAttribute('data-hit')).length;
        send('pointerup', 0.5, 0.75);
        return { inside: r.x >= box.x && r.right <= box.right && r.y >= box.y && r.bottom <= box.bottom, edge: Math.round(r.x - box.x), at, down, hit, x: +(q('x')[0] as HTMLInputElement).value, lanes: q('lane').length, left: part.hasAttribute('data-down') };
      });
      expect(found, `${look} ${pad}`).toEqual({ inside: true, edge: 12, at: true, down: '4 1', hit: pad === 'touch-pad' ? 0 : 1, x: 50, lanes: pad === 'touch-pad' ? 0 : 8, left: false });
    }
    for (const dial of DIALS) {
      const found = await surface(page, dial).evaluate((s: HTMLElement) => {
        s.scrollIntoView({ block: 'center' });
        const root = s.getRootNode() as ShadowRoot, r = s.getBoundingClientRect(), box = s.closest('[data-cell]')!.getBoundingClientRect(), part = s.closest('[data-part]') as HTMLElement, input = part.querySelector('[data-el="input"]') as HTMLInputElement, was = +input.value;
        const send = (type: string, y: number) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 72, button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 + y }));
        const at = [0.05, 0.5, 0.95].every(k => root.elementFromPoint(r.x + r.width * k, r.y + r.height * k) === s);
        send('pointerdown', 0); send('pointermove', -23); const down = part.hasAttribute('data-down'), more = +input.value > was; send('pointermove', -3); send('pointerup', -3);
        return { inside: r.x >= box.x && r.right <= box.right && r.y >= box.y && r.bottom <= box.bottom, large: Math.min(r.width, r.height) >= 48, at, down, more, back: Math.abs(+input.value - was) <= 1, left: part.hasAttribute('data-down') };
      });
      expect(found, `${look} ${dial}`).toEqual({ inside: true, large: true, at: true, down: true, more: true, back: true, left: false });
    }
    expect(await place(), `${look}: the page moved`).toEqual(first);
    await near(page);
  }
  expect(await page.evaluate(() => { const now = (window as any).live() as Element[], was = (window as any).nodes; return was.length > 40 && now.length === was.length && now.every((n, i) => was.includes(n)); }), 'the live nodes are the same').toBe(true);
});

test('a look draws on the tile again after a change of look and of mode: the picture is not the old one, and it is not empty', async ({ page }) => {
  await page.goto(`${FILE}?theme=rdr&mode=dark`);
  await near(page);
  const inks = () => page.locator('.played [data-cell="handpan"] canvas').evaluate((c: HTMLCanvasElement) => { const copy = new OffscreenCanvas(c.width, c.height).getContext('2d', { willReadFrequently: true })!; copy.drawImage(c, 0, 0); const d = copy.getImageData(0, 0, c.width, c.height).data; let light = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; light += d[i] + d[i + 1] + d[i + 2]; } return { n, light: n && light / n / 3 }; });
  await expect.poll(async () => (await inks()).n).toBeGreaterThan(50);
  const dark = await inks();
  await page.locator('#mode').click();
  // the ground of a place is drawn too, so the most of it goes from dark to light
  await expect.poll(async () => (await inks()).light).toBeGreaterThan(dark.light + 100);
  await expect.poll(async () => (await inkOn(page)).filter(n => n > 50).length, 'the handpan and the harmony pad; the touch pad draws only a finger').toBe(2);
  await theme(page, 'esc').click();
  // each look draws these three on a canvas. That of the base comes with its first picture, so each is seen first
  for (const part of ['radar', 'bloom', 'strip']) { await see(page, part); await expect(page.locator(`.played [data-cell="${part}"] canvas`), part).toHaveCount(1); }
  await expect(page.locator('.played canvas:not([data-el="ball"])'), 'and no other one').toHaveCount(3);
  await see(page, 'handpan');
  await theme(page, 'rdr').click(); // back from a look with no canvas on the handpan
  await expect.poll(async () => (await inks()).n).toBeGreaterThan(50);
});

test('near but not in view while the looks change fast: a look that draws on a canvas is all there when a person comes to it', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const last of ['scifi', 'rdr', 'portfolio', 'rcl']) { // looks that draw on a canvas
    await page.goto(FILE);
    for (const look of [...LOOKS, last]) await theme(page, look).evaluate((el: HTMLElement) => el.click());
    await drawnAfter(page, 100);
    await near(page);
    await expect.poll(() => dress(page), last).toBe(dressOf(last));
    // the touch pads of rdr and of the portfolio draw on their canvas only under a finger
    await expect.poll(async () => { const all = await inkOn(page); return [all.length > 0, all.filter(n => n > 400).length >= all.length - +['rdr', 'portfolio'].includes(last)]; }, { message: `${last}: a canvas is empty` }).toEqual([!drawnByBase(last, 'handpan'), true]); // the base has no canvas on the pads and the handpan: CSS draws them. Those that it has are asked in the next line
    for (const part of ['radar', 'bloom', 'strip', 'sphere-swap']) { await see(page, part); await expect.poll(async () => (await inkOn(page, `.played [data-cell="${part}"] canvas`))[0], { message: `${last}: the ${part} is empty` }).toBeGreaterThan(300); }
  }
});

test('out of sight the instrument costs a change of look nothing; it is in the look of the page when a person comes to it', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc`);
  await drawnAfter(page, 300);
  await page.locator('.played').evaluateAll(all => { (window as any).writes = 0; for (const host of all) for (const at of [host.shadowRoot!, ...[...host.shadowRoot!.querySelectorAll('div')].flatMap(d => d.shadowRoot ?? [])]) new MutationObserver(l => { (window as any).writes += l.length; }).observe(at, { subtree: true, childList: true, attributes: true }); });
  for (const look of ['ram', 'scifi', 'rlx']) { await theme(page, look).click(); await expect(theme(page, look)).toBeChecked(); }
  expect(await page.evaluate(() => (window as any).writes)).toBe(0);
  await near(page);
  await expect.poll(() => dress(page)).toBe(dressOf('rlx'));
});

test('sound: off until a person turns it on, one sound for the page with a switch in each group that sounds, and one in the view of all looks', async ({ page }) => {
  await ear(page);
  await page.goto(`${FILE}?theme=ram`);
  await near(page);
  const buttons = page.getByRole('button', { name: 'Sound', exact: true }), button = buttons.last();
  await expect(buttons).toHaveCount(2);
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
  // the pads have the same switch: a voice for each finger, as long as it is down
  await page.keyboard.press('Escape');
  const starts = () => page.evaluate(() => Math.round((window as any).tones * 6));
  const before = await starts();
  for (const pad of PADS) await press(page, pad);
  expect(await starts(), 'off: a finger on a pad makes no sound').toBe(before);
  await button.click();
  await press(page, 'touch-pad');
  expect(await starts(), 'a chord of four notes').toBe(before + 8);
  await press(page, 'harmony-pad');
  expect(await starts(), 'one note').toBe(before + 10);
  await press(page, 'dial');
  expect(await starts(), 'a dial that goes to the side says nothing').toBe(before + 10)
  await see(page, 'dial');
  const r = (await surface(page, 'dial').boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2 - 30); await page.mouse.up();
  expect(await starts(), 'a dial that turns: one tone').toBe(before + 16);
});

test('a tile that the browser leaves out for some frames after a jump: the press waits, and the pad sounds', async ({ page }) => {
  await ear(page);
  await page.goto(`${FILE}?theme=ram`);
  await near(page);
  await page.getByRole('button', { name: 'Sound', exact: true }).last().click();
  // Chromium does it by itself for one frame, one frame after the jump, when the tile was out of view for a moment: its size is there, and a press lands on the tile alone (docs/plans/tk-55/window.mjs). Here it is 20 frames, so it comes each time. This holds the question of see(), and not its two frames: why they are needed is seen in window.mjs alone
  await page.evaluate(() => { const jump = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (to) { jump.call(this, to); const tile = (this as HTMLElement).style; let n = 0; const next = () => { tile.contentVisibility = ++n < 20 ? 'hidden' : 'auto'; if (n < 20) requestAnimationFrame(next); }; requestAnimationFrame(next); }; });
  await press(page, 'touch-pad');
  expect(await page.evaluate(() => Math.round((window as any).tones * 6)), 'a chord of four notes').toBe(8);
});

test('the handpan in all looks: each tile is its look and plays, one mode for all, and the way back', async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: 'Handpan in all looks' }).click();
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  await expect(page.locator('#compare-list > li > .one [data-part="handpan"]')).toHaveCount(LOOKS.length);
  expect(new URL(page.url()).searchParams.get('part')).toBe('handpan');
  await expect(page.locator('.played').last()).toBeHidden();
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), part = root.querySelector('[data-part]')!; return { dress: part.className, names: [...root.querySelectorAll('[data-el="field"]')].map(f => f.textContent), inside: [...root.querySelectorAll('[data-el="field"]')].every(f => { const r = f.getBoundingClientRect(); return Math.min(r.width, r.height) >= 48 && r.x >= box.x - 1 && r.right <= box.right + 1 && r.y >= box.y - 1 && r.bottom <= box.bottom + 1; }) }; }));
  expect(tiles).toEqual(LOOKS.map(look => ({ dress: classIn(look, 'handpan'), names: NAMES, inside: true })));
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
  await expect(page.locator('.played').last()).toBeInViewport();
});

for (const width of [390, 1440]) test(`dial, fader and number share the place of a large tile at ${width} px: two beside each other, the number under them`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(FILE);
  await near(page);
  const at = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).filter(d => d.shadowRoot).map(d => { const r = d.getBoundingClientRect(); return [d.shadowRoot!.querySelector<HTMLElement>('[data-cell]')!.dataset.cell, { x: r.x, right: r.right, y: r.y, low: r.bottom, wide: r.width }]; })));
  const { dial, fader, 'number-drag': number, 'step-grid': large } = at;
  expect([dial.y, dial.wide]).toEqual([fader.y, fader.wide]);
  expect(fader.x).toBeGreaterThan(dial.right);
  expect(number.y).toBeGreaterThan(dial.low);
  expect([number.x, number.right]).toEqual([dial.x, fader.right]);
  expect(number.wide).toBeCloseTo(large.wide, 0);
});

for (const width of [390, 1440]) test(`from an address with a part, the way back stops at its tile, also from the foot of the list, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  for (const part of ['handpan', 'number-drag', 'queued-switch', 'strip']) {
    await page.goto(`${FILE}?part=${part}`);
    await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.keyboard.press('Escape');
    await expect(page.locator('.played').last()).toBeVisible();
    const seen = await page.locator(`.played [data-cell="${part}"]`).evaluate(cell => { const r = cell.getBoundingClientRect(), bar = document.getElementById('bar')!.getBoundingClientRect(), low = bar.top > 100; return { top: r.top >= (low ? 0 : bar.bottom - 1), foot: r.bottom <= (low ? bar.top : innerHeight) + 1 }; });
    expect(seen, part).toEqual({ top: true, foot: true });
  }
});

for (const [pad, name] of [['touch-pad', 'Touch pad'], ['harmony-pad', 'Harmony pad']]) test(`the ${name.toLowerCase()} in all looks: each tile is its look, with all its words, and plays alone; one mode for all, and the way back`, async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator('#compare-list > li > .one [data-part="touch-pad"]')).toHaveCount(LOOKS.length);
  expect(new URL(page.url()).searchParams.get('part')).toBe(pad);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), s = root.querySelector('[data-el="surface"]')!.getBoundingClientRect(), low = [...root.querySelectorAll('[data-el="lane"]')].map(l => l.getBoundingClientRect().height);
    return { dress: root.querySelector('[data-part]')!.className, words: [...root.querySelectorAll('[data-el$="-label"], [data-el="now"], [data-el="next"]')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left) /* as one reads them */.map(w => w.getBoundingClientRect().width > 4 ? w.textContent : 'not seen').join(), place: [s.x - box.x, s.y - box.y, s.width / box.width, s.height / box.height].map(v => Math.round(v * 100) / 100).join(), low: low.length ? Math.min(...low) >= 16 : true }; }));
  expect(tiles).toEqual(LOOKS.map(look => ({ dress: classIn(look, pad), words: pad === 'touch-pad' ? 'Edge,Tone' : 'D,A', place: tiles[0].place, low: true })));
  const third = page.locator('#compare-list > li').nth(3), s = third.locator('[data-el="surface"]');
  await s.scrollIntoViewIfNeeded();
  const r = (await s.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down();
  expect(await page.locator('#compare-list > li').evaluateAll(all => all.flatMap((li, i) => li.querySelector('.one')!.shadowRoot!.querySelector('[data-part][data-down]') ? [i] : []))).toEqual([3]);
  await page.mouse.up();
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeInViewport();
});

for (const [dial, name] of [['dial', 'Dial'], ['number-drag', 'Number drag'], ['fader', 'Fader']]) test(`the ${name.toLowerCase()} in all looks: each tile is its look, in one place, and turns alone; the fader has its meter; one mode for all, and the way back`, async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator('#compare-list > li > .one [data-part="dial"]')).toHaveCount(LOOKS.length);
  expect(new URL(page.url()).searchParams.get('part')).toBe(dial);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), part = root.querySelector('[data-part]')!, s = part.querySelector('[data-el="surface"]')!.getBoundingClientRect(), wide = part.getBoundingClientRect().width; return { dress: part.className, name: part.querySelector('[data-el="label"]')!.textContent, off: [Math.round(Math.abs((s.x + s.right) / 2 - (box.x + box.right) / 2) * 100 / wide), Math.round((s.y - box.y) * 25 / box.height)].join(), meter: part.querySelectorAll('[data-part="meter"]').length }; }));
  expect(tiles).toEqual(LOOKS.map(look => ({ dress: classIn(look, dial), name: { dial: 'Tone', 'number-drag': 'Tempo', fader: 'Bass' }[dial], off: tiles[0].off, meter: +(dial === 'fader') })));
  const third = page.locator('#compare-list > li').nth(3), s = third.locator('[data-el="surface"]'), values = () => page.locator('#compare-list > li').evaluateAll(all => all.map(li => +(li.querySelector('.one')!.shadowRoot!.querySelector('[data-el="input"]') as HTMLInputElement).value));
  await s.scrollIntoViewIfNeeded();
  const r = (await s.boundingBox())!, was = await values();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2 - 30);
  expect((await values()).flatMap((v, i) => v === was[i] ? [] : [i])).toEqual([3]);
  if (dial === 'fader') await expect.poll(() => third.locator('[data-part="meter"]').evaluate((m: HTMLElement) => +m.style.getPropertyValue('--peak'))).toBeGreaterThan(0.5);
  await page.mouse.up();
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

for (const [part, name, count] of [['step-grid', 'Step grid', 24], ['queued-switch', 'Queued switch', 4]] as const) test(`the ${name.toLowerCase()} in all looks: each tile is its look, in one place, with targets of 44 px, and plays alone; one mode for all, and the way back`, async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), hit = [...root.querySelectorAll('[data-el="step"], [data-el="switch"]')].map(s => s.getBoundingClientRect()); return { dress: root.querySelector('[data-part]')!.className, count: hit.length, large: hit.every(r => Math.min(r.width, r.height) >= 43.9), inside: hit.every(r => r.x >= box.x && r.right <= box.right && r.y >= box.y && r.bottom <= box.bottom), place: hit.flatMap(r => [(r.x - box.x) * 100 / box.width, (r.y - box.y) * 100 / box.height]) }; }));
  expect(tiles.map(({ place, ...rest }) => rest)).toEqual(LOOKS.map(look => ({ dress: classIn(look, part), count, large: true, inside: true })));
  for (const [i, { place }] of tiles.entries()) expect(Math.max(...place.map((v, k) => Math.abs(v - tiles[0].place[k]))), `${LOOKS[i]}: one layout to 2 %`).toBeLessThan(2);
  const states = () => page.locator('#compare-list > li').evaluateAll(all => all.map(li => { const s = li.querySelector('.one')!.shadowRoot!.querySelectorAll('[data-el="step"], [data-el="switch"]')[1]; return `${s.getAttribute('aria-pressed')} ${s.parentElement!.getAttribute('data-waiting')}`; })), was = await states();
  await page.locator('#compare-list > li').nth(3).locator('[data-el="step"], [data-el="switch"]').nth(1).click();
  expect((await states()).flatMap((v, i) => v === was[i] ? [] : [i])).toEqual([3]);
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

test('the ball and the thread have the garden of the page in each look: the ball is drawn when one comes to it, and again after a change of the mode; a choice and an open year stay in a change of look', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=rcl&mode=light`);
  await near(page);
  // Playwright's own scroll leaves a tile where it is that WebKit has left out of the page: it stood 2,500 px under the screen
  const to = (tile: typeof ball) => tile.evaluate(e => e.scrollIntoView({ block: 'center' }));
  const ball = page.locator('.played [data-cell="sphere"]'), thread = page.locator('.played [data-cell="thread"]'), light = () => ball.locator('canvas').evaluate((c: HTMLCanvasElement) => { if (!c.width) return { ink: 0, light: 0 }; const copy = new OffscreenCanvas(c.width, c.height).getContext('2d')!; copy.drawImage(c, 0, 0); const d = copy.getImageData(0, 0, c.width, c.height).data; let ink = 0, sum = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { ink++; sum += d[i] + d[i + 1] + d[i + 2]; } return { ink, light: ink && sum / ink / 3 }; });
  await to(ball);
  await expect.poll(() => ball.evaluate(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), 'the tile is in view').toBe(true);
  // when it is red it says how far it came: dressed by the page, filled, measured, drawn
  await expect.poll(async () => ({ ...await ball.evaluate(c => ({ dressed: !!c.querySelector('[data-part]')!.className || !!c.querySelector(':scope > [data-place]') /* by the base */, filled: c.querySelectorAll('[data-group]').length, measured: c.querySelector('canvas')!.width !== 300 })), drawn: (await light()).ink > 400 })).toEqual({ dressed: true, filled: 5, measured: true, drawn: true });
  const day = await light();
  await page.locator('#mode').click();
  await expect.poll(async () => Math.abs((await light()).light - day.light)).toBeGreaterThan(40); // the ball of the base is seen through, so what counts is its points, and the colours of the groups are there by day and by night. A canvas that is not drawn again gives 0
  await ball.locator('[data-el="list"]').evaluate((l: HTMLElement) => (l.children[3] as HTMLElement).click());
  const name = await ball.locator('[data-el="title"]').textContent();
  await to(thread);
  await thread.locator('[data-open]').nth(1).click();
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page), look).toBe(dressOf(look));
    expect(await ball.locator('[data-el="title"]').textContent(), look).toBe(name);
    expect(await ball.locator('[data-group]').count(), look).toBe(5);
    await expect(thread.locator('[data-open]').nth(1), look).toHaveAttribute('aria-expanded', 'true');
    await to(ball);
    await expect.poll(async () => (await light()).ink, look).toBeGreaterThan(400);
  }
});
test('in the frame of a change of look the browser works out the years in view alone, and nothing moves; after it each can be found again. With the focus in the list none is left out', async ({ page }) => {
  await page.goto(`${FILE}?theme=rcl&mode=dark`);
  const thread = page.locator('.played [data-cell="thread"]');
  await see(page, 'thread');
  await thread.evaluate(cell => { cell.querySelector('[data-el="years"]')!.scrollTop = 1200; });
  // the tap and the questions stand in one task, and in the one after the frame: no clock is asked
  const change = (look: string) => thread.evaluate(async (cell, look) => {
    const box = cell.querySelector('[data-el="years"]')!, rows = () => { const b = box.getBoundingClientRect(); return [...box.children].map(r => { const q = r.getBoundingClientRect(); return `${q.top < b.bottom && q.bottom > b.top ? 'in' : 'out'} ${getComputedStyle(r).contentVisibility}`; }); }, place = () => [box.scrollTop, box.scrollHeight], before = place();
    document.querySelector<HTMLElement>(`#themes [value="${look}"]`)!.click();
    const now = rows(), during = place();
    await new Promise<void>(done => requestAnimationFrame(() => setTimeout(() => setTimeout(done))));
    return { now, before, during, after: place(), later: rows() };
  }, look);
  // a year that was never drawn has a guessed height, and its real one some frames after it is told that it is near: that is the scroll and no change of look. So the list stands still first, for ten frames and by no clock
  await expect.poll(() => thread.evaluate(async cell => {
    const box = cell.querySelector('[data-el="years"]')!, high = box.scrollHeight;
    for (let i = 0; i < 10; i++) { await new Promise(done => requestAnimationFrame(() => setTimeout(done))); if (box.scrollHeight !== high) return false; }
    return cell.querySelectorAll('[data-view="in"]').length === 4 && !(cell.querySelector('[data-year]') as HTMLElement).matches('[data-view="in"]');
  }), process.env.UI_WEBKIT ? { timeout: 15_000 } : {}).toBe(true); // ten frames that stand still, and more than once: in WebKit on GitHub that took longer than 5 s
  const { now, before, during, after, later } = await change('minimal');
  expect([...new Set(now)].sort()).toEqual(['in visible', 'out hidden']);
  expect(now.filter(r => r === 'in visible')).toHaveLength(4);
  expect([during, after], 'the same place, as high').toEqual([before, before]);
  expect([...new Set(later)].sort(), 'after the frame').toEqual(['in visible', 'out auto']);
  await thread.locator('[data-open]').last().evaluate((e: HTMLElement) => e.focus({ preventScroll: true }));
  expect((await change('rcl')).now.filter(r => r.includes('hidden')), 'with the focus in it').toEqual([]);
});
for (const width of [390, 1440]) test(`a year of the thread is held as high as it is drawn, in each look, also dense, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(`${FILE}?theme=rcl&mode=dark`);
  const thread = page.locator('.played [data-cell="thread"]');
  for (const look of LOOKS) for (const size of ['', 'dense']) {
    const wrong = await thread.evaluate(async (cell, { look, size }) => {
      const host = (cell.getRootNode() as ShadowRoot).host as HTMLElement, high = (r: HTMLElement, style: object) => { Object.assign(r.style, style); const { height } = r.getBoundingClientRect(); r.style.containIntrinsicSize = r.style.contentVisibility = ''; return height; };
      if (size) host.dataset.size = size; else delete host.dataset.size;
      // the years come when the tile is near, what is in a tile out of view has no height, and the page above can still grow after a scroll: it is brought into view until its years are drawn
      let rows: HTMLElement[] = [];
      for (let i = 0; i < 100 && !rows[0]?.checkVisibility({ contentVisibilityAuto: true } as any); i++) { host.parentElement!.scrollIntoView({ block: 'center' }); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); rows = [...cell.querySelectorAll<HTMLElement>('[data-el="years"] > li')]; }
      const on = document.querySelector<HTMLElement>(`#themes [value="${look}"]`)!; if (on.ariaChecked !== 'true') on.click();
      // without `auto`: what the browser remembers of a year that was seen does not count here
      const held = rows.map(r => high(r, { containIntrinsicSize: getComputedStyle(r).containIntrinsicBlockSize.replace('auto ', ''), contentVisibility: 'hidden' })), drawn = rows.map(r => high(r, { contentVisibility: 'visible' }));
      if (!rows.length || drawn.some(high => high < 90)) return ['the tile is not drawn'];
      return rows.flatMap((r, i) => held[i] === drawn[i] ? [] : [`${r.dataset.year ?? 'silence'}: ${held[i]}, drawn ${drawn[i]}`]);
    }, { look, size });
    expect.soft(wrong, `${look} ${size}`).toEqual([]);
  }
});
test('what the base draws has the values of its own theme, in each look with a theme and in each part', async ({ page }) => {
  const NAMES = ['--a-ink', '--a-over', '--a-accent', '--a-font', '--a-corner-control'], seen: Record<string, string> = {}; let looked = 0;
  for (const look of LOOKS.filter(l => drawnByBase(l, 'dial'))) {
    await openLook(page, look, 'light', { few: true }); await near(page); const got: { part: string, value: string }[] = [];
    for (const part of Object.keys(JSON.parse(readFileSync(new URL(`site/${look}/look.json`, OUT), 'utf8')).instruments).filter(p => drawnByBase(look, p))) {
      const box = page.locator(`.played [data-cell="${part}"] > [data-place]`); await see(page, part); await expect(box, `${look}, ${part}: dressed`).toHaveCount(1);
      got.push({ part, value: await box.evaluate((e, NAMES) => NAMES.map(n => getComputedStyle(e).getPropertyValue(n)).join('|'), NAMES) });
    }
    expect(new Set(got.map(g => g.value)).size, `${look}: one theme on all of them`).toBe(1); expect(got[0].value, look).not.toMatch(/^\||\|\||\|$/); seen[look] = got[0].value; looked += got.length;
  }
  expect(looked).toBe(7 * 29); expect(new Set(Object.values(seen)).size, JSON.stringify(seen)).toBe(7);
});
test('a day of the thread is one row of 44 px and its words are in the middle of it, and choosing it moves nothing: the tiles of the board are data-item too', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const look of LOOKS) {
    await openLook(page, look, 'dark', { few: true });
    await near(page);
    const thread = page.locator('.played [data-cell="thread"]');
    await thread.evaluate(e => e.scrollIntoView({ block: 'center' }));
    await thread.locator('[data-open]').nth(1).click();
    const day = thread.locator('[data-item]').first(), of = () => day.evaluate(e => { const r = e.getBoundingClientRect(), w = e.querySelector('[data-name]')!.getBoundingClientRect(), s = getComputedStyle(e); return { high: r.height, off: Math.abs(w.y + w.height / 2 - r.y - r.height / 2), contain: s.contain, rows: s.gridTemplateRows.split(' ').length }; });
    await expect(day, look).toBeAttached();
    const was = await of();
    expect(was, look).toMatchObject({ contain: 'none', rows: 1 });
    expect(was.off, `${look}: the words are in the middle`).toBeLessThan(3);
    expect(was.high, look).toBeGreaterThanOrEqual(44);
    await day.evaluate((e: HTMLElement) => e.click());
    await expect(day, look).toHaveAttribute('aria-current', 'true');
    expect((await of()).high, `${look}: the chosen one is as high`).toBe(was.high);
  }
});
test('in a large tile the dial is 240 px and the number 144 px high, in each look, and both are in the tile with their words', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const look of LOOKS) {
    await openLook(page, look, 'dark', { few: true });
    await near(page);
    // on the board the dial, the fader and the number share one large tile, so each has a small one there: here they get a tile as an app can give it
    await page.locator('.played [data-cell="dial"], .played [data-cell="number-drag"]').evaluateAll(all => { for (const c of all as HTMLElement[]) Object.assign(c.style, { width: '360px', height: '380px' }); });
    for (const [part, high] of [['dial', 240], ['number-drag', 144]] as const) {
      const of = () => page.locator(`.played [data-cell="${part}"]`).evaluate(c => { const t = c.getBoundingClientRect(), of = (n: string) => c.querySelector(`[data-el="${n}"]`)!.getBoundingClientRect(), s = of('surface'), name = of('label'); return { high: Math.round(s.height), foot: t.bottom - s.bottom, head: name.top - t.top, apart: s.top - name.bottom }; });
      // the tile is there before its look is on it
      await expect.poll(async () => (await of()).high, `${look} ${part}`).toBe(high);
      const found = await of();
      expect(Math.min(found.foot, found.head), `${look} ${part}: in the tile`).toBeGreaterThan(0);
      expect(found.apart, `${look} ${part}: the name is over it`).toBeGreaterThanOrEqual(-1);
    }
  }
});
for (const [part, name] of [['sphere', 'Sphere'], ['thread', 'Thread']] as const) test(`the ${part} in all looks: each tile is its look, with its data, at one place, and works alone; one mode for all, and the way back`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), hit = [...root.querySelectorAll('[data-group], [data-open]')].map(s => s.getBoundingClientRect()), first = root.querySelector('[data-el="stage"], [data-disc]')!.getBoundingClientRect(); return { dress: root.querySelector('[data-part]')!.className, count: hit.length, large: hit.every(r => Math.min(r.width, r.height) >= 43.9), place: [first.x - box.x, first.y - box.y] }; }));
  expect(tiles.map(({ place, ...rest }) => rest)).toEqual(LOOKS.map(look => ({ dress: classIn(look, part), count: tiles[0].count, large: true })));
  expect(tiles[0].count).toBeGreaterThanOrEqual(5);
  for (const [i, { place }] of tiles.entries()) expect(Math.max(...place.map((v, k) => Math.abs(v - tiles[0].place[k]))), LOOKS[i]).toBeLessThanOrEqual(7);
  await page.locator('#compare-list > li').nth(3).locator('[data-group], [data-open]').nth(1).click();
  const states = await page.locator('#compare-list > li').evaluateAll(all => all.map(li => { const b = li.querySelector('.one')!.shadowRoot!.querySelectorAll('[data-group], [data-open]')[1]; return b.getAttribute('aria-pressed') ?? b.getAttribute('aria-expanded'); }));
  expect(states.flatMap((v, i) => v === states[0] ? [] : [i])).toEqual([3]);
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

test('the parts of the handbook: a card, a stage and a choice stay in a change of look, the filter shows its tasks, and its sheet is over the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  const cell = (name: string) => page.locator(`.played [data-cell="${name}"]`), facets = cell('facets');
  await cell('task-cards').locator('[data-card="soup"] > details > summary').click();
  await cell('ladder').locator('[data-stage="wheel"] > details > summary').click();
  await facets.locator('[data-el="opener"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-sheet-open', '');
  expect(await facets.locator('dialog').evaluate(d => { const r = d.getBoundingClientRect(); return [Math.round(r.bottom), r.width >= Math.min(560, innerWidth) - 1]; }), 'at the foot of the screen, and not of its tile').toEqual([844, true]);
  await facets.locator('[data-group="kind"] [value="mend"]').click();
  await facets.locator('[data-el="close"]').click();
  await expect(facets.locator('dialog')).toBeHidden();
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page), look).toBe(dressOf(look));
    expect(await cell('task-cards').locator('details[data-part][open]').evaluateAll(all => all.map(d => (d.parentElement as HTMLElement).dataset.card).filter(Boolean)), look).toEqual(['soup', 'belt']);
    await expect(cell('ladder').locator('[data-stage="wheel"] > details'), look).toHaveAttribute('open', '');
    await expect(facets.locator('[data-card]:not([hidden])'), look).toHaveCount(3);
    await expect(facets.locator('[data-el="left"]'), look).toHaveText('3 of 16 tasks');
    expect(await facets.locator('dialog > [data-el="groups"] [value="mend"]').getAttribute('aria-pressed'), look).toBe('true');
  }
});
for (const [part, name, first] of [['task-cards', 'Task cards', '[data-card] > details > summary'], ['role-rows', 'Role rows', '[data-row]'], ['facets', 'Facets', '[data-el="opener"]'], ['ladder', 'Ladder', '[data-stage] > details > summary']] as const) test(`${part} in all looks: each tile is its look, with its data, at one place, and works alone; one mode for all, and the way back`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-el="${part}"][data-part="${part}"]${part === 'task-cards' ? ':is(.tk, [data-place] > *)' : ''}`)).toHaveCount(LOOKS.length);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll((all, first) => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), at = [...root.querySelectorAll(first)].filter(x => x.checkVisibility()), r = at[0].getBoundingClientRect(); return { dress: root.querySelector('[data-part]')!.className, count: at.length, place: [r.x - box.x, r.y - box.y] }; }), first);
  expect(tiles.map(({ place, ...rest }) => rest)).toEqual(LOOKS.map(look => ({ dress: classIn(look, part), count: tiles[0].count })));
  for (const [i, { place }] of tiles.entries()) if (part !== 'ladder') expect(Math.max(...place.map((v, k) => Math.abs(v - tiles[0].place[k]))), LOOKS[i]).toBeLessThanOrEqual(8);
  await page.locator('#compare-list > li').nth(3).locator(part === 'role-rows' ? '[data-key] > summary' : first).first().click();
  const open = await page.locator('#compare-list > li').evaluateAll(all => all.map(li => li.querySelector('.one')!.shadowRoot!.querySelectorAll('[data-key][open], [data-stage] > [open], dialog[open], [data-card="soup"] > [open]').length));
  expect(open.flatMap((n, i) => n ? [i] : [])).toEqual([3]);
  if (part === 'facets') await page.keyboard.press('Escape');
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

test('the parts for reading: the page that is read, the words, the lines and the steps stay in a change of look, and the source is over the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  // Playwright's own scroll leaves a tile where it is that WebKit has left out of the page
  const cell = (name: string) => page.locator(`.played [data-cell="${name}"]`), to = (name: string) => cell(name).evaluate(e => e.scrollIntoView({ block: 'center' }));
  await expect(cell('trail-reader').locator('aside')).toHaveAttribute('data-at', 'bread');
  expect(await page.evaluate(() => { let at: any = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; return at?.tagName; }), 'a page that is open from the start takes no focus').toBe('BODY');
  await to('trail-reader'); await cell('trail-reader').locator('[data-el="link"]').first().click();
  await to('find-all'); await cell('find-all').locator('[data-el="input"]').fill('rui'); await expect(cell('find-all').locator('[data-el="row"]')).toHaveCount(1);
  await to('line-in-place'); await cell('line-in-place').locator('[data-el="more"]').click();
  await to('cited-answer'); await cell('cited-answer').locator('[data-el="mark"]').nth(1).click();
  await expect(page.locator('html')).toHaveAttribute('data-sheet-open', '');
  expect(await cell('cited-answer').locator('dialog').evaluate(d => { const r = d.getBoundingClientRect(); return [Math.round(r.bottom), r.width >= Math.min(560, innerWidth) - 1]; }), 'at the foot of the screen, and not of its tile').toEqual([844, true]);
  await page.keyboard.press('Escape'); await expect(cell('cited-answer').locator('dialog')).toBeHidden();
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page), look).toBe(dressOf(look));
    await expect(cell('trail-reader').getByRole('heading'), look).toHaveText('Leaven');
    await expect(cell('trail-reader').locator('[data-el="back"]'), look).toHaveAttribute('aria-disabled', 'false');
    await expect(cell('find-all').locator('[data-el="input"]'), look).toHaveValue('rui'); await expect(cell('find-all').locator('[data-el="row"]'), look).toHaveCount(1);
    await expect(cell('line-in-place').locator('[data-el="line"]'), look).toHaveCount(27);
    await expect(cell('cited-answer').locator('[data-el="mark"]'), look).toHaveCount(5);
    await expect(cell('work-steps').locator('[data-step]'), look).toHaveCount(4);
  }
});
for (const [part, name, first, change] of [['trail-reader', 'Trail reader', '[data-page]', '[data-el="link"]'], ['find-all', 'Find all', '[data-el="input"]', '[data-el="row"]'], ['cited-answer', 'Cited answer', '[data-el="text"]', '[data-el="mark"]'], ['line-in-place', 'Line in place', '[data-el="more"]', '[data-el="more"]'], ['work-steps', 'Work steps', 'summary', 'summary']] as const) test(`${part} in all looks: each tile is its look, with its data, at one place, and works alone; one mode for all, and the way back`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll((all, first) => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(), at = [...root.querySelectorAll(first)].filter(x => x.checkVisibility()), r = at[0].getBoundingClientRect(); return { dress: root.querySelector('[data-cell]')!.firstElementChild!.className, count: at.length, place: [r.x - box.x, r.y - box.y] }; }), first);
  expect(tiles.map(({ place, ...rest }) => rest)).toEqual(LOOKS.map(look => ({ dress: classIn(look, part), count: tiles[0].count })));
  for (const [i, { place }] of tiles.entries()) expect(Math.max(...place.map((v, k) => Math.abs(v - tiles[0].place[k]))), LOOKS[i]).toBeLessThanOrEqual(8);
  // what a tile says of itself, so that the one that changed is found
  const now = () => page.locator('#compare-list > li').evaluateAll(all => all.map(li => { const r = li.querySelector('.one')!.shadowRoot!; return [r.querySelector('[data-at]')?.getAttribute('data-at'), r.querySelectorAll('[data-el="row"][aria-current]').length, r.querySelector('dialog')?.open, r.querySelectorAll('[data-el="line"]').length, r.querySelector('[data-el="fold"]')?.hasAttribute('open')].join(); }));
  const was = await now();
  expect(new Set(was).size).toBe(1);
  await page.locator('#compare-list > li').nth(3).locator(change).first().click();
  await expect.poll(async () => (await now()).flatMap((v, i) => v === was[i] ? [] : [i])).toEqual([3]);
  if (part === 'cited-answer') await page.keyboard.press('Escape');
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.locator('#compare-close').focus(); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

for (const safari of [false, true]) test(`${safari ? 'with no moveBefore, as in Safari: ' : ''}a change of look costs only what one sees: a tile out of view or behind the bar waits, and is left out by the browser; its copies are seen; with the focus in it, it stays`, async ({ page }) => {
  if (safari) await page.addInitScript(() => { delete (Element.prototype as any).moveBefore; });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  await near(page);
  await expect.poll(() => dress(page)).toBe(dressOf('esc'));
  const cells = page.locator('.played [data-cell]'), waits = () => cells.evaluateAll(all => all.filter(c => getComputedStyle(c).contentVisibility === 'hidden').map(c => (c as HTMLElement).dataset.cell));
  // the tiles wait for 300 ms only, and a slow machine needs longer for one frame: the tap and the question are one task of the page, so nothing ends the wait between them
  const wear = (look: string) => cells.evaluateAll((all, look) => {
    const bar = document.getElementById('bar')!.getBoundingClientRect().top, seen = all.filter(c => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < bar; });
    document.querySelector<HTMLElement>(`#themes [value="${look}"]`)!.click();
    return { wait: all.filter(c => getComputedStyle(c).contentVisibility === 'hidden').map(c => (c as HTMLElement).dataset.cell), seen: seen.map(c => (c as HTMLElement).dataset.cell) };
  }, look);
  // the browser tells the observers of a page in the order in which they were made: when this one, made after that of the page, knows the tiles that one sees, the page knows them too. A new one for each
  // question is not enough: WebKit gives it its first answer some frames before it tells the others what a scroll has changed
  await cells.evaluateAll(all => { const known = (window as any).known = new Set<Element>(), eye = new IntersectionObserver(list => { for (const e of list) known[e.isIntersecting ? 'add' : 'delete'](e.target); }, { rootMargin: '0px 0px -100px' }); for (const c of all) eye.observe((c.getRootNode() as ShadowRoot).host); });
  const told = () => page.waitForFunction(() => { const { known } = window as any, low = innerHeight - 101; return [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).filter(d => { if (!d.shadowRoot) return false; const r = d.getBoundingClientRect(); return r.height > 0 && r.bottom > 1 && r.top < low; }).every(d => known.has(d)); });
  // the cards of tasks are the last tile that one sees: the next one, which is as wide, begins 24 px under the edge of the bar, so it is in the window and behind the bar. Over it the tiles go away at the top edge
  const next = await cells.evaluateAll(all => { const i = all.findIndex(c => (c as HTMLElement).dataset.cell === 'task-cards'), top = all[i].getBoundingClientRect().bottom, under = all.find(c => c.getBoundingClientRect().top >= top)!, bar = document.getElementById('bar')!.getBoundingClientRect().top; scrollBy(0, under.getBoundingClientRect().top - bar - 24); return { name: (under as HTMLElement).dataset.cell, top: under.getBoundingClientRect().top < innerHeight }; });
  expect(next.top, 'the next tile is in the window, behind the bar').toBe(true);
  await told();
  const first = await wear('ram');
  expect(first.seen).toContain('task-cards');
  // a tile may be dressed a tenth of the window before it is seen, at the top; behind the bar none is
  expect(first.wait).toContain(next.name);
  expect(first.wait.filter(name => first.seen.includes(name)), 'what one sees does not wait').toEqual([]);
  expect(first.wait.length).toBeGreaterThan(ALL.length - 6);
  await expect.poll(waits).toEqual([]);
  await expect.poll(() => dress(page)).toBe(dressOf('ram'));
  // the tile of the ladder keeps the focus of a person who changes the look with a key
  await page.locator('.played [data-cell="ladder"] summary').first().evaluate((e: HTMLElement) => e.focus({ preventScroll: true }));
  await told();
  const second = (await wear('rcl')).wait;
  expect(second).not.toContain('ladder');
  expect(second, 'the others wait').toContain('dial');
  await expect.poll(waits).toEqual([]);
  expect(await page.locator('.played [data-cell="ladder"]').evaluate(e => (e.getRootNode() as ShadowRoot).activeElement?.tagName)).toBe('SUMMARY');
  // in one moment a change of look, and a tile that waits in all looks
  await page.evaluate(() => { document.querySelector<HTMLElement>('#themes [value="wado"]')!.click(); [...document.querySelectorAll<HTMLElement>('button')].find(b => /^Dial in all looks/.test(b.getAttribute('aria-label') ?? b.textContent!))!.click(); });
  await expect(page.locator('#compare-list > li > .one [data-part="dial"]')).toHaveCount(LOOKS.length);
  expect(await page.locator('#compare-list > li > .one').evaluateAll(all => all.filter(e => getComputedStyle(e.shadowRoot!.querySelector('[data-cell]')!).contentVisibility === 'hidden').length)).toBe(0);
});

const DOES: Record<string, { tap: (at: ReturnType<Page['locator']>) => Promise<void>; says: string }> = {
  glossary: { tap: at => at.locator('[data-el="search"]').fill('kick'), says: '[data-el="left"]' }, 'picture-dictionary': { tap: at => at.locator('[data-el="search"]').fill('lamp'), says: '[data-el="left"]' },
  film: { tap: at => at.locator('[data-play]').click(), says: '[data-el="said"]' }, language: { tap: at => at.locator('[data-to="pt"]').click(), says: '[data-el="page"] h2' },
};
for (const [part, name] of [['glossary', 'Glossary'], ['picture-dictionary', 'Picture dictionary'], ['film', 'Film'], ['language', 'Language']]) test(`the ${name.toLowerCase()} on the board and in all looks: it has its words, each tile is its look and works alone, nothing is asked for, and the way back`, async ({ page, browserName }) => {
  const asked: string[] = [];
  page.on('request', r => { if (!/^(data|file|blob):/.test(r.url())) asked.push(r.url()); });
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  const own = page.locator(`.played [data-cell="${part}"]`), { tap, says } = DOES[part];
  await own.scrollIntoViewIfNeeded();
  await expect(own.locator(says)).toHaveText(/.{6}/);
  const was = await own.locator(says).textContent();
  await tap(own); await expect(own.locator(says)).not.toHaveText(was!);
  const now = await own.locator(says).textContent();
  await theme(page, 'ram').click(); await expect.poll(() => dress(page)).toBe(dressOf('ram')); await expect(own.locator(says), 'what a person did stays in another look').toHaveText(part === 'film' && browserName === 'webkit' ? was! : now!); // Safari has no moveBefore: it loads a frame again that moves, so the film goes back to its still, and says so
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  const tiles = page.locator('#compare-list > li > .one');
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  expect(await tiles.evaluateAll(all => all.map(e => e.shadowRoot!.querySelector('[data-part]')!.className))).toEqual(LOOKS.map(look => classIn(look, part)));
  const states = () => tiles.evaluateAll((all, says) => all.map(e => e.shadowRoot!.querySelector(says)!.textContent), says), first = await states();
  expect(new Set(first)).toEqual(new Set([was]));
  await tap(tiles.nth(3)); await expect(tiles.nth(3).locator(says)).not.toHaveText(was!);
  expect((await states()).flatMap((v, i) => v === first[i] ? [] : [i])).toEqual([3]);
  expect(asked).toEqual([]);
  await page.locator('#compare-close').click(); await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});
test('the large view of the signs lies over the whole board, the page stays where it is behind it, and Escape goes back to the sign and not out of the view of all looks', async ({ page }) => {
  await page.goto(`${FILE}?part=picture-dictionary&theme=esc&mode=light`);
  const tile = page.locator('#compare-list > li > .one').nth(1);
  await tile.locator('[data-sign="left"]').click();
  const large = (await tile.locator('dialog').boundingBox())!; expect([large.x, large.y, large.width, large.height]).toEqual([0, 0, 390, 844]);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe('hidden');
  await page.keyboard.press('Escape'); await expect(tile.locator('dialog')).toBeHidden(); await expect(page.locator('#compare')).toBeVisible();
  await expect.poll(() => tile.evaluate(e => (e.shadowRoot!.activeElement as HTMLElement)?.dataset.sign)).toBe('left');
});

test('the clock of the page: it stands until a hand is on the grid or on a switch, gives the bar to what waits, plays the steps when the sound is on, and stands again after two bars', async ({ page }) => {
  await ear(page);
  await page.goto(`${FILE}?theme=grv`);
  await near(page);
  const grid = page.locator('.played [data-cell="step-grid"]'), queue = page.locator('.played [data-cell="queued-switch"]'), now = () => grid.evaluate(g => [...g.querySelector('[data-el="row"]')!.querySelectorAll('[data-el="step"]')].findIndex(s => s.hasAttribute('data-now')));
  await grid.scrollIntoViewIfNeeded();
  const rest = await now();
  await drawnAfter(page, 600);
  expect(await now(), 'at rest').toBe(rest);
  await page.locator('#group-music .sound').evaluate((b: HTMLElement) => b.click());
  await grid.locator('[data-el="step"]').nth(1).click();
  await expect.poll(now).not.toBe(rest);
  expect(await queue.locator('[data-waiting]').count(), 'what waited in another tile still waits').toBe(2);
  await queue.locator('[data-el="switch"]').nth(1).click();
  await expect(queue.locator('[data-el="switch"]').nth(1)).toHaveAttribute('aria-checked', 'false');
  await expect(queue.locator('[data-waiting]')).toHaveCount(3);
  await expect(queue.locator('[data-waiting]'), 'at the bar').toHaveCount(0, { timeout: 4000 });
  await expect(queue.locator('[data-el="switch"]').nth(1)).toHaveAttribute('aria-checked', 'true');
  expect(await tones(page)).toBeGreaterThan(3);
  let last = -2;
  await expect.poll(async () => { const was = last; last = await now(); await page.waitForTimeout(520); return was === last && last === await now(); }, { timeout: 12_000, message: 'it stands again' }).toBe(true);
});

for (const [part, name] of [['radar', 'Radar'], ['bloom', 'Bloom'], ['strip', 'Strip']] as const) test(`the ${name.toLowerCase()} in all looks: each tile is its look, drawn, in one place, and plays alone; one mode for all, and the way back`, async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  const tiles = await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => { const root = e.shadowRoot!, box = e.getBoundingClientRect(); return { dress: root.querySelector('[data-cell]')!.firstElementChild!.className, place: [...root.querySelectorAll('[data-part], [data-el="mark"], [data-el="surface"]')].flatMap(s => { const r = s.getBoundingClientRect(); return [(r.x - box.x) * 100 / box.width, (r.y - box.y) * 100 / box.height, r.width * 100 / box.width]; }) }; }));
  expect(tiles.map(t => t.dress)).toEqual(LOOKS.map(look => classIn(look, part)));
  for (const [i, { place }] of tiles.entries()) expect(Math.max(...place.map((v, k) => Math.abs(v - tiles[0].place[k]))), `${LOOKS[i]}: one layout to 2 %`).toBeLessThan(2);
  const pictures = () => page.locator('#compare-list > li').evaluateAll(all => all.slice(0, 4).map(li => (li.querySelector('.one')!.shadowRoot!.querySelector('canvas') as HTMLCanvasElement).toDataURL().length > 900 ? (li.querySelector('.one')!.shadowRoot!.querySelector('canvas') as HTMLCanvasElement).toDataURL() : ''));
  const second = page.locator('#compare-list > li').nth(1);
  await second.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await pictures())[1], { message: 'it is drawn' }).not.toBe('');
  const was = await pictures(), r = (await second.locator('.one').boundingBox())!;
  await page.mouse.click(r.x + r.width * 0.5, r.y + r.height * (part === 'radar' ? 0.94 : 0.5));
  await expect.poll(async () => (await pictures()).flatMap((v, i) => v === was[i] || !was[i] ? [] : [i])).toEqual([1]);
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

test('a change of the mode in esc, which holds its colours back for 0.7 s: at rest the canvas has them too when they are there', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  const c = page.locator('.played [data-cell="bloom"] canvas');
  await see(page, 'bloom');
  /** The light of the line that was played, 12 px before the playhead: white by night, the dark ink by day. */
  const light = () => c.evaluate((c: HTMLCanvasElement) => { const g = new OffscreenCanvas(c.width, c.height).getContext('2d', { willReadFrequently: true })!; g.drawImage(c, 0, 0); const d = g.getImageData(Math.round(c.width * 0.2), 0, 1, c.height).data; let dark = 0, white = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 220) { if (d[i] > 200) white++; else if (d[i] < 60) dark++; } return [dark > 6, white > 6]; });
  await expect.poll(light, 'night').toEqual([false, true]);
  await drawnAfter(page, 1000);
  await page.locator('#mode').click();
  await expect.poll(light, 'day').toEqual([true, false]);
});

test('the music of the radar, the bloom and the strip: they stand until a hand comes, go together, are silent until the sound is on, sleep out of view, and stand again', async ({ page }) => {
  await ear(page);
  await page.goto(`${FILE}?theme=ram`);
  await near(page);
  const radar = page.locator('.played [data-cell="radar"]'), picture = (part: string) => page.locator(`.played [data-cell="${part}"] canvas`).evaluate((c: HTMLCanvasElement) => c.toDataURL()), turn = async (x: number, y: number) => { const r = (await radar.boundingBox())!; await page.mouse.click(r.x + r.width * x, r.y + r.height * y); };
  await see(page, 'radar');
  await drawnAfter(page, 1100);
  const rest = await picture('radar'), strip = await picture('strip');
  await drawnAfter(page, 400);
  expect(await picture('radar'), 'at rest').toBe(rest);
  await turn(0.95, 0.5);
  await expect(radar.locator('[data-el="mark"]').nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => picture('radar'), { message: 'it goes' }).not.toBe(rest);
  expect(await tones(page), 'silent').toBe(0);
  await page.locator('#group-music .sound').evaluate((b: HTMLElement) => b.click());
  await turn(0.05, 0.5);
  await expect.poll(() => tones(page), { message: 'the mark, and then a dot that passes one', timeout: 9000 }).toBeGreaterThan(2);
  await page.evaluate(() => scrollTo(0, 0)); await drawnAfter(page, 200);
  const away = await picture('radar'); await drawnAfter(page, 300);
  expect(await picture('radar'), 'out of view').toBe(away);
  await see(page, 'strip');
  await expect.poll(() => picture('strip'), { message: 'one music' }).not.toBe(strip);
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
  await expect(page.locator('.played, .group[data-board-play], .sound')).toHaveCount(0);
});

test('a look that does not draw the instrument: the group stays away in it, and comes back', async ({ page }) => {
  await page.route('**/ram/look.json', async r => { const look = JSON.parse(readFileSync(new URL('site/ram/look.json', OUT), 'utf8')); delete look.instruments; await r.fulfill({ json: look }); });
  await page.goto(`${SITE}?theme=esc`);
  await near(page);
  await expect(page.locator('#group-music')).toBeVisible();
  await theme(page, 'ram').click();
  await expect(page.locator('.played:visible, .group[data-board-play]:visible')).toHaveCount(0);
  // a group that has tiles too keeps its name
  await expect(page.locator('#group-inputs')).toBeVisible();
  await theme(page, 'wado').click();
  await expect(page.locator('#group-music')).toBeVisible();
  await expect.poll(() => dress(page)).toBe(dressOf('wado'));
});

test('less motion: a hit and a finger on the board move nothing from place to place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FILE);
  await near(page);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page)).toBe(dressOf(look));
    await fields(page).nth(2).evaluate((f: HTMLElement) => f.click());
    for (const pad of PADS) await surface(page, pad).evaluate(s => { const r = s.getBoundingClientRect(); for (const [type, x] of [['pointerdown', 0.3], ['pointermove', 0.7]] as const) s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 71, button: 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height / 2 })); });
    expect(await page.locator('.played').evaluateAll(all => all.flatMap(host => [...host.shadowRoot!.querySelectorAll('div')]).flatMap(d => d.shadowRoot?.getAnimations() ?? []).filter(a => new Set((a.effect as KeyframeEffect).getKeyframes().map(k => [k.transform, k.translate, k.left].join())).size > 1).length), look).toBe(0);
  }
});

for (const [part, name] of [['sphere-swap', 'Sphere swap'], ['picked-card', 'Picked card'], ['filter-rail', 'Filter rail']] as const) test(`the ${name.toLowerCase()} in all looks: each tile is its look, and works alone; one mode for all, and the way back`, async ({ page }) => {
  await page.goto(`${FILE}?theme=wado&mode=light`);
  await near(page);
  await page.getByRole('button', { name: `${name} in all looks`, exact: true }).click();
  await expect(page.locator(`#compare-list > li > .one [data-part="${part}"]`)).toHaveCount(LOOKS.length);
  expect(await page.locator('#compare-list > li > .one').evaluateAll((all, part) => all.map(e => e.shadowRoot!.querySelector(`[data-part="${part}"]`)!.className), part)).toEqual(LOOKS.map(look => classIn(look, part)));
  const third = page.locator('#compare-list > li').nth(3), others = (selector: string) => page.locator('#compare-list > li').evaluateAll((all, selector) => all.flatMap((li, i) => li.querySelector('.one')!.shadowRoot!.querySelector(selector) ? [i] : []), selector);
  await third.scrollIntoViewIfNeeded();
  if (part === 'sphere-swap') {
    await expect(third.locator('[data-el="to"]')).toHaveText('Kitchen');
    await third.locator('[data-el="swap"]').click();
    await expect(third.locator('[data-el="to"]')).toHaveText('Garden');
    expect(await others('[data-at="kitchen"]')).toEqual([3]);
  } else if (part === 'picked-card') {
    const first = await third.locator('[data-el="name"]').textContent();
    await third.locator('[data-el="tag"]:visible').first().click();
    await expect(third.locator('[data-el="name"]')).not.toHaveText(first!);
    await third.locator('[data-el="back"]').click();
    await expect(third.locator('[data-el="empty"]')).toBeVisible();
    await expect(third.locator('[data-el="name"]'), 'a tile is not left empty').toHaveText(first!, { timeout: 4000 });
  } else {
    await third.locator('[data-el="rail"]').click();
    await third.locator('[data-item][value="herbs"]').click();
    expect(await others('[data-el="marks"] > :not([data-on])')).toEqual([3]);
    await page.keyboard.press('Escape'); // the list first, then the view
    await expect(third.locator('[data-el="list"]')).toBeHidden();
    await expect(page.locator('#compare')).toBeVisible();
  }
  await page.locator('#mode').click();
  expect(new Set(await page.locator('#compare-list > li > .one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode)))).toEqual(new Set(['dark']));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `${name} in all looks`, exact: true })).toBeFocused();
});

/** The contrast of each word in the group: its colour against what is behind it, in the middle of all its points. The words are taken away for the picture: they can lie on glass, on a flame or on a drawing. */
const words = async (page: Page) => {
  // a tile out of view is not painted, also not in a picture of the full page: so the window is as high as all of them
  const HIGH = 440 * ALL.length;
  await expect.poll(() => page.evaluate(() => document.getElementById('grid')!.shadowRoot!.adoptedStyleSheets.length)).toBe(4); // the cut of the change is gone, and with it no sheet of ours goes
  // all of them get their size one time, in a window that holds the tiles of the build too: sizes that change twice at once make WebKit say "ResizeObserver loop"
  const wide = page.viewportSize()!.width;
  await page.setViewportSize({ width: wide, height: HIGH + 9000 });
  await drawnAfter(page, 1200);
  // then the tiles of the build go: they are not asked here (front-check.mjs does it), and without them the picture is as high as a browser can make it
  await page.evaluate(() => { const gone = new CSSStyleSheet(), root = document.getElementById('grid')!.shadowRoot!; gone.replaceSync('[data-board-tiles], [data-board-name] { display: none !important; }'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, gone]; scrollTo(0, 0); });
  await drawnAfter(page, 300);
  await page.setViewportSize({ width: wide, height: HIGH });
  await drawnAfter(page, 1200); // each is dressed, and esc has its colours
  const list = await page.locator('.played').evaluateAll(all => all.flatMap(host => [...host.shadowRoot!.querySelectorAll('div')]).flatMap(d => d.shadowRoot ? [...d.shadowRoot.querySelectorAll('[data-el]')] : []).flatMap(e => {
    if (e.dataset.el === 'said') return []; // for a screen reader: nobody sees it
    if (![...e.childNodes].some(n => n.nodeType === 3 && (n as Text).data.trim())) return [];
    const range = document.createRange(), s = getComputedStyle(e); range.selectNodeContents(e); const r = range.getBoundingClientRect(), size = parseFloat(s.fontSize);
    // what is scrolled out of its box is not seen: its place is that of another tile
    const box = e.closest('[data-el="body"], [data-el="list"], [data-el="scroll"], [data-el="text"]')?.getBoundingClientRect(); if (box && (r.top < box.top || r.bottom > box.bottom)) return [];
    // letters that are cut out of a gradient have no colour of their own; the words of a strip are for a screen reader alone
    return r.width < 2 || s.clipPath === 'inset(50%)' || e.closest('[data-cell="strip"]') || /, 0\)$/.test(s.color) ? [] : [{ name: `${e.closest('[data-cell]')!.getAttribute('data-cell')} "${e.textContent!.trim()}" ${size.toFixed(1)}px`, size, large: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), color: s.color, x: r.x, y: r.y, w: r.width, h: r.height }];
  }));
  expect(list.filter(w => w.y < 0 || w.y + w.h > HIGH), 'all of them are in the picture').toEqual([]);
  await page.locator('.played').evaluateAll(all => { for (const host of all) for (const d of host.shadowRoot!.querySelectorAll('div')) if (d.shadowRoot) { const s = new CSSStyleSheet(); s.replaceSync('* { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }'); d.shadowRoot.adoptedStyleSheets = [...d.shadowRoot.adoptedStyleSheets, s]; } });
  await page.locator('#bar').evaluate(bar => { bar.style.visibility = 'hidden'; }); // it stands over the page
  const shot = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(async ([shot, list]) => {
    const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
    const light = (...rgb: number[]) => rgb.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
    return list.map(({ name, size, large, color, x, y, w, h }) => {
      const dot = new OffscreenCanvas(1, 1).getContext('2d')!; dot.fillStyle = color; dot.fillRect(0, 0, 1, 1); const k = dot.getImageData(0, 0, 1, 1).data, a = k[3] / 255, d = c.getImageData(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h)).data, all: number[] = [];
      for (let j = 0; j < d.length; j += 4) { const back = light(d[j], d[j + 1], d[j + 2]), word = light(...[0, 1, 2].map(n => k[n] * a + d[j + n] * (1 - a))); all.push((Math.max(back, word) + 0.05) / (Math.min(back, word) + 0.05)); }
      return { name, size, large, contrast: all.sort((a, b) => a - b)[all.length >> 1] };
    });
  }, [shot, list] as const);
};
for (const mode of ['light', 'dark']) test(`${mode}: the small names of eightbit, wado and rdr are clear of the limit of contrast on a phone, those under 12 px by more`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const look of ['eightbit', 'wado', 'rdr']) {
    await openLook(page, look, mode, { few: true });
    await near(page);
    await expect.poll(() => dress(page)).toBe(dressOf(look));
    await drawnAfter(page, 400);
    const all = await words(page);
    expect(all.length).toBeGreaterThan(30);
    expect.soft(all.filter(w => !w.large && w.contrast < (w.size < 12 ? 6 : 5)).map(w => `${look} ${w.name}: ${w.contrast.toFixed(2)}`)).toEqual([]);
  }
});

for (const mode of ['light', 'dark']) test(`${mode}: esc, each word on its glass has 4.5:1 on a phone, the middle note too`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`${FILE}?theme=esc&mode=${mode}`);
  await near(page);
  await expect.poll(() => dress(page)).toBe(dressOf('esc'));
  await drawnAfter(page, 1200); // its colours change in one step after 0.7 s
  expect((await words(page)).filter(w => w.contrast < 4.5).map(w => `${w.name}: ${w.contrast.toFixed(2)}`)).toEqual([]);
});

test('in one look all instruments have a tile with the same corners', async ({ page }) => {
  await page.goto(FILE);
  await near(page);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect.poll(() => dress(page)).toBe(dressOf(look));
    const corners = () => page.locator('.played [data-cell] > :first-child').evaluateAll(all => [...new Set(all.map(p => getComputedStyle(p).borderRadius))]);
    await expect.poll(async () => (await corners()).length, `${look}: ${await corners()}`).toBe(1);
  }
});

test('esc has its colours in the first frame in which an instrument is seen, after a change of look and in the view of all looks too', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  // the colour of a word and the shadow of a field, from the frame in which the tile has its look and for a second
  const watch = (where: string, start: string) => page.evaluate(async ([where, start]) => {
    const find = () => where === 'board' ? [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).map(d => d.shadowRoot?.querySelector('[data-cell="handpan"] > [data-place]')).find(Boolean) : document.querySelector('#compare-list .one')?.shadowRoot?.querySelector('[data-cell="handpan"] > [data-place]'); // the base draws it, and ram does it by hand
    if (start === 'scroll') document.getElementById('group-music')!.scrollIntoView(); else if (start) (document.querySelector(start) as HTMLElement).click();
    const seen = new Set<string>(), from = performance.now();
    while (performance.now() - from < 1300) { await new Promise(requestAnimationFrame); const field = find()?.querySelector('[data-el="field"]:not([data-centre])'); if (field) { const s = getComputedStyle(field); seen.add(`${s.color} ${s.boxShadow}`); } }
    return [...seen];
  }, [where, start]);
  await page.goto(`${FILE}?theme=esc`);
  await drawnAfter(page, 400);
  const first = await watch('board', 'scroll');
  expect(first, 'it comes into view').toHaveLength(1);
  expect(first[0]).toContain('rgb(255, 255, 255)');
  await theme(page, 'ram').click();
  await drawnAfter(page, 500);
  expect(await watch('board', '#themes [value="esc"]'), 'from another look').toEqual(first);
  await page.goto(`${FILE}?part=handpan&theme=ram&mode=dark`);
  expect(await watch('list', ''), 'in the view of all looks').toEqual(first);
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
      const found = await page.evaluate(async () => (await (window as any).axe.run({ include: [['#grid']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => `${n.target.flat().join(' ')} ${n.failureSummary}`).join(' | ')}`));
      expect(found, `${look} ${await page.locator('#mode').getAttribute('aria-pressed')}`).toEqual([]);
    }
  }
});

test('the frame of the focus on a search stands clear of its lens and its words, in each look', async ({ page }) => {
  test.slow();
  const bad: string[] = [];
  for (const look of LOOKS) {
    await openLook(page, look, '', { few: true }); // a page for each: some looks have the same classes, so a change of look in one page has no sign here
    for (const [host, part] of [['#grid [data-board-plain]', 'search'], ['.played', 'glossary'], ['.played', 'picture-dictionary'], ['.played', 'find-all']]) {
      const input = page.locator(`${host} [data-part="${part}"] input[type="search"]`).first();
      await input.evaluate(e => e.scrollIntoView({ block: 'center' }));
      if (host === '.played') await dressed(page, look, part);
      await page.keyboard.press('Shift'); // the next focus is that of a key
      await input.focus();
      const m = await input.evaluate((e: HTMLInputElement) => {
        const s = getComputedStyle(e), r = e.getBoundingClientRect(), lens = e.parentElement!.querySelector('[data-lens], .p-lens')?.getBoundingClientRect();
        const words = parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft);
        return { first: Math.min(words, lens?.width ? lens.left - r.left : Infinity), frame: s.outlineStyle === 'none' || s.outlineColor === 'rgba(0, 0, 0, 0)' ? -Infinity : -parseFloat(s.outlineOffset) };
      });
      if (m.first - m.frame < 2) bad.push(`${look}, ${part}: the frame ends at ${m.frame} px, and the first thing is at ${m.first} px`);
    }
  }
  expect(bad).toEqual([]);
});

test('the cross of find-all takes a tap 40 px from the end of the field, in each look', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the browser has its own place for it elsewhere');
  const input = page.locator('.played [data-part="find-all"] input'), bad: string[] = [];
  for (const look of LOOKS) {
    await openLook(page, look, '', { few: true }); // a page for each: some looks have the same classes, so a change of look in one page has no sign here
    await input.evaluate(e => e.scrollIntoView({ block: 'center' }));
    await dressed(page, look, 'find-all');
    await input.fill('ma');
    const b = (await input.boundingBox())!;
    await page.mouse.click(b.x + b.width - 40, b.y + b.height / 2);
    if (await input.inputValue()) bad.push(look);
  }
  expect(bad).toEqual([]);
});

test.describe('a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  for (const part of ['radar', 'bloom']) test(`${part} on the board: a swipe that begins on it scrolls the page, and a tap still acts`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium takes real touches from a test');
    await page.goto(`${FILE}?theme=wado&mode=light`); await see(page, part);
    const at = () => page.evaluate(part => { const own = [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.children]).map(item => item.firstElementChild?.shadowRoot?.querySelector(`[data-part="${part}"]`)).find(Boolean)!, r = own.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.93, high: r.height, scroll: scrollY, state: [...own.querySelectorAll('button, input')].map((e: any) => e.ariaPressed ?? e.value).join() }; }, part);
    await expect.poll(async () => (await at()).high).toBeGreaterThan(100); await drawnAfter(page, 300);
    const from = await at(), cdp = await page.context().newCDPSession(page), send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: y === undefined ? [] : [{ x: from.x, y }] });
    await send('touchStart', from.y); for (let i = 1; i <= 8; i++) { await send('touchMove', from.y - 20 * i); await page.waitForTimeout(16); } await page.waitForTimeout(120); await send('touchEnd');
    await expect.poll(async () => (await at()).scroll).toBeGreaterThan(from.scroll + 80);
    expect((await at()).state, 'the swipe did nothing else').toBe(from.state);
    await drawnAfter(page, 300); const now = await at();
    await page.touchscreen.tap(now.x, now.y); await expect.poll(async () => (await at()).state).not.toBe(from.state);
  });
});
