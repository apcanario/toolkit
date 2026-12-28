// The strip over the whole app on the bare markup: which one is shown, the network, the room that it takes, and the focus.
// Read: www.w3.org/WAI/ARIA/apg/patterns/alert/, atlassian.design/components/banner/usage, www.w3.org/WAI/WCAG22/Understanding/status-messages.html.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, told } from './desk-page';
import { drawn } from './drawn';

const say = (id: string, kind: string, { more = '', shut = false, action = '' } = {}) => `<div data-el="message" id="${id}" data-kind="${kind}"${more} hidden><div data-el="body"><div data-el="words"><p data-el="title">${id}</p><p data-el="again" hidden>Still so</p></div>${action}</div>${shut ? `<button type="button" data-el="shut" aria-label="Close" id="shut-${id}">×</button>` : ''}</div>`;
const STRIP = `<div data-part="app-message" data-el="app-message" id="strip">${say('news', 'info', { shut: true })}${say('cards', 'warning')}${say('gone', 'fault', { more: ' data-when="offline"', action: '<button type="button" data-el="action">Try again</button>' })}${say('mail', 'fault')}${say('back', 'success', { more: ' data-when="back"' })}</div>`;
const PAGE = `${STRIP}<main><h1>Orders</h1><button id="first">First</button><div style="height: 2000px"></div><button id="last">Last</button></main>`;
const run = async (page: Page, f: string) => { await page.evaluate(f); await drawn(page); };
const on = (page: Page, ...ids: string[]) => run(page, `for (const m of root.querySelectorAll('[data-el="message"]')) m.dataset.is = ${JSON.stringify(ids)}.includes(m.id) ? 'on' : 'off'`);
/** What one sees in the strip. */
const seen = (page: Page) => page.locator('#strip').evaluate(e => [...e.querySelectorAll('[data-el="message"]')].filter(m => m.checkVisibility()).map(m => m.id).join(' '));
const high = (page: Page) => page.evaluate("(root.host ?? document.documentElement).style.getPropertyValue('--app-message')");
/** The time of the page is held, and so is what the browser says of the network. */
const net = async (page: Page, has: boolean) => page.evaluate(has => { Object.defineProperty(navigator, 'onLine', { get: () => has, configurable: true }); dispatchEvent(new Event(has ? 'online' : 'offline')); }, has);
const wait = async (page: Page, ms: number) => { await page.clock.runFor(ms); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`one at a time, the worst one first, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, PAGE, { shadow }); expect(await seen(page)).toBe(''); await expect(page.locator('#strip')).toHaveRole('status');
  await on(page, 'news'); expect(await seen(page)).toBe('news'); await on(page, 'news', 'back', 'cards'); expect(await seen(page)).toBe('cards');
  await on(page, 'news', 'cards', 'mail'); expect(await seen(page)).toBe('mail'); await on(page, 'news', 'cards', 'mail', 'gone'); expect(await seen(page), 'two faults: the first in the markup').toBe('gone');
  await on(page, 'news', 'back'); expect(await seen(page), 'it is over: the next one comes').toBe('news'); await on(page); expect(await seen(page)).toBe('');
});
test('it pushes the page down, says how high it is, and takes no room when it is empty', async ({ page }) => {
  await open(page, PAGE, { css: 'p, h1 { margin: 0 } [data-el="message"] { height: 50px }' }); const top = async () => (await page.locator('h1').boundingBox())!.y; expect(await top()).toBe(0);
  await on(page, 'cards'); expect(await top()).toBe(50); await expect.poll(() => high(page)).toBe('50px'); await on(page); expect(await top()).toBe(0); await expect.poll(() => high(page)).toBe('0px');
});
test('it stays at the top, a top-bar stays under it, and what has the focus is not under them', async ({ page }) => {
  await open(page, `${STRIP}<header data-part="top-bar" data-el="top-bar" id="bar" style="--x: 0"><a data-el="home" href="#">App</a></header><main><h1>Orders</h1><div style="height: 600px"></div><button id="first">First</button><div style="height: 2000px"></div><button id="last">Last</button></main>`, { css: '[data-el="message"] { height: 50px } #bar { height: 40px }' });
  await run(page, "document.body.append(...document.getElementById('host').children)"); await on(page, 'cards'); await expect.poll(() => high(page)).toBe('50px'); await run(page, 'scrollTo(0, 900)');
  expect((await page.locator('#strip').boundingBox())!.y).toBe(0); expect((await page.locator('#bar').boundingBox())!.y).toBe(50); expect(await page.evaluate('getComputedStyle(document.documentElement).scrollPaddingTop'), 'both: 4.5em and 50 px').toBe('122px'); await page.evaluate("one('#last').focus()"); await run(page, "scrollTo(0, 900); one('#first').focus()"); expect((await page.locator('#first').boundingBox())!.y).toBeGreaterThanOrEqual(90);
});
test('with no top-bar the strip alone counts', async ({ page }) => {
  await open(page, PAGE, { css: '[data-el="message"] { height: 50px }' }); await run(page, "document.body.append(...document.getElementById('host').children)"); await on(page, 'cards'); await expect.poll(() => page.evaluate('getComputedStyle(document.documentElement).scrollPaddingTop')).toBe('50px');
});
test('in a low window it goes away with the page', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 400 }); await open(page, PAGE, { css: '[data-el="message"] { height: 50px }' }); await on(page, 'cards'); await run(page, 'scrollTo(0, 900)'); expect((await page.locator('#strip').boundingBox())!.y).toBeLessThan(0); expect(await high(page)).toBe('0px');
  await page.setViewportSize({ width: 600, height: 700 }); await expect.poll(() => high(page)).toBe('50px');
});
test('the network goes and comes back: both are said, and a short loss is not', async ({ page }) => {
  await page.clock.install(); await open(page, PAGE); await page.clock.pauseAt(Date.now() + 60_000);
  await net(page, false); await wait(page, 900); expect(await seen(page), 'not yet').toBe(''); await net(page, true); await wait(page, 5000); expect(await seen(page), 'it was a moment').toBe('');
  await net(page, false); await wait(page, 1100); expect(await seen(page)).toBe('gone'); await net(page, true); await wait(page, 1100); expect(await seen(page)).toBe('back'); await wait(page, 5500); expect(await seen(page), 'long enough to read').toBe('back'); await wait(page, 1000); expect(await seen(page)).toBe('');
});
test('it is back, and goes again for a moment, or for longer', async ({ page }) => {
  await page.clock.install(); await open(page, PAGE); await page.clock.pauseAt(Date.now() + 60_000); await net(page, false); await wait(page, 1100); await net(page, true); await wait(page, 1100); expect(await seen(page)).toBe('back');
  await net(page, false); await wait(page, 300); await net(page, true); await wait(page, 5900); expect(await seen(page)).toBe('back'); await wait(page, 200); expect(await seen(page), 'it does not stay for ever').toBe('');
  await net(page, false); await wait(page, 1100); await net(page, true); await wait(page, 1100); await net(page, false); await wait(page, 1100); expect(await seen(page)).toBe('gone'); await wait(page, 9000); expect(await seen(page)).toBe('gone');
});
test('a page that opens with no network says so, and the app can say it itself', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true })); await open(page, PAGE); await expect.poll(() => seen(page)).toBe('gone');
  await open(page, '<div id="late"></div>'); await run(page, `one('#late').innerHTML = ${JSON.stringify(STRIP)}`); await expect.poll(() => seen(page), 'a strip that comes later').toBe('gone');
  await page.evaluate("one('#mail').dataset.is = 'on'; one('#gone').dataset.kind = 'info'; sync(one('#strip'))"); expect(await seen(page)).toBe('mail');
});
test('it takes no focus when it comes, and the one that goes gives it to the next thing', async ({ page }) => {
  await open(page, PAGE); await page.locator('#first').focus(); await on(page, 'gone'); expect(await at(page)).toBe('First'); await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('Try again'); await on(page, 'news'); expect(await at(page), 'the cross of the one that came').toBe('×'); await on(page); expect(await at(page)).toBe('First');
});
test('news can be closed, and the focus goes on into the page', async ({ page }) => {
  await open(page, PAGE); await on(page, 'news'); await expect(page.locator('#shut-news')).toHaveAccessibleName('Close news'); await page.locator('#shut-news').focus(); await page.keyboard.press('Enter'); expect(await seen(page)).toBe(''); expect(await at(page)).toBe('First'); expect(await told(page)).toMatchObject([{ of: 'strip', open: false }]); expect(await page.locator('#news').getAttribute('data-is')).toBe('off');
  await on(page, 'news'); await page.evaluate('window.no = d => d.open === false'); await page.locator('#shut-news').click(); expect(await seen(page), 'the app says no').toBe('news');
});
test('a button of the strip tries again', async ({ page }) => {
  await open(page, PAGE, { app: "window.ends = []; root.addEventListener('partchange', e => { if (e.detail.action) e.detail.until = new Promise(good => ends.push(good)); });" }); await on(page, 'gone'); const button = page.locator('#gone [data-el="action"]'); await button.focus(); await page.keyboard.press('Enter'); expect(await button.getAttribute('aria-busy')).toBe('true');
  await run(page, 'ends[0](false)'); await expect(page.locator('#gone [data-el="again"]')).toBeVisible(); await page.keyboard.press('Space'); await run(page, 'ends[1](true)'); expect(await seen(page)).toBe(''); expect(await at(page)).toBe('First'); await on(page, 'gone'); await expect(page.locator('#gone [data-el="again"]')).toBeHidden();
});
test('a worse one comes during a try: its good answer still counts', async ({ page }) => {
  await open(page, PAGE.replace('<p data-el="title">cards</p><p data-el="again" hidden>Still so</p></div>', '<p data-el="title">cards</p></div><button type="button" data-el="action">Try cards</button>'), { app: "root.addEventListener('partchange', e => { if (e.detail.action) e.detail.until = new Promise(good => { window.end = good; }); });" }); await on(page, 'cards'); await page.locator('#cards [data-el="action"]').click();
  await on(page, 'cards', 'mail'); expect(await seen(page)).toBe('mail'); await run(page, 'end(true)'); expect(await page.locator('#cards').getAttribute('data-is')).toBe('off'); expect(await page.locator('#cards [data-el="action"]').getAttribute('aria-busy')).toBeNull();
});
test('with no network a try that works counts more than the browser, until that says something new', async ({ page }) => {
  await page.clock.install(); await open(page, PAGE, { app: "root.addEventListener('partchange', e => { if (e.detail.action) e.detail.until = Promise.resolve(true); });" }); await net(page, false); await wait(page, 1100); expect(await seen(page)).toBe('gone');
  await page.locator('#gone [data-el="action"]').click(); await expect.poll(() => seen(page)).toBe(''); await net(page, true); await wait(page, 1100); expect(await seen(page)).toBe('back'); await net(page, false); await wait(page, 1100); expect(await seen(page), 'a new loss').toBe('gone');
});
test('an app that draws it itself is left alone, and a strip that goes takes its height with it', async ({ page }) => {
  await page.clock.install(); await open(page, PAGE.replace('id="strip"', 'id="strip" data-controlled')); await on(page, 'news'); expect(await seen(page)).toBe(''); await net(page, false); await page.clock.runFor(2000); expect(await seen(page)).toBe('');
  await open(page, PAGE); await run(page, "one('#strip').dataset.controlled = ''"); await net(page, false); await page.clock.runFor(2000); expect(await seen(page), 'from now on it is the app').toBe('');
  await open(page, PAGE); await on(page, 'news'); await expect.poll(() => high(page)).not.toBe(''); await run(page, "one('#strip').remove()"); expect(await high(page)).toBe('');
});
test('axe finds nothing: with each kind, and with nothing to say', async ({ page }) => {
  await open(page, `${bare('app-message')}<main><h1>Orders</h1></main>`); const wrong = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  for (const kind of ['fault', 'warning', 'info', 'success', 'none']) { await run(page, `for (const m of root.querySelectorAll('[data-el="message"]')) m.dataset.is = m.dataset.kind === '${kind}' ? 'on' : 'off'`); expect(await wrong(), kind).toEqual([]); }
});
