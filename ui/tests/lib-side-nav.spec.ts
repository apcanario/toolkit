// The main menu at the side on the bare markup: in full, as a rail, over the page; the current page is marked in each of them.
// Read: www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const row = (name: string) => `<span data-el="sign" aria-hidden="true">*</span><span data-el="words">${name}</span>`, link = (name: string, more = '') => `<li data-el="entry"><a data-el="link" href="#${name}"${more}>${row(name)}</a></li>`;
const group = (name: string, links: string[], on = false, current = '') => `<li data-el="group"><button type="button" data-el="head" id="h-${name}" aria-expanded="${on}">${row(name)}</button><div data-el="body" id="b-${name}"><p data-el="title">The ${name}</p><ul data-el="list">${links.map(l => `<li data-el="entry"><a data-el="link" href="#${l}"${l === current ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></div></li>`;
const nav = (more = '', current = 'Groups') => `<button type="button" data-el="opener" id="o" popovertarget="menu" data-away>Menu</button>
<div id="frame"><nav data-part="side-nav" data-el="side-nav" id="menu" aria-label="Main" data-side="(min-width: 700px)"${more}><button type="button" data-el="rail" id="r" aria-expanded="true">${row('Menu')}</button><button type="button" data-el="close" id="x">Close</button>
<ul data-el="list">${link('Today')}${group('Customers', ['All', 'Groups'], false, current)}${group('Reports', ['Month', 'Unpaid'], true)}${link('Settings')}</ul></nav>
<main id="page"><h1>Groups</h1><button type="button" id="first">First</button><p style="height: 2000px">Long</p></main></div>`;
const NAV = nav(), CSS = '#frame { display: grid; grid-template-columns: auto minmax(0, 1fr) } @media (max-width: 699px) { #frame { grid-template-columns: minmax(0, 1fr) } } #menu { background: #fff } #menu:not([data-rail]) { width: 200px } #menu a, #menu button { display: flex; min-height: 28px; min-width: 24px } h1 { margin: 0 }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.textContent.replace('*', '').trim(); });
const box = (page: Page, s: string) => page.locator(s).evaluate(e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }; });
const marked = (page: Page) => page.locator('#menu [aria-current]').evaluateAll(all => all.map(e => `${e.id || e.textContent}: ${e.getAttribute('aria-current')}`));

/** Opens the menu over the page, and waits until the browser has told of it: the menu is seen at once, and the event `toggle`, with which the focus goes into it, is a later task, on a slow machine by a frame or two. */
const opens = async (page: Page) => {
  await page.evaluate(() => { const w = window as any; w.opened = new Promise<void>(done => w.one('#menu').addEventListener('toggle', (e: ToggleEvent) => { if (e.newState === 'open') setTimeout(done); })); });
  await page.locator('#o').click(); await page.evaluate(() => (window as any).opened);
};

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1440, height: 600 } });

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) test.describe(`${shadow ? 'in a shadow root' : 'in the document'}${dir && ', from right to left'}`, () => {
  test('right at 1440, 1024 and 390 px: in full, as a rail, over the page; the current page is marked in each', async ({ page }) => {
    await open(page, NAV, { shadow, dir, css: CSS }); const side = (r: { left: number; right: number }, px: number) => dir ? px - r.right : r.left;
    // in full: the closed group that has the page says it
    expect((await box(page, '#menu')).width).toBe(200); expect(side(await box(page, '#menu'), 1440)).toBe(0); await expect(page.locator('#o')).toBeHidden(); await expect(page.locator('#x')).toBeHidden(); expect(await marked(page)).toEqual(['h-Customers: true', 'Groups: page']); await expect(page.getByRole('link', { name: 'Groups' })).toHaveCount(0);
    await page.locator('#h-Customers').click(); await expect(page.locator('#h-Customers')).toHaveAttribute('aria-expanded', 'true'); await expect(page.getByRole('link', { name: 'Groups' })).toBeVisible(); expect(await marked(page), 'open: the link says it itself').toEqual(['Groups: page']); await expect(page.getByText('The Customers')).toBeHidden(); expect(await told(page)).toEqual([{ of: 'b-Customers', open: true }]);
    // the rail
    await wide(page, 1024); const full = await box(page, '#page'); await page.locator('#r').click(); expect(await told(page)).toEqual([{ of: 'menu', rail: true }]); await page.mouse.move(700, 500); await expect(page.locator('#r')).toHaveAttribute('aria-expanded', 'false'); const now = await box(page, '#menu'); expect(now.width).toBeLessThan(90); expect((await box(page, '#page')).width).toBeGreaterThan(full.width + 100); expect(await marked(page)).toEqual(['h-Customers: true', 'Groups: page']); await expect(page.getByRole('link', { name: 'Today' }), 'it keeps its name').toBeVisible(); await expect(page.locator('#h-Customers')).toHaveAttribute('aria-expanded', 'false'); await expect(page.locator('#h-Customers')).toHaveAccessibleName('Customers');
    await page.locator('#h-Customers').click(); await expect(page.locator('#b-Customers')).toBeVisible(); await expect(page.getByText('The Customers')).toBeVisible(); await expect(page.locator('#h-Customers')).toHaveAttribute('aria-expanded', 'true'); expect(await told(page)).toEqual([{ of: 'b-Customers', open: true }]);
    // the box is open at once and has its place in the frame after it, before the browser draws: ask after that frame
    await drawn(page); const head = await box(page, '#h-Customers'), out = await box(page, '#b-Customers'); if (dir) expect(out.right).toBeLessThanOrEqual(head.left); else expect(out.left).toBeGreaterThanOrEqual(head.right); expect(out.left).toBeGreaterThanOrEqual(0); expect(out.right).toBeLessThanOrEqual(1024); await page.keyboard.press('Escape'); await expect(page.locator('#b-Customers')).toBeHidden();
    // over the page: in full again, whatever it was
    await wide(page, 390); await expect(page.locator('#menu')).toBeHidden(); await expect(page.locator('#o')).toBeVisible(); expect((await box(page, '#page')).width).toBe(390); await told(page); await opens(page); await expect(page.locator('#o')).toHaveAttribute('aria-expanded', 'true'); expect(await told(page)).toEqual([{ of: 'menu', open: true }]);
    const over = await box(page, '#menu'); expect(side(over, 390)).toBe(0); expect(over.top).toBe(0); expect(over.bottom).toBe(600); expect(over.right - over.left).toBeLessThanOrEqual(336); await expect(page.locator('#r')).toBeHidden(); await expect(page.locator('#x')).toBeVisible(); await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible(); await expect(page.getByRole('link', { name: 'Groups' }), 'open before, open again').toBeVisible(); expect(await marked(page)).toEqual(['Groups: page']); expect(await at(page), 'the focus is on the page where one is').toBe('Groups');
    await wide(page, 1024); expect((await box(page, '#menu')).width, 'a rail again').toBeLessThan(90);
  });
});
for (const dir of ['', 'rtl']) test(`in the rail the first picture of the box of a group has it beside its head, by mouse and by key${dir && ', from right to left'}`, async ({ page }) => {
  // the observer says where the box is in each picture where it comes or goes, so a wrong first one is seen on a slow machine and on a fast one. late.config.ts has no word here: it holds the frame of the script back and not the picture
  for (const how of ['mouse', 'key']) {
    await open(page, nav(' data-rail'), { dir, css: CSS }); await page.evaluate(() => { const w = window as any; w.seen = []; new IntersectionObserver(all => { for (const { boundingClientRect: r } of all) if (r.width) w.seen.push({ left: r.left, right: r.right }); }).observe(w.one('#b-Customers')); }); await drawn(page);
    if (how === 'mouse') await page.locator('#h-Customers').click(); else { await page.locator('#h-Customers').focus(); await page.keyboard.press('Enter'); }
    await expect.poll(() => page.evaluate(() => (window as any).seen.length)).toBeGreaterThan(0); const [first] = await page.evaluate(() => (window as any).seen), head = await box(page, '#h-Customers');
    if (dir) expect(first.right, how).toBeLessThanOrEqual(head.left); else expect(first.left, how).toBeGreaterThanOrEqual(head.right);
  }
});
test('by key: Tab goes through all rows, Enter and Space open a group, the box in the rail has its links after its head, Escape gives the focus back', async ({ page }) => {
  await open(page, NAV, { css: CSS }); for (const want of ['r', 'Today', 'h-Customers', 'h-Reports', 'Month', 'Unpaid', 'Settings', 'first']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); }
  await page.locator('#h-Customers').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('All'); await page.locator('#h-Customers').focus(); await page.keyboard.press('Space'); await expect(page.locator('#b-Customers')).toBeHidden();
  await page.locator('#r').focus(); await page.keyboard.press('Space'); await expect(page.locator('#menu')).toHaveAttribute('data-rail', ''); expect(await at(page)).toBe('r');
  await page.locator('#h-Reports').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#b-Reports')).toBeVisible(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('Month'); await page.keyboard.press('Escape'); await expect(page.locator('#b-Reports')).toBeHidden(); expect(await at(page)).toBe('h-Reports');
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('Settings'); await expect(page.locator('#b-Reports'), 'the focus went on').toBeHidden();
  await page.locator('#r').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#h-Reports'), 'as it was before the rail').toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#h-Customers')).toHaveAttribute('aria-expanded', 'false'); await expect(page.getByRole('link', { name: 'Month' })).toBeVisible(); expect(await page.locator('#menu [popover], #menu [role], #menu [style], #menu [aria-labelledby], #menu [popovertarget], #menu [data-hangs]').count(), 'nothing of the rail is left').toBe(0);
});
test('in the rail the words of a row come with the mouse and with the keyboard, beside it, and not over the box of its group', async ({ page }) => {
  await open(page, nav(' data-rail'), { css: CSS }); const words = (name: string) => page.locator('#menu [role="tooltip"]', { hasText: name }); await expect(words('Today')).toBeHidden(); await page.getByRole('link', { name: 'Today' }).hover(); await expect(words('Today')).toBeVisible(); expect((await box(page, '#menu [role="tooltip"]:popover-open')).left).toBeGreaterThanOrEqual((await box(page, '#menu [href="#Today"]')).right);
  await page.mouse.move(700, 400); await expect(words('Today')).toBeHidden(); await page.keyboard.press('Tab'); await expect(words('Menu')).toBeVisible(); await page.keyboard.press('Tab'); await expect(words('Today')).toBeVisible(); await page.keyboard.press('Escape'); await expect(words('Today')).toBeHidden(); expect(await at(page)).toBe('Today');
  await page.keyboard.press('Tab'); await expect(words('Customers')).toBeVisible(); await page.keyboard.press('Enter'); await expect(page.locator('#b-Customers')).toBeVisible(); await expect(words('Customers')).toBeHidden(); await page.locator('#h-Customers').hover(); await drawnAfter(page, 700); await expect(words('Customers')).toBeHidden(); await expect(page.locator('#b-Customers')).toBeVisible();
  // in full there is no tooltip
  await page.locator('#r').click(); await expect(page.locator('#menu')).not.toHaveAttribute('data-rail'); await page.getByRole('link', { name: 'Today' }).hover(); await drawnAfter(page, 700); expect(await page.locator('#menu :popover-open').count()).toBe(0); await page.getByRole('link', { name: 'Today' }).focus(); await drawn(page); expect(await page.locator('#menu :popover-open').count()).toBe(0);
});
test('the state is kept: the app writes the rail before the start or later, hears each change, and can refuse', async ({ page }) => {
  await open(page, nav(' data-rail'), { css: CSS }); await expect(page.locator('#r')).toHaveAttribute('aria-expanded', 'false'); expect(await told(page), 'nobody pressed').toEqual([]); await page.evaluate(() => (window as any).one('#menu').removeAttribute('data-rail')); await drawn(page); await expect(page.locator('#r')).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#h-Reports'), 'open in the markup').toHaveAttribute('aria-expanded', 'true'); expect((await box(page, '#menu')).width).toBe(200);
  await page.evaluate(() => { (window as any).no = () => true; }); await page.locator('#r').click(); expect(await told(page)).toEqual([{ of: 'menu', rail: true }]); await expect(page.locator('#menu')).not.toHaveAttribute('data-rail'); await page.locator('#h-Reports').click(); expect(await told(page)).toEqual([{ of: 'b-Reports', open: false }]); await expect(page.locator('#h-Reports')).toHaveAttribute('aria-expanded', 'true');
  await wide(page, 390); await page.locator('#o').click(); await expect(page.locator('#menu')).toBeHidden(); await expect(page.locator('#o')).toHaveAttribute('aria-expanded', 'false');
});
for (const shadow of [false, true]) test(`over the page: Escape, the button, a click beside it, a link and a focus that goes on close it, and the focus goes back${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, NAV, { shadow, css: CSS }); await wide(page, 390); const menu = page.locator('#menu'), go = async () => { await opens(page); await expect(menu).toBeVisible(); await drawn(page); };
  await go(); expect(await at(page), 'the group is closed, so its head').toBe('h-Customers'); await page.keyboard.press('Escape'); await expect(menu).toBeHidden(); await expect.poll(() => at(page)).toBe('o'); await expect(page.locator('#o')).toHaveAttribute('aria-expanded', 'false');
  await go(); await page.locator('#x').click(); await expect(menu).toBeHidden(); expect(await at(page)).toBe('o'); await go(); await page.mouse.click(380, 300); await expect(menu).toBeHidden(); await expect.poll(() => at(page)).toBe('o');
  await go(); await page.locator('#h-Customers').click(); await expect(menu, 'a group folds in it').toBeVisible(); await page.getByRole('link', { name: 'All' }).click(); await expect(menu).toBeHidden(); expect(page.url()).toContain('#All');
  await page.evaluate(() => (window as any).one('#menu').addEventListener('click', (e: Event) => e.preventDefault())); await go(); await page.getByRole('link', { name: 'Settings' }).click(); await expect(menu, 'a router took the click').toBeHidden(); expect(page.url()).toContain('#All');
  await go(); await page.locator('#first').focus(); await expect(menu).toBeHidden(); expect(await at(page)).toBe('first');
});
test('when it becomes a rail with the focus on a link of an open group, the head of that group has it', async ({ page }) => {
  for (const shadow of [false, true]) { await open(page, NAV, { shadow, css: CSS }); await page.getByRole('link', { name: 'Month' }).focus(); await page.evaluate(() => (window as any).one('#menu').setAttribute('data-rail', '')); await drawn(page); expect(await at(page)).toBe('h-Reports'); }
});
test('when the width changes the focus stays with the menu, or with its button', async ({ page }) => {
  await open(page, NAV, { css: CSS }); await page.getByRole('link', { name: 'Settings' }).focus(); await wide(page, 390); expect(await at(page)).toBe('o'); await wide(page, 1440); expect(await at(page), 'the closed group of the page').toBe('h-Customers');
  await wide(page, 390); await page.locator('#o').click(); await page.getByRole('link', { name: 'Settings' }).focus(); await wide(page, 1440); expect(await at(page)).toBe('Settings'); await expect(page.locator('#menu')).toBeVisible(); await page.locator('#first').focus(); await wide(page, 390); expect(await at(page), 'a focus on the page stays').toBe('first');
});
test('an app that draws its pages itself moves the mark, and the head of a closed group follows; "false" is no page', async ({ page }) => {
  await open(page, NAV, { css: CSS }); const move = (to: string, value = 'page') => page.evaluate(([to, value]) => { for (const a of (window as any).root.querySelectorAll('#menu a')) if (a.getAttribute('href') === `#${to}`) a.setAttribute('aria-current', value); else a.removeAttribute('aria-current'); }, [to, value]);
  await move('Today'); await drawn(page); expect(await marked(page)).toEqual(['*Today: page']); await move('Unpaid'); await drawn(page); expect(await marked(page), 'its group is open').toEqual(['Unpaid: page']); await page.locator('#h-Reports').click(); expect(await marked(page)).toEqual(['h-Reports: true', 'Unpaid: page']); await move('Unpaid', 'false'); await drawn(page); expect(await marked(page)).toEqual(['Unpaid: false']);
});
test('in the rail a link in the box closes it, a click beside it too, and one box is open at a time', async ({ page }) => {
  await open(page, nav(' data-rail'), { css: CSS }); await page.locator('#h-Reports').click(); await page.getByRole('link', { name: 'Month' }).click(); await expect(page.locator('#b-Reports')).toBeHidden(); expect(page.url()).toContain('#Month'); expect(await at(page)).toBe('h-Reports');
  await page.locator('#h-Reports').click(); await page.locator('#h-Customers').click(); await expect(page.locator('#b-Customers')).toBeVisible(); await expect(page.locator('#b-Reports')).toBeHidden(); await page.locator('#h-Customers').click(); await expect(page.locator('#b-Customers'), 'the head closes it').toBeHidden(); await page.locator('#h-Customers').click(); await page.mouse.click(700, 500); await expect(page.locator('#b-Customers')).toBeHidden();
});
test('it stays in its place while the page scrolls, under what stands over it, and scrolls itself when it is long', async ({ page }) => {
  await open(page, NAV, { css: `${CSS} :root { --side-nav-top: 50px } #page { height: 3000px }` }); await page.evaluate(() => scrollTo(0, 900)); await drawn(page); const r = await box(page, '#menu'); expect(r.top).toBe(50); expect(r.bottom).toBe(600);
  await page.setViewportSize({ width: 1440, height: 160 }); await drawn(page); expect(await page.locator('#menu').evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true);
});
test('with no data-side it is never over the page; data-controlled: the library writes nothing', async ({ page }) => {
  await open(page, NAV.replace(' data-side="(min-width: 700px)"', ''), { css: CSS }); await wide(page, 390); await expect(page.locator('#menu')).toBeVisible(); await expect(page.locator('#o')).toBeHidden();
  await wide(page, 1440); await open(page, nav(' data-controlled data-rail'), { css: CSS }); const was = await page.locator('#menu').evaluate(e => e.outerHTML); await page.locator('#h-Reports').click(); await page.locator('#r').click(); await wide(page, 390); expect(await page.locator('#menu').evaluate(e => e.outerHTML)).toBe(was); expect(await told(page)).toEqual([{ of: 'b-Reports', open: false }, { of: 'menu', rail: false }]);
});
test('a menu, a row or a button that comes later is right too, and the style of the app stays', async ({ page }) => {
  await open(page, '<div id="later"></div>', { css: CSS }); await wide(page, 390); await page.evaluate(html => { (window as any).one('#later').innerHTML = html; }, NAV); await drawn(page); await expect(page.locator('#menu')).toBeHidden(); await expect(page.locator('#o')).toBeVisible();
  await page.evaluate(() => { const o = (window as any).one('#o'), copy = o.cloneNode(true); copy.id = 'o2'; copy.setAttribute('data-away', ''); o.after(copy); }); await drawn(page); await expect(page.locator('#o2')).toBeVisible(); await wide(page, 1440); await page.evaluate(html => { const nav = (window as any).one('#menu'); nav.toggleAttribute('data-rail', true); nav.querySelector('ul').insertAdjacentHTML('beforeend', html); }, link('Goods')); await drawn(page); await expect(page.getByRole('link', { name: 'Goods' })).toHaveAttribute('aria-labelledby', /.+/);
  await page.evaluate(() => { (window as any).one('#b-Reports').style.color = 'red'; }); await page.locator('#h-Reports').click(); await expect(page.locator('#b-Reports')).toBeVisible(); await page.locator('#r').click(); await expect(page.locator('#b-Reports')).toHaveAttribute('style', 'color: red;');
});
test('with no script the whole menu stands in the page', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 600 } })).newPage(); await open(page, NAV, { script: false, css: CSS }); for (const name of ['Today', 'Settings', 'Month']) await expect(page.getByRole('link', { name })).toBeVisible(); await expect(page.locator('#o')).toBeHidden(); await page.context().close();
});
test('axe finds nothing: in full, as a rail with a box, a tooltip, and over the page; the library changes nothing of the bare markup in full', async ({ page }) => {
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  await open(page, NAV, { css: CSS }); await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(1); expect(await faults()).toEqual([]); await page.locator('#r').click(); expect(await faults()).toEqual([]); await page.locator('#h-Customers').click(); expect(await faults(), 'the box').toEqual([]); await page.keyboard.press('Escape'); await page.keyboard.press('Shift+Tab'); await expect(page.locator('[role="tooltip"]:popover-open')).toHaveCount(1); expect(await faults(), 'the tooltip').toEqual([]); await wide(page, 390); await page.locator('#o').click(); expect(await faults(), 'over the page').toEqual([]);
  await wide(page, 1440); await open(page, `${bare('side-nav')}<main><h1>Page</h1></main>`); expect(await faults()).toEqual([]); expect(await page.locator('#menu').evaluate(e => e.outerHTML)).toBe(await page.evaluate(html => { const t = document.createElement('template'); t.innerHTML = html; return (t.content.firstElementChild as HTMLElement).outerHTML; }, bare('side-nav')));
});
test('rcl: in the rail the point of the current page and the arrow of its group do not touch, for a finger and dense, open and closed, light and dark, in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  for (const size of ['finger', 'dense']) for (const mode of ['light', 'dark']) for (const dir of ['ltr', 'rtl']) {
    await page.goto(new URL(`../../docs/plans/ar-18/side-crumbs.html?size=${size}&mode=${mode}&dir=${dir}&rail=1`, import.meta.url).href); const head = page.locator('#menu [data-el="head"][aria-current="true"]'); await expect(head).toBeVisible();
    for (const open of [false, true]) {
      if (open) await head.click(); await expect(head).toHaveAttribute('aria-expanded', String(open)); await drawn(page);
      // from its foot to its top: an arrow that is turned by a quarter is as high as it was wide
      const gap = await head.evaluate(e => { const at = (which: string) => { const s = getComputedStyle(e, which), [w, h, t] = [s.width, s.height, s.top].map(parseFloat), high = s.rotate === 'none' ? h : w; return { top: t + h / 2 - high / 2, foot: t + h / 2 + high / 2 }; }; return at('::after').top - at('::before').foot; });
      expect(gap, `${size}, ${mode}, ${dir}, ${open ? 'open' : 'closed'}`).toBeGreaterThanOrEqual(2);
    }
  }
});
