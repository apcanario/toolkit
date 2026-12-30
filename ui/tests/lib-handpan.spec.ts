// The handpan of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i2/.
// FAULT=<n> plants one fault of docs/plans/i1/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/i1/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';
import { BASED, bareOf, clean, contrast, openTaken } from './taken';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(new URL(path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, fault.to);
};
const BARE = 'lib/instruments/handpan.html', TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
// the layout of the part and nothing else: in 400 px the pan is 348, the centre 104 and a field 66
const LOOK = 'body { margin: 0; min-height: 200vh } [data-part] { width: 400px; height: 400px !important } button { border: 0 }';

async function open(page: Page, shadow = false, html = read(BARE)) {
  await page.route('http://pan.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/instruments.css')}${read('lib/instruments/handpan.css')}${LOOK}</style>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>pan</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as pan from './lib/instruments/handpan.js'; import { mount } from './lib/core.js';
      const host = document.getElementById('host'), root = host.shadowRoot ?? document; Object.assign(window, { pan, root, box: host.shadowRoot ?? host, hits: [], seen: [], times: [], own: [] });
      let task = null; for (const type of ['pointerdown', 'pointermove', 'keydown', 'click']) addEventListener(type, e => { task = e; e.heard = performance.now(); const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; hits.push({ ...rest, same: !!task }); if (task) { const now = performance.now(); times.push(now - task.timeStamp); own.push(now - task.heard); } });
      window.look = { hit: (field, note, still) => seen.push({ field: field.value, by: note.by, still }) };
      mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://pan.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const hits = (page: Page) => page.evaluate(() => (window as any).hits as { value: string; strength: number; at: { x: number; y: number }; by: string; same: boolean }[]);
