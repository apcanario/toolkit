// The place for art and the names for a voice (AR-30): the example of "Make a theme" is taken out of the page of the documentation, goes into an app through take.py, and no markup changes.
// take.py reads a commit: a change in ui/lib/ is here after `git commit`.
import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const UI = new URL('../', import.meta.url).pathname, KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const PARTS = ['sheet', 'button', 'nothing-here', 'tabs', 'dialog', 'toolbar', 'switch', 'fit', 'row', 'number-field', 'button-group', 'large-number', 'list-to-select', 'danger'];
const told = readFileSync(join(UI, 'docs/pages/make-a-look.md'), 'utf8').split('### One example')[1].split('### The place for art')[0], [, theme] = told.match(/```css\n([\s\S]*?)```/)!, [, draw] = told.match(/```js\n([\s\S]*?)```/)!;
let home = '';
/** An app with a look: the folder that take.py wrote. */
const app = (name: string, look: string) => { const to = join(home, name); execFileSync('python3', [join(UI, 'take.py'), ...PARTS, '--look', look, '--into', to]); return to; };
test.beforeAll(() => {
  home = mkdtempSync(join(tmpdir(), 'art-')); const look = join(home, 'wild'); cpSync(join(UI, 'concepts/starter'), look, { recursive: true });
  for (const f of readdirSync(join(UI, 'lib/draw'))) for (const d of ['markup', 'instruments']) rmSync(join(look, d, f.replace('.css', '.html')), { force: true });
  writeFileSync(join(look, 'theme.css'), theme); writeFileSync(join(look, 'draw.js'), draw);
  mkdirSync(join(look, 'design'), { recursive: true }); execFileSync('node', [join(UI, '../tokens/build.mjs'), join(look, 'design/tokens.json'), join(look, 'design/tokens.css')]);
  app('loud', look); app('still', 'minimal');
});
test.afterAll(() => rmSync(home, { recursive: true, force: true }));

