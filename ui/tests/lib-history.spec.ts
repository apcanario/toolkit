// The history on the bare markup: how it is heard, the button that brings more, where the focus goes, and its layout (history.css). The faults that it must find: docs/plans/ar-18/faults-25.mjs.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

/** The app: `next()` puts two more in and ends the wait, `next(true)` with no button after it; `fail()`, `none()`: nothing came. */
const APP = `
  const el = root.querySelector('[data-part="history"]'), more = () => el.querySelector('[data-el="more"]');
  Object.assign(window, { asks: 0, late: null });
  window.add = () => { const ol = document.createElement('ol'); ol.dataset.el = 'events'; ol.innerHTML = '<li data-el="event" id="new-1"><div data-el="what"><p data-el="line">The office sent the invoice</p></div></li><li data-el="event" id="new-2"><div data-el="what"><p data-el="line">The office wrote it</p></div></li>'; more().before(ol); };
  root.addEventListener('partchange', e => { if (!e.detail.more || window.no?.(e.detail)) return; asks++; if (window.late !== 'none') e.detail.until = new Promise((yes, no) => { window.next = last => { add(); if (last) more().hidden = true; yes(); }; window.fail = () => no(new Error('no net')); window.none = v => yes(v); }); else add(); });`;
const start = (page: Page, more = {}) => open(page, `<button type="button" id="before">Before</button>${bare('history')}<button type="button" id="after">After</button>`, { app: APP, ...more });
const more = (page: Page) => page.locator('[data-el="more"]'), part = (page: Page) => page.locator('[data-part="history"]');
const focus = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement ?? document.activeElement; return e === document.body ? '' : e.id || e.dataset.el; });
const call = (page: Page, name: string, arg?: unknown) => page.evaluate(([n, a]) => { (window as any)[n as string](a); return new Promise(done => setTimeout(done, 50)); }, [name, arg]);

