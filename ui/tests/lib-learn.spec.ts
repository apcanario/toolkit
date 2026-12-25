// The reading parts, from the course site learning: the behaviour on the bare markup, in the document and in a shadow root; the guides' examples that do more than mount; then the page docs/plans/lib-learn/reading.html, where each look has all of them.
// The cases are those of the site (kit/front/parts.mjs of learning at e72eb61), and what the library adds: the layout, the focus on the heading of a new step, the live region, the stop for the keyboard.
// FAULT=<n> plants one fault of docs/plans/lib-learn/faults.mjs in the files that the page gets: then a test here must be red.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/lib-learn/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';

const LIB = new URL('../lib/', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' }, fault = FAULTS[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const bare = (name: string) => read(`parts/${name}.html`);
const LAYOUT = ['lib.css', 'drawer.css', 'reader.css', 'wide.css', 'copy.css'], FILES = ['disclosure', 'drawer', 'reader', 'continue', 'wide', 'copy', 'theme'];

/** What the browser asks of http://learn.test: a file of the library, or the page. */
const serve = (page: Page, body: string) => page.route('http://learn.test/**', r => {
  const path = new URL(r.request().url()).pathname.slice(1).replace(/^lib\//, '');
  if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body });
  return existsSync(new URL(path, LIB)) ? r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) }) : r.fulfill({ status: 404 });
});
/** A page with this markup and all the parts. window.answer.no: what the listener of the app refuses. */
async function open(page: Page, html: string, shadow = false, style = '') {
  const styles = `<style>${LAYOUT.map(read).join('\n')} body { margin: 0 } ${style}</style>`;
  await serve(page, `<!doctype html><html lang="en"><meta charset="utf-8"><title>learn</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main><script type="module">
    import { mount, sync } from './core.js'; ${FILES.map((f, i) => `import * as m${i} from './${f}.js';`).join(' ')}
    const host = document.getElementById('host'), root = host.shadowRoot ?? document;
    Object.assign(window, { root, one: s => root.querySelector(s), told: [], answer: {}, lib: Object.assign({ sync }, ${FILES.map((_, i) => `m${i}`).join(', ')}) });
    root.addEventListener('partchange', e => { const { group, closes, link, ...rest } = e.detail; told.push({ ...rest, ...group && { group: group.querySelector('button').textContent }, ...closes && { closes: closes.length } }); if (answer.no?.(e.detail)) e.preventDefault(); });
    window.stop = mount(root); window.ready = true;</script></html>`);
  await page.goto('http://learn.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
/** The words of what has the focus. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.textContent.trim() || e.ariaLabel : ''; });
const seen = (page: Page, s: string) => page.locator(s).evaluateAll(l => l.filter(e => e.checkVisibility({ visibilityProperty: true })).map(e => e.textContent!.trim()));
/** A browser whose clipboard takes the text, or refuses it. */
const clipboard = (page: Page, refuse = false) => page.addInitScript(no => { const w = window as any; w.copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t: string) => no ? Promise.reject(new Error('no')) : (w.copied.push(t), Promise.resolve()) } }); }, refuse);
// WebKit on a Mac steps over links with Tab, and a click there gives a button no focus: the hand is a key
const press = async (page: Page, s: string, key = 'Enter') => { await page.locator(s).first().focus(); await page.keyboard.press(key); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('drawer: opens with the focus on its close button, Escape and the scrim give it back, a link closes it, the app can refuse', async ({ page }) => {
    await open(page, bare('drawer'), shadow, '[data-part="drawer"] { background: #fff }');
    const drawer = page.locator('aside'), opener = page.locator('[data-drawer]'), scrim = page.locator('[data-scrim]');
    const is = async (on: boolean) => { await expect(drawer).toHaveAttribute('aria-hidden', String(!on)); await expect(opener).toHaveAttribute('aria-expanded', String(on)); expect(await drawer.evaluate(e => e.hasAttribute('data-open'))).toBe(on); expect(await scrim.evaluate(e => e.hasAttribute('data-open'))).toBe(on); };
    await is(false); await expect(drawer, 'closed: nobody sees it, and no key goes through it').not.toBeVisible();
    await press(page, '[data-drawer]'); await is(true); await expect(drawer).toBeVisible(); expect(await at(page)).toBe('Close');
    await expect(page.getByRole('complementary', { name: 'Contents' })).toBeVisible();
    await page.keyboard.press('Escape'); await is(false); expect(await at(page)).toBe('Contents');
    expect(await told(page)).toEqual([{ open: true, group: undefined }, { open: false, group: undefined }].map(({ open }) => ({ open })));
    await press(page, '[data-drawer]', 'Space'); await page.mouse.click(page.viewportSize()!.width - 10, 300); await is(false); expect(await at(page)).toBe('Contents');
    await press(page, '[data-drawer]'); await press(page, '[data-el="close"]'); await is(false); expect(await at(page)).toBe('Contents');
    await press(page, '[data-drawer]'); await page.locator('a[href="#hills"]').click(); await is(false); expect(new URL(page.url()).hash, 'the link is followed').toBe('#hills');
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await press(page, '[data-drawer]'); await is(false);
  });

  test('drawer: one group at a time, folded links are gone, unfold() says nothing, an opener that comes later', async ({ page }) => {
    await open(page, bare('drawer'), shadow);
    await press(page, '[data-drawer]'); await told(page);
    const links = () => seen(page, 'aside a');
    expect(await links()).toEqual(['Rivers', 'Hills']);
    await press(page, '[data-el="head"] >> nth=1'); expect(await links()).toEqual(['Walls', 'Roads']);
    expect(await told(page)).toEqual([{ open: true, group: 'The city', closes: 1 }]);
    await press(page, '[data-el="head"] >> nth=1', 'Space'); expect(await links()).toEqual([]);
    expect(await told(page)).toEqual([{ open: false, group: 'The city', closes: 0 }]);
    await page.evaluate(() => { const w = window as any; w.lib.unfold(w.one('[data-el="group"]')); }); expect(await links()).toEqual(['Rivers', 'Hills']); expect(await told(page)).toEqual([]);
    await page.evaluate(() => { const w = window as any; w.lib.shut(w.one('aside')); w.one('aside').insertAdjacentHTML('afterend', '<button data-drawer="drawer" id="late">Menu</button>'); });
    await expect(page.locator('#late')).toHaveAttribute('aria-expanded', 'false');
  });

  test('drawer: at the side by its media query, a list in the page with no close button; narrow again it is closed; from right to left it comes from the right', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await open(page, bare('drawer').replace('data-part="drawer"', 'data-part="drawer" data-side="(min-width: 700px)"'), shadow);
    const drawer = page.locator('aside'), box = () => drawer.evaluate(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(innerWidth - r.right), getComputedStyle(e).position]; });
    await press(page, '[data-drawer]'); expect(await box()).toEqual([0, 390 - 335, 'fixed']);
    await page.setViewportSize({ width: 900, height: 640 });
    await expect(drawer).toHaveAttribute('aria-hidden', 'false'); await expect(drawer).not.toHaveAttribute('data-open'); await expect(drawer).toBeVisible(); expect((await box())[2]).toBe('static');
    await expect(page.locator('[data-el="close"]')).toBeHidden(); await expect(page.locator('[data-drawer]')).toHaveAttribute('aria-expanded', 'false');
    await page.setViewportSize({ width: 390, height: 640 }); await expect(drawer).toHaveAttribute('aria-hidden', 'true'); await expect(drawer).not.toBeVisible();
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; }); await press(page, '[data-drawer]'); expect(await box()).toEqual([390 - 335, 0, 'fixed']);
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await page.setViewportSize({ width: 900, height: 640 }); await expect.poll(async () => (await told(page)).length).toBeGreaterThan(1); await expect(drawer, 'the app can refuse here too').toHaveAttribute('data-open');
  });

  test('drawer: two openers, and the one that was used gets the focus back; on an open drawer it closes; a head in a heading folds; it lies over a bar that stays', async ({ page }) => {
    await open(page, `<button data-drawer="drawer" hidden>Hidden</button>${bare('drawer').replace(/<button type="button" data-el="head"[^]*?<\/button>/g, '<h3>$&</h3>')}<button data-drawer="drawer" id="second">Second</button>${bare('reader')}`, shadow);
    await press(page, '#second'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('Second');
    await press(page, '[data-drawer]:visible'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('Contents');
    await press(page, '#second'); await press(page, '#second'); await expect(page.locator('aside')).not.toHaveAttribute('data-open'); await expect(page.locator('#second')).toHaveAttribute('aria-expanded', 'false');
    await press(page, '#second'); expect(await seen(page, 'aside a')).toEqual(['Rivers', 'Hills']);
    expect(await page.evaluate(() => { const w = window as any, r = w.one('summary').getBoundingClientRect(); return w.root.elementFromPoint(innerWidth - 20, r.top + 10).dataset.el; }), 'the scrim takes the tap').toBe('scrim');
    await page.evaluate(() => { const d = Object.assign(document.createElement('dialog'), { id: 'over', textContent: 'x' }); (window as any).one('main, article').append(d); d.showModal(); });
    await page.keyboard.press('Escape'); await expect(page.locator('#over')).toBeHidden(); await expect(page.locator('aside'), 'Escape was for the dialog').toHaveAttribute('data-open');
    await page.evaluate(() => (window as any).one('aside').remove()); await page.mouse.click(page.viewportSize()!.width - 10, 400); await expect(page.locator('[data-scrim]'), 'its drawer is gone').not.toHaveAttribute('data-open');
  });

  test('reader: one step at a time; a link, the list, the whole; the number, the title, the progress and the end follow; the app can refuse', async ({ page }) => {
    await open(page, bare('reader'), shadow);
    const reader = page.locator('article'), state = async () => ({ at: await reader.getAttribute('data-at'), steps: await seen(page, 'h3'), says: await page.locator('summary').evaluate(e => e.textContent!.trim()), far: await page.locator('[data-el="progress"]').evaluate(e => [e.style.getPropertyValue('--at'), Math.round(100 * e.getBoundingClientRect().width / e.parentElement!.getBoundingClientRect().width)]), end: await page.locator('footer').isVisible() });
    expect(await state()).toEqual({ at: '1', steps: ['The land'], says: 'Step 1 of 3 The land', far: ['0.3333', 33], end: false });
    await press(page, 'section[data-on] a'); expect(await state()).toEqual({ at: '2', steps: ['The river'], says: 'Step 2 of 3 The river', far: ['0.6667', 67], end: false });
    expect(await told(page)).toEqual([{ at: 2, count: 3, by: 'link' }]);
    await press(page, 'summary'); await expect(page.locator('nav a').nth(1)).toHaveAttribute('aria-current', 'step'); await press(page, 'nav a >> nth=2');
    expect(await state()).toEqual({ at: '3', steps: ['The city'], says: 'Step 3 of 3 The city', far: ['1.0000', 100], end: true }); await expect(page.locator('details')).not.toHaveAttribute('open'); await told(page);
    await press(page, 'summary'); await press(page, '[data-el="whole"]', 'Space'); expect((await state()).steps).toEqual(['The land', 'The river', 'The city']); await expect(page.locator('[data-el="whole"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await told(page)).toEqual([{ on: true }, { whole: true, at: 3 }]);
    await press(page, 'summary'); await press(page, '[data-el="whole"]'); expect((await state()).steps).toEqual(['The city']); await told(page);
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await press(page, 'section[data-on] a'); expect((await state()).at).toBe('3');
    await page.evaluate(() => { (window as any).answer.no = null; (window as any).one('article').dataset.at = '2.5'; }); await expect(reader).toHaveAttribute('data-at', '2');
    await page.evaluate(() => (window as any).one('section:last-of-type').remove()); await expect(page.locator('footer'), 'a step is gone: the second one is the last').toBeVisible();
  });

  test('reader: after a move the focus is on the heading of the new step, so a screen reader reads on there; with no tabindex on it nothing is forced', async ({ page }) => {
    await open(page, bare('reader'), shadow);
    await press(page, 'section[data-on] a'); expect(await at(page)).toBe('The river');
    await page.keyboard.press('Shift+Tab'); expect(await at(page), 'from there the bar is one step back').not.toBe('The river');
    await press(page, 'summary'); await press(page, 'nav a >> nth=2'); expect(await at(page)).toBe('The city');
    await page.evaluate(() => { const w = window as any; w.lib.reveal(w.one('#r-land')); }); await expect(page.locator('article')).toHaveAttribute('data-at', '1');
    await page.evaluate(() => { for (const h of (window as any).root.querySelectorAll('h3')) h.removeAttribute('tabindex'); });
    await press(page, 'section[data-on] a'); expect(await at(page)).not.toBe('The river');
  });

  test('reader: in the whole text a choice in the list has the focus on its own heading; the button of the whole gives it to the list; a field outside keeps it', async ({ page }) => {
    await open(page, bare('reader'), shadow);
    await press(page, 'summary'); await press(page, '[data-el="whole"]'); expect(await at(page)).toContain('Step 1');
    await press(page, 'summary'); await press(page, 'nav a >> nth=2'); expect(await at(page)).toBe('The city');
    await page.evaluate(() => { const w = window as any, field = document.createElement('input'); document.body.append(field); field.focus(); w.lib.reveal(w.one('#r-land')); });
    expect(await page.evaluate(() => document.activeElement!.localName)).toBe('input');
  });

  test('reader: a pager in the text, a second reader, an id with an accent, words over the reader; what the app draws stays', async ({ page }) => {
    const second = bare('reader').replace(/r-(land|river|city)/g, 's-$1');
    await open(page, `<p style="height: 2000px">Intro</p>${bare('reader').replace('Its walls are older', '<span data-part="pager" id="pages"><button data-el="step" data-step="-1">Before</button><output></output><button data-el="step" data-step="1">After</button></span>Its walls are older').replaceAll('r-river', 'r-caf%C3%A9').replace('id="r-caf%C3%A9"', 'id="r-café"')}<div id="two">${second}</div>`, shadow);
    const first = page.locator('article').first(), other = page.locator('#two article');
    await expect(page.locator('[data-el="progress"]').first()).toHaveCSS('--at', '0.3333');
    await press(page, 'section[data-on] a'); await expect(first).toHaveAttribute('data-at', '2'); expect(await at(page)).toBe('The river'); await expect(other).toHaveAttribute('data-at', '1');
    await press(page, 'section[data-on] a >> nth=1'); await expect(page.locator('#pages button')).toHaveCount(2); expect(await seen(page, '#pages button')).toEqual(['Before', 'After']);
    await press(page, 'section[data-on] a'); await press(page, 'section[data-on] a'); await expect(first).toHaveAttribute('data-at', '1');
    await expect.poll(() => page.locator('h3').first().evaluate(e => { const y = e.getBoundingClientRect().top; return y >= 0 && y < innerHeight; }), 'the first heading is in view').toBe(true);
    await press(page, '#two section[data-on] a'); await expect(other).toHaveAttribute('data-at', '2'); await expect(first).toHaveAttribute('data-at', '1');
    await page.evaluate(() => { const w = window as any; w.one('article').dataset.controlled = ''; w.told.length = 0; }); await press(page, 'section[data-on] a'); expect((await told(page))[0]).toEqual({ at: 2, count: 3, by: 'link' }); await expect(first).toHaveAttribute('data-at', '1');
  });

  test('reader: reveal() opens the step and each details round a place; a tap beside the open list closes it; on paper all steps are there and the bar is not', async ({ page }) => {
    await open(page, bare('reader').replace('Its walls are older', '<details><summary>More</summary><b id="deep">Deep</b></details>Its walls are older'), shadow);
    await page.evaluate(() => { const w = window as any; w.lib.reveal(w.one('#deep')); });
    await expect(page.locator('#deep')).toBeVisible(); await expect(page.locator('article')).toHaveAttribute('data-at', '3');
    await page.locator('[data-el="summary"]').click(); await expect(page.locator('[data-el="menu"]')).toHaveAttribute('open'); await page.locator('h3:visible').click(); await expect(page.locator('[data-el="menu"]')).not.toHaveAttribute('open');
    await page.emulateMedia({ media: 'print' }); expect(await seen(page, 'h3')).toEqual(['The land', 'The river', 'The city']); await expect(page.locator('footer')).toBeVisible(); await expect(page.locator('[data-el="bar"]')).toBeHidden();
  });

  test('drawer and reader: in a browser with no checkVisibility() (Safari before 17.4) the focus goes back, and to an opener that is seen', async ({ page }) => {
    await page.addInitScript(() => { delete (Element.prototype as any).checkVisibility; });
    await open(page, `<button data-drawer="drawer" hidden>Hidden</button><button data-drawer="drawer" style="visibility: hidden">Not seen</button>${bare('drawer')}${bare('reader')}`, shadow);
    await page.evaluate(() => { const w = window as any; w.one('[data-drawer]').click(); }); await expect(page.locator('aside')).toHaveAttribute('data-open'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('Contents');
    await press(page, 'summary'); await press(page, '[data-el="whole"]'); expect(await at(page)).toContain('Step 1');
    await press(page, 'summary'); await press(page, 'nav a >> nth=2'); expect(await at(page)).toBe('The city');
  });

  test('reader: after a finger or a mouse on the button of the whole, Space scrolls the page and does not open the list again; after a key it opens it', async ({ page }) => {
    await open(page, `${bare('reader')}<p style="height: 3000px">After</p>`, shadow); const list = page.locator('[data-el="menu"]');
    await page.locator('summary').click(); await page.locator('[data-el="whole"]').click(); await expect(list).not.toHaveAttribute('open'); expect(await at(page)).not.toMatch(/^Step \d/);
    await drawnAfter(page, 50); // the browser takes the focus from a hidden button with its next picture
    await page.keyboard.press('Space'); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100); await expect(list).not.toHaveAttribute('open');
    await press(page, 'summary'); await press(page, '[data-el="whole"]'); expect(await at(page), 'the scroll of before can still run, so any step').toMatch(/^Step \d/); await page.keyboard.press('Space'); await expect(list).toHaveAttribute('open');
  });

  test('reader: with data-top the first step begins at the top of the page, also when its heading is under the fold; without it at its heading', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 }); await open(page, `${bare('reader').replace('<section', '<p style="height: 900px; margin: 0">The title of the text</p><section')}<p style="height: 2000px">After</p>`, shadow);
    const back = async () => { await press(page, 'section[data-on] a'); await expect(page.locator('article')).toHaveAttribute('data-at', '2'); expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300); await press(page, 'section[data-on] a'); await expect(page.locator('article')).toHaveAttribute('data-at', '1'); await drawnAfter(page, 50); return page.evaluate(() => scrollY); };
    expect(await back(), 'at its heading').toBeGreaterThan(300);
    await page.evaluate(() => (window as any).one('article').setAttribute('data-top', '')); expect(await back()).toBe(0);
  });

  test('drawer: data-behind: the page behind it takes no key and no tap while it is open over it, and not when it stands at the side', async ({ page }) => {
    const [, opener, rest] = bare('drawer').match(/^(<button[^]*?<\/button>)([^]*)$/)!, two = rest.replace(/<div data-el="scrim"[^>]*><\/div>/, '').replaceAll('drawer-name', 'other-name').replace('id="drawer"', 'id="other" data-behind="page"');
    await open(page, `<div id="page">${opener}<a href="#x">Under</a></div>${rest.replace('data-accordion', 'data-accordion data-behind="page" data-side="(min-width: 900px)"')}${two}`, shadow);
    const inert = () => page.locator('#page').evaluate(e => (e as HTMLElement).inert), sync = () => page.evaluate(() => { const w = window as any; w.lib.sync(w.one('#other')); });
    await page.setViewportSize({ width: 500, height: 700 }); expect(await inert()).toBe(false); await page.evaluate(() => { (window as any).one('#page').inert = true; }); await sync(); expect(await inert(), 'what the app wrote stays').toBe(true); await page.evaluate(() => { (window as any).one('#page').inert = false; });
    await press(page, '[data-drawer]'); expect(await inert()).toBe(true); expect(await at(page)).toBe('Close'); await sync(); expect(await inert(), 'another drawer that is closed').toBe(true);
    await page.keyboard.press('Escape'); expect(await inert()).toBe(false); expect(await at(page)).toBe('Contents');
    await press(page, '[data-drawer]'); await page.evaluate(() => { (window as any).answer.no = () => true; }); await page.keyboard.press('Escape'); expect(await inert(), 'the app keeps it open').toBe(true);
    await page.setViewportSize({ width: 1000, height: 700 }); await expect.poll(inert, 'at the side').toBe(false);
  });

  test('contents: a pane far down in the page has a line of its own; the scroll of the page round it moves no mark', async ({ page }) => {
    await open(page, `<div style="height: 500px"></div>${bare('contents')}<div style="height: 2000px"></div>`, shadow, '[data-el="pane"] { height: 80px; overflow: auto } h3 { margin: 0 } p { height: 200px; margin: 0 }');
    const now = () => page.locator('nav a').evaluateAll(l => l.map(a => a.getAttribute('aria-current'))), to = (y: number) => page.locator('[data-el="pane"]').evaluate((e, y) => { e.scrollTop = y; }, y);
    await to(230); await expect.poll(now).toEqual([null, 'true', null]);
    await page.evaluate(() => scrollTo(0, 560)); await drawnAfter(page, 60); expect(await now()).toEqual([null, 'true', null]);
    await to(0); await expect.poll(now).toEqual(['true', null, null]);
  });

  test('contents: the mark goes along with the scroll of a pane, and says so before; the app can refuse, and can write the place', async ({ page }) => {
    await open(page, bare('contents'), shadow, '[data-el="pane"] { height: 80px; overflow: auto; position: absolute; top: 0 } h3 { margin: 0 } p { height: 200px; margin: 0 }');
    const now = () => page.locator('nav a').evaluateAll(l => l.map(a => a.getAttribute('aria-current'))), to = (y: number) => page.locator('[data-el="pane"]').evaluate((e, y) => { e.scrollTop = y; }, y);
    expect(await now()).toEqual(['true', null, null]);
    await to(240); await expect.poll(now).toEqual([null, 'true', null]); expect(await told(page)).toEqual([{ at: 2, by: 'scroll' }]);
    await to(0); await expect.poll(now).toEqual(['true', null, null]); await told(page);
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await to(240); await expect.poll(async () => (await told(page)).length).toBeGreaterThan(0); expect(await now()).toEqual(['true', null, null]);
    await page.evaluate(() => { const w = window as any, nav = w.one('nav'); nav.removeAttribute('data-follow'); nav.dataset.at = '3'; }); await expect.poll(now).toEqual([null, null, 'true']);
  });

  test('contents: a text that comes later is followed, a bar over the text counts, another word for the mark, a place with an accent; what the app draws stays', async ({ page }) => {
    await open(page, `<div id="bar" style="position: fixed; inset: 0 0 auto; height: 60px"></div><nav data-part="contents" data-follow data-under="bar" data-current="location"><a data-el="link" href="#one">One</a><a data-el="link" href="#caf%C3%A9">Two</a></nav><div id="pane" style="position: absolute; top: 0; height: 200px; overflow: auto"></div>`, shadow);
    const now = () => page.locator('nav a').evaluateAll(l => l.map(a => a.getAttribute('aria-current'))), to = (y: number) => page.locator('#pane').evaluate((e, y) => { e.scrollTop = y; }, y);
    await page.evaluate(() => { (window as any).one('#pane').innerHTML = '<h3 id="one" style="margin: 0; height: 300px">One</h3><h3 id="café" style="margin: 0; height: 600px">Two</h3>'; });
    await to(190); await drawnAfter(page, 50); expect(await now(), '110 px from the top: under the bar and 40 px more').toEqual(['location', null]);
    await to(210); await expect.poll(now).toEqual([null, 'location']);
    await page.evaluate(() => { (window as any).one('nav').dataset.controlled = ''; }); await to(0); await drawnAfter(page, 50); expect(await now()).toEqual([null, 'location']);
  });

  test('contents: data-line puts the line at a part of the height, for a mark that goes along when a place is near the middle', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 }); await open(page, `<nav data-part="contents" data-follow data-line="40%"><a data-el="link" href="#one">One</a><a data-el="link" href="#two">Two</a></nav><div id="pane" style="position: fixed; inset: 0; overflow: auto"><h3 id="one" style="margin: 0; height: 600px">One</h3><h3 id="two" style="margin: 0; height: 1500px">Two</h3></div>`, shadow);
    const now = () => page.locator('nav a').evaluateAll(l => l.map(a => a.getAttribute('aria-current'))), to = (y: number) => page.locator('#pane').evaluate((e, y) => { e.scrollTop = y; }, y);
    await to(310); await drawnAfter(page, 50); expect(await now(), '290 px from the top, and the line is at 280').toEqual(['true', null]);
    await to(330); await expect.poll(now).toEqual([null, 'true']); await to(0); await expect.poll(now).toEqual(['true', null]);
    await page.locator('#pane').evaluate(e => { e.style.inset = '300px 0 auto'; e.style.height = '400px'; });
    await to(430); await drawnAfter(page, 50); expect(await now(), 'in a pane the line is at a part of the pane: 460, and the place at 470').toEqual(['true', null]);
    await to(450); await expect.poll(now).toEqual([null, 'true']);
  });

  test('contents and reader: a box that only hides what is too wide is no pane: the page scrolls', async ({ page }) => {
    test.skip(shadow, 'in a shadow root the contents follow a pane, not the page');
    await page.setViewportSize({ width: 800, height: 700 });
    await open(page, `<nav data-part="contents" data-follow data-line="40%" style="position: fixed; top: 0">${[1, 2, 3].map(i => `<a data-el="link" href="#p${i}">${i}</a>`).join('')}</nav><div style="overflow-x: hidden">${[1, 2, 3].map(i => `<h3 id="p${i}" style="margin: 0; height: 900px">${i}</h3>`).join('')}${bare('reader').replace('data-at="1"', 'data-at="1" data-top')}<p style="height: 2000px">After</p></div>`, false);
    const now = () => page.locator('nav').first().locator('a').evaluateAll(l => l.findIndex(a => a.hasAttribute('aria-current')) + 1);
    for (const at of [1, 2, 3]) { await page.evaluate(i => document.getElementById(`p${i}`)!.scrollIntoView(), at); await expect.poll(now).toBe(at); }
    await press(page, 'section[data-on] a'); await press(page, 'section[data-on] a'); await expect(page.locator('article')).toHaveAttribute('data-at', '1'); await expect.poll(() => page.evaluate(() => scrollY), 'the top of the page').toBe(0);
  });

  test('drawer: a disclosure with a button in a group is its own, and the group stays', async ({ page }) => {
    await open(page, bare('drawer').replace('<a data-el="link" href="#hills">', '<div data-part="disclosure" id="inner"><button type="button" data-el="head">More</button><p data-el="body">Deep</p></div>$&'), shadow);
    await press(page, '[data-drawer]'); await told(page); const inner = page.locator('#inner button'), group = page.locator('[data-el="group"] > [data-el="head"]').first();
    for (const on of [true, false]) { await press(page, '#inner button'); expect(await told(page)).toEqual([{ open: on }]); await expect(inner).toHaveAttribute('aria-expanded', String(on)); expect(await page.locator('#inner p').evaluate(e => (e as HTMLElement).inert)).toBe(!on); await expect(group).toHaveAttribute('aria-expanded', 'true'); }
  });

  test('drawer: data-behind: what the app made inert stays so, and of two open drawers the last one gives the page back', async ({ page }) => {
    const [, opener, rest] = bare('drawer').match(/^(<button[^]*?<\/button>)([^]*)$/)!, one = rest.replace('data-accordion', 'data-behind="page"');
    await open(page, `<div id="page">Page</div>${opener}${one}${opener.replaceAll('"drawer"', '"other"').replace('Contents', 'Second')}${one.replace(/(id|data-scrim)="drawer"/g, '$1="other"').replaceAll('drawer-name', 'other-name')}`, shadow, '[data-scrim] { display: none }');
    const inert = () => page.locator('#page').evaluate(e => (e as HTMLElement).inert), tap = (id: string) => page.evaluate(id => { (window as any).one(`[data-drawer="${id}"]`).click(); }, id);
    for (const [first, last] of [['drawer', 'other'], ['other', 'drawer']]) { await tap(first); await tap(last); expect(await inert()).toBe(true); await tap(first); expect(await inert(), `${last} is still open`).toBe(true); await tap(last); expect(await inert()).toBe(false); }
    await page.evaluate(() => { (window as any).one('#page').inert = true; }); await tap('drawer'); await tap('drawer'); expect(await inert(), 'the app wrote it').toBe(true);
  });

  test('continue: a place, no place, and a place again', async ({ page }) => {
    await open(page, bare('continue'), shadow);
    const go = (place: any) => page.evaluate(p => { const w = window as any; w.lib.resume(w.one('[data-part]'), p); }, place), links = () => page.locator('a:visible').evaluateAll(l => l.map(a => `${a.textContent!.trim()} ${a.getAttribute('href')}`));
    expect(await links()).toEqual(['Continue 7 The walls #walls']);
    await go(null); expect(await links()).toEqual(['Begin 1 The land #land']);
    await go({ href: '#roads', words: '8 The roads' }); expect(await links()).toEqual(['Continue 8 The roads #roads']);
  });

  test('wide: it says on which side there is more, the words come only then, and it is a stop for the keyboard only then', async ({ page }) => {
    await open(page, `<div id="room" style="width: 300px">${bare('wide')}</div>`, shadow, 'ol { display: flex; width: max-content; margin: 0; padding: 0 } li { width: 120px; list-style: none }');
    const frame = page.locator('[data-part="wide"]'), more = () => frame.evaluate(e => [e.getAttribute('data-more'), e.nextElementSibling!.hasAttribute('hidden')]), to = (x: number) => frame.evaluate((e, x) => { e.scrollLeft = x; }, x), room = (css: string) => page.evaluate(css => { (window as any).one('#room').style.cssText = css; }, css);
    await expect.poll(more).toEqual(['r', false]); await expect(page.getByRole('region', { name: 'The way of the river' })).toHaveAttribute('tabindex', '0');
    await to(60); await expect.poll(more).toEqual(['lr', false]); await to(9999); await expect.poll(more).toEqual(['l', false]);
    await room('width: 900px'); await expect.poll(more).toEqual([null, true]); await expect(frame, 'all in view: no stop').not.toHaveAttribute('tabindex');
    await room('display: none'); await room('width: 300px'); await expect.poll(async () => (await more())[1]).toBe(false);
    await page.evaluate(() => { const w = window as any; w.one('#room').dir = 'rtl'; w.one('#room').style.width = '301px'; }); await to(0); await expect.poll(more, 'from right to left it begins at the right').toEqual(['l', false]);
    await page.evaluate(() => { const w = window as any; w.one('#room').insertAdjacentHTML('beforeend', '<div data-part="wide" id="none" style="width: 100px"><div style="width: 300px">x</div></div><div data-part="wide" id="fits" aria-label="Fits"><i>x</i></div><div data-part="wide" id="late" dir="ltr" style="width: 100px"><div data-el="drawing" style="width: 300px">x</div></div>'); });
    await expect(page.locator('#none')).toHaveAttribute('data-more', 'l'); await expect(page.locator('#none'), 'no name: the app makes it a stop').not.toHaveAttribute('tabindex'); await expect(page.locator('#fits')).not.toHaveAttribute('tabindex');
  });

  test('wide: paper does not scroll; a frame that the app draws is left alone', async ({ page }) => {
    await open(page, `<div style="width: 300px">${bare('wide')}</div>`, shadow, 'ol { width: 700px }'); await expect(page.locator('[data-el="cue"]')).toBeVisible();
    await page.emulateMedia({ media: 'print' }); await expect(page.locator('[data-el="cue"]')).toBeHidden(); await expect(page.locator('[data-part="wide"]')).toHaveCSS('overflow-x', 'visible');
    await page.unrouteAll(); await open(page, `<div style="width: 300px">${bare('wide').replace('data-part="wide"', 'data-part="wide" data-controlled')}</div>`, shadow, 'ol { width: 700px }');
    await drawnAfter(page, 50); expect(await page.locator('[data-part="wide"]').evaluate(e => e.getAttributeNames().filter(n => /more|begin|tabindex/.test(n)))).toEqual([]);
  });

  test('wide: it opens past the empty margin of the drawing, and far enough', async ({ page }) => {
    const frame = (id: string, more: string) => `<div data-part="wide" id="${id}" ${more} style="width: 200px"><div data-el="drawing" style="width: 1000px">x</div></div>`;
    await open(page, frame('a', 'data-from="0.2"') + frame('b', 'data-from="0.2" data-to="0.6"'), shadow);
    const x = (id: string) => page.locator(`#${id}`).evaluate(e => e.scrollLeft);
    await expect.poll(() => x('a'), '12 px of the margin stay').toBe(188); await expect.poll(() => x('b')).toBe(400);
    await expect(page.locator('#a'), 'the margin is no "more"').toHaveAttribute('data-more', 'r'); await expect(page.locator('#b')).toHaveAttribute('data-more', 'lr');
  });

  test('copy: all of the text, one time; the button and the live region say it, then the button has its own words again', async ({ page }) => {
    await clipboard(page); await page.clock.install(); await open(page, bare('copy').replace('Copy prompt', '\n<svg width="9" height="9"></svg> <span>Copy prompt</span>'), shadow);
    const button = page.locator('button'), said = page.getByRole('status');
    await press(page, 'button'); await press(page, 'button', 'Space');
    expect(await page.evaluate(() => (window as any).copied)).toEqual(['Write the first page of a course on rivers.']); expect((await told(page)).length).toBe(1);
    await expect(button).toHaveText('Copied'); await expect(button).toHaveAttribute('data-state', 'copied'); await expect(said).toHaveText('Copied'); expect(await said.evaluate(e => e.getBoundingClientRect().width)).toBeLessThanOrEqual(1); await expect(button.locator('svg')).toHaveCount(1);
    await page.clock.runFor(1700); await expect(button).toHaveText('Copy prompt'); await expect(button).not.toHaveAttribute('data-state'); await expect(said).toHaveText('');
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await press(page, 'button'); await expect(button).toHaveText('Copy prompt');
  });

  test('copy: a slow clipboard, words that the app writes meanwhile, a button that is drawn again', async ({ page }) => {
    await page.addInitScript(() => { const w = window as any; w.copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t: string) => new Promise<void>(ok => { w.copied.push(t); w.ends = ok; }) } }); });
    await page.clock.install(); await open(page, bare('copy'), shadow); const button = page.locator('button'), end = () => page.evaluate(() => (window as any).ends()), write = (words: string) => page.evaluate(w => { (window as any).one('button').firstChild.data = w; }, words);
    await press(page, 'button'); await press(page, 'button'); expect(await page.evaluate(() => (window as any).copied.length), 'one time').toBe(1); await end(); await expect(button).toHaveText('Copied');
    await page.clock.runFor(1700); await write('Copiar'); await press(page, 'button'); await end(); await expect(button).toHaveText('Copied'); await page.clock.runFor(1700); await expect(button, 'its words of today').toHaveText('Copiar');
    await press(page, 'button'); await end(); await expect(button).toHaveText('Copied'); await write('Copier'); await page.clock.runFor(1700); await expect(button).toHaveText('Copier');
    await press(page, 'button'); await end(); await expect(button).toHaveText('Copied'); await page.evaluate(() => { const b = (window as any).one('button'); b.replaceWith(Object.assign(document.createElement('button'), { textContent: 'New' })); (window as any).one('button').dataset.el = 'button'; }); await page.clock.runFor(1700); await expect(button).toHaveText('New');
  });

  test('copy: a clipboard that never answers takes a new tap after eight seconds', async ({ page }) => {
    await page.addInitScript(() => { const w = window as any; w.copied = []; w.ends = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t: string) => new Promise<void>(ok => { w.copied.push(t); w.ends.push(ok); }) } }); });
    await page.clock.install(); await open(page, bare('copy'), shadow); const tries = () => page.evaluate(() => (window as any).copied.length), end = (i: number) => page.evaluate(i => (window as any).ends[i](), i);
    await press(page, 'button'); await page.clock.runFor(7000); await press(page, 'button'); expect(await tries(), 'a question of the browser can be open').toBe(1);
    await page.clock.runFor(1100); await press(page, 'button'); expect(await tries()).toBe(2);
    await end(1); await expect(page.locator('button')).toHaveText('Copied'); await page.clock.runFor(1700); await expect(page.locator('button')).toHaveText('Copy prompt');
    // the time of a try that was answered ends nothing of the next one
    await press(page, 'button'); await page.clock.runFor(5600); await end(2); await expect(page.locator('button')).toHaveText('Copied'); await page.clock.runFor(1700); await press(page, 'button'); await page.clock.runFor(1500); await press(page, 'button'); expect(await tries()).toBe(4);
  });

  test('copy: when the browser refuses, the text is selected and the button says so for eight seconds', async ({ page }) => {
    await clipboard(page, true); await page.clock.install(); await open(page, bare('copy'), shadow); await press(page, 'button');
    await expect(page.locator('button')).toHaveText('Selected: copy it by hand'); await expect(page.locator('button')).toHaveAttribute('data-state', 'refused');
    // a browser does not give the selection of a shadow root to the document
    if (!shadow) expect(await page.evaluate(() => String(getSelection()))).toBe('Write the first page of a course on rivers.');
    await page.clock.runFor(8100); await expect(page.locator('button')).toHaveText('Copy prompt'); await expect(page.locator('button')).not.toHaveAttribute('data-state');
  });

  for (const light of [false, true]) test(`theme: it begins at what the system asks for, ${light ? 'light' : 'dark'}, and turns; one element alone; another attribute; the app can refuse`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: light ? 'light' : 'dark' }); await open(page, bare('theme') + '<p id="tile">x</p>', shadow);
    const root = page.locator('html'), [first, second] = light ? ['dark', 'light'] : ['light', 'dark'], set = (name: string, value: string) => page.evaluate(([n, v]) => { (window as any).one('button').dataset[n] = v; }, [name, value]);
    await expect(root).not.toHaveAttribute('data-theme'); await press(page, 'button'); await expect(root).toHaveAttribute('data-theme', first); await press(page, 'button', 'Space'); await expect(root).toHaveAttribute('data-theme', second);
    expect(await told(page)).toEqual([{ value: first }, { value: second }]); await expect(page.getByRole('button', { name: 'Switch theme' })).toBeVisible();
    await set('for', 'tile'); await set('attribute', 'data-mode'); await press(page, 'button'); await expect(page.locator('#tile')).toHaveAttribute('data-mode', first); await expect(root).toHaveAttribute('data-theme', second);
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await press(page, 'button'); await expect(page.locator('#tile')).toHaveAttribute('data-mode', first);
  });

  test('theme: for a look of the library a page that says no mode gets the one of the system at once, and the first tap turns it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' }); await open(page, bare('theme').replace('data-part="theme"', 'data-part="theme" data-attribute="data-mode"'), shadow);
    const root = page.locator('html'); await expect(root).toHaveAttribute('data-mode', 'dark'); await press(page, 'button'); await expect(root).toHaveAttribute('data-mode', 'light'); await expect(root).not.toHaveAttribute('data-theme');
  });

  test('questions: a key opens an answer, the question stays, and an app that counts hears it', async ({ page }) => {
    await open(page, bare('questions'), shadow);
    const top = () => page.locator('li').nth(0).evaluate(e => e.getBoundingClientRect().top), was = await top(), answer = page.getByText('The third.');
    await expect(answer).toBeHidden(); await press(page, 'summary'); await expect(answer).toBeVisible(); expect(await top()).toBe(was); expect(await told(page)).toEqual([{ open: true }]);
    await press(page, 'summary', 'Space'); await expect(answer).toBeHidden(); expect(await page.locator('li').count()).toBe(2);
  });

  test('disclosure with a button at any place: the button says open, the closed text takes no key, the app can refuse; a fold in it is its own', async ({ page }) => {
    await open(page, `<div data-part="disclosure" id="more"><div data-el="body">The rest of the text. <a href="#x">A link</a><div data-part="disclosure" id="inner"><button type="button" data-el="head" aria-expanded="true">Inner</button><p data-el="body">Deep</p></div></div><button type="button" data-el="head">Read more</button></div>`, shadow);
    const button = page.locator('#more > button'), body = page.locator('#more > div'), inner = page.locator('#inner'), inert = (s = '#more > div') => page.locator(s).evaluate(e => (e as HTMLElement).inert);
    await expect(button).toHaveAttribute('aria-expanded', 'false'); expect(await inert()).toBe(true); expect(await inert('#inner p')).toBe(false); await expect(inner).toHaveAttribute('data-open'); expect(await body.getAttribute('id')).toBe(await button.getAttribute('aria-controls'));
    await press(page, '#more > button'); await expect(button).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#more')).toHaveAttribute('data-open'); expect(await inert()).toBe(false); expect(await told(page)).toEqual([{ open: true }]); expect(await at(page)).toBe('Read more');
    await press(page, '#inner button', 'Space'); await expect(inner).not.toHaveAttribute('data-open'); expect(await inert('#inner p')).toBe(true); await expect(button).toHaveAttribute('aria-expanded', 'true'); await told(page);
    await page.evaluate(() => { (window as any).answer.no = () => true; }); await press(page, '#more > button'); await expect(button).toHaveAttribute('aria-expanded', 'true'); expect(await told(page)).toEqual([{ open: false }]);
    await page.evaluate(() => { const w = window as any, part = w.one('#more'); w.answer.no = null; part.lastElementChild.setAttribute('aria-expanded', 'false'); w.lib.sync(part); }); expect(await inert(), 'the app wrote it').toBe(true);
    await page.evaluate(() => { const w = window as any; w.one('#more').dataset.controlled = ''; w.told.length = 0; }); await press(page, '#more > button'); expect(await told(page)).toEqual([{ open: true }]); await expect(button).toHaveAttribute('aria-expanded', 'false'); expect(await inert()).toBe(true);
  });

  test('a part that the app draws (data-controlled): the library sends what a person asks for and writes nothing', async ({ page }) => {
    await clipboard(page); await open(page, ['drawer', 'copy', 'theme'].map(bare).join('').replace(/data-part="(drawer|copy|theme)"/g, 'data-part="$1" data-controlled'), shadow);
    const all = () => page.evaluate(() => (window as any).root.querySelector('aside').outerHTML + (window as any).root.querySelector('[data-part="copy"]').outerHTML), was = await all();
    await press(page, '[data-drawer]'); await press(page, '[data-part="copy"] button'); await press(page, '[data-part="theme"]');
    expect((await told(page)).map(d => Object.keys(d)[0])).toEqual(['open', 'text', 'value']); expect(await all()).toBe(was); await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  });
});