const bare = (part: string) => readFileSync(join(UI, `lib/parts/${part}.html`), 'utf8');
/** The same page for each look. own: what a test puts in the place of draw.js. */
async function open(page: Page, name: string, html: string, { css = '', own = '' } = {}) {
  const asked: string[] = [];
  await page.route('http://art.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1), file = join(home, name, path.replace(/^lib\//, '')); asked.push(path);
    if (!path) return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>art</title><link rel="stylesheet" href="lib/look/look.css"><style>${css}</style><main id="main" style="width:400px">${html}</main><script type="module">${PARTS.filter(p => existsSync(join(home, name, `${p}.js`))).map(p => `import './lib/${p}.js';`).join('')} import { mount, sync } from './lib/core.js'; window.sync = sync; window.stop = mount(document); window.ready = true;</script>` });
    if (path === 'lib/look/draw.js' && own) return r.fulfill({ contentType: 'text/javascript', body: own });
    return existsSync(file) ? r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : r.fulfill({ status: 404 });
  });
  await page.goto('http://art.test/'); await page.waitForFunction(() => (window as any).ready); await page.evaluate(() => new Promise(done => setTimeout(done, 60)));
  return asked;
}

test('a look that asks for no art gets no element and no file more', async ({ page }) => {
  const asked = await open(page, 'still', PARTS.map(bare).join(''));
  expect(await page.locator('[data-art]').count()).toBe(0); expect(asked.filter(f => /art|draw\.js/.test(f))).toEqual([]);
});

test('the example of the documentation: large letters, rings behind the sheet, a main key over the full width, and the markup of the library', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 844 }); await open(page, 'loud', bare('sheet') + bare('button'));
  await page.locator('[data-el="opener"]').click();
  const seen = await page.evaluate(() => {
    const sheet = document.querySelector<HTMLElement>('dialog')!, art = sheet.lastElementChild as HTMLElement, title = sheet.querySelector('h2')!, close = sheet.querySelector<HTMLElement>('[data-el="close"]')!, main = document.querySelector<HTMLElement>('main > [data-kind="main"]')!, s = getComputedStyle(main);
    return { art: [art.localName, art.hasAttribute('data-art'), art.inert, art.getAttribute('aria-hidden'), art.textContent], rings: art.querySelectorAll('circle').length, turns: art.getAnimations({ subtree: true }).length, size: getComputedStyle(title).fontSize, under: close.getBoundingClientRect().top >= title.getBoundingClientRect().bottom, wide: main.getBoundingClientRect().width, high: main.getBoundingClientRect().height, sign: getComputedStyle(main, '::before').content, spread: s.justifyContent, places: document.querySelectorAll('[data-art]').length, out: document.documentElement.scrollWidth > innerWidth };
  });
  expect(seen).toEqual({ art: ['i', true, true, 'true', ''], rings: 6, turns: 1, size: '120px', under: true, wide: 400, high: 88, sign: '""', spread: 'space-between', places: 1, out: false });
  // a press that lies on the art goes to the sheet, and Tab does not go into it
  expect(await page.evaluate(() => { const r = document.querySelector('[data-art]')!.getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, Math.min(r.y + 40, innerHeight - 5))?.closest('[data-art]'); })).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' }); expect(await page.evaluate(() => document.querySelector('[data-art]')!.getAnimations({ subtree: true }).length)).toBe(0);
  await page.emulateMedia({ forcedColors: 'active' }); expect(await page.locator('[data-art]').evaluate(e => getComputedStyle(e).display)).toBe('none');
});

const OWN = `window.log = []; export default { button(place, part, { signal }) { log.push('draw'); place.append(document.createElement('b')); signal.addEventListener('abort', () => log.push('stop')); return () => { log.push('again ' + part.getAttribute('aria-pressed')); place.firstChild.dataset.n = log.length; }; }, tabs() { throw new Error('a drawing that breaks'); } };`;
test('draw.js hears of the state, comes back after new words, ends with the part, and breaks alone', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await open(page, 'loud', '<button type="button" data-part="button" data-sign="play" aria-pressed="false" aria-label="Play"></button>' + bare('tabs'), { css: ':root { --a-art: button, tabs; }', own: OWN });
  const log = () => page.evaluate(async () => { await new Promise(done => setTimeout(done, 60)); return (window as any).log.splice(0); }), button = page.locator('main > button');
  expect(await log()).toEqual(['draw']); expect(errors).toEqual(['a drawing that breaks']);
  // a sign alone is a square with art in it too
  expect(await button.evaluate(e => [getComputedStyle(e).paddingLeft, e.lastElementChild!.getAttribute('data-art')])).toEqual(['0px', 'alone']);
  await button.click(); expect(await log()).toEqual(['again true']);
  await page.locator('[data-el="tab"]').nth(1).click(); expect(await page.locator('[data-el="tab"]').nth(1).getAttribute('aria-selected')).toBe('true');
  await button.evaluate(e => { e.textContent = 'Play it'; }); expect(await log()).toEqual(['stop', 'draw']);
  expect(await button.evaluate(e => [e.querySelectorAll('[data-art]').length, e.lastElementChild!.getAttribute('data-art'), (e as HTMLElement).innerText])).toEqual([1, '', 'Play it']);
  // a copy of a part with its art in it gets one of its own
  await button.evaluate(e => e.after(e.cloneNode(true))); expect(await log()).toEqual(['draw']); expect(await page.locator('main > button').nth(1).locator('[data-art]').count()).toBe(1);
  await button.first().evaluate(e => e.remove()); expect(await log()).toEqual(['stop']);
  // another look, at once: the page says sync
  await page.evaluate(() => { document.documentElement.style.setProperty('--a-art', 'none'); (window as any).sync(document); }); expect(await log()).toEqual(['stop']); expect(await page.locator('[data-art]').count()).toBe(0);
});

test('art in a component moves nothing in it: not what counts its children, and not words that are fitted', async ({ page }) => {
  const html = bare('fit') + '<ul style="padding:0"><li data-part="row"><a href="#a">Friday</a></li></ul><button type="button" data-part="button" data-kind="main" data-fit="12" style="width:300px;font-size:27px">Coaching</button><button type="button" data-part="button" data-sign="cross" aria-label="Close"></button>' + ['row', 'number-field', 'button-group', 'large-number', 'list-to-select', 'danger', 'code-block'].map(bare).join('');
  await open(page, 'still', html);
  const boxes = () => page.evaluate(() => [...document.querySelectorAll('main *')].filter(e => !e.closest('[data-art]')).map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [e.localName, e.getAttribute('data-part') ?? e.getAttribute('data-el'), r.x, r.y, r.width, r.height, s.padding, s.borderRadius, s.fontSize, s.display].join(' '); }));
  const was = await boxes();
  await page.evaluate(async () => { document.documentElement.style.setProperty('--a-art', '*'); (window as any).sync(document); await new Promise(done => setTimeout(done, 60)); });
  expect(await page.locator('[data-art]').count()).toBe(await page.locator('[data-part]').count()); expect(await boxes()).toEqual(was);
  // words that the app puts after the art, and fits in the same breath
  expect(await page.evaluate(async () => { const b = document.querySelector<HTMLElement>('[data-kind="main"][data-fit="12"]')!, { fitAll } = await import('/lib/fit.js' as string); b.style.width = '120px'; b.append(' to the garden and the balcony'); fitAll(); return [b.style.fontSize, b.lastElementChild!.hasAttribute('data-art')]; })).toEqual(['12px', true]);
});

test('a list of components that is written wrong says so, and the page works', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await open(page, 'still', bare('tabs'), { css: ':root { --a-art: sheet, tabs, ; }' });
  expect(errors.join()).toContain('not a valid selector'); expect(await page.locator('[data-art]').count()).toBe(0);
  await page.locator('[data-el="tab"]').nth(1).click(); expect(await page.locator('[data-el="tab"]').nth(1).getAttribute('aria-selected')).toBe('true');
});

test('the width that an app gives to a main button stays, also from a layer of its own', async ({ page }) => {
  const button = (name: string) => `<button type="button" data-part="button" data-kind="main" class="${name}">Go</button>`;
  await open(page, 'loud', button('mine') + button('utility')); // the sheet of the app comes after the look here, and a layer that was named first is the weaker one
  const width = (name: string) => page.locator(`.${name}`).evaluate(e => e.getBoundingClientRect().width);
  expect(await width('mine')).toBe(400); await page.addStyleTag({ content: '.mine { width: 200px }' }); expect(await width('mine')).toBe(200);
  await page.unrouteAll(); await page.route('http://art.test/lib/look/look.css', r => r.fulfill({ contentType: 'text/css', body: `@layer utilities { .utility { width: 300px } }\n${readFileSync(join(home, 'still', 'look/look.css'), 'utf8').replace(/^@import.*$/gm, '')}` }));
  await page.route('http://art.test/', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><title>art</title><link rel="stylesheet" href="lib/look/look.css"><main style="width:400px">${button('utility')}</main>` }));
  await page.goto('http://art.test/'); expect(await width('utility')).toBe(300);
});