const values = async (page: Page) => (await hits(page)).map(h => h.value);
const centre = async (page: Page, value: string) => { const r = (await page.locator(`[data-el="field"][value="${value}"]`).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const states = (page: Page, name: string) => page.evaluate(n => [...(window as any).root.querySelectorAll(`[${n}]`)].map((e: any) => e.value), name);
/** Fingers. In Chromium real ones, through the browser's own input; WebKit has no such door, and gets the events that a finger makes. */
type Point = { x: number; y: number };
async function hand(page: Page) {
  const on = new Map<number, Point>();
  if (page.context().browser()!.browserType().name() !== 'chromium') {
    const send = (type: string, id: number, p: Point) => page.evaluate(([type, id, p]) => {
      const w = window as any, deep = (root: any): any => { const at = root.elementFromPoint(p.x, p.y); return at?.shadowRoot ? deep(at.shadowRoot) : at; }, target = type === 'pointerdown' ? deep(document) : w.held[id]; // a finger keeps the target of its touch
      (w.held ??= {})[id] = target;
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: id + 10, pointerType: 'touch', isPrimary: id === 1, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: p.x, clientY: p.y }));
    }, [type, id, p] as const);
    return { down: (id: number, p: Point) => { on.set(id, p); return send('pointerdown', id, p); }, move: (id: number, p: Point) => { on.set(id, p); return send('pointermove', id, p); }, up: (id: number) => send('pointerup', id, on.get(id)!) };
  }
  const cdp = await page.context().newCDPSession(page);
  const send = (type: string, points: [number, Point][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: points.map(([id, p]) => ({ id, ...p })) });
  // the points of touchEnd are those that go up
  return { down: (id: number, p: Point) => { on.set(id, p); return send('touchStart', [...on]); }, move: (id: number, p: Point) => { on.set(id, p); return send('touchMove', [...on]); }, up: (id: number) => { const p = on.get(id)!; on.delete(id); return send('touchEnd', on.size ? [[id, p]] : []); } };
}
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a tap: one hit, with the field, the strength and the place, in the task of the input', async ({ page }) => {
    await open(page, shadow);
    const p = await centre(page, '60');
    const quarter = (await page.locator('[value="60"]').boundingBox())!.width / 4;
    await page.mouse.move(p.x + quarter, p.y - quarter);
    await page.mouse.down();
    const [hit] = await hits(page);
    expect(hit).toMatchObject({ value: '60', strength: 0.8, by: 'hand', same: true });
    expect([hit.at.x, hit.at.y].map(v => Math.round(v * 10) / 10)).toEqual([0.5, -0.5]);
    expect(await states(page, 'data-hit')).toEqual(['60']);
    expect(await states(page, 'data-down')).toEqual(['60']);
    await page.mouse.up();
    expect(await states(page, 'data-down')).toEqual([]);
    expect(await values(page), 'the click after it is no second hit').toEqual(['60']);
    await page.mouse.click(p.x, p.y, { button: 'right' });
    expect(await values(page), 'the other button of a mouse does not play').toEqual(['60']);
    await expect.poll(() => states(page, 'data-hit'), { timeout: 3000 }).toEqual([]);
  });
  test('a slide hits each field one time, and not again when it comes back from the shell', async ({ page }) => {
    await open(page, shadow);
    const [a, b, c] = [await centre(page, '57'), await centre(page, '58'), await centre(page, '62')];
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 12 });
    expect((await hits(page)).map(h => [h.value, h.strength, h.by, h.same])).toEqual([['57', 0.8, 'hand', true], ['58', 0.75, 'slide', true]]);
    expect(await states(page, 'data-down')).toEqual(['58']);
    await page.mouse.move(b.x, b.y - 60, { steps: 6 });
    expect(await states(page, 'data-down'), 'on the shell').toEqual([]);
    await page.mouse.move(b.x, b.y, { steps: 6 });
    expect(await values(page)).toEqual(['57', '58']);
    await page.mouse.move(c.x, c.y, { steps: 6 });
    await page.mouse.move(b.x, b.y, { steps: 6 });
    expect(await values(page)).toEqual(['57', '58', '62', '58']);
    await page.mouse.up();
    await page.mouse.move(a.x, a.y, { steps: 4 });
    expect(await values(page), 'the hand is up').toEqual(['57', '58', '62', '58']);
  });
  test('keys: one tab stop, arrows go up and down in pitch, Enter and Space hit once, digits hit their field', async ({ page, browserName }) => {
    await open(page, shadow);
    const at = () => page.evaluate(() => (window as any).root.activeElement?.value);
    expect(await page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="field"]')].filter((f: any) => f.tabIndex === 0).length)).toBe(1);
    // Safari goes over buttons with Tab, unless a person sets it
    if (browserName === 'webkit') await page.locator('[value="50"]').focus(); else await page.keyboard.press('Tab');
    expect(await at()).toBe('50');
    for (const [key, want] of [['ArrowRight', '57'], ['ArrowUp', '58'], ['ArrowDown', '57'], ['ArrowLeft', '50'], ['ArrowLeft', '69'], ['ArrowRight', '50'], ['End', '69'], ['Home', '50']]) { await page.keyboard.press(key); expect(await at(), key).toBe(want); }
    expect(await values(page), 'an arrow does not play').toEqual([]);
    await page.keyboard.down('Enter'); await page.keyboard.down('Enter');
    expect(await states(page, 'data-down')).toEqual(['50']);
    await page.keyboard.up('Enter');
    await page.keyboard.press('Space');
    await page.keyboard.down('3'); await page.keyboard.down('5');
    expect(await states(page, 'data-down'), 'two keys at once').toEqual(['58', '62']);
    await page.keyboard.up('3'); await page.keyboard.up('5');
    expect((await hits(page)).map(h => [h.value, h.by, h.same])).toEqual([['50', 'key', true], ['50', 'key', true], ['58', 'key', true], ['62', 'key', true]]);
    await page.keyboard.press('Control+3');
    expect((await hits(page)).length, 'a shortcut of the browser stays').toBe(4);
  });
  test('names, and the click of a screen reader', async ({ page }) => {
    await open(page, shadow);
    await expect(page.getByRole('group', { name: 'Handpan, D Kurd' })).toMatchAriaSnapshot(`- group "Handpan, D Kurd":\n  - paragraph: D Kurd\n  - button "D3"\n  - button "A3"\n  - button "B♭3"\n  - button "C4"\n  - button "D4"\n  - button "E4"\n  - button "F4"\n  - button "G4"\n  - button "A4"`);
    await page.getByRole('button', { name: 'F4' }).evaluate((f: HTMLElement) => { f.click(); f.click(); });
    expect((await hits(page)).map(h => [h.value, h.by])).toEqual([['65', 'click'], ['65', 'click']]);
  });
  test('a part that comes later plays, and a field that comes later takes its place', async ({ page }) => {
    await open(page, shadow, '<p>empty</p>');
    await page.evaluate(html => (window as any).box.append(document.createRange().createContextualFragment(html)), read(BARE));
    await expect(page.locator('[data-part]')).toHaveAttribute('role', 'group');
    const p = await centre(page, '69');
    await page.mouse.click(p.x, p.y);
    expect(await values(page)).toEqual(['69']);
    const turns = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="field"]')].map((f: any) => f.style.getPropertyValue('--turn')));
    expect(await turns()).toEqual(['', '-0.0625', '0.0625', '-0.1875', '0.1875', '-0.3125', '0.3125', '-0.4375', '0.4375']);
    await page.evaluate(() => { const part = (window as any).root.querySelector('[data-part]'); part.lastElementChild.remove(); part.querySelectorAll('[data-el="field"]')[1].dataset.turn = '0'; part.insertAdjacentHTML('beforeend', '<button data-el="field" value="x">x</button><button data-el="field" value="y">y</button>'); });
    await expect.poll(async () => (await turns()).length).toBe(10);
    expect((await turns()).slice(0, 3), 'nine round the centre; the app has its own place for one').toEqual(['', '0', '0.05556']);
    expect(await page.evaluate(() => (window as any).root.querySelector('[data-part]').style.getPropertyValue('--fields'))).toBe('10');
  });
});

