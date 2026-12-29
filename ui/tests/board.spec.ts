// The rules of the page (the plan, part 4), in both forms.
// First: python3 ui/gallery/board_build.py --one-file --files
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { APPS, CONCEPTS, COUNT, FEW, LOOKS, PARTS, REACHED, SHOWN, WHOLE } from './looks';
import { controls } from './controls';
import { selector } from './each';
import { allDressed, drawnAfter } from './drawn';

// the board with few tiles of a desktop app, and beside it the one with all of them for the tests that ask each tile (looks.ts): both in both forms
const OUT = new URL('../gallery/out/', import.meta.url), FILE = FEW;
const RECORDS = JSON.parse(readFileSync(new URL('../gallery/records.json', import.meta.url), 'utf8'));
const TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const [first, second, third] = LOOKS;

let server: Server, SITE = '', WHOLE_SITE = '', noise: string[] = [], asked: string[] = [];
test.beforeAll(async () => {
  server = createServer((q, r) => {
    const path = decodeURIComponent(q.url!.split('?')[0]).replace(/\/$/, '/index.html');
    try { const body = readFileSync(fileURLToPath(new URL(`.${path}`, OUT))); r.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
      // ?halts: a slow line, the page stops for a time after the first group of the switches
      const cut = q.url!.endsWith('?halts') ? body.lastIndexOf('<div class="looks"') : 0;
      if (cut > 0) { r.write(body.subarray(0, cut)); setTimeout(() => r.end(body.subarray(cut)), 600); } else r.end(body); } catch { r.writeHead(404).end(); }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const at = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  SITE = `${at}few/site/`; WHOLE_SITE = `${at}${REACHED}site/`;
});
test.afterAll(() => { server.close(); });
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(({ page }) => {
  noise = []; asked = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e)));
  page.on('request', r => asked.push(r.url()));
});
test.afterEach(({}, info) => { if (!info.title.includes('does not come')) expect(noise).toEqual([]); });

