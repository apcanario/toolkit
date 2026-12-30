// Pick many on the bare markup: 500 answers, an app that is slow, none found, and all values that go out with the form; by key alone.
// The keys and roles: www.w3.org/WAI/ARIA/apg/patterns/combobox/ and listbox/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { steady } from './steady';
import { drawn } from './drawn';

const NAMES = Array.from({ length: 500 }, (_, i) => `${['Harbour', 'North', 'Évora', 'Mill', 'Garden'][i % 5]} ${['School', 'Bakery', 'Press', 'Clinic'][i % 4]} ${i + 1}`);
const options = (names: string[]) => names.map((n, i) => `<li data-el="option" data-value="c${i + 1}">${n}</li>`).join('');
const part = (names: string[], { more = '', required = true, name = 'customers', value = '' } = {}) => `<div data-part="multiselect" data-el="multiselect" data-text="{count} picked" ${more}><label data-el="label" for="${name}">Customers</label>
  <input data-el="input" id="${name}" type="text" ${required ? 'required' : ''}><span data-el="count" hidden>0 picked</span><button type="button" data-el="open" aria-label="Show the customers">v</button><textarea data-el="value" name="${name}" hidden>${value}</textarea>
  <p data-el="names" hidden></p><p data-el="error" hidden>Pick one or more from the list</p><div data-el="box" popover="manual"><ul data-el="list">${options(names)}</ul><div data-el="said"><p data-el="wait" hidden>Looking for customers…</p><p data-el="none" hidden>No customer has these letters</p></div>
  <div data-el="acts"><button type="button" data-el="all">Pick all of these</button><button type="button" data-el="clear">Pick none</button></div></div></div>`;
