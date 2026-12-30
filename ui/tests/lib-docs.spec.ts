// The documentation site (ui/docs/) in a browser: what check.py cannot read. All workers of a run read one site (docs-site.ts).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from './looks';
import { pageRuns } from '../touched.mjs';
import { drawn, drawnAfter } from './drawn';
import { docsSite } from './docs-site';
import { collectsOnOneThread, saysWhatStandsStill } from './stands-still';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
const TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.md': 'text/markdown', '.txt': 'text/plain' };
const LIB = fileURLToPath(new URL('../lib/', import.meta.url));
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const PARTS = ['instruments', 'parts'].flatMap(folder => readdirSync(join(LIB, folder)).filter(f => /^[\w-]+\.json$/.test(f)).map(f => ({ part: f.slice(0, -5), folder })));
const guideOf = ({ part, folder }: { part: string; folder: string }) => { try { return json(join(LIB, folder, `${part}.guide.json`)); } catch { return null; } };
const PAGES = ['index', 'components', 'which', 'install', 'first-component', 'frameworks', 'themes', 'make-a-look', 'foundations', 'build-with-ai', 'changes'];

let server: Server, OUT = '', SITE = '', noise: string[] = [], hosts: string[] = [];
test.beforeAll(async () => {
  OUT = await docsSite();
  server = createServer((q, r) => { const path = decodeURIComponent(q.url!.split('?')[0]).replace(/^\/some\/folder\//, '').replace(/^$/, 'index.html'); try { r.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(join(OUT, path))); } catch { r.writeHead(404).end(); } });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  SITE = `http://127.0.0.1:${(server.address() as { port: number }).port}/some/folder/`; // it stands at any address: what asks for the root gets nothing
});
test.afterAll(() => { server.close(); });
test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
collectsOnOneThread(); // docs/plans/tk-62/README.md
saysWhatStandsStill();
test.beforeEach(({ page }) => {
  noise = []; hosts = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(`${new URL(page.url()).pathname.split('/').at(-1)}: ${e}`)); // with the page, for a test goes over all of them
  page.on('request', r => { if (!r.url().startsWith(SITE) && !/^(data|blob|about):/.test(r.url())) hosts.push(r.url()); });
});
test.afterEach(() => { expect({ noise, hosts }).toEqual({ noise: [], hosts: [] }); });

/** What stands on the page of a part: for each thing that is live, does it have its part, dressed by the look? A strip is a low part, and its tile is low. */
const live = (page: Page) => page.evaluate(() => [...document.querySelectorAll('#grid:not([hidden]), #played')].flatMap(host => {
  const roots = host.id === 'grid' ? [host.shadowRoot!] : [...host.shadowRoot!.children].map(item => item.firstElementChild!.shadowRoot!);
  // the look gave its elements a class, and the page has rules for it. What the base draws has a place and no class, and the page has the rules for that part
  const styled = (root: ShadowRoot, cell: Element) => { const css = [...root.adoptedStyleSheets, ...root.styleSheets].flatMap(sheet => [...sheet.cssRules].map(rule => rule.cssText)).join(' '), names = [...cell.querySelectorAll('[data-el][class]')].flatMap(el => [...el.classList]); if (cell.querySelector(':scope > [data-place]')) return css.includes(`[data-part="${cell.querySelector('[data-part]')!.getAttribute('data-part')}"]`) && css.includes('--a-field:'); return names.length > 0 && names.filter(name => css.includes(`.${name}`)).length * 2 > names.length; };
  return roots.map(root => { const cell = root.querySelector('[data-cell]')!, part = cell.querySelector('[data-part]'); return { cell: (cell as HTMLElement).dataset.cell, part: !!part, dressed: styled(root, cell), box: cell.getBoundingClientRect().height > (part?.getAttribute('data-part') === 'strip' ? 60 : 100) }; });
}));
const mounted = (page: Page) => page.evaluate(() => (globalThis as any)[Symbol.for('toolkit.lib.roots')].size);
const chip = (page: Page, look: string) => page.locator(`#themes [value="${look}"]`);
const axe = async (page: Page) => {
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
  return page.evaluate(async () => (await (window as any).axe.run({ exclude: [['#grid'], ['#played'], ['iframe']] }, { iframes: false, runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.flat().join(' ')).join(' | ')}`));
};

/** Ten frames in which nothing of an example moves: the page round it, its frame, what is in it. By no clock. */
const stands = (frame: Locator) => frame.evaluate(async (f: HTMLIFrameElement) => { for (let same = 0, was = ''; same < 10;) { await new Promise(requestAnimationFrame); const now = [scrollY, f.height, f.contentDocument!.body.getBoundingClientRect().height].join(); same = now === was ? same + 1 : 0; was = now; } });
/** All examples are loaded and have their height. They stand over the live part, and the later ones load only when somebody comes near: until then such a frame is an empty page that says "complete" too. One that comes later makes the page lower, and the browser scrolls with it */
const examplesHere = async (page: Page) => {
  for (const frame of await page.locator('.example iframe').all()) {
    await frame.scrollIntoViewIfNeeded();
    await expect.poll(() => frame.evaluate((f: HTMLIFrameElement) => f.contentDocument?.URL !== 'about:blank' && f.contentDocument?.readyState === 'complete'), 'the example is loaded').toBe(true);
    await stands(frame);
  }
};
/** The looks stand last on a page. The end of the live part at the foot of the screen: there is room to scroll on. */
const toLive = (page: Page) => page.locator('#live').evaluate(e => e.scrollIntoView({ block: 'end', behavior: 'instant' }));
// ---- a finger on the live part: the page of a radar and of a bloom goes on under it ----
test.describe('a phone', () => {
  test.use({ hasTouch: true });
  test('thread: the day of an open year has its sign, its date and its name in one line, each beside the other', async ({ page }) => {
    await page.goto(`${SITE}parts/thread.html`); await toLive(page);
    const year = page.locator('#played [data-year="2025"]'); await year.locator('[data-open]').click(); await expect(year.locator('[data-item]').nth(4)).toBeAttached(); await drawnAfter(page, 1500);
    const rows = await year.locator('[data-item]').evaluateAll(all => all.map(row => { const r = row.getBoundingClientRect(), mid = (e: Element) => { const b = e.getBoundingClientRect(); return b.y + b.height / 2 - r.y - r.height / 2; }, [sign, day, name] = [...row.children], d = day.getBoundingClientRect(), n = name.getBoundingClientRect(); return { off: Math.max(...[sign, name].map(e => Math.abs(mid(e)))), apart: n.x - d.right, high: r.height }; }));
    expect(rows.length).toBeGreaterThan(4);
    for (const row of rows) { expect(row.off).toBeLessThanOrEqual(3); expect(row.apart).toBeGreaterThanOrEqual(4); expect(row.high).toBeGreaterThanOrEqual(44); }
  });
  test('filter rail: in the open list the sign, the word and the number of a row stand in one line, each beside the other', async ({ page }) => {
    await page.goto(`${SITE}parts/filter-rail.html`); await toLive(page);
    const part = page.locator('#played [data-part="filter-rail"]'); await part.locator('[data-el="rail"]').click(); await expect(part.locator('[data-el="list"]')).toBeVisible();
    const rows = await part.locator('[data-items="many"] > [data-item]').evaluateAll(all => all.map(row => { const [sign, word, number] = [...row.children].map(e => e.getBoundingClientRect()), mid = (b: DOMRect) => b.y + b.height / 2; return { off: Math.max(Math.abs(mid(sign) - mid(word)), Math.abs(mid(number) - mid(word))), apart: Math.min(word.left - sign.right, number.left - word.right) }; }));
    expect(rows.length).toBeGreaterThan(5);
    for (const row of rows) { expect(row.off).toBeLessThanOrEqual(3); expect(row.apart).toBeGreaterThanOrEqual(4); }
  });
  for (const part of ['radar', 'bloom']) test(`${part}: a swipe that begins on the live part scrolls the page, and a tap still acts`, async ({ page }) => {
    await page.goto(`${SITE}parts/${part}.html`); await examplesHere(page); await toLive(page);
    const at = () => page.evaluate(part => { const item = [...document.querySelector('#played')!.shadowRoot!.children][0], own = item.firstElementChild!.shadowRoot!.querySelector(`[data-part="${part}"]`)!, r = own.getBoundingClientRect(), s = own.querySelector('[data-el="surface"]')!; return { x: r.x + r.width / 2, y: r.y, wide: r.width, high: r.height, touch: getComputedStyle(s).touchAction, scroll: scrollY, state: [...own.querySelectorAll('button, input')].map((e: any) => e.ariaPressed ?? e.value).join() }; }, part);
    await expect.poll(async () => (await at()).wide).toBeGreaterThan(200);
    // the part has its size before its sheet has come
    await expect.poll(async () => (await at()).touch).toBe('manipulation');
    // at the foot of the screen the page has 109 px to go, and the finger asks for more: 100 px higher there is room for all of it
    await toLive(page); await page.evaluate(() => scrollBy({ top: -100, behavior: 'instant' })); await drawn(page);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY), 'there is room for the finger').toBeGreaterThan(160);
    const from = await at();
    if (page.context().browser()!.browserType().name() === 'chromium') {
      const cdp = await page.context().newCDPSession(page), y = from.y + from.high * 0.93, send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: y === undefined ? [] : [{ x: from.x, y }] });
      await send('touchStart', y); for (let i = 1; i <= 8; i++) { await send('touchMove', y - 20 * i); await page.waitForTimeout(16); } await page.waitForTimeout(120); await send('touchEnd');
      await expect.poll(async () => (await at()).scroll).toBeGreaterThan(from.scroll + 100);
      expect((await at()).state, 'the swipe did nothing else').toBe(from.state);
      await drawnAfter(page, 300);
    }
    // a tile has its size before its first picture (content-visibility), and until then no finger reaches what is in it: a person sees nothing there to tap
    const now = await at(), to = { x: now.x, y: now.y + now.high * 0.93 };
    await expect.poll(() => page.evaluate(({ x, y }) => { let e = document.elementFromPoint(x, y); for (let next; (next = e?.shadowRoot?.elementFromPoint(x, y)) && next !== e;) e = next; return !!e?.closest('[data-el="surface"]'); }, to), 'the surface lies under the finger').toBe(true);
    await page.touchscreen.tap(to.x, to.y);
    await expect.poll(async () => (await at()).state).not.toBe(from.state);
  });
});

// ---- what a hand does with each part that no board has, and what it sees then
const PLAYS: Record<string, (tile: Locator, page: Page) => Promise<unknown>> = {
  contents: async tile => { await tile.getByRole('link', { name: 'The river' }).click(); await expect(tile.getByRole('link', { name: 'The river' })).toHaveAttribute('aria-current', 'true'); await tile.getByRole('link', { name: 'The city' }).click(); await expect(tile.getByRole('link', { name: 'The city' })).toHaveAttribute('aria-current', 'true'); },
  reader: async tile => { await tile.getByRole('link', { name: 'Next: the river' }).click(); await expect(tile.getByRole('heading', { name: 'The river' })).toBeVisible(); await expect(tile.getByRole('heading', { name: 'The land' })).toBeHidden(); },
  drawer: async tile => { await tile.getByRole('button', { name: 'Contents' }).click(); const drawer = tile.locator('[data-part="drawer"]'); await expect(drawer).toHaveAttribute('data-open'); /* not toBeInViewport(): WebKit says that a fixed box in a tile with `contain` is not there. What lies at its place is what a person sees */ await expect.poll(() => tile.getByRole('link', { name: 'Hills' }).evaluate(e => { const r = e.getBoundingClientRect(); return (e.getRootNode() as ShadowRoot).elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e; }), 'its link is seen').toBe(true); await expect.poll(async () => { const [a, b] = [(await drawer.boundingBox())!, (await tile.boundingBox())!]; return a.x >= b.x - 1 && a.y >= b.y - 1 && a.y + a.height <= b.y + b.height + 1; }, 'it is in the tile').toBe(true); /* and it has come to rest: click() tries again at a button that still moves, and scrolls the page itself before that */ await drawer.evaluate(e => Promise.allSettled(e.getAnimations().map(motion => motion.finished))); await tile.getByRole('button', { name: 'Close' }).click(); await expect(drawer).not.toHaveAttribute('data-open'); await drawer.evaluate(e => Promise.allSettled(e.getAnimations().map(motion => motion.finished))); },
  continue: async tile => { await tile.getByRole('link', { name: /Continue/ }).click(); await expect(tile.getByRole('link', { name: /Begin/ })).toBeFocused(); await tile.getByRole('link', { name: /Begin/ }).click(); await expect(tile.getByRole('link', { name: /Continue/ })).toBeVisible(); },
  wide: async tile => { const way = tile.locator('[data-part="wide"]'); await way.evaluate(e => { e.scrollLeft = 1e4; }); expect(await way.evaluate(e => e.scrollLeft)).toBeGreaterThan(40); },
  copy: async tile => { await tile.getByRole('button').click(); await expect(tile.locator('[data-el="said"]')).not.toBeEmpty(); },
  theme: async (tile, page) => { const on = page.locator('#mode'), was = await on.getAttribute('aria-pressed'); await tile.getByRole('button').click(); await expect(on).not.toHaveAttribute('aria-pressed', was!); expect(await page.locator('html').getAttribute('data-theme')).toBeNull(); },
  questions: async tile => { await tile.locator('summary').first().click(); await expect(tile.getByText('The third.')).toBeVisible(); },
  tiles: async tile => { await tile.getByRole('button', { name: 'Tent' }).click(); await expect(tile.getByRole('heading', { name: 'Tent' })).toBeVisible(); await expect(tile.getByRole('heading', { name: 'Stove' })).toBeHidden(); },
  gallery: async tile => { const large = tile.locator('[data-el="picture"]').first(), was = await large.getAttribute('src'); await tile.locator('[data-part="choice"] button').nth(1).click(); await expect(large).not.toHaveAttribute('src', was!); await large.click(); },
};
// ---- each part ---------------------------------------------------------------------------------------------------------------------------
for (const one of PARTS) {
  if (!pageRuns(one.part)) continue; // a pull request that does not reach it. The tests of all pages, under this loop, open its page each time
  const guide = guideOf(one);
  test(`${one.part}: live in each look, by day and by night, and nothing of the page moves`, async ({ page }) => {
    test.slow();
    // two of three parts are on no board: their page says so in its text, and nobody opens a browser for that
    if (!/\bid="live"/.test(readFileSync(join(OUT, 'parts', `${one.part}.html`), 'utf8'))) { expect(Object.keys(PLAYS)).not.toContain(one.part); test.skip(true, 'no board has it yet'); }
    await page.goto(`${SITE}parts/${one.part}.html`);
    await expect(page.locator('#live')).toHaveCount(1);
    await page.locator('#live').scrollIntoViewIfNeeded();
    // one form of the part at a time on a phone: each comes by its name
    for (const form of await page.locator('.forms button').all()) {
      await form.click();
      const name = await form.getAttribute('value');
      await expect.poll(() => page.evaluate(n => { const cell = [...document.getElementById('played')!.shadowRoot!.children].map(i => i.firstElementChild!.shadowRoot!.querySelector<HTMLElement>('[data-cell]')!).find(c => c.dataset.cell === n)!, b = cell.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; }, name)).toBe(true);
      await expect(form).toHaveAttribute('aria-checked', 'true');
      // the button copies the example of this form, or it is away
      const of = await form.getAttribute('data-of');
      if (!of) await expect(page.locator('.copy.form:visible')).toHaveCount(0);
      else {
        await page.evaluate(() => { (window as any).copied = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as any).copied = t; } } }); });
        await page.locator('.copy.form').click();
        await expect.poll(() => page.evaluate(() => (window as any).copied)).toContain(readFileSync(['instruments', 'parts'].map(f => join(LIB, f, of)).find(f => existsSync(f))!, 'utf8').trim());
      }
    }
    const place = () => page.evaluate(() => { const r = (s: string) => { const b = document.querySelector(s)!.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height].map(Math.round); }; return [r('#bar'), r('#looks'), r('#live'), r('footer')]; });
    // the examples over it have their height: the page is as long as it stays
    for (const frame of await page.locator('.example iframe').all()) await frame.scrollIntoViewIfNeeded();
    await page.locator('#live').scrollIntoViewIfNeeded(); await drawnAfter(page, 300);
    let was: number[][] | undefined;
    // the words and the pictures are of the app: no look takes one away
    const app = () => page.evaluate(() => { const cell = document.querySelector('#grid:not([hidden])')?.shadowRoot!.querySelector('[data-cell]'); return cell ? [...cell.querySelectorAll('[data-own]')].map(el => el.localName === 'img' ? 'img' : el.textContent) : []; }), had = await app();
    for (const look of LOOKS) {
      await chip(page, look).click();
      await expect(chip(page, look)).toHaveAttribute('aria-checked', 'true');
      for (let i = 0; i < 2; i++) {
        await page.locator('#mode').click();
        await expect.poll(() => live(page).then(all => all.length > 0 && all.every(c => c.part && c.dressed && c.box)), { message: `${one.part} in ${look}` }).toBe(true);
        expect(await app(), `${look}: the words and the pictures`).toEqual(had);
        was ??= await place();
        expect(await place(), `${look}: the frame stays where it is`).toEqual(was);
      }
    }
    expect(await mounted(page), 'the library is on it').toBeGreaterThan(1);
  });

  // ---- the ten that no board has play in their tile
  if (one.part in PLAYS) test(`${one.part}: the live one plays in its tile, and the page stays`, async ({ page }) => {
    await page.goto(`${SITE}parts/${one.part}.html`); await examplesHere(page); await page.locator('#grid').scrollIntoViewIfNeeded(); await drawnAfter(page, 300);
    // the live part gets its height with its look
    let high = ''; await expect.poll(async () => { const was = high; high = await page.evaluate(() => `${scrollY} ${document.documentElement.scrollHeight} ${[...document.querySelectorAll('iframe')].every(f => f.contentDocument?.readyState === 'complete')}`); return high === was && high.endsWith('true'); }, { message: 'the page has its height', intervals: [250] }).toBe(true);
    const from = await page.evaluate(() => [scrollY, location.hash]);
    await PLAYS[one.part](page.locator('#grid'), page);
    // what the last press starts can move the page a moment later: ten frames in which it stands
    await page.evaluate(async () => { for (let same = 0, was = -1; same < 10;) { await new Promise(requestAnimationFrame); same = scrollY === was ? same + 1 : 0; was = scrollY; } });
    expect(await page.evaluate(() => [scrollY, location.hash])).toEqual(from);
  });

  if (guide) test(`${one.part}: each example runs beside its code, and the button copies it`, async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`${SITE}parts/${one.part}.html`);
    for (const e of guide.examples) {
      const box = page.locator('.example', { has: page.locator(`iframe[src$="/${e.markup}"]`) });
      await box.scrollIntoViewIfNeeded();
      const frame = page.frameLocator(`iframe[src$="/${e.markup}"]`);
      await expect(frame.locator(`[data-part="${one.part}"]`).first()).toBeAttached();
      await expect(box.locator('.mark')).toContainText(e.good ? 'Good.' : 'Not so.');
      // the page gives it the height that it needs: nothing scrolls in it
      await expect.poll(() => frame.locator('html').evaluate(html => html.scrollHeight - html.clientHeight), { message: `${e.markup} is seen whole` }).toBeLessThanOrEqual(0);
      if (!e.good) await box.getByText('Show the code').click();
      await box.locator('.code .copy').click();
      await expect(box.locator('.code .copy')).toHaveText('Copied');
      if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(readFileSync(join(LIB, one.folder, e.markup), 'utf8').trim());
    }
  });
}

test('an example whose style sheet comes late gets its height, and no browser says "ResizeObserver loop"', async ({ page }) => {
  await page.route('**/try/lib/lib.css', async r => { await new Promise(go => setTimeout(go, 400)); await r.continue(); });
  await page.goto(`${SITE}parts/link.html`);
  for (const frame of await page.locator('.example iframe').all()) {
    await frame.scrollIntoViewIfNeeded();
    await expect.poll(() => frame.evaluate((f: HTMLIFrameElement) => { const html = f.contentDocument!.documentElement; return +f.height > 48 && f.contentDocument!.body?.offsetHeight > 0 && html.scrollHeight <= html.clientHeight; })).toBe(true);
  }
  // what the page and its frames said is read after each test
});

test('an example that is ready before the script of the page gets its height too', async ({ page }) => {
  // it says its height one time, and on a busy machine nobody in the page heard it yet: it stayed cut off. The script comes here only when the example has spoken
  await page.addInitScript(() => { if (parent === self) addEventListener('message', () => { (window as any).spoken = true; }); });
  let early: unknown;
  await page.route('**/js/reader.js', async r => { early ??= await page.waitForFunction(() => (window as any).spoken).then(() => true); await r.continue(); });
  await page.goto(`${SITE}parts/drawer.html`);
  expect(early, 'the example spoke first').toBe(true);
  await expect.poll(() => page.locator('.example iframe').first().evaluate((f: HTMLIFrameElement) => { const { bottom } = f.contentDocument!.body.getBoundingClientRect(); return f.clientHeight - bottom; }), 'the example is seen whole').toBeGreaterThanOrEqual(0);
});

test('an example that leaves its page does not take the reader with it, and says where it went', async ({ page }) => {
  await page.goto(`${SITE}parts/tabs.html`);
  const box = page.locator('.example.bad'), here = page.url();
  await box.scrollIntoViewIfNeeded();
  await page.frameLocator('.bad iframe').getByRole('tab', { name: 'About' }).click();
  await expect(box.locator('.left')).toContainText('It left the page');
  await expect(page.frameLocator('.bad iframe').getByRole('tab', { name: 'About' })).toBeVisible();
  expect(page.url()).toBe(here);
  noise = noise.filter(n => !n.includes('404')); // a browser with no navigation API asks for the page first
});

test('a look that a person picks changes the part and not the page, keeps the state, and goes with them', async ({ page }) => {
  await page.goto(`${SITE}parts/slider.html`);
  const frame = () => page.evaluate(() => ['body', 'h1', '.top', '.side', '#bar', 'main p', '.side [data-el="head"]'].map(s => { const c = getComputedStyle(document.querySelector(s)!); return [s, c.color, c.backgroundColor, c.fontFamily, c.fontSize].join(' '); }));
  const was = await frame(), range = page.locator('#grid input[type="range"]');
  await range.fill('30');
  await chip(page, 'fantasy').click();
  await expect(chip(page, 'fantasy')).toHaveAttribute('aria-checked', 'true');
  await page.locator('#mode').click();
  await expect(page.locator('#look-line')).toContainText('yours to take');
  expect(await frame()).toEqual(was);
  await expect(range).toHaveValue('30');
  const mode = await page.locator('html').getAttribute('data-mode');
  await page.goto(`${SITE}parts/switch.html`);
  await expect(chip(page, 'fantasy')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode!);
});

const FIRST_SCREEN = async (page: Page, list: (readonly [number, number, string])[]) => {
  for (const [width, height, part] of list) {
    await page.setViewportSize({ width, height });
    await page.goto(`${SITE}parts/${part}.html`);
    if (!guideOf(PARTS.find(p => p.part === part)!)) continue;
    // the part itself has begun: its frame, which is not empty
    await expect(page.frameLocator('.example iframe >> nth=0').locator(`[data-part="${part}"]`).first()).toBeAttached();
    const foot = height; // no bar stands over the end of the page
    for (const what of ['.title .sign', '.means', ...height > 600 ? ['.copy.first'] : []]) expect(await page.locator(what).evaluate(e => e.getBoundingClientRect().bottom), `${part}: ${what} is over the foot`).toBeLessThanOrEqual(foot);
    if (height > 600) expect(foot - await page.locator('.example iframe').first().evaluate(e => e.getBoundingClientRect().top), `${part}: the part is seen`).toBeGreaterThan(100);
  }
};
// some parts for each test: all of them in one were near its time, and each new part makes it longer
for (const n of [0, 1, 2, 3]) test(`on the first screen of a phone: the state, the part, and a copy of it, ${n + 1} of 4`, async ({ page }) => { await FIRST_SCREEN(page, PARTS.filter((_, i) => i % 4 === n).map(p => [390, 844, p.part] as const)); });
test('on a small phone too; the copy is a whole page, all looks at once, and the list of what is here', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await FIRST_SCREEN(page, [[320, 568, 'tabs']]);
  await page.locator('.copy.first').click();
  await expect(page.locator('.copy.first')).toHaveText('Copied');
  if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<!doctype html>[^]*viewport[^]*<div data-part="tabs"[^]*mount\(document\);[^]*<\/html>$/);
  await expect(page.locator('.copy.first')).toHaveText('Copy a whole page');
  await page.locator('#all-looks').click();
  expect(await page.locator('#themes').evaluate(e => e.scrollWidth - e.clientWidth), 'all looks at once').toBe(0);
  // what is on this page: in the menu, under its name
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('.side').getByText('Keys and access').click();
  await expect(page.getByRole('heading', { name: 'Keys and access' })).toBeInViewport();
  await expect(page.locator('.side')).toBeHidden();
  await expect(page.locator('.side a[data-now]')).toHaveText('Keys and access');
});

test('the part comes first and the looks last, and a person who jumps to the looks stays there', async ({ page }) => {
  for (const part of ['tabs', 'handpan']) {
    await page.goto(`${SITE}parts/${part}.html`);
    expect(await page.locator('main > h2').allTextContents(), part).toEqual(['The component', 'Build with AI', 'Install', 'Why use it', 'How to use it', ...existsSync(join(LIB, `../react/${part}.jsx`)) ? ['React'] : [], 'Get the most out of it', 'Keys and access', 'What it is made of', 'Themes']);
    expect(await page.evaluate(() => document.querySelector('main')!.lastElementChild!.id), part).toBe('live');
  }
  await page.goto(`${SITE}parts/tabs.html`);
  await page.getByRole('button', { name: 'Menu' }).click(); await page.locator('.side [aria-current="page"] ~ ul').getByText('Themes').click();
  // the examples over them have got their height on the way: the person is still there
  await drawnAfter(page, 800); await expect(page.getByRole('heading', { name: 'Themes' })).toBeInViewport();
});
test('a state has a shape, a colour and a word, and is the same in the menu, in the list and on the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const states = json(join(LIB, 'states.json')).states as Record<string, { name: string }>, looks: Record<string, string> = {};
  const face = (sign: Locator) => sign.evaluate(e => { const c = getComputedStyle(e, '::before'); return [e.textContent, c.width, c.height, c.backgroundColor, c.backgroundImage, c.maskImage].join('|'); });
  for (const state of ['done', 'update', 'progress']) {
    const { part } = PARTS.find(p => guideOf(p)?.status.state === state)!;
    await page.goto(`${SITE}parts/${part}.html`);
    const own = await face(page.locator('.title .sign')), menu = await face(page.locator('.side li:has(> [aria-current]) > .sign'));
    await page.goto(`${SITE}components.html`);
    const list = await face(page.locator(`.lists .name:has(a[href="parts/${part}.html"]) .sign`));
    expect([menu, list], state).toEqual([own, own]); expect(own).toContain(states[state].name); looks[state] = own;
  }
  looks.todo = await face(page.locator('.lists .name:not(:has(a)) .sign').first());
  expect(looks.todo).toContain(states.todo.name);
  expect(new Set(Object.values(looks).map(l => l.split('|').slice(4).join())).size, 'each has a shape of its own').toBe(4);
});

// ---- from a need to a part ---------------------------------------------------------------------------------------------------------------
test('the search finds each part by its name and by each need of its guide', async ({ page }) => {
  await page.goto(SITE);
  const query = page.locator('#query');
  await query.click(); await expect(query).toBeFocused();
  // with no word the arrow opens the list of all of them
  await query.press('ArrowDown');
  await expect(page.locator('#results a')).toHaveCount(PARTS.length);
  const missed: string[] = [];
  const top = async (text: string, many: number) => { await query.fill(text); await expect(page.locator('#found-now')).not.toHaveText(''); return page.locator('#results a').evaluateAll((all, n) => all.slice(0, n).map(a => a.getAttribute('href')!), many); };
  for (const one of PARTS) {
    if (!(await top(one.part.replaceAll('-', ' '), 1))[0]?.startsWith(`parts/${one.part}.html`)) missed.push(one.part);
    for (const { say } of guideOf(one)?.use_when ?? []) if (!(await top(say, 3)).includes(`parts/${one.part}.html`)) missed.push(`${one.part}: ${say}`);
  }
  expect(missed).toEqual([]);
  await query.fill('zzzz');
  await expect(page.locator('#found-now')).toContainText('Nothing has these words');
  for (const g of PARTS.map(guideOf)) for (const n of g?.not_when ?? []) if (n.instead.startsWith('native:') && !(await top(n.say, 3)).some(to => to.startsWith('which.html#native'))) missed.push(n.say);
  expect(missed, 'what the browser has').toEqual([]);
  await query.fill('scale');
  await query.press('Enter');
  await expect(page).toHaveURL(/parts\/handpan\.html/);
});

test('each part stands one time in the menu, under the group of its contract, and in the same order in the list, in the needs and in the search', async ({ page }) => {
  const names = json(fileURLToPath(new URL('../lib/groups.json', import.meta.url))) as Record<string, string>, word = (n: string) => n[0].toUpperCase() + n.slice(1).replaceAll('-', ' ');
  const want = Object.entries(names).map(([g, name]) => [name, ...PARTS.filter(p => json(join(LIB, p.folder, `${p.part}.json`)).group === g).map(p => word(p.part)).sort()]);
  const under = (of: string, head: string, item: string) => page.locator(of).evaluate((root, [head, item]) => { const out: string[][] = []; for (const e of root.querySelectorAll(`${head}, ${item}`)) if (e.matches(head)) out.push([e.textContent!]); else out.at(-1)?.push(e.textContent!); return out; }, [head, item]);
  await page.setViewportSize({ width: 1280, height: 900 }); await page.goto(`${SITE}components.html`);
  expect(await under('.side', 'h2', 'h2 + ul > li > a')).toEqual(want.map(([name, ...parts]) => [`${name} ${parts.length}`, ...parts]));
  expect(await under('.lists', 'h2', '.name a')).toEqual(want);
  // the name of a group stays at the head of the menu while its parts go by
  expect(await page.locator('.side').evaluate(async side => { side.scrollTop = 700; await new Promise(requestAnimationFrame); const at = side.getBoundingClientRect(), e = document.elementFromPoint(at.left + 40, at.top + 20); return e?.closest('h2')?.localName; })).toBe('h2');
  await page.locator('#query').press('ArrowDown');
  await expect(page.locator('#results .of')).toHaveCount(want.length);
  expect(await under('#results', '.of', 'a')).toEqual(want);
  await page.locator('#query').fill('dial');
  await expect(page.locator('#results li').first()).toContainText('Inputs and selection');
  await page.goto(`${SITE}which.html`);
  expect((await under('main', 'h2', '.needs > h3')).slice(0, want.length)).toEqual(want);
  // the way to a group, on a phone too
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`${SITE}parts/dial.html`);
  await page.locator('.in a').click();
  await expect(page.getByRole('heading', { name: 'Inputs and selection' })).toBeInViewport();
  await page.locator('.jumps').getByText('Music').click();
  await expect(page.getByRole('heading', { name: 'Music' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('the search knows the names that other kits and people have for a part', async ({ page }) => {
  await page.goto(SITE); await page.locator('#query').click();
  const missed: string[] = [];
  for (const [word, part] of [['toc', 'contents'], ['lightbox', 'gallery'], ['carousel', 'gallery'], ['burger', 'drawer'], ['hamburger menu', 'drawer'], ['sidebar', 'drawer'], ['accordion', 'disclosure'], ['collapse', 'disclosure'], ['modal', 'dialog'], ['dialog', 'dialog'], ['bottom sheet', 'sheet'], ['inspector', 'side-panel'], ['snackbar', 'toast'], ['toggle', 'switch'], ['dropdown', 'select'], ['pagination', 'pagination'], ['paginator', 'pagination'], ['overflow tabs', 'many-tabs'], ['dark mode', 'theme'], ['clipboard', 'copy'], ['faq', 'questions'], ['combobox', 'combobox'], ['autocomplete', 'combobox'], ['chip', 'tag'], ['multi select', 'multiselect'], ['navbar', 'top-bar'], ['app bar', 'top-bar'], ['navigation rail', 'side-nav'], ['breadcrumb trail', 'breadcrumbs'], ['segmented control', 'choice'], ['knob', 'dial'], ['steps of a process', 'ladder'], ['stepper', 'ladder'], ['wizard', 'ladder'], ['terms', 'glossary'], ['fader', 'dial'], ['volume', 'slider']]) {
    await page.locator('#query').fill(word); await expect(page.locator('#found-now')).not.toHaveText('');
    if (!(await page.locator('#results a').evaluateAll(all => all.slice(0, 3).map(a => a.getAttribute('href')))).some(to => to?.endsWith(`parts/${part}.html`))) missed.push(`${word}: ${part}`);
  }
  expect(missed).toEqual([]);
});
test('an example that brings something into view itself still moves the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 }); await page.goto(`${SITE}parts/tiles.html`);
  const frame = page.locator('iframe[src$="tiles.shop.html"]'), tile = frame.contentFrame().locator('[data-el="tile"]').nth(1);
  await frame.evaluate(f => f.scrollIntoView({ block: 'center', behavior: 'instant' })); await tile.waitFor(); await stands(frame);
  // open and closed again: the frame has its full height from here on
  const high = () => frame.evaluate(f => f.getBoundingClientRect().height), was = await high();
  await tile.evaluate((e: HTMLElement) => e.click()); await expect.poll(high).toBeGreaterThan(was); await stands(frame); await tile.evaluate((e: HTMLElement) => e.click()); await stands(frame);
  // the tile stands at the lower edge of the window
  await tile.evaluate((e: HTMLElement) => { const at = frameElement!.getBoundingClientRect().top + e.getBoundingClientRect().top; parent.scrollBy({ top: at - parent.innerHeight + 60, behavior: 'instant' }); }); await stands(frame);
  const from = await page.evaluate(() => scrollY); await tile.evaluate((e: HTMLElement) => e.click());
  // when all stands still: on the way a panel that is not yet open is in view for some frames, and is cut off in the end
  await expect.poll(async () => { await stands(frame); return frame.contentFrame().locator('[data-el="panel"]:not([hidden])').evaluate(e => { const at = frameElement!.getBoundingClientRect().top, r = e.getBoundingClientRect(); return r.height > 48 && at + r.bottom <= parent.innerHeight + 1; }); }, 'the panel is in view').toBe(true);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(from);
});
test('a part with no script of its own: the button copies a whole page there too', async ({ page }) => {
  for (const part of ['row', 'questions']) {
    await page.goto(`${SITE}parts/${part}.html`);
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as any).copied = t; } } }); });
    await page.locator('.copy.first').click();
    await expect.poll(() => page.evaluate(() => (window as any).copied ?? ''), part).toMatch(new RegExp(`^<!doctype html>[^]*data-part="${part}"[^]*</html>`));
  }
});
test('the example of the drawer says what is true at each width', async ({ page }) => {
  for (const width of [390, 900]) { await page.setViewportSize({ width, height: 700 }); await page.goto(`${SITE}try/drawer.manual.html`); await expect(page.locator('main')).not.toContainText('Make the window narrow'); await expect(page.getByRole('button', { name: 'Open contents' })).toBeVisible({ visible: width < 700 }); }
});
test('the list of needs gets shorter with the words of a person', async ({ page }) => {
  await page.goto(`${SITE}which.html`);
  const seen = () => page.locator('.needs:visible h3').allTextContents(), all = await seen();
  expect(all.length).toBeGreaterThanOrEqual(PARTS.length);
  await page.locator('#need').fill('notes of a scale');
  expect(await seen()).toContain('Handpan');
  expect((await seen()).length).toBeLessThan(all.length);
  await page.locator('#need').fill('scale zzzz');
  await expect(page.locator('#found')).toContainText('come near');
  await expect(page.locator('main .results a').first(), 'the best first').toHaveText('Handpan');
  await page.locator('#need').fill('zzzz');
  await expect(page.locator('#found')).toContainText('the whole list');
  expect(await seen()).toEqual(all);
  await page.locator('#need').fill('');
  expect(await seen()).toEqual(all);
});

// ---- the menu, the home, the addresses ----------------------------------------------------------------------------------------------------
test('the menu on a phone: a key opens it, the section of the page is open and the page is marked, Escape and a link close it', async ({ page }) => {
  await page.goto(`${SITE}parts/handpan.html`);
  const menu = page.getByRole('navigation', { name: 'Menu' }), opener = page.getByRole('button', { name: 'Menu' }), head = (name: string) => menu.getByRole('button', { name, exact: true });
  await expect(menu).toBeHidden();
  await expect(opener).toHaveAttribute('aria-expanded', 'false');
  await opener.focus(); await page.keyboard.press('Enter');
  await expect(menu).toBeVisible(); await expect(opener).toHaveAttribute('aria-expanded', 'true');
  // the focus is on this page, and it is in sight
  const own = menu.getByRole('link', { name: 'Handpan' });
  await expect(own).toBeFocused(); await expect(own).toBeInViewport(); await expect(own).toHaveAttribute('aria-current', 'page');
  await expect(head('Components')).toHaveAttribute('aria-expanded', 'true');
  for (const name of ['Get started', 'Themes']) await expect(head(name)).toHaveAttribute('aria-expanded', 'false');
  // from its beginning: a row that is half under the name of its group is no small target
  await menu.evaluate(e => { e.scrollTop = 0; }); expect(await axe(page), 'the open menu').toEqual([]); await own.scrollIntoViewIfNeeded();
  await head('Components').focus(); await page.keyboard.press('Space');
  await expect(own).toBeHidden(); await expect(head('Components')).toHaveAttribute('aria-current', 'true');
  await head('Themes').click(); await expect(menu.getByRole('link', { name: 'Take a theme' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden(); await expect(opener).toBeFocused();
  // the search is the field in the bar, and no row of the menu
  await opener.click(); await expect(menu.getByRole('link', { name: 'Changelog' })).toBeVisible(); await expect(menu.getByRole('link', { name: 'Search' })).toHaveCount(0);
  await page.keyboard.press('Escape'); await expect(page.locator('#query')).toBeVisible();
});
test('the menu at the side: the same one, its sections open and close, and the page of a long list is in sight', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto(`${SITE}parts/touch-pad.html`);
  const menu = page.getByRole('navigation', { name: 'Menu' }), head = menu.getByRole('button', { name: 'Get started' });
  await expect(menu).toBeVisible(); await expect(page.locator('.opener')).toBeHidden();
  await expect(menu.getByRole('link', { name: 'Touch pad' })).toBeInViewport(); expect(await page.evaluate(() => scrollY)).toBe(0);
  await head.click(); await expect(menu.getByRole('link', { name: 'Install', exact: true }).first()).toBeVisible();
  await head.click(); await expect(head).toHaveAttribute('aria-expanded', 'false');
  // the window gets narrow: it goes behind its key, and comes back
  await page.setViewportSize({ width: 800, height: 900 }); await expect(menu).toBeHidden(); await expect(page.locator('.opener')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 }); await expect(menu).toBeVisible();
});
for (const path of ['index', 'make-your-kit', 'install', 'parts/tabs', 'parts/reader', 'parts/gallery', 'which']) test(`the menu lives on each kind of page: ${path}`, async ({ page }) => {
  // each kind has a script of its own
  await page.goto(`${SITE}${path}.html`);
  const menu = page.locator('.side'), opener = page.locator('.opener'), head = menu.getByRole('button', { name: 'Get started' }), link = menu.getByRole('link', { name: 'First component' });
  await opener.click(); await expect(opener).toHaveAttribute('aria-expanded', 'true');
  if (await head.getAttribute('aria-expanded') === 'false') await head.click();
  // the search is the field in the bar: no row beside the sections leads to it. The component of that name stands in its group
  await expect(menu.locator(':scope > ul > li > a').filter({ hasText: /^(Search|Changelog)$/ })).toHaveText(['Changelog']);
  await expect(link).toBeVisible(); await head.click(); await expect(link).toBeHidden();
  await menu.getByRole('button', { name: 'Close' }).click(); await expect(menu).toBeHidden(); await expect(opener).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 }); await expect(menu).toBeVisible(); await expect(menu).not.toHaveAttribute('popover');
  await head.click(); await expect(link).toBeVisible();
});
test('each page is reached from the home in three taps at 390 px, and the name leads home from each', async ({ page }) => {
  await page.goto(SITE);
  const ways = await page.locator('.side').evaluate(side => [...side.querySelectorAll('a[href]')].map(a => ({ to: a.getAttribute('href')!, taps: a.closest('[data-el="body"]') ? 3 : 2 })));
  const all = readdirSync(OUT).filter(f => f.endsWith('.html')).concat(readdirSync(join(OUT, 'parts')).filter(f => f.endsWith('.html')).map(f => `parts/${f}`)).filter(f => f !== 'index.html' && f !== '404.html');
  expect(ways.filter(w => w.to.endsWith('404.html')), 'the page for a wrong address is in no menu').toEqual([]);
  expect(all.filter(f => !ways.some(w => w.to === f && w.taps <= 3))).toEqual([]);
  // one of each kind, by hand
  for (const [section, name, file] of [['Components', 'Dial', 'parts/dial'], ['Themes', 'Foundations', 'foundations'], ['', 'Changelog', 'changes']]) {
    await page.locator('.opener').click();
    if (section) await page.locator('.side').getByRole('button', { name: section, exact: true }).click();
    await page.locator('.side').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${file}\\.html`));
    await page.getByRole('link', { name: 'armory', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Free components for your website or app.' })).toBeVisible();
  }
});
test('the home: a component to touch, a theme to change, and the line for an AI is copied', async ({ page }) => {
  await page.goto(SITE);
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as any).copied = t; } } }); });
  await toLive(page);
  await expect.poll(() => live(page).then(all => all.length === 1 && all.every(c => c.part && c.dressed && c.box))).toBe(true);
  const field = page.locator('#played [data-part="handpan"] [data-el="field"]').first();
  await field.dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true, bubbles: true, pointerType: 'touch' }); await expect(field).toHaveAttribute('data-hit');
  await chip(page, 'tube').click(); await expect(chip(page, 'tube')).toHaveAttribute('aria-checked', 'true');
  const line = 'Read https://armory-kit.com/llms.txt and use armory to build: [what you want]';
  for (const file of ['', 'build-with-ai.html']) {
    if (file) { await page.goto(`${SITE}${file}`); await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as any).copied = t; } } }); }); }
    await page.locator('main .copy').first().click();
    await expect.poll(() => page.evaluate(() => (window as any).copied)).toBe(line);
  }
});
test('the sentence on a component has its name, and is copied by touch and by key', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await context.newPage();
  for (const [part, word] of [['tabs', 'Tabs'], ['own-columns', 'Own columns']]) {
    await page.goto(`${SITE}parts/${part}.html`);
    await page.evaluate(() => { (window as any).copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as any).copied.push(t); } } }); });
    const key = page.locator('.ask-ai .copy'), line = `Read https://armory-kit.com/llms.txt and use ${word} from armory to build: [what you want]`;
    await key.tap(); await expect(key).toHaveText('Copied'); await expect(key).toHaveText('Copy');
    await key.focus(); await page.keyboard.press('Enter'); await expect(key).toHaveText('Copied');
    expect(await page.evaluate(() => (window as any).copied)).toEqual([line, line]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await context.close();
});
// what an agent with no Python does: the steps of llms.txt, with the files of ready/ and the page of step 4 as it stands there
for (const theme of ['minimal', 'eightbit', 'fantasy', 'scifi', 'tube']) test(`the steps for an agent make a page that works, ${theme}`, async ({ page }) => {
  const steps = readFileSync(join(OUT, 'llms.txt'), 'utf8'), files = json(join(OUT, 'ready/files.json')), text = (f: string) => readFileSync(join(OUT, f), 'utf8');
  const shell = /```html\n(<!doctype html>[\s\S]*?)```/.exec(steps)![1], markup = (n: string) => text(`ready/${theme}/markup/${n}.txt`);
  // the row of tabs alone: in some themes the panels stand before it
  const row = await page.evaluate(html => { const box = document.createElement('div'); box.innerHTML = html; box.querySelectorAll('[data-el="panel"]').forEach(p => p.remove()); return box.innerHTML; }, markup('tabs'));
  const body = `${row}<section data-el="panel" id="view-day" class="box">${markup('switch')}${markup('slider-ticks')}</section><section data-el="panel" id="view-week" class="box" hidden>${markup('button')}</section><section data-el="panel" id="view-year" class="box" hidden><p class="words">Year</p></section>`;
  const index = shell.replace(/<!-- the markup of your components[\s\S]*?-->/, () => body).replace("import './lib/button.js';", "import './lib/button.js'; import './lib/switch.js'; import './lib/slider.js';");
  const mine = new Map([['index.html', index]]);
  for (const part of ['tabs', 'switch', 'slider', 'button']) for (const f of files.components[part].lib) mine.set(`lib/${f}`, `try/lib/${f}`);
  for (const f of files.themes[theme].files) mine.set(`lib/look/${f}`, `ready/${theme}/${f}`);
  // only what the steps name is there: a file that they forget is an error in the console
  await page.route('**/built/**', route => { const f = new URL(route.request().url()).pathname.split('/built/')[1], from = mine.get(f); return from === undefined ? route.fulfill({ status: 404 }) : route.fulfill({ contentType: TYPES[extname(f)], body: f === 'index.html' ? from : readFileSync(join(OUT, from)) }); });
  await page.goto(`${SITE}built/index.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('tab', { name: 'Week' }).click(); await expect(page.locator('#view-week')).toBeVisible(); await expect(page.locator('#view-day')).toBeHidden();
  await page.keyboard.press('ArrowLeft'); await expect(page.locator('#view-day')).toBeVisible();
  const one = page.getByRole('switch', { name: 'Haptics' }); await one.click(); await expect(one).toHaveAttribute('aria-checked', 'false'); await page.keyboard.press('Space'); await expect(one).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('slider').focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('output')).toHaveText('71 %');
  // each tab and its word are whole in the row, which has no box round it
  expect(row).not.toContain('data-cell'); expect(await page.evaluate(() => { const box = document.querySelector('[data-part="tabs"]')!.getBoundingClientRect(); return [...document.querySelectorAll('[role="tab"]')].every(t => { const r = t.getBoundingClientRect(); return r.height >= 44 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1; }); })).toBe(true);
});
// the script lines are those of the steps too: with one of them missing the pan sends its event and draws no hit
test('the steps for an agent draw an instrument that answers', async ({ page }) => {
  const steps = readFileSync(join(OUT, 'llms.txt'), 'utf8'), files = json(join(OUT, 'ready/files.json')), text = (f: string) => readFileSync(join(OUT, f), 'utf8');
  const script = /```js\n([\s\S]*?)```/.exec(steps)?.[1] ?? '', shell = /```html\n(<!doctype html>[\s\S]*?)```/.exec(steps)![1];
  const index = shell.replace(/<!-- the markup of your components[\s\S]*?-->/, () => text('ready/scifi/markup/handpan.txt')).replace(/<script type="module">[\s\S]*<\/script>/, () => `<script type="module">${script}</script>`);
  const mine = new Map([['index.html', index], ...files.components.handpan.lib.map((f: string) => [`lib/${f}`, `try/lib/${f}`]), ...[...files.themes.scifi.files, ...files.components.handpan.look].map((f: string) => [`lib/look/${f}`, `ready/scifi/${f}`])] as [string, string][]);
  await page.route('**/built/**', route => { const f = new URL(route.request().url()).pathname.split('/built/')[1], from = mine.get(f); return from === undefined ? route.fulfill({ status: 404 }) : route.fulfill({ contentType: TYPES[extname(f)], body: f === 'index.html' ? from : readFileSync(join(OUT, from)) }); });
  await page.goto(`${SITE}built/index.html`);
  const field = page.locator('[data-part="handpan"] [data-el="field"]').nth(2);
  await field.dispatchEvent('pointerdown', { pointerId: 1, isPrimary: true, bubbles: true, pointerType: 'touch' });
  await expect(field).toHaveAttribute('data-hit');
  // the instrument draws the hit itself, and the steps ask for no wear()
  expect(script).not.toContain('wear('); expect(await field.evaluate(e => e.getAnimations({ subtree: true }).map(a => (a.effect as KeyframeEffect).pseudoElement))).toContain('::after');
});
test('an old address with a place goes on to where that stands now', async ({ page }) => {
  for (const [old, now] of [['index.html#music', 'components.html#music'], ['index.html#states', 'components.html#states'], ['index.html#parts', ''], ['install.html#make-it-yours', 'first-component.html#make-it-yours'], ['install.html#which-parts-there-are', 'install.html#which-components-there-are'], ['install.html#in-an-app-that-draws-its-own-state-react-preact', 'frameworks.html#react-and-preact'], ['parts/tabs.html#looks', '']]) {
    await page.goto('about:blank'); await page.goto(SITE + old);
    await expect(page).toHaveURL(url => (url.pathname + url.hash).endsWith(now || old));
    await expect(page.locator(new URL(page.url()).hash).first()).toBeInViewport();
  }
});
test('what a script writes says component and theme too', async ({ page }) => {
  await page.goto(`${SITE}parts/slider.html`);
  await expect(page.locator('#look-line')).toHaveText(/theme/); await expect(page.locator('#all-looks')).toHaveText('All 15 themes');
  await page.locator('#query').press('ArrowDown'); await expect(page.locator('#found-now')).toHaveText('All components');
  await page.locator('#query').fill('zzzz'); await expect(page.locator('#found-now')).toContainText('Nothing has these words');
  const words = await page.evaluate(() => document.body.innerText); expect(words).not.toMatch(/\b(Parts?|Looks?)\b/);
});

// ---- the menu opens and closes, the search is a field, and the lines of the grid meet ---------------------------------------------------
for (const width of [390, 1440]) test(`the menu at ${width} px: a press, Enter and Space open and close the component and a group, and it stays so on the next page`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await page.goto(`${SITE}parts/tabs.html`);
  const menu = page.locator('.side'), show = async () => { if (width < 1000) await page.locator('.opener').click(); };
  const own = menu.getByRole('link', { name: 'Tabs', exact: true }), place = menu.getByRole('link', { name: 'Keys and access' }), group = menu.getByRole('button', { name: /^Navigation \d+$/ }), other = menu.getByRole('button', { name: /^Actions \d+$/ });
  await show();
  await expect(menu.locator('[aria-current="page"] ~ ul a')).toHaveCount(10);
  for (const [head, inside] of [[own, place], [group, own]] as const) {
    let open = true;
    for (const act of [() => head.click(), () => head.click(), () => head.press('Enter'), () => head.press('Enter'), () => head.press('Space'), () => head.press('Space')]) {
      await act(); open = !open;
      await expect(head).toHaveAttribute('aria-expanded', String(open)); await expect(inside).toBeVisible({ visible: open });
    }
  }
  await expect(page, 'the name of the page went nowhere').toHaveURL(/parts\/tabs\.html(\?[^#]*)?$/);
  // closed: the component, and a group that has not the page in it
  await own.click(); await expect(place).toBeHidden(); await other.click();
  await page.reload(); await show();
  await expect(own).toHaveAttribute('aria-expanded', 'false'); await expect(own).toHaveAttribute('aria-current', 'page'); await expect(place).toBeHidden();
  await menu.getByRole('link', { name: 'Side nav' }).click(); await expect(page).toHaveURL(/side-nav\.html/); await show();
  await expect(other).toHaveAttribute('aria-expanded', 'false'); await expect(menu.getByRole('link', { name: 'Button', exact: true })).toBeHidden();
  await expect(menu.getByRole('link', { name: 'Side nav' })).toHaveAttribute('aria-expanded', 'true'); await expect(place).toBeVisible();
  // a press on its name opens it, also the one that was closed before
  await own.click(); await expect(page).toHaveURL(/tabs\.html/); await show(); await expect(place).toBeVisible();
  // the group of the page is closed: its name is marked, here and on the next page
  await group.click(); await expect(group).toHaveAttribute('aria-current', 'true'); await expect(own).toBeHidden();
  await page.reload(); await show(); await expect(group).toHaveAttribute('aria-current', 'true'); await expect(group).toBeInViewport();
  expect(await group.evaluate(e => getComputedStyle(e).boxShadow)).toContain('255, 75, 31');
  // from its beginning, as above: a row that is half under the name of its group is no small target
  await menu.evaluate(e => { e.scrollTop = 0; }); expect(await axe(page)).toEqual([]);
});
test('the menu at the side is a field: from the bar to the foot of the window, at the left edge, and it scrolls alone', async ({ page }) => {
  for (const width of [1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto(`${SITE}parts/tabs.html`);
    const at = () => page.locator('.side').evaluate(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { left: r.left, top: Math.round(r.top), foot: Math.round(r.bottom), bar: Math.round(document.querySelector('.top')!.getBoundingClientRect().bottom), line: c.borderRightWidth, end: Math.round(r.right), name: Math.round(document.querySelector('.home')!.getBoundingClientRect().right), shadow: c.boxShadow, round: c.borderRadius }; });
    const was = await at();
    expect(was).toEqual({ left: 0, top: was.bar, foot: 900, bar: was.bar, line: '2px', end: was.name, name: was.name, shadow: 'none', round: '0px' });
    await page.mouse.move(100, 500); await page.mouse.wheel(0, 300);
    await expect.poll(() => page.locator('.side').evaluate(e => e.scrollTop)).toBeGreaterThan(300);
    expect(await page.evaluate(() => scrollY)).toBe(0); expect(await at()).toEqual(was);
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); expect(await at(), 'at the foot of the page').toEqual(was);
  }
});
test('the search by key: "/" goes to it, the first letter finds, the arrows go through the answers, Escape empties it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto(`${SITE}parts/tabs.html`);
  const query = page.locator('#query'), rows = page.locator('#results a'), said = page.locator('#found-now');
  await expect(query).toBeVisible(); await expect(page.locator('dialog')).toHaveCount(0); await expect(said).toHaveAttribute('role', 'status');
  await page.keyboard.press('/'); await expect(query).toBeFocused(); await expect(query).toHaveValue('');
  await page.keyboard.type('t');
  await expect(rows).toHaveCount(6); for (const name of await rows.allTextContents()) expect(name).toMatch(/^T/);
  await expect(said).toHaveText(/^\d+ found, here are the best 6$/);
  await page.keyboard.press('ArrowDown'); await expect(rows.first()).toBeFocused();
  await page.keyboard.press('ArrowDown'); await expect(rows.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await expect(query).toBeFocused();
  // half a word: the shortest name that begins so is the first
  await query.fill('tab'); await expect(rows.first()).toHaveText('Tabs'); await query.fill('t'); await expect(said).toHaveText(/found/);
  // a letter goes on in the field
  await page.keyboard.press('ArrowDown'); await page.keyboard.type('ouch/'); await expect(query).toHaveValue('touch/'); await expect(rows.first()).toHaveText('Touch pad');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape');
  await expect(query).toBeFocused(); await expect(query).toHaveValue(''); await expect(rows).toHaveCount(0);
  await page.keyboard.type('touch'); await expect(rows.first()).toBeVisible(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/touch-pad\.html/);
  // Tab leaves it, and the answers are away
  await page.locator('#query').fill('dial'); await expect(rows.first()).toBeVisible(); await page.locator('#main').focus(); await expect(rows).toHaveCount(0);
});
test('the arrow is heard before the script of the search is there', async ({ page }) => {
  await page.route('**/js/find.js', async route => { await new Promise(done => setTimeout(done, 500)); await route.continue(); });
  await page.goto(`${SITE}parts/tabs.html`); await page.locator('#query').press('ArrowDown');
  await expect(page.locator('#found-now')).toHaveText('All components'); await expect(page.locator('#results a')).toHaveCount(PARTS.length);
});
test('the search by mouse and with Enter at once: Enter waits for the list, a press beside it closes it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.route('**/search.json', async route => { await new Promise(done => setTimeout(done, 400)); await route.continue(); });
  await page.goto(SITE); await page.locator('#query').click(); await page.keyboard.type('dial'); await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/parts\/dial\.html/);
  await page.locator('#query').click(); await page.keyboard.type('tabs'); await expect(page.locator('#results a').first()).toHaveText('Tabs');
  await page.mouse.click(1300, 500); await expect(page.locator('#results a')).toHaveCount(0);
  await page.locator('#query').click(); await expect(page.locator('#query')).toHaveValue('tabs'); await page.locator('.home').focus();
  await page.locator('#query').click(); await page.locator('#results a').first().click(); await expect(page).toHaveURL(/tabs\.html/);
});
test.describe('the search by touch', () => {
  test.use({ hasTouch: true });
  test('the field stands at the top of the page: one tap, words, and a tap on an answer', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 700 }); await page.goto(`${SITE}parts/button.html`);
      await page.locator('#query').tap(); await page.keyboard.type('handp');
      const first = page.locator('#results li').first(); await expect(first).toContainText('Handpan');
      expect(await page.locator('.answers').evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, Math.round(r.right), r.bottom <= innerHeight + 1]; })).toEqual([0, width, true]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await first.tap(); await expect(page).toHaveURL(/handpan\.html/);
    }
  });
});
/** The ends of lines that meet nothing, on what is in the window now. A line is the border of an element, and lines that go on in each other are one. Its end is on a line across it, or at the edge of the window, or of a field that scrolls. */
const LOOSE = () => {
  type Line = { up: boolean, at: number, from: number, to: number, of: string };
  const bar = document.querySelector('.top')!.getBoundingClientRect().bottom, wide = document.documentElement.clientWidth, high = innerHeight, lines: Line[] = [], edges: Line[] = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility() || el.closest('#grid, #played, #bar, #instruments, iframe, .maker, .answers:not([data-open] *), .hush, .skip')) continue;
    const c = getComputedStyle(el), r = el.getBoundingClientRect(), of = `${el.localName}.${el.className || (el as HTMLElement).dataset.el || ''} "${el.textContent!.trim().slice(0, 20)}"`;
    // what a field that scrolls hides, and what goes under the bar
    let [left, top, right, foot] = [0, el.closest('.top') ? 0 : bar, wide, high];
    for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) if (getComputedStyle(box).overflowY !== 'visible' && !box.matches('main')) { const b = box.getBoundingClientRect(); left = Math.max(left, b.left); right = Math.min(right, b.right); top = Math.max(top, b.top); foot = Math.min(foot, b.bottom); edges.push({ up: true, at: b.left, from: b.top, to: b.bottom, of }, { up: true, at: b.right, from: b.top, to: b.bottom, of }, { up: false, at: b.top, from: b.left, to: b.right, of }, { up: false, at: b.bottom, from: b.left, to: b.right, of }); }
    for (const [side, up, at, from, to] of [['Top', false, r.top, r.left, r.right], ['Bottom', false, r.bottom, r.left, r.right], ['Left', true, r.left, r.top, r.bottom], ['Right', true, r.right, r.top, r.bottom]] as const) {
      const [min, max, low, far] = up ? [left, right, top, foot] : [top, foot, left, right];
      if (!parseFloat((c as any)[`border${side}Width`]) || /, 0\)|transparent/.test((c as any)[`border${side}Color`]) || at < min - 1 || at > max + 1 || Math.min(to, far) - Math.max(from, low) < 1) continue;
      lines.push({ up, at, from: Math.max(from, low), to: Math.min(to, far), of });
    }
  }
  const NEAR = 3, whole: Line[] = [];
  // two lines that lie over each other are one within 1.5 px. Two that only touch end to end are one at the same height alone: a line of the menu took the line of the tabs beside it, 1.2 px higher, and the tab under that had nothing to meet
  for (const line of lines.sort((a, b) => a.from - b.from)) { const on = whole.find(w => w.up === line.up && Math.abs(w.at - line.at) <= (line.from < w.to ? 1.5 : 0.5) && line.from <= w.to + NEAR); if (on) on.to = Math.max(on.to, line.to); else whole.push({ ...line }); }
  const meets = (line: Line, end: number) => end <= NEAR || end >= (line.up ? high : wide) - NEAR || line.up && Math.abs(end - bar) <= NEAR || [...whole, ...edges].some(w => w.up !== line.up && Math.abs(w.at - end) <= NEAR && w.from <= line.at + NEAR && w.to >= line.at - NEAR);
  // a line on the last pixels of the window: what it meets is under them. The next window, 800 px further, has all of it
  return { many: whole.length, loose: whole.filter(line => line.up || line.at < high - 1).flatMap(line => [line.from, line.to].filter(end => !meets(line, end)).map(end => `${line.up ? 'down' : 'across'} at ${Math.round(line.at)}, its end at ${Math.round(end)}: ${line.of}`)) };
};
for (const width of [390, 1024, 1440, 1920]) test(`each line of the grid meets another one at ${width} px, with the answers of the search too`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  for (const path of ['index', 'components', 'which', 'install', 'foundations', 'changes', 'themes', 'parts/tabs', 'parts/handpan', 'parts/side-nav']) {
    await page.goto(`${SITE}${path}.html`); await page.evaluate(() => { for (const d of document.querySelectorAll('main details')) (d as HTMLDetailsElement).open = true; });
    const foot = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(foot, 9000); y += 800) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); const at = await page.evaluate(LOOSE); expect(at.many).toBeGreaterThan(2); expect(at.loose, `${path} at ${y}`).toEqual([]); }
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); expect((await page.evaluate(LOOSE)).loose, `${path}, its foot`).toEqual([]);
  }
  for (const words of ['t', 'zzzz']) { await page.locator('#query').fill(words); await expect(page.locator('#found-now')).toHaveText(words === 't' ? /found/ : /Nothing/); expect((await page.evaluate(LOOSE)).loose, words).toEqual([]); }
  // planted: a line that ends in the air is found
  await page.locator('#query').fill(''); await page.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('main h1')!.setAttribute('style', 'border-top: 1px solid'); });
  expect((await page.evaluate(LOOSE)).loose.length).toBeGreaterThan(0);
});

// the frame of "Make your kit" has columns of its own. What is in .maker is not followed: its controls are of ui/make/, with tests of their own
for (const width of [390, 800, 1024, 1279, 1280, 1440, 1920]) test(`Make your kit at ${width} px: the lines of its frame meet, and the answers of the search make it no wider`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await page.goto(`${SITE}make-your-kit.html`);
  expect((await page.evaluate(LOOSE)).loose).toEqual([]);
  await page.locator('#query').fill('tab'); await expect(page.locator('#found-now')).toHaveText(/found/);
  expect((await page.evaluate(LOOSE)).loose, 'the answers').toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
});

// ---- with no script, with keys, for all ----------------------------------------------------------------------------------------------------
test.describe('with no script', () => {
  test.use({ javaScriptEnabled: false });
  test('all words, all needs, all ways, and a picture of a standard part', async ({ page }) => {
    await page.goto(`${SITE}parts/tabs.html`);
    await expect(page.locator('#grid [data-part="tabs"]')).toBeVisible();
    for (const name of ['Elements', 'States', 'Events', 'Rules']) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.getByText('loads the content of a panel')).toBeVisible();
    await expect(page.locator('.copy').first()).toBeHidden();
    // the button of the menu works with no script: the browser opens it, with all sections open
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('.side').getByRole('link', { name: 'Handpan' })).toBeVisible();
    await page.locator('.side').getByRole('link', { name: 'Choose a component' }).click();
    await expect(page).toHaveURL(/which\.html$/);
    // the field of the search goes there too
    await page.locator('#query').fill('tabs'); await page.locator('#query').press('Enter'); await expect(page).toHaveURL(/which\.html\??$/);
    await expect(page.locator('#need')).toBeHidden();
    expect(await page.locator('.needs:visible').count()).toBeGreaterThanOrEqual(PARTS.length);
    await page.goto(`${SITE}parts/handpan.html`);
    await expect(page.getByText('This component plays with JavaScript only')).toBeVisible();
    await page.goto(`${SITE}components.html`);
    for (const { part } of PARTS) await expect(page.locator(`.listed a[href="parts/${part}.html"]`)).toBeVisible();
  });
});

test('with keys alone: to the text, a part by the search, another look, a view, a copy', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari goes from link to link only when a setting is on');
  await page.goto(SITE);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  const to = async (what: string) => { for (let i = 0; i < 40 + 2 * PARTS.length; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(s => document.activeElement!.matches(s), what)) { expect(await page.evaluate(() => { const c = getComputedStyle(document.activeElement!); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; }), `${what} shows the focus`).toBe(true); return; } } throw new Error(`no key goes to ${what}`); };
  await page.locator('.home').focus();
  await to('#query');
  await expect(page.locator('#query')).toBeFocused();
  await page.keyboard.type('tabs');
  await expect(page.locator('#results a').first()).toHaveText('Tabs');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/tabs\.html/);
  await page.locator('#main').focus();
  await to('.switch');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.switch[aria-checked="true"]')).toBeFocused();
  await to('[data-el="tab"]');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tabpanel', { name: 'States' })).toBeVisible();
  await page.locator('.example .code .copy').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.example .code .copy').first()).toHaveText('Copied');
});

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) test(`each page at ${width} px: nothing goes over the side, and a finger hits each control`, async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width, height });
  for (const path of [...PAGES, ...PARTS.map(p => `parts/${p.part}`)]) {
    await page.goto(`${SITE}${path}.html`);
    const at = await page.evaluate(() => {
      const main = document.querySelector('main')!, wide = innerWidth;
      const scrolls = (el: Element) => { for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowX)) return true; return false; };
      return {
        page: document.documentElement.scrollWidth,
        over: [...main.querySelectorAll('*')].filter(e => e.checkVisibility() && e.getBoundingClientRect().right > wide + 1 && !scrolls(e)).map(e => e.outerHTML.slice(0, 80)),
        small: [...document.querySelectorAll('button, summary, .top a:not(.skip), .keys a, input')].filter(e => e.checkVisibility() && Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height) < 44).map(e => e.outerHTML.slice(0, 80)),
        opener: document.querySelector('.opener')!.checkVisibility(), side: document.querySelector('.side')!.checkVisibility(),
      };
    });
    expect(at, path).toEqual({ page: width, over: [], small: [], opener: width < 1000, side: width >= 1000 });
  }
});

// a test for each page: the site grows with each part, and all pages in one test ran out of its time
for (const scheme of ['light', 'dark'] as const) for (const path of [...PAGES, 'make-your-kit', 'parts/tabs', 'parts/handpan', 'parts/button']) test(`axe finds nothing, ${scheme}: ${path}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${SITE}${path}.html`);
    expect(await axe(page), `${path} at ${width}`).toEqual([]);
  }
});
for (const scheme of ['light', 'dark'] as const) test(`axe finds nothing, ${scheme}: the search`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: scheme });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${SITE}parts/button.html`);
  await page.locator('#query').fill('tabs');
  await expect(page.locator('#results a').first()).toBeVisible();
  expect(await axe(page), 'the search').toEqual([]);
});

