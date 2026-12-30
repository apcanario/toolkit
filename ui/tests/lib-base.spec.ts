// The base: one markup for each part, and a theme that is one file. The same page and the same tests in each look that has a theme.css; only the address of one style sheet is another one.
// The parts come as an app gets them, from take.py, which reads a commit: a change in ui/ is here after `git commit`.
import { expect, test, type Page } from '@playwright/test';
import jsqr from 'jsqr';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const UI = new URL('../', import.meta.url).pathname, PARTS = readdirSync(join(UI, 'lib/draw')).filter(f => f.endsWith('.css')).map(f => f.replace('.css', '')).filter(p => !['names', 'button', 'field'].includes(p)).sort();
/** The file with the one markup: of a standard part, or of an instrument. */
const own = (part: string) => ['parts', 'instruments'].map(d => join(UI, 'lib', d, `${part}.html`)).find(existsSync)!;
/** The names for take.py. A drawing can be of a form, as halo of breath-ring: the form comes with its part. */
const NAMES = [...new Set(PARTS.map(p => existsSync(own(p).replace('.html', '.json')) ? p : readFileSync(own(p), 'utf8').match(/data-part="([\w-]+)"/)![1]))];
const THEMES = ['fronts', 'concepts'].flatMap(d => readdirSync(join(UI, d)).filter(n => existsSync(join(UI, d, n, 'theme.css'))));
const FORMS = ['field', 'select', 'search', 'combobox', 'multiselect', 'tag-field', 'number-field', 'field-extras', 'time-field', 'date-range', 'switch-field', 'range-slider', 'checkbox', 'radio', 'upload', 'edit-in-place', 'form', 'form-steps'];
const FRAME = ['top-bar', 'side-nav', 'breadcrumbs', 'many-tabs', 'page-head', 'product-menu', 'commands', 'tree', 'list-to-select', 'move-by-hand', 'two-panes', 'pick-in-levels', 'tour']; // AR-21.6
const GOES = ['progress', 'waiting', 'grey-forms', 'message-to-close', 'app-message', 'error-page', 'used-space']; // AR-21.7
const KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const made = new Map<string, string>();
const taken = (theme: string, parts = NAMES) => made.get(theme + parts) ?? (made.set(theme + parts, (() => { const to = mkdtempSync(join(tmpdir(), 'base-')); execFileSync('python3', [join(UI, 'take.py'), ...parts, '--look', theme, '--into', to], { stdio: 'pipe' }); return to; })()), made.get(theme + parts)!);
test.afterAll(() => { for (const to of made.values()) rmSync(to, { recursive: true }); made.clear(); }); // a worker can come back to this file after it
const markup = (to: string, part: string) => readFileSync(join(to, 'look/markup', `${part}.html`), 'utf8');

/** The page of an app. `look` stands in one place of it, in the address of the style sheet. */
async function app(page: Page, look: string, { css = '', body = '', mode = 'light', size = '' } = {}) {
  const to = taken(look), scripts = NAMES.flatMap(p => [p, `instruments/${p}`]).filter(p => existsSync(join(to, `${p}.js`)));
  const html = `<!doctype html><html lang="en" data-mode="${mode}"${size && ` data-size="${size}"`}><meta charset="utf-8"><title>app</title><link rel="stylesheet" href="/look/look.css"><style>body { margin: 0; padding: 16px; background: var(--a-page) } section { margin-block-end: 24px } :is(#bloom, #handpan, #harmony-pad, #radar, #scenes, #sphere, #sphere-swap, #touch-pad) { height: 358px } /* an app gives these a box with a height */ ${css}</style>${body || PARTS.map(p => `<section id="${p}">${markup(to, p)}</section>`).join('')}
    <script type="module">${scripts.map(p => `import './${p}.js';`).join('')} import { mount } from './core.js'; window.told = []; document.addEventListener('partchange', e => told.push([e.target.dataset.part, Object.keys(e.detail).sort().join()])); mount(document); window.ready = true;</script></html>`;
  await page.route('http://base.test/**', r => { const path = new URL(r.request().url()).pathname; if (path === '/') return r.fulfill({ contentType: 'text/html', body: html }); const f = join(to, path); return existsSync(f) ? r.fulfill({ contentType: KIND[extname(f)] ?? 'text/plain', body: readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await page.goto('http://base.test/'); await page.waitForFunction(() => (window as any).ready); await page.evaluate(() => document.fonts.ready.then(() => null));
}

test('one markup: that of the library, the same in each theme, with no class', () => {
  expect(THEMES.length).toBeGreaterThanOrEqual(4);
  for (const part of PARTS) for (const theme of THEMES) expect(markup(taken(theme), part), `${theme} ${part}`).toBe(readFileSync(own(part), 'utf8').trim() + '\n');
});

for (const theme of THEMES) test(`${theme}: after "Save all" of an upload no row and no button moves, large and dense`, async ({ page }) => {
  const body = readFileSync(join(UI, 'lib/parts/upload.save.html'), 'utf8').match(/<main>([^]*)<\/main>/)![1], places = () => page.locator('[data-el="row"]:not([hidden]), [data-el="save-all"]').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [r.top, r.height].map(Math.round); }));
  for (const size of ['', 'dense']) {
    await app(page, theme, { body, size }); await page.evaluate(async () => { const { saves } = await import('/upload.js' as string); saves(document.querySelector('[data-part="upload"]'), () => new Promise(done => { (window as any).done = done; })); });
    await page.locator('#bills').setInputFiles(['a', 'b', 'c'].map(n => ({ name: `${n}.pdf`, mimeType: 'application/pdf', buffer: Buffer.alloc(2000) }))); const rest = await places(); expect(rest).toHaveLength(4);
    await page.getByRole('button', { name: 'Save all' }).click(); expect(await places(), `${size} at once`).toEqual(rest); await expect(page.locator('[data-el="start"]').first()).toBeVisible(); expect(await places(), `${size} the line is there`).toEqual(rest);
    await page.evaluate(() => (window as any).done()); await expect(page.locator('[data-el="start"]').nth(1)).toBeVisible(); expect(await places(), `${size} the first one is there and the next one goes`).toEqual(rest); await page.unrouteAll();
  }
});

for (const theme of THEMES) for (const mode of ['light', 'dark']) test(`${theme}, ${mode}: the parts work and stand right at 390, 1024 and 1440 px, large and dense`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await app(page, theme, { mode });
  for (const size of ['', 'dense']) for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 }); await page.evaluate(s => { document.documentElement.dataset.size = s; return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); }, size); // a top-bar folds one frame after the window got narrower
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} ${size}: nothing goes out at the side`).toBeLessThanOrEqual(0);
    // the name of a file is as high as its words, and all of its tile is the target: a press at each side of the middle of the tile, on the picture too, must reach the name
    const small = await page.evaluate(least => { const tile = (b: Element, least: number) => { const t = b.closest('[data-part="file-preview"]'); if (!t || b.getAttribute('data-el') !== 'name') return false; t.scrollIntoView({ block: 'center' }); const r = t.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, h = least / 2; const all = [[0, 0], [-h, 0], [h, 0], [0, -h], [0, h]].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy) === b); scrollTo(0, 0); /* or a chart comes near and draws itself */ return all; }; return [...document.querySelectorAll('button, a')].filter(b => (b as HTMLElement).offsetParent && !b.closest('[contenteditable="true"]') /* a link in a text that one writes is words, and no press opens it */ && !b.matches('[data-part="radar"] > [data-el="mark"]') /* takes no touch: the finger has the piece of the rim round it */ && !b.matches('p > a') /* and a link in a line of words is as high as the line */ && Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height) < least && !tile(b, least)).map(b => b.outerHTML.slice(0, 80)); }, size ? 24 : 44);
    expect(small, `${width} ${size}: a target is large enough`).toEqual([]);
  }
  await page.setViewportSize({ width: 390, height: 900 }); await page.evaluate(() => { document.documentElement.dataset.size = ''; });
  // a tag goes, and the focus goes to the next one
  await page.locator('#tag').getByRole('button').first().click();
  await expect(page.locator('#tag [data-part="tag"]')).toHaveCount(2);
  expect(await page.evaluate(() => document.activeElement!.closest('section')!.id)).toBe('tag');
  // cut words open and close by key
  const all = page.locator('#cut-words').getByRole('button').first(); await all.focus(); await page.keyboard.press('Enter');
  await expect(all).toHaveAttribute('aria-expanded', 'true'); await page.keyboard.press('Space'); await expect(all).toHaveAttribute('aria-expanded', 'false');
  // the picture or the letters, and a count that is heard in full
  await expect(page.locator('#person [data-part="person"]').nth(1)).toHaveAttribute('data-is', 'letters');
  await expect(page.locator('#count').getByRole('button', { name: 'Orders 128 new' })).toBeVisible();
  // the same words to the app. A stage says how large its work is each time the window has changed, as it did here six times: lib-stage.spec.ts asks when it does. The contents say which place is in view, as the page scrolls
  expect(await page.evaluate(() => (window as any).told.map((t: string[]) => t[0]).filter((of: string) => of !== 'stage' && of !== 'contents'))).toEqual(['tag', 'cut-words', 'cut-words']);
  // a hand on a button is seen, and a press too
  const act = page.locator('#record-facts').getByRole('button'), look = () => act.evaluate(b => { const s = getComputedStyle(b); return s.backgroundImage + s.backgroundColor + s.color; });
  await act.scrollIntoViewIfNeeded(); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.mouse.move(0, 0); const rest = await look(); await act.hover(); const over = await look(); await page.mouse.down(); const down = await look(); await page.mouse.up();
  expect(new Set([rest, over]).size, 'hover').toBe(2); expect(down, 'pressed').not.toBe(rest);
});

// What comes into grey-forms is of the app, and no drawing of the base. data-el="told" is heard and not seen. The value of a list, and the two of pick-rows, are hidden, an input of type hidden is never painted, an input of type hidden is never painted, and the input of an upload lies unseen over its place. Neither is the one with the value of a month
test('a page with rules of its own for all elements does not take the drawing away', async ({ page }) => {
  const see = () => page.evaluate(() => [...document.querySelectorAll('section [data-part], section [data-part] [data-el]:not([data-part="grey-forms"] > [data-el="content"], [data-el="told"], [type="hidden"], [data-part="month"] > [data-el="input"][hidden], [type="hidden"], [data-el="value"][hidden], [data-el="entire"][hidden], [data-el="area"] > input)')].map(e => { const s = getComputedStyle(e); return [s.padding, s.margin, s.backgroundColor, s.color, s.font, s.border, s.borderRadius, s.boxShadow, s.letterSpacing, s.textTransform, s.minWidth, e.matches('[type="range"]') ? s.width : '', `${e.closest('section')!.id} ${(e as HTMLElement).dataset.el ?? (e as HTMLElement).dataset.part}`].join('|'); }));
  // at rest: in a box that asks for its own width Chromium styles a button a second time as the page loads, and it fades for 140 ms
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await app(page, 'grv'); const was = await see(); await page.unrouteAll();
  await app(page, 'grv', { css: '* { margin: 0; padding: 0 } button, input { background: hotpink; border: 3px solid; font: 9px serif; border-radius: 9px; box-shadow: 0 0 9px; letter-spacing: 3px; text-transform: uppercase; min-width: 120px } p, h3, dt { color: hotpink }' });
  expect(await see()).toEqual(was); await page.unrouteAll();
  // an app has rules for a label, a line of a list and an input too, as what one fills in is made of them
  const form = (all: string[]) => all.filter(s => FORMS.includes(s.split('|').at(-1)!.split(' ')[0]));
  await app(page, 'grv', { css: 'input { width: 50%; margin: 9px } label { display: block; margin: 0 0 8px; letter-spacing: 2px; text-transform: uppercase } li { margin: 0 0 7px; padding: 4px; color: hotpink }' });
  expect(form(was).length).toBeGreaterThan(100); expect(form(await see())).toEqual(form(was)); await page.unrouteAll();
  // AR-21.5: and rules for a cell, a heading, a list and a paragraph, as a table and a history are made of them. The li of a tag in table-bar is of `tag`, which stands in the backlog
  const ten = () => page.evaluate(TEN => [...document.querySelectorAll<HTMLElement>(TEN.map(p => `#${p} :is([data-part], [data-el], th, td, caption, label, ul, li)`).join())].filter(e => e.checkVisibility() && !e.closest('[data-part="tag"]')).map(e => { const s = getComputedStyle(e); return [s.padding, s.margin, s.font, s.letterSpacing, s.textTransform, s.textAlign, s.verticalAlign, s.display, `${e.closest('section')!.id} ${e.dataset.el ?? e.localName} ${e.textContent!.trim().slice(0, 12)}`].join('|'); }), ['work-table', 'pick-rows', 'act-on-many', 'table-bar', 'open-rows', 'own-columns', 'cells-to-edit', 'huge-table', 'pagination', 'history']);
  const open = () => page.evaluate(() => document.querySelector<HTMLElement>('#own-columns-box')!.showPopover());
  await app(page, 'grv'); await open(); const tables = await ten(); expect(tables.length).toBeGreaterThan(200); await page.unrouteAll();
  await app(page, 'grv', { css: 'p { margin: 0 0 1em } ul, ol { margin: 0 0 1em; padding-left: 2em } li { margin-bottom: 8px } h3, h4 { margin: 1.5em 0 .5em; letter-spacing: 1px } label { display: block; margin-bottom: 6px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase } th { text-align: center; text-transform: uppercase; letter-spacing: 1px; font-size: 12px } td { vertical-align: top; font-size: 14px }' }); await open();
  expect(await ten()).toEqual(tables);
});