const form = (inner: string) => `<form id="f" aria-label="New report">${inner}<label for="ref">Reference</label><input id="ref" name="ref"><button>Save</button><button type="reset">Empty</button></form>`;
const SENT = `window.sent = []; root.addEventListener('submit', e => { e.preventDefault(); sent.push([...new FormData(e.target)].map(x => x.join('='))); });`;
const sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0) as string[][]);
const shown = (page: Page) => page.locator('[data-el="option"]:visible').allInnerTexts();
const field = (page: Page) => page.getByRole('combobox', { name: 'Customers' });
const values = (page: Page) => page.locator('[data-el="value"]').first().inputValue().then(v => v.split('\n').filter(Boolean));
const list = (page: Page) => page.getByRole('listbox', { name: 'Customers' });
const marked = (page: Page) => page.evaluate(() => { const root = (window as any).root, id = root.querySelector('[role="combobox"]').getAttribute('aria-activedescendant'), one = root.querySelectorAll('[data-now]'); return id ? (one.length === 1 && one[0].id === id ? one[0].textContent.trim() : 'two say different things') : one.length ? 'marked, and nobody hears it' : ''; });
const keys = async (page: Page, ...all: string[]) => { for (const key of all) await page.keyboard.press(key); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 800, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('500 answers: some are picked by key alone, the list stays open, and all values go out with the form', async ({ page }) => {
    await open(page, form(part(NAMES)), { shadow, app: SENT });
    await keys(page, 'Tab'); await expect(field(page)).toBeFocused(); await page.keyboard.type('mill cli'); const left = await shown(page); expect(left.length).toBe(25); expect(await marked(page), 'nothing is marked by itself').toBe('');
    await keys(page, 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'Enter'); await expect(list(page)).toBeVisible(); await expect(page.getByRole('option', { selected: true })).toHaveText([left[0], left[2]]); expect(await sent(page), 'Enter picks, and sends nothing').toEqual([]);
    // the next letters begin a new search
    await page.keyboard.type('evora press 3'); await expect(field(page)).toHaveValue('evora press 3'); const next = await shown(page); expect(next.length).toBeGreaterThan(0); for (const n of next) expect(n).toMatch(/^Évora Press .*3/); await keys(page, 'ArrowDown', 'Enter');
    const id = (n: string) => `c${NAMES.indexOf(n) + 1}`, want = [left[0], left[2], next[0]].map(id); expect(await values(page)).toEqual(want);
    expect(await told(page)).toEqual([{ of: 'multiselect', values: want.slice(0, 1), value: want[0], on: true, words: left[0] }, { of: 'multiselect', values: want.slice(0, 2), value: want[1], on: true, words: left[2] }, { of: 'multiselect', values: want, value: want[2], on: true, words: next[0] }]);
    // one of them is taken away again
    await keys(page, 'Enter'); expect(await values(page)).toEqual(want.slice(0, 2)); await keys(page, 'Enter');
    await keys(page, 'Escape'); await expect(list(page)).toHaveCount(0); await expect(field(page)).toBeFocused(); await keys(page, 'Enter'); expect(await sent(page)).toEqual([[...['ref='], ...want.map(v => `customers=${v}`)]]);
  });
  test('its roles and names: the number is read with the field, the names stand beside it, and the first picked one is in view', async ({ page }) => {
    await open(page, part(NAMES, { value: 'c321\nc400' }), { shadow });
    await expect(field(page)).toHaveAccessibleDescription('2 picked'); await expect(page.getByText('2 picked')).toBeVisible(); await expect(page.locator('[data-el="names"]')).toHaveText(`${NAMES[320]} · ${NAMES[399]}`); await expect(field(page)).toHaveAttribute('aria-required', 'true');
    await field(page).focus(); await keys(page, 'Alt+ArrowDown'); await expect(list(page)).toHaveAttribute('aria-multiselectable', 'true'); expect(await shown(page)).toHaveLength(500);
    expect(await page.evaluate(() => { const one = (window as any).one('[aria-selected="true"]').getBoundingClientRect(), box = (window as any).one('[data-el="list"]').getBoundingClientRect(); return one.top >= box.top - 1 && one.bottom <= box.bottom + 1; })).toBe(true);
    await keys(page, 'ArrowDown'); expect(await marked(page), 'the arrows begin at the first picked one').toBe(NAMES[320]); await keys(page, 'Enter'); await expect(field(page)).toHaveAccessibleDescription('1 picked'); await keys(page, 'ArrowDown', 'ArrowUp', 'Home'); expect(await marked(page), 'back in the words').toBe(''); await keys(page, 'Alt+ArrowUp'); await expect(list(page)).toHaveCount(0);
    await keys(page, 'Delete'); expect(await values(page)).toEqual([]); await expect(field(page)).toHaveAccessibleDescription(''); await expect(page.locator('[data-el="count"]')).toBeHidden(); await expect(page.locator('[data-el="names"]')).toBeHidden();
  });
  test('none found: it says so, nothing goes out, the words stay, and the error leads on', async ({ page }) => {
    await open(page, form(part(NAMES)), { shadow, app: SENT }); await field(page).focus(); await page.keyboard.type('zebra'); await expect(page.getByRole('status')).toContainText('No customer has these letters'); expect(await shown(page)).toEqual([]);
    await expect(page.getByRole('button', { name: 'Pick all of these' })).toHaveAttribute('aria-disabled', 'true'); await keys(page, 'ArrowDown', 'Enter', 'Enter'); expect(await sent(page)).toEqual([]); await expect(list(page)).toHaveCount(0);
    await page.locator('#ref').focus(); await expect(field(page)).toHaveValue('zebra'); await expect(field(page)).toHaveAttribute('aria-invalid', 'true'); await expect(field(page)).toHaveAccessibleDescription('Pick one or more from the list');
    await field(page).fill('mill bakery'); await keys(page, 'ArrowDown', 'Enter'); await expect(field(page), 'repaired').toHaveAttribute('aria-invalid', 'false'); await page.locator('#ref').focus(); await expect(field(page), 'the words have done their work').toHaveValue(''); await page.getByRole('button', { name: 'Save' }).click(); expect((await sent(page))[0]).toHaveLength(2);
  });
});

const SLOW = `window.open_ = new Map(); ${SENT}
  root.addEventListener('partchange', e => { if (e.detail.text === undefined) return; const list = one('[data-el="list"]'), { text, signal } = e.detail; open_.set(text, names => { if (signal.aborted) return; list.replaceChildren(...names.map(n => { const li = document.createElement('li'); li.dataset.el = 'option'; li.dataset.value = n.toLowerCase().replace(/ /g, '-'); li.textContent = n; return li; })); list.removeAttribute('aria-busy'); }); });`;