// ---- an example is a guest in the page ----
test('an example keeps what it stores under names of its own, in the page of its part and alone', async ({ page }) => {
  await page.goto(SITE); await page.evaluate(() => { localStorage.clear(); for (const key of ['theme', 'last', 'text']) localStorage.setItem(key, 'of the site'); });
  const of = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  for (const [file, use, seen] of [
    ['theme.kept', async () => page.locator('#mode').click(), async () => page.locator('html').getAttribute('data-theme')],
    ['continue.course', async () => page.getByRole('link', { name: '2 The river' }).first().click(), async () => page.locator('[data-el="words"]').textContent()],
    ['reader.three-steps', async () => page.getByRole('link', { name: 'Next: the river' }).click(), async () => page.locator('[data-el="number"]').first().textContent()],
  ] as const) {
    await page.goto(`${SITE}try/${file}.html`); await use(); await expect.poll(async () => Object.keys(await of()).length, file).toBeGreaterThan(3);
    const now = await seen(), kept = await of();
    expect([kept.theme, kept.last, kept.text], file).toEqual(['of the site', 'of the site', 'of the site']);
    await page.goto(`${SITE}try/${file}.html`); await expect.poll(seen, `${file}: it finds its own again`).toBe(now);
    await page.evaluate(() => { for (const key of Object.keys(localStorage)) if (!['theme', 'last', 'text'].includes(key)) delete localStorage[key]; });
  }
});
for (const [part, file, name] of [['contents', 'contents.on-this-page', 'Draw it'], ['reader', 'reader.three-steps', 'Next: the river'], ['continue', 'continue.course', '2 The river']] as const) test(`a link in the example of ${part} does not move the page round it`, async ({ page }) => {
  await page.goto(`${SITE}parts/${part}.html`);
  const frame = page.locator(`iframe[src$="${file}.html"]`), link = frame.contentFrame().getByRole('link', { name, exact: true }).last();
  await frame.evaluate(f => f.scrollIntoView({ block: 'center', behavior: 'instant' })); await link.waitFor(); await drawnAfter(page, 400);
  await frame.evaluate(f => f.scrollIntoView({ block: 'center', behavior: 'instant' })); await drawnAfter(page, 100);
  await link.evaluate((a: HTMLElement) => { const top = parent as any; top.moved = 0; top.from = top.scrollY; a.click(); const look = () => { top.moved = Math.max(top.moved, Math.abs(top.scrollY - top.from)); requestAnimationFrame(look); }; requestAnimationFrame(look); }); // the last word of each frame before it is drawn
  await drawnAfter(page, 400);
  expect(await page.evaluate(() => (window as any).moved), 'px, in any frame that was drawn').toBeLessThanOrEqual(1);
});

