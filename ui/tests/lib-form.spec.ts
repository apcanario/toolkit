// Select, checkbox, radio, link, danger, search, alert, table: what a person does with them, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, refuse, said } from './lib-page.ts';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => { expect(errors).toEqual([]); });
const box = (page: Page, name: string) => page.getByRole('checkbox', { name });
const state = (page: Page) => page.getByRole('checkbox').evaluateAll(all => all.map(b => (b as HTMLInputElement).indeterminate ? 'some' : (b as HTMLInputElement).checked ? 'on' : 'off').join(' '));
const rows = (page: Page) => page.locator('tbody th').allTextContents();

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('select: the label names it, the hint is read, nothing chosen is an error only after a person leaves it, and the app can refuse', async ({ page }) => {
    await open(page, 'select', shadow);
    const list = page.getByRole('combobox', { name: 'Sound' }), error = page.locator('[data-el="error"]');
    await expect(list).toHaveAccessibleDescription('It plays when you write.');
    await expect(error).toBeHidden();
    await list.selectOption('Wind');
    await expect(error).toBeHidden();
    await list.selectOption('');
    await expect(error).toBeVisible();
    await expect(list).toHaveAttribute('aria-invalid', 'true');
    await expect(list).toHaveAccessibleDescription('It plays when you write. Choose one of the sounds.');
    await list.selectOption('Sea');
    await expect(error).toBeHidden();
    await expect(list).toHaveAttribute('aria-invalid', 'false');
    expect(await said(page)).toEqual([{ valid: false }, { valid: true }]);
    await refuse(page);
    await list.selectOption('');
    await expect(error).toBeHidden();
  });

  test('checkbox: the first one leads: some, all, none; one that is off does not count and does not turn; the app can refuse', async ({ page }) => {
    await open(page, 'checkbox', shadow);
    await expect(page.getByRole('group', { name: 'Remind me of' })).toBeVisible();
    expect(await state(page)).toBe('some on off on');
    await page.getByText('Write').click();
    expect(await state(page)).toBe('on on on on');
    await box(page, 'All three').click();
    expect(await state(page)).toBe('off off off off');
    await box(page, 'Stretch').press('Space');
    expect(await state(page)).toBe('some on off off');
    await box(page, 'All three').click();
    expect(await state(page), 'from some to all').toBe('on on on on');
    expect(await said(page)).toEqual([{ on: false }, { on: true }]);
    // one that is off: without this rule the leader could never be on, nor go off again
    await box(page, 'All three').click();
    await box(page, 'Write').evaluate(b => { (b as HTMLInputElement).disabled = true; });
    await box(page, 'All three').click();
    expect(await state(page)).toBe('on on off on');
    await box(page, 'All three').click();
    expect(await state(page)).toBe('off off off off');
    await refuse(page);
    await box(page, 'All three').click();
    expect(await state(page), 'the app said no').toBe('off off off off');
  });

  test('checkbox: a form that goes back to its start takes the leader with it; the app turns a box in code and calls sync()', async ({ page }) => {
    await open(page, 'checkbox', shadow, { html: `<form><fieldset data-part="checkbox" data-el="set"><label data-el="item"><input data-el="box" type="checkbox" data-all><span>All</span></label><label data-el="item"><input data-el="box" type="checkbox" checked><span>One</span></label><label data-el="item"><input data-el="box" type="checkbox"><span>Two</span></label></fieldset><button type="reset">Back</button></form>` });
    await box(page, 'All').click();
    expect(await state(page)).toBe('on on on');
    await page.getByRole('button', { name: 'Back' }).click();
    await expect.poll(() => state(page)).toBe('some on off');
    await box(page, 'Two').evaluate(b => { (b as HTMLInputElement).checked = true; (window as any).lib.sync(b.closest('[data-part]')); });
    expect(await state(page)).toBe('on on on');
  });

  test('radio: one stop of the keyboard, the arrows go and choose, a tap on the words counts', async ({ page, browserName }) => {
    await open(page, 'radio', shadow);
    const on = () => page.locator('input:checked').getAttribute('value');
    await expect(page.getByRole('group', { name: 'Remind me' })).toBeVisible();
    await page.getByRole('radio', { name: '10 minutes before' }).focus();
    if (browserName !== 'webkit') { await page.keyboard.press('ArrowDown'); expect(await on()).toBe('60'); }
    await page.getByText('When it starts').click();
    expect(await on()).toBe('0');
    await expect(page.locator('input:checked')).toHaveCount(1);
  });

  test('search: the button is there while there are words, it empties them, says so with input, and gives the focus back', async ({ page }) => {
    await open(page, 'search', shadow);
    const find = page.getByRole('searchbox', { name: 'Find a recording' }), clear = page.locator('[data-el="clear"]');
    await expect(page.getByRole('status')).toHaveText('2 of 14 recordings');
    await expect(clear).toHaveAccessibleName('Clear the search');
    await page.evaluate(() => { const w = window as any; w.heard = []; w.root.addEventListener('input', (e: Event) => w.heard.push((e.target as HTMLInputElement).value)); });
    await clear.click();
    await expect(find).toHaveValue('');
    await expect(find).toBeFocused();
    await expect(clear).toBeHidden();
    expect(await page.evaluate(() => (window as any).heard), 'the app hears it as typed').toEqual(['']);
    await find.fill('sea');
    await expect(clear).toBeVisible();
    await refuse(page);
    await clear.click();
    await expect(find, 'the app said no').toHaveValue('sea');
  });

  test('search in a sheet: the way out of the keyboard empties the words first, and closes the sheet the second time', async ({ page }) => {
    await open(page, 'search', shadow, { html: `<dialog open><form data-part="search" data-el="search" role="search"><label data-el="label" for="q">Find</label><input data-el="input" id="q" type="search" value="rain"><button type="button" data-el="clear" aria-label="Clear">x</button></form></dialog>` });
    await page.locator('dialog').evaluate(d => { (d as HTMLDialogElement).close(); (d as HTMLDialogElement).showModal(); });
    await page.locator('input').focus();
    await page.keyboard.press('Escape');
    await expect(page.locator('input')).toHaveValue('');
    await expect(page.locator('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toBeHidden();
  });

  test('table: a head sorts by number, by word and by the value of a cell, up and then down; the focus stays, and the app can refuse', async ({ page }) => {
    await open(page, 'table', shadow);
    const head = (name: string) => page.getByRole('button', { name }), order = () => page.locator('thead th').evaluateAll(all => all.map(th => th.getAttribute('aria-sort')));
    await expect(page.getByRole('region', { name: 'This week' })).toHaveAttribute('tabindex', '0');
    await expect(page.getByRole('table', { name: 'This week' })).toBeVisible();
    await head('Minutes').click();
    expect(await rows(page), 'as numbers: 95 before 120').toEqual(['Stretch', 'Read', 'Swim', 'Long run', 'Write']);
    expect(await order()).toEqual([null, null, 'ascending', null]);
    await head('Minutes').click();
    expect(await rows(page)).toEqual(['Write', 'Long run', 'Swim', 'Read', 'Stretch']);
    expect(await focused(page)).toBe('Minutes');
    await head('Day').press('Enter');
    expect(await rows(page), 'as days and not as words').toEqual(['Stretch', 'Write', 'Swim', 'Long run', 'Read']);
    await head('Thing').click();
    expect(await rows(page)).toEqual(['Long run', 'Read', 'Stretch', 'Swim', 'Write']);
    expect((await said(page)).at(-1)).toEqual({ column: 0, order: 'ascending' });
    await refuse(page);
    await head('Times').click();
    expect(await rows(page), 'the app said no').toEqual(['Long run', 'Read', 'Stretch', 'Swim', 'Write']);
    expect(await order()).toEqual(['ascending', null, null, null]);
  });
});

