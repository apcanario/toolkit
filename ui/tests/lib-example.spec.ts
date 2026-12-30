// The example app (ui/example/) in each theme that the base draws: one page, one script, and the same hands on it. Only what take.py puts into lib/look/ is another one.
// The app alone, and not the board: one page for each theme, which changes its mode, its size and its width. take.py reads a commit: a change in ui/ is here after `git commit`.
import { expect, test, type Page } from '@playwright/test';
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { promisify } from 'node:util';

const UI = new URL('../', import.meta.url).pathname, APP = join(UI, 'example'), KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const html = readFileSync(join(APP, 'index.html'), 'utf8');
/** The names in the first command of ui/example/README.md: what a person takes is what is tested. */
const TAKEN = readFileSync(join(APP, 'README.md'), 'utf8').match(/take\.py ([\w -]+?) --look/)![1].split(' ');
const themes = (file: string) => ['fronts', 'concepts'].flatMap(d => readdirSync(join(UI, d)).filter(n => existsSync(join(UI, d, n, file))));
const DRAWN = themes('theme.css'), VALUES = themes('values.css'), THEMES = [...DRAWN, ...VALUES], made = new Map<string, Promise<string>>();
const taken = (theme: string) => made.get(theme) ?? made.set(theme, (async () => { const to = mkdtempSync(join(tmpdir(), 'example-')); await promisify(execFile)('python3', [join(UI, 'take.py'), ...TAKEN, '--look', theme, '--into', to]); return to; })()).get(theme)!;
test.afterAll(async () => { for (const to of made.values()) rmSync(await to, { recursive: true }); made.clear(); });

async function open(page: Page, theme: string, more = '') {
  const lib = await taken(theme), errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.route('http://example.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1) || 'index.html', file = path.startsWith('lib/') ? join(lib, path.slice(4)) : join(APP, path);
    if (path === 'favicon.ico') return r.fulfill({ status: 204 });
    if (!existsSync(file)) { errors.push(`no ${path}`); return r.fulfill({ status: 404 }); }
    return r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: Buffer.concat([readFileSync(file), Buffer.from(path === 'app.css' ? more : '')]) });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('http://example.test/'); await page.waitForLoadState('load'); await page.evaluate(() => document.fonts.ready.then(() => null));
  return errors;
}