test('a theme with a pill for a corner: a box that opens keeps its words', async ({ page }) => {
  await app(page, 'grv', { css: ':root, [data-mode], [data-size] { --a-corner: 999px }' });
  const round = (sel: string) => page.locator(sel).first().evaluate(e => getComputedStyle(e).borderTopLeftRadius);
  expect(await round('#popover button')).toBe('999px');
  for (const sel of ['[data-part="menu"]', '[data-part="popover"]', '[data-part="small-question"]', '[data-part="help-button"] > [data-el="box"]', '[data-part="dialog"]']) expect(await round(sel), sel).toBe('20px');
});

for (const theme of THEMES) test(`${theme}: a small question on its way can be read, also with a loud act`, async ({ page }) => {
  {
    await app(page, theme);
    const [ink, ground] = await page.evaluate(() => { const act = document.querySelector('#small-question [data-el="act"]')!; act.setAttribute('data-kind', 'main'); act.setAttribute('aria-disabled', 'true'); const s = getComputedStyle(act); return [s.color, s.backgroundColor]; });
    expect(ink, theme).not.toBe(ground); expect(ground, theme).toBe('rgba(0, 0, 0, 0)'); await page.unrouteAll();
  }
});

// a theme can give a box that opens a ground of its own, and names go down to all that stands in it
test('what stands in a box that opens can be read: each kind of button, a field with its help, tools and a menu, on, off and on its way', async ({ page }) => {
  const b = (more: string, words: string) => `<button type="button" data-part="button" ${more}>${words}</button>`, all = ['', 'data-kind="main"', 'data-kind="danger"', 'data-kind="quiet"', 'aria-pressed="true"', 'aria-busy="true"'].map((k, i) => b(k, `Word ${i}`)).join('');
  const body = `<main><div data-part="popover" popover="manual"><h3 data-el="heading">Name</h3><p data-el="text">Text</p>${all}<div data-part="field"><label data-el="label">Label</label><input data-el="input" value="Value"><div data-part="help-button"><button type="button" data-el="opener">?</button></div></div>
    <div data-part="toolbar">${b('data-el="tool"', 'Tool')}${b('data-el="tool" aria-pressed="true"', 'On')}</div><div data-part="menu" popover="manual"><button type="button" data-el="item">Item</button><button type="button" data-el="item" aria-checked="true">Item on</button></div></div>
    <div data-part="small-question" popover="manual"><p data-el="ask">Ask</p><p data-el="text">Text</p><div data-el="foot">${b('aria-disabled="true"', 'Keep')}${b('aria-disabled="true" data-kind="danger"', 'Act')}${b('aria-disabled="true" data-kind="main"', 'Loud')}</div></div></main>`;
  for (const theme of THEMES) for (const mode of ['light', 'dark']) {
    await app(page, theme, { body, mode }); await page.evaluate(() => { for (const e of document.querySelectorAll<HTMLElement>('[popover]')) e.showPopover(); }); await page.waitForTimeout(400);
    const weak = await page.evaluate(() => {
      const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
      const lay = (colours: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of colours) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      return [...document.querySelectorAll<HTMLElement>('main :is(button, h3, p, label, input)')].flatMap(e => {
        const under: string[] = [], on = e.matches('[data-part="field"] [data-el="opener"]') ? e.closest('[data-part="field"]')!.querySelector('input')! : e; for (let n: HTMLElement | null = on; n; n = n.parentElement) { const s = getComputedStyle(n); if (/gradient|url/.test(s.backgroundImage)) return []; under.unshift(s.backgroundColor); if (n.matches('[popover]')) break; } // the ? lies on the input. A gradient is not measured here: the front check does it in the pixels
        const s = getComputedStyle(e), [x, y] = [light(lay(under)), light(lay([...under, s.color]))].sort((p, q) => q - p), ratio = (x + .05) / (y + .05); return ratio < 4.5 ? [`${e.textContent || 'the value'}: ${ratio.toFixed(2)}`] : []; });
    });
    expect(weak, `${theme} ${mode}`).toEqual([]); await page.unrouteAll();
  }
});

