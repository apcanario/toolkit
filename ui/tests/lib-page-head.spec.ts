// The head of a page on the bare markup: the name, how it stands, and the actions, of which all but the first fold when they have no room.
// Read: atlassian.design/components/page-header/usage and www.w3.org/WAI/tutorials/page-structure/headings/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const act = (id: string, words: string, more = '') => `<button type="button" data-part="button" data-el="action" id="${id}" ${more}>${words}</button>`;
const HEAD = `<header data-part="page-head" data-el="page-head" id="head"><nav data-part="breadcrumbs" data-el="breadcrumbs" aria-label="Breadcrumb"><ol data-el="path"><li data-el="step"><a data-el="link" href="#all">Invoices</a></li></ol></nav>
<div data-el="words"><h1 data-el="title" id="title">Invoice 1042</h1><span data-part="state" data-el="state">Late</span><p data-el="about">1,240 €</p></div>
<div data-el="actions"><button type="button" data-part="button" data-el="main" id="main">Record payment</button><div data-el="fold" id="rest">${act('edit', 'Edit')}${act('again', 'Send again')}${act('copy', 'Make a copy')}</div><button type="button" data-el="open" id="more" popovertarget="rest" aria-expanded="false" data-away>More</button></div></header><button type="button" id="after">After</button>`;
const CSS = '#head { gap: 8px 24px } h1, p { margin: 0 } [data-el="actions"], [data-el="fold"]:not([popover]) { gap: 8px } [data-part="page-head"] button { min-width: 90px; padding: 6px 12px }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.textContent.trim(); });
/** The actions that one sees, and does the head stand out of the page? */
const line = (page: Page) => page.evaluate(() => {
  const el = (window as any).one('#head') as HTMLElement, there = [...el.querySelectorAll<HTMLElement>('button')].filter(e => e.getClientRects().length), r = there.map(e => e.getBoundingClientRect());
  return { names: there.map(e => e.textContent), lines: new Set(r.map(b => Math.round(b.top))).size, out: r.some(b => b.left < 0 || b.right > innerWidth) || document.documentElement.scrollWidth > innerWidth };
});
const box = async (page: Page, selector: string) => (await page.locator(selector).boundingBox())!;
const ALL = { names: ['Record payment', 'Edit', 'Send again', 'Make a copy'], lines: 1, out: false }, SHORT = { names: ['Record payment', 'More'], lines: 1, out: false };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1440, height: 600 } });

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) test(`${shadow ? 'in a shadow root' : 'in the document'}${dir && ', from right to left'}: at 1440 and 1024 px the actions stand beside the name, at 390 px under it, and all but the first behind one button`, async ({ page }) => {
  await open(page, HEAD, { shadow, dir, css: CSS });
  for (const px of [1440, 1024]) {
    await wide(page, px); expect(await line(page), `${px} px`).toEqual(ALL);
    const main = await box(page, '#main'), title = await box(page, '#title'), last = await box(page, '#copy');
    expect(main.y, 'beside the name').toBeLessThan(title.y + title.height); expect(dir ? last.x : px - last.x - last.width, 'at the end of the line').toBeLessThanOrEqual(1);
  }
  await wide(page, 390); expect(await line(page)).toEqual(SHORT); expect((await box(page, '#main')).y, 'under the name').toBeGreaterThan((await box(page, '[data-el="about"]')).y);
  await page.locator('#more').click(); await expect(page.locator('#more')).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#rest button')).toHaveText(['Edit', 'Send again', 'Make a copy']); await expect(page.locator('#copy')).toBeVisible();
  expect(await told(page)).toEqual([{ of: 'rest', open: true }]); await drawnAfter(page, 50); const r = await box(page, '#rest'); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(390); const b = await box(page, '#more'); expect(Math.abs(r.y - b.y - b.height - 4), 'right under its button').toBeLessThanOrEqual(1); expect(r.height, 'and as high as what is in it').toBeLessThan(200);
  await wide(page, 1440); expect(await line(page)).toEqual(ALL); await expect(page.locator('#more')).toHaveAttribute('aria-expanded', 'false');
});
test('by key: Tab goes from action to action, the button opens the others, Escape gives the focus back', async ({ page }) => {
  await open(page, HEAD, { css: CSS }); for (const want of ['Invoices', 'main', 'edit', 'again', 'copy', 'after']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); }
  await wide(page, 390); await page.locator('#main').focus(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('more'); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('edit'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('again');
  await page.keyboard.press('Escape'); await expect(page.locator('#rest')).toBeHidden(); expect(await at(page)).toBe('more'); await page.keyboard.press('Space'); await expect(page.locator('#rest')).toBeVisible();
});
test('an action in the box is the same button: the app hears one click, and the box closes; one that opens a box of its own keeps it', async ({ page }) => {
  await open(page, `${HEAD.replace(act('copy', 'Make a copy'), act('copy', 'Make a copy', 'popovertarget="inner"'))}<div data-part="popover" id="inner" popover>Where to?</div>`, { css: CSS, app: 'window.heard = []; root.addEventListener("click", e => { if (e.target.dataset.el === "action") heard.push(e.target.id); });' });
  await wide(page, 390); await page.locator('#more').click(); await page.locator('#again').click(); await expect(page.locator('#rest')).toBeHidden(); expect(await page.evaluate(() => (window as any).heard)).toEqual(['again']); expect(await at(page)).toBe('more');
  await page.locator('#more').click(); await page.locator('#copy').click(); await expect(page.locator('#inner')).toBeVisible(); await expect(page.locator('#rest')).toBeVisible();
});
test('a dialog that an action in the box opens gives the focus back to the button of the box', async ({ page }) => {
  await open(page, `${HEAD.replace(act('copy', 'Make a copy'), act('copy', 'Make a copy', 'data-opens="ask"'))}<dialog data-part="dialog" id="ask" aria-label="Copy"><button type="button" data-el="close" id="no">No</button></dialog>`, { css: CSS });
  await wide(page, 390); await page.locator('#more').click(); await page.locator('#copy').click(); await expect(page.locator('#ask')).toBeVisible(); expect(await at(page)).toBe('no'); await page.keyboard.press('Escape'); await expect(page.locator('#ask')).toBeHidden(); await expect.poll(() => at(page)).toBe('more');
});
test('when the actions fold the focus goes to their button, and back when there is room; a longer word folds them', async ({ page }) => {
  await open(page, HEAD, { css: CSS }); await page.locator('#again').focus(); await wide(page, 390); expect(await at(page)).toBe('more'); await wide(page, 1440); expect(await at(page)).toBe('edit'); await page.locator('#after').focus(); await wide(page, 390); expect(await at(page)).toBe('after');
  await wide(page, 700); expect(await line(page)).toEqual(ALL); await page.evaluate(() => { (window as any).one('#edit').textContent = 'Change the lines and the day of this one, and who gets it'; }); await drawnAfter(page, 50); expect(await line(page)).toEqual(SHORT);
  await open(page, HEAD.replace(' aria-expanded="false"', ''), { css: CSS }); await wide(page, 560); expect(await line(page), 'under the name already').toEqual(ALL); await expect(page.locator('#more')).toHaveAttribute('aria-expanded', 'false'); await page.evaluate(() => { (window as any).one('#edit').style.letterSpacing = '120px'; }); await drawnAfter(page, 50); expect(await line(page), 'the same words, wider: a face that comes in').toEqual(SHORT);
});
test('a long name is never cut: it takes more lines, also with no space in it; the actions keep their width', async ({ page }) => {
  for (const name of ['Bread for the whole winter and the spring after it, for the four bakeries at the old mill', 'Winterbrotbestellungsbestaetigungsnummer20261228-000000001042']) for (const px of [1440, 1024, 390, 320]) {
    await open(page, HEAD.replace('Invoice 1042', name), { css: CSS }); await wide(page, px); expect(await line(page), `${px} px`).toMatchObject({ lines: 1, out: false });
    expect(await page.locator('#title').evaluate((e: HTMLElement) => [e.scrollWidth <= e.clientWidth, getComputedStyle(e).textOverflow, e.getBoundingClientRect().right <= innerWidth])).toEqual([true, 'clip', true]);
  }
});
test('the name takes the focus from code, and not from the Tab key; what the app wrote there stays', async ({ page }) => {
  await open(page, HEAD, { css: CSS }); await expect(page.getByRole('heading', { level: 1, name: 'Invoice 1042' })).toHaveAttribute('tabindex', '-1'); await page.locator('#title').evaluate((e: HTMLElement) => e.focus()); expect(await at(page)).toBe('title');
  await open(page, HEAD.replace('id="title"', 'id="title" tabindex="0"'), { css: CSS }); await expect(page.locator('#title')).toHaveAttribute('tabindex', '0');
});
test('breadcrumbs that fold too: each has its own button and its own box, and the app hears each one time', async ({ page }) => {
  await open(page, HEAD.replace(/<nav.*?<\/nav>/, () => bare('breadcrumbs').replace('Mill Bakery', 'Mill Bakery at the harbour')), { css: `${CSS} [data-part="breadcrumbs"] :is(a, span) { padding: 6px 10px }` }); await wide(page, 1440); expect((await line(page)).names).toEqual(ALL.names);
  await wide(page, 390); expect((await line(page)).out).toBe(false); await expect(page.locator('#more')).toBeVisible(); await expect(page.locator('#edit')).toBeHidden(); await expect(page.getByRole('button', { name: '2 steps between' })).toBeVisible(); await told(page);
  await page.getByRole('button', { name: '2 steps between' }).click(); expect(await told(page)).toEqual([{ of: 'between', open: true }]); await page.locator('#more').click(); expect((await told(page)).filter(t => t.of === 'rest')).toEqual([{ of: 'rest', open: true }]);
});
test('an action that is off closes nothing', async ({ page }) => {
  await open(page, HEAD.replace('id="edit"', 'id="edit" aria-disabled="true"'), { css: CSS }); await wide(page, 390); await page.locator('#more').click(); await drawnAfter(page, 50); await page.locator('#edit').click({ force: true }); await drawnAfter(page, 50); await expect(page.locator('#rest')).toBeVisible();
});
test('with no actions, and with no button for the rest, nothing folds and nothing stands out', async ({ page }) => {
  await open(page, HEAD.replace(/<div data-el="actions">.*<\/div><\/header>/s, '</header>'), { css: CSS }); await wide(page, 390); expect((await line(page)).out).toBe(false);
  await open(page, HEAD.replace(/<button type="button" data-el="open".*?<\/button>/, ''), { css: CSS }); await wide(page, 390); expect((await line(page)).out).toBe(false); expect(await page.locator('#head [popover]').count()).toBe(0);
});
test('data-controlled: the library writes nothing; preventDefault() stops the opening', async ({ page }) => {
  await open(page, HEAD.replace('id="head"', 'id="head" data-controlled'), { css: CSS }); const was = await page.locator('#head').evaluate(e => e.outerHTML); await wide(page, 390); expect(await page.locator('#head').evaluate(e => e.outerHTML)).toBe(was);
  await wide(page, 1440); await open(page, HEAD, { css: CSS }); await page.locator('#head').evaluate(e => e.setAttribute('data-controlled', '')); await wide(page, 390); expect(await page.locator('#head [popover]').count(), 'said later').toBe(0);
  await open(page, HEAD, { css: CSS }); await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await page.locator('#more').click(); await expect(page.locator('#rest')).toBeHidden();
});
test('with no script all actions are there, and nothing stands out', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 600 } })).newPage(); await open(page, HEAD, { script: false, css: CSS }); for (const id of ['main', 'edit', 'again', 'copy']) await expect(page.locator(`#${id}`)).toBeVisible(); await expect(page.locator('#more')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); await page.context().close();
});
test('axe finds nothing: in the line, folded, and with the box open', async ({ page }) => {
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  for (const html of [HEAD, bare('page-head')]) { await wide(page, 1440); await open(page, html, { css: CSS }); expect(await faults()).toEqual([]); await wide(page, 390); expect(await faults()).toEqual([]); await page.locator('[data-el="open"]').click(); expect(await faults()).toEqual([]); }
});