const answer = async (page: Page, text: string, names: string[]) => { await expect.poll(() => page.evaluate(text => (window as any).open_.has(text), text)).toBe(true); await page.evaluate(([text, names]) => (window as any).open_.get(text)(names), [text, names] as const); await drawn(page); };
test('a slow app: the list says that it looks; what is picked stays, with its words, when other answers come', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); await field(page).focus(); await keys(page, 'ArrowDown'); await expect(page.getByRole('status')).toContainText('Looking for customers…');
  await answer(page, '', ['Mill 1', 'North 1']); await keys(page, 'ArrowDown', 'Enter'); expect(await values(page)).toEqual(['mill-1']);
  await page.keyboard.type('nor'); await expect(page.getByText('Looking for customers…')).toBeVisible(); await answer(page, 'nor', ['North 1', 'North 2']); expect(await values(page)).toEqual(['mill-1']); await keys(page, 'ArrowDown', 'ArrowDown', 'Enter'); await expect(page.locator('[data-el="names"]')).toHaveText('Mill 1 · North 2');
  await page.keyboard.type('mill'); await answer(page, 'mill', ['Mill 1', 'Mill 2']); await expect(page.getByRole('option', { selected: true })).toHaveText('Mill 1'); await page.keyboard.type('zz'); await answer(page, 'millzz', []); await expect(page.getByText('No customer has these letters')).toBeVisible();
  await field(page).fill(''); await keys(page, 'Escape', 'Enter'); expect(await sent(page)).toEqual([['ref=', 'customers=mill-1', 'customers=north-2']]);
});
test('a slow app: a picked answer that is off is held also when the list has others now', async ({ page }) => {
  await open(page, form(part(['Mill 1', 'North 1'], { more: 'data-asks', value: 'c1\nc2' }).replace('data-value="c1"', 'data-value="c1" aria-disabled="true"')), { app: SLOW }); await field(page).focus(); await page.keyboard.type('gar'); await answer(page, 'gar', ['Garden 1']);
  await page.getByRole('button', { name: 'Pick none' }).click(); expect(await values(page)).toEqual(['c1']); await expect(page.getByRole('button', { name: 'Pick none' })).toHaveAttribute('aria-disabled', 'true');
});
test('a slow app whose answer comes after the person has left: the whole words count, and until then no error is told', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); await field(page).focus(); await page.keyboard.type('North 1'); await page.locator('#ref').focus(); await expect(field(page), 'nobody knows yet').not.toHaveAttribute('aria-invalid', 'true');
  await answer(page, 'North 1', ['North 1', 'North 10']); expect(await values(page)).toEqual(['north-1']); await expect(field(page)).toHaveValue(''); await expect(page.locator('#ref')).toBeFocused();
  await field(page).fill('nort'); await page.locator('#ref').focus(); await answer(page, 'nort', ['North 1', 'North 10']); await expect(field(page)).toHaveAttribute('aria-invalid', 'true'); expect(await values(page)).toEqual(['north-1']);
});
test('the buttons: all that one sees, and none; by key, in the way of the Tab key, and the list stays open', async ({ page }) => {
  await open(page, form(part(['Mill 1', 'Mill 2', 'North', 'Mill 3', 'Press']).replace('data-value="c2"', 'data-value="c2" aria-disabled="true"')), { app: SENT }); const all = page.getByRole('button', { name: 'Pick all of these' }), none = page.getByRole('button', { name: 'Pick none' });
  await field(page).focus(); await keys(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter'); expect(await values(page)).toEqual(['c3']); await page.keyboard.type('mill'); await keys(page, 'Tab'); await expect(all).toBeFocused(); await expect(list(page)).toBeVisible(); await expect(field(page), 'no error while the person is in the part').not.toHaveAttribute('aria-invalid', 'true');
  await keys(page, 'Enter'); expect(await values(page), 'beside what is picked, and not the one that is off').toEqual(['c3', 'c1', 'c4']); await expect(all).toHaveAttribute('aria-disabled', 'true'); await expect(all).toBeFocused(); await told(page); await keys(page, 'Enter'); expect(await told(page)).toEqual([]);
  await keys(page, 'Tab'); await expect(none).toBeFocused(); await keys(page, 'Space'); expect(await values(page)).toEqual([]); expect(await told(page)).toContainEqual({ of: 'multiselect', values: [], on: false }); await expect(none).toHaveAttribute('aria-disabled', 'true'); await expect(field(page), 'not while one picks').not.toHaveAttribute('aria-invalid', 'true');
  await keys(page, 'Escape'); await expect(field(page)).toBeFocused(); await expect(list(page)).toHaveCount(0); await field(page).fill(''); await keys(page, 'ArrowDown', 'Tab', 'Tab', 'Tab'); await expect(page.locator('#ref')).toBeFocused(); await expect(list(page)).toHaveCount(0); await expect(field(page), 'gone from it with nothing').toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([]);
});
test('500 answers: Tab goes from the field to the buttons, and does not stop on the list that scrolls', async ({ page }) => {
  await open(page, part(NAMES)); await field(page).focus(); await keys(page, 'ArrowDown', 'Tab'); await expect(page.getByRole('button', { name: 'Pick all of these' })).toBeFocused(); await keys(page, 'Shift+Tab'); await expect(field(page)).toBeFocused();
});
test('the whole words of one answer pick it, and never take it away; a marked one is not picked by Tab', async ({ page }) => {
  await open(page, `${part(['Évora Press', 'Mill', 'Mill', 'Garden'])}<button type="button" id="after">After</button>`); const leave = () => page.locator('#after').focus();
  await field(page).fill('evora press'); await leave(); expect(await values(page)).toEqual(['c1']); await expect(field(page)).toHaveValue(''); await field(page).fill('Évora press'); await leave(); expect(await values(page), 'again').toEqual(['c1']); await expect(field(page)).toHaveValue(''); await expect(field(page)).not.toHaveAttribute('aria-invalid', 'true');
  await field(page).fill('evora press'); await keys(page, 'ArrowDown', 'Enter'); expect(await values(page), 'taken away on purpose').toEqual([]); await leave(); expect(await values(page), 'and not picked again by its words').toEqual([]);
  await field(page).fill('mill'); await leave(); expect(await values(page), 'two have these words').toEqual([]); await expect(field(page)).toHaveValue('mill'); await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
  await field(page).fill('gard'); await keys(page, 'ArrowDown', 'Tab'); expect(await values(page)).toEqual([]);
  await field(page).fill('garden'); await leave(); expect(await values(page)).toEqual(['c4']); await expect(field(page)).toHaveAttribute('aria-invalid', 'false'); await field(page).fill('mill'); await leave(); await expect(field(page), 'words that picked nothing, beside one that is picked').toHaveAttribute('aria-invalid', 'true'); expect(await values(page)).toEqual(['c4']);
});
test('with the mouse: the list stays open for the next one, the focus stays in the field, and a click beside it closes', async ({ page }) => {
  await open(page, `${part(NAMES)}<p style="margin-top: 480px">Beside</p>`); await page.locator('[data-el="open"]').click(); await expect(list(page)).toBeVisible(); await expect(field(page)).toBeFocused();
  for (const n of [0, 2]) await page.getByRole('option').nth(n).click(); expect(await values(page)).toEqual(['c1', 'c3']); await expect(list(page)).toBeVisible(); await expect(field(page)).toBeFocused(); await page.getByRole('option').nth(0).click(); expect(await values(page)).toEqual(['c3']);
  await page.keyboard.type('mill'); await page.getByRole('option', { name: 'Mill Clinic 4', exact: true }).click(); await page.keyboard.type('north'); await expect(field(page), 'the next letters begin a new search').toHaveValue('north'); await page.getByRole('button', { name: 'Pick all of these' }).click(); await page.keyboard.type('mill'); await expect(field(page), 'after the button too').toHaveValue('mill'); await field(page).fill('');
  await page.getByText('Beside').click(); await expect(list(page)).toHaveCount(0); await field(page).click(); await expect(list(page)).toBeVisible(); await page.locator('[data-el="open"]').click(); await expect(list(page)).toHaveCount(0);
});
test('its place: as wide as the field, and the list scrolls, so the buttons under it stay in view', async ({ page }) => {
  await open(page, part(NAMES), { css: '#customers { width: 300px } [data-el="box"] { padding: 0 !important }' }); await field(page).click();
  expect(await page.locator('[data-el="box"]').evaluate(e => { const r = e.getBoundingClientRect(), l = e.querySelector('[data-el="list"]')!; l.scrollTop = 99; return [Math.round(r.width - (window as any).one('#customers').getBoundingClientRect().width), l.scrollTop > 0, r.bottom <= innerHeight, e.scrollHeight <= e.clientHeight + 1]; })).toEqual([0, true, true, true]);
});
test('one that is off stays as it is; the app can refuse, and so hold a greatest number', async ({ page }) => {
  await open(page, part(['Mill', 'North', 'Press'], { value: 'c2' }).replace('data-value="c2"', 'data-value="c2" aria-disabled="true"')); await field(page).focus(); await keys(page, 'ArrowDown'); expect(await marked(page)).toBe('North'); await keys(page, 'Enter'); expect(await values(page)).toEqual(['c2']);
  await page.evaluate(() => { (window as any).no = (d: any) => d.values?.length > 2; }); await keys(page, 'ArrowDown', 'Enter', 'ArrowDown', 'Enter'); expect(await values(page)).toEqual(['c2', 'c3']);
  const none = page.getByRole('button', { name: 'Pick none' }); await none.click(); expect(await values(page), 'none but the one that is off').toEqual(['c2']); await expect(none).toHaveAttribute('aria-disabled', 'true'); await keys(page, 'ArrowDown', 'Enter', 'Escape', 'Delete'); expect(await values(page), 'by key too').toEqual(['c2']);
});
test('a reset brings the first ones back; the app writes values and calls sync; a value with no answer is taken away; a field that is off sends nothing', async ({ page }) => {
  await open(page, form(part(['Mill', 'North', 'Press'], { value: 'c1\nc2' })), { app: SENT }); await field(page).focus(); await keys(page, 'Delete'); expect(await values(page)).toEqual([]); await page.getByRole('button', { name: 'Empty' }).press('Enter'); await drawn(page); expect(await values(page)).toEqual(['c1', 'c2']); await expect(page.getByText('2 picked')).toBeVisible(); await expect(field(page)).not.toHaveAttribute('aria-invalid', 'true');
  const write = (to: string) => page.evaluate(to => { (window as any).one('[data-el="value"]').value = to; (window as any).sync((window as any).one('[data-part="multiselect"]')); }, to);
  await write('c3\nx9\nc3'); expect(await values(page)).toEqual(['c3']); await expect(page.locator('[data-el="names"]')).toHaveText('Press');
  await field(page).evaluate((e: HTMLInputElement) => { e.disabled = true; }); await drawn(page); await page.locator('[data-el="open"]').click(); await expect(list(page)).toHaveCount(0); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([['ref=']]);
});
test('two of them with one name, and another field with it: each value goes out one time', async ({ page }) => {
  const second = part(['Press', 'Garden'], { value: 'c1\nc2', required: false }).replaceAll('"customers"', '"more"').replace('name="more"', 'name="customers"').replaceAll('data-value="c', 'data-value="d').replace('>c1\nc2<', '>d1\nd2<');
  await open(page, form(`${part(['Mill', 'North'], { value: 'c1\nc2', required: false })}${second}<input name="customers" value="other" aria-label="Other">`), { app: SENT }); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([['ref=', 'customers=c1', 'customers=c2', 'customers=d1', 'customers=d2', 'customers=other']]);
});
test('in the long form: nothing picked has its line, the line leads into the field, and a pick repairs it', async ({ page }) => {
  await open(page, `<form data-part="form" aria-label="Report"><div data-el="errors" hidden><h3 data-el="heading">Not sent</h3><ul><li data-el="line" hidden><a href="#customers">Customers: pick one or more</a></li></ul></div>${part(['Mill', 'North'])}<button>Save</button></form>`, { app: SENT });
  await page.getByRole('button', { name: 'Save' }).press('Enter'); expect(await sent(page)).toEqual([]); const line = page.getByRole('link', { name: /Customers/ }); await expect(line).toBeVisible(); await expect(field(page)).toHaveAttribute('aria-invalid', 'true'); await line.press('Enter'); await expect(field(page)).toBeFocused();
  await keys(page, 'ArrowDown', 'Enter'); await expect(page.locator('[data-el="line"]')).toHaveAttribute('data-mended', ''); await expect(field(page)).toHaveAttribute('aria-invalid', 'false'); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([['customers=c1']]);
});
test('a key that is held picks one time and sends nothing; a held Delete takes nothing', async ({ page }) => {
  await open(page, form(part(['Mill'])), { app: SENT }); await field(page).focus(); await keys(page, 'ArrowDown'); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await values(page)).toEqual(['c1']); expect(await sent(page)).toEqual([]);
  await keys(page, 'Delete'); expect(await values(page), 'with an open list it is of the words').toEqual(['c1']); await keys(page, 'Escape'); await page.evaluate(() => (window as any).one('#customers').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, repeat: true }))); expect(await values(page)).toEqual(['c1']);
});
test('data-controlled: the app writes, and the library writes nothing but the entries of the form', async ({ page }) => {
  await open(page, form(part(['Mill', 'North'], { more: 'data-controlled', value: 'c1\nc2', required: false }).replace('id="customers"', 'id="customers" role="combobox" aria-controls="l"').replace('data-el="list"', 'data-el="list" id="l" role="listbox" aria-label="Customers"').replaceAll('data-el="option"', 'data-el="option" role="option"')), { app: SENT });
  await field(page).focus(); await keys(page, 'ArrowDown', 'Enter'); expect(await values(page)).toEqual(['c1', 'c2']); expect(await told(page)).toContainEqual({ of: 'multiselect', value: 'c1', values: ['c2'], on: false, words: 'Mill' }); await page.keyboard.type('zz'); expect(await field(page).evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(true);
  await field(page).fill(''); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([['ref=', 'customers=c1', 'customers=c2']]);
});
/** Eight letters, and as the ninth act all of them at once. app: code for the page; the second test makes one letter slow with it. */
const LETTERS = ['m', 'zz', '', 'harb 1', '', 'clinic', '4', ''];
const timed = (page: Page, app = '') => steady(page, 100, async () => { await open(page, part(NAMES), { app }); await field(page).focus(); await keys(page, 'ArrowDown'); }, () => page.evaluate(async letters => {
  const input = (window as any).one('#customers') as HTMLInputElement, time = async (go: () => void) => { const from = performance.now(); go(); await null; document.body.offsetHeight; return performance.now() - from; }, took: number[] = [];
  for (const text of letters) took.push(await time(() => { input.value = text; input.dispatchEvent(new Event('input', { bubbles: true })); }));
  return [...took, await time(() => (window as any).one('[data-el="all"]').click())];
}, LETTERS), 4);
test('500 answers: a letter, and all of them picked at once, take less than 100 ms on a machine four times slower', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can be slowed down');
  const { slow, said } = await timed(page);
  console.log(`500 answers, processor 4 times slower, eight letters and all picked; ${said}`); expect(await values(page)).toHaveLength(500); expect(slow, said).toEqual([]);
});
test('500 answers: a planted slow letter, one of nine acts, is found, also at the second look', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can be slowed down');
  test.setTimeout(60_000); // always measured two times: on a slow runner it must end in the judge, not in the clock
  // real work of the browser and no wait by the clock: a slow machine takes longer for it, as for a slow list. SLOW_ROUNDS by hand only: how many lists more are laid for the letter
  const { slow, said } = await timed(page, `const rows = one('[data-el="list"]').innerHTML; root.addEventListener('input', e => { if (e.target.value === '${LETTERS[3]}') for (let i = 0; i < ${process.env.SLOW_ROUNDS ?? 5}; i++) { const twin = document.createElement('div'); twin.innerHTML = rows; document.body.append(twin); void twin.offsetHeight; twin.remove(); } });`);
  console.log(`500 answers, a planted slow letter; ${said}`); expect(slow, said).toEqual([3]);
});
test('with no script it is a field, the list is not in the page, and the values of the start go out', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, bare('multiselect'), { script: false }); await expect(page.getByLabel('Towns', { exact: true })).toBeVisible(); await expect(page.getByText('Braga')).not.toBeVisible(); await expect(page.locator('textarea')).toHaveValue('fao\nopo'); await page.context().close();
});
test('axe finds nothing: closed, open, with one marked and one picked, none found and wrong', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${part(NAMES.slice(0, 9), { value: 'c2' })}<button type="button" id="after">After</button></main>`, { css: 'li { min-height: 24px }' });
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await field(page).focus(); await keys(page, 'ArrowDown'); expect(await faults()).toEqual([]); await page.keyboard.type('zz'); expect(await faults()).toEqual([]); await page.locator('#after').focus(); expect(await faults()).toEqual([]);
});
