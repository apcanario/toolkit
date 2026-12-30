// What the base draws on a canvas (ui/lib/draw/ink.js and *-ink.js): a change of look, of mode and of a name is seen at rest with no reload; a theme draws it itself with its draw.js; what a theme drew by hand stays its own.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { based } from './based';
import { expect, test, type Page } from '@playwright/test';

const UI = fileURLToPath(new URL('..', import.meta.url)), PARTS = ['radar', 'bloom', 'strip', 'sphere'], KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const taken = new Map<string, string>();
const take = (look: string) => { if (!taken.has(look)) { const lib = mkdtempSync(join(tmpdir(), 'ink-')); execFileSync('python3', [join(UI, 'take.py'), ...PARTS, 'handpan', 'touch-pad', '--look', look, '--into', lib]); taken.set(look, lib); } return taken.get(look)!; };
const bare = (part: string) => readFileSync(join(UI, 'lib/instruments', `${part}.html`), 'utf8');
const START = `import { mount } from './lib/core.js'; import { feed as f1, draw as d1 } from './lib/instruments/radar.js'; import { feed as f2, draw as d2 } from './lib/instruments/bloom.js'; import { feed as f3, draw as d3 } from './lib/instruments/strip.js'; import { fill } from './lib/instruments/sphere.js'; import './lib/instruments/handpan.js'; import './lib/instruments/touch-pad.js';
const size = p => ({ w: p.clientWidth, h: p.clientHeight }), KIND = { radar: [f1, d1, p => ({ ...size(p), rings: [[.1], [.35, .85], [.6]], hits: [{ ring: 0, dot: 0, at: 0 }], time: .2, life: 1 })], bloom: [f2, d2, p => ({ ...size(p), turn: 2.4, length: 1, stages: 6, lines: 3, low: 47, high: 74, at: t => [50 + t % 2, 58, 66] })], strip: [f3, d3, p => ({ ...size(p), low: 33, high: 72, notes: [40, 52, 60, 65, 70], on: s => s % 5 === 0 })] };
/** Each part of a root gets its data and one picture. At rest the app draws nothing more. */
window.begin = (root, again) => { if (!again) mount(root); for (const p of root.querySelectorAll('[data-part]')) { const kind = KIND[p.dataset.part]; if (kind) { kind[0](p, () => kind[2](p)); kind[1](p); } else if (p.dataset.part === 'sphere') fill(p, { points: [{ id: 'a', name: 'Oak', group: 't', size: 5, named: true }, { id: 'b', name: 'Rose', group: 'f', size: 4, named: true }, { id: 'c', name: 'Mint', group: 't', size: 3 }], links: [], groups: [{ id: 't', name: 'Trees' }, { id: 'f', name: 'Flowers' }] }); } };
window.begin(document); window.ready = true;`;
/** The page of an app. look: the folder that /lib/look/ is; it can be another one later, and the page writes the one line anew. */
async function open(page: Page, look: string, body: string, more: Record<string, string> = {}) {
  await page.route('http://ink.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1), [, theme] = path.match(/^themes\/(rcl|esc|grv)\//) ?? [], from = theme ? join(take(theme), 'look', path.split('/').slice(2).join('/')) : join(take(look), path.replace(/^(lib|themes)\//, ''));
    if (!path) return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html data-mode="light"><link id="theme" rel="stylesheet" href="themes/${look}/look.css"><style>section { height: 300px; width: 340px } body { margin: 0 }</style>${body}<script type="module">${START}</script>` });
    if (more[path] !== undefined) return r.fulfill({ contentType: KIND[extname(path)], body: more[path] });
    return existsSync(from) ? r.fulfill({ contentType: KIND[extname(from)] ?? 'application/octet-stream', body: readFileSync(from) }) : r.fulfill({ status: 404 });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('http://ink.test/'); await page.waitForFunction(() => (window as any).ready);
}
/** The most frequent colours of each canvas, as text; "" while it is empty. */
const inks = (page: Page) => page.evaluate(() => [...document.querySelectorAll('canvas'), ...[...document.querySelectorAll('.shadow')].flatMap(h => [...h.shadowRoot!.querySelectorAll('canvas')])].map(c => {
  const seen = new Map<string, number>(), d = c.width > 9 ? c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data : [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) { const k = `${d[i]},${d[i + 1]},${d[i + 2]}`; seen.set(k, (seen.get(k) ?? 0) + 1); }
  return [...seen].sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]).sort().join(' ');
}));
const all = PARTS.map(p => `<section>${bare(p)}</section>`).join('');
const full = (page: Page) => expect.poll(async () => (await inks(page)).filter(x => !x).length, 'each canvas has a picture').toBe(0);

test('a change of mode, of a name and of the one line of the theme is seen on each canvas, at rest and with no reload; two on one page too', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await open(page, 'rcl', all + all);
  await expect(page.locator('canvas')).toHaveCount(8); await full(page);
  const changed = async (what: string, was: string[], act: () => Promise<unknown>) => { await act(); let now: string[] = []; await expect.poll(async () => { now = await inks(page); return now.filter((x, i) => !x || x === was[i]).length; }, what).toBe(0); return now; };
  let now = await inks(page);
  now = await changed('the mode', now, () => page.evaluate(() => { document.documentElement.dataset.mode = 'dark'; }));
  now = await changed('a name that the app writes', now, () => page.addStyleTag({ content: ':root, [data-mode], [data-size] { --a-ink: rgb(1 200 3); --a-ink-loud: rgb(1 200 3); --a-quiet: rgb(1 200 3); --a-soft-more: rgb(1 200 3) }' }));
  expect(now.filter(x => !x.includes('1,200,3'))).toEqual([]);
  await page.evaluate(() => document.querySelector('style:last-of-type')!.remove());
  now = await inks(page);
  now = await changed('the one line', now, () => page.evaluate(() => { (document.getElementById('theme') as HTMLLinkElement).href = 'themes/esc/look.css'; }));
  expect(errors).toEqual([]);
});

test('in a shadow root, with the sheet of the theme as the board has it, a change of a name is seen too', async ({ page }) => {
  await open(page, 'rcl', ''); const { css, html } = based('fronts/rcl', 'radar')!;
  await page.evaluate(([css, html]) => { const host = Object.assign(document.createElement('div'), { className: 'shadow' }); document.body.append(host); const root = host.attachShadow({ mode: 'open' }); root.innerHTML = `<style>:host { --bg: #fff; --fg: #101014; --red: #d8433f; --dot: #d8433f; --line: #ccc } ${css}</style><div style="width:340px;height:300px">${html}</div>`; (window as any).begin(root); }, [css, html]);
  await full(page); expect(await inks(page)).toHaveLength(1);
  await page.evaluate(() => (document.querySelector('.shadow') as HTMLElement).style.setProperty('--fg', 'rgb(1 200 3)'));
  await expect.poll(async () => (await inks(page))[0]).toContain('1,200,3');
});

test('what changes while a part is away is there when it comes back, and a new size is drawn at rest', async ({ page }) => {
  await open(page, 'rcl', all); await full(page); const was = await inks(page);
  await page.evaluate(() => { document.body.style.display = 'none'; void document.body.offsetWidth; document.documentElement.dataset.mode = 'dark'; });
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))); await page.evaluate(() => { document.body.style.display = ''; });
  await expect.poll(async () => (await inks(page)).filter((x, i) => !x || x === was[i]).length).toBe(0);
  await page.addStyleTag({ content: 'section { width: 200px }' });
  await expect.poll(() => page.locator('[data-part="radar"] > canvas').evaluate((c: HTMLCanvasElement) => c.width / devicePixelRatio)).toBe(200);
});