test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('two fingers at once, and one slides while the other holds', async ({ page }) => {
    await open(page);
    const [a, b, c] = [await centre(page, '57'), await centre(page, '62'), await centre(page, '65')], fingers = await hand(page);
    await fingers.down(1, a);
    await fingers.down(2, b);
    expect((await hits(page)).map(h => [h.value, h.by, h.same])).toEqual([['57', 'hand', true], ['62', 'hand', true]]);
    expect(await states(page, 'data-down')).toEqual(['57', '62']);
    await fingers.move(2, { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 });
    await fingers.move(2, c);
    // the browser gives the moves of a finger with the next frame
    await expect.poll(() => values(page)).toEqual(['57', '62', '65']);
    expect(await states(page, 'data-down')).toEqual(['57', '65']);
    await fingers.up(1);
    expect(await states(page, 'data-down')).toEqual(['65']);
    await fingers.up(2);
    expect(await states(page, 'data-down')).toEqual([]);
  });
  test('a finger on a field does not scroll the page; the shell beside it does', async ({ page }) => {
    await open(page);
    const p = await centre(page, '69'), fingers = await hand(page);
    await fingers.down(1, p);
    for (let i = 1; i < 9; i++) await fingers.move(1, { x: p.x, y: p.y - i * 8 });
    await fingers.up(1);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(await page.evaluate(() => { const q = (s: string) => getComputedStyle(document.querySelector(s)!).touchAction; return [q('[data-el="field"]'), q('[data-part]')]; })).toEqual(['none', 'auto']);
  });
  test('the time from the touch to the event, in 60 touches: the same task, and the library takes under 2 ms of it', async ({ page }) => {
    await open(page);
    const p = await centre(page, '60'), fingers = await hand(page);
    for (let i = 0; i < 60; i++) { await fingers.down(1, p); await fingers.up(1); }
    const { times, own, hits } = await page.evaluate(() => { const { times, own, hits } = window as any; return { times, own, hits }; }) as { times: number[]; own: number[]; hits: any[] };
    const middle = (list: number[]) => [...list].sort((a, b) => a - b)[30].toFixed(2), worst = (list: number[]) => Math.max(...list).toFixed(2);
    console.log(`60 touches. Touch to event: median ${middle(times)} ms, worst ${worst(times)} ms. Of that the library: median ${middle(own)} ms, worst ${worst(own)} ms`);
    expect(hits.length).toBe(60);
    expect(hits.every(h => h.same)).toBe(true);
    expect(+middle(own)).toBeLessThan(2);
  });
});

test('off, refused and drawn by the app: no hit is shown', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const w = window as any; w.root.querySelector('[value="57"]').setAttribute('aria-disabled', 'true'); w.root.querySelector('[value="58"]').disabled = true; });
  for (const v of ['57', '58']) { const p = await centre(page, v); await page.mouse.move(p.x, p.y); await page.mouse.down(); expect(await states(page, 'data-down')).toEqual([]); await page.mouse.up(); }
  expect(await values(page)).toEqual([]);
  await page.locator('[value="50"]').focus();
  await page.keyboard.press('ArrowRight');
  expect(await page.evaluate(() => (document.activeElement as any).value), 'the arrows pass over them').toBe('60');
  await page.evaluate(() => document.addEventListener('partchange', e => e.preventDefault()));
  const p = await centre(page, '60');
  await page.mouse.click(p.x, p.y);
  expect(await values(page)).toEqual(['60']);
  expect(await states(page, 'data-hit')).toEqual([]);
});