/** What is wrong with what stands on the page now: words under 4.5 to 1, a target that is too small, and a page that goes out at the side. `over`: words over a drawing of the theme, which a sum of colours cannot judge. */
const wrong = (page: Page, within = 'body') => page.evaluate(within => {
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!, ground = document.createElement('i'); ground.style.background = 'var(--a-ground)'; document.body.append(ground); const first = getComputedStyle(ground).backgroundColor; ground.remove();
  const lay = (colours: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of colours) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  /** Does the ::before of `n` lie under a word of `e`? The knob of a switch is as large as a target, and stands beside its words. */
  const beneath = (n: HTMLElement, b: CSSStyleDeclaration, e: HTMLElement) => {
    if (getComputedStyle(n).position === 'static') return true; // then its place is measured from another box, and it counts
    const r = n.getBoundingClientRect(), w = parseFloat(b.width), h = parseFloat(b.height), px = (v: string, size = 0) => (v.endsWith('%') ? size / 100 : 1) * parseFloat(v) || 0, [tx, ty = '0'] = b.translate.split(' '), m = new DOMMatrix(b.transform);
    const x = r.x + n.clientLeft + px(b.left) + px(b.marginLeft) + px(tx, w) + m.e, y = r.y + n.clientTop + px(b.top) + px(b.marginTop) + px(ty, h) + m.f, words = document.createRange(); words.selectNodeContents(e);
    return (e.matches('input') ? [e.getBoundingClientRect()] : [...words.getClientRects()]).some(q => Math.min(q.right, x + w) - Math.max(q.left, x) > 1 && Math.min(q.bottom, y + h) - Math.max(q.top, y) > 1);
  };
  const bad: string[] = [], modal = document.querySelector('dialog:modal'), least = document.documentElement.dataset.size === 'dense' ? 28 : 44; const over: string[] = []; let words = 0;
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`the page goes ${document.documentElement.scrollWidth - innerWidth} px out at the side`, ...[...document.querySelectorAll<HTMLElement>('main *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => `out: ${e.closest('main > section')?.id} ${e.dataset.el ?? e.localName} "${e.textContent!.trim().slice(0, 20)}" ${Math.round(e.getBoundingClientRect().right)}`).slice(-4));
  for (const e of document.querySelectorAll<HTMLElement>(`${within} *`)) {
    if (modal && !modal.contains(e) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('[data-el="skip"], [data-el="told"], script, :disabled, [aria-disabled="true"]')) continue;
    const name = `${e.closest('[data-part]')?.getAttribute('data-part') ?? 'page'} ${e.dataset.el ?? e.localName} "${(e.textContent!.trim() || (e as HTMLInputElement).value || '').slice(0, 20)}"`;
    if (e.matches('button, a[href]') && !e.matches('p > a') /* a link in a line of words is as high as the line */ && !e.matches('[data-part="radar"] > [data-el="mark"]') /* it takes no touch: a finger has the piece of the rim round it, 77 px (radar.css) */) { const r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) < least - .5) bad.push(`${name}: ${Math.round(r.width)} by ${Math.round(r.height)} px`); }
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()) && !(e.matches('input:not([type="checkbox"], [type="range"])') && (e as HTMLInputElement).value)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; // for a screen reader alone
    const under: string[] = []; let drawn = false;
    for (let n: HTMLElement | null = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); const one = s.backgroundImage.match(/^linear-gradient\((.+\)) 0px, \1 0px\)(?:, none)?$/)?.[1], flat = s.backgroundSize.startsWith('auto') && one; /* a hand over it is one colour more; one that has a size is a line at the foot, and no words stand on it */ drawn ||= !one && /gradient|url/.test(s.backgroundImage); /* and what its ::before draws under the words, when that is as large as a target: the step of a grid */ const b = getComputedStyle(n, '::before'), laid = b.content !== 'none' && b.position === 'absolute' && parseFloat(b.width) >= 20 && parseFloat(b.height) >= Math.min(20, n.clientHeight / 2) && b.clipPath === 'none' && beneath(n, b, e); if (laid && /gradient|url/.test(b.backgroundImage)) drawn = true; const key = n.matches('[data-part="queued-switch"] [data-el="words"]') ? getComputedStyle(n.previousElementSibling!) : null; /* its words lie over the key and not in it */ if (key && /gradient\((?!.+\) 0px, )|repeating/.test(key.backgroundImage)) drawn = true; under.unshift(...key ? [key.backgroundColor, ...key.backgroundImage.match(/rgb[^)]*\)/g)?.slice(-1) ?? []] : [], s.backgroundColor, ...flat ? [flat] : [], ...laid ? [b.backgroundColor] : []); if (!drawn && lay(['#000', s.backgroundColor]).join() === lay(['#fff', s.backgroundColor]).join()) break; }
    if (drawn) { over.push(name); continue; }
    words++; const back = [first, ...under], [x, y] = [light(lay(back)), light(lay([...back, getComputedStyle(e).color]))].sort((p, q) => q - p), ratio = (x + .05) / (y + .05); if (ratio < 4.5) bad.push(`${name}: ${ratio.toFixed(2)} to 1`);
  }
  return { bad: [...new Set(bad)], words, over };
}, within);
const settle = (page: Page) => page.evaluate(() => new Promise<void>(ok => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 30)))));
/** The same place in both modes. */
async function look(page: Page, theme: string, place: string, least = 10) {
  for (const mode of ['light', 'dark']) { await page.evaluate(m => { document.documentElement.dataset.mode = m; }, mode); await settle(page); const { bad, words, over } = await wrong(page); expect(bad, `${theme}, ${mode}, ${place}`).toEqual([]); expect(words + over.length, `${place}: words were there`).toBeGreaterThan(least); if (VALUES.includes(theme)) expect(over, `${theme}: a theme from values alone has no drawing under words`).toEqual([]); }
}