test('the three arrangements of a sheet, the head and the keys of a dialog', async ({ page }) => {
  const at = () => page.evaluate(() => Object.fromEntries([...document.querySelector('dialog[open]')!.querySelectorAll<HTMLElement>('[data-el]:not([data-el="text"], [data-el="label"])')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.el === 'close' && e.closest('[data-el="foot"]') ? 'keep' : e.dataset.el!, { l: r.left, t: r.top, r: r.right, b: r.bottom }]; })));
  const plan = async (part: string, css: string, width: number) => { await page.setViewportSize({ width, height: 844 }); await page.unrouteAll(); await open(page, 'still', bare(part), { css: `:root { ${css} --a-sheet-wide: 900px; } * { transition: none !important; }` }); await page.locator('[data-el="opener"]').first().click(); return at(); };
  let b = await plan('sheet', '', 1024); expect(b.close.l).toBeGreaterThanOrEqual(b.heading.r); expect(b.body.t).toBeGreaterThanOrEqual(b.heading.b);
  for (const [name, width] of [['stack', 1024], ['stack', 390], ['side', 390]] as const) { b = await plan('sheet', `--a-sheet-plan: var(--a-plan-${name});`, width); expect(b.close.t, name).toBeGreaterThanOrEqual(b.heading.b); expect(b.body.t, name).toBeGreaterThanOrEqual(b.close.b); }
  b = await plan('sheet', '--a-sheet-plan: var(--a-plan-side);', 1024); expect(b.close.t).toBeGreaterThanOrEqual(b.heading.b); expect(b.body.l).toBeGreaterThanOrEqual(b.heading.r); expect(b.body.t).toBeLessThanOrEqual(b.heading.t);
  b = await plan('dialog', '--a-head-way: column; --a-keys-full: 1;', 390); expect(b.close.t).toBeGreaterThanOrEqual(b.heading.b); expect(b.act.t).toBeGreaterThanOrEqual(b.keep.b); expect(b.act.r - b.act.l).toBeGreaterThan(340);
  b = await plan('dialog', '', 390); expect(b.act.t).toBe(b.keep.t); expect(b.close.l).toBeGreaterThanOrEqual(b.heading.r - 1);
});

test('the example breaks nothing that theme_check.py knows', () => {
  expect(execFileSync('python3', [join(UI, 'theme_check.py'), join(home, 'wild')], { encoding: 'utf8' })).toContain('0 that can break');
});

test('art.js that comes late, or not at the first time: the page works, a part that left and a root that stopped get nothing, and sync asks again', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  const go: (() => void)[] = [], arts = () => page.locator('main [data-art]').count(); let asked = 0;
  await open(page, 'loud', bare('tabs'), { css: ':root { --a-art: none }' }); expect(await arts()).toBe(0);
  await page.route('**/lib/art.js', async r => { if (++asked === 1) return r.abort(); await new Promise<void>(done => go.push(done)); await r.fallback(); });
  await page.evaluate(async () => { document.documentElement.style.setProperty('--a-art', 'button, tabs'); document.querySelector('main')!.insertAdjacentHTML('beforeend', '<button type="button" data-part="button">Go</button><button type="button" data-part="button">Stay</button>'); (window as any).sync(document); });
  await expect.poll(() => asked).toBe(1); await page.waitForTimeout(60); expect(await arts()).toBe(0);
  await page.locator('[data-el="tab"]').nth(1).click(); expect(await page.locator('[data-el="tab"]').nth(1).getAttribute('aria-selected')).toBe('true');
  await page.evaluate(() => (window as any).sync(document)); await expect.poll(() => go.length).toBe(1);
  // before it is there: one part goes, and a shadow root begins and stops
  await page.evaluate(async () => {
    [...document.querySelectorAll('main > button')].find(b => b.textContent === 'Go')!.remove();
    const { mount } = await import('/lib/core.js' as string), root = document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
    root.innerHTML = '<div data-place="button" style="--a-art: button"><button type="button" data-part="button">In</button></div>'; mount(root)(); (window as any).root = root;
  });
  go[0](); await expect.poll(arts).toBe(2); expect(await page.evaluate(() => (window as any).root.querySelectorAll('[data-art]').length)).toBe(0); expect(errors).toEqual([]);
});