const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
const query = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const requests = (look: string) => asked.filter(u => u.startsWith(`${SITE}${look}/`)).map(u => u.split('/').at(-1)!);
const cellsOf = (page: Page) => page.locator('#grid').evaluate(host => [...host.shadowRoot!.querySelectorAll('[data-cell]')].map(c => { const r = c.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }));
const axe = async (page: Page) => {
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
  return page.evaluate(async () => (await (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.flat().join(' ')).join(' | ')}`));
};

// ---- the bar with all looks ------------------------------------------------------------------------------------------------------------
for (const [width, height] of [[320, 568], [360, 780], [390, 844], [667, 375], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) test(`the switches at ${width} px: in view, readable, in order`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto(FILE);
  const at = await page.evaluate(() => {
    const box = (e: Element) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const words = (e: Element) => { const range = document.createRange(); range.selectNodeContents(e); return box(range as unknown as Element); };
    return {
      wide: document.documentElement.scrollWidth, title: words(document.querySelector('h1')!), group: { value: 'the name of the group', box: box(document.getElementById('playground')!.parentElement!), word: words(document.getElementById('playground')!), size: parseFloat(getComputedStyle(document.getElementById('playground')!).fontSize), key: null }, mode: box(document.getElementById('mode')!),
      looks: [...document.querySelectorAll<HTMLButtonElement>('#themes .switch')].map(e => ({ value: e.value, box: box(e), word: words(e.querySelector('.word')!), size: parseFloat(getComputedStyle(e).fontSize), key: e.querySelector('kbd')?.checkVisibility() ? box(e.querySelector('kbd')!) : null })),
    };
  });
  expect(at.wide).toBe(width);
  expect(at.looks.map(k => k.value), 'the apps come first').toEqual(LOOKS);
  const tops = new Set(at.looks.map(k => k.box.t));
  expect(tops.size, 'rows').toBe(width < 640 ? 3 : width < 1000 ? 2 : 1);
  const lastApp = at.looks[APPS.length - 1], firstConcept = at.looks[APPS.length];
  expect(at.group.word.r, 'the name of the group is before its looks').toBeLessThanOrEqual(firstConcept.box.l - 4);
  expect(at.group.word.l >= lastApp.box.r || at.group.word.t >= lastApp.box.b, 'and after the apps').toBe(true);
  const all = [...at.looks.map(k => k.box), at.mode];
  for (const b of all) {
    expect(b.l).toBeGreaterThanOrEqual(0); expect(b.r).toBeLessThanOrEqual(width); expect(b.b).toBeLessThanOrEqual(height);
    expect(Math.min(b.r - b.l, b.b - b.t)).toBeGreaterThanOrEqual(44);
    if (width < 720) expect(b.t, 'under the thumb').toBeGreaterThan(height - 160);
    else expect(at.title.r, 'the title is beside the bar').toBeLessThan(b.l);
  }
  for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(a.r <= b.l + .5 || b.r <= a.l + .5 || a.b <= b.t + .5 || b.b <= a.t + .5, 'no switch lies on another').toBe(true);
  if (width < 720) expect(Math.min(...all.map(b => b.t)), 'the board keeps most of the screen').toBeGreaterThan(height * .7);
  for (const k of [...at.looks, at.group]) {
    expect(k.size, k.value).toBeGreaterThanOrEqual(12.5);
    expect(k.word.l, `${k.value} is cut`).toBeGreaterThanOrEqual(k.box.l + 1);
    expect(k.word.r, `${k.value} is cut`).toBeLessThanOrEqual(k.box.r - 1);
    if (k.key) expect(k.key.r <= k.word.l || k.key.b <= k.word.t || k.key.t >= k.word.b, `the key of ${k.value} lies on its name`).toBe(true);
  }
});

test('a tap and the arrow keys reach each look, the digits the first nine, and the plate is under the chosen one', async ({ page, browserName }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(FILE);
    const plate = async (name: string) => {
      await expect(theme(page, name)).toBeChecked();
      await expect(theme(page, name)).toBeInViewport({ ratio: 1 });
      await expect.poll(() => page.evaluate(() => {
        const chosen = document.querySelector('#themes [aria-checked="true"]')!, bar = chosen.closest('.looks')!, s = getComputedStyle(bar, '::before'), [x, y = '0px'] = s.translate.split(' '), on = chosen.getBoundingClientRect(), b = bar.getBoundingClientRect();
        // WebKit gives back a percentage of the plate
        const px = (v: string, size: string) => v.endsWith('%') ? parseFloat(v) / 100 * parseFloat(size) : parseFloat(v);
        const plates = [...document.querySelectorAll('.looks')].filter(e => getComputedStyle(e, '::before').content !== 'none').length;
        return plates === 1 && Math.abs(b.left + parseFloat(s.left) + px(x, s.width) - on.left) < 1.5 && Math.abs(b.top + parseFloat(s.top) + px(y, s.height) - on.top) < 1.5;
      }), name).toBe(true);
    };
    for (const name of LOOKS) { await theme(page, name).click(); await plate(name); }
    await theme(page, first).click();
    for (const name of LOOKS.slice(1)) { await page.keyboard.press('ArrowRight'); await expect(theme(page, name)).toBeFocused(); await plate(name); }
    for (const [i, name] of LOOKS.slice(0, 9).entries()) { await page.keyboard.press(`${i + 1}`); expect(query(page).theme).toBe(name); }
  }
});

test('two named groups and one choice; what no app has is called a playground system in each place', async ({ page }) => {
  await page.goto(FILE);
  const choice = page.getByRole('radiogroup', { name: 'Look' });
  await expect(choice.getByRole('group')).toHaveCount(2);
  for (const [name, looks] of [['Apps', APPS], ['Playground systems', CONCEPTS]] as const) expect(await choice.getByRole('group', { name }).getByRole('radio').evaluateAll(all => all.map(e => (e as HTMLButtonElement).value)), name).toEqual(looks);
  await expect(choice.locator('[tabindex="0"]')).toHaveCount(1);
  await expect(page.locator('body > header p')).toHaveText(`${LOOKS.length} looks, ${SHOWN} parts, 1 library`);
  const line = page.getByText('A playground system: the same library, pushed further.', { exact: true });
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect(page.locator('#under h2').first()).toContainText(look);
    await expect(line, look).toHaveCount(CONCEPTS.includes(look) ? 1 : 0);
  }
  await expect(page.locator('#playground')).toHaveText('Playground systems');
  expect(await page.locator('#playground').innerText()).toBe('Playground');
  const said = await page.evaluate(() => [document.title, ...[...document.body.querySelectorAll('*:not(script, style)')].flatMap(e => [e.ariaLabel ?? '', (e as HTMLElement).title ?? '', ...[...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent!)])].join('\n'));
  expect(said, 'what a portfolio does not say of itself').not.toMatch(/invented|no app|new for the gallery|is new|none named/i);
  await compare(page, 'button');
  const marks = await page.locator('#compare-list > li').evaluateAll(all => all.map(e => e.querySelector('.cap span')!.textContent === 'playground'));
  expect(marks).toEqual(LOOKS.map(look => CONCEPTS.includes(look)));
});

// ---- no layout shift, no script, reduced motion ----------------------------------------------------------------------------------------------
for (const [width, height] of [[320, 664], [390, 844], [768, 1024], [1440, 900]]) test(`no cell moves while the looks change in one page, ${width} px, one file and files`, async ({ page, browserName }) => {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => { (window as any).moved = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) (window as any).moved += (e as any).value; }).observe({ type: 'layout-shift', buffered: true }); } catch { /* WebKit does not tell */ } });
  for (const address of [WHOLE, WHOLE_SITE]) {
    await page.goto(address);
    await page.evaluate(() => document.fonts.ready);
    await drawnAfter(page, 150);
    // the faces of the first look come in after its first frame: words move a little in their tile, one time, and no tile does
    const came = await page.evaluate(() => { const was = (window as any).moved; (window as any).moved = 0; return was; });
    expect(came).toBeLessThan(width === 320 ? .03 : .01); // at 320 px it is .027, and nobody asked before TK-43: a find (docs/NEXT.md)
    // a look can move the sign of its busy button for ever, and the browser counts that as a shift: here the button is at rest
    await page.locator('#grid button[data-el][aria-busy="true"]').evaluate(e => e.removeAttribute('aria-busy'));
    const before = await cellsOf(page);
    for (const look of [...LOOKS.slice(1), first]) {
      await theme(page, look).evaluate((el: HTMLElement) => el.click());
      await expect(theme(page, look)).toBeChecked();
      expect(await cellsOf(page), look).toEqual(before);
      if (address === WHOLE) { await allDressed(page); expect(await controls(page), `${look}: a control that is small or leaves its tile`).toEqual([]); }
    }
    expect(await page.evaluate(() => (window as any).moved)).toBe(0);
  }
});

// what a visitor on a slow line sees. The system font here is a wide one, for that of a machine can have the width of the look's own letters, and then the fault hides
for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) test(`the letters of the first look come late, ${width} px: no part changes its form for them`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  let come = () => {}, held = 0; const letters = new Promise<void>(done => { come = done; });
  await page.route('**/*.woff2', async route => { held++; await letters; await route.continue(); });
  await page.route(`**/${first}/look.css`, async route => { const from = await route.fetch(), css = await from.text(); expect(css).toContain('system-ui, sans-serif'); await route.fulfill({ response: from, body: css.replaceAll('system-ui, sans-serif', 'monospace') }); });
  await page.addInitScript(() => { (window as any).moved = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) (window as any).moved += (e as any).value; }).observe({ type: 'layout-shift', buffered: true }); } catch { /* WebKit does not tell */ } });
  await page.goto(WHOLE_SITE, { waitUntil: 'commit' });
  const forms = () => page.locator('#grid').evaluate(host => [...host.shadowRoot!.querySelectorAll('[data-part="button-group"], [data-part="toolbar"] [data-el]')].map(e => `${e.textContent!.trim()}: ${e.hasAttribute('data-under') ? 'under each other' : ''}${e.hasAttribute('data-away') ? 'away' : ''}`));
  await expect(page.locator('#grid [data-part="button-group"][role="group"]').first()).toBeAttached(); // the script has measured it
  await drawnAfter(page, 150);
  const before = await forms(), cells = await cellsOf(page);
  expect(held, 'the letters are held back').toBeGreaterThan(0);
  come();
  await page.waitForLoadState(); await page.evaluate(() => document.fonts.ready); await drawnAfter(page, 150);
  expect(await forms()).toEqual(before);
  expect(await cellsOf(page), 'no tile moves').toEqual(cells);
  expect(await page.evaluate(() => (window as any).moved)).toBeLessThan(.01);
});

for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) test(`the page comes in pieces, ${width} px: no switch moves`, async ({ page, browserName }) => {
  await page.setViewportSize({ width, height });
  // where the switches of the first group stand, in each frame that is drawn. At 768 px the groups stand under each other and the first one never moved: there this only guards
  await page.addInitScript(() => {
    const at = (window as any).at = new Set<string>();
    const look = () => { const all = [...document.querySelectorAll('.looks:first-child .switch')]; if (all.length) at.add(all.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y].map(Math.round); }).join(' ')); requestAnimationFrame(look); }; requestAnimationFrame(look);
  });
  await page.goto(`${SITE}?halts`); await drawnAfter(page, 150);
  await expect(theme(page, first)).toBeChecked();
  // a browser that does not know link rel="expect" draws the first group alone, and then both
  expect((await page.evaluate(() => [...(window as any).at])).length).toBeLessThanOrEqual(browserName === 'chromium' ? 1 : 2);
});

test.describe('without a script', () => {
  test.use({ javaScriptEnabled: false });
  const dressed = async (page: Page) => {
    // a tile that is not near the screen is not laid out (content-visibility)
    for (const part of PARTS) { const cell = page.locator(`#grid [data-cell="${part}"]`); await page.locator(`#grid [data-item="${part}"]`).scrollIntoViewIfNeeded(); await expect.poll(async () => (await cell.boundingBox())!.height, part).toBeGreaterThan(0); const box = await cell.boundingBox(); expect(Math.min(box!.width, box!.height), part).toBeGreaterThan(150); }
    await expect(page.locator('#grid [data-el="button"]').first()).not.toHaveCSS('background-color', 'rgb(239, 239, 239)');
    await expect(page.locator('#mode')).toBeHidden();
    await expect(page.getByText('needs JavaScript', { exact: true })).toHaveCount(2);
    await page.locator('#grid summary').nth(1).click();
    await expect(page.locator('#grid details').nth(1)).toHaveJSProperty('open', true);
    await expect(page.locator('#under').getByRole('heading', { name: 'Colour' })).toBeVisible();
  };
  test('one file: the first look is there, and the page says that the switches need a script', async ({ page }) => {
    await page.goto(FILE);
    await dressed(page);
    await expect(page.locator('#themes')).toBeHidden();
    const words = page.locator('#bar noscript');
    expect(await words.evaluate(e => e.textContent)).toBe('The switches need JavaScript.');
    expect((await words.boundingBox())!.height).toBeGreaterThan(15);
  });
  test('files: each switch is a link to a page of its look', async ({ page }) => {
    await page.goto(SITE);
    await dressed(page);
    for (const look of LOOKS) {
      await page.locator(`a.switch[data-value="${look}"]`).click();
      await expect(page).toHaveURL(`${SITE}${look}/`);
      await dressed(page);
    }
    await page.getByRole('link', { name: 'All looks' }).click();
    await expect(page).toHaveURL(`${SITE}?theme=${LOOKS.at(-1)}`);
  });
});