test('table: lines that are equal keep their order, an empty cell is last both ways, and the sum stays at the foot', async ({ page }) => {
  await open(page, 'table', false, { html: `<div data-part="table" data-el="table"><table data-el="grid"><caption>Sums</caption><thead><tr><th scope="col">Thing</th><th scope="col" data-number><button type="button">Sum</button></th></tr></thead><tbody><tr><th scope="row">a</th><td data-number>2</td></tr><tr><th scope="row">b</th><td data-number></td></tr><tr><th scope="row">c</th><td data-number>-1</td></tr><tr><th scope="row">d</th><td data-number>2</td></tr></tbody><tfoot><tr><th scope="row">All</th><td data-number>3</td></tr></tfoot></table></div>` });
  const sum = page.getByRole('button', { name: 'Sum' });
  await sum.click();
  expect(await rows(page)).toEqual(['c', 'a', 'd', 'b']);
  await sum.click();
  expect(await rows(page)).toEqual(['a', 'd', 'c', 'b']);
  await expect(page.locator('tr').last()).toContainText('All');
});

test('table: at 360 px the box scrolls and not the page; the head and the names stay, and numbers stand at the right', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page, 'table', false);
  const at = () => page.evaluate(() => { const box = document.querySelector('[data-part="table"]')!, of = (s: string) => { const r = document.querySelector(s)!.getBoundingClientRect(), b = box.getBoundingClientRect(); return [Math.round(r.left - b.left), Math.round(r.top - b.top)]; }; return { head: of('thead th:nth-child(2)')[1], name: of('tbody th')[0], corner: of('thead th') }; });
  await page.addStyleTag({ content: '[data-part="table"] { height: 150px; width: 240px } th, td { padding: 10px 14px }' });
  await page.locator('[data-part="table"]').evaluate(box => { box.scrollTop = 60; box.scrollLeft = 70; });
  expect(await page.locator('[data-part="table"]').evaluate(box => [box.scrollTop, box.scrollLeft]), 'it scrolls both ways').toEqual([60, 70]);
  expect(await at()).toEqual({ head: 0, name: 0, corner: [0, 0] });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  expect(await page.locator('td[data-number]').evaluateAll(all => [...new Set(all.map(td => getComputedStyle(td).textAlign))])).toEqual(['end']);
});

test('link, danger, alert: no code, and native elements that say what they are', async ({ page }) => {
  await open(page, 'link', false);
  await expect(page.getByRole('link')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'w3.org' })).toHaveAttribute('rel', 'external');
  await open(page, 'danger', false);
  expect(await page.getByRole('button').allTextContents(), 'the way back comes first').toEqual(['Keep them', 'Delete 3 recordings']);
  await open(page, 'alert', false);
  expect(await page.locator('[data-kind]').evaluateAll(all => all.map(a => a.getAttribute('data-kind')))).toEqual(['info', 'success', 'warning', 'fault']);
});