// ---- at the root of an address of its own ----------------------------------------------------------------------------------------------------
test('a wrong address in any folder gives the page that says so, and each way from it is good', async ({ browser }) => {
  // as GitHub Pages: the folder at the root, and 404.html for all that is not there
  const pages = createServer((q, r) => { const path = decodeURIComponent(q.url!.split('?')[0]).slice(1) || 'index.html', there = existsSync(join(OUT, path)), file = there ? path : '404.html'; r.writeHead(there ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(join(OUT, file))); });
  await new Promise<void>(done => pages.listen(0, '127.0.0.1', done));
  const at = `http://127.0.0.1:${(pages.address() as { port: number }).port}/`;
  try {
    for (const colorScheme of ['light', 'dark'] as const) for (const width of [390, 1024, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme }), page = await context.newPage(), wrong: string[] = [];
      page.on('pageerror', e => wrong.push(String(e))); page.on('response', r => { if (r.status() !== 200 && r.url() !== `${at}no/such/page.html`) wrong.push(r.url()); });
      expect((await page.goto(`${at}no/such/page.html`))!.status()).toBe(404);
      await expect(page.locator('h1')).toHaveText('There is no page at this address');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await axe(page)).toEqual([]);
      const ways = await page.locator('a[href^="/"]').evaluateAll(all => [...new Set(all.map(a => (a as HTMLAnchorElement).href.split('#')[0]))]);
      expect(ways.length).toBeGreaterThan(50);
      expect((await Promise.all(ways.map(async way => [way, (await page.request.get(way)).status()]))).filter(([, status]) => status !== 200)).toEqual([]);
      await page.locator('#query').click(); await page.keyboard.type('tabs'); await page.locator('#results a').first().click();
      await expect(page).toHaveURL(url => `${url.origin}${url.pathname}` === `${at}parts/tabs.html`); await expect(page.locator('h1')).toHaveText('Tabs');
      expect(wrong).toEqual([]);
      await context.close();
    }
  } finally { pages.close(); }
});

