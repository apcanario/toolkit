// A date on the bare markup: typed into the native input, or taken from the month in the box; what the form gets, and what stops it.
// Read: www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, early, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); await page.clock.setFixedTime(new Date(2026, 11, 28, 23, 30)); });
test.afterEach(() => { expect(errors).toEqual([]); });

const HTML = `<form id="f">${bare('date')}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const LISTEN = "window.heard = []; for (const type of ['input', 'change']) root.addEventListener(type, e => heard.push(`${type} ${e.target.value}`)); window.sent = []; root.addEventListener('submit', e => { e.preventDefault(); sent.push(new FormData(e.target).get('begins')); });";
const input = (page: Page) => page.locator('#begins'), box = (page: Page) => page.locator('[data-el="box"]'), opener = (page: Page) => page.locator('[data-el="opener"]'), error = (page: Page) => page.locator('[data-el="error"]'), day = (page: Page, text: string) => page.locator(`[data-el="day"][value="${text}"]:not([hidden])`);
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0) as string[]), sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0) as string[]);
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.dataset?.el === 'day' ? e.value : e?.id || e?.dataset?.el || ''; });
const keys = async (page: Page, ...all: [string, string][]) => { for (const [key, want] of all) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); } };
const start = (page: Page, html = HTML, more = {}) => open(page, html, { app: LISTEN, ...more });
const values = async (page: Page) => (await told(page)).filter(e => 'value' in e);

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: the button opens the month at the day, the arrows go, Enter takes it, the box closes, and the form has it', async ({ page }) => {
    await start(page, HTML, { shadow }); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'true'); await expect.poll(() => at(page)).toBe('2026-12-14');
    await keys(page, ['ArrowRight', '2026-12-15'], ['PageDown', '2027-01-15']); await told(page); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('opener'); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await expect(input(page)).toHaveValue('2027-01-15');
    expect(await values(page)).toEqual([{ of: 'month', value: '2027-01-15' }]); expect(await heard(page)).toEqual(['input 2027-01-15', 'change 2027-01-15']); await page.locator('#send').click(); expect(await sent(page)).toEqual(['2027-01-15']);
  });
  test('Escape closes it and changes nothing; it begins at the day of the field again', async ({ page }) => {
    await start(page, HTML, { shadow }); await opener(page).focus(); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-14'); await keys(page, ['PageDown', '2027-01-14'], ['Escape', 'opener']); await expect(box(page)).toBeHidden(); await expect(input(page)).toHaveValue('2026-12-14'); expect(await heard(page)).toEqual([]);
    await page.keyboard.press('Space'); await expect.poll(() => at(page)).toBe('2026-12-14');
  });
  test('one stop for the days: Tab goes from the days out of the box, which closes', async ({ page }) => {
    await start(page, HTML, { shadow }); await opener(page).focus(); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-14'); await keys(page, ['Shift+Tab', 'after'], ['Tab', '2026-12-14'], ['Tab', 'send']); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
  });
  test('in the field Space, F4 and Alt with the arrow open this calendar, and the focus goes back to the field', async ({ page }) => {
    await start(page, HTML, { shadow }); for (const key of ['Space', 'F4', 'Alt+ArrowDown']) { await input(page).focus(); await page.keyboard.press(key); await expect(box(page), key).toBeVisible(); await expect.poll(() => at(page)).toBe('2026-12-14'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect.poll(() => at(page), key).toBe('begins'); }
    await page.keyboard.press('F4'); await expect.poll(() => at(page)).toBe('2026-12-14'); await keys(page, ['ArrowRight', '2026-12-15']); await page.keyboard.press('Enter'); await expect.poll(() => at(page), 'and with a day too').toBe('begins'); await expect(input(page)).toHaveValue('2026-12-15');
  });
});
test('in the box the keys of the days: a week, the ends of the week, a year', async ({ page }) => {
  await start(page); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-14'); await keys(page, ['End', '2026-12-20'], ['ArrowUp', '2026-12-13'], ['Home', '2026-12-07'], ['ArrowDown', '2026-12-14'], ['Shift+PageDown', '2027-12-14'], ['Shift+PageUp', '2026-12-14']);
});
test('typed: the form gets it, and the month opens at that day', async ({ page }) => {
  await start(page); await input(page).fill('2027-03-09'); await input(page).press('Tab'); expect(await heard(page)).toEqual(['input 2027-03-09', 'change 2027-03-09']); await expect(error(page)).toBeHidden(); await opener(page).click(); await expect(page.locator('[data-el="title"]')).toHaveText('March 2027'); await expect(day(page, '2027-03-09')).toHaveAttribute('data-is', 'picked'); await expect.poll(() => at(page)).toBe('2027-03-09');
});
test('typed: a day that is not free, or out of min and max, is held back, and the field says why; a right one takes the words away', async ({ page }) => {
  await start(page); for (const wrong of ['2026-12-19', '2025-12-15']) {
    await input(page).fill(wrong); await input(page).blur(); await expect(error(page), wrong).toBeVisible(); await expect(input(page)).toHaveAttribute('aria-invalid', 'true'); await page.locator('#send').click(); expect(await sent(page), wrong).toEqual([]);
    await input(page).fill('2026-12-18'); await expect(error(page)).toBeHidden(); await page.locator('#send').click(); expect(await sent(page)).toEqual(['2026-12-18']);
  }
  await input(page).fill('2026-12-19'); expect(await input(page).evaluate(e => (e as HTMLInputElement).validationMessage)).toBe('Choose a day from Monday to Friday, in 2026 or 2027');
  await opener(page).click(); await day(page, '2026-12-21').click(); await expect(error(page)).toBeHidden(); await page.locator('#send').click(); expect(await sent(page)).toEqual(['2026-12-21']);
});
test('an error that the app wrote on the input stays', async ({ page }) => {
  await start(page); await input(page).evaluate(e => (e as HTMLInputElement).setCustomValidity('No desk is free that day')); await opener(page).click(); await day(page, '2026-12-21').click(); const says = () => input(page).evaluate(e => (e as HTMLInputElement).validationMessage); expect(await says()).toBe('No desk is free that day'); for (const text of ['2026-12-19', '2026-12-22']) { await input(page).fill(text); expect(await says(), text).toBe('No desk is free that day'); }
});
test('by mouse: a press takes a day and closes; the same day again closes too, and the app hears nothing; one that is not free does nothing', async ({ page }) => {
  await start(page); await opener(page).click(); await day(page, '2026-12-19').click({ force: true }); await expect(box(page)).toBeVisible(); await day(page, '2026-12-22').click(); await expect(box(page)).toBeHidden(); await expect(input(page)).toHaveValue('2026-12-22'); await heard(page); await opener(page).click(); await day(page, '2026-12-22').click(); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual([]); await expect(opener(page)).toBeFocused();
  await opener(page).click(); await page.mouse.click(700, 5); await expect(box(page), 'a press beside it').toBeHidden();
});
test('empty: the box begins today, and at the nearest day when today is out of reach', async ({ page }) => {
  await start(page, HTML.replace(' value="2026-12-14"', '')); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-28'); await page.keyboard.press('Escape'); await input(page).evaluate(e => { (e as HTMLInputElement).min = '2027-02-01'; }); await opener(page).click(); await expect.poll(() => at(page)).toBe('2027-02-01');
});
test('Enter that is held opens the box and takes no day; held on a day it does not open the box again', async ({ page }) => {
  await start(page); await opener(page).focus(); await page.keyboard.down('Enter'); await expect.poll(() => at(page)).toBe('2026-12-14'); for (let i = 0; i < 3; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(box(page)).toBeVisible();
  await page.keyboard.press('ArrowRight'); await page.keyboard.down('Enter'); for (let i = 0; i < 3; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(box(page)).toBeHidden(); await expect(input(page)).toHaveValue('2026-12-15');
});
test('taken, and opened again at once: it comes in at the day just taken', async ({ page }) => {
  await start(page); expect(await early(page, 'begins', `press.focus(); press.click(); one('[data-el="day"][value="2026-12-23"]').click(); press.click();`)).toEqual(['2026-12-23', '2026-12-23']); await expect(box(page)).toBeVisible();
});
test('closed, and a person goes to the button at once: the focus stays there (F4 in the field)', async ({ page }) => {
  await start(page); expect(await early(page, 'begins', "field.focus(); key(field, 'F4'); key(document, 'Escape'); press.focus();")).toEqual(['opener', 'opener']);
});
test('an app that draws the whole field again as it hears the day: the value is there, and the focus is on its button', async ({ page }) => {
  await start(page, HTML, { app: `root.addEventListener('change', e => { const el = one('[data-part="field"]'), v = e.target.value; const now = el.cloneNode(true); now.querySelector('input').value = v; el.replaceWith(now); });` });
  await opener(page).focus(); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-14'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await expect(input(page)).toHaveValue('2026-12-15'); await expect.poll(() => at(page)).toBe('opener'); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-15');
});
test('an app that draws only the days again as it hears the day: the box closes all the same', async ({ page }) => {
  await start(page, HTML, { app: "root.addEventListener('change', () => { const days = one('tbody'); days.replaceWith(days.cloneNode(true)); });" }); await opener(page).focus(); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-14'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); await expect(input(page)).toHaveValue('2026-12-15'); expect(await at(page)).toBe('opener');
});
test('a year of five digits, with no max: the box opens with its days, and nothing breaks', async ({ page }) => {
  await start(page, HTML.replace(' max="2027-12-31"', '')); await input(page).evaluate(e => { (e as HTMLInputElement).value = '12026-12-14'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await opener(page).click(); await expect(page.locator('[data-el="title"]')).toHaveText('December 9999'); await expect.poll(() => at(page)).toBe('9999-12-31'); await expect(page.locator('[data-el="day"]:not([hidden])')).toHaveCount(31);
});
test('moved in the page while it is open: the browser closes the box, and the button says so', async ({ page }) => {
  await start(page); await opener(page).click(); await expect(box(page)).toBeVisible(); await page.evaluate(() => { const form = (window as any).one('form'); form.append((window as any).one('[data-part="field"]')); }); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await opener(page).click(); await expect(box(page)).toBeVisible();
});
for (const side of ['after', 'before']) test(`a copy of the field that stands ${side} it opens its own box, and writes its own day`, async ({ page }) => {
  await start(page); await page.evaluate(side => { const old = (window as any).one('[data-part="field"]'), copy = old.cloneNode(true); copy.id = 'copy'; copy.querySelector('input').id = 'second'; copy.querySelector('label').htmlFor = 'second'; old[side](copy); }, side); await page.locator('#copy [data-el="opener"]').click(); await expect(page.locator('#copy [data-el="box"]')).toBeVisible(); await page.locator('#copy [value="2026-12-22"]').click(); await expect(page.locator('#second')).toHaveValue('2026-12-22'); await expect(input(page)).toHaveValue('2026-12-14');
  await page.locator('[data-el="opener"]').nth(side === 'after' ? 0 : 1).click(); await expect(page.locator('#copy [data-el="box"]')).toBeHidden(); await expect(page.locator('[data-el="box"]:popover-open')).toHaveCount(1);
});
test('a wrong day, then off, a right day from the app, and on again: the form goes out at once', async ({ page }) => {
  await start(page); await input(page).fill('2026-12-19'); await page.evaluate(() => { const w = window as any, el = w.one('#begins'); el.disabled = true; el.value = '2026-12-21'; w.sync(w.one('[data-part="date"]')); el.disabled = false; }); expect(await input(page).evaluate(e => (e as HTMLInputElement).checkValidity())).toBe(true);
});
test('the app says no to the opening, and to the day; with data-controlled on the part it writes the value itself', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).no = (d: any) => d.open === true; }); await opener(page).click(); await expect(box(page)).toBeHidden(); await page.evaluate(() => { (window as any).no = (d: any) => 'value' in d; }); await opener(page).click(); await day(page, '2026-12-21').click(); await expect(input(page)).toHaveValue('2026-12-14'); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual([]);
  await page.unrouteAll(); await start(page, HTML.replace('data-el="date"', 'data-el="date" data-controlled').replace('data-el="opener"', 'data-el="opener" popovertarget="b"').replace('data-el="box"', 'data-el="box" id="b"')); await opener(page).click(); await told(page); await day(page, '2026-12-21').click(); await expect(input(page)).toHaveValue('2026-12-14'); expect(await values(page)).toEqual([{ of: 'month', value: '2026-12-21' }]);
});
test('off and read only: the box does not open, and closes when the field goes off; a fieldset round it too', async ({ page }) => {
  await start(page, `<form><fieldset id="all" disabled>${bare('date')}</fieldset></form>`); await expect(opener(page)).toHaveAttribute('aria-disabled', 'true'); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden(); const off = (on: boolean) => page.locator('#all').evaluate((e, v) => { (e as HTMLFieldSetElement).disabled = v; }, on);
  await off(false); await expect(opener(page)).toHaveAttribute('aria-disabled', 'false'); await opener(page).click(); await expect(box(page)).toBeVisible(); await off(true); await expect(box(page)).toBeHidden(); await off(false);
  await input(page).evaluate(e => { (e as HTMLInputElement).readOnly = true; (window as any).sync((window as any).one('[data-part="date"]')); }); await expect(opener(page)).toHaveAttribute('aria-disabled', 'true'); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden(); await input(page).focus(); await page.keyboard.press('F4'); await expect(box(page)).toBeHidden();
});
test('a reset brings the first day back, in the month too, also for a field outside its form', async ({ page }) => {
  await start(page); await opener(page).click(); await day(page, '2026-12-21').click(); await page.locator('#reset').click(); await expect(input(page)).toHaveValue('2026-12-14'); await expect(page.locator('[data-is="picked"]')).toHaveAttribute('value', '2026-12-14');
  await page.unrouteAll(); await start(page, `<form id="f"><button type="reset" id="reset">Reset</button></form>${bare('date').replace('name="begins"', 'name="begins" form="f"')}`); await input(page).fill('2026-12-19'); await page.locator('#reset').click(); await expect.poll(() => input(page).evaluate(e => (e as HTMLInputElement).validationMessage)).toBe(''); await expect(page.locator('[data-is="picked"]')).toHaveAttribute('value', '2026-12-14');
});
test('what a screen reader hears, and axe finds nothing: closed, open and wrong', async ({ page }) => {
  await start(page); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  await expect(page.getByLabel('First day of work', { exact: true }).first()).toHaveAccessibleDescription('A day from Monday to Friday'); await expect(page.getByRole('button', { name: 'Show the calendar' })).toHaveAttribute('aria-haspopup', 'dialog'); expect(await axe()).toEqual([]);
  await opener(page).click(); await expect(page.getByRole('dialog', { name: 'First day of work' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Monday, 14 December 2026, picked' })).toBeFocused(); expect(await axe()).toEqual([]); await page.keyboard.press('Escape'); await input(page).fill('2026-12-20'); await input(page).blur(); await expect(error(page)).toBeVisible(); expect(await axe()).toEqual([]);
});