// AR-21.5: one page with the tables, and the same hands on it in each theme
const TEN = ['pick-rows', 'open-rows', 'own-columns', 'cells-to-edit', 'pagination', 'table-bar'];
for (const theme of THEMES) test(`${theme}, tables: tick, open, edit, take a column away and turn a page, and the words can be read`, async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await page.setViewportSize({ width: 1024, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' });
    const at = `${theme} ${mode}`, to = taken(theme); await app(page, theme, { mode, body: TEN.map(p => `<section id="${p}">${markup(to, p)}</section>`).join('') });
    const look = (sel: string, pseudo?: string) => page.locator(sel).first().evaluate((e, p) => { const s = getComputedStyle(e, p); return [s.backgroundColor, s.backgroundImage, s.color, s.boxShadow, s.clipPath].join('|'); }, pseudo);
    // a tick is seen at its row, and the line for many says how many
    const row = '#pick-rows tbody tr:nth-child(2)', rest = await look(`${row} > th`), tick = await look(`${row} input`, '::before'); await page.locator(`${row} input`).check(); await page.mouse.move(0, 0);
    expect(await look(`${row} > th`), at).not.toBe(rest); expect(await look(`${row} input`, '::before'), at).not.toBe(tick); await expect(page.locator('#pick-rows [data-el="acts"] > [data-el="said"]')).toHaveText('3 ticked');
    // what is below a row opens, and its arrow turns. The part writes how wide its box is one frame after a change of it, so the test waits for that
    await page.locator('#open-rows [value="312"]').click(); await page.mouse.move(0, 0); /* or the arrow is asked for the contrast of words with the hand on it: in WebKit it stays there now and then */ await expect(page.getByText('The kiosk has no key')).toBeVisible(); await page.setViewportSize({ width: 390, height: 900 });
    await expect.poll(() => page.locator('#open-rows [data-inner]').first().evaluate(e => { const p = e.querySelector('p')!; return [p.scrollWidth - p.clientWidth, p.getBoundingClientRect().height > 30]; }), `${at}: what is below a row takes a second line on a phone, and nothing of it is cut`).toEqual([0, true]); await page.setViewportSize({ width: 1024, height: 900 });
    // two cells on, and Enter opens the field, which lies over the words of its cell with a ground of its own
    await page.locator('#cells-to-edit [data-row="rye"] > th').focus(); for (const key of ['ArrowRight', 'ArrowRight', 'Enter']) await page.keyboard.press(key); const field = page.locator('#cells-to-edit tbody input'); await expect(field).toBeFocused();
    expect(await field.evaluate(e => getComputedStyle(e).backgroundColor), at).not.toBe('rgba(0, 0, 0, 0)');
    // the main action of a list is louder than its tools
    await page.evaluate(() => { document.querySelector('#table-bar [value="export"]')!.setAttribute('data-kind', 'main'); }); expect(await look('#table-bar [value="export"]'), at).not.toBe(await look('#table-bar [value="filter"]'));
    // what brings its own ground: a button, a field and a switch in a table, and the pages of a list in a box that opens
    await page.evaluate(parts => { const put = (at: Element, html: string) => at.insertAdjacentHTML('beforeend', html); put(document.querySelector('#open-rows tbody td:not([data-tick])')!, '<button type="button" data-part="button">Pay</button>'); put(document.querySelector('#open-rows [data-body]')!, parts[0] + parts[1]); put(document.body, `<section id="in-a-box"><div data-part="popover" popover="manual">${parts[2]}</div></section>`); document.querySelector<HTMLElement>('#in-a-box > *')!.showPopover(); }, ['field', 'switch-field', 'pagination'].map(p => readFileSync(join(UI, 'lib/parts', `${p}.html`), 'utf8')));
    expect(await page.locator('#in-a-box').evaluate(e => { const box = e.firstElementChild!; box.insertAdjacentHTML('beforeend', '<div data-part="work-table"><div data-part="table"><table data-el="grid"><tbody><tr><th>Name</th></tr></tbody></table></div></div>'); return box.querySelector('[data-part="work-table"]')!.getBoundingClientRect().width; }), `${at}: a table in a box that opens has its width`).toBeGreaterThan(150);
    const words = (only = '') => page.evaluate(only => {
      const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!, ground = document.createElement('i'); ground.style.background = 'var(--a-ground)'; document.body.append(ground); const first = getComputedStyle(ground).backgroundColor;
      const lay = (colours: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of colours) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      return [...document.querySelectorAll<HTMLElement>(only || 'section :is([data-el="words"], th, td, caption, button, p, input:not([type="checkbox"]), select, output, label)')].filter(e => e.checkVisibility() && (e.textContent!.trim() || (e as HTMLInputElement).value) && !e.closest('[aria-disabled="true"], :disabled')).flatMap(e => {
        const under: string[] = [first]; for (let n: HTMLElement | null = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n), g = s.backgroundImage.match(/^linear-gradient\((?:[^,(]*deg, )?((?:rgba?|color|oklch|oklab)\([^)]*\))/); under.splice(1, 0, s.backgroundColor, ...g ? [g[1]] : []); if (n.matches('[popover]')) break; }
        const s = getComputedStyle(e), [x, y] = [light(lay(under)), light(lay([...under, s.color]))].sort((p, q) => q - p), ratio = (x + .05) / (y + .05); return ratio < 4.5 ? [`${e.closest('section')!.id}, ${e.textContent!.trim().slice(0, 20) || 'the value'}: ${ratio.toFixed(2)}`] : []; });
    }, only);
    expect(await words(), at).toEqual([]); await page.evaluate(() => document.querySelector<HTMLElement>('#in-a-box > *')!.hidePopover());
    for (const sel of ['#pick-rows thead [aria-sort] > button', '#table-bar [value="export"]', '#pagination [aria-label="Page 3"]']) { await page.locator(sel).first().hover(); expect(await words(sel), `${at}, a hand over ${sel}`).toEqual([]); }
    // a column goes with its cells, and a page turns
    await page.locator('#own-columns [data-el="open"]').click(); await page.locator('#own-columns [data-line="what"] input').click(); await expect(page.locator('#own-columns td[data-column="what"]').first()).toBeHidden(); await page.keyboard.press('Escape');
    const now = await look('#pagination [aria-current]'); expect(now, at).not.toBe(await look('#pagination [data-el="page"]:not([aria-current])')); await page.locator('#pagination').getByRole('button', { name: 'Page after' }).click(); await expect(page.locator('#pagination [aria-current]')).toHaveText('3');
    await page.unrouteAll();
  }
});

test('a page that is dark, with a dense box in it: the names follow the box', async ({ page }) => {
  await app(page, 'rcl', { mode: 'dark', body: '<main id="tag"><ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul><div data-size="dense"><ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul></div><div data-mode="light"><ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul></div></main>' });
  const got = await page.locator('[data-part="tag"]').evaluateAll(all => all.map(e => [getComputedStyle(e).color, getComputedStyle(e).minHeight]));
  expect(got).toEqual([['rgb(238, 237, 232)', '44px'], ['rgb(238, 237, 232)', '28px'], ['rgb(16, 16, 20)', '44px']]);
});

for (const theme of THEMES) test(`${theme}: a dense page with a box in it that picks a mode: the box is dense too`, async ({ page }) => {
  const tag = '<ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul>';
  {
    await app(page, theme, { size: 'dense', body: `<main>${tag}<div data-mode="dark">${tag}</div><div data-size="">${tag}<div data-mode="dark">${tag}</div></div></main>` });
    const [out, inner, large, largeInner] = await page.locator('[data-part="tag"]').evaluateAll(all => all.map(e => [getComputedStyle(e).minHeight, getComputedStyle(e).fontSize].join()));
    expect([inner, largeInner], theme).toEqual([out, large]); expect(out, theme).not.toBe(large); await page.unrouteAll();
  }
});

test('a page has names of its own, as --fg: the look does not take them, and does not change them', async ({ page }) => {
  await app(page, 'rcl', { css: ':root { --fg: hotpink; --bg: lime } main { color: var(--fg) } .loud { --a-ink: blue }', body: '<main>x<ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul><div class="loud"><ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul></div></main>' });
  const ink = (sel: string) => page.locator(sel).evaluate(e => getComputedStyle(e).color);
  expect([await ink('main'), await ink('main > ul > li'), await ink('.loud li')]).toEqual(['rgb(255, 105, 180)', 'rgb(16, 16, 20)', 'rgb(0, 0, 255)']);
  // the line of the changelog: one colour for the page and for each box that picks a mode
  await page.unrouteAll(); await app(page, 'rcl', { css: ':root, [data-mode], [data-size] { --a-ink: blue }', body: '<main data-mode="dark"><ul data-el="tags"><li data-part="tag" data-el="tag"><span data-el="words">A</span></li></ul></main>' });
  expect(await ink('main li')).toBe('rgb(0, 0, 255)');
});