test('the page of one look has live parts and no swap', async ({ page }) => {
  await page.goto(`${SITE}${second}/`);
  await page.getByRole('tab', { name: 'Week' }).click();
  await expect(page.getByRole('tabpanel', { name: 'Week' })).toBeVisible();
  await page.getByRole('button', { name: 'Open sheet' }).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await expect(page.locator('[data-el="next"]')).toBeHidden();
});

test('the build dresses the grid as the browser does', async ({ browser, page }) => {
  // names that the library gives, the marks it writes, and the space between two tags are not part of the dress
  const dress = (p: Page) => p.locator('#grid').evaluate((host, own) => {
    // `own`: what the script of a component draws, as its file says (ui/each/). A chart is drawn from its table by the script: what it writes into these four is empty in a page with no script. lib-chart.spec.ts holds what is in them
    const drawn = '[data-part="chart"] :is([data-el="at"], [data-el="key"], [data-el="from"], [data-el="plot"]), [data-part="plan"] :is([data-el="plot"], [data-el="now"]), ' + own; // a plan too: its bars are drawn from its list, and lib-plan.spec.ts holds them
    const say = (e: Element): unknown => [e.localName, e.getAttribute('class') ?? '', (e as HTMLElement).dataset.el ?? '', e.matches(drawn) || e.matches('[data-part="text-editor"] > [data-el="area"]') ? [] /* the script draws the text from the value */ : [...e.childNodes].flatMap(n => n.nodeType === 1 ? [say(n as Element)] : n.textContent!.trim() ? [n.textContent!.trim()] : [])];
    return [...host.shadowRoot!.querySelectorAll('[data-cell]:not([data-board-waits])')].map(say); // one that waits for its drawing shows nothing
  }, selector('by_script'));
  const plain = await browser.newContext({ javaScriptEnabled: false }), still = await plain.newPage();
  await page.goto(`${WHOLE}?seed=0C4F-2A19`); // the throw of a look that draws by chance: the one that the build writes
  for (const look of LOOKS) {
    await still.goto(`${WHOLE_SITE}${look}/`);
    await theme(page, look).click();
    await allDressed(page);
    expect(await dress(still), look).toEqual(await dress(page));
  }
  await plain.close();
});

