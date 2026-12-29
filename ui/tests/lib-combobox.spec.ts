// Search and pick on the bare markup: 500 answers, an app that is slow, none found, and the value that goes out with the form; all by key alone.
// The keys and roles: www.w3.org/WAI/ARIA/apg/patterns/combobox/ and listbox/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { steady } from './steady';
import { drawn, drawnAfter } from './drawn';

const NAMES = Array.from({ length: 500 }, (_, i) => `${['Harbour', 'North', 'Évora', 'Mill', 'Garden'][i % 5]} ${['School', 'Bakery', 'Press', 'Clinic'][i % 4]} ${i + 1}`);
const options = (names: string[]) => names.map((n, i) => `<li data-el="option" data-value="c${i + 1}">${n}</li>`).join('');
const part = (names: string[], { more = '', required = true, name = 'customer', text = '', value = '' } = {}) => `<div data-part="combobox" data-el="combobox" ${more}><label data-el="label" for="${name}">Customer</label>
  <input data-el="input" id="${name}" type="text" value="${text}" ${required ? 'required' : ''}><button type="button" data-el="open" aria-label="Show the customers">v</button><input data-el="value" name="${name}" value="${value}" hidden>
  <p data-el="error" hidden>Choose a customer from the list</p><div data-el="box" popover="manual"><ul data-el="list">${options(names)}</ul><div data-el="said"><p data-el="wait" hidden>Looking for customers…</p><p data-el="none" hidden>No customer has these letters</p></div></div></div>`;