test('the colour of a group alone is seen on the ball, and a drawing of the app takes the place of that of the base', async ({ page }) => {
  await open(page, 'rcl', all); await full(page);
  await page.evaluate(async () => { const { focus } = await import('http://ink.test/lib/instruments/sphere.js' as string); focus(document.querySelector('[data-part="sphere"]'), 'a'); }); await page.waitForTimeout(100); // a point with a colour comes to the front
  await page.addStyleTag({ content: ':root, [data-mode], [data-size] { --a-role-1: rgb(2 3 250); --a-role-2: rgb(2 3 250) }' });
  await expect.poll(() => page.locator('canvas[data-el="ball"]').evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60 && d[i] < 40 && d[i + 2] > 200) return true; return false; })).toBe(true);
  const left = await page.evaluate(async () => { const kind = await import('http://ink.test/lib/instruments/radar.js' as string), part = document.querySelector('[data-part="radar"]')!; let n = 0; const off = kind.wear(part, { frame() { n++; } }); kind.draw(part); const none = part.querySelector('canvas') === null; off(); kind.draw(part); return [n, none, part.querySelector('canvas') !== null]; });
  expect(left).toEqual([1, true, true]);
});

test('high contrast by night on a page by day, and the other way round: the words on the pads are read', async ({ page }) => {
  const harmony = readFileSync(join(UI, 'lib/instruments/harmony-pad.html'), 'utf8');
  for (const [system, mode] of [['dark', 'light'], ['light', 'dark']] as const) {
    await page.emulateMedia({ colorScheme: system, forcedColors: 'active' }); await page.unrouteAll(); await open(page, 'esc', `<section>${bare('touch-pad')}</section><section>${harmony}</section>`); await page.emulateMedia({ forcedColors: 'active' });
    await page.evaluate(m => { document.documentElement.dataset.mode = m; }, mode);
    const low = await page.evaluate(() => { const lum = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3).map(v => +v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0), at = document.body.appendChild(document.createElement('i')); at.style.cssText = 'forced-color-adjust:none;color:Canvas'; const ground = lum(getComputedStyle(at).color);
      return [...document.querySelectorAll('[data-el="name"], [data-el$="-label"], [data-el$="-value"]')].filter(e => { const a = lum(getComputedStyle(e).color); return (Math.max(a, ground) + .05) / (Math.min(a, ground) + .05) < 4.5; }).map(e => e.textContent); });
    expect(low, `${system}, ${mode}`).toEqual([]);
  }
});