for (const order of [['drawer', 'tiles'], ['tiles', 'drawer']]) test(`drawer: over an open tile (${order.join(', then ')}) one Escape closes the drawer alone, and the page stays where it is`, async ({ page }) => {
  await serve(page, `<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title><style>${read('lib.css')}${read('drawer.css')}</style>${bare('drawer')}${bare('tiles')}<p style="height: 4000px">x</p><script type="module">${order.map(f => `import './${f}.js';`).join(' ')} import { mount } from './core.js'; mount(document); window.root = document; window.ready = true;</script></html>`);
  await page.goto('http://learn.test/page.html'); await page.waitForFunction(() => (window as any).ready);
  const open = page.locator('[data-el="tile"][aria-expanded="true"]'); await expect(open).toHaveCount(1);
  await page.evaluate(() => { scrollTo(0, 1500); document.querySelector<HTMLElement>('[data-drawer]')!.click(); }); await expect(page.locator('aside')).toHaveAttribute('data-open');
  await page.keyboard.press('Escape'); await expect(page.locator('aside')).not.toHaveAttribute('data-open'); await expect(open, 'the tile is still open').toHaveCount(1);
  expect(await at(page)).toBe('Contents'); expect(await page.evaluate(() => scrollY)).toBe(1500);
  await page.keyboard.press('Escape'); await expect(open).toHaveCount(0);
});