/** How far two colours of the browser, rgb(…), stand apart. */
// a colour that is mixed comes back as color(srgb .8 .6 .4), from 0 to 1, and any other one as rgb(204, 153, 102)
const far = (a: string, b: string) => { const [x, y] = [a, b].map(c => c.match(/[\d.]+/g)!.slice(0, 3).map(v => +v / (c.startsWith('color(srgb') ? 1 : 255)).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).map(([r, g, b]) => .2126 * r + .7152 * g + .0722 * b).sort((p, q) => q - p); return (x + .05) / (y + .05); };
// what is wrong can have a ground of its own, and a box that opens too: the words and the signs go with it
for (const theme of THEMES) test(`${theme}: what one fills in can be read, right and wrong, on the page, in a box that opens and in the head of a panel`, async ({ page }) => {
  const HOSTS = { page: (h: string) => h, box: (h: string) => `<div data-part="popover" popover="manual" style="position: static; display: block; opacity: 1; width: 340px">${h}</div>`, head: (h: string) => `<div data-part="side-panel" style="position: static; display: block; opacity: 1; width: 340px"><div data-el="head" style="display: block">${h}</div></div>` };
  const body = Object.entries(HOSTS).map(([host, round]) => ['right', 'wrong'].map(is => [...FORMS, 'any-colour', 'two-lists', 'comments'].map(p => `<section data-host="${host}" data-was="${is}" data-p="${p}">${round(readFileSync(join(UI, 'lib/parts', `${p}.html`), 'utf8'))}</section>`).join('')).join('')).join('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) {
    await app(page, theme, { body, mode });
    const weak = await page.evaluate(async () => {
      for (const s of document.querySelectorAll('[data-was="wrong"]')) { for (const e of s.querySelectorAll<HTMLElement>('[data-el="error"], [data-el="failed"]')) e.hidden = false; for (const e of s.querySelectorAll('input, select')) e.setAttribute('aria-invalid', 'true'); }
      // each list and the calendar stand open, all at one time
      for (const box of document.querySelectorAll<HTMLElement>('section [data-el="box"][popover]')) { box.setAttribute('popover', 'manual'); box.showPopover(); }
      await new Promise(ok => setTimeout(ok, 200)); for (const e of document.querySelectorAll('section :is([data-el="open"], [data-el="opener"])')) e.setAttribute('aria-expanded', 'true'); // after the scripts have said what they know
      const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
      const lay = (colours: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of colours) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      document.body.append(Object.assign(document.createElement('i'), { id: 'ground' })); document.getElementById('ground')!.style.background = 'var(--a-ground)'; const first = getComputedStyle(document.getElementById('ground')!).backgroundColor; // the page of esc is a drawing
      // a button, a lens and an arrow lie on the input beside them; a gradient is its first colour, which is the ground of the words in the hatched frame
      const over = (e: Element) => [...e.parentElement?.children ?? []].find(n => n !== e && n.matches('[data-el="input"]') && e.matches('button, [data-el="count"]') && e.parentElement!.matches('[data-part="search"], [data-part="combobox"], [data-part="multiselect"]'));
      const under = (e: Element) => { const all: string[] = []; for (let n: Element | null = e; n && n !== document.body; n = over(n) ?? n.parentElement) { const s = getComputedStyle(n), g = s.backgroundImage.match(/^linear-gradient\((?:[^,(]*deg, )?((?:rgba?|color|oklch|oklab)\([^)]*\))/); if (g) all.unshift(g[1]); all.unshift(s.backgroundColor); } return [first, ...all]; };
      const weak: string[] = [];
      for (const e of document.querySelectorAll<HTMLElement>('section :is([data-part], [data-el])')) {
        if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('[data-el="told"], :disabled, [aria-disabled="true"]') || e.closest('label')?.querySelector(':disabled')) continue;
        const at = e.closest<HTMLElement>('section[data-host]')!.dataset, name = `${at.host} ${at.was} ${at.p} ${e.dataset.el ?? e.dataset.part}`, look = (what: string, colour: string, ground: string[], least: number) => { const [x, y] = [light(lay(ground)), light(lay([...ground, colour]))].sort((p, q) => q - p), r = (x + .05) / (y + .05); if (r < least) weak.push(`${name}${what} ${r.toFixed(2)}`); };
        if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()) || e.matches('select, input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"])') && (e as HTMLInputElement).value) look('', getComputedStyle(e).color, under(e), 4.5);
        for (const pseudo of ['::before', '::after']) { const s = getComputedStyle(e, pseudo); if (!['none', 'normal'].includes(s.content) && s.clipPath !== 'none' && +s.opacity > .5) look(pseudo, s.backgroundColor, under(e.matches('[data-part="select"], [data-part="search"]') ? e.querySelector('[data-el="input"]')! : e).concat(pseudo === '::after' && e.matches('[data-el="option"]') ? getComputedStyle(e, '::before').backgroundColor : []), 3); } // a tick lies on its square
      }
      // the thick line of a step that is done, and the edge of the place for a file: a tick and words say the same, so 2 to 1 is enough
      for (const e of document.querySelectorAll('[data-p="form-steps"] [data-is="done"] > [data-el="go"], [data-p="upload"][data-was="right"] [data-el="area"]')) { const s = getComputedStyle(e), [x, y] = [light(lay(under(e))), light(lay([...under(e), s.borderTopColor]))].sort((p, q) => q - p), r = (x + .05) / (y + .05); if (r < 2) weak.push(`${e.closest<HTMLElement>('section')!.dataset.host} the line of ${(e as HTMLElement).dataset.el} ${r.toFixed(2)}`); }
      return weak;
    });
    expect(weak, mode).toEqual([]); await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: with forced colours each sign is seen`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
  {
    await app(page, theme);
    const [ground, ...signs] = await page.evaluate(() => { const of = (sel: string, pseudo?: string) => getComputedStyle(document.querySelector(sel)!, pseudo).backgroundColor; document.querySelector('#record-facts button')!.setAttribute('data-sign', 'play');
      const ask = document.createElement('i'); ask.style.cssText = 'background: Canvas; forced-color-adjust: none'; document.body.append(ask); document.querySelector('#open-rows [data-body]')!.append(...['select', 'search'].map(p => document.querySelector(`#${p} [data-part]`)!.cloneNode(true))); return [getComputedStyle(ask).backgroundColor, of('#open-rows [data-part="select"]', '::after'), of('#open-rows [data-part="search"]', '::before'), of('#tag [data-el="remove"]', '::before'), of('#record-facts button', '::before'), of('#state [data-part]', '::before'), of('#large-number [data-el="trend"]', '::before'), of('#count [data-part="count"]:not(:has([data-el="number"]))'), of('#select [data-part]', '::after'), of('#search [data-part]', '::before'), of('#combobox [data-el="open"]', '::before'), of('#time-field [data-el="opener"]', '::before'), of('#date-range [data-el="opener"]', '::before'), of('#number-field [data-el="less"]', '::before'), of('#number-field [data-el="more"]', '::before'), of('#number-field [data-el="more"]', '::after'), of('#field-extras [data-el="show"]', '::before'), of('#field-extras [data-el="show"]', '::after'), of('#edit-in-place [data-el="sign"]', '::before'), of('#upload [data-el="call"]', '::before'), of('#form-steps [data-el="go"]', '::before'), of('#checkbox :checked'), of('#radio :checked', '::before'), of('#range-slider [data-el="track"]', '::before'),
        ...[['#work-table thead button', '::after'], ['#work-table [data-el="failed"]', '::before'], ['#pick-rows [data-tick] :checked', '::before'], ['#act-on-many [data-el="clear"]', '::before'], ['#act-on-many > * > [data-el="said"]', '::before'], ['#open-rows [aria-expanded]', '::before'], ['#own-columns [data-el="open"]', '::after'], ['#own-columns [value="wider"]', '::before'], ['#own-columns [data-bar]', '::after'], ['#cells-to-edit [data-edits]', '::after'], ['#cells-to-edit [data-el="error"]', '::before'], ['#pagination [data-el="step"]', '::before'], ['#pagination [data-el="rows"]', '::after'], ['#history [data-el="what"]', '::before'], ['#table-bar [data-part="search"]', '::before']].map(([sel, pseudo]) => of(sel, pseudo))]; });
    for (const [i, sign] of signs.entries()) expect(far(sign, ground), `${theme}, sign ${i}: ${sign} on ${ground}`).toBeGreaterThanOrEqual(3);
    const knob = await page.evaluate(() => getComputedStyle(document.querySelector('#switch-field :checked')!, '::before').borderTopColor); expect(far(knob, ground), `${theme}, the knob of a switch: ${knob}`).toBeGreaterThanOrEqual(3);
    const tick = await page.evaluate(() => { const e = document.querySelector('#checkbox :checked')!; return [getComputedStyle(e).backgroundColor, getComputedStyle(e, '::before').backgroundColor]; }); expect(far(tick[0], tick[1]), `${theme}, the tick in its box: ${tick}`).toBeGreaterThanOrEqual(3); await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: with forced colours the signs of the components that each theme drew by hand before are seen`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  const SIGNS: [string, string?][] = [['#contents [aria-current]', '::before'], ['#drawer [data-el="head"]', '::after'], ['#edit-list [data-el="down"]', '::before'], ['#edit-list [data-el="remove"]', '::before'], ['#grouped-list [data-el="more"]', '::after'], ['#link [rel="external"]', '::after'], ['#questions [data-el="summary"]', '::after'], ['#reader [data-el="summary"]', '::after'], ['#table thead button', '::after'], ['#tick-row [aria-pressed="true"] > [data-el="box"]'], ['#theme [data-el="moon"]'], ['#slider-ticks [data-part]', '::after'],
    ['#tabs [aria-selected="true"]', '::after'], ['#switch [aria-checked="true"]', '::after'], ['#disclosure [data-el="summary"]', '::after'], ['#alert [data-part]', '::before']]; // AR-22.2
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    {
      await app(page, theme, { body: [...new Set([...SIGNS.map(([sel]) => sel.match(/^#([\w-]+)/)![1]), 'row', 'choice', 'gallery'])].map(p => `<section id="${p}">${markup(taken(theme), p)}</section>`).join('') /* these alone, for a page with all parts takes a second */ }); const [ground, ...signs] = await page.evaluate(all => { const ask = document.createElement('i'); ask.style.cssText = 'background: Canvas; forced-color-adjust: none'; document.body.append(ask); return [getComputedStyle(ask).backgroundColor, ...all.map(([sel, pseudo]) => getComputedStyle(document.querySelector(sel)!, pseudo).backgroundColor)]; }, SIGNS);
      for (const [i, sign] of signs.entries()) expect(far(sign, ground), `${theme}, ${colorScheme}, ${SIGNS[i][0]}: ${sign} on ${ground}`).toBeGreaterThanOrEqual(3);
      // the mark of the open tab has a height, also where a theme draws none; what is now has its point or its frame; and the focus is seen on the item that is chosen
      const more = await page.evaluate(() => { const css = (sel: string, pseudo?: string) => getComputedStyle(document.querySelector(sel)!, pseudo), now = css('#row [aria-current]'), turns = (sel: string) => { const e = document.querySelector<HTMLElement>(sel)!, line = () => { const c = getComputedStyle(e); return `${c.outlineColor} ${c.outlineWidth} ${c.outlineOffset}`; }, was = line(); e.focus({ focusVisible: true }); const is = line(); e.blur(); return was !== is && parseFloat(is.split(') ')[1]) >= 2; }; return { tab: parseFloat(css('#tabs [aria-selected="true"]', '::after').height) >= 3, now: css('#row [aria-current]', '::before').content !== 'none' || parseFloat(now.outlineWidth) >= 2 && now.outlineStyle === 'solid', choice: turns('#choice [aria-checked="true"]'), gallery: turns('#gallery [aria-checked="true"]') }; });
      expect(more, `${theme}, ${colorScheme}`).toEqual({ tab: true, now: true, choice: true, gallery: true }); await page.unrouteAll();
    }
  }
});

/** What the review of AR-22.2 found: the parts stand in each other, and in the forms that their contracts allow. */
test('a part in the panel of tabs, in a tile, an alert or a sheet can be read; and each form of a contract stands right', async ({ page }) => {
  const own = (part: string) => readFileSync(join(UI, 'lib/parts', `${part}.html`), 'utf8').replace(/ (?:id|aria-controls|for|name)="[^"]*"/g, ''), all = ['choice', 'switch', 'disclosure', 'tiles', 'button', 'field'].map(own).join('');
  const body = `<div data-part="tabs" aria-label="Views"><button data-el="tab" type="button" aria-controls="one" aria-selected="true">One</button></div><div data-el="panel" id="one">${all}<div data-part="tabs" id="inner" aria-label="In it"><button data-el="tab" type="button" aria-selected="true">In</button></div></div>
    <div data-part="tiles" id="flat"><button type="button" data-el="tile" value="a" aria-controls="t-a" aria-expanded="true"><span data-el="name">Tent</span></button><button type="button" data-el="tile" value="b" aria-controls="t-b" aria-expanded="false"><span data-el="name">Stove</span></button><button type="button" data-el="tile" aria-controls="t-c" aria-expanded="false"><span data-el="name">Lamp</span></button><article data-el="panel" id="t-a"><h3 data-el="title">Tent</h3>${own('switch')}</article></div>
    <ul data-el="list"><li data-part="row" id="beside"><span data-el="name">Stretch</span><button type="button" data-part="button">Go</button></li><li data-part="row"><a href="#x" id="whole"><span data-el="name">Write</span><span data-el="meta">09:00</span></a></li></ul>
    <div data-part="disclosure" id="by-button" data-open><button type="button" data-el="head" aria-expanded="true">Sound</button><div data-el="body">Rain</div></div>
    <dialog data-part="sheet" id="two"><h2 data-el="heading">Settings</h2><button type="button" data-part="button" data-el="close">Cancel</button><button type="button" data-part="button" data-el="close">Done</button><div data-el="body">${own('choice')}${own('tiles')}</div></dialog>`;
  for (const theme of THEMES) for (const mode of ['light', 'dark']) {
    await page.setViewportSize({ width: 390, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await app(page, theme, { body, mode }); await page.locator('#two').evaluate((d: HTMLDialogElement) => d.show());
    const got = await page.evaluate(() => {
      const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, px = (colours: string[]) => { paint.clearRect(0, 0, 1, 1); for (const c of colours) { paint.fillStyle = c; paint.fillRect(0, 0, 1, 1); } return [...paint.getImageData(0, 0, 1, 1).data]; };
      const light = (c: number[]) => { const [r, g, b] = c.map(v => (v / 255) <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, weak: string[] = [];
      for (const e of document.querySelectorAll<HTMLElement>('[data-el="item"], [data-part="switch"], summary, [data-el="name"], [data-part="button"], [data-el="input"], [data-el="tab"], [data-el="title"], [data-el="body"]')) {
        if (!e.checkVisibility() || e.closest(':disabled')) continue; const grounds = [getComputedStyle(document.body).getPropertyValue('background-color')]; let drawn = false;
        for (let n: HTMLElement | null = e, under: string[] = []; n; n = n.parentElement) { const s = getComputedStyle(n); if (/gradient/.test(s.backgroundImage.replace(/^none, /, ''))) drawn = true; under.unshift(s.backgroundColor); if (n === document.body) grounds.push(...under); if (px([s.backgroundColor])[3] === 255) { grounds.push(...under); break; } }
        if (drawn) continue; const [x, y] = [light(px(grounds)), light(px([...grounds, getComputedStyle(e).color]))].sort((p, q) => q - p); if ((x + .05) / (y + .05) < 4.5) weak.push(`${e.closest('[data-part]')!.getAttribute('data-part')} ${e.dataset.el} "${e.textContent!.trim().slice(0, 12)}" ${((x + .05) / (y + .05)).toFixed(1)}`);
      }
      // the frame of the focus, on the ground that it lies on: that of the key when it is drawn inside, else that of what is round it
      for (const e of document.querySelectorAll<HTMLElement>('#one :is([data-part="switch"], summary, [data-el="tile"], [data-el="item"], [data-part="button"])')) {
        if (!e.checkVisibility() || (e as HTMLButtonElement).disabled) continue; e.focus({ focusVisible: true }); const s = getComputedStyle(e), under: string[] = [];
        for (let n: HTMLElement | null = parseFloat(s.outlineOffset) < 0 ? e : e.parentElement; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; under.unshift(c); if (px([c])[3] === 255) break; }
        if (px(under)[3] < 255) continue; // a drawn ground: ui/front-check.mjs reads its pixels
        const [x, y] = [light(px(under)), light(px([...under, s.outlineColor]))].sort((p, q) => q - p); if ((x + .05) / (y + .05) < 3) weak.push(`the focus of ${e.dataset.part ?? e.dataset.el} ${((x + .05) / (y + .05)).toFixed(1)}`); e.blur();
      }
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect(), [a, b] = [...document.querySelectorAll('#two > [data-el="close"]')].map(e => e.getBoundingClientRect());
      return { weak, apart: a.right <= b.left || b.top >= a.bottom, panel: Math.round(box('#flat').width - box('#flat [data-el="panel"]').width), lines: [...document.querySelectorAll('#flat > [data-el="tile"] > [data-el="name"]')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(c => Math.round(c.top))).size; }), inSheet: [...document.querySelectorAll('#two [data-el="body"] > [data-part]')].map(e => e.getBoundingClientRect().width > 250), button: box('#beside button').width < 120, link: box('#whole').width > 300, lamp: getComputedStyle(document.querySelector('#by-button > button')!, '::after').rotate };
    });
    expect(got, `${theme}, ${mode}`).toEqual({ weak: [], apart: true, panel: 0, lines: [1, 1, 1], inSheet: [true, true, true], button: true, link: true, lamp: '180deg' }); await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: with forced colours the open place of a foot bar has its line, and the marked name of a text its ground`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  {
    await app(page, theme); const line = await page.locator('#foot-bar [aria-current]').evaluate(e => [getComputedStyle(e, '::before').backgroundColor, getComputedStyle(e.closest('nav')!).backgroundColor]); expect(line[0], theme).not.toBe(line[1]);
    await page.locator('#at-name textarea').first().focus(); await page.keyboard.press('Control+End'); await page.keyboard.type('@'); const grounds = await page.locator('#at-name [data-sign="@"] [data-el="option"]').evaluateAll(all => all.map(e => getComputedStyle(e).backgroundColor)); expect(grounds[0], theme).not.toBe(grounds[1]); await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: a decoder reads a QR code by day, by night, dense and with forced colours`, async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'none' }); await app(page, theme, { body: `<section id="qr-code">${markup(taken(theme), 'qr-code')}</section>` });
  for (const mode of ['light', 'dark', 'forced']) {
    await page.evaluate(m => { document.documentElement.dataset.mode = m === 'light' ? m : 'dark'; document.documentElement.dataset.size = m === 'dark' ? 'dense' : ''; }, mode); if (mode === 'forced') await page.emulateMedia({ forcedColors: 'active' });
    const png = (await page.locator('#qr-code [data-el="place"]').screenshot()).toString('base64'), seen = await page.evaluate(async png => { const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0); return { data: Array.from(x.getImageData(0, 0, c.width, c.height).data), width: c.width, height: c.height }; }, png);
    expect(((jsqr as any).default ?? jsqr)(new Uint8ClampedArray(seen.data), seen.width, seen.height, { inversionAttempts: 'dontInvert' })?.data, `${theme}, ${mode}`).toBe('https://example.org/menu');
  }
  // by night, on paper: no ground is printed, so the words are dark too
  await page.emulateMedia({ forcedColors: 'none', media: 'print' }); expect(await page.evaluate(() => [...new Set(['name', 'more', 'link'].map(n => getComputedStyle(document.querySelector(`[data-el="${n}"]`)!).color))])).toEqual(['rgb(16, 16, 20)']);
});

/** The ink of an element, or of its placeholder, on the opaque ground that is under it: 1 to 21. */
const readable = (page: Page, sel: string, pseudo = '') => page.locator(sel).first().evaluate((e, p) => {
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!, under: string[] = []; for (let n: Element | null = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return 21; under.unshift(s.backgroundColor); if (/^rgb\(/.test(s.backgroundColor)) break; } // a gradient is not measured here: the front check does it in the pixels
  const light = (all: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of all) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const [x, y] = [light(under), light([...under, getComputedStyle(e, p || undefined).color])].sort((m, n) => n - m); return (x + .05) / (y + .05);
}, pseudo);
for (const theme of THEMES) for (const colorScheme of ['light', 'dark'] as const) test(`${theme}: with forced colours, ${colorScheme}, the marked name of a text and the picked day have the colours of the person`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  {
    await page.emulateMedia({ forcedColors: 'active', colorScheme }); await app(page, theme, { mode: colorScheme }); const say = `${theme} ${colorScheme}`;
    const system = await page.evaluate(() => { const i = document.createElement('i'); i.style.cssText = 'forced-color-adjust: none; background: Highlight'; document.body.append(i); return getComputedStyle(i).backgroundColor; });
    await page.locator('#at-name textarea').first().focus(); await page.keyboard.press('Control+End'); await page.keyboard.type('@');
    for (const sel of ['#at-name [data-sign="@"] [data-now]', '#month [data-is="picked"]']) { expect(await page.locator(sel).evaluate(e => getComputedStyle(e).backgroundColor), `${say} ${sel}`).toBe(system); expect(await readable(page, sel), `${say} ${sel}`).toBeGreaterThan(4.5); }
    await page.unrouteAll();
  }
});
for (const theme of THEMES) for (const mode of ['light', 'dark']) test(`${theme}: ${mode}: a month can be read in a box that opens, and so can a placeholder in a wrong text with names`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  {
    const to = taken(theme); await app(page, theme, { mode, body: `<main><div id="box" data-part="popover" popover="manual">${markup(to, 'month')}</div>${markup(to, 'at-name')}</main>` }); await page.evaluate(() => { (document.getElementById('box') as any).showPopover(); const e = document.querySelector('[data-part="at-name"] textarea') as HTMLTextAreaElement; e.value = ''; e.placeholder = 'Write a note'; e.setAttribute('aria-invalid', 'true'); });
    for (const [sel, pseudo] of [['#box [data-el="day"]:not([hidden], [data-is], [aria-disabled="true"])'], ['#box [data-is="picked"]'], ['#box [data-el="weekday"]'], ['#box [data-el="title"]'], ['[data-part="at-name"] textarea', '::placeholder']]) expect(await readable(page, sel, pseudo), `${theme} ${mode} ${sel}`).toBeGreaterThan(4.5);
    await page.unrouteAll();
  }
});
for (const theme of THEMES) test(`${theme}: with forced colours the line of a picture row shows which piece is in view`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  { await app(page, theme); const line = await page.locator('#picture-row [data-el="line"]').evaluate(e => [getComputedStyle(e, '::before').backgroundColor, getComputedStyle(e).backgroundColor]); expect(line[0], theme).not.toBe(line[1]); await page.unrouteAll(); }
});

for (const theme of THEMES) test(`${theme}: with forced colours any colour keeps the colours that one picks from, and the focus is told from the chosen one`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  {
    await app(page, theme); await page.locator('#any-colour [data-el="opener"]').click(); const on = page.locator('#any-colour [aria-checked="true"]'), line = () => on.evaluate(e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.backgroundColor].join(); });
    for (const el of ['area', 'hue']) expect(await page.locator(`#any-colour [data-el="${el}"]`).evaluate(e => { const s = getComputedStyle(e); return s.forcedColorAdjust + s.backgroundImage.includes('gradient'); }), `${theme} ${el}`).toBe('nonetrue');
    await page.locator('#any-colour [data-el="area"]').focus(); await page.keyboard.press('ArrowUp'); expect(await page.locator('#any-colour [data-el="area"]').evaluate(e => getComputedStyle(e).outlineWidth), `${theme}: the focus on the area`).toBe('2px'); await page.keyboard.press('ArrowDown'); await page.locator('#any-colour [data-el="opener"]').focus();
    const rest = await line(); expect(rest, theme).not.toBe(await page.locator('#any-colour [aria-checked="false"]').first().evaluate(e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.backgroundColor].join(); }));
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect(on).toBeFocused(); const now = await line(); expect(now.startsWith('solid,2px,2px'), `${theme}: ${now}, at rest ${rest}`).toBe(true); expect(now).not.toBe(rest); await page.unrouteAll();
  }
});