const form = (inner: string) => `<form id="f" aria-label="New invoice">${inner}<label for="ref">Reference</label><input id="ref" name="ref"><button>Save</button><button type="reset">Empty</button></form>`;
const SENT = `window.sent = []; root.addEventListener('submit', e => { e.preventDefault(); sent.push(Object.fromEntries(new FormData(e.target))); });`;
const sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0) as any[]);
const shown = (page: Page) => page.locator('[data-el="option"]:visible').allInnerTexts();
const field = (page: Page) => page.getByRole('combobox', { name: 'Customer' });
const value = (page: Page) => page.locator('[data-el="value"]').first().inputValue();
/** The words of the answer that the field says is marked. */
const marked = (page: Page) => page.evaluate(() => { const root = (window as any).root, id = root.querySelector('[role="combobox"]').getAttribute('aria-activedescendant'), one = root.querySelectorAll('[data-now]'); return id ? (one.length === 1 && one[0].id === id ? one[0].textContent.trim() : 'two say different things') : one.length ? 'marked, and nobody hears it' : ''; });
/** Is it whole in view in its list? */
const inList = (page: Page, sel: string) => page.evaluate(sel => { const one = (window as any).one(sel), a = one.closest('[data-el="list"]').getBoundingClientRect(), b = one.getBoundingClientRect(); return b.top >= a.top - 1 && b.bottom <= a.bottom + 1 && b.bottom <= innerHeight && b.top >= 0; }, sel);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 800, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('500 answers: letters make the list shorter, one is picked by key alone, and its value goes out with the form', async ({ page }) => {
    await open(page, form(part(NAMES)), { shadow, app: SENT });
    await page.keyboard.press('Tab'); await expect(field(page)).toBeFocused(); await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.type('harb'); await expect(field(page)).toHaveAttribute('aria-expanded', 'true'); expect(await shown(page)).toHaveLength(100); expect(await marked(page), 'nothing is marked by itself').toBe('');
    await page.keyboard.type(' cli 4'); const left = await shown(page); expect(left.length).toBeGreaterThan(2); for (const n of left) expect(n).toMatch(/^Harbour Clinic .*4/);
    await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe(left[0]); await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe(left[1]); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); expect(await marked(page), 'round').toBe(left.at(-1)); expect(await inList(page, '[data-now]')).toBe(true);
    await page.keyboard.press('Enter'); expect(await sent(page), 'this Enter picks, and sends nothing').toEqual([]); await expect(field(page)).toHaveValue(left.at(-1)!); await expect(field(page)).toHaveAttribute('aria-expanded', 'false'); await expect(field(page)).toBeFocused();
    const id = `c${NAMES.indexOf(left.at(-1)!) + 1}`; expect(await value(page)).toBe(id); expect(await told(page)).toEqual([{ of: 'combobox', value: id, words: left.at(-1) }]);
    await page.keyboard.press('Enter'); expect(await sent(page)).toEqual([{ customer: id, ref: '' }]);
  });
  test('its roles and names; all answers are there again when it is opened, with the picked one in view', async ({ page }) => {
    await open(page, part(NAMES, { text: NAMES[320], value: 'c321' }), { shadow });
    await expect(field(page)).toHaveAttribute('aria-autocomplete', 'list'); await expect(field(page)).toHaveAttribute('aria-controls', (await page.locator('[data-el="list"]').getAttribute('id'))!);
    await field(page).focus(); await page.keyboard.press('Alt+ArrowDown'); await expect(page.getByRole('listbox', { name: 'Customer' })).toBeVisible(); expect(await marked(page)).toBe(''); expect(await shown(page)).toHaveLength(500);
    await expect(page.getByRole('option', { selected: true })).toHaveText(NAMES[320]); expect(await inList(page, '[aria-selected="true"]')).toBe(true);
    await page.keyboard.press('ArrowDown'); expect(await marked(page), 'the arrows begin at the picked one').toBe(NAMES[320]); await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe(NAMES[321]); await page.locator('[data-el="list"]').evaluate(e => { e.scrollTop = 0; }); await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe(NAMES[322]); expect(await inList(page, '[data-now]'), 'the marked one comes into view').toBe(true);
    await page.keyboard.press('Home'); expect(await marked(page), 'back in the words').toBe(''); await page.keyboard.press('Alt+ArrowUp'); await expect(page.getByRole('listbox')).toHaveCount(0); await expect(field(page)).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape'); await expect(page.getByRole('listbox')).toHaveCount(0); await expect(field(page)).toHaveValue(NAMES[320]); expect(await value(page)).toBe('c321'); await expect(field(page)).toBeFocused();
  });
  test('none found: it says so, nothing goes out, the words stay, and the error leads on', async ({ page }) => {
    await open(page, form(part(NAMES)), { shadow, app: SENT }); const none = page.getByText('No customer has these letters');
    await field(page).focus(); await page.keyboard.type('zebra'); await expect(none).toBeVisible(); await expect(page.getByRole('status')).toContainText('No customer has these letters'); expect(await shown(page)).toEqual([]);
    await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe(''); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); expect(await sent(page)).toEqual([]);
    await page.keyboard.press('Tab'); await expect(field(page)).toHaveValue('zebra'); await expect(field(page)).toHaveAttribute('aria-invalid', 'true'); await expect(field(page)).toHaveAccessibleDescription('Choose a customer from the list'); expect(await value(page)).toBe('');
    // repaired
    await field(page).fill('Mill Bakery 34'); await expect(none).not.toBeVisible(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await expect(field(page)).toHaveAttribute('aria-invalid', 'false'); await page.keyboard.press('Enter'); expect((await sent(page))[0].customer).toBe('c34');
  });
});

// an app whose server is slow: page.evaluate(() => answer('mill', ['Mill 1'])) is the answer
const SLOW = `window.asked = []; window.open_ = new Map(); ${SENT}
  root.addEventListener('partchange', e => { if (e.detail.text === undefined) return; const list = one('[data-el="list"]'), { text, signal } = e.detail; asked.push(text); open_.set(text, names => { if (signal.aborted) return; list.replaceChildren(...names.map(n => { const li = document.createElement('li'); li.dataset.el = 'option'; li.dataset.value = n.toLowerCase().replace(/ /g, '-'); li.textContent = n; return li; })); list.removeAttribute('aria-busy'); }); });`;
