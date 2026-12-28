// Tags in a field on the bare markup: all by key, what goes out with the form, and what one hears.
// Read: fluent2.microsoft.design (tag picker); the arrows are of docs/plans/ar-17/README.md. The list is that of lib-multiselect.spec.ts.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

const HTML = bare('tag-field'), FORM = (inside = HTML, more = '') => `<form id="f" aria-label="Tour"${more}>${inside}<input id="after" aria-label="After"><button>Save</button><button type="reset">Reset</button></form>`;
const START = (html: string, values: string[]) => html.replace('fao\nopo', values.join('\n'));
const field = (page: Page) => page.getByRole('combobox', { name: 'Stops' });
const tags = (page: Page) => page.locator('[data-part="tag"]:visible [data-el="words"]').allInnerTexts();
const cross = (page: Page, name: string) => page.getByRole('button', { name: `Remove ${name}`, exact: true });
const sent = (page: Page) => page.evaluate(() => new FormData((window as any).one('#f')).getAll('stops'));
const keys = async (page: Page, ...all: string[]) => { for (const key of all) await page.keyboard.press(key); };
/** Where the focus is: a tag by its words, else the id. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.closest('[data-part="tag"]')?.querySelector('[data-el="words"]').textContent ?? (e.id || e.textContent.trim()); });
const press = async (page: Page, key: string, want: string) => { await page.keyboard.press(key); expect(await at(page), key).toBe(want); };

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: type, pick, Backspace takes the last one away, and each value goes out with the form', async ({ page }) => {
    await open(page, FORM(), { shadow }); expect(await tags(page)).toEqual(['Faro', 'Porto']); await field(page).focus(); await page.keyboard.type('evo'); await keys(page, 'ArrowDown', 'Enter'); expect(await tags(page)).toEqual(['Évora', 'Faro', 'Porto']); await expect(page.getByRole('listbox', { name: 'Stops' })).toBeVisible(); expect(await sent(page)).toEqual(['fao', 'opo', 'evr']);
    expect(await told(page)).toEqual([{ of: 'multiselect', value: 'evr', on: true, words: 'Évora', values: ['fao', 'opo', 'evr'] }]);
    // the words that did their work are marked: the first Backspace takes them, the next one a tag
    await keys(page, 'Backspace'); await expect(field(page)).toHaveValue(''); expect(await tags(page)).toHaveLength(3); await keys(page, 'Backspace'); expect(await tags(page)).toEqual(['Évora', 'Faro']); expect(await sent(page)).toEqual(['fao', 'evr']); expect(await at(page)).toBe('stops');
    expect((await told(page)).filter(t => t.of === 'multiselect')).toEqual([{ of: 'multiselect', value: 'opo', on: false, words: 'Porto', values: ['fao', 'evr'] }]);
    await keys(page, 'Backspace', 'Backspace', 'Backspace'); expect(await tags(page)).toEqual([]); expect(await sent(page)).toEqual([]); await expect(page.locator('[data-el="tags"]')).toHaveAttribute('hidden');
  });
  test('all by key: the tags are one stop, the arrows walk over them and into the input, and the focus goes on when one is gone', async ({ page }) => {
    await open(page, FORM(START(HTML, ['bga', 'evr', 'fao', 'opo'])), { shadow }); await press(page, 'Tab', 'Porto'); await press(page, 'Tab', 'stops'); await press(page, 'Tab', 'after'); await press(page, 'Shift+Tab', 'stops');
    await press(page, 'ArrowLeft', 'Porto'); await press(page, 'ArrowLeft', 'Faro'); await press(page, 'Home', 'Braga'); await press(page, 'ArrowLeft', 'Braga'); await press(page, 'ArrowRight', 'Évora'); await press(page, 'Tab', 'stops'); await press(page, 'Shift+Tab', 'Évora');
    await press(page, 'Delete', 'Faro'); await press(page, 'Enter', 'Porto'); await press(page, 'Backspace', 'Braga'); expect(await sent(page)).toEqual(['bga']); await press(page, 'End', 'stops'); await press(page, 'ArrowLeft', 'Braga'); await press(page, 'Space', 'stops'); expect(await sent(page)).toEqual([]);
    await keys(page, 'ArrowLeft'); expect(await at(page), 'no tag is left').toBe('stops');
  });
  test('what one hears: the number and the hint with the input, the name of each cross, and what is gone', async ({ page }) => {
    await open(page, FORM(), { shadow }); await expect(field(page)).toHaveAccessibleDescription('2 picked An arrow key goes to the tags'); await expect(page.getByRole('list', { name: 'Stops that are picked' })).toBeVisible(); await expect(cross(page, 'Porto')).toBeVisible(); const line = page.locator('[data-el="told"]'); await expect(line).toHaveRole('status'); await expect(line).toHaveText('');
    await field(page).focus(); await keys(page, 'Backspace'); await expect(line).toHaveText('Porto is gone'); expect(await line.evaluate(e => e.getBoundingClientRect().width), 'nobody sees it').toBeLessThanOrEqual(1); await expect(field(page)).toHaveAccessibleDescription(/^1 picked/); await page.keyboard.type('po'); await keys(page, 'ArrowDown', 'Enter'); await expect(line, 'so the same words are said again').toHaveText('');
    expect(await page.locator('[data-el="count"]').evaluate(e => e.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
  });
});
test('Backspace with words in the input is of the words; one that is held stops when they are gone; with Ctrl it is of the browser', async ({ page }) => {
  await open(page, FORM()); await field(page).focus(); await page.keyboard.type('po'); await keys(page, 'Backspace'); await expect(field(page)).toHaveValue('p'); await page.keyboard.down('Backspace'); await page.keyboard.down('Backspace'); await page.keyboard.down('Backspace'); await page.keyboard.up('Backspace'); await expect(field(page)).toHaveValue(''); expect(await tags(page)).toEqual(['Faro', 'Porto']);
  await keys(page, 'Control+Backspace'); expect(await tags(page)).toEqual(['Faro', 'Porto']);
});
test('an arrow in the words is of the words, until the caret is at their start', async ({ page }) => {
  await open(page, FORM()); await field(page).focus(); await page.keyboard.type('po'); await press(page, 'ArrowLeft', 'stops'); await press(page, 'ArrowLeft', 'stops'); await keys(page, 'Shift+ArrowRight'); await press(page, 'ArrowLeft', 'stops'); await press(page, 'ArrowLeft', 'Porto');
});
test('from right to left the arrows change places', async ({ page }) => {
  await open(page, FORM(), { dir: 'rtl' }); await field(page).focus(); await press(page, 'ArrowRight', 'Porto'); await press(page, 'ArrowRight', 'Faro'); await press(page, 'ArrowLeft', 'Porto'); await press(page, 'ArrowLeft', 'stops');
});
test('a mouse on the cross takes it away, moves no focus and leaves the list open; one on the ground opens the list', async ({ page }) => {
  await open(page, FORM(), { css: '[data-part="tag-field"] { padding: 20px 80px 20px 0 }' }); await cross(page, 'Porto').click(); expect(await tags(page)).toEqual(['Faro']); expect(await at(page)).toBe('');
  const list = page.getByRole('listbox', { name: 'Stops' }), box = (await page.locator('[data-part="tag-field"]').boundingBox())!; await page.mouse.click(box.x + 30, box.y + 5); await expect(list).toBeVisible(); expect(await at(page)).toBe('stops');
  await cross(page, 'Faro').click(); await expect(list).toBeVisible(); expect(await at(page)).toBe('stops'); expect(await sent(page)).toEqual([]); await page.getByRole('button', { name: 'Show the stops' }).click(); await expect(list).toHaveCount(0);
});
test('the list hangs on the whole field, as wide as it is, and goes along when the tags take one more line', async ({ page }) => {
  await open(page, `<div style="width: 330px">${FORM()}</div>`, { css: 'form { margin: 0 } [data-part="tag"] { min-width: 80px }' }); await field(page).focus(); await keys(page, 'ArrowDown'); await drawn(page);
  expect(await page.evaluate(() => { const a = (window as any).one('[data-part="tag-field"]').getBoundingClientRect(), b = (window as any).one('#stops').getBoundingClientRect(); return b.left > a.left; }), 'the input is a piece of it').toBe(true);
  const place = () => page.evaluate(() => { const [a, b] = ['[data-part="tag-field"]', '[data-el="box"]'].map(s => (window as any).one(s).getBoundingClientRect()); return { left: b.left - a.left, wide: b.width - a.width, under: Math.round(b.top - a.bottom), high: a.height }; }), was = await place(); expect([was.wide, was.under]).toEqual([0, 4]);
  await keys(page, 'Home'); for (const name of ['Braga', 'Évora']) await page.getByRole('option', { name }).click(); await drawn(page); const now = await place(); expect(now.high).toBeGreaterThan(was.high); expect(now.under).toBe(4);
});
test('one that is off stays: Backspace takes the one before it, its button says so, and a disabled or read-only field keeps all', async ({ page }) => {
  await open(page, FORM(HTML.replace('data-el="option" data-value="opo"', 'data-el="option" aria-disabled="true" data-value="opo"'))); await expect(cross(page, 'Porto')).toHaveAttribute('aria-disabled', 'true'); await field(page).focus(); await press(page, 'ArrowLeft', 'Porto'); await keys(page, 'Enter', 'Delete'); expect(await tags(page)).toEqual(['Faro', 'Porto']); await keys(page, 'End', 'Backspace'); expect(await tags(page)).toEqual(['Porto']); expect(await page.evaluate(() => { const w = window as any; return w.lib.multiselect.letGo(w.one('[data-part="multiselect"]'), 'opo'); }), 'not in code either').toBe(false);
  await open(page, FORM(HTML.replace('id="stops"', 'id="stops" readonly'))); await field(page).focus(); await keys(page, 'Backspace'); await cross(page, 'Faro').click({ force: true }); expect(await tags(page)).toEqual(['Faro', 'Porto']);
  await open(page, FORM(HTML.replace('id="stops"', 'id="stops" disabled'))); await cross(page, 'Faro').click({ force: true }); expect(await tags(page)).toEqual(['Faro', 'Porto']); await expect(cross(page, 'Faro')).toHaveAttribute('aria-disabled', 'true'); expect(await sent(page)).toEqual([]);
  expect(await page.evaluate(() => { const w = window as any; return w.lib.multiselect.letGo(w.one('[data-part="multiselect"]'), 'fao'); }), 'not in code either').toBe(false);
  await page.evaluate(() => { (window as any).one('#stops').disabled = false; }); await expect(cross(page, 'Faro')).toHaveAttribute('aria-disabled', 'false');
});
test('the app says no: the tag stays, at the tag or at the field, and the focus with it', async ({ page }) => {
  for (const no of ['d => "values" in d', 'd => !("values" in d)']) { await open(page, FORM(), { app: `window.no = ${no};` }); await cross(page, 'Faro').focus(); await press(page, 'Delete', 'Faro'); expect(await tags(page)).toEqual(['Faro', 'Porto']); expect(await sent(page)).toEqual(['fao', 'opo']); await expect(page.locator('[data-el="told"]')).toHaveText(''); }
});
test('a fieldset that goes on, a field that is no longer read-only and an answer that is on again are heard: Backspace and the cross take the tag', async ({ page }) => {
  const OFF = 'aria-disabled="true"', set = (does: string) => page.evaluate(does), ways: [string, string][] = [[FORM(`<fieldset id="set" disabled>${HTML}</fieldset>`), "one('#set').disabled = false"], [FORM(HTML.replace('id="stops"', 'id="stops" readonly')), "one('#stops').readOnly = false"], [FORM(HTML.replace('data-el="option" data-value="opo"', `data-el="option" ${OFF} data-value="opo"`)), "one('[data-el=\"option\"][data-value=\"opo\"]').removeAttribute('aria-disabled')"]];
  for (const [html, does] of ways) {
    await open(page, html); await set(does); await field(page).focus(); await keys(page, 'Backspace'); expect(await tags(page), does).toEqual(['Faro']);
    await open(page, html); await set(does); await cross(page, 'Porto').click({ force: true }); expect(await tags(page), does).toEqual(['Faro']);
    await open(page, html); await set(does); await cross(page, 'Porto').evaluate((e: HTMLElement) => e.click()); expect(await tags(page), `${does}: a click with no mouse, as of a screen reader`).toEqual(['Faro']);
    await open(page, html); await set(does); await cross(page, 'Porto').focus(); await press(page, 'Delete', 'Faro'); expect(await tags(page), does).toEqual(['Faro']);
  }
});
test('an app that listens only after mount can say no too, and hears the tag before the field', async ({ page }) => {
  await open(page, FORM()); await page.evaluate(() => { const w = window as any; w.heard = []; w.root.addEventListener('partchange', (e: any) => { w.heard.push(e.target.dataset.part); if (w.stay && !('values' in e.detail)) e.preventDefault(); }); w.stay = true; });
  await cross(page, 'Faro').click(); expect(await tags(page)).toEqual(['Faro', 'Porto']); await page.evaluate(() => { (window as any).stay = false; (window as any).heard = []; }); await cross(page, 'Faro').click(); expect(await tags(page)).toEqual(['Porto']); expect(await page.evaluate(() => (window as any).heard.slice(0, 2))).toEqual(['tag', 'multiselect']);
});
test('words that one is typing stay when a tag goes: whole ones are picked, others are told as wrong', async ({ page }) => {
  await open(page, FORM()); await field(page).focus(); await page.keyboard.type('Braga'); await cross(page, 'Faro').click(); await keys(page, 'Tab'); expect(await tags(page)).toEqual(['Braga', 'Porto']);
  await open(page, FORM()); await field(page).focus(); await page.keyboard.type('zzz'); await cross(page, 'Faro').click(); await keys(page, 'Tab'); await expect(field(page)).toHaveValue('zzz'); await expect(page.getByText('Choose stops from the list.')).toBeVisible();
});
test('Delete in the empty input takes nothing: all tags would go at once', async ({ page }) => {
  await open(page, FORM()); await field(page).focus(); await keys(page, 'Delete'); expect(await tags(page)).toEqual(['Faro', 'Porto']);
});
test('the line of what is gone is empty when the tag is back after a reset', async ({ page }) => {
  await open(page, FORM()); await field(page).focus(); await keys(page, 'Backspace'); await expect(page.locator('[data-el="told"]')).toHaveText('Porto is gone'); await page.getByRole('button', { name: 'Reset' }).click(); await expect.poll(() => tags(page)).toEqual(['Faro', 'Porto']); await expect(page.locator('[data-el="told"]')).toHaveText('');
});
test('one is needed: with none left there is no error until the person leaves, then the form is not sent', async ({ page }) => {
  await open(page, FORM(START(HTML, ['fao']).replace('id="stops"', 'id="stops" required')), { app: 'window.sent = 0; root.addEventListener("submit", e => { e.preventDefault(); sent++; });' }); const error = page.getByText('Choose stops from the list.'); await field(page).focus(); await keys(page, 'Backspace'); await expect(error).toBeHidden(); await keys(page, 'Tab', 'Tab'); await expect(error).toBeVisible();
  await page.getByRole('button', { name: 'Save' }).click(); expect(await page.evaluate(() => (window as any).sent)).toBe(0); await page.keyboard.type('por'); await keys(page, 'ArrowDown', 'Enter'); await expect(error).toBeHidden(); await page.getByRole('button', { name: 'Save' }).click(); expect(await page.evaluate(() => (window as any).sent)).toBe(1);
});
test('a reset brings the first tags back, in the form and outside it; what the app writes shows too', async ({ page }) => {
  for (const html of [FORM(), `${FORM('')}${HTML.replaceAll('data-el="input"', 'data-el="input" form="f"').replace('<textarea', '<textarea form="f"').replace(/<span data-el="count">.*?<\/span>/, '')}`]) {
    await open(page, html); await cross(page, 'Faro').click(); await field(page).focus(); await keys(page, 'Backspace'); expect(await tags(page)).toEqual([]); await page.getByRole('button', { name: 'Reset' }).click(); await expect.poll(() => tags(page)).toEqual(['Faro', 'Porto']); expect(await sent(page)).toEqual(['fao', 'opo']);
    await page.evaluate(() => { const w = window as any; w.one('[data-el="value"]').value = 'bga'; w.sync(w.one('[data-part="multiselect"]')); }); expect(await tags(page)).toEqual(['Braga']);
  }
});
test('answers that come later: the app adds the tag before the answer is taken, and it shows', async ({ page }) => {
  await open(page, FORM(), { app: `const li = document.createElement('li'); li.dataset.el = 'option'; li.dataset.value = 'lis'; li.textContent = 'Lisbon'; one('[data-el="list"]').append(li);
    root.addEventListener('partchange', e => { const { value, on, words } = e.detail; if (!on || !e.detail.option || one('[data-part="tag"][data-value="' + value + '"]')) return; const tag = one('[data-part="tag"]').cloneNode(true); tag.dataset.value = value; tag.hidden = true; tag.querySelector('[data-el="words"]').textContent = words; for (const e of tag.querySelectorAll('*')) { e.removeAttribute('id'); e.removeAttribute('aria-labelledby'); } one('[data-el="tags"]').append(tag); });` });
  await field(page).focus(); await page.keyboard.type('lis'); await keys(page, 'ArrowDown', 'Enter'); await expect.poll(() => tags(page)).toEqual(['Faro', 'Porto', 'Lisbon']); await expect(cross(page, 'Lisbon')).toBeVisible(); await keys(page, 'Backspace', 'Backspace'); expect(await tags(page)).toEqual(['Faro', 'Porto']);
});
test('the app draws the state: the library sends the event, writes nothing, and still walks over the tags', async ({ page }) => {
  await open(page, FORM(HTML.replace('data-part="multiselect"', 'data-part="multiselect" data-controlled'))); await page.locator('#stops').focus(); await press(page, 'ArrowLeft', 'Porto'); await keys(page, 'End', 'Backspace'); expect((await told(page)).filter(t => 'values' in t)).toEqual([{ of: 'multiselect', value: 'opo', on: false, values: ['fao'] }]); expect(await tags(page)).toEqual(['Faro', 'Porto']); expect(await sent(page)).toEqual(['fao', 'opo']); for (const name of ['aria-disabled', 'tabindex']) await expect(cross(page, 'Porto')).not.toHaveAttribute(name);
});
test('with no script the tags and the values of the start are there', async ({ page }) => {
  await open(page, FORM(), { script: false }); expect(await page.locator('[data-part="tag"]:visible').count()).toBe(2); expect(await page.evaluate(() => new FormData(document.forms[0]).get('stops'))).toBe('fao\r\nopo'.replace('\r', ''));
});
test('axe finds nothing: with tags, with none, with the list open and wrong', async ({ page }) => {
  await open(page, `<main><h1>A tour</h1>${FORM(HTML.replace('id="stops"', 'id="stops" required'))}</main>`); const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await axe(); await field(page).focus(); await keys(page, 'ArrowDown'); await axe(); await keys(page, 'Escape', 'Backspace', 'Backspace', 'Tab', 'Tab'); await expect(page.getByText('Choose stops from the list.')).toBeVisible(); await axe();
});