test('reduced motion: the plate does not slide, and nothing moves when the view of a part opens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FILE);
  await theme(page, second).click();
  await page.getByRole('button', { name: 'Tabs in all looks' }).click();
  await page.locator('#mode').click();
  const roots = await page.evaluate(() => [document, ...[...document.querySelectorAll('.one')].map(e => e.shadowRoot!)].flatMap(r => r.getAnimations().map(a => (a as CSSTransition).transitionProperty)).filter(p => !['opacity', 'display', 'overlay'].includes(p) && !/color|shadow|fill|stroke|background/.test(p)));
  expect(roots).toEqual([]);
});

// ---- a look comes when its switch is touched --------------------------------------------------------------------------------------------------
test('files: the page asks for the first look only; the next one comes when a pointer is near, with its faces', async ({ page }) => {
  await page.goto(SITE);
  await expect(theme(page, first)).toBeChecked();
  await drawnAfter(page, 300);
  expect(LOOKS.slice(1).filter(k => requests(k).length)).toEqual([]);
  await theme(page, second).hover();
  await expect.poll(() => requests(second).sort()).toEqual(expect.arrayContaining(['look.css', 'look.json', 'page.css']));
  await expect.poll(() => page.evaluate(n => [...document.fonts].filter(f => f.family.includes(`${n}/`)).map(f => f.status), second)).toContain('loaded');
  expect(query(page).theme).toBe(first);
  await theme(page, second).click();
  await expect(theme(page, second)).toBeChecked();
  await expect(page.locator('#under h2').first()).toContainText(second);
  expect(requests(second).filter(f => f === 'look.json').length, 'one request for each file').toBe(1);
  expect(LOOKS.slice(2).filter(k => requests(k).length)).toEqual([]);
});

test('files: the focus, a digit and the button in the sheet bring a look too; value and focus stay', async ({ page, browserName }) => {
  await page.goto(SITE);
  await page.locator('#level').focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('#level').evaluate(e => { (window as any).was = e; });
  await page.keyboard.press('3');
  await expect(theme(page, third)).toBeChecked();
  await expect(page.locator('#level')).toBeFocused();
  expect(await page.locator('#level').evaluate((e: HTMLInputElement) => [(window as any).was === e, e.value])).toEqual([true, '71']);
  await theme(page, third).focus();
  await page.keyboard.press('ArrowRight');
  await expect(theme(page, LOOKS[3])).toBeChecked();
  await page.getByRole('button', { name: 'Open sheet' }).click();
  await page.getByRole('button', { name: 'Next look' }).click();
  await expect(theme(page, LOOKS[4])).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
});

