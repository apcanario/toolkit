// The slider with two thumbs on the bare markup: they do not cross, each has a name, and a finger takes the nearer one.
// Read: www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const from = (page: Page) => page.getByRole('slider', { name: 'Price from', exact: true }), to = (page: Page) => page.getByRole('slider', { name: 'Price to', exact: true });
const are = async (page: Page, low: string, high: string) => { await expect(from(page)).toHaveValue(low); await expect(to(page)).toHaveValue(high); };
const FORM = (inside: string) => `<form id="f">${inside}<button type="reset" id="reset">Reset</button></form>`;
const sent = (page: Page) => page.evaluate(() => [...new FormData((window as any).root.getElementById('f'))].map(([k, v]) => `${k}=${v}`));
/** What the app hears, with both values as they are at that moment: heard at the input itself, the first place there is. */
const HEARS = 'window.heard = []; for (const id of ["price-low", "price-high"]) for (const t of ["input", "change"]) root.getElementById(id).addEventListener(t, e => heard.push(`${t} ${id} ${root.getElementById("price-low").value}-${root.getElementById("price-high").value}`));';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0) as string[]);
/** The place of a value on the track, in px. */
const place = (page: Page, value: number, back = false) => page.evaluate(([value, back]) => { const r = (window as any).one('[data-el="track"]').getBoundingClientRect(), at = (value as number) / 100; return { x: r.left + 8 + (r.width - 16) * (back ? 1 - at : at), y: r.top + r.height / 2 }; }, [value, back] as const);
const drag = async (page: Page, a: number, b: number, back = false) => { const p = await place(page, a, back), q = await place(page, b, back); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move((p.x + q.x) / 2, p.y); await page.mouse.move(q.x, q.y); await page.mouse.up(); };
const CSS = '[data-el="track"] { width: 416px; height: 44px } [data-el="low"], [data-el="high"] { height: 44px }';

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('each thumb has a name and the words of its value, and both are in a group with a name', async ({ page }) => {
    await open(page, bare('range-slider'), { shadow }); await expect(page.getByRole('group', { name: 'Price', exact: true })).toBeVisible();
    await expect(from(page)).toHaveAttribute('aria-valuetext', '10 €'); await expect(to(page)).toHaveAttribute('aria-valuetext', '50 €');
    await from(page).press('ArrowRight'); await expect(from(page)).toHaveAttribute('aria-valuetext', '11 €'); await expect(page.locator('[data-el="low-says"]')).toHaveText('11 €'); await expect(page.locator('[data-el="low-says"]')).toHaveAttribute('aria-live', 'off');
    // an app that writes the words itself
    await page.evaluate(() => { const out = (window as any).one('[data-el="high-says"]'); out.removeAttribute('data-text'); out.textContent = 'fifty and more'; }); await expect(to(page)).toHaveAttribute('aria-valuetext', 'fifty and more');
  });
  test('by key: two stops, a thumb goes up to the other one and no further, and the app never hears that they crossed', async ({ page }) => {
    await open(page, FORM(bare('range-slider')), { shadow, app: HEARS }); await page.keyboard.press('Tab'); await expect(from(page)).toBeFocused();
    await page.keyboard.press('ArrowUp'); await are(page, '11', '50'); await page.keyboard.press('PageUp'); await are(page, '21', '50'); await page.keyboard.press('End'); await are(page, '50', '50'); await heard(page);
    await page.keyboard.press('ArrowRight'); await are(page, '50', '50'); await page.keyboard.press('ArrowRight'); expect(await heard(page)).toEqual([]);
    await page.keyboard.press('Tab'); await expect(to(page)).toBeFocused(); await page.keyboard.press('ArrowLeft'); await are(page, '50', '50'); await page.keyboard.press('End'); await are(page, '50', '100'); await page.keyboard.press('Home'); await are(page, '50', '50');
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Home'); await are(page, '0', '50');
    for (const line of await heard(page)) { const [a, b] = line.split(' ')[2].split('-').map(Number); expect(a, line).toBeLessThanOrEqual(b); }
    expect(await sent(page)).toEqual(['price-low=0', 'price-high=50']);
  });
  test('by mouse: a press takes the nearer thumb, a drag stops at the other one, and the app hears it as from the browser', async ({ page }) => {
    await open(page, FORM(bare('range-slider')), { shadow, css: CSS, app: HEARS });
    let p = await place(page, 20); await page.mouse.click(p.x, p.y); await are(page, '20', '50'); await expect(from(page)).toBeFocused(); expect(await heard(page)).toEqual(['input price-low 20-50', 'change price-low 20-50']);
    p = await place(page, 90); await page.mouse.click(p.x, p.y); await are(page, '20', '90'); await expect(to(page)).toBeFocused();
    await drag(page, 20, 98); await are(page, '90', '90'); const said = await heard(page); expect(said.at(-1)).toBe('change price-low 90-90'); expect(said.filter(e => /^change price-low/.test(e))).toHaveLength(1);
  });
});
test('--low and --high follow, and the thumb that is held is told', async ({ page }) => {
  await open(page, bare('range-slider'), { css: CSS }); const el = page.locator('[data-part="range-slider"]'), at = () => el.evaluate(e => ['--low', '--high'].map(n => +(e as HTMLElement).style.getPropertyValue(n)));
  expect(await at()).toEqual([.1, .5]); const p = await place(page, 50), q = await place(page, 80); await page.mouse.move(p.x, p.y); await page.mouse.down(); await expect(el).toHaveAttribute('data-held', 'high'); await page.mouse.move(q.x, q.y); expect(await at()).toEqual([.1, .8]); await page.mouse.up(); await expect(el).not.toHaveAttribute('data-held');
  await page.evaluate(() => { const e = (window as any).one('[data-el="low"]'); e.value = '30'; (window as any).sync(e.closest('[data-part]')); }); expect(await at()).toEqual([.3, .8]);
});
test('a thumb is held where the finger took it, so a press on it alone moves nothing', async ({ page }) => {
  await open(page, bare('range-slider'), { css: CSS, app: HEARS }); const p = await place(page, 50); await page.mouse.click(p.x + 6, p.y); await are(page, '10', '50'); expect(await heard(page)).toEqual([]);
  await page.mouse.move(p.x + 6, p.y); await page.mouse.down(); await page.mouse.move(p.x + 46, p.y); await page.mouse.up(); await are(page, '10', '60');
});
test('both on one place, also at an end: the first move says which one goes', async ({ page }) => {
  for (const [at, to, want] of [[0, 30, ['0', '30']], [100, 60, ['60', '100']], [40, 70, ['40', '70']], [40, 20, ['20', '40']]] as const) for (const dir of ['', 'rtl']) {
    await open(page, bare('range-slider').replace('value="10"', `value="${at}"`).replace('value="50"', `value="${at}"`), { css: CSS, dir }); await drag(page, at, to, !!dir); await are(page, want[0], want[1]);
  }
  await open(page, bare('range-slider').replace('value="10"', 'value="40"').replace('value="50"', 'value="40"'), { css: CSS }); const p = await place(page, 60); await page.mouse.click(p.x, p.y); await are(page, '40', '60');
});
test('both on one place: a finger that trembles first still takes the one that can go, and a press with no move gives the focus', async ({ page }) => {
  for (const [at, by, to, want] of [[0, -2, 60, ['0', '60']], [100, 2, 40, ['40', '100']], [40, -1, 70, ['40', '70']]] as const) {
    await open(page, bare('range-slider').replace('value="10"', `value="${at}"`).replace('value="50"', `value="${at}"`), { css: CSS }); const p = await place(page, at), q = await place(page, to);
    await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + by, p.y); await page.mouse.move(q.x, q.y); await page.mouse.up(); await are(page, want[0], want[1]);
  }
  // so near that they look like one, at the end of a fine scale
  await open(page, bare('range-slider').replaceAll('max="100"', 'max="10000"').replace('value="10"', 'value="9999"').replace('value="50"', 'value="10000"'), { css: CSS }); const e = await place(page, 100); await page.mouse.move(e.x, e.y); await page.mouse.down(); await page.mouse.move(e.x + 3, e.y); await page.mouse.move(e.x - 200, e.y); await page.mouse.up(); await expect(to(page)).toHaveValue('10000'); expect(+await from(page).inputValue()).toBeLessThan(6000);
  await open(page, bare('range-slider').replace('value="10"', 'value="0"').replace('value="50"', 'value="0"'), { css: CSS }); const p = await place(page, 0); await page.mouse.click(p.x, p.y); await expect(to(page)).toBeFocused(); await page.keyboard.press('ArrowRight'); await are(page, '0', '1');
});
test('from right to left the track turns, with the keys', async ({ page }) => {
  await open(page, bare('range-slider'), { css: CSS, dir: 'rtl' }); await drag(page, 50, 80, true); await are(page, '10', '80'); await from(page).press('ArrowLeft'); await are(page, '11', '80');
});
test('steps: a finger gives only values that are on one', async ({ page }) => {
  await open(page, bare('range-slider').replaceAll('max="100"', 'max="100" step="25"').replace('value="10"', 'value="0"'), { css: CSS }); await drag(page, 0, 40); await are(page, '50', '50'); await drag(page, 50, 20); await are(page, '25', '50');
});
test('a touch that becomes a scroll of the page changes nothing; one that stays does', async ({ page }) => {
  await open(page, bare('range-slider'), { css: CSS, app: HEARS }); const p = await place(page, 30);
  const touch = (...all: [string, number][]) => page.evaluate(([all, y]) => { const track = (window as any).one('[data-el="track"]'); for (const [type, x] of all as [string, number][]) track.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y as number })); }, [all, p.y] as const);
  await touch(['pointerdown', p.x]); await are(page, '10', '50'); await touch(['pointermove', p.x + 3], ['pointercancel', 0]); await are(page, '10', '50'); expect(await heard(page)).not.toContain('change price-low 10-50');
  await touch(['pointerdown', p.x], ['pointerup', p.x]); await are(page, '30', '50'); expect((await heard(page)).at(-1)).toBe('change price-low 30-50');
  expect(await page.locator('[data-el="track"]').evaluate(e => getComputedStyle(e).touchAction)).toBe('pan-y');
});
test('off: no finger moves it, also in a fieldset; one that is off alone stays, and the other one goes up to it', async ({ page }) => {
  await open(page, `<fieldset id="set" disabled>${bare('range-slider')}</fieldset>`, { css: CSS }); await drag(page, 10, 30); await are(page, '10', '50'); await expect(page.locator('[data-part="range-slider"]')).not.toHaveAttribute('data-held');
  await page.evaluate(() => { (window as any).root.getElementById('set').disabled = false; (window as any).one('[data-el="high"]').disabled = true; }); await drag(page, 50, 90); await are(page, '50', '50'); await drag(page, 50, 20); await are(page, '20', '50');
});
test('a reset brings both back with their words, also outside the form; an app that writes them past each other gets the lower one stopped', async ({ page }) => {
  const el = page.locator('[data-part="range-slider"]');
  for (const html of [FORM(bare('range-slider')), `${bare('range-slider').replaceAll('type="range"', 'type="range" form="f"')}${FORM('')}`]) {
    await open(page, html); await from(page).press('End'); await are(page, '50', '50'); await page.locator('#reset').click(); await are(page, '10', '50'); await expect(page.locator('[data-el="low-says"]')).toHaveText('10 €'); expect(await el.evaluate(e => (e as HTMLElement).style.getPropertyValue('--low'))).toBe('0.1');
  }
  await page.evaluate(() => { const e = (window as any).one('[data-el="low"]'); e.value = '90'; (window as any).sync(e.closest('[data-part]')); }); await are(page, '50', '50');
});
test('the app draws the state: the library holds the two apart and writes no words', async ({ page }) => {
  await open(page, bare('range-slider').replace('data-part="range-slider"', 'data-part="range-slider" data-controlled'), { css: CSS }); const low = page.locator('[data-el="low"]'); await low.press('End'); await expect(low).toHaveValue('50');
  await expect(low).not.toHaveAttribute('aria-valuetext'); await expect(page.locator('[data-el="low-says"]')).toHaveText('10 €'); expect(await page.locator('[data-part]').evaluate(e => (e as HTMLElement).style.cssText)).toBe('');
});
test('axe finds nothing: at rest, on one place and off', async ({ page }) => {
  await open(page, `<main><h1>Lamps</h1>${bare('range-slider')}</main>`, { css: CSS }); const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await axe(); await from(page).press('End'); await axe(); await page.evaluate(() => { for (const e of (window as any).root.querySelectorAll('input')) e.disabled = true; }); await axe();
});