test('a note of the app is drawn and sends nothing; a look hears each hit; less motion is told', async ({ page }) => {
  await open(page);
  const seen = () => page.evaluate(() => (window as any).seen);
  await page.evaluate(() => { const w = window as any, part = w.root.querySelector('[data-part]'); w.wear = w.pan.wear(part, w.look); w.pan.play(part, 64, 0.4); });
  expect(await page.evaluate(() => { const f = (window as any).root.querySelector('[data-hit]'); return [f.value, f.dataset.hit, f.style.getPropertyValue('--strength')]; })).toEqual(['64', 'app', '0.4']);
  expect(await values(page)).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[value="64"]').click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-part]').evaluate(e => e.setAttribute('data-still', ''));
  await page.locator('[value="64"]').click();
  expect(await seen()).toEqual([{ field: '64', by: 'app', still: false }, { field: '64', by: 'hand', still: true }, { field: '64', by: 'hand', still: true }]);
  expect(await states(page, 'data-hit'), 'a hand after the app').toEqual(['64']);
});

test('the frames of a drawing: they run while a field sounds, the level falls to nothing, and at rest there are none', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const w = window as any, part = w.root.querySelector('[data-part]'); part.dataset.ring = '0.4'; w.levels = []; w.pan.wear(part, { frame: (_: any, fields: any[]) => w.levels.push(fields[3].level) }); });
  await drawnAfter(page, 100);
  expect(await page.evaluate(() => (window as any).levels.length), 'one, when it is put on').toBeLessThanOrEqual(2);
  await page.locator('[value="60"]').click();
  await expect.poll(() => states(page, 'data-hit')).toEqual([]);
  await drawnAfter(page, 80);
  const levels: number[] = await page.evaluate(() => (window as any).levels), first = levels.findIndex(v => v > 0), ring = levels.slice(first);
  expect(ring.length).toBeGreaterThan(4);
  expect(Math.max(...ring)).toBeLessThanOrEqual(0.8);
  expect([...ring].sort((a, b) => b - a)).toEqual(ring);
  expect(ring.at(-1)).toBe(0);
  await drawnAfter(page, 150);
  expect(await page.evaluate(() => (window as any).levels.length)).toBe(levels.length);
});

test('a drawing that is not ready gives back false and is asked again, and not for ever', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const w = window as any, part = w.root.querySelector('[data-part]'); w.asked = 0; w.pan.wear(part, { frame: () => ++w.asked > 5 ? undefined : false }); });
  await expect.poll(() => page.evaluate(() => (window as any).asked)).toBeGreaterThan(5);
  await drawnAfter(page, 150);
  const asked = await page.evaluate(() => (window as any).asked);
  expect(asked).toBeLessThan(9);
  await page.evaluate(() => { const w = window as any; w.asked = 0; w.pan.wear(w.root.querySelector('[data-part]'), { frame: () => { w.asked++; return false; } }); });
  await expect.poll(async () => { const was = await page.evaluate(() => (window as any).asked); await page.waitForTimeout(200); return was > 0 && was === await page.evaluate(() => (window as any).asked); }, { timeout: 8000 }).toBe(true);
});