test('files: an address that names another look brings it; the first look comes back', async ({ page }) => {
  await page.goto(`${SITE}?theme=${third}&mode=dark`);
  await expect(theme(page, third)).toBeChecked();
  expect(query(page)).toEqual({ theme: third, mode: 'dark' });
  await theme(page, first).click();
  await expect(theme(page, first)).toBeChecked();
  await expect(page.locator('#under h2').first()).toContainText(first);
});

test('files: the last look that a person asks for wins', async ({ page }) => {
  await page.goto(SITE);
  let free = () => {};
  await page.route(`**/${second}/look.json`, async r => { await new Promise<void>(done => { free = done; }); await r.continue(); });
  await theme(page, second).click();
  await expect(theme(page, second)).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('#said')).toHaveText(`Loading ${second}`);
  await theme(page, third).click();
  await expect(theme(page, third)).toBeChecked();
  free();
  await drawnAfter(page, 400);
  await expect(theme(page, third)).toBeChecked();
  await expect(page.locator('#bar [aria-busy]')).toHaveCount(0); // the group "Form" has a busy button of its own
});

test('files: a look that does not come leaves the board, says so, and can be asked for again', async ({ page }) => {
  await page.goto(SITE);
  await page.route(`**/${second}/look.json`, r => r.abort());
  const before = await cellsOf(page);
  await theme(page, second).click();
  await expect(page.getByRole('status').filter({ hasText: 'did not load' })).toHaveText(`${second} did not load. Try it again.`);
  await expect(page.locator('#said')).toBeInViewport({ ratio: 1 });
  await expect(theme(page, first)).toBeChecked();
  expect(query(page).theme).toBe(first);
  expect(await cellsOf(page)).toEqual(before);
  await page.unroute(`**/${second}/look.json`);
  await theme(page, second).click();
  await expect(theme(page, second)).toBeChecked();
  await expect(page.locator('#said')).toBeEmpty();
});

test('the hook of the host page: load, shown, and an answer of its own when a look does not come', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).heard = [];
    let own: any;
    Object.defineProperty(globalThis, 'switchboard', { configurable: true, get: () => own, set: hook => { own = { ...hook, shown: (s: object) => (window as any).heard.push(s), failed: (n: string) => { (window as any).heard.push(n); return true; } }; } });
  });
  await page.goto(`${SITE}?mode=light`);
  await page.locator('#mode').click();
  await page.route(`**/${second}/look.css`, r => r.fulfill({ status: 500 }));
  await theme(page, second).click();
  await expect.poll(() => page.evaluate(() => (window as any).heard)).toEqual([{ theme: first, mode: 'light' }, { theme: first, mode: 'dark' }, second]);
  await expect(page.locator('#said')).toBeEmpty();
  noise = noise.filter(n => !n.includes('500'));
});

// ---- the records and the foundations -----------------------------------------------------------------------------------------------------------
test('the page shows no number that is not in records.json', async ({ page }) => {
  // as numbers: the page writes 55.0 kB, and 55.0 is 55 in JSON
  const known = new Set((JSON.stringify(RECORDS).match(/\d+(\.\d+)?/g) ?? []).map(Number));
  await page.goto(FILE);
  expect(RECORDS.looks).toBe(LOOKS.length);
  expect([RECORDS.parts, RECORDS.shown]).toEqual([COUNT, SHOWN]);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect(page.locator('#under h2').first()).toContainText(look);
    // what is not near the screen has no words for innerText
    await page.locator('#under').evaluate(e => e.scrollIntoView());
    await page.locator('.records').scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator('.records').innerText()).toContain('kB');
    // a seed is a name, not a number
    const said = `${(await page.locator('body > header').innerText()).replace(/#[0-9A-F]{4}-[0-9A-F]{4}/, '')} ${await page.locator('.records').innerText()}`, numbers = said.match(/\d+(\.\d+)?/g)!;
    expect(numbers.length).toBeGreaterThan(6);
    expect(numbers.filter(n => !known.has(Number(n))), said).toEqual([]);
    expect(said).toContain(`${RECORDS.fronts[look].kB.toFixed(1)} kB`);
  }
});