// ---- what it costs ---------------------------------------------------------------------------------------------------------------------------
test('the weight of a page before a person scrolls', async ({ page }) => {
  const kB = async (path: string) => {
    let sum = 0;
    const add = (r: any) => { if (r.url().startsWith(SITE)) { const file = r.url().slice(SITE.length).split('?')[0] || 'index.html', body = readFileSync(join(OUT, file)); sum += extname(file) === '.woff2' ? body.length : gzipSync(body).length; } };
    page.on('request', add);
    await page.goto(`${SITE}${path}`, { waitUntil: 'networkidle' });
    page.off('request', add);
    return Math.round(sum / 1000);
  };
  const cost = { words: await kB('foundations.html'), standard: await kB('parts/tabs.html'), instrument: await kB('parts/handpan.html'), first: await kB('') };
  test.info().annotations.push({ type: 'kB', description: JSON.stringify(cost) });
  console.log('kB with gzip', cost);
  expect(cost.words).toBeLessThan(30);
  expect(cost.standard).toBeLessThan(90);
  // one script has all instruments of the board
  const most = 90 + 8 * json(fileURLToPath(new URL('../gallery/board.json', import.meta.url))).instruments.length;
  expect(cost.instrument).toBeLessThan(most);
  expect(cost.first).toBeLessThan(most);
});