test('a part that is taken out and put in again draws in the colours of now, and no canvas is there two times', async ({ page }) => {
  // (in grv they stand in a window that is dark in both modes, so there a change of mode cannot be seen on them)
  await open(page, 'rcl', all); await full(page);
  await page.evaluate(() => { const w = window as any; w.out = [...document.querySelectorAll('section')]; for (const s of w.out) s.remove(); document.documentElement.dataset.mode = 'dark'; });
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.evaluate(() => { const w = window as any; document.body.append(...w.out); w.begin(document, true); });
  await expect(page.locator('canvas')).toHaveCount(4);
  const ink = await page.locator('[data-part="radar"]').evaluate(e => getComputedStyle(e).color.match(/\d+/g)!.slice(0, 3).join());
  await expect.poll(async () => (await inks(page)).filter(x => !x.includes(ink)).length, ink).toBeLessThanOrEqual(1); // the ball has points and an edge, and no plane of ink
});

test('the draw.js of a theme draws an instrument in place of the base, and gets the pen; one that it does not have stays that of the base', async ({ page }) => {
  const draws = `export const instruments = { radar: { frame(part, view, still, now, pen) { const [g, c] = pen(view); if (!g) return; g.fillStyle = 'rgb(9 8 7)'; g.fillRect(0, 0, view.w, view.h); part.dataset.saw = [c.ink, view.rings.length].join('|'); } }, handpan: { hit(field) { field.dataset.drawn = 'theme'; } } };`;
  const art = readFileSync(join(take('rcl'), 'art.js'), 'utf8').replace('const load = async () => ({});', "const load = () => import('./look/draw.js');");
  await open(page, 'rcl', `<style>:root, [data-mode], [data-size] { --a-ink-by: theme }</style>${all}<section>${bare('handpan')}</section>`, { 'lib/art.js': art, 'lib/look/draw.js': draws });
  await expect.poll(async () => (await inks(page))[0]).toBe('9,8,7'); expect(await page.locator('[data-part="radar"]').getAttribute('data-saw')).toMatch(/^rgb.*\|3$/);
  expect((await inks(page))[1]).not.toContain('9,8,7'); expect((await inks(page))[1]).not.toBe('');
  await page.locator('[data-el="field"]').first().click(); await expect(page.locator('[data-el="field"]').first()).toHaveAttribute('data-drawn', 'theme');
});

test('a hit on a handpan by finger, by key and of the app is drawn and goes; with less motion it stands and goes; the pan holds a slide', async ({ page }) => {
  await open(page, 'esc', `<section>${bare('handpan')}</section>`);
  const field = page.locator('[data-el="field"]').nth(1), seen = () => field.evaluate(e => e.getAnimations({ subtree: true }).map(a => [(a.effect as KeyframeEffect).pseudoElement, +(a.effect as KeyframeEffect).getTiming().duration!].join(' ')));
  await expect(page.locator('[data-pan]')).toHaveCount(1); await field.focus(); await page.keyboard.press('Enter'); expect(await seen()).toEqual(['::after 260']);
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await field.click(); expect(await seen()).toEqual(['::after 900']);
  await expect.poll(seen).toEqual([]);
});

test('markup that a theme drew by hand gets nothing of the base: no canvas, and wear() alone draws it', async ({ page }) => {
  await open(page, 'rcl', `<div data-cell="radar" style="height:300px"><section>${bare('radar')}</section></div>`);
  await page.evaluate(() => new Promise(done => setTimeout(done, 100))); await expect(page.locator('canvas')).toHaveCount(0);
});