test('with no script all of the text is there, each question too, and the drawer is not in the way', async ({ page }) => {
  await page.setContent(`<!doctype html><html lang="en"><title>x</title><style>${LAYOUT.map(read).join('\n')}</style>${['drawer', 'reader', 'contents', 'continue', 'wide', 'copy', 'questions'].map(bare).join('')}</html>`);
  expect(await seen(page, 'article h3')).toEqual(['The land', 'The river', 'The city']); await expect(page.locator('footer')).toBeVisible(); await expect(page.locator('aside')).not.toBeVisible(); expect(await seen(page, '[data-part="continue"] a')).toEqual(['Continue 7 The walls']);
  await page.getByText('Answer').first().click(); await expect(page.getByText('The third.')).toBeVisible();
});

test('drawer: in the document over an open tile in a shadow root, one Escape closes the drawer alone', async ({ page }) => {
  await serve(page, `<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title><style>${read('drawer.css')}</style>${bare('drawer')}<div id="host"><template shadowrootmode="open">${bare('tiles')}</template></div><script type="module">import './tiles.js'; import './drawer.js'; import { mount } from './core.js'; mount(document); mount(document.getElementById('host').shadowRoot); window.ready = true;</script></html>`);
  await page.goto('http://learn.test/page.html'); await page.waitForFunction(() => (window as any).ready); const tile = page.locator('[data-el="tile"][aria-expanded="true"]');
  await page.evaluate(() => { document.querySelector<HTMLElement>('[data-drawer]')!.click(); }); await tile.focus();
  await page.keyboard.press('Escape'); await expect(page.locator('aside')).not.toHaveAttribute('data-open'); await expect(tile, 'the tile is still open').toHaveCount(1);
  await tile.focus(); await page.keyboard.press('Escape'); await expect(tile).toHaveCount(0);
});