// ---- the page of all looks ----
const PAGE = new URL('../../docs/plans/i2/handpans.html', import.meta.url).href;
const inLook = (page: Page, look: string) => page.locator(`[data-look="${look}"] [data-el="field"]`);
const pixels = async (page: Page, look: string) => (await page.locator(`[data-look="${look}"]`).screenshot()).toString('base64');
test.describe('all looks', () => {
  for (const [width, height] of [[360, 740], [1440, 800]]) test(`each field is in its look, has 48 px for a finger, and is the one under the hand, at ${width} px; the page asks for nothing`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) asked.push(r.url()); });
    await page.setViewportSize({ width, height });
    await page.goto(PAGE);
    for (const look of LOOKS) {
      const found = await page.locator(`[data-look="${look}"]`).evaluate((host: HTMLElement) => { host.scrollIntoView({ block: 'center' }); const root = host.shadowRoot!, box = host.getBoundingClientRect(); return [...root.querySelectorAll('[data-el="field"]')].map((f: any) => { const r = f.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, finger = [[0, 0], [23, 0], [-23, 0], [0, 23], [0, -23]]; return { name: f.textContent, small: Math.min(r.width, r.height), inside: r.x >= box.x - 1 && r.right <= box.right + 1 && r.y >= box.y - 1 && r.bottom <= box.bottom + 1, own: finger.every(([dx, dy]) => root.elementFromPoint(x + dx, y + dy)?.closest('[data-el="field"]') === f) }; }); });
      expect(found.map(f => f.name), look).toEqual(['D3', 'A3', 'B♭3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4']);
      for (const f of found) expect(f, `${look} ${f.name}`).toMatchObject({ inside: true, own: true });
      expect(Math.min(...found.map(f => f.small)), look).toBeGreaterThanOrEqual(48);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(asked).toEqual([]);
  });
  // The rule of the instruments: the places and the gestures belong to the part, a look never changes them (docs/plans/2026-12-23-components.md, part 4).
  for (const [width, height] of [[360, 740], [1440, 800]]) test(`one instrument: the fields have the same relative centres and sizes in all looks, and are round, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(PAGE);
    // the page has tiles of more than one size: here each is the same, high on a phone and wide on a desktop
    await page.addStyleTag({ content: `.row { display: block !important; } .host { width: ${width < 700 ? 320 : 620}px !important; height: ${width < 700 ? 400 : 420}px !important; }` });
    const places: Record<string, number[][]> = {};
    for (const look of LOOKS) {
      const host = page.locator(`[data-look="${look}"]`);
      await host.scrollIntoViewIfNeeded();
      places[look] = await host.evaluate((h: HTMLElement) => {
        const box = h.getBoundingClientRect(), side = Math.min(box.width, box.height);
        return [...h.shadowRoot!.querySelectorAll('[data-el="field"]')].map(f => { const r = f.getBoundingClientRect(); return [(r.x + r.width / 2 - box.x) / side, (r.y + r.height / 2 - box.y) / side, r.width / side, r.height / side, parseFloat(getComputedStyle(f).borderTopLeftRadius) >= (getComputedStyle(f).borderTopLeftRadius.endsWith('%') ? 50 : r.width / 2) ? 1 : 0]; });
      });
    }
    const model = places.esc;
    for (const look of LOOKS) for (const [i, field] of places[look].entries()) for (const [n, what] of ['x', 'y', 'width', 'height', 'round'].entries()) expect(Math.abs(field[n] - model[i][n]), `${look}, field ${i}, ${what}: ${field[n].toFixed(3)}, in esc ${model[i][n].toFixed(3)}`).toBeLessThanOrEqual(0.02);
    // the instrument itself: a low note in the middle, and the others on one ring round it, from the foot up on both sides
    const [x, y] = model[0], far = model.slice(1).map(f => Math.hypot(f[0] - x, f[1] - y));
    expect(Math.max(...far) - Math.min(...far)).toBeLessThan(0.01);
    for (let i = 1; i < 8; i += 2) { expect(model[i][0]).toBeLessThan(x); expect(model[i + 1][0]).toBeGreaterThan(x); if (i > 1) expect(model[i][1]).toBeLessThan(model[i - 2][1]); }
  });
  test('a target stays: no box of a field or of its name changes in a hit, in a slide, or under a finger that is down', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto(PAGE);
    for (const look of LOOKS) {
      const host = page.locator(`[data-look="${look}"]`);
      await host.scrollIntoViewIfNeeded();
      await drawnAfter(page, 100);
      const moved = await host.evaluate(async (h: HTMLElement) => {
        const root = h.shadowRoot!, fields = [...root.querySelectorAll('[data-el="field"]')], all = [...fields, ...root.querySelectorAll('[data-el="note"]')], boxes = () => { const o = h.getBoundingClientRect(); return all.map(e => { const r = e.getBoundingClientRect(); return [r.x - o.x, r.y - o.y, r.width, r.height]; }); }, rest = boxes();
        const send = (i: number, type: string, to = i) => { const r = fields[to].getBoundingClientRect(); fields[i].dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 40 + i, button: 0, buttons: 1, clientX: r.x + r.width * 0.7, clientY: r.y + r.height * 0.7 })); };
        const start = performance.now(), found: string[] = []; let step = 0;
        // eight in a second, one slides on, five stay down
        const does = [...[0, 3, 5, 7, 8, 6, 4, 2].flatMap((i, n) => [[n * 60, () => send(i, 'pointerdown')], [n * 60 + 40, () => send(i, 'pointerup')]]), [500, () => send(1, 'pointerdown')], [540, () => send(1, 'pointermove', 2)], ...[0, 4, 5, 8].map(i => [560, () => send(i, 'pointerdown')])] as [number, () => void][];
        while (performance.now() - start < 850) {
          while (step < does.length && does[step][0] <= performance.now() - start) does[step++][1]();
          await new Promise(requestAnimationFrame);
          boxes().forEach((b, i) => b.forEach((v, n) => { if (Math.abs(v - rest[i][n]) > 0.6 && found.length < 4) found.push(`${i < fields.length ? 'field' : 'name'} ${i % fields.length}: ${['x', 'y', 'width', 'height'][n]} ${rest[i][n].toFixed(1)} is ${v.toFixed(1)} after ${Math.round(performance.now() - start)} ms`); }));
        }
        for (const i of [1, 0, 4, 5, 8]) send(i, 'pointerup');
        return found;
      });
      expect(moved, look).toEqual([]);
    }
  });
  test('a hit is quiet: what it changes is at its field, and with five fingers the most of the look is as it was', async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(PAGE);
    for (const look of LOOKS) {
      const host = page.locator(`[data-look="${look}"]`);
      await host.scrollIntoViewIfNeeded();
      // a sky that goes to the colours of the hour is no part of a hit
      await expect.poll(() => host.evaluate((h: HTMLElement) => h.shadowRoot!.getAnimations().length + h.getAnimations().length), { timeout: 12_000 }).toBe(0);
      await drawnAfter(page, 150);
      const shot = async () => (await host.screenshot({ animations: 'allow', scale: 'css' })).toString('base64'), rest = await shot();
      const touch = (list: number[], type: string) => inLook(page, look).evaluateAll((all, [list, type]) => { for (const i of list as number[]) all[i].dispatchEvent(new PointerEvent(type as string, { bubbles: true, composed: true, pointerId: 60 + i, button: 0, buttons: 1, clientX: 0, clientY: 0 })); }, [list, type] as const);
      /** The share of the tile that is another colour than at rest: all of it, and what is farther from the fields that were struck than half a field. */
      const changed = async (list: number[], after: number) => {
        await touch(list, 'pointerdown'); await page.waitForTimeout(after);
        const now = await shot(); await touch(list, 'pointerup');
        return host.evaluate(async (h: HTMLElement, [a, b, list]) => {
          const read = async (s: string) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const g = new OffscreenCanvas(i.width, i.height).getContext('2d')!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
          const [p, q] = [await read(a as string), await read(b as string)], o = h.getBoundingClientRect(), hit = (list as number[]).map(i => { const r = h.shadowRoot!.querySelectorAll('[data-el="field"]')[i].getBoundingClientRect(); return [r.x - o.x + r.width / 2, r.y - o.y + r.height / 2, r.width]; });
          let all = 0, off = 0; for (let n = 0; n < p.data.length; n += 4) if (Math.abs(p.data[n] - q.data[n]) + Math.abs(p.data[n + 1] - q.data[n + 1]) + Math.abs(p.data[n + 2] - q.data[n + 2]) > 60) { all++; const x = n / 4 % p.width, y = Math.floor(n / 4 / p.width); if (hit.every(([cx, cy, d]) => Math.hypot(x - cx, y - cy) > d)) off++; }
          return { all: all / (p.width * p.height), off: off / (p.width * p.height) };
        }, [rest, now, list] as const);
      };
      const one = await changed([3], 120);
      await drawnAfter(page, 700); // all of a hit is gone
      const five = await changed([0, 1, 4, 5, 8], 120);
      if (process.env.SAY) console.log(look, one, five);
      expect(one.off, `${look}: one hit, far from its field`).toBeLessThan(0.01);
      expect(five.all, `${look}: five fingers`).toBeLessThan(0.2);
      expect(five.off, `${look}: five fingers, far from their fields`).toBeLessThan(0.01);
    }
  });
  test.describe('a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('slides from field to field in each look, up and to the side, and the page stays', async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto(PAGE);
      const fingers = await hand(page);
      for (const look of LOOKS) {
        const host = page.locator(`[data-look="${look}"]`);
        await host.evaluate((h: HTMLElement) => { h.scrollIntoView({ block: 'center' }); const w = window as any; w.slid = []; h.shadowRoot!.addEventListener('partchange', (e: any) => w.slid.push(e.detail.value)); });
        const at = async (i: number) => { const r = (await inLook(page, look).nth(i).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
        expect(await inLook(page, look).evaluateAll(all => all.map(f => getComputedStyle(f).touchAction)), look).toEqual(Array(9).fill('none'));
        const top = await page.evaluate(() => scrollY);
        for (const [from, to] of [[3, 7], [1, 2]]) {
          const [a, b] = [await at(from), await at(to)];
          await page.evaluate(() => { (window as any).slid.length = 0; });
          await fingers.down(1, a);
          for (let i = 1; i <= 8; i++) { await fingers.move(1, { x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }); await page.waitForTimeout(16); }
          await expect.poll(() => page.evaluate(() => (window as any).slid.length), { message: `${look} ${from} to ${to}` }).toBeGreaterThan(1);
          await fingers.up(1);
          expect(await page.evaluate(() => (window as any).slid.at(-1))).toBe(await inLook(page, look).nth(to).getAttribute('value'));
        }
        // and one that begins on the shell, between the centre and the ring, and goes up: the way that would scroll the page
        const [m, f] = [await at(0), await at(7)], way = (k: number) => ({ x: m.x + (f.x - m.x) * k, y: m.y + (f.y - m.y) * k });
        await page.evaluate(() => { (window as any).slid.length = 0; });
        await fingers.down(1, way(0.56));
        for (let i = 1; i <= 8; i++) { await fingers.move(1, way(0.56 + 0.44 * i / 8)); await page.waitForTimeout(16); }
        await expect.poll(() => page.evaluate(() => (window as any).slid.join()), { message: `${look}: from the shell` }).toBe('67');
        await fingers.up(1);
        expect(await page.evaluate(() => scrollY), look).toBe(top);
      }
    });
  });
  test.describe('two hands', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('each look: a tap, two fingers, keys and the names', async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto(PAGE);
      const fingers = await hand(page);
      for (const look of LOOKS) {
        const host = page.locator(`[data-look="${look}"]`), fields = inLook(page, look), heard = () => page.evaluate(() => (window as any).heard.map((d: any) => [d.value, d.by]));
        await host.evaluate((h: HTMLElement) => { h.scrollIntoView({ block: 'center' }); const w = window as any; w.heard = []; h.shadowRoot!.addEventListener('partchange', (e: any) => w.heard.push({ value: e.detail.value, by: e.detail.by })); });
        const at = async (i: number) => { const r = (await fields.nth(i).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, down = () => fields.evaluateAll(all => all.flatMap((f, i) => f.hasAttribute('data-down') ? [i] : []));
        await fingers.down(1, await at(0));
        await fingers.down(2, await at(6));
        expect(await down(), `${look}: two fingers`).toEqual([0, 6]);
        await fingers.up(1);
        expect(await down(), look).toEqual([6]);
        await fingers.up(2);
        expect(await heard(), look).toEqual([['50', 'hand'], ['65', 'hand']]);
        await fields.first().focus();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        await page.keyboard.press('9');
        expect((await heard()).slice(2), `${look}: keys`).toEqual([['57', 'key'], ['69', 'key']]);
        await expect(fields.and(page.locator('[tabindex="0"]')), `${look}: one tab stop`).toHaveCount(1);
        await expect(host.getByRole('group', { name: 'Handpan, D Kurd' }), look).toHaveCount(1);
        // the names are the same in each look: what a look draws beside them is not heard
        // (a browser puts a space before an octave that nobody sees)
        for (const name of ['D3', 'A3', 'B♭3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4']) await expect(host.getByRole('button', { name: new RegExp(`^${name.slice(0, -1)} ?${name.at(-1)}$`) }), look).toHaveCount(1);
      }
    });
  });
  for (const look of LOOKS) for (const still of [false, true]) test(`${look}${still ? ', less motion' : ''}: a hit is seen, a note of the app too, and it comes to rest; the focus has a mark`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference' });
    await page.goto(PAGE);
    const host = page.locator(`[data-look="${look}"]`), field = inLook(page, look).nth(3), sounding = inLook(page, look).and(page.locator('[data-hit]'));
    await host.scrollIntoViewIfNeeded();
    // a shorter ring than 1.4 s: the test waits for the end of two
    await host.evaluate((h: HTMLElement) => { (h.shadowRoot!.querySelector('[data-part]') as HTMLElement).dataset.ring = '0.6'; });
    await drawnAfter(page, 100);
    // what runs, and how much of it goes from place to place
    const runs = () => host.evaluate((h: HTMLElement) => { const all = h.shadowRoot!.getAnimations().filter(a => a.playState === 'running'); return { all: all.length, moves: all.filter(a => new Set((a.effect as KeyframeEffect).getKeyframes().map(k => [k.transform, k.translate, k.left].join())).size > 1).length }; });
    const rest = await pixels(page, look);
    await field.dispatchEvent('pointerdown', { pointerId: 7, button: 0, buttons: 1, isPrimary: true });
    if (still) expect((await runs()).moves).toBe(0);
    expect(await pixels(page, look), 'a hit').not.toBe(rest);
    await field.dispatchEvent('pointerup', { pointerId: 7 });
    const goesOn = async () => [await sounding.count(), (await runs()).all];
    await expect.poll(goesOn, { timeout: 8000 }).toEqual([0, 0]);
    // the first note of the tune is that of the centre
    const before = await pixels(page, look);
    await page.locator('#tune').click();
    await expect(sounding.first()).toHaveAttribute('data-hit', 'app');
    expect(await sounding.evaluateAll(all => all.every(f => (f as HTMLElement).dataset.hit === 'app'))).toBe(true);
    // a hit is gone after less than half a second, and a picture can take longer: the tune goes on until one is seen
    await expect.poll(async () => await pixels(page, look) !== before, { message: 'a note of the app' }).toBe(true);
    await page.locator('#tune').click();
    await expect.poll(goesOn, { timeout: 8000 }).toEqual([0, 0]);
    await page.mouse.move(2, 2);
    const plain = await pixels(page, look);
    // an arrow brings it to the field: a browser shows the focus that comes from a key
    await inLook(page, look).nth(2).focus();
    await page.keyboard.press('ArrowRight');
    expect(await field.evaluate((f: HTMLElement) => f.matches(':focus-visible'))).toBe(true);
    expect(await pixels(page, look), 'the focus').not.toBe(plain);
  });
});

// data-hit-as="plate": the round field itself is the target and the hit
test.describe('the plate as the hit', () => {
  test.afterAll(clean);
  const PLATE = bareOf('instruments/handpan.plate.html') + `<script type="module">import './lib/instruments/handpan.js'; import { mount } from './lib/core.js'; window.hits = []; addEventListener('partchange', e => hits.push(e.detail.value)); mount(document); window.ready = 1</script>`;
  test('its edge hits and the corner beside it does not; all of it is lit, and it does not get smaller', async ({ page }) => {
    await openTaken(page, 'rcl', ['handpan'], PLATE); await page.waitForFunction(() => (window as any).ready);
    const field = page.locator('[data-centre]'), box = (await field.boundingBox())!, hits = () => page.evaluate(() => (window as any).hits.splice(0));
    await page.mouse.click(box.x + 4, box.y + 4); expect(await hits()).toEqual([]);
    await page.mouse.click(box.x + 3, box.y + box.height / 2); expect(await hits()).toEqual(['50']);
    const hit = () => field.evaluate(el => { const s = getComputedStyle(el, '::after'), a = document.getAnimations().find(a => (a.effect as KeyframeEffect).pseudoElement === '::after' && (a.effect as KeyframeEffect).target === el); return { wide: parseFloat(s.width) - el.offsetWidth, frames: (a!.effect as KeyframeEffect).getKeyframes().map(k => k.scale) }; });
    const lit = await hit(); expect(Math.abs(lit.wide)).toBeLessThan(1); expect(lit.frames).toEqual(['1', '1']);
    await field.focus(); await page.keyboard.press('Enter'); expect(await hits()).toEqual(['50']);
  });
  for (const theme of BASED) test(`${theme}: a name can be read on a plate that is lit`, async ({ page }) => {
    for (const mode of ['light', 'dark']) { await openTaken(page, theme, ['handpan'], PLATE, { mode }); expect(await contrast(page, '[data-el="field"]', 'var(--a-ink)', ['color-mix(in srgb, var(--a-ink-loud) 24%, var(--a-over))']), mode).toBeGreaterThanOrEqual(4.5); }
  });
});