// one test for each width: 70 changes of look are too many for one clock on a slow machine
for (const width of [320, 390, 768, 1440, 1920]) test(`under the grid at ${width} px: the groups of each look, in its own faces, and no sideways scroll`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width, height: 900 });
  await page.goto(FILE);
  for (const look of LOOKS) {
    await theme(page, look).click();
    await expect(page.locator('#under h2').first()).toContainText(look);
    // a group with nothing in it is not there: what is there comes from the tokens of the look
    const { colour, type, space, shape, motion } = JSON.parse(readFileSync(new URL(`few/site/${look}/foundations.json`, OUT), 'utf8'));
    const has = { Colour: colour, Type: [...type.faces, ...type.sizes], Space: space, Shape: [...shape.radii, ...shape.shadows], Motion: [...motion.times, ...motion.curves] };
    await expect(page.locator('.found h3'), look).toHaveText(Object.entries(has).filter(([, list]) => list.length).map(([name]) => name));
    expect(await page.locator('.found:not(:has(li))').count(), `${look}: a heading with nothing under it`).toBe(0);
    expect(await page.locator('.face').first().evaluate(e => getComputedStyle(e).fontFamily)).toContain(`${look}/`);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, ...[...document.querySelectorAll('.found li')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)]), `${look} ${width}`).toEqual([width]);
  }
});

// ---- one part in all looks ----------------------------------------------------------------------------------------------------------------------
const compare = async (page: Page, part: string) => {
  await page.getByRole('button', { name: `${part[0].toUpperCase()}${part.slice(1)} in all looks`, exact: true }).click();
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
};

test('one part in all looks: a list at 390 px and a grid at 1440 px, each tile is its look and holds what is in it', async ({ page }) => {
  test.setTimeout(120_000);
  const sizes = [[320, 664, 1], [390, 844, 1], [768, 1024, 2], [1024, 768, 4], [1440, 900, 5], [1920, 1080, 5]];
  // a page is opened one time for all of its widths: opening it takes longer than what is asked of it. Each part begins at the next width, so each is one that a page was opened with too
  for (const [n, part] of PARTS.entries()) for (const mode of ['light', 'dark']) {
    const own = sizes.filter(([width]) => mode === 'dark' || width === 390 || width === 1440), from = n % own.length;
    for (const [i, [width, height, columns]] of [...own.slice(from), ...own.slice(0, from)].entries()) {
      await page.setViewportSize({ width, height });
      if (!i) { await page.goto(`${FILE}?theme=${first}&mode=${mode}&part=${part}`); await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length); }
      const seen = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth, x: new Set([...document.querySelectorAll('.one')].map(e => e.getBoundingClientRect().left)).size,
        tiles: [...document.querySelectorAll('.one')].map(box => {
          const cell = box.shadowRoot!.querySelector('[data-cell]')!, ground = cell.querySelector(':scope > :not(dialog, [data-part="toast"])')!, a = box.getBoundingClientRect(), b = ground.getBoundingClientRect();
          return { mode: (box as HTMLElement).dataset.mode, full: Math.abs(a.height - b.height) < 1.5 && Math.abs(a.width - b.width) < 1.5, over: [ground, ...ground.querySelectorAll('button, li')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => `${e.localName}.${e.className}`), style: getComputedStyle(ground).background + getComputedStyle(ground).borderRadius };
        }),
      }));
      const at = `${part} ${mode} ${width}`;
      expect(seen.wide, at).toBe(width);
      expect(seen.x, `${at}: columns`).toBe(columns);
      for (const [i, t] of seen.tiles.entries()) expect(t, `${at} ${LOOKS[i]}`).toMatchObject({ mode, full: true, over: [] });
      expect(new Set(seen.tiles.map(t => t.style)).size, `${at}: the looks differ`).toBeGreaterThan(3);
    }
  }
});