/** How much of a button is painted anew, from 0 to 1. */
const changed = (page: Page, was: Buffer, now: Buffer) => page.evaluate(async both => {
  const [a, b] = await Promise.all(both.map(async s => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
  let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(...[0, 1, 2].map(k => Math.abs(a[i + k] - b[i + k]))) > 24) n++; return n / (a.length / 4);
}, [was, now].map(b => b.toString('base64')));

test('fourteen themes, seven of them not on the board yet; the app has 20 components and names no theme', () => {
  expect([DRAWN.length, VALUES.length]).toEqual([7, 7]);
  const base = readdirSync(join(UI, 'lib/draw')).map(f => f.replace('.css', '')), parts = [...html.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]);
  expect(TAKEN.filter(p => p !== 'field')).toHaveLength(20); // `field` is what the form is made of
  for (const p of TAKEN) { expect(base, p).toContain(p); expect(parts, p).toContain(p); }
  expect([...new Set(parts)].filter(p => !base.includes(p)), 'a part that the base does not draw').toEqual([]);
  const whole = ['index.html', 'app.css', 'app.js'].map(f => readFileSync(join(APP, f), 'utf8')).join('\n');
  expect(whole).not.toMatch(/ class="(?!body"|numbers"|list"|stack")/); expect(whole).not.toMatch(/data-cell/);
  for (const theme of THEMES) expect(whole.toLowerCase(), theme).not.toMatch(new RegExp(`\\b${theme}\\b`));
});

test('another theme changes lib/look/ alone', async () => {
  const sums = async (theme: string) => { const lib = await taken(theme); return readdirSync(lib, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => join(e.parentPath, e.name).slice(lib.length + 1)).filter(f => !f.startsWith('look/') && f !== 'lock.json').sort().map(f => `${f} ${createHash('sha256').update(readFileSync(join(lib, f))).digest('hex')}`); };
  const [first, ...rest] = await Promise.all(THEMES.map(sums)); expect(first.length).toBeGreaterThan(80);
  for (const [i, one] of rest.entries()) expect(one, THEMES[i + 1]).toEqual(first);
  // the command that a person says: in a folder that is there
  const at = mkdtempSync(join(tmpdir(), 'example-')); cpSync(await taken('minimal'), at, { recursive: true }); await promisify(execFile)('python3', [join(UI, 'take.py'), '--look', 'tube', '--into', at]);
  const files = (lib: string) => readdirSync(lib, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => join(e.parentPath, e.name)).sort().map(f => [f.slice(lib.length + 1), readFileSync(f, 'utf8')]), tube = files(await taken('tube')); expect(files(at)).toEqual(tube); rmSync(at, { recursive: true });
  // and the drawings are not one drawing: no two themes give the same names
  const names = THEMES.map(t => readFileSync(join(UI, existsSync(join(UI, 'fronts', t)) ? 'fronts' : 'concepts', t, VALUES.includes(t) ? 'values.css' : 'theme.css'), 'utf8').replace(/\/\*.*?\*\//gs, '')); expect(new Set(names).size).toBe(THEMES.length);
});

for (const theme of THEMES) test(`${theme}: the app works and can be read, by day and by night`, async ({ page }) => {
  test.setTimeout(60_000); // one long way through the app, in place of a page for each step
  await page.setViewportSize({ width: 390, height: 844 }); const errors = await open(page, theme), rows = page.locator('tbody tr:visible'), count = page.locator('[data-el="lower"] > [data-el="count"]'), note = (words: string) => page.locator('#news [data-el="note"]:visible').filter({ hasText: words });
  expect(await page.evaluate(() => { const f = getComputedStyle(document.body).fontFamily.split(',')[0].replaceAll('"', ''); return [...document.fonts].some(one => one.family.replaceAll('"', '') === f && one.status === 'loaded'); }), 'the face of the theme is there').toBe(true);
  await expect(rows).toHaveCount(8); await look(page, theme, 'the list on a phone');
  // the menu on a phone, by key
  const menu = page.getByRole('button', { name: 'Menu' }); await menu.focus(); await page.keyboard.press('Enter'); await expect(page.locator('#main-menu')).toBeVisible(); await look(page, theme, 'the menu on a phone'); await page.keyboard.press('Escape'); await expect(page.locator('#main-menu')).toBeHidden(); await expect(menu).toBeFocused();
  // a hand on the loud button is seen, and a press too, with no colour that one must know: a part of it is painted anew
  await page.evaluate(() => scrollTo(0, 0)); const loud = page.getByRole('button', { name: 'New invoice' }), box = (await loud.boundingBox())!, clip = { x: Math.floor(box.x), y: Math.floor(box.y), width: Math.ceil(box.width), height: Math.ceil(box.height) }, shot = async () => { await settle(page); return page.screenshot({ clip }); };
  for (const mode of ['light', 'dark']) {
    await page.evaluate(m => { document.documentElement.dataset.mode = m; }, mode); await page.mouse.move(380, 830); const rest = await shot(); await loud.hover(); await page.waitForTimeout(200); const over = await shot(); await page.mouse.down(); await page.waitForTimeout(200); const down = await shot(); await page.mouse.move(380, 830); await page.mouse.up();
    expect(await changed(page, rest, over), `${theme}, ${mode}: a hand over it`).toBeGreaterThan(.02); expect(await changed(page, rest, down), `${theme}, ${mode}: a press`).toBeGreaterThan(.02);
  }
  // a form that is wrong is not sent; then it is right
  await page.getByRole('button', { name: 'New invoice' }).click(); const dialog = page.locator('#new-invoice'); await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog.locator('[data-el="errors"]')).toBeFocused(); await expect(dialog.getByText('Write the name', { exact: true })).toBeVisible(); await page.mouse.move(380, 830); /* the dialog grows: in WebKit the hand is still on the button then, and in Chromium beside it */ await look(page, theme, 'the form, wrong', 8);
  await dialog.getByLabel('Customer', { exact: true }).fill('Night Shop'); await dialog.getByLabel('Price').fill('12.5'); await page.keyboard.press('Enter'); await expect(dialog).toBeHidden(); await expect(note('Invoice 1059 is saved')).toBeVisible(); await expect(count).toHaveText('17 of 17 invoices'); await expect(rows.first()).toContainText('Night Shop'); await expect(rows.first()).toContainText('12.50');
  // at a desk: find, filter, and take the filter away
  await page.setViewportSize({ width: 1440, height: 900 }); const find = page.getByRole('searchbox', { name: 'Find an invoice' });
  await find.fill('mill'); await expect(count).toHaveText('4 of 17 invoices'); await expect(rows).toHaveCount(4); await find.fill('no such'); await expect(page.getByText('No invoice has these words')).toBeVisible(); await look(page, theme, 'nothing found'); await find.fill('');
  await page.getByRole('button', { name: 'Late', exact: true }).click(); await expect(count).toHaveText('3 of 17 invoices'); await page.locator('[data-part="tag"][data-value="late"] button').click(); await expect(count).toHaveText('17 of 17 invoices'); await expect(find).toBeFocused();
  // a sort, a page, some ticks
  await page.locator('thead').getByRole('button', { name: 'Customer' }).click(); await expect(rows.first()).toContainText('City Library'); await page.getByRole('button', { name: 'Page after' }).click(); await expect(page.locator('[data-part="pagination"] [data-el="output"]')).toHaveText('9 to 16 of 17'); await page.getByRole('button', { name: 'Page before' }).click();
  await page.getByLabel('Tick invoice 1053').check(); await page.getByLabel('Tick invoice 1057').check(); await expect(page.locator('[data-el="acts"] > [data-el="said"]')).toHaveText('2 ticked'); await look(page, theme, 'the list with two ticks'); await page.getByRole('button', { name: 'Mark as paid' }).click(); await expect(rows.filter({ hasText: '1053' })).toContainText('Paid'); await expect(page.locator('tbody input:checked')).toHaveCount(0);
  // one invoice beside the list, ticked, gone, and back
  await page.getByLabel('Tick invoice 1053').check();
  await page.getByRole('button', { name: 'Actions for invoice 1053' }).click(); await look(page, theme, 'the menu of a row'); await page.locator('#row-actions').getByRole('menuitem', { name: 'Open' }).click(); const panel = page.locator('#invoice'); await expect(panel.getByRole('heading', { name: 'Invoice 1053' })).toBeVisible(); await expect(panel).toContainText('2,360.00');
  await panel.getByRole('button', { name: 'Delete' }).click(); await expect(page.getByText('Delete invoice 1053?')).toBeVisible(); await look(page, theme, 'the panel, with its question'); await page.locator('#sure').getByRole('button', { name: 'Delete it' }).click(); await expect(count).toHaveText('16 of 16 invoices'); await expect(panel).toBeHidden(); await expect(page.locator('[data-el="acts"] > [data-el="said"]'), 'what is gone is not ticked').toHaveText('Tick rows to act on them'); await note('Invoice 1053 is deleted').getByRole('button', { name: 'Undo' }).click(); await expect(count).toHaveText('17 of 17 invoices');
  // the same page in the middle, and dense
  await page.setViewportSize({ width: 1024, height: 900 }); await look(page, theme, '1024 px'); await page.evaluate(() => { document.documentElement.dataset.size = 'dense'; }); for (const width of [1440, 1024, 390]) { await page.setViewportSize({ width, height: 900 }); await look(page, theme, `dense, ${width} px`); }
  expect(errors).toEqual([]);
});

// AR-22: the components that each theme drew by hand before. The app gets a second list of them, that of one slice, and then another theme by one line, as before.
const SLICES = { 'AR-22.1': ['contents', 'continue', 'copy', 'drawer', 'edit-list', 'fit', 'grouped-list', 'hidden-controls', 'link', 'long-press', 'questions', 'reader', 'slider-ticks', 'table', 'theme', 'tick-row', 'wide', 'bands', 'breath-ring', 'halo'],
  'AR-22.2': ['alert', 'button', 'choice', 'danger', 'disclosure', 'gallery', 'row', 'sheet', 'switch', 'tabs', 'tiles', 'toast'],
  'AR-22.3': ['cited-answer', 'dial', 'facets', 'fader', 'film', 'filter-rail', 'find-all', 'glossary', 'ladder', 'language', 'line-in-place', 'number-drag', 'picked-card', 'picture-dictionary', 'queued-switch', 'role-rows', 'step-grid', 'task-cards', 'thread', 'trail-reader', 'work-steps'],
  'AR-22.4': ['bloom', 'card', 'handpan', 'harmony-pad', 'pager', 'radar', 'scenes', 'slider', 'sphere', 'sphere-swap', 'strip', 'touch-pad'] };
/** The 21 of AR-22.3 are empty until an app fills them: each gets the data that the board gives it (ui/gallery/board_*.js), in a box as high as its tile. */
const HIGH: Record<string, number> = { 'cited-answer': 420, dial: 340, facets: 560, fader: 340, film: 480, 'find-all': 520, glossary: 520, ladder: 560, language: 460, 'line-in-place': 460, 'number-drag': 200, 'picked-card': 320, 'picture-dictionary': 520, 'queued-switch': 300, 'role-rows': 460, 'step-grid': 340, 'task-cards': 560, thread: 520, 'trail-reader': 480, 'work-steps': 460 };
const HIGH_4: Record<string, number> = { bloom: 360, handpan: 360, 'harmony-pad': 380, radar: 360, scenes: 200, sphere: 380, 'sphere-swap': 380, 'touch-pad': 360 };
/** What an app writes for the twelve of AR-22.4: the data of a ball, and a music that stands. No word of a drawing: the base draws them. */
const FILL_4 = `import { garden, kitchen } from './lib/board_data.js'; import { begin } from './lib/board_turns.js'; import { fill } from './lib/instruments/sphere.js';
begin([...document.querySelectorAll('[data-part="radar"], [data-part="bloom"], [data-part="strip"]')]); [...document.querySelectorAll('[data-part="sphere"]')].forEach((ball, i) => fill(ball, i === 2 ? kitchen() : garden()));`;
const FILL = `import { listUnder, week, finder, pottery, piano } from './lib/board_tasks.js'; import { reading } from './lib/board_reading.js'; import { show } from './lib/board_book.js'; import { beds, cardOf, diary, sectionsOf } from './lib/board_data.js';
${['task-cards', 'facets', 'ladder', 'role-rows', 'thread', 'picked-card', 'filter-rail'].map((p, i) => `import * as m${i} from './lib/instruments/${p}.js';`).join(' ')}
const at = p => document.querySelector('#' + p + ' [data-part]');
for (const p of ['trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps']) reading[p](document.querySelector('#' + p + ' [data-part="' + p + '"]')); for (const p of ['glossary', 'picture-dictionary', 'film', 'language']) show(at(p));
at('task-cards').dataset.scroll = ''; m0.fill(at('task-cards'), week()); listUnder(at('facets')); m1.fill(at('facets'), finder()); m2.fill(at('ladder'), pottery()); m3.fill(at('role-rows'), piano()); m4.fill(at('thread'), diary()); m5.fill(at('picked-card'), cardOf(beds(), 'rose')); m6.fill(at('filter-rail'), { sections: sectionsOf(beds()) });`;
const file = (part: string) => ['parts', 'instruments'].map(d => join(UI, 'lib', d, `${part}.html`)).find(existsSync)!;
/** The words 40 percent longer, as another language can have them. */
const longer = (html: string) => html.replace(/>([^<>\n]*[a-z][^<>\n]*)</g, (_, words) => `>${words}${words.trim().length > 2 ? ` ${'nomena'.repeat(9).slice(0, Math.ceil(words.trim().length * .4))}` : ''}<`);
/** Each canvas of the page has a picture: some pixels are drawn, and in more than one colour. */
const drawn = (page: Page, say: string) => expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLCanvasElement>('canvas:not([data-part="scenes"])')].filter(c => { c.scrollIntoView({ block: 'center' }); const g = c.width > 9 && c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, seen = new Set<number>(); if (g) for (let i = 0; i < g.length; i += 4) if (g[i + 3] > 200) seen.add(g[i] << 16 | g[i + 1] << 8 | g[i + 2]); return seen.size < 2; }).map(c => c.closest('section')!.id)), { message: say, timeout: 15_000 }).toEqual([]);
for (const theme of THEMES) for (const [slice, SHARED] of Object.entries(SLICES)) test(`${theme}: the app holds each component that the themes drew by hand before ${slice}, with its one markup`, async ({ page }) => {
  const FROM = [...new Set(SHARED.map(p => existsSync(file(p).replace('.html', '.json')) ? p : readFileSync(file(p), 'utf8').match(/data-part="([\w-]+)"/)![1]))];
  test.setTimeout(90_000); const lib = mkdtempSync(join(tmpdir(), 'example-')); await promisify(execFile)('python3', [join(UI, 'take.py'), ...TAKEN, ...FROM, '--look', theme, '--into', lib]); made.set(`${theme} ${slice}`, Promise.resolve(lib));
  for (const part of SHARED) expect(readFileSync(join(lib, 'look/markup', `${part}.html`), 'utf8'), part).toBe(readFileSync(file(part), 'utf8').trim() + '\n');
  const scripts = FROM.flatMap(p => [p, `instruments/${p}`]).filter(p => existsSync(join(lib, `${p}.js`))), box: Record<string, string> = { 'breath-ring': 'height: 300px; container-type: size', halo: 'width: 162px', bands: 'height: 560px', 'hidden-controls': 'display: grid; height: 200px', ...['AR-22.3', 'AR-22.4'].includes(slice) && Object.fromEntries(Object.entries(slice === 'AR-22.3' ? HIGH : HIGH_4).map(([p, high]) => [p, `display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: ${high}px`])) };
  const body = (words: (html: string) => string) => SHARED.map(p => `<section id="${p}" style="${box[p] ?? ''}">${words(readFileSync(file(p), 'utf8').replace(/ id="| for="| aria-(?:controls|labelledby)="| data-(?:drawer|scrim|opens|toasts)="| href="#/g, m => `${m}x-`))}</section>`).join('');
  await page.setViewportSize({ width: 390, height: 844 }); const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  const at = (words = (html: string) => html) => page.route('http://example.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1) || 'index.html', from = path.startsWith('lib/board_') ? join(UI, 'gallery', path.slice(4)) : path.startsWith('lib/') ? join(lib, path.slice(4)) : join(APP, path); if (!existsSync(from)) return r.fulfill({ status: 404 }); const text = readFileSync(from);
    return r.fulfill({ contentType: KIND[extname(from)] ?? 'text/plain', body: path !== 'index.html' ? text : text.toString().replace(/<main([^>]*)>[\s\S]*<\/main>/, (_, rest) => `<main${rest}>${body(words)}</main>`).replace(/<script type="module" src="[^"]*"><\/script>/, `<script type="module">${scripts.map(p => `import './lib/${p}.js';`).join('')} import { mount } from './lib/core.js'; mount(document); window.ready = true;</script>`) });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const words of [undefined, longer]) {
    await at(words); await page.goto('http://example.test/'); await page.waitForFunction(() => (window as any).ready); await page.evaluate(() => document.fonts.ready.then(() => null));
    if (slice === 'AR-22.3') {
      await page.addScriptTag({ type: 'module', content: `${FILL} window.filled = true;` }); await page.waitForFunction(() => (window as any).filled); await settle(page);
      for (const part of SHARED) expect(await page.locator(`#${part} [data-part="${part === 'fader' || part === 'number-drag' ? 'dial' : part}"]`).first().evaluate(e => e.childElementCount), `${part} has something in it`).toBeGreaterThan(0);
      // what a script wrote gets its longer words where it stands
      if (words) await page.evaluate(() => { const all = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT), nodes: Text[] = []; while (all.nextNode()) nodes.push(all.currentNode as Text); for (const n of nodes) { const w = n.data.trim(); if (w.length > 2 && /[a-z]/.test(w) && !/nomena|nom?$/.test(w)) n.data += ` ${'nomena'.repeat(9).slice(0, Math.ceil(w.length * .4))}`; } });
    }
    if (slice === 'AR-22.4') { await page.addScriptTag({ type: 'module', content: `${FILL_4} window.filled = true;` }); await page.waitForFunction(() => (window as any).filled); await settle(page); await drawn(page, `${theme}, ${words ? 'longer words' : ''}`); }
    for (const size of ['', 'dense']) for (const width of [390, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 }); await page.evaluate(s => { document.documentElement.dataset.size = s; }, size); await look(page, theme, `${words ? 'longer words, ' : ''}${size} ${width} px`, 40);
      // no word goes out of its box and none is cut, but in what says so itself: a line with three dots, and what scrolls
      expect(await page.evaluate(names => names.flatMap(id => [...document.querySelectorAll<HTMLElement>(`#${id} *`)].filter(e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()) && !e.closest('[data-part="wide"], [data-part="table"], [data-el="said"]') && (!names.includes('glossary') || e.getBoundingClientRect().width > 2) /* of the 21 of AR-22.3: words for a screen reader alone */ && !(names.includes('glossary') && (() => { for (let n = e.parentElement; n && n.id !== id; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n).overflowX) && n.scrollWidth > n.clientWidth + 1 && n.clientHeight < 100) return true; return false; })()) /* and a strip that a finger moves to the side */).filter(e => { const words = document.createRange(); words.selectNodeContents(e); const w = words.getBoundingClientRect(), b = document.getElementById(id)!.getBoundingClientRect(), s = getComputedStyle(e); return s.textOverflow !== 'ellipsis' && (w.right > b.right + 1 || w.left < b.left - 1 || e.scrollWidth > e.clientWidth + 1 && s.display !== 'inline' && !(e.querySelector('[data-el="mark"]') && (() => { const all = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(); while (all.nextNode()) { r.selectNodeContents(all.currentNode); if (r.getBoundingClientRect().right > e.getBoundingClientRect().right + 1) return false; } return true; })()) /* the target of a number at the end of a line is larger than the number */); }).map(e => `${id} ${e.dataset.el ?? e.localName} "${e.textContent!.trim().slice(0, 30)}"`)), SHARED), `${theme}, ${size} ${width} px`).toEqual([]);
    }
    // what lies over the page: a sheet with a field in it, the sheet with all pictures, and a note. Open, it stays in the window, and its words are whole
    if (slice === 'AR-22.2') for (const [size, width] of [['', 390], ['dense', 390], ['', 1024], ['', 1440]] as const) for (const [opener, box] of [['#sheet [data-el="opener"]', '#x-sheet'], ['#gallery [data-el="more"]', '#x-pictures'], ['#toast [data-el="opener"]', '#toast [data-el="note"]']]) {
      const say = `${words ? 'longer words, ' : ''}${size} ${width} px, ${box}`; await page.setViewportSize({ width, height: 844 }); await page.evaluate(s => { document.documentElement.dataset.size = s; }, size);
      await page.locator(opener).evaluate((b: HTMLElement) => b.click()); /* the menu of the app has no script here, and lies over it */ await expect(page.locator(box), say).toBeVisible(); await look(page, theme, say, box === '#x-sheet' ? 5 : box === '#x-pictures' ? 1 : 10); // of a sheet its own words alone
      expect(await page.locator(box).evaluate(e => { const r = e.getBoundingClientRect(); return [r.left >= -1, r.top >= -1, r.right <= innerWidth + 1, r.bottom <= innerHeight + 1, ...[...e.querySelectorAll<HTMLElement>('[data-el]')].filter(c => c.checkVisibility() && !c.querySelector('img')).map(c => c.scrollWidth <= c.clientWidth + 1 || getComputedStyle(c).display === 'inline' || c.outerHTML.slice(0, 60))].filter(v => v !== true); }), say).toEqual([]);
      await page.locator(`${box} [data-el="close"]`).evaluate((b: HTMLElement) => b.click()); await expect(page.locator(box), say).toBeHidden();
    }
    await page.evaluate(() => { document.documentElement.dataset.size = ''; });
    // under a hand and under a press the words can be read too. The press ends beside the thing, so nothing happens
    if (!words) for (const mode of ['light', 'dark']) {
      await page.evaluate(m => { document.documentElement.dataset.mode = m; }, mode); const bad: string[] = []; let hands = 0;
      // a list of forty rows is one row for this question: one of each kind, by its part, its element and its state
      if (slice === 'AR-22.3') await page.evaluate(() => { const seen = new Set<string>(); for (const e of document.querySelectorAll<HTMLElement>('main > section :is(button, a, summary)')) { const kind = [e.closest('main > section')!.id, e.parentElement!.dataset.el, e.localName, ...[...e.attributes].filter(a => /^(data-(?!role|id|to|page|item|name|text|key|try)|aria-(?:pressed|checked|expanded|current))/.test(a.name)).map(a => a.name + (a.value.length < 8 ? a.value : ''))].join(' '); if (e.checkVisibility() && !seen.has(kind)) { seen.add(kind); e.dataset.try = ''; } } });
      if (slice === 'AR-22.3') for (let n = 0, all = await page.locator('[data-try]').count(); n < all; n++) {
        const at = await page.evaluate(n => { const e = document.querySelectorAll<HTMLButtonElement>('[data-try]')[n]; if (!e || e.disabled || !e.checkVisibility()) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(), x = r.x + Math.min(r.width / 2, 60), y = r.y + r.height / 2; return { x, y, id: e.closest('main > section')!.id, hit: !!document.elementFromPoint(x, y)?.closest('[data-try]') }; }, n); if (!at) continue; hands += +at.hit;
        await page.mouse.move(at.x, at.y); bad.push(...(await wrong(page, `#${at.id}`)).bad.map(b => `a hand: ${b}`)); await page.mouse.down(); bad.push(...(await wrong(page, `#${at.id}`)).bad.filter(b => !/: \d+ by \d+ px$/.test(b)) /* a key that goes in under the hand is 4 percent smaller for that moment; how large it is was asked at rest */.map(b => `a press: ${b}`)); await page.mouse.move(0, 0); await page.mouse.up();
      }
      else for (const one of await page.locator(SHARED.map(p => `#${p} :is(button, a, summary)`).join()).all()) if (await one.isVisible() && await one.isEnabled()) {
        await one.scrollIntoViewIfNeeded(); await one.hover({ force: true }); bad.push(...(await wrong(page)).bad.map(b => `a hand: ${b}`)); await page.mouse.down(); bad.push(...(await wrong(page)).bad.map(b => `a press: ${b}`)); await page.mouse.move(0, 0); await page.mouse.up();
      }
      if (slice === 'AR-22.3') expect(hands, 'things under a hand').toBeGreaterThan(50);
      expect([...new Set(bad)], `${theme}, ${mode}`).toEqual([]);
    }
    await page.unrouteAll();
  }
  expect(errors).toEqual([]);
});