for (const shadow of [false, true]) test(`by key: the button is busy, the next ones come, and the focus is on the first of them${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await start(page, { shadow });
  await page.locator('#before').focus(); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('more');
  await page.keyboard.press('Enter');
  await expect(more(page)).toHaveAttribute('aria-busy', 'true'); await expect(part(page)).toHaveAttribute('data-is', 'work');
  expect(await told(page)).toEqual([{ of: 'history', more: true }]);
  await page.keyboard.press('Enter'); await page.keyboard.press('Space'); expect(await page.evaluate(() => (window as any).asks)).toBe(1);
  await call(page, 'next');
  expect(await focus(page)).toBe('new-1'); await expect(more(page)).not.toHaveAttribute('aria-busy'); await expect(part(page)).toHaveAttribute('data-is', 'done');
  await page.keyboard.press('Tab'); expect(await focus(page)).toBe('more');
  await page.keyboard.press('Space'); expect(await page.evaluate(() => (window as any).asks)).toBe(2);
});
test('the last ones come and the button goes: the focus is on the first that came, and on the last event when none did', async ({ page }) => {
  await start(page); await more(page).focus(); await page.keyboard.press('Enter'); await call(page, 'next', true);
  expect(await focus(page)).toBe('new-1'); await expect(more(page)).toBeHidden();
  await start(page); await more(page).focus(); await page.keyboard.press('Enter');
  await page.evaluate(() => { (window as any).one('[data-el="more"]').hidden = true; }); await call(page, 'none');
  await expect(page.locator('[data-el="event"]').last()).toBeFocused();
  // with the button still there it keeps the focus
  await start(page); await more(page).focus(); await page.keyboard.press('Enter'); await call(page, 'none'); expect(await focus(page)).toBe('more');
});
test('events that the app has at once need no promise', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).late = 'none'; }); await more(page).focus(); await page.keyboard.press('Enter');
  await expect.poll(() => focus(page)).toBe('new-1'); await expect(more(page)).not.toHaveAttribute('aria-busy');
});
test('a person who went on to another place stays there, in the page and outside of a shadow root', async ({ page }) => {
  await start(page); await more(page).focus(); await page.keyboard.press('Enter'); await page.locator('#before').focus(); await call(page, 'next'); expect(await focus(page)).toBe('before');
  await start(page, { shadow: true }); await page.evaluate(() => { const b = document.createElement('button'); b.id = 'outside'; b.textContent = 'Outside'; document.body.append(b); });
  await more(page).focus(); await page.keyboard.press('Enter'); await page.locator('#outside').focus(); await call(page, 'next'); expect(await focus(page)).toBe('outside');
  // a script that presses the button moves nobody
  await start(page); await page.evaluate(() => (window as any).one('[data-el="more"]').click()); await call(page, 'next'); expect(await focus(page)).toBe('');
});
test('an app that draws all of it again: the focus is on the first new one, and new events on top change nothing', async ({ page }) => {
  await start(page); await more(page).focus(); await page.keyboard.press('Enter');
  await page.evaluate(() => { const w = window as any; w.add(); const el = w.one('[data-part="history"]'); el.innerHTML = el.innerHTML.replace('aria-busy="true"', ''); }); await call(page, 'none');
  expect(await focus(page)).toBe('new-1');
  await start(page); await more(page).focus(); await page.keyboard.press('Enter');
  await page.evaluate(() => { const list = (window as any).one('[data-el="events"]'); list.prepend(list.firstElementChild.cloneNode(true)); }); await call(page, 'next');
  expect(await focus(page)).toBe('new-1');
});
for (const how of ['fail', 'false']) test(`they do not come (${how}): it says so, the button works again and keeps the focus`, async ({ page }) => {
  await start(page); await more(page).focus(); await page.keyboard.press('Enter');
  if (how === 'fail') await call(page, 'fail'); else await call(page, 'none', false);
  await expect(page.getByRole('status')).toHaveText(/did not come/); await expect(page.locator('[data-el="failed"]')).toBeVisible();
  expect(await focus(page)).toBe('more'); await expect(more(page)).not.toHaveAttribute('aria-busy'); await expect(part(page)).toHaveAttribute('data-is', 'failed');
  await page.keyboard.press('Enter'); await expect(page.locator('[data-el="failed"]')).toBeHidden(); await call(page, 'next'); await expect(page.locator('[data-el="failed"]')).toBeHidden();
});
test('a short wait says nothing, a long one says that they are on their way, and then nothing stands there', async ({ page }) => {
  await start(page); await more(page).focus(); await page.keyboard.press('Enter');
  await page.waitForTimeout(200); await expect(page.locator('[data-el="start"]')).toBeHidden();
  await expect(page.locator('[data-el="start"]')).toBeVisible(); await expect(page.locator('[data-el="said"]')).toHaveAttribute('role', 'status');
  await call(page, 'next'); await expect(page.locator('[data-el="start"]')).toBeHidden();
});
test('the app says no, a button that is off, and an app that does it itself', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).no = () => true; }); await more(page).click();
  await expect(more(page)).not.toHaveAttribute('aria-busy'); await expect(part(page)).not.toHaveAttribute('data-is');
  await start(page); await page.evaluate(() => (window as any).one('[data-el="more"]').setAttribute('aria-disabled', 'true')); await more(page).click({ force: true }); expect(await told(page)).toEqual([]);
  await start(page); await page.evaluate(() => (window as any).one('[data-part="history"]').setAttribute('data-controlled', '')); await more(page).click(); await call(page, 'next');
  expect(await page.evaluate(() => (window as any).asks)).toBe(1); await expect(more(page)).not.toHaveAttribute('aria-busy'); await expect(part(page)).not.toHaveAttribute('data-is');
  await page.waitForTimeout(150); await page.evaluate(() => { const w = window as any; w.one('[data-part="history"]').dataset.is = 'failed'; w.sync(w.root); }); await page.waitForTimeout(200); await expect(page.locator('[data-el="failed"]')).toBeHidden();
});
test('a screen reader has a list for each day, a time and a sentence, and the keyboard stops at the button alone', async ({ page }) => {
  await start(page, { css: 'ol { list-style: none }' });
  await expect(page.getByRole('region', { name: 'History of invoice 1042' }).getByRole('list')).toHaveCount(2); await expect(page.locator('ol[role="list"]')).toHaveCount(2);
  expect(await page.getByRole('listitem').nth(2).innerText()).toMatch(/^08:30\s+The reminder did not reach Mill Bakery\s+The address of the office is wrong$/);
  await page.locator('#before').focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('after');
});
for (const dir of ['ltr', 'rtl']) test(`the times stand in one column and the words in another, ${dir}, and nothing goes out at 256 px`, async ({ page }) => {
  await page.setViewportSize({ width: 256, height: 900 });
  await start(page, { dir });
  const edges = await page.evaluate(d => ['when', 'what'].map(n => [...document.querySelectorAll(`[data-el="${n}"]`)].map(e => { const b = e.getBoundingClientRect(); return Math.round(d === 'rtl' ? innerWidth - b.right : b.left); })), dir);
  expect(new Set(edges[0]).size).toBe(1); expect(new Set(edges[1]).size).toBe(1); expect(edges[0][0]).toBe(0);
  const gap = await page.evaluate(() => { const [a, b] = ['when', 'what'].map(n => document.querySelector(`[data-el="${n}"]`)!.getBoundingClientRect()); return Math.round(Math.max(b.left - a.right, a.left - b.right)); });
  expect(gap).toBe(28); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // a long time takes a third at most, and the times of its day keep one width
  await page.evaluate(() => { document.querySelector('[data-el="when"]')!.textContent = 'Some time in the first week of March'; });
  const wide = await page.locator('[data-el="when"]').evaluateAll(all => all.slice(0, 2).map(e => Math.round(e.getBoundingClientRect().width)));
  expect(wide[0]).toBe(wide[1]); expect(wide[0]).toBeLessThanOrEqual(88);
});
test('axe finds nothing: at rest, on its way and failed', async ({ page }) => {
  await open(page, `<main><h1>Invoice 1042</h1><h2>Facts</h2>${bare('history')}</main>`, { app: APP });
  const axe = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => v.id);
  expect(await axe()).toEqual([]); await more(page).click(); await expect(page.locator('[data-el="start"]')).toBeVisible(); expect(await axe()).toEqual([]);
  await call(page, 'fail'); expect(await axe()).toEqual([]);
});