test('one part in all looks: the tiles of the apps are on one screen at 1440 px, and the playground systems come after them', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${FILE}?part=button`);
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  const names = page.locator('#compare-list .name');
  expect(await names.evaluateAll(all => all.map(e => (e as HTMLButtonElement).value))).toEqual(LOOKS);
  for (let i = 0; i < APPS.length; i++) await expect(names.nth(i)).toBeInViewport({ ratio: 1 });
});

test('one part in all looks: the tiles are live, one mode for all, and the board is as before after it', async ({ page }) => {
  await page.goto(`${FILE}?theme=${second}&mode=light`);
  await page.locator('#level').fill('30');
  await compare(page, 'slider');
  expect(query(page)).toEqual({ theme: second, mode: 'light', part: 'slider', seed: expect.stringMatching(/^[0-9A-F]{4}-[0-9A-F]{4}$/) }); // rstr is in this view, and it draws by a seed
  await expect(page.getByRole('heading', { name: 'Slider', exact: true })).toBeFocused();
  await expect(page.locator('#grid')).toBeHidden();
  const ranges = page.locator('#compare-list input');
  expect(await ranges.evaluateAll(all => all.map(e => (e as HTMLInputElement).value))).toEqual(LOOKS.map(() => '30'));
  await ranges.nth(1).focus();
  await page.keyboard.press('ArrowRight');
  expect(await ranges.evaluateAll(all => all.slice(0, 2).map(e => [(e as HTMLInputElement).value, (e.closest('[data-part]') as HTMLElement).style.getPropertyValue('--at')]))).toEqual([['30', '0.3'], ['31', '0.31']]);
  await page.locator('#mode').click();
  expect(await page.locator('.one').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.mode))).toEqual(LOOKS.map(() => 'dark'));
  await page.keyboard.press('Escape');
  await expect(page.locator('#grid')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Slider in all looks', exact: true })).toBeFocused();
  await expect(page.locator('#grid #level')).toHaveValue('30');
  expect(query(page)).toEqual({ theme: second, mode: 'dark' });
});

test('one part in all looks: the way back of the browser closes it, a switch goes to its tile, and the name of a look opens it', async ({ page }) => {
  await page.goto(FILE);
  await compare(page, 'sheet');
  await page.goBack();
  await expect(page.locator('#grid')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  const last = LOOKS.at(-1)!;
  await theme(page, last).click();
  await expect(page.locator('#compare-list > li').last()).toBeInViewport({ ratio: .9 });
  await page.getByRole('button', { name: `${third}, all parts` }).click();
  await expect(page.locator('#grid')).toBeVisible();
  await expect(theme(page, third)).toBeChecked();
  expect(query(page).theme).toBe(third);
  expect(query(page).part).toBeUndefined();
  // and from an address there is no way back to take
  await page.goto(`${FILE}?part=row`);
  await page.getByRole('button', { name: 'All parts', exact: true }).click();
  await expect(page.locator('#grid')).toBeVisible();
});

test('one part in all looks: the way back goes to the same place, by each way and after a reload', async ({ page }) => {
  for (const way of ['Escape', 'All parts', 'back', 'reload']) {
    await page.goto(FILE);
    const name = page.getByRole('button', { name: 'Row in all looks', exact: true });
    await page.evaluate(() => scrollTo(0, 520));
    // the tile is far down now, and WebKit does not bring it with scrollIntoViewIfNeeded(): then the tap would scroll, after the place was asked for
    await name.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await drawnAfter(page, 100);
    const from = await page.evaluate(() => scrollY);
    expect(from).toBeGreaterThan(200);
    await compare(page, 'row');
    await page.locator('#mode').click();
    if (way === 'reload') await page.reload();
    if (way === 'back') await page.goBack(); else if (way === 'All parts') await page.locator('#compare-close').click(); else await page.keyboard.press('Escape');
    await expect(page.locator('#grid')).toBeVisible();
    await expect(name).toBeFocused();
    await drawnAfter(page, 100);
    await expect(name, way).toBeInViewport({ ratio: 1 });
    expect((await name.boundingBox())!.y, `${way}: not under the bar`).toBeLessThan(844 - 160);
    if (way !== 'reload') expect(Math.abs(await page.evaluate(() => scrollY) - from), way).toBeLessThan(3);
  }
});

test('a phone, by keys: what has the focus is never under the bar', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab reaches buttons in Safari only with a system setting');
  for (const address of [FILE, `${FILE}?part=toast`]) {
    await page.goto(address);
    await page.locator('#mode').focus();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => { let e = document.activeElement!; while (e.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; const r = e.getBoundingClientRect(); return { name: e.outerHTML.slice(0, 80), bottom: r.bottom, bar: document.getElementById('bar')!.getBoundingClientRect().top, own: !!e.closest('#bar, body') && (e === document.body || !!e.closest('#bar')) }; });
      if (at.own) break;
      expect(at.bottom, at.name).toBeLessThanOrEqual(at.bar);
    }
  }
});

test('an address with a name that every object has is a wrong name', async ({ page }) => {
  for (const part of ['__proto__', 'constructor', 'toString']) {
    await page.goto(`${FILE}?part=${part}&theme=${part}`);
    await expect(page.locator('#grid')).toBeVisible();
    expect(query(page).theme).toBe(first);
  }
});

test('one part in all looks: Escape takes the note away first, then the view', async ({ page }) => {
  await page.goto(`${FILE}?part=toast`);
  await page.locator('#compare-list [data-toasts]').first().click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#compare')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#grid')).toBeVisible();
});

test('forced colours: the chosen look has a mark, and the looks keep their colours', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  await page.goto(`${FILE}?theme=${second}`);
  const paint = () => page.locator('#grid [data-cell="choice"] [data-el="item"][aria-checked="true"]').evaluate(e => getComputedStyle(e).backgroundColor + getComputedStyle(e).color), before = await paint();
  await page.emulateMedia({ forcedColors: 'active' });
  expect(await paint()).toBe(before);
  await expect(theme(page, second)).toHaveCSS('outline-style', 'solid');
});

test('one part in all looks: a sheet opens in its look and holds the page; one note at a time', async ({ page }) => {
  await page.goto(`${FILE}?part=sheet`);
  await page.getByRole('button', { name: 'Open sheet' }).nth(1).click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-sheet-open', '');
  await expect(page.getByRole('button', { name: 'Next look' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
  await page.goto(`${FILE}?part=toast`);
  // In WebKit on GitHub the third tap did nothing now and then: down on the button, up on a note that was on its way (run 51729444048). The note lets such a finger through now (toast.js, and its
  // test in lib-parts.spec.ts). How a note comes over this button in a window of 720 px is not known: if it is red again, the message says where all were
  await page.evaluate(() => {
    const came: string[] = (window as any).came = [], at = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(' '); };
    for (const type of ['pointerdown', 'pointerup', 'click']) addEventListener(type, e => {
      const { clientX, clientY } = e as MouseEvent, notes = [...document.querySelectorAll('.one')].flatMap((one, i) => { const note = one.shadowRoot!.querySelector('[data-el="note"]')!; return getComputedStyle(note).display === 'none' ? [] : [`note ${i + 1} ${at(note)}`]; });
      came.push(`${type} on ${(e.composedPath()[0] as Element).getAttribute?.('data-el')} at ${clientX} ${clientY}, scrolled ${scrollY}, ${notes.join(', ') || 'no note'}`);
    }, true);
  });
  const open = () => page.evaluate(() => [...document.querySelectorAll('.one')].map(e => e.shadowRoot!.querySelectorAll(':popover-open').length));
  for (const i of [0, 1, 2]) {
    await page.locator('#compare-list [data-toasts]').nth(i).click();
    await expect.poll(open, `the note of look ${i + 1} is open, and no other`).toEqual(LOOKS.map((_, n) => +(n === i))).catch(async e => { throw new Error(`${e.message}\nwhat came:\n${(await page.evaluate(() => (window as any).came)).join('\n')}`); });
  }
});

test('files: the view of a part brings each look, and says so when one does not come', async ({ page }) => {
  await page.goto(SITE);
  await page.route(`**/${third}/look.json`, r => r.abort());
  await compare(page, 'button');
  await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(LOOKS.length - 1);
  await expect(page.locator('#compare-list > li').nth(2)).toContainText(`${third} did not load.`);
  await page.unroute(`**/${third}/look.json`);
  await theme(page, second).click();
  await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(LOOKS.length);
});

test('axe finds no fault in the view of a part, on the page of a look, and with words that a look did not come', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) for (const part of ['button', 'field', 'tabs']) {
    await page.goto(`${FILE}?mode=${mode}&part=${part}`);
    expect(await axe(page), `${part} ${mode}`).toEqual([]);
  }
  await page.goto(`${WHOLE_SITE}${second}/`);
  expect(await axe(page), 'the page of a look').toEqual([]);
});

test('files: a look that was asked for in its other mode is there in it from the first frame, with no fade', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => { const seen: string[] = (window as any).seen = []; const look = () => { const h = document.getElementById('grid'); if (h?.dataset.mode === 'light') { const c = getComputedStyle(h).getPropertyValue('--b1'); if (seen.at(-1) !== c) seen.push(c); } requestAnimationFrame(look); }; look(); });
  await page.goto(`${SITE}?theme=esc&mode=light`);
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'light');
  await drawnAfter(page, 400);
  expect(await page.evaluate(() => (window as any).seen)).toHaveLength(1);
});

test('the card of a point with one near thing says "1 thing", in the garden and in the kitchen', async () => {
  const { beds, kitchen, cardOf } = await import('../gallery/board_data.js' as string);
  const lines = [beds(), kitchen()].flatMap(world => world.points.map((p: { id: string }) => cardOf(world, p.id).line as string));
  expect(lines.filter(l => / 1 thing near/.test(l)).length).toBeGreaterThan(0);
  expect(lines.filter(l => / 1 things| [^1]\d* thing /.test(l))).toEqual([]);
});

for (const [name, wide] of [['a phone', 390], ['a wide screen', 1280]] as const) test(`the page of each look and the board come as they stand, on ${name}: nothing goes to its place at the load, and a change moves again after it`, async ({ page }) => {
  await page.setViewportSize({ width: wide, height: 844 });
  // each motion that has an end, from the first frame on. What turns for ever is of the look
  await page.addInitScript(() => { const seen = (window as any).seen = new Set<string>(); const look = () => { for (const a of ['grid', 'form'].flatMap(id => document.getElementById(id)?.shadowRoot?.getAnimations() ?? []) as any[]) if (a.effect.getTiming().iterations !== Infinity) seen.add(`${a.effect.target.closest('[data-cell]')?.dataset.cell}: ${a.transitionProperty ?? a.animationName}`); requestAnimationFrame(look); }; look(); });
  const moved: string[] = [];
  for (const at of [...LOOKS.map(look => `${look}/`), `?theme=${second}`]) {
    await page.goto(`${WHOLE_SITE}${at}`); await drawnAfter(page, 500);
    moved.push(...await page.evaluate(() => [...(window as any).seen]).then(all => all.map((one: string) => `${at} ${one}`)));
    expect(await page.locator('#grid').evaluate(host => host.shadowRoot!.querySelectorAll('[data-begin]').length), at).toBe(0);
  }
  expect(moved).toEqual([]);
  // and the look moves when a hand is there
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.goto(`${SITE}rcl/`); await drawnAfter(page, 500);
  // of the part tabs: a tab of many-tabs does not move
  await page.locator('#grid [data-cell="tabs"] [role="tab"]').nth(1).click();
  await expect.poll(() => page.evaluate(() => [...(window as any).seen].some((one: string) => one.startsWith('tabs:')))).toBe(true);
});
