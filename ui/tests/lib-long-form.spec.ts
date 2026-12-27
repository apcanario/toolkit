// The long form on the bare markup: a wrong form is not sent, the focus goes to the list of errors, and each line leads to its field; groups, one column or two, which fields must be filled in.
// Read: www.w3.org/WAI/tutorials/forms/ (notifications, grouping, instructions) and the techniques G139 and H90 of WCAG 2.2.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn } from './drawn';

const APP = `window.sent = []; root.addEventListener('submit', e => { e.preventDefault(); sent.push(Object.fromEntries(new FormData(e.target))); });`;
const sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0) as any[]);
const lines = (page: Page) => page.locator('[data-el="line"]:visible').allInnerTexts();
const LIST = 'the list of errors', FIRM = 'Name: write the name of the firm', MAIL = 'Email: write the whole address, with its @';
const faults = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 800, height: 700 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a wrong form sent by key: it is not sent, the focus is on the list of errors, each line leads to its field, and the repaired form goes out', async ({ page }) => {
    await open(page, `<button type="button" id="before">Before</button>${bare('form')}`, { shadow, app: APP });
    const list = page.getByRole('group', { name: 'Not sent: this is missing or wrong' });
    await expect(list).toHaveCount(0);
    await page.locator('#before').focus(); await press(page, 'Tab', 'firm'); await page.keyboard.press('Enter');
    expect(await at(page)).toBe(LIST); await expect(list).toBeVisible(); expect(await lines(page)).toEqual([FIRM, MAIL]); expect(await sent(page)).toEqual([]); expect(await told(page)).toContainEqual({ of: 'form', valid: false, wrong: ['firm', 'mail'] });
    for (const [id, words] of [['firm', 'Write the name'], ['mail', 'Write the whole address, with its @']]) { await expect(page.locator(`#${id}`)).toHaveAttribute('aria-invalid', 'true'); await expect(page.locator(`#${id}`)).toHaveAccessibleDescription(words); }
    // the second line: its field
    await press(page, 'Tab', FIRM); await press(page, 'Tab', MAIL); await press(page, 'Enter', 'mail'); expect(page.url(), 'the address stays').not.toContain('#');
    await page.keyboard.type('desk@example.com'); await expect(page.locator('[data-el="line"]').nth(1)).toHaveAttribute('data-mended', ''); expect(await lines(page), 'the list stays while a person types').toEqual([FIRM, MAIL]);
    // sent again: one line is left
    await page.keyboard.press('Enter'); expect(await at(page)).toBe(LIST); expect(await lines(page)).toEqual([FIRM]); expect(await sent(page)).toEqual([]);
    await press(page, 'Tab', FIRM); await press(page, 'Enter', 'firm'); await page.keyboard.type('Harbour School'); await press(page, 'Tab', 'ref'); await press(page, 'Tab', 'mail'); await press(page, 'Tab', 'Save'); await page.keyboard.press('Space');
    expect(await sent(page)).toEqual([{ firm: 'Harbour School', ref: '', mail: 'desk@example.com' }]); await expect(list).toHaveCount(0); expect((await told(page)).at(-1)).toEqual({ of: 'form', valid: true, wrong: [] });
  });
  test('which fields must be filled in: said by the browser, the words at the others, and the line at the top; groups with a name', async ({ page }) => {
    await open(page, bare('form'), { shadow });
    for (const [name, must] of [['Name', true], ['Number (optional)', false], ['Email', true]] as [string, boolean][]) expect(await page.getByRole('textbox', { name }).evaluate((e: HTMLInputElement) => e.required), name).toBe(must);
    await expect(page.locator('[data-el="note"]')).toBeVisible();
    await expect(page.getByRole('form', { name: 'New customer' })).toBeVisible();
    for (const name of ['Customer', 'Invoices']) await expect(page.getByRole('group', { name })).toBeVisible();
  });
  test('two columns where there is room, one where there is not, and the Tab key goes as one reads', async ({ page }) => {
    await open(page, bare('form').replace('<div data-part="field" data-el="field"><label data-el="label" for="mail">', '<div data-part="field" data-el="field" data-wide><label data-el="label" for="mail">').replace('<div data-el="fields">', '<div data-el="fields" data-columns="2">'), { shadow });
    const place = () => page.evaluate(() => ['firm', 'ref', 'mail'].map(id => { const r = (window as any).root.getElementById(id).closest('[data-part="field"]').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) }; }));
    let [a, b, c] = await place(); expect(b.y).toBe(a.y); expect(b.x).toBeGreaterThan(a.x + a.w / 2); expect(c.w, 'one over both').toBeGreaterThan(a.w * 1.8);
    await page.setViewportSize({ width: 390, height: 700 }); [a, b, c] = await place(); expect(b.x).toBe(a.x); expect(b.y).toBeGreaterThan(a.y); expect(c.w).toBe(a.w);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.locator('#firm').focus(); await press(page, 'Tab', 'ref'); await press(page, 'Tab', 'mail');
  });
});