// ---- AR-21.6, the frame ----
for (const theme of THEMES) test(`${theme}: the frame, and how it goes: rules of an app for a link, a list, a heading and its own margins do not change them`, async ({ page }) => {
  const see = () => page.evaluate(names => names.map(n => [n, [...document.querySelectorAll(`#${n} [data-el]:not([data-part="grey-forms"] > [data-el="content"], [data-el="told"], [type="hidden"], [data-part="field"] > :is([data-el="hint"], [data-el="error"]))`)].map(e => { const s = getComputedStyle(e); return [(e as HTMLElement).dataset.el, s.padding, s.margin, s.color, s.font, s.border, s.borderRadius, s.boxShadow, s.letterSpacing, s.textTransform, s.textDecorationLine, s.listStyleType, s.backgroundColor].join(' '); })]), [...FRAME, ...GOES]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  {
    await app(page, theme); const was = await see(); expect(was.flat(2).length).toBeGreaterThan(200); await page.unrouteAll();
    await app(page, theme, { css: 'a { color: hotpink; text-decoration: overline; padding: 3px; font-weight: 900 } ul, ol { margin: 0 0 20px; padding: 0 0 0 30px; list-style: square } li { margin: 0 0 7px; padding: 4px; color: hotpink; border: 1px solid } h1, h2, p, label { margin: 0 0 11px; color: hotpink; letter-spacing: 2px; text-transform: uppercase } nav, header, form { margin: 5px; padding: 5px } button { border: 3px solid; border-radius: 9px; box-shadow: 0 0 9px; letter-spacing: 3px; text-transform: uppercase; min-width: 120px; font: 9px serif } input { width: 50%; margin: 9px; border-radius: 9px; box-shadow: 0 0 9px }' });
    expect(await see(), theme).toEqual(was); await page.unrouteAll();
  }
});

/** The frame in the states that a script or the app writes. What opens stands open. */
const STATES = () => {
  const all = (sel: string, act: (e: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(sel).forEach(act), copy = (sel: string, act: (e: HTMLElement) => void) => all(sel, e => { const c = e.closest('section')!.cloneNode(true) as HTMLElement; document.body.append(c); act(c); });
  copy('#tree > [data-part]', c => { c.querySelector('[data-value="notes"]')!.setAttribute('aria-disabled', 'true'); c.querySelector<HTMLElement>('[data-el="waits"]')!.hidden = false; });
  copy('#move-by-hand > [data-part]', c => { c.querySelector<HTMLElement>('[data-value="oven"]')!.dataset.held = ''; });
  copy('#pick-in-levels > [data-part]', c => { c.querySelector('[data-el="opener"]')!.setAttribute('aria-invalid', 'true'); c.querySelector<HTMLElement>('[data-el="error"]')!.hidden = false; });
  copy('#pick-in-levels > [data-part]', c => { const [a, b] = c.querySelectorAll('[data-value], [value="pt"], [value="opo"]'); a.setAttribute('aria-expanded', 'true'); b?.setAttribute('aria-expanded', 'true'); c.querySelector('[value="flores"][data-el="option"]')!.setAttribute('aria-selected', 'true'); });
  all('[data-part="commands"] [data-el="group"]:last-child > [data-el="option"]', e => { e.dataset.now = ''; });
  all('[data-part="many-tabs"] [data-el="tab"], [data-part="many-tabs"] [data-el="more"], [data-part="top-bar"] [data-el="open"], [data-part="breadcrumbs"] [data-el="open"]', e => e.removeAttribute('data-away'));
  // how it goes: each message, a try in vain, and each bad end
  all('#app-message [data-kind]', e => { const c = e.cloneNode(true) as HTMLElement; c.hidden = false; e.closest('section')!.insertAdjacentHTML('beforeend', '<div data-part="app-message"></div>'); e.closest('section')!.lastElementChild!.append(c); });
  copy('#message-to-close > [data-el]', c => { c.querySelectorAll<HTMLElement>('[data-el="again"]').forEach(e => { e.hidden = false; }); }); all('#progress [data-part], #waiting [data-part]', e => { e.dataset.is = 'failed'; e.querySelector<HTMLElement>('[data-el="failed"]')!.hidden = false; });
  all('[data-part="product-menu"] [data-el="rest"]', e => { e.hidden = false; });
  all('dialog', e => { e.setAttribute('open', ''); e.style.cssText = 'position: static; opacity: 1; max-height: none; display: block'; }); all('[popover]', e => { e.setAttribute('popover', 'manual'); (e as any).showPopover?.(); e.style.cssText += '; position: static; opacity: 1; max-height: none'; });
};
for (const theme of THEMES) test(`${theme}: the frame, and how it goes, can be read in each state, at rest and under a hand`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) {
    await app(page, theme, { mode, body: [...FRAME, ...GOES].map(p => `<section id="${p}">${markup(taken(theme), p)}</section>`).join('') }); await page.evaluate(STATES); await page.waitForTimeout(100);
    const weak = () => page.evaluate(() => {
      const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
      const lay = (colours: string[]) => { c.clearRect(0, 0, 1, 1); for (const one of colours) { c.fillStyle = one; c.fillRect(0, 0, 1, 1); } return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const light = (rgb: number[]) => { const [r, g, b] = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      const probe = document.body.appendChild(document.createElement('i')); probe.style.background = 'var(--a-ground)'; const first = getComputedStyle(probe).backgroundColor; probe.remove();
      const under = (e: Element) => { const all: string[] = []; for (let n: Element | null = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n), g = s.backgroundImage.match(/^linear-gradient\((?:[^,(]*deg, )?((?:rgba?|color|oklch|oklab)\([^)]*\))/); if (g) all.unshift(g[1]); all.unshift(s.backgroundColor); } return [first, ...all]; };
      return [...document.querySelectorAll<HTMLElement>('section [data-el]')].flatMap(e => {
        if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('[data-el="told"], [data-el="skip"], [aria-disabled="true"], :disabled') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim())) return [];
        const ground = under(e), [x, y] = [light(lay(ground)), light(lay([...ground, getComputedStyle(e).color]))].sort((p, q) => q - p), r = (x + .05) / (y + .05); return r < 4.5 ? [`${e.closest('section')!.id} ${e.dataset.el} "${e.textContent!.trim().slice(0, 20)}" ${r.toFixed(2)}`] : [];
      }); });
    expect(await weak(), mode).toEqual([]);
    // the quiet words of a row under a hand
    for (const row of ['#list-to-select [data-el="item"]', '#product-menu [data-el="link"]', '#commands [data-el="option"]', '#pick-in-levels [data-el="opener"]', '#many-tabs [data-el="tab"]', '#side-nav [data-el="link"]', '#top-bar [data-el="link"]', '#tree [data-el="line"]', '#pick-in-levels [data-el="option"]', '#message-to-close [data-el="action"]', '#app-message [data-el="action"]']) for (const n of [0, 1]) { const one = page.locator(row).nth(n); if (!await one.count() || !await one.isVisible()) continue; await one.hover({ force: true }); expect(await weak(), `${mode}, a hand on ${row} ${n}`).toEqual([]); }
    // the sign of each message on its cell, and what went wrong is never the colour of a warning
    const cells = await page.evaluate(() => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, rgb = (colour: string) => { c.clearRect(0, 0, 1, 1); c.fillStyle = colour; c.fillRect(0, 0, 1, 1); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return a ? `rgb(${r}, ${g}, ${b})` : ''; }; return [...document.querySelectorAll('#message-to-close [data-kind], [data-part="app-message"] > [data-kind]:not([hidden])')].map(e => [rgb(getComputedStyle(e, '::after').backgroundColor), rgb(getComputedStyle(e, '::before').backgroundColor), (e as HTMLElement).dataset.kind!, rgb(getComputedStyle(e).backgroundColor)]); }); expect(cells.length).toBeGreaterThan(8);
    for (const [sign, cell, kind, box] of cells) { expect(far(sign, cell || box), `${mode}, the sign of ${kind}: ${sign} on ${cell}`).toBeGreaterThanOrEqual(3); if (kind === 'fault') expect(cells.filter(c => c[2] === 'warning').map(c => c[1]), mode).not.toContain(cell); }
    await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: a button of the frame that is open shows its focus, and what is pressed or open keeps its sign`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) {
    await app(page, theme, { mode, body: FRAME.map(p => `<section id="${p}"${['top-bar', 'breadcrumbs', 'many-tabs'].includes(p) ? ' style="width: 250px"' : ''}>${markup(taken(theme), p)}</section>`).join('') });
    const line = (sel: string) => page.locator(sel).first().evaluate(e => { const s = getComputedStyle(e); return [s.outlineColor, s.backgroundColor]; });
    await page.locator('#side-nav [data-el="rail"]').click(); await page.evaluate(() => { for (const e of document.querySelectorAll('#side-nav [aria-current]')) e.removeAttribute('aria-current'); document.querySelector('#side-nav [href="#month"]')!.setAttribute('aria-current', 'page'); });
    for (const sel of ['#top-bar [popovertarget="pages"]', '#breadcrumbs [data-el="open"]', '#product-menu [data-el="opener"]', '#side-nav [data-el="head"]']) {
      await page.locator(sel).focus(); await page.keyboard.press('Enter'); await expect(page.locator(sel)).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator(sel)).toBeFocused();
      const [mark, ground] = await line(sel); expect(far(mark, ground), `${mode}, the focus on ${sel}: ${mark} on ${ground}`).toBeGreaterThanOrEqual(3);
      if (sel.includes('side-nav')) { const point = await page.locator(sel).evaluate(e => getComputedStyle(e, '::before').backgroundColor); expect(far(point, ground), `${mode}, the point of an open group in the rail: ${point} on ${ground}`).toBeGreaterThanOrEqual(3); }
      await page.keyboard.press('Escape');
    }
    // the sign of the one where one is, while it is pressed
    for (const [sel, pseudo] of [['#list-to-select [aria-selected="true"]', '::before'], ['#tree [aria-selected="true"]', '::after'], ['#many-tabs [aria-selected="true"]', '::after']]) {
      await page.locator(sel).hover(); await page.mouse.down(); const [sign, ground] = await page.locator(sel).evaluate((e, p) => [getComputedStyle(e, p).backgroundColor, getComputedStyle(e).backgroundColor], pseudo); await page.mouse.up(); expect(far(sign, ground), `${mode}, ${sel} pressed: ${sign} on ${ground}`).toBeGreaterThanOrEqual(3);
    }
    await page.unrouteAll();
  }
});

for (const theme of THEMES) test(`${theme}: with forced colours the signs of the frame, and of how it goes, are seen, and so is the row in the hand and a busy button`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.setViewportSize({ width: 1440, height: 900 }); await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
  const SIGNS = [['#top-bar [data-el="link"][aria-current]', '::after'], ['#top-bar [data-sign="lens"]', '::before'], ['#side-nav [data-el="link"][aria-current]', '::before'], ['#side-nav [data-el="head"]', '::after'], ['#breadcrumbs [data-el="here"]', '::before'], ['#many-tabs [aria-selected="true"]', '::after'], ['#many-tabs [data-el="more"]', '::after'], ['#page-head [data-el="open"]', '::after'], ['#product-menu [data-el="opener"]', '::before'], ['#product-menu [aria-current]', '::after'], ['#commands [data-el="close"]', '::before'], ['#tree [aria-expanded] > [data-el="turn"]', '::before'], ['#tree [aria-selected="true"]', '::after'], ['#list-to-select [aria-selected="true"]', '::before'], ['#move-by-hand [data-el="up"]', '::before'], ['#two-panes [data-el="bar"]', '::after'], ['#pick-in-levels [data-el="opener"]', '::after'], ['#tour [data-el="close"]', '::before'], ['#message-to-close [data-kind="fault"]', '::after'], ['#message-to-close [data-kind="info"]', '::after'], ['#message-to-close [data-el="shut"]', '::before'], ['#app-message [data-kind="fault"]', '::after'], ['#progress [data-el="failed"]', '::before'], ['#waiting [data-el="failed"]', '::before'], ['#used-space [data-el="near"]', '::before'], ['#used-space [data-el="full"]', '::before']];
  {
    await app(page, theme, { body: [...FRAME, ...GOES].map(p => `<section id="${p}">${markup(taken(theme), p)}</section>`).join('') });
    const [ground, ...signs] = await page.evaluate(list => { const ask = document.createElement('i'); ask.style.cssText = 'background: Canvas; forced-color-adjust: none'; document.body.append(ask); return [getComputedStyle(ask).backgroundColor, ...list.map(([sel, pseudo]) => getComputedStyle(document.querySelector(sel)!, pseudo).backgroundColor)]; }, SIGNS);
    for (const [i, sign] of signs.entries()) expect(far(sign, ground), `${theme}, ${SIGNS[i]}: ${sign} on ${ground}`).toBeGreaterThanOrEqual(3);
    expect(await page.locator('#message-to-close [data-el="action"]').evaluate(e => { e.setAttribute('aria-busy', 'true'); return getComputedStyle(e).outlineStyle; }), `${theme}, a busy button`).toBe('dashed');
    expect(await page.evaluate(html => { document.body.insertAdjacentHTML('beforeend', `<div data-part="popover" popover="manual" style="width: 300px">${html}</div>`); const box = document.body.lastElementChild as HTMLElement; box.showPopover(); return Math.min(...[...box.children].map(e => (e as HTMLElement).offsetWidth)); }, ['grey-forms', 'progress', 'error-page'].map(p => markup(taken(theme), p)).join('')), `${theme}, in a box that opens`).toBeGreaterThan(200);
    const [ink, under] = await page.locator('#move-by-hand [data-value="oven"]').evaluate((e: HTMLElement) => { e.dataset.held = ''; const s = getComputedStyle(e.querySelector('[data-el="name"]')!); return [s.color, getComputedStyle(e).backgroundColor]; }); expect(far(ink, under), `${theme}, the row in the hand`).toBeGreaterThanOrEqual(3);
    const [why, below] = await page.evaluate(() => { (document.querySelector('#commands dialog') as HTMLDialogElement).show(); const e = document.querySelector<HTMLElement>('#commands [value="send"]')!; e.dataset.now = ''; return [getComputedStyle(e.querySelector('[data-el="why"]')!).color, getComputedStyle(e).backgroundColor]; }); expect(far(why, below), `${theme}, why the marked command is off: ${why} on ${below}`).toBeGreaterThanOrEqual(4.5);
    await page.unrouteAll();
  }
});

// not pixels: Chromium paints the gradients of esc in two ways, also with one and the same sheet
test('old and new on one page: no rule of the base reaches into a cell, and a part outside is drawn by the base', async ({ page }) => {
  // what a page made before AR-22.2 has: the button of esc in its cell, with the classes of that day
  const OLD = '<div data-cell="button"><div class="page pool-a"><button type="button" data-part="button" data-el="button" class="raise pill wide light">Start</button><button type="button" data-part="button" data-el="button" class="raise chip" aria-pressed="true">Repeat</button></div></div>';
  const parts = ['button', 'slider', 'pager', 'card', 'nothing-here', 'tag'], to = taken('esc', parts), base = readFileSync(join(to, 'look/look.css'), 'utf8');
  // the slider, the pager and the card of esc as an app of before AR-22.4 has them: dressed by hand, each in its cell, with the sheet that they had
  const [hand, ...cells]: string[] = JSON.parse(execFileSync('python3', ['-c', `import json, re, sys; from pathlib import Path; U = Path(sys.argv[1]); sys.path.insert(0, str(U)); import take
line = lambda f: re.sub(r"\\s*\\n\\s*", "", f.read_text("utf-8")); esc = U / "fronts/esc"
cells = [f'<div data-cell="{p}">{take.dress((U / "lib/parts" / f"{p}.html").read_text("utf-8").strip(), line(U.parent / "docs/plans/ar-22/by-hand/esc" / f"{p}.html"))}</div>' for p in ("slider", "pager", "card")]
print(json.dumps([take.CELL + re.sub(r'(\\[data-(?:cell|mode="\\w+")\\])', r':where(\\1)', take.in_page((esc / "design/tokens.css").read_text("utf-8"))) + take.begun(take.apart(take.in_page((esc / "components.css").read_text("utf-8")))[1], "div:where([data-cell])"), *cells]))`, UI], { encoding: 'utf8', maxBuffer: 1 << 26 })), css = base + hand;
  expect(cells).toHaveLength(3); for (const one of cells) expect(one).toMatch(/^<div data-cell="\w+"><div class="page/); expect(markup(to, 'slider')).not.toContain('data-cell');
  // the same sheet with every rule of the base taken out: what the cells looked like without it
  const from = base.indexOf(':where(:root, [data-mode]'); expect(from).toBeGreaterThan(0);
  const seen = async (sheet: string) => {
    await page.route('http://old.test/**', r => { const path = new URL(r.request().url()).pathname; if (path === '/') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><title>old</title><link rel="stylesheet" href="/look/look.css"><style>*, *::before, *::after { transition: none !important; animation: none !important }</style><div id="old">${OLD}${cells.join('')}</div>` }); if (path === '/look/look.css') return r.fulfill({ contentType: 'text/css', body: sheet }); const f = join(to, path); return r.fulfill(existsSync(f) ? { contentType: KIND[extname(f)] ?? 'text/plain', body: readFileSync(f) } : { status: 404 }); });
    await page.goto('http://old.test/'); await page.evaluate(() => document.fonts.ready.then(() => null)); // the names of the base are inherited from the page, and nothing in a cell reads them
    const styles = await page.evaluate(() => [...document.querySelectorAll('#old, #old *')].flatMap(e => [undefined, '::before', '::after'].map(p => { const s = getComputedStyle(e, p); return [...s].filter(n => !/^--(a|theme)-/.test(n)).sort().map(n => `${n}: ${s.getPropertyValue(n)}`).join('; '); })));
    await page.unrouteAll(); return styles; };
  const both = await seen(css); expect(both.length).toBeGreaterThan(60); expect(both).toEqual(await seen(base.slice(0, from) + (base.match(/@font-face\s*\{[^}]*\}/g) ?? []).join('\n') + hand));
  // and the measure is a sharp one: with no guard the base does reach the buttons
  const open = css.replaceAll(":where(:not([data-cell] *), [data-place] *, [data-place]:not([data-el='about'] > p))", ''); expect(open).not.toBe(css); expect((await seen(open)).join() === both.join(), 'with no guard').toBe(false);
});