const answer = async (page: Page, text: string, names: string[]) => { await expect.poll(() => page.evaluate(text => (window as any).open_.has(text), text)).toBe(true); await page.evaluate(([text, names]) => (window as any).open_.get(text)(names), [text, names] as const); await drawn(page); };
const asked = (page: Page) => page.evaluate(() => (window as any).asked.splice(0));
test('a slow app: it is asked when a person rests, the list says that it looks, and an old answer writes nothing', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); const wait = page.getByText('Looking for customers…');
  await field(page).focus(); await page.keyboard.press('ArrowDown'); await expect(wait).toBeVisible(); await expect(page.getByRole('status')).toContainText('Looking for customers…'); await expect(page.getByText('No customer')).not.toBeVisible();
  await answer(page, '', ['Mill 1', 'Mill 2', 'North 1']); await expect(wait).not.toBeVisible(); expect(await shown(page)).toHaveLength(3); expect(await asked(page)).toEqual(['']);
  await page.keyboard.type('mil', { delay: 20 }); await expect(wait).toBeVisible(); expect(await shown(page), 'what is there and fits stays').toEqual(['Mill 1', 'Mill 2']);
  await expect.poll(() => page.evaluate(() => (window as any).asked.length)).toBe(1); expect(await asked(page), 'one question, and not one for each letter').toEqual(['mil']);
  await page.keyboard.type('l'); await answer(page, 'mill', ['Mill 7', 'Water works']); expect(await shown(page), 'the app may know more than the words say').toEqual(['Mill 7', 'Water works']);
  await answer(page, 'mil', ['Old 1']); expect(await shown(page), 'the old answer comes last').toEqual(['Mill 7', 'Water works']);
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); expect(await value(page)).toBe('water-works'); await page.keyboard.press('Enter'); expect((await sent(page))[0].customer).toBe('water-works');
});
test('a slow app that finds none; and one whose answer comes after the person has left the field', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); await field(page).focus(); await page.keyboard.type('North 1'); await answer(page, 'North 1', []); await expect(page.getByText('No customer has these letters')).toBeVisible();
  await page.keyboard.type('0'); await page.keyboard.press('Tab'); await expect(page.locator('#ref')).toBeFocused(); await expect(field(page), 'nobody knows yet').not.toHaveAttribute('aria-invalid', 'true');
  await answer(page, 'North 10', ['North 10', 'North 100']); expect(await value(page)).toBe('north-10'); await expect(field(page)).not.toHaveAttribute('aria-invalid', 'true'); await expect(page.locator('#ref')).toBeFocused();
  await field(page).focus(); await field(page).fill('nort'); await page.keyboard.press('Tab'); await answer(page, 'nort', ['North 10', 'North 100']); expect(await value(page)).toBe(''); await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
});
test('the whole words of one answer are that answer, with no regard to accents; words of two are none; nothing else is picked by itself', async ({ page }) => {
  await open(page, `${part(['Évora Press', 'Mill', 'Mill', 'Mill Garden'])}<button type="button">After</button>`);
  await field(page).focus(); await page.keyboard.type('evora press'); expect(await value(page), 'not while a person types').toBe(''); await page.keyboard.press('Tab'); await expect(field(page)).toHaveValue('Évora Press'); expect(await value(page)).toBe('c1'); await expect(page.getByRole('button', { name: 'After' }), 'the focus goes on').toBeFocused();
  await field(page).fill('Evora  press'); await page.getByRole('button', { name: 'After' }).click(); expect(await value(page)).toBe('c1'); await expect(page.getByRole('button', { name: 'After' }), 'with the mouse too').toBeFocused();
  for (const text of ['mill', 'garden']) { await field(page).fill(text); await page.keyboard.press('Tab'); expect(await value(page), text).toBe(''); await expect(field(page)).toHaveValue(text); await expect(field(page)).toHaveAttribute('aria-invalid', 'true'); }
  await field(page).fill('garden'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Tab'); expect(await value(page), 'a marked one is picked by Tab').toBe('c4'); await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
});
test('other words take the value away and say so; the app can refuse a pick; one that is off is found and not picked', async ({ page }) => {
  await open(page, part(['Mill', 'North', 'Press'], { text: 'Mill', value: 'c1' }).replace('data-value="c2"', 'data-value="c2" aria-disabled="true"'));
  await field(page).focus(); await page.keyboard.press('End'); await page.keyboard.press('Backspace'); expect(await value(page)).toBe(''); expect(await told(page)).toEqual([{ of: 'combobox', value: '', words: '' }]); expect(await field(page).evaluate((e: HTMLInputElement) => e.validity.customError)).toBe(true);
  await field(page).fill(''); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe('North'); await page.keyboard.press('Enter'); expect(await value(page)).toBe(''); await expect(page.getByRole('listbox')).toBeVisible();
  await page.evaluate(() => { (window as any).no = (d: any) => d.value === 'c3'; }); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); expect(await value(page)).toBe(''); await expect(field(page)).toHaveValue('');
});
test('with the mouse: a click in the field and on the button opens it, an answer is picked, a click beside it closes it, and the focus stays in the field', async ({ page }) => {
  await open(page, `${part(NAMES)}<p id="off" style="margin-top: 480px">Beside</p>`); const list = page.getByRole('listbox');
  await field(page).click(); await expect(list).toBeVisible(); await page.getByText('Beside').click(); await expect(list).toHaveCount(0);
  const button = page.locator('[data-el="open"]'); await button.click(); await expect(list).toBeVisible(); await expect(field(page)).toBeFocused(); await expect(button).toHaveAttribute('tabindex', '-1'); await expect(button).toHaveAttribute('aria-expanded', 'true'); await button.click(); await expect(list).toHaveCount(0); await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click(); await page.getByRole('option', { name: 'Mill Clinic 4', exact: true }).click(); await expect(list).toHaveCount(0); expect(await value(page)).toBe('c4'); await expect(field(page)).toBeFocused();
});
test('its place: as wide as the field, whole in the window, the list scrolls; over the field it stays over while it gets lower', async ({ page }) => {
  await open(page, `<div style="padding-top: 440px">${part(NAMES)}</div>`, { css: '#customer { width: 300px } [data-el="box"] { padding: 0 !important }' });
  await field(page).focus(); await page.keyboard.press('ArrowDown'); const box = page.locator('[data-el="box"]'), at = () => box.evaluate(e => { const r = e.getBoundingClientRect(), f = (window as any).one('#customer').getBoundingClientRect(); return { wide: Math.round(r.width - f.width), over: r.bottom <= f.top, top: r.top, list: (() => { const list = e.querySelector('[data-el="list"]')!; list.scrollTop = 99; const went = list.scrollTop > 0; list.scrollTop = 0; return went; })() }; });
  expect(await at()).toMatchObject({ wide: 0, over: true, list: true }); expect((await at()).top).toBeGreaterThanOrEqual(0);
  await page.keyboard.type('mill clinic 444'); await drawnAfter(page, 50); expect(await shown(page), 'low enough for the room under the field').toHaveLength(1); expect(await at(), 'it does not jump').toMatchObject({ over: true, wide: 0 });
  await page.keyboard.press('Escape'); await expect(box).not.toHaveAttribute('data-side'); await page.evaluate(() => { (window as any).one('#customer').style.width = '200px'; }); await page.keyboard.press('ArrowDown'); await drawnAfter(page, 50); expect((await at()).wide).toBe(0);
});
test('Escape in a dialog closes the list and not the dialog; a second one closes the dialog', async ({ page }) => {
  await open(page, `<dialog id="d">${part(NAMES)}</dialog>`); await page.evaluate(() => (window as any).one('#d').showModal()); await field(page).focus(); await page.keyboard.type('mill');
  await page.keyboard.press('Escape'); await expect(page.getByRole('listbox')).toHaveCount(0); await expect(page.locator('#d')).toBeVisible(); await expect(field(page)).toHaveValue('mill');
  expect(await page.evaluate(async () => { let asked = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = f => { asked++; return raf(f); }; await new Promise(done => setTimeout(done, 150)); window.requestAnimationFrame = raf; return asked; }), 'closed: nothing looks where the field is').toBeLessThan(2);
  await page.keyboard.press('Escape'); await expect(page.locator('#d')).not.toBeVisible();
});
test('a reset brings back the first one; the app writes a value and calls sync; a field that is off sends nothing and does not open', async ({ page }) => {
  await open(page, form(part(['Mill', 'North', 'Press'], { text: 'Mill', value: 'c1' })), { app: SENT }); await field(page).fill('North'); await page.keyboard.press('Enter'); expect(await value(page)).toBe('c2');
  await page.getByRole('button', { name: 'Empty' }).click(); await drawn(page); expect(await value(page)).toBe('c1'); await expect(field(page)).toHaveValue('Mill'); await expect(page.locator('[data-el="option"]').first()).toHaveAttribute('aria-selected', 'true');
  const write = (to: string) => page.evaluate(to => { (window as any).one('[data-el="value"]').value = to; (window as any).sync((window as any).one('[data-part="combobox"]')); }, to);
  await write('c3'); await expect(field(page)).toHaveValue('Press'); await write(''); await expect(field(page)).toHaveValue('');
  await write('c3'); await field(page).evaluate((e: HTMLInputElement) => { e.disabled = true; }); await drawn(page); await page.locator('[data-el="open"]').click(); await expect(page.getByRole('listbox')).toHaveCount(0); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([{ ref: '' }]);
});
test('in the long form: a field with words that are no answer has its line, and the line leads into it; a rule of the app stays', async ({ page }) => {
  await open(page, `<form data-part="form" aria-label="Invoice"><div data-el="errors" hidden><h3 data-el="heading">Not sent</h3><ul><li data-el="line" hidden><a href="#customer">Customer: choose one from the list</a></li></ul></div>${part(['Mill', 'North'])}<button>Save</button></form>`, { app: SENT });
  await field(page).fill('mi'); await page.getByRole('button', { name: 'Save' }).press('Enter'); expect(await sent(page)).toEqual([]); const line = page.getByRole('link', { name: /Customer/ }); await expect(line).toBeVisible(); await expect(field(page), 'its own error stays').toHaveAttribute('aria-invalid', 'true'); await expect(page.getByText('Choose a customer from the list')).toBeVisible(); expect((await told(page)).filter(t => t.of === 'combobox' && t.valid)).toEqual([]); await line.press('Enter'); await expect(field(page)).toBeFocused();
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await expect(page.locator('[data-el="line"]')).toHaveAttribute('data-mended', '');
  await field(page).evaluate((e: HTMLInputElement) => e.setCustomValidity('closed')); await field(page).fill('North'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([]); await field(page).evaluate((e: HTMLInputElement) => e.setCustomValidity('')); await page.getByRole('button', { name: 'Save' }).click(); expect(await sent(page)).toEqual([{ customer: 'c2' }]);
});
test('data-controlled: the app writes the value, and the library opens the list and moves the mark', async ({ page }) => {
  await open(page, part(['Mill', 'North'], { more: 'data-controlled' }).replace('id="customer"', 'id="customer" role="combobox" aria-controls="l"').replace('data-el="list"', 'data-el="list" id="l" role="listbox" aria-label="Customer"').replaceAll('data-el="option"', 'data-el="option" role="option"'), { app: `root.addEventListener('partchange', e => { if (e.detail.option && window.go) { one('[data-el="value"]').value = e.detail.value; one('#customer').value = e.detail.words; } });` });
  await field(page).focus(); await page.keyboard.press('ArrowDown'); expect(await marked(page)).toBe('Mill'); await page.keyboard.press('Enter'); expect(await value(page)).toBe(''); await expect(field(page)).toHaveValue(''); await page.evaluate(() => { (window as any).go = true; }); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); expect(await value(page)).toBe('c2'); await expect(field(page)).toHaveValue('North');
});
test('a key that is held picks an answer and does not send the form', async ({ page }) => {
  await open(page, form(part(['Mill'])), { app: SENT }); await field(page).focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await value(page)).toBe('c1'); expect(await sent(page)).toEqual([]);
});
test('a reset takes the question back, and a late answer tells of no error in an empty form', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); await field(page).focus(); await page.keyboard.type('mi'); await page.keyboard.press('Tab'); await expect.poll(() => asked(page)).toContain('mi');
  await page.getByRole('button', { name: 'Empty' }).click(); await drawn(page); await expect(page.locator('[data-el="list"]')).not.toHaveAttribute('aria-busy'); await answer(page, 'mi', ['Mill 1']); expect(await page.locator('[data-el="option"]').count(), 'the old question is aborted').toBe(0);
  await expect(field(page)).toHaveValue(''); await expect(field(page)).not.toHaveAttribute('aria-invalid', 'true');
});
test('Enter while the answers are on their way leaves the list open', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks' })), { app: SLOW }); await field(page).focus(); await page.keyboard.type('mi'); await page.keyboard.press('Enter'); await answer(page, 'mi', ['Mill 1', 'Mill 2']); expect(await shown(page)).toEqual(['Mill 1', 'Mill 2']);
});
test('no value goes out whose words nobody sees: not after the way back of the browser, and not when the app writes one that is not in the list', async ({ page }) => {
  await open(page, form(part([], { more: 'data-asks', required: false })), { app: SLOW }); await field(page).focus(); await page.keyboard.type('Mill'); await answer(page, 'Mill', ['Mill']); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); expect(await value(page)).toBe('mill');
  await page.goto('about:blank'); await page.goBack(); await page.waitForFunction(() => (window as any).ready); await drawn(page); expect(await value(page) === '', 'both or none').toBe(await field(page).inputValue() === '');
  const write = (to: string, words: string) => page.evaluate(([to, words]) => { (window as any).one('[data-el="value"]').value = to; (window as any).one('#customer').value = words; (window as any).sync((window as any).one('[data-part="combobox"]')); }, [to, words]);
  await write('x7', ''); expect(await value(page)).toBe(''); await write('x7', 'Mill 7'); expect(await value(page)).toBe('x7'); await expect(field(page)).toHaveValue('Mill 7');
});
test('letters that Unicode does not take apart: lodz finds Łódź', async ({ page }) => {
  await open(page, part(['Łódź', 'Tromsø', 'Gießen'])); for (const [text, want] of [['lodz', 'Łódź'], ['tromso', 'Tromsø'], ['giessen', 'Gießen']]) { await field(page).fill(text); expect(await shown(page)).toEqual([want]); }
});
test('500 answers: a letter is answered in less than 100 ms by a machine four times slower', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can be slowed down');
  await open(page, part(NAMES)); await field(page).focus(); await page.keyboard.press('ArrowDown');
  // each round begins with a list that is new to the library: the first letter costs the most
  const { slow, said } = await steady(page, 100, rounds => page.evaluate(async rounds => {
    const input = (window as any).one('#customer') as HTMLInputElement, list = (window as any).one('[data-el="list"]') as HTMLElement, fresh = list.innerHTML, all: number[][] = [];
    for (let round = 0; round < rounds; round++) { list.innerHTML = fresh; await new Promise(done => setTimeout(done)); document.body.offsetHeight; const took: number[] = []; for (const text of ['m', 'zz', '', 'harb 1', '', 'clinic', '4', '']) /* each of them changes the list */ { input.value = text; const from = performance.now(); input.dispatchEvent(new Event('input', { bubbles: true })); await null; document.body.offsetHeight; /* with what the library does after the change */ took.push(performance.now() - from); } all.push(took); }
    return all;
  }, rounds), 4);
  console.log(`a letter with 500 answers, processor 4 times slower; ${said}`); expect(slow, said).toEqual([]);
});
test('with no script it is a field, and the list is not in the page', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, bare('combobox'), { script: false }); await expect(page.getByLabel('Town', { exact: true })).toHaveValue('Porto'); await expect(page.getByText('Braga')).not.toBeVisible(); await page.context().close();
});
test('axe finds nothing: closed, open, with an answer marked, none found and wrong', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${part(NAMES.slice(0, 9))}<button type="button">After</button></main>`, { css: 'li { min-height: 24px }' });
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await field(page).focus(); await page.keyboard.press('ArrowDown'); expect(await faults()).toEqual([]); await page.keyboard.type('zz'); expect(await faults()).toEqual([]); await page.keyboard.press('Tab'); expect(await faults()).toEqual([]);
});