test('drawer: the page behind it does not scroll while it is open, and stop() takes the listeners away', async ({ page }) => {
  await serve(page, `<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title>${bare('drawer')}<p style="height: 3000px">x</p><link rel="stylesheet" href="./drawer.css"><script type="module">import './drawer.js'; import { mount } from './core.js'; window.stop = mount(document);</script></html>`);
  await page.goto('http://learn.test/page.html'); const flow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
  expect(await flow()).toBe('visible'); await press(page, '[data-drawer]'); await expect(page.locator('aside')).toHaveAttribute('data-open'); expect(await flow()).toBe('hidden'); await page.keyboard.press('Escape'); expect(await flow()).toBe('visible');
  await page.evaluate(() => (window as any).stop()); await press(page, '[data-drawer]'); await expect(page.locator('aside')).not.toHaveAttribute('data-open');
});

test('the examples of the guides: a reload keeps the step, the light and the last page; the page itself moves the mark of the contents', async ({ page }) => {
  const example = async (name: string) => { await page.unrouteAll(); await serve(page, `<!doctype html><html lang="en"><meta charset="utf-8"><title>x</title>${bare(name)}</html>`); await page.goto('about:blank'); await page.goto('http://learn.test/page.html'); };
  await page.emulateMedia({ colorScheme: 'light' });
  await example('reader.three-steps'); await press(page, 'section[data-on] a'); await page.reload(); await expect(page.locator('article')).toHaveAttribute('data-at', '2'); expect(await seen(page, 'h3')).toEqual(['The river']);
  await example('theme.kept'); await press(page, 'button'); await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await example('continue.course'); expect(await seen(page, '#go a')).toEqual(['Begin: 1 The land']); await page.locator('#u2 a').click(); await page.reload(); await expect.poll(() => seen(page, '#go a')).toEqual(['Continue: 2 The river']);
  // who leaves before the browser tells of the new address keeps the place too, and so does who comes in by a link to a unit
  await example('continue.course'); await page.evaluate(() => { localStorage.clear(); addEventListener('hashchange', e => e.stopImmediatePropagation(), true); }); await page.locator('#u2 a').click(); await page.goto('about:blank'); await page.goto('http://learn.test/page.html'); await expect.poll(() => seen(page, '#go a')).toEqual(['Continue: 2 The river']);
  await page.evaluate(() => localStorage.clear()); await page.goto('about:blank'); await page.goto('http://learn.test/page.html#u1'); await expect.poll(() => seen(page, '#go a')).toEqual(['Continue: 1 The land']);
  await example('contents.on-this-page'); const now = () => page.locator('nav a').evaluateAll(l => l.map(a => a.hasAttribute('aria-current')));
  await expect.poll(now).toEqual([true, false, false]); await page.evaluate(() => document.getElementById('draw')!.scrollIntoView()); await expect.poll(now).toEqual([false, false, true]);
});