test('a theme that nobody can read, and one that goes out at the side, are found', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await open(page, 'minimal', ':root, [data-mode], [data-size] { --a-quiet: #aaa; --a-hit: 30px } [data-part="page-head"] { min-width: 420px }');
  const { bad } = await wrong(page); for (const what of [/to 1$/, /by \d+ px$/, /out at the side$/]) expect(bad.some(b => what.test(b)), String(what)).toBe(true);
});

test('AR-22.3: a fold of an app in the results of a filter, an old large view in a cell, and what is picked where the system gives the colours', async ({ page }) => {
  test.setTimeout(60_000); await page.emulateMedia({ reducedMotion: 'reduce' });
  const css = (theme: string) => execFileSync('python3', ['-c', `import sys; from pathlib import Path; sys.path.insert(0, sys.argv[1]); import take
class Here:
    name, there = "here", {f"ui/{p.relative_to(Path(sys.argv[1])).as_posix()}" for d in ("lib", "concepts", "fronts") for p in (Path(sys.argv[1]) / d).rglob("*") if p.is_file()}
    read = staticmethod(lambda n: (Path(sys.argv[1]).parent / n).read_bytes())
print(take.look_of(sys.argv[2], ["disclosure", "facets", "find-all", "glossary", "picture-dictionary", "language", "ladder"], Here)["look/look.css"].decode())`, UI, theme], { encoding: 'utf8', maxBuffer: 1 << 27 });
  const fold = '<details data-part="disclosure"><summary data-el="summary">More</summary><p data-el="body">Words</p></details>';
  for (const theme of [...DRAWN, 'minimal']) {
    await page.emulateMedia({ forcedColors: 'none' });
    await page.setContent(`<style>${css(theme)}</style><main><div id="alone">${fold}</div><div data-part="facets"><div data-el="results">${fold}</div></div>
      <div data-cell="picture-dictionary"><div data-part="picture-dictionary"><div data-el="about" class="old"><p data-place id="old">1 of 4</p></div></div></div>
      ${['glossary', 'picture-dictionary', 'language'].map(p => `<div data-part="${p}"><button data-to aria-current="true" aria-checked="true">A</button><button data-to aria-checked="false">B</button></div>`).join('')}
      <div data-part="ladder"><p data-ask="done"><i data-box></i></p></div><div data-part="find-all"><button data-el="row" aria-current="true">A</button><button data-el="row">B</button></div></main>`);
    const folds = await page.locator('summary').evaluateAll(all => all.map(e => { const s = getComputedStyle(e); return [s.minHeight, s.display, getComputedStyle(e, '::after').width].join(' '); }));
    expect(new Set(folds).size, `${theme}: ${folds}`).toBe(1); expect(folds[0], theme).toMatch(/^\d{2}px flex/);
    expect(await page.locator('#old').evaluate(e => getComputedStyle(e).color === getComputedStyle(e.parentElement!).color && getComputedStyle(e).fontSize === getComputedStyle(e.parentElement!).fontSize), `${theme}: no rule of the base reaches the old line`).toBe(true);
    await page.emulateMedia({ forcedColors: 'active' });
    for (const part of ['glossary', 'picture-dictionary', 'language']) { const [one, other] = await page.locator(`[data-part="${part}"] > [data-to]`).evaluateAll(all => all.map(e => getComputedStyle(e).backgroundColor)); expect(one, `${theme}, ${part}`).not.toBe(other); expect(one).not.toMatch(/, 0\)$/); }
    expect(await page.locator('[data-ask] > [data-box]').evaluate(e => { const at = document.body.appendChild(document.createElement('i')); at.style.cssText = 'forced-color-adjust: none; background: Canvas'; return getComputedStyle(e, '::after').backgroundColor !== getComputedStyle(at).backgroundColor; }), `${theme}: a tick`).toBe(true);
    expect(await page.locator('[data-el="row"]').evaluateAll(all => all.map(e => getComputedStyle(e).borderInlineStartWidth === '6px')), theme).toEqual([true, false]);
    // and the focus can be seen on both: a page by day on a system by night
    await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
    // a line inside the control stands on its ground, and one outside on that of the page (ui/lib/forced.css draws it inside on what is picked)
    for (const one of [...['glossary', 'picture-dictionary', 'language'].map(p => `[data-part="${p}"] > [aria-current="true"]`), '[data-el="row"][aria-current="true"]']) {
      const at = page.locator(one); await page.keyboard.press('Tab'); await at.focus();
      const [style, contrast] = await at.evaluate((e: HTMLElement) => {
        const i = document.body.appendChild(document.createElement('i')); i.style.cssText = 'forced-color-adjust: none; background: Canvas';
        const s = getComputedStyle(e), inside = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset) <= 0, own = s.backgroundColor, ground = inside && !/, 0\)$/.test(own) ? own : getComputedStyle(i).backgroundColor;
        const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!, light = (...all: string[]) => { for (const one of all) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const page = getComputedStyle(i).backgroundColor, [x, y] = [light(page, ground), light(page, ground, s.outlineColor)].sort((p, q) => q - p); i.remove(); return [s.outlineStyle, (x + .05) / (y + .05)] as const;
      });
      expect(style, `${theme}, ${one}`).not.toBe('none'); expect(contrast, `${theme}, ${one}: the line of the focus on its ground`).toBeGreaterThanOrEqual(3);
    }
  }
});