const TICKS = `<form data-part="form" aria-label="Terms"><div data-el="errors" hidden><h3 data-el="heading">Not sent</h3><ul><li data-el="line" hidden><a href="#kind">Kind: choose one</a></li><li data-el="line" hidden><a href="#terms">Terms: say yes to them</a></li><li data-el="line" hidden><a href="#land">Country: choose one</a></li></ul></div>
  <fieldset data-part="radio" data-el="set" id="kind"><legend>Kind</legend><label><input type="radio" name="kind" value="a" required id="ka">A firm</label><label><input type="radio" name="kind" value="b" id="kb">A person</label></fieldset>
  <label><input type="checkbox" id="terms" name="terms" required>Terms</label><div data-part="select" data-el="select"><label data-el="label" for="land">Country</label><select data-el="input" id="land" name="land" required><option value="">Choose one</option><option>Portugal</option></select><p data-el="error" hidden>Choose one</p></div>
  <button data-part="button">Save</button><button data-part="button" formnovalidate name="draft" value="1">Save a draft</button><button type="reset">Empty</button></form>`;
test('a set of radios, a box and a select have their lines; a line leads to the first of a set', async ({ page }) => {
  await open(page, TICKS, { app: APP }); await page.getByRole('button', { name: 'Save', exact: true }).focus(); await page.keyboard.press('Enter');
  expect(await lines(page)).toEqual(['Kind: choose one', 'Terms: say yes to them', 'Country: choose one']); expect((await told(page)).at(-1).wrong, 'a set is one answer').toEqual(['ka', 'terms', 'land']);
  await page.keyboard.press('Tab'); await press(page, 'Enter', 'ka'); await page.keyboard.press('ArrowDown'); await expect(page.locator('[data-el="line"]').first()).toHaveAttribute('data-mended', '');
  await page.locator('a[href="#land"]').click(); expect(await at(page)).toBe('land'); await expect(page.locator('#land')).toHaveAttribute('aria-invalid', 'true');
});
test('a draft goes out as it is, and a reset takes the list away', async ({ page }) => {
  await open(page, TICKS, { app: APP }); await page.getByRole('button', { name: 'Save a draft' }).click(); expect(await sent(page)).toHaveLength(1);
  await page.getByRole('button', { name: 'Save', exact: true }).click(); expect(await lines(page)).toHaveLength(3); await page.getByRole('button', { name: 'Empty' }).click(); await drawn(page); await expect(page.locator('[data-el="errors"]')).not.toBeVisible();
});
test('the server says no: the app writes its rule and calls look(); the app can keep the list for itself; with no line the focus goes to the first wrong field', async ({ page }) => {
  await open(page, bare('form'), { app: APP });
  await page.locator('#firm').fill('North Mill'); await page.locator('#mail').fill('mill@example.com');
  await page.evaluate(() => { (window as any).root.getElementById('firm').setCustomValidity('taken'); return (window as any).lib.form.look((window as any).one('form')); });
  expect(await at(page)).toBe(LIST); expect(await lines(page)).toEqual([FIRM]); await expect(page.locator('#firm')).toHaveAttribute('aria-invalid', 'true');
  await page.evaluate(() => { const box = (window as any).one('[data-el="errors"]'); box.hidden = true; (window as any).no = (d: any) => d.wrong; }); await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('[data-el="errors"]')).not.toBeVisible(); expect(await at(page)).toBe('firm'); expect(await sent(page)).toEqual([]);
});
test('look() in code takes away the error of a field that is right now', async ({ page }) => {
  await open(page, bare('form'), { app: APP }); await page.locator('#mail').fill('mill@example.com'); await page.locator('#firm').fill('North Mill');
  const look = (rule: string) => page.evaluate(rule => { (window as any).root.getElementById('firm').setCustomValidity(rule); return (window as any).lib.form.look((window as any).one('form')); }, rule);
  expect(await look('taken')).toBe(false); await expect(page.locator('#firm')).toHaveAttribute('aria-invalid', 'true'); expect(await look('')).toBe(true); await expect(page.locator('#firm')).toHaveAttribute('aria-invalid', 'false'); await expect(page.getByText('Write the name', { exact: true })).not.toBeVisible();
});
test('a field outside the form, a set where one is wrong, and a hidden value in a set; a reset that the app refuses', async ({ page }) => {
  await open(page, `<form data-part="form" id="f" aria-label="Day"><div data-el="errors" hidden><h3 data-el="heading">Not sent</h3><ul><li data-el="line" hidden><a href="#day">Day: write the year</a></li><li data-el="line" hidden><a href="#terms">Terms: say yes</a></li><li data-el="line" hidden><a href="#far">Name: write it</a></li></ul></div>
    <fieldset id="day"><legend>Day</legend><input id="d" aria-label="Day" value="1"><input id="y" aria-label="Year" required></fieldset><fieldset id="terms"><legend>Terms</legend><input type="hidden" name="t" value="0"><label><input type="checkbox" id="t" name="t" required>Yes</label></fieldset><button>Save</button><button type="reset">Empty</button></form><input id="far" form="f" aria-label="Name" required>`, { app: APP });
  await page.getByRole('button', { name: 'Save' }).press('Enter'); await page.getByRole('link', { name: /Day/ }).press('Enter'); expect(await at(page)).toBe('y'); await page.getByRole('link', { name: /Terms/ }).press('Enter'); expect(await at(page)).toBe('t');
  await page.getByRole('link', { name: /Name/ }).press('Enter'); expect(await at(page)).toBe('far'); await page.keyboard.type('x'); await expect(page.locator('[data-el="line"]').last()).toHaveAttribute('data-mended', '');
  await page.evaluate(() => (window as any).one('form').addEventListener('reset', (e: Event) => e.preventDefault())); await page.getByRole('button', { name: 'Empty' }).click(); await drawn(page); expect(await lines(page)).toHaveLength(3);
});
test('in a dialog that is as wide as what is in it the form has its width', async ({ page }) => {
  await open(page, `<dialog open>${bare('form')}</dialog>`); expect(await page.locator('form').evaluate(e => e.getBoundingClientRect().width)).toBeGreaterThan(150);
});
test('the line brings the name of the field into view and not the field alone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 300 }); await open(page, bare('form'), { css: '[data-el="field"] { padding: 40px 0 } input { display: block }' });
  await page.locator('#mail').fill('x'); await page.keyboard.press('Enter'); await page.locator('a[href="#mail"]').focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('mail');
  await expect(page.locator('[for="mail"]')).toBeInViewport({ ratio: 1 }); await expect(page.locator('#mail')).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Save' }).press('Enter'); await expect(page.locator('[data-el="heading"]')).toBeInViewport({ ratio: 1 });
});
test('data-controlled: the library stops a wrong form and brings the focus to the list that the app shows', async ({ page }) => {
  await open(page, bare('form').replace('data-el="form"', 'data-el="form" data-controlled novalidate'), { app: `${APP} root.addEventListener('partchange', e => { if (e.detail.wrong) setTimeout(() => { for (const x of root.querySelectorAll('[data-el="errors"], [data-el="line"]')) x.hidden = e.detail.valid; }); });` });
  expect(await page.locator('[data-el="errors"]').getAttribute('role')).toBe(null); await page.evaluate(() => (window as any).one('[data-el="errors"]').setAttribute('tabindex', '-1'));
  await page.getByRole('button', { name: 'Save' }).press('Enter'); await expect.poll(() => at(page)).toBe(LIST); expect(await sent(page)).toEqual([]);
});
test('with no script the browser itself does not send it', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, bare('form'), { script: false });
  await page.getByRole('button', { name: 'Save' }).click(); await expect(page.locator('#firm')).toBeFocused(); expect(page.url()).toBe('http://desk.test/page.html'); await page.context().close();
});
test('axe finds nothing, empty and sent wrong', async ({ page }) => {
  await open(page, `<main><h1>Page</h1><h2>Customers</h2>${bare('form')}</main>`, { css: 'li a { display: block; min-height: 24px }' });
  expect(await faults(page)).toEqual([]); await page.getByRole('button', { name: 'Save' }).press('Enter'); expect(await lines(page)).toHaveLength(2); expect(await faults(page)).toEqual([]);
});