const PAGE = new URL('../../docs/plans/lib-learn/reading.html', import.meta.url).href;
test('the page: no request, nothing wider than a phone, and each look has all of it; each target is 44 px or more, no word is cut', async ({ page }) => {
  test.setTimeout(90_000);
  const asked: string[] = []; page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); });
  await page.setViewportSize({ width: 360, height: 740 }); await page.goto(PAGE);
  expect(await page.locator('#look option').evaluateAll(l => l.map(o => (o as HTMLOptionElement).value).filter(Boolean))).toEqual(LOOKS);
  for (const look of LOOKS) {
    await page.locator('#look').selectOption(look); await expect(page.locator('.host')).toHaveCount(10); await page.evaluate(() => document.fonts.ready.then(() => 0));
    const bad = await page.locator('.host').evaluateAll(all => all.flatMap(h => [...h.shadowRoot!.querySelectorAll('button, a, summary')].filter(e => e.checkVisibility({ visibilityProperty: true })).map(e => ({ e: e as HTMLElement, r: e.getBoundingClientRect() }))
      .filter(({ e, r }) => r.height < 43.5 || r.width < 43.5 || r.height > 90 || e.scrollWidth > e.clientWidth + 1).map(({ e, r }) => `${(h as HTMLElement).dataset.of} ${e.className} "${e.textContent}": ${Math.round(r.width)} by ${Math.round(r.height)}, words ${e.scrollWidth}`)));
    expect(bad, look).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth), look).toBe(360);
  }
  expect(asked).toEqual([]);
});