test('the save key of edit-in-place answers a hand and a press, in each theme from values alone', async ({ page }) => {
  test.setTimeout(60_000); await page.emulateMedia({ reducedMotion: 'reduce' }); const css = (theme: string) => execFileSync('python3', ['-c', `import sys; from pathlib import Path; sys.path.insert(0, sys.argv[1]); import take
class Here: name, there, read = 'here', {f'ui/{p.relative_to(sys.argv[1]).as_posix()}' for p in Path(sys.argv[1]).rglob('*') if p.is_file()}, staticmethod(lambda n: (Path(sys.argv[1]).parent / n).read_bytes())
print(take.look_of(sys.argv[2], ['edit-in-place'], Here)['look/look.css'].decode())`, UI.replace(/\/$/, ''), theme], { encoding: 'utf8', maxBuffer: 1 << 26 });
  for (const theme of VALUES) {
    await page.setContent(`<style>${css(theme).replace(/@import[^;]+;|@font-face\s*\{[^}]*\}/g, '')} main { padding: 60px }</style><main><div data-part="edit-in-place"><div data-el="edit"><input data-el="input" value="A"><button type="button" data-el="save"></button><button type="button" data-el="cancel"></button></div></div></main>`);
    const save = page.locator('[data-el="save"]'), box = (await save.boundingBox())!, clip = { x: Math.ceil(box.x), y: Math.ceil(box.y), width: Math.floor(box.width), height: Math.floor(box.height) }, shot = async () => { await settle(page); return page.screenshot({ clip }); };
    await page.mouse.move(0, 0); const rest = await shot(); await save.hover(); const over = await shot(); await page.mouse.down(); const down = await shot(); await page.mouse.up();
    expect(await changed(page, rest, over), `${theme}: a hand over it`).toBeGreaterThan(.02); expect(await changed(page, rest, down), `${theme}: a press`).toBeGreaterThan(.02);
  }
});
