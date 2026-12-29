// A QR code on the bare markup: another program reads it, its squares are whole pixels, and what stands there while there is none. The bytes in it: ../qr-code.test.mjs.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import jsqr from 'jsqr';
import { bare, open, told } from './desk-page';

const read = ((jsqr as any).default ?? jsqr) as typeof import('jsqr').default; // a decoder that is not ours: a tool of the tests, no part of the library
const PART = bare('qr-code'), CSS = 'button { min-height: 44px } [data-el="code"] { background: #fff }', MENU = 'https://example.org/menu';
const part = (page: Page) => page.locator('[data-part="qr-code"]'), el = (page: Page, name: string) => page.locator(`[data-el="${name}"]`);
/** What a decoder reads in a picture of the place, or null. */
const scan = async (page: Page) => {
  const png = (await el(page, 'place').screenshot()).toString('base64');
  const { data, width, height } = await page.evaluate(async png => { const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d')!; x.drawImage(img, 0, 0); return { data: Array.from(x.getImageData(0, 0, c.width, c.height).data), width: c.width, height: c.height }; }, png);
  return read(new Uint8ClampedArray(data), width, height, { inversionAttempts: 'dontInvert' })?.data ?? null;
};
const give = (page: Page, name: string, value: string | null) => page.evaluate(([n, v]) => { const e = (window as any).one('[data-part="qr-code"]'); if (v === null) e.removeAttribute(n); else e.setAttribute(n!, v); }, [name, value]);
const lines = (page: Page) => page.locator('[data-el="said"] > p:visible').allTextContents();

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root, ' : ''}it says the address of the link, and another one when the app changes it`, async ({ page }) => {
  await open(page, PART, { shadow, css: CSS }); expect(await scan(page)).toBe(MENU); await expect(el(page, 'link')).toBeVisible(); expect(await lines(page)).toEqual([]);
  await el(page, 'link').evaluate((a: HTMLAnchorElement) => { a.href = 'https://example.org/bread'; }); await expect.poll(() => scan(page)).toBe('https://example.org/bread');
});
test('a text that is no address, with letters of many languages, and it goes before the link', async ({ page }) => {
  await open(page, PART, { css: CSS }); for (const text of ['WIFI:T:nopass;S:Bakery guests;;', 'Pão 3 € „Brötchen“ 日本語']) { await give(page, 'data-text', text); await expect.poll(() => scan(page)).toBe(text); }
});
test('each square is a whole number of pixels, 3 or more, and codes beside each other are equally wide', async ({ page }) => {
  await open(page, PART, { css: CSS }); const sizes = () => part(page).evaluate(e => { const r = (n: string) => e.querySelector(`[data-el="${n}"]`)!.getBoundingClientRect(), code = r('code'), place = r('place'); return [code.width / +e.querySelector('svg')!.getAttribute('viewBox')!.split(' ')[2], place.width - 0, (code.left - place.left) % 1, code.top - place.top - (code.left - place.left), code.height - code.width, Math.abs(code.left - place.left - (place.right - code.right)) <= 1 ? 0 : 1]; });
  expect(await sizes()).toEqual([7, 240, 0, 0, 0, 0]); await give(page, 'data-text', 'x'.repeat(60)); expect(await sizes()).toEqual([5, 240, 0, 0, 0, 0]); await give(page, 'data-text', 'x'.repeat(666)); expect(await sizes(), 'a long text makes it wider').toEqual([3, 315, 0, 0, 0, 0]); expect(await scan(page)).toBe('x'.repeat(666));
  await page.addStyleTag({ content: '[data-el="place"] { border: 1px solid } * { box-sizing: border-box; margin: 0 }' }); expect((await sizes())[0], 'a page that measures its boxes with their edge').toBe(3);
  await give(page, 'data-text', null); await page.addStyleTag({ content: 'figure { --qr-size: 120px } [data-el="place"] { border: 0 }' }); expect(await sizes()).toEqual([3, 120, 0, 0, 0, 0]); expect(await scan(page)).toBe(MENU);
});
test('in a narrow place it gets smaller and stays whole, and the words go under it', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 }); await open(page, PART, { css: `${CSS} #host { width: 700px }` }); const beside = () => part(page).evaluate(e => e.querySelector('[data-el="words"]')!.getBoundingClientRect().top < e.querySelector('[data-el="place"]')!.getBoundingClientRect().bottom);
  expect(await beside()).toBe(true); await give(page, 'data-text', 'x'.repeat(666)); await page.evaluate(() => { document.getElementById('host')!.style.width = '288px'; }); expect(await beside()).toBe(false);
  expect(await part(page).evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0); await expect.poll(() => scan(page)).toBe('x'.repeat(666));
});
test('a code that is too old: the button asks for a new one, and the focus is never lost', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.keyboard.press('Tab'); await expect(el(page, 'link')).toBeFocused(); const wide = (await el(page, 'place').boundingBox())!.width;
  await give(page, 'data-is', 'old'); await expect(el(page, 'again')).toBeFocused(); expect(await lines(page)).toEqual(['This code is too old']); await expect(el(page, 'link')).toBeHidden(); await expect(el(page, 'dots'), 'it is not in the page either').not.toHaveAttribute('d'); expect((await el(page, 'place').boundingBox())!.width, 'nothing jumps').toBe(wide);
  await page.keyboard.press('Enter'); expect(await told(page)).toEqual([{ of: 'qr-code', again: true }]); await expect(part(page)).toHaveAttribute('data-is', 'waits'); await expect(part(page)).toBeFocused(); expect(await lines(page)).toEqual(['The code is on its way']); await expect(el(page, 'again')).toBeHidden();
  await page.evaluate(() => { const w = window as any; w.one('[data-el="link"]').href = 'https://example.org/new'; delete w.one('[data-part="qr-code"]').dataset.is; }); await expect(el(page, 'link')).toBeFocused(); expect(await scan(page)).toBe('https://example.org/new');
  await give(page, 'data-is', 'old'); await page.evaluate(() => { (window as any).no = () => true; }); await page.keyboard.press('Space'); await expect(part(page), 'the app said no').toHaveAttribute('data-is', 'old'); await expect(el(page, 'again')).toBeFocused();
});
test('an app that answers at once: the new code is there, and it does not wait', async ({ page }) => {
  await open(page, PART, { css: CSS, app: `root.addEventListener('partchange', () => { const e = one('[data-part="qr-code"]'); one('[data-el="link"]').href = 'https://example.org/now'; delete e.dataset.is; });` }); await give(page, 'data-is', 'old'); await el(page, 'again').focus(); await page.keyboard.press('Enter');
  await expect(part(page)).not.toHaveAttribute('data-is'); await expect(el(page, 'link')).toBeFocused(); expect(await scan(page)).toBe('https://example.org/now');
});
test('an app that draws the inside again when it hears of the press: the focus stays in the component', async ({ page }) => {
  await open(page, PART, { css: CSS, app: `root.addEventListener('partchange', () => { const e = one('[data-part="qr-code"]'); e.innerHTML = e.innerHTML; });` }); await give(page, 'data-is', 'old'); await el(page, 'again').focus(); await page.keyboard.press('Enter');
  await expect(part(page)).toHaveAttribute('data-is', 'waits'); await expect(part(page)).toBeFocused(); expect(await lines(page)).toEqual(['The code is on its way']);
});
test('an app that draws the whole component again: with an id the focus stays in it, and with none nothing breaks', async ({ page }) => {
  for (const id of ['code-7', '']) {
    await open(page, PART.replace('data-el="qr-code"', `data-el="qr-code"${id && ` id="${id}"`}`), { css: CSS, app: `root.addEventListener('partchange', () => { const h = document.getElementById('host'); h.innerHTML = h.innerHTML; });` }); await give(page, 'data-is', 'old'); await el(page, 'again').focus(); await page.keyboard.press('Enter');
    if (id) { await expect(part(page)).toHaveAttribute('data-is', 'waits'); await expect(part(page)).toBeFocused(); } await expect(el(page, 'place')).toBeVisible(); await page.unrouteAll();
  }
});
test('another window comes while it waits: the focus is there when the person comes back', async ({ page }) => {
  await open(page, PART, { css: CSS }); await give(page, 'data-is', 'old'); await el(page, 'again').focus(); await page.keyboard.press('Enter'); await expect(part(page)).toBeFocused();
  await part(page).evaluate(e => e.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))); await page.waitForTimeout(100); await expect(part(page)).toBeFocused(); await give(page, 'data-is', null); await expect(el(page, 'link')).toBeFocused();
});
test('the level alone makes another code, and a new code takes no focus that a person did not give it', async ({ page }) => {
  await open(page, PART, { css: CSS }); const box = () => el(page, 'code').getAttribute('viewBox'); expect(await box()).toBe('-4 -4 33 33'); await give(page, 'data-level', 'H'); await expect.poll(box).toBe('-4 -4 37 37');
  await give(page, 'data-is', 'old'); await el(page, 'again').focus(); await page.keyboard.press('Enter'); await expect(part(page)).toBeFocused(); await give(page, 'data-is', null); await expect(el(page, 'link')).toBeFocused();
  await el(page, 'name').click(); await give(page, 'data-text', 'another'); await expect.poll(() => scan(page)).toBe('another'); await expect(el(page, 'link')).not.toBeFocused();
});
test('read, waiting, nothing to say, and too long: words in the place of the code', async ({ page }) => {
  await open(page, PART, { css: CSS }); await give(page, 'data-is', 'read'); await expect.poll(() => lines(page)).toEqual(['A phone has read it. Go on there']); await expect(el(page, 'link')).toBeHidden(); await expect(el(page, 'again')).toBeHidden(); expect(await scan(page)).toBeNull();
  await give(page, 'data-is', null); await give(page, 'data-text', 'x'.repeat(667)); await expect.poll(() => lines(page)).toEqual(['Too long for a code. Use the link']); await expect(el(page, 'link'), 'the link is the way then').toBeVisible(); await expect(el(page, 'code')).toBeHidden();
  await give(page, 'data-level', 'L'); await give(page, 'data-text', 'x'.repeat(858)); await expect.poll(() => scan(page)).toBe('x'.repeat(858)); await give(page, 'data-text', ''); await expect.poll(() => lines(page)).toEqual(['The code is on its way']);
});
test('what a screen reader hears, and axe finds nothing', async ({ page }) => {
  await open(page, `<main><h1>Bakery</h1>${PART}</main>`, { css: CSS }); await expect(page.getByRole('figure', { name: 'The menu on your phone' })).toBeVisible(); await expect(page.getByRole('img', { name: 'QR code with the link to the menu' })).toBeVisible();
  for (const is of [null, 'waits', 'old', 'read']) { await give(page, 'data-is', is); await expect(page.getByRole('status')).toHaveText(is ? (await lines(page))[0] : '', { useInnerText: true }); expect((await new AxeBuilder({ page }).analyze()).violations, String(is)).toEqual([]); }
});
test('with data-controlled the app does it, and with no script there is the link alone', async ({ page }) => {
  await open(page, PART.replace('data-el="qr-code"', 'data-el="qr-code" data-controlled data-is="old"').replace('data-el="place" hidden', 'data-el="place"').replace('data-el="again" hidden', 'data-el="again"'), { css: CSS }); await el(page, 'again').click(); expect(await told(page)).toEqual([{ of: 'qr-code', again: true }]); await expect(part(page)).toHaveAttribute('data-is', 'old'); await expect(el(page, 'dots')).not.toHaveAttribute('d');
  await page.unrouteAll(); await open(page, PART, { css: CSS, script: false }); await expect(el(page, 'place')).toBeHidden(); await expect(el(page, 'link')).toBeVisible();
});
test('on paper the code is there and no button', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.emulateMedia({ media: 'print' }); expect(await scan(page)).toBe(MENU); await give(page, 'data-is', 'old'); await expect(el(page, 'again')).toBeHidden(); expect(await lines(page)).toEqual(['This code is too old']);
});