test('the page is an app: next and the list in the reader, the last page, the light of one tile, a copy that says so', async ({ page }) => {
  await clipboard(page); await page.goto(`${PAGE}#look=ram&mode=light`);
  const of = (tile: string) => page.locator(`.host[data-of="${tile}"]`);
  await of('reader').getByRole('link', { name: 'Next: the river' }).click(); await expect(of('reader').getByRole('heading', { name: 'The river' })).toBeVisible();
  await of('reader-list').getByRole('link', { name: 'The city', exact: true }).click(); await expect(of('reader-list').getByRole('heading', { name: 'The city' })).toBeVisible();
  await of('continue').getByRole('link', { name: 'Continue 7 The walls' }).click(); await of('continue').getByRole('link', { name: 'Begin 1 The land' }).click(); await expect(of('continue').getByRole('link', { name: 'Continue 1 The land' })).toBeVisible();
  await of('theme').getByRole('button').click(); await expect(of('theme')).toHaveAttribute('data-mode', 'dark'); await of('theme').getByRole('button').click(); await expect(of('theme')).toHaveAttribute('data-mode', 'light'); await expect(of('copy')).toHaveAttribute('data-mode', 'light');
  // the button keeps its size when its words change
  const put = of('copy').getByRole('button'), wide = () => put.evaluate(e => Math.round(e.getBoundingClientRect().width)), was = await wide(); await put.click(); await expect(put).toHaveText('Copied'); expect(await wide()).toBe(was);
  await of('drawer').getByRole('button', { name: 'Close' }).click(); await expect(of('drawer').locator('aside')).not.toBeVisible(); await expect(of('drawer-side').getByRole('complementary', { name: 'Contents' })).toBeVisible();
});

for (const mode of ['light', 'dark']) test(`the page, ${mode}: axe finds no fault in any look`, async ({ page }) => {
  test.setTimeout(150_000); await page.setViewportSize({ width: 1500, height: 1000 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const look of LOOKS) {
    await page.goto('about:blank'); await page.goto(`${PAGE}#look=${look}&mode=${mode}`); await expect(page.locator('.host')).toHaveCount(10);
    // ten pages stand on this one, each with its own headings and landmarks: the rules for a whole page say nothing here
    const { violations } = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => `${v.id}: ${n.target.join(' ')}`)), look).toEqual([]);
  }
});
