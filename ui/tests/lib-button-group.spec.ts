// Button group on the bare markup: one line or all under each other, one thing at a time, and no press that is lost or done twice.
// Read: www.carbondesignsystem.com/building-blocks/core/components/button/guidelines, react-spectrum.adobe.com/ButtonGroup.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open } from './desk-page';

const CSS = '[data-el="button"] { min-height: 44px; padding: 0 16px; font: 16px/1.2 sans-serif } [data-el="button"][aria-disabled="true"] { color: #555 }';
/** The group, and a second one that always stands under each other. */
const LATE = '<div data-part="button-group" data-el="button-group" id="late" aria-label="The late van" data-upright><button type="button" data-part="button" data-el="button" value="wait">Wait for the van</button><button type="button" data-part="button" data-el="button" value="other">Take another van</button></div>\n', HTML = `<div data-el="group">\n${bare('button-group')}${LATE}</div>\n`, HEARS = 'window.heard = []; root.addEventListener("click", e => heard.push(e.target.value)); root.addEventListener("submit", e => { e.preventDefault(); heard.push("sent"); });';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0).join(' '));
const button = (page: Page, value: string) => page.locator(`[data-el="button"][value="${value}"]`);
const run = (page: Page, f: string) => page.evaluate(`(() => { const el = one('#answer'), yes = el.children[0], back = el.children[1], no = el.children[2]; ${f} })()`);
/** Which ones are off, and which ones only wait. */
const off = (page: Page) => page.locator('#answer [data-el="button"]').evaluateAll(all => all.map(e => (e.ariaDisabled === 'true' ? (e.hasAttribute('data-waits') ? 'waits' : 'off') : 'on')).join(' '));
/** One line, or how many. */
const lines = (page: Page, id = 'answer') => page.locator(`#${id} [data-el="button"]`).evaluateAll(all => new Set(all.map(e => Math.round(e.getBoundingClientRect().top))).size);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`while one is busy the others wait, and no press comes through, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS, app: HEARS }); expect(await off(page)).toBe('on on on');
  await button(page, 'yes').click(); expect(await heard(page)).toBe('yes');
  await run(page, "yes.ariaBusy = 'true'"); expect(await off(page)).toBe('on waits waits');
  await button(page, 'wait').click(); expect(await heard(page), 'the other group is of its own').toBe('wait'); for (const value of ['yes', 'back', 'no']) await button(page, value).click({ force: true }); await button(page, 'no').focus(); await page.keyboard.press('Enter'); expect(await heard(page), 'nothing is done twice, and nothing beside it').toBe('');
  await run(page, "yes.ariaBusy = 'false'"); expect(await off(page)).toBe('on on on'); await expect(button(page, 'no'), 'the focus stayed').toBeFocused(); await page.keyboard.press('Enter'); expect(await heard(page)).toBe('no');
});
test('one that the app turned off stays off, and one goes from waiting to busy', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await run(page, "no.ariaDisabled = 'true'; yes.ariaBusy = 'true'"); expect(await off(page)).toBe('on waits off');
  await run(page, "yes.ariaBusy = 'false'; back.ariaBusy = 'true'"); expect(await off(page)).toBe('waits on off');
  await run(page, "back.removeAttribute('aria-busy')"); expect(await off(page)).toBe('on on off');
});
test('in a form a busy one sends nothing, also with Enter in a field', async ({ page }) => {
  await open(page, `<form><input id="name" aria-label="Name">${HTML.replaceAll('type="button"', 'type="submit"')}</form>`, { css: CSS, app: HEARS });
  await page.locator('#name').press('Enter'); expect(await heard(page)).toBe('yes sent'); await run(page, "no.ariaBusy = 'true'");
  await page.locator('#name').press('Enter'); expect(await heard(page)).toBe('');
});
test('all are as wide as the widest, in one line; with no room all stand under each other, the main one on top, and they come back', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const sizes = () => page.locator('#answer [data-el="button"]').evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().width)));
  expect(await lines(page)).toBe(1); expect(new Set(await sizes()).size).toBe(1); expect((await page.locator('#answer').boundingBox())!.width, 'no wider than its buttons').toBeLessThan(420);
  await page.setViewportSize({ width: 260, height: 600 }); await expect.poll(() => lines(page), 'all three, and not two and one').toBe(3); expect(new Set(await sizes()).size).toBe(1);
  const tops = await page.locator('#answer [data-el="button"]').evaluateAll(all => all.map(e => e.getBoundingClientRect().top)); expect(tops).toEqual([...tops].sort((a, b) => a - b));
  await page.setViewportSize({ width: 900, height: 600 }); await expect.poll(() => lines(page)).toBe(1);
});
test('in a line with other things it goes under, and comes back when there is room', async ({ page }) => {
  await open(page, `<div id="row" style="display: flex; width: 320px"><p style="flex: none; width: 60px">Order</p>${HTML.replace('<div data-el="group">', '<div data-el="group" style="display: contents">').replace(/<div data-part="button-group" data-el="button-group" id="late".*<\/div>\n/, '')}</div>`, { css: CSS });
  await expect.poll(() => lines(page)).toBe(3); await page.evaluate("one('#row').style.width = '600px'"); await expect.poll(() => lines(page)).toBe(1); await page.evaluate("one('#row').style.width = '320px'"); await expect.poll(() => lines(page)).toBe(3);
});
for (const place of ['align-self: flex-end', 'width: fit-content', 'display: inline-block']) test(`a place that is as wide as the group: it hears that there is room again, ${place}`, async ({ page }) => {
  await open(page, `<div id="row" style="display: flex; flex-direction: column; width: 260px"><div style="${place}">${HTML.replace(/<div [^>]*id="late".*<\/div>\n/, '')}</div></div>`, { css: CSS }); await expect.poll(() => lines(page)).toBe(3); await page.evaluate("one('#row').style.width = '800px'"); await expect.poll(() => lines(page)).toBe(1);
});
test('a button that is hidden counts for nothing', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await run(page, 'no.hidden = true; sync(el)'); expect(await lines(page)).toBeLessThanOrEqual(2); expect(await run(page, 'return el.hasAttribute("data-under")')).toBe(false); await run(page, 'no.hidden = false; sync(el)'); expect(await lines(page)).toBe(1);
});
test('to look again moves nothing of the page', async ({ page }) => {
  await page.setViewportSize({ width: 260, height: 400 }); await open(page, `<div style="height: 900px"></div>${HTML}`, { css: `${CSS} html { overflow-anchor: none }` }); await expect.poll(() => lines(page)).toBe(3);
  await page.evaluate(() => scrollTo(0, 9999)); const was = await page.evaluate(() => scrollY); await run(page, "yes.ariaBusy = 'true'"); await page.waitForTimeout(100); expect(await page.evaluate(() => scrollY)).toBe(was); expect(await run(page, 'return el.style.minHeight')).toBe('');
});
test('a longer word, and one button more: it looks again', async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 600 }); await open(page, HTML, { css: CSS }); expect(await lines(page)).toBe(1);
  await run(page, "back.textContent = 'Send back to the bakery'"); await expect.poll(() => lines(page)).toBe(3); await run(page, "back.textContent = 'Back'"); await expect.poll(() => lines(page)).toBe(1);
  await run(page, "el.append(...['a', 'b'].map(w => { const b = no.cloneNode(true); b.value = w; return b; }))"); await expect.poll(() => lines(page)).toBe(5);
});
test('a word that is wider than the page breaks, and nothing goes out of it', async ({ page }) => {
  await page.setViewportSize({ width: 180, height: 600 }); await open(page, HTML.replace('Approve', 'Approvewithoutanychangeatall'), { css: CSS });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(180); expect(await page.locator('#answer [value="yes"]').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});
test('data-upright: under each other in any room, with no script too', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 600 }); for (const script of [true, false]) { await open(page, HTML, { css: CSS, script }); expect(await lines(page, 'late')).toBe(2); expect(await lines(page)).toBe(1); }
});
test('by key: Tab goes to each, Enter and Space press it', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); for (const [key, want] of [['Tab', 'Approve'], ['Tab', 'Send back'], ['Tab', 'Decline'], ['Shift+Tab', 'Send back']]) { await page.keyboard.press(key); expect(await at(page)).toBe(want); }
  await page.keyboard.press('Enter'); await page.keyboard.press('Space'); expect(await heard(page)).toBe('back back');
});
test('with data-controlled the app draws it, and a second press is stopped all the same', async ({ page }) => {
  await page.setViewportSize({ width: 260, height: 600 }); await open(page, HTML.replace('id="answer"', 'id="answer" data-controlled'), { css: CSS, app: HEARS }); await run(page, "yes.ariaBusy = 'true'"); expect(await off(page)).toBe('on on on'); expect(await run(page, 'return el.hasAttribute("data-under")')).toBe(false);
  await button(page, 'no').click({ force: true }); expect(await heard(page)).toBe('');
});
test('a group that comes later, one that was hidden, and one that goes leaves nothing behind', async ({ page }) => {
  await page.setViewportSize({ width: 260, height: 600 }); await open(page, `<div id="place" hidden>${HTML}</div>`, { css: CSS, app: HEARS }); await page.evaluate("one('#place').hidden = false"); await expect.poll(() => lines(page)).toBe(3);
  await page.evaluate("const all = one('#place').innerHTML; one('#place').replaceChildren(); one('#place').innerHTML = all;"); await page.setViewportSize({ width: 900, height: 600 }); await expect.poll(() => lines(page)).toBe(1); await expect(page.getByRole('group', { name: 'Your answer' })).toBeVisible();
  await run(page, "yes.ariaBusy = 'true'"); await button(page, 'no').click({ force: true }); expect(await heard(page)).toBe('');
});
test('the page gets narrow and wide again beside a panel, with no new window, and the group stands in a box as wide as its words', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 600 }); await open(page, `<div style="display: inline-block">${HTML}</div>`, { css: CSS }); await expect.poll(() => lines(page)).toBe(1);
  await page.evaluate(() => { document.body.style.paddingRight = '1000px'; }); await expect.poll(() => lines(page)).toBe(3); await page.evaluate(() => { document.body.style.paddingRight = ''; }); await expect.poll(() => lines(page)).toBe(1);
});
test('axe finds nothing: in one line, under each other, and busy', async ({ page }) => {
  const look = async (is: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]);
  await open(page, `<main><h1>Order</h1>${HTML}</main>`, { css: CSS }); await look('one line'); await page.setViewportSize({ width: 260, height: 600 }); await expect.poll(() => lines(page)).toBe(3); await look('under each other'); await run(page, "yes.ariaBusy = 'true'"); await look('busy');
});
