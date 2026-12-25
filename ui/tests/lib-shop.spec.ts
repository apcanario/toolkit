// The two parts of a shop, tiles and gallery: the behaviour on the bare markup, in the document and in a shadow root; then the page docs/plans/lib-shop/shop.html, where each look has both.
// The cases are those of the site that they come from (tools/parts-test.py and docs/plans/sport-1/faults.md of shomen-sports at ff30b81).
// FAULT=<n> plants one fault of docs/plans/lib-shop/faults.mjs in the files that the page gets: then a test here must be red.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/lib-shop/faults.mjs';
import { LOOKS, MODES } from './looks';
import { drawnAfter } from './drawn';

const LIB = new URL('../lib/', import.meta.url), SHOP = new URL('../../docs/plans/lib-shop/shop.html', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(path === 'shop.html' ? SHOP : new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replaceAll(fault.from, () => fault.to);
};
const bare = (name: string) => read(`parts/${name}.html`), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const FILES = ['choice', 'sheet', 'tiles', 'gallery'];

/** A page with this markup and the parts. window.told: each event of the two parts, and what the part was at that moment. */
async function open(page: Page, html: string, shadow = false, style = '') {
  await page.route('http://shop.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (!/\.(js|css|html)$/.test(path)) return r.fulfill({ status: 404, body: '' });
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib.css')} body { margin: 0 } ${style}</style>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>shop</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main><script type="module">
      import { mount, sync } from './core.js'; ${FILES.map((f, i) => `import * as m${i} from './${f}.js';`).join(' ')}
      const host = document.getElementById('host'), root = host.shadowRoot ?? document;
      Object.assign(window, { root, one: s => root.querySelector(s), each: s => [...root.querySelectorAll(s)], told: [], answer: {}, lib: { sync, show: m3.show } });
      root.addEventListener('partchange', e => { if (!['tiles', 'gallery'].includes(e.target.dataset.part)) return; const { item, until, ...rest } = e.detail; told.push(rest); answer.does?.(e); });
      mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://shop.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
/** "the open tiles | the panels that are there | data-open of the place | what has the focus" */
const state = (page: Page) => page.evaluate(() => { const w = window as any, at = w.root.activeElement; return [w.each('[data-el="tile"]').filter((t: Element) => t.ariaExpanded === 'true').map((t: HTMLButtonElement) => t.value).join(), w.each('[data-el="panel"]').filter((p: HTMLElement) => !p.hidden).map((p: Element) => p.id).join(), w.one('[data-el="place"]').hasAttribute('data-open'), !at || at === document.body ? '' : at.value || at.textContent].join(' | '); });
const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
/** "the number of the small picture that shows large | its words | is the link its file | does it change" */
const shown = (page: Page) => page.evaluate(() => { const w = window as any, src = (s: string, a: string) => w.one(s).getAttribute(a), at = src('[data-el="picture"]', 'src'); return [w.each('[data-el="item"]').findIndex((b: HTMLButtonElement) => b.value === at), w.one('[data-el="picture"]').alt, src('[data-el="full"]', 'href') === at, w.one('[data-part="gallery"]').hasAttribute('data-changing')].join(' | '); });
const tile = (page: Page, name: string) => page.getByRole('button', { name, exact: true }), small = (page: Page, name: string) => page.getByRole('radio', { name });
/** A tap as a finger gives it: a click in WebKit gives a button no focus. */
const does = (page: Page, code: string) => page.evaluate(code => { (window as any).answer.does = new Function('e', code); }, code);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('tiles: one is open, or none; a tap, the close button, Enter and Space; the focus goes back to the tile; one event for each change', async ({ page }) => {
    await open(page, bare('tiles'), shadow);
    expect(await state(page), 'at the start the markup is the state').toBe('stove | tile-stove | true | ');
    await tile(page, 'Tent').click();
    expect((await state(page)).startsWith('tent | tile-tent | true')).toBe(true);
    await tile(page, 'Lamp').click();
    expect((await state(page)).startsWith('lamp | tile-lamp | true'), 'one that stands after it takes its place too').toBe(true);
    await tile(page, 'Lamp').click();
    expect(await state(page)).toBe(' |  | false | lamp');
    await tile(page, 'Lamp').focus(); await page.keyboard.press('Enter');
    expect(await state(page), 'the focus stays on the tile').toBe('lamp | tile-lamp | true | lamp');
    await expect(page.getByRole('article', { name: 'Lamp' }), 'the panel has the name of its heading').toBeVisible();
    // Tab goes on to the button in the panel, and that closes it
    await page.locator('#tile-lamp').getByRole('button', { name: 'Close' }).focus(); await page.keyboard.press('Enter');
    expect(await state(page)).toBe(' |  | false | lamp');
    await page.keyboard.press('Space');
    expect(await told(page)).toEqual([
      { value: 'tent', open: true, by: 'tile' }, { value: 'lamp', open: true, by: 'tile' }, { value: 'lamp', open: false, by: 'tile' }, { value: 'lamp', open: true, by: 'tile' }, { value: 'lamp', open: false, by: 'close' }, { value: 'lamp', open: true, by: 'tile' }]);
    await tile(page, 'Tent').focus(); await page.keyboard.press('ArrowRight');
    expect(await state(page), 'an arrow key does nothing: each tile is a stop').toBe('lamp | tile-lamp | true | tent');
  });

  test('tiles: Escape closes one thing: a sheet, a menu of the app or a word first; then the panel, from anywhere; of two parts the one with the focus', async ({ page }) => {
    const sheet = '<button type="button" data-opens="care">Care</button><dialog id="care" data-part="sheet"><h3 data-el="heading">How to clean it</h3><button type="button" data-el="close">Done</button></dialog></article>', two = (html: string) => html.replaceAll('tile-', 'two-').replaceAll('care', 'care-two');
    const one = bare('tiles').replace('</article>\n<article data-el="panel" id="tile-lamp"', `${sheet}\n<article data-el="panel" id="tile-lamp"`), first = (s: string) => page.locator(s).first();
    await open(page, one + two(one), shadow);
    const both = () => page.evaluate(() => (window as any).each('[data-el="tile"][aria-expanded="true"]').map((t: HTMLButtonElement) => t.getAttribute('aria-controls')));
    await first('[data-opens]').click(); await expect(page.locator('#care')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#care')).toBeHidden();
    expect(await both(), 'the sheet took it').toEqual(['tile-stove', 'two-stove']);
    await first('[data-opens]').click(); await page.locator('#care').getByRole('button', { name: 'Done' }).click(); await expect(page.locator('#care')).toBeHidden();
    expect(await both(), 'its close button is its own').toEqual(['tile-stove', 'two-stove']);
    await tile(page, 'Lamp').first().focus();
    const key = (how: string) => page.evaluate(how => { const w = window as any, no = (e: Event) => e.preventDefault(); if (how === 'menu') w.one('[data-el="tile"]').addEventListener('keydown', no, { once: true }); w.one('[data-el="tile"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true, isComposing: how === 'word' })); }, how);
    await key('menu'); expect(await both(), 'a menu of the app took it').toEqual(['tile-stove', 'two-stove']);
    await key('word'); expect(await both(), 'a word that is being written took it').toEqual(['tile-stove', 'two-stove']);
    await page.evaluate(() => { const w = window as any; w.one('[data-el="tile"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true, repeat: true })); });
    expect(await both(), 'a key that is held down closes one thing').toEqual(['tile-stove', 'two-stove']);
    await page.evaluate(() => { const w = window as any; w.one('[data-part]').insertAdjacentHTML('beforeend', '<div popover id="menu"><button>Sort</button></div>'); w.one('#menu').showPopover(); w.one('#menu button').focus(); });
    await page.keyboard.press('Escape'); await expect(page.locator('#menu')).toBeHidden();
    expect(await both(), 'a menu of the browser took it').toEqual(['tile-stove', 'two-stove']);
    if (!shadow) {
      await page.evaluate(() => { const x = document.createElement('div'); x.id = 'far'; document.body.append(x); x.attachShadow({ mode: 'open' }).innerHTML = '<dialog><button>In a shadow root</button></dialog>'; x.shadowRoot!.querySelector('dialog')!.showModal(); });
      await page.keyboard.press('Escape'); await expect(page.locator('#far dialog')).toBeHidden();
      expect(await both(), 'a sheet in a shadow root took it').toEqual(['tile-stove', 'two-stove']);
    }
    await page.evaluate(() => { (window as any).taken = []; window.addEventListener('keydown', e => (window as any).taken.push(e.defaultPrevented)); });
    await tile(page, 'Tent').nth(1).focus(); await page.keyboard.press('Escape');
    expect(await page.evaluate(() => (window as any).taken), 'it says that it took the key').toEqual([true]);
    expect(await both(), 'the one with the focus').toEqual(['tile-stove']);
    if (!shadow) await page.evaluate(() => (document.activeElement as HTMLElement).blur()); // the keys of a page reach a shadow root only from inside it
    await told(page); await page.keyboard.press('Escape');
    expect(await both()).toEqual([]); expect(await told(page)).toEqual([{ value: 'stove', open: false, by: 'key' }]);
    await page.keyboard.press('Escape'); expect(await told(page), 'nothing is open: nothing is told').toEqual([]);
  });

  test('tiles: a place that folds keeps its panel until the end, and nobody can use it then; a motion that is over, stands or never ends does not hold it', async ({ page }) => {
    // the test ends the fold itself, so no clock decides
    await open(page, bare('tiles'), shadow, '[data-el="place"] { opacity: 1; transition: opacity 1000s; } [data-el="place"]:not([data-open]) { opacity: .5; }');
    const there = () => page.evaluate(() => { const p = (window as any).one('#tile-stove'); return `${p.checkVisibility()} ${p.inert}`; }), end = () => page.evaluate(() => { for (const a of (window as any).one('[data-el="place"]').getAnimations()) a.finish(); });
    await tile(page, 'Stove').click(); expect(await there(), 'it folds').toBe('true true');
    await end(); await expect.poll(there).toBe('false false');
    await tile(page, 'Stove').click(); await end(); expect(await there()).toBe('true false');
    await tile(page, 'Stove').click(); expect(await there()).toBe('true true');
    await tile(page, 'Stove').click(); expect(await there(), 'opened again in the fold').toBe('true false');
    await end(); await page.evaluate(() => new Promise(done => setTimeout(done))); expect(await there()).toBe('true false');
    await tile(page, 'Stove').click(); await tile(page, 'Tent').click(); expect(await there(), 'another one takes its place at once').toBe('false false');
    await page.evaluate(() => { const w = window as any, place = w.one('[data-el="place"]'); place.style.transition = 'none'; place.animate({ rotate: ['0deg', '1deg'] }, { duration: 900, iterations: Infinity }); });
    await tile(page, 'Tent').click(); expect(await state(page)).toBe(' |  | false | tent');
    // one that keeps its last picture, as an entrance with fill: both; and one that is paused
    for (const how of ['finish', 'pause'] as const) {
      await page.evaluate(how => { const place = (window as any).one('[data-el="place"]'); for (const a of place.getAnimations()) a.cancel(); place.animate({ opacity: [0, 1] }, { duration: 900, fill: 'both' })[how](); }, how);
      await tile(page, 'Tent').click(); await tile(page, 'Tent').click(); expect(await state(page), how).toBe(' |  | false | tent');
    }
  });

  test('tiles: a second open tile that the app writes; a tile that goes; tiles in a panel; a button in a panel that opens another one', async ({ page }) => {
    await open(page, bare('tiles'), shadow);
    await page.evaluate(() => { const w = window as any; w.one('[value="lamp"]').setAttribute('aria-expanded', 'true'); w.lib.sync(w.one('[data-part]')); });
    expect((await state(page)).startsWith('lamp | tile-lamp | true'), 'the new one takes the place of the open one').toBe(true);
    await page.evaluate(() => { const w = window as any, b = document.createElement('button'); b.id = 'see'; b.textContent = 'See the stove'; b.onclick = () => w.one('[value="stove"]').click(); w.one('#tile-lamp').append(b); });
    await page.getByRole('button', { name: 'See the stove' }).focus(); await page.keyboard.press('Enter');
    expect(await state(page), 'the panel that goes had the focus').toBe('stove | tile-stove | true | stove');
    await page.evaluate(() => { const w = window as any; w.one('[value="stove"]').remove(); w.lib.sync(w.one('[data-part]')); });
    expect((await state(page)).startsWith(' |  | false'), 'the panel of a tile that is gone').toBe(true);
    await page.evaluate(html => { (window as any).one('#tile-tent').insertAdjacentHTML('beforeend', html); }, bare('tiles').replaceAll('tile-', 'in-').replaceAll('value="', 'value="in-').replace('data-el="tiles"', 'id="inner"'));
    await tile(page, 'Tent').first().click(); await page.locator('#inner [value="in-lamp"]').click();
    const opens = () => page.evaluate(() => (window as any).each('[data-el="panel"]').filter((p: HTMLElement) => p.checkVisibility()).map((p: HTMLElement) => p.id));
    expect(await opens(), 'both are open').toEqual(['tile-tent', 'in-lamp']);
    await page.locator('#inner [value="in-lamp"]').focus(); await page.keyboard.press('Escape'); expect(await opens(), 'the inner one first').toEqual(['tile-tent']);
    await page.keyboard.press('Escape'); expect(await opens()).toEqual([]);
  });

  test('tiles: the app refuses, writes the state, turns a tile off, draws the part again, or draws all of it itself', async ({ page }) => {
    await open(page, bare('tiles'), shadow);
    await does(page, 'e.preventDefault()'); await tile(page, 'Tent').click();
    expect((await state(page)).startsWith('stove | tile-stove | true')).toBe(true);
    await does(page, ''); await page.evaluate(() => { const w = window as any; w.one('[value="stove"]').disabled = true; });
    await page.locator('#tile-stove').getByRole('button', { name: 'Close' }).click();
    expect((await state(page)).startsWith(' |  | false'), 'a tile that is off now can still close').toBe(true);
    await page.evaluate(() => { const w = window as any, t = w.one('[value="stove"]'); t.disabled = false; t.setAttribute('aria-disabled', 'true'); }); await tile(page, 'Stove').click({ force: true });
    expect((await state(page)).startsWith(' |  | false'), 'and does not open').toBe(true);
    await page.evaluate(() => { const w = window as any; w.one('[value="lamp"]').setAttribute('aria-expanded', 'true'); w.lib.sync(w.one('[data-part]')); });
    expect((await state(page)).startsWith('lamp | tile-lamp | true')).toBe(true);
    // what the listener drew is the state, and the focus is not lost
    await page.evaluate(() => { (window as any).one('[data-part]').id = 'mine'; });
    await does(page, `const el = e.target, now = el.cloneNode(true); for (const t of now.querySelectorAll('[data-el="tile"]')) t.setAttribute('aria-expanded', e.detail.open && t.value === e.detail.value); el.replaceWith(now);`);
    await tile(page, 'Tent').focus(); await page.keyboard.press('Enter');
    expect(await state(page)).toBe('tent | tile-tent | true | tent');
    // data-controlled: nothing is written, the event comes
    await open(page, bare('tiles').replace('data-part="tiles"', 'data-part="tiles" data-controlled'), shadow);
    const html = () => page.evaluate(() => (window as any).one('[data-part="tiles"]').outerHTML), was = await html();
    await tile(page, 'Stove').click(); expect(await html()).toBe(was); expect(await told(page)).toEqual([{ value: 'stove', open: false, by: 'tile' }]);
  });

  test('gallery: a small one brings its file, its words and its link; arrows, Home and End, and one tab stop; what is hidden is passed over; another choice in it is not its own', async ({ page }) => {
    await open(page, bare('gallery'), shadow);
    const rest = () => expect(page.locator('[data-part="gallery"]')).not.toHaveAttribute('data-changing');
    await small(page, 'door open').click(); await rest();
    expect(await shown(page)).toBe('1 | The tent with its door open | true | false');
    await page.locator('[data-el="full"]').focus(); await page.keyboard.press('Tab');
    const on = () => page.evaluate(() => (window as any).root.activeElement.querySelector('img')?.alt ?? (window as any).root.activeElement.textContent);
    if (await on() === 'The tent with its door open') { await page.keyboard.press('Tab'); expect(await on(), 'one stop for all small ones').toBe('All 5 pictures'); }
    await small(page, 'door open').focus(); await page.keyboard.press('ArrowRight'); await rest();
    expect(await shown(page)).toBe('2 | The tent in its bag | true | false');
    await page.keyboard.press('End'); await rest(); expect(await shown(page), 'the last one that is there').toBe('3 | The tent at night, with a light in it | true | false');
    await page.keyboard.press('ArrowRight'); await rest(); expect(await shown(page), 'round the end').toBe('0 | The tent on a field, closed | true | false');
    await page.keyboard.press('End'); await page.keyboard.press('Home'); await rest(); expect(await shown(page)).toBe('0 | The tent on a field, closed | true | false');
    await page.evaluate(() => (window as any).one('[data-part="choice"]').insertAdjacentHTML('afterend', '<div data-part="choice" id="size" aria-label="Size"><button data-el="item" value="s">Small</button><button data-el="item" value="m">Large</button></div>'));
    await page.getByRole('radio', { name: 'Large' }).click(); expect(await shown(page)).toBe('0 | The tent on a field, closed | true | false');
    await page.evaluate(() => { const i = (window as any).each('[data-el="item"]')[1]; i.dataset.alt = 'Other words'; i.dataset.full = 'whole.jpg'; });
    await small(page, 'door open').click(); await rest();
    expect(await page.evaluate(() => [(window as any).one('[data-el="picture"]').alt, (window as any).one('[data-el="full"]').getAttribute('href')])).toEqual(['Other words', 'whole.jpg']);
  });

  test('gallery: it waits for the promise, also when that fails; of two fast taps the second one counts; the app refuses; a file that is late or does not come; show()', async ({ page }) => {
    await open(page, bare('gallery'), shadow);
    const first = '0 | The tent on a field, closed | true', end = (n: number, how: 'ok' | 'no') => page.evaluate(async ([n, how]) => { (window as any).ends[n][how](); await new Promise(done => setTimeout(done)); }, [n, how] as const);
    await page.evaluate(() => { (window as any).ends = []; });
    await does(page, 'e.detail.until = new Promise((ok, no) => ends.push({ ok, no }));');
    await small(page, 'door open').click(); expect(await shown(page)).toBe(`${first} | true`);
    await small(page, 'its bag').click(); await end(0, 'ok'); expect(await shown(page), 'the first tap is over').toBe(`${first} | true`);
    await end(1, 'no'); await expect.poll(() => shown(page)).toBe('2 | The tent in its bag | true | false');
    await does(page, 'e.preventDefault()'); await small(page, 'at night').click(); expect(await shown(page)).toBe('2 | The tent in its bag | true | false');
    await does(page, ''); const file = (n: number, name: string) => page.evaluate(([n, name]) => { (window as any).each('[data-el="item"]')[n as number].value = `http://shop.test/${name}`; }, [n, name] as const), changes = page.locator('[data-part="gallery"]');
    let send = () => {}; await page.route('http://shop.test/late.svg', async r => { await new Promise<void>(ok => { send = ok; }); await r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6"/>' }); });
    await file(1, 'late.svg'); const asked = page.waitForRequest('**/late.svg'); await small(page, 'door open').click(); await asked;
    await drawnAfter(page, 700); await expect(changes, 'the file is on its way: the old picture does not come back under the new words').toHaveAttribute('data-changing', '');
    send(); await expect(changes).not.toHaveAttribute('data-changing');
    await file(0, 'gone.jpg'); await small(page, 'on a field').click();
    await expect(page.locator('[data-part="gallery"]'), 'a file that does not come: it does not wait for ever').not.toHaveAttribute('data-changing');
    expect(await page.locator('[data-el="picture"]').getAttribute('alt')).toBe('The tent on a field, closed');
    await told(page); await page.evaluate(() => { const w = window as any; w.lib.show(w.one('[data-part="gallery"]'), w.each('[data-el="item"]')[0]); });
    expect((await told(page)).length, 'show() brings also the chosen one').toBe(1);
    await expect(changes).not.toHaveAttribute('data-changing');
  });

  test('gallery: the app fills it with another thing, or draws its picture again, while a change waits', async ({ page }) => {
    await open(page, bare('gallery'), shadow);
    const wait = () => does(page, 'e.detail.until = new Promise(ok => { window.end = ok; });'), end = () => page.evaluate(async () => { (window as any).end(); await new Promise(done => setTimeout(done)); }), changes = page.locator('[data-part="gallery"]');
    await small(page, 'at night').click(); await expect(changes).not.toHaveAttribute('data-changing');
    await wait(); await small(page, 'door open').click();
    await page.evaluate(() => { const w = window as any, now = w.one('[data-el="picture"]').cloneNode(); w.one('[data-el="picture"]').replaceWith(now); });
    await end(); await expect(changes).not.toHaveAttribute('data-changing'); expect(await shown(page), 'the picture that is there now').toBe('1 | The tent with its door open | true | false');
    await small(page, 'its bag').click();
    await page.evaluate(() => { const w = window as any, src = (s: string) => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' id='${s}'/>`; w.one('[data-part="choice"]').innerHTML = `<button data-el="item" value="${src('b')}" aria-checked="true"><img alt="A stove"></button>`; Object.assign(w.one('[data-el="picture"]'), { src: src('b'), alt: 'A stove' }); w.one('[data-el="full"]').href = src('b'); });
    await end(); await expect(changes).not.toHaveAttribute('data-changing'); expect(await page.locator('[data-el="picture"]').getAttribute('alt'), 'the old choice does nothing').toBe('A stove');
  });

  test('gallery: all pictures in the sheet: it has a name, a list of links with their words, the focus goes in and comes back', async ({ page }) => {
    await open(page, bare('gallery'), shadow);
    const more = page.getByRole('button', { name: 'All 5 pictures' });
    await expect(more).toHaveAttribute('aria-haspopup', 'dialog');
    await more.focus(); await page.keyboard.press('Enter');
    const sheet = page.getByRole('dialog', { name: 'The tent' }); await expect(sheet).toBeVisible();
    expect(await sheet.getByRole('link').evaluateAll(l => l.map(a => a.querySelector('img')!.alt))).toEqual(['The tent on a field, closed', 'The tent with its door open', 'The tent in its bag', 'The tent at night, with a light in it', 'One peg and its line']);
    await expect(sheet.getByRole('listitem')).toHaveCount(5);
    await page.keyboard.press('Escape'); await expect(sheet).toBeHidden(); await expect(more).toBeFocused();
    expect(await told(page), 'the large picture did not change').toEqual([]);
  });
});

/** The page of all looks. A planted fault comes into it through a file of its own. */
async function shop(page: Page, hash = '') { if (fault?.file !== 'shop.html') return page.goto(`${SHOP.href}${hash}`); await page.route('http://shop.test/**', r => r.fulfill({ contentType: 'text/html', body: read('shop.html') })); return page.goto(`http://shop.test/page.html${hash}`); }
const settled = (page: Page) => page.evaluate(async () => { const roots = [document, ...[...document.querySelectorAll('.host')].map(h => h.shadowRoot!)]; await Promise.allSettled(roots.flatMap(r => r.getAnimations()).filter(a => (a.effect!.getComputedTiming().endTime as number) < Infinity).map(a => a.finished)); });

test('the page: no request, nothing wider than a phone, equal squares, 44 px, and what is hidden stays hidden, in each look, also in the sheet', async ({ page }) => {
  test.setTimeout(90_000);
  const asked: string[] = []; page.on('request', r => { if (!/^(file|data|blob):|shop\.test/.test(r.url())) asked.push(r.url()); });
  await page.setViewportSize({ width: 360, height: 740 });
  await shop(page);
  expect(await page.locator('#look option').evaluateAll(l => l.map(o => (o as HTMLOptionElement).value).filter(Boolean))).toEqual(LOOKS);
  for (const look of LOOKS) {
    await page.locator('#look').selectOption(look);
    await expect(page.locator('.host')).toHaveCount(2);
    await page.locator('[data-el="more"]').click(); await expect(page.locator('dialog')).toBeVisible(); await settled(page);
    const found = await page.locator('.host').evaluateAll(all => all.flatMap(h => {
      const root = h.shadowRoot!, out: string[] = [], box = (e: Element) => e.getBoundingClientRect();
      for (const [name, many] of [['.x-tile > img, [data-el="tile"] img', 3], ['[data-el="item"] img', 4], ['[data-el="whole"] img', 5]] as const) {
        const seen = [...root.querySelectorAll(name)].filter(e => e.checkVisibility()).map(box); if (!seen.length && !root.querySelector(name)) continue;
        if (seen.length !== many) out.push(`${name}: ${seen.length} are there, not ${many}`);
        if (seen.some(r => Math.abs(r.width - r.height) > 1 || Math.abs(r.width - seen[0].width) > 1)) out.push(`${name}: no equal squares: ${seen.map(r => `${Math.round(r.width)} by ${Math.round(r.height)}`)}`);
      }
      const row = [...root.querySelectorAll('[data-el="tile"]')].map(box); if (row.some(r => Math.abs(r.y - row[0].y) > 1)) out.push('the row of tiles is not whole');
      for (const e of [...root.querySelectorAll('button, a')].filter(e => e.checkVisibility())) if (box(e).width < 43.5 || box(e).height < 43.5) out.push(`${e.className}: ${Math.round(box(e).width)} by ${Math.round(box(e).height)}`);
      const sheet = root.querySelector('dialog'); if (sheet) for (const e of sheet.querySelectorAll('a, button')) if (box(e).x < -1 || box(e).right > innerWidth + 1) out.push(`${e.className} is out of the screen`);
      return out;
    }));
    expect(found, look).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), look).toBe(360);
    // the end of the sheet and its close button can be reached
    await page.locator('[data-el="whole"]').last().scrollIntoViewIfNeeded(); await expect(page.locator('[data-el="whole"]').last()).toBeInViewport({ ratio: .9 });
    await page.locator('dialog [data-el="close"]').click(); await expect(page.locator('dialog')).toBeHidden();
  }
  expect(asked).toEqual([]);
});

test('the page: a long name and four tiles: the pictures stay in one line, no word is cut, two by two, and the panel is whole, in each look', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 844 }); await shop(page, '#part=tiles&mode=light');
  await expect(page.locator('.host')).toHaveCount(LOOKS.length); await page.evaluate(() => document.fonts.ready);
  const judge = () => page.locator('.host').evaluateAll(all => all.flatMap(h => {
    const root = h.shadowRoot!, look = (h as HTMLElement).dataset.look, out: string[] = [], box = (e: Element) => e.getBoundingClientRect(), tiles = [...root.querySelectorAll('[data-el="tile"]')], rows = new Map<number, number[]>();
    for (const t of tiles) { const y = Math.round(box(t).y); rows.set(y, [...rows.get(y) ?? [], box(t.querySelector('img')!).y]); const name = t.querySelector('[data-el="name"]')!; if (name.scrollWidth > name.clientWidth + 1 || box(name).bottom > box(t).bottom + 1) out.push(`${look}: "${name.textContent}" is cut`); }
    if ([...rows.values()].some(r => Math.max(...r) - Math.min(...r) > 1)) out.push(`${look}: the pictures are not in one line`);
    if (box(root.querySelector('[data-el="place"]')!).bottom > box(h).bottom + 0.5) out.push(`${look}: the panel goes out at the foot`);
    return [...out, ...tiles.length === 4 && [...rows.values()].map(r => r.length).join() !== '2,2' ? [`${look}: the rows are ${[...rows.values()].map(r => r.length)}`] : []];
  }));
  expect(await judge()).toEqual([]);
  await page.locator('.host').evaluateAll(all => { for (const h of all) { h.shadowRoot!.querySelector('[data-el="name"]')!.textContent = 'Waterproof jacket'; h.shadowRoot!.querySelector('[data-el="panel"]:not([hidden]) [data-el="text"]')!.textContent = 'It boils a litre in four minutes, and it stands on a stone. '.repeat(5); } });
  expect(await judge(), 'a long name, a long text').toEqual([]);
  await page.locator('.host').evaluateAll(all => { for (const h of all) { const last = [...h.shadowRoot!.querySelectorAll('[data-el="tile"]')].at(-1)!; last.after(last.cloneNode(true)); } });
  expect(await judge(), 'four').toEqual([]);
});

for (const mode of MODES) test(`axe finds no fault in a look, with a panel open, and in the sheet with all pictures: ${mode}`, async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const look of LOOKS) {
    await page.goto('about:blank'); await shop(page, `#look=${look}&mode=${mode}`);
    const judge = async (what: string) => { await settled(page); expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join('; ')}`), `${look}, ${what}`).toEqual([]); };
    await judge('open'); await page.locator('[data-el="more"]').click(); await judge('the sheet');
  }
});

test('the page is an app: a tile folds, the picture fades and comes, and with less motion both are there at once', async ({ page }) => {
  await shop(page, '#look=minimal&mode=light');
  const of = (part: string) => page.locator(`.host[data-of="${part}"]`), said = (part: string) => page.locator(`figure:has([data-of="${part}"]) [role="status"]`), stove = () => page.locator('[id="tile-stove"]');
  expect(await of('tiles').evaluate(h => { const r = h.shadowRoot!; (r.querySelector('[value="stove"]') as HTMLElement).click(); return (r.querySelector('#tile-stove') as HTMLElement).inert; }), 'it folds, and nobody can use it').toBe(true);
  await expect(stove()).toBeHidden(); await expect(said('tiles')).toHaveText('Stove is closed');
  await of('gallery').getByRole('radio', { name: 'its bag' }).click(); await expect(of('gallery').locator('[data-el="picture"]')).toHaveAttribute('alt', 'The tent in its bag'); await expect(said('gallery')).toHaveText('The tent in its bag');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('about:blank'); await shop(page, '#look=esc&mode=dark');
  expect(await of('tiles').evaluate(h => { const r = h.shadowRoot!; (r.querySelector('[value="stove"]') as HTMLElement).click(); return (r.querySelector('#tile-stove') as HTMLElement).hidden; }), 'no fold').toBe(true);
});
