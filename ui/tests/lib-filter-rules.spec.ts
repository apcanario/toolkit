// Filter rules on the bare markup: rules that come and go, the sentence, what the app hears, and where the focus is.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const HTML = `<button type="button" id="before">Before</button>${bare('filter-rules').replace('data-el="filter-rules"', 'data-el="filter-rules" id="part"')}<button type="button" id="after">After</button>`;
const sentence = (page: Page) => page.locator('[data-el="sentence"]').textContent();
const START = 'Invoices where the price is more than 100 and the state is open, or the customer is Mill Bakery';
const RULES = [[{ what: 'price', test: 'more', value: '100' }, { what: 'state', test: 'is', value: 'open' }], [{ what: 'customer', test: 'is', value: 'Mill Bakery' }]];
const rule = (page: Page, n: number) => page.locator('[data-el="rule"]').nth(n);
/** What has the focus: its element, and the number of its rule. */
const at = (page: Page) => page.evaluate(() => { const root = (window as any).root, e = root.activeElement; return e && e !== document.body ? `${e.dataset.el ?? e.id} ${[...root.querySelectorAll('[data-el="rule"]')].indexOf(e.closest('[data-el="rule"]')) + 1 || ''}`.trim() : ''; });
const read = (page: Page) => page.evaluate(() => (window as any).lib['filter-rules'].read((window as any).one('#part')));

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: one more rule with "and", one with "or", and one goes; the sentence and the app have each`, async ({ page }) => {
  await open(page, HTML, { shadow }); expect(await sentence(page)).toBe(START); expect(await read(page)).toEqual(RULES);
  await page.locator('[data-el="more"]').first().focus(); await page.keyboard.press('Enter'); expect(await at(page), 'the first field of the new one').toBe('what 3'); expect(await sentence(page), 'it does not count yet').toBe(START);
  expect(await told(page)).toEqual([{ of: 'part', does: 'add', group: 0 }]);
  await page.keyboard.press('c'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('test 3'); await page.keyboard.press('h'); await page.keyboard.press('Tab'); await page.keyboard.type('school'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('remove 3');
  const more = 'Invoices where the price is more than 100 and the state is open and the customer has in its name school, or the customer is Mill Bakery';
  expect(await sentence(page)).toBe(more); expect(await told(page)).toEqual([{ of: 'part', does: 'change', sentence: more, rules: [[...RULES[0], { what: 'customer', test: 'has', value: 'school' }], RULES[1]] }]);
  await page.keyboard.press('Space'); expect(await at(page), 'the cross of the next one').toBe('remove 3'); expect(await sentence(page)).toBe(START); expect(await told(page)).toEqual([{ of: 'part', does: 'remove', group: 0, rule: 2, rules: RULES, sentence: START }]);
  await page.locator('[data-el="other"]').focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('what 4'); expect((await told(page))[0]).toEqual({ of: 'part', does: 'add', group: 2 }); await expect(page.locator('[data-el="group"]')).toHaveCount(3);
});
test('the last rule goes: all of them are there, one button is left and has the focus, and it brings a first rule', async ({ page }) => {
  await open(page, HTML); for (const want of ['remove 1', 'remove 1', 'first']) { await page.locator('[data-el="remove"]').first().click(); expect(await at(page)).toBe(want); }
  expect(await sentence(page)).toBe('All invoices'); await expect(page.locator('[data-el="group"]')).toHaveCount(0); await expect(page.locator('[data-el="other"]')).toBeHidden(); expect((await told(page)).at(-1)).toEqual({ of: 'part', does: 'remove', group: 0, rule: 0, rules: [], sentence: 'All invoices' });
  await page.keyboard.press('Enter'); expect(await at(page)).toBe('what 1'); await expect(page.locator('[data-el="first"]')).toBeHidden(); await expect(page.locator('[data-el="or"]').first()).toBeHidden(); await expect(page.locator('[data-el="where"]').first()).toBeVisible();
});
test('the words between: "Where" at the first of a group, "and" at the others, "or" between groups, also after the first ones went', async ({ page }) => {
  await open(page, HTML); const words = () => page.locator('[data-el="or"]:visible, [data-el="where"]:visible, [data-el="and"]:visible').allTextContents();
  expect(await words()).toEqual(['Where', 'and', 'or', 'Where']); await page.locator('[data-el="remove"]').first().click(); expect(await words()).toEqual(['Where', 'or', 'Where']); await page.locator('[data-el="remove"]').first().click(); expect(await words()).toEqual(['Where']);
});
test('another thing brings its own tests and its own field', async ({ page }) => {
  await open(page, HTML); await rule(page, 0).getByLabel('What').selectOption('state'); expect(await rule(page, 0).getByLabel('How').locator('option').allTextContents()).toEqual(['is', 'is not']); await expect(rule(page, 0).getByLabel('State')).toHaveValue('open');
  expect(await sentence(page)).toBe('Invoices where the state is open and the state is open, or the customer is Mill Bakery'); expect((await told(page)).length).toBe(1);
  await rule(page, 0).getByLabel('What').selectOption('price'); expect(await sentence(page), 'with no value it is not in the sentence').toBe('Invoices where the state is open, or the customer is Mill Bakery'); expect((await told(page))[0].rules).toEqual([[RULES[0][1]], RULES[1]]);
});
test('a test that asks for no value has no field, and counts at once', async ({ page }) => {
  await open(page, HTML); await rule(page, 2).getByLabel('How').selectOption('none'); await expect(rule(page, 2).locator('[data-el="value"]')).toBeHidden(); expect(await sentence(page)).toContain('or the customer has no name'); expect((await told(page))[0].rules[1]).toEqual([{ what: 'customer', test: 'none' }]);
  await rule(page, 2).getByLabel('How').selectOption('is'); await expect(rule(page, 2).locator('[data-el="value"]')).toBeVisible(); expect(await sentence(page)).toBe(START);
});
test('letters count one time, a moment after the last one; a value that the browser refuses does not count', async ({ page }) => {
  await open(page, HTML); const value = rule(page, 0).getByLabel('Price'); await value.fill(''); await value.pressSequentially('2500', { delay: 30 }); expect(await sentence(page), 'not letter by letter').toBe(START); expect(await told(page)).toEqual([]);
  await expect(page.locator('[data-el="sentence"]')).toContainText('more than 2500'); expect((await told(page)).map(t => t.rules[0][0].value)).toEqual(['2500']); await value.blur(); expect(await told(page), 'the same rules are not told twice').toEqual([]);
  await value.fill('-3'); await value.blur(); expect(await sentence(page)).not.toContain('price');
});
test('a day is written as a person writes it, in the language of the page', async ({ page }) => {
  await open(page, HTML.replace(/type="text" aria-label="Customer"( value="Mill Bakery")?/g, (_, was) => `type="date" aria-label="Customer"${was ? ' value="2026-12-24"' : ''}`)); expect(await sentence(page)).toMatch(/customer is December 24, 2026$/);
  await page.evaluate(() => { document.documentElement.lang = 'pt'; const w = window as any; w.sync(w.one('#part')); }); expect(await sentence(page)).toMatch(/24 de dezembro de 2026$/);
});
test('what a screen reader hears: the sentence as a status, each rule by its words, and which rule a button is about', async ({ page }) => {
  await open(page, HTML); await expect(page.getByRole('group', { name: 'Filter the invoices' })).toBeVisible(); await expect(page.getByRole('status')).toHaveText(START); await expect(page.getByRole('group', { name: 'the state is open', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Take away' }).nth(1)).toHaveAccessibleDescription('the state is open'); await expect(page.getByRole('button', { name: 'And one more' }).first()).toHaveAccessibleDescription('the state is open');
});
test('a held key takes one rule away, and not all', async ({ page }) => {
  await open(page, HTML); await page.locator('[data-el="remove"]').first().focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(page.locator('[data-el="rule"]')).toHaveCount(2);
});
test('fill() puts saved rules there and tells nobody; the app can say no', async ({ page }) => {
  await open(page, HTML); const saved = [[{ what: 'state', test: 'not', value: 'paid' }], [{ what: 'customer', test: 'none' }, { what: 'price', test: 'less', value: '20' }]];
  await page.evaluate(rules => (window as any).lib['filter-rules'].fill((window as any).one('#part'), rules), saved); expect(await read(page)).toEqual(saved); expect(await sentence(page)).toBe('Invoices where the state is not paid, or the customer has no name and the price is less than 20'); expect(await told(page)).toEqual([]);
  await page.evaluate(() => { (window as any).no = (d: any) => d.does !== 'change'; }); await page.locator('[data-el="remove"]').first().click(); await page.locator('[data-el="other"]').click(); await expect(page.locator('[data-el="rule"]')).toHaveCount(3); await expect(page.locator('[data-el="group"]')).toHaveCount(2);
});
test('a form that is reset: each rule has the tests of what it is about, and the app hears the rules of now', async ({ page }) => {
  await open(page, `<form id="form">${HTML}</form>`); await rule(page, 0).getByLabel('What').selectOption('state'); await told(page); await page.evaluate(() => (window as any).one('#form').reset());
  await expect.poll(() => rule(page, 0).getByLabel('How').locator('option').allTextContents()).toEqual(['is more than', 'is less than']); const now = await told(page); expect(now.length).toBe(1); expect(now[0]).toMatchObject({ does: 'change', rules: [[{ what: 'state', test: 'is', value: 'open' }], RULES[1]] }); expect(await sentence(page)).toBe(now[0].sentence);
});
test('back in the history: the fields are those of the markup, and fit together', async ({ page }) => {
  await open(page, HTML); await rule(page, 0).getByLabel('What').selectOption('state'); await page.goto('about:blank'); await page.goBack(); await page.waitForFunction(() => (window as any).ready); const [first] = (await read(page))[0]; expect(['price more', 'state is']).toContain(`${first.what} ${first.test}`);
  await page.evaluate(() => { const w = window as any, what = w.one('[data-el="what"]'); what.value = 'customer'; w.sync(w.one('#part')); }); expect(await rule(page, 0).getByLabel('How').locator('option').count(), 'a value that code writes').toBe(3);
});
test('rules that code of the app wrote, with no word of it in the markup, stay as they are', async ({ page }) => {
  const plain = HTML.replace(/ selected(?=>)/g, ''); await open(page, plain, { app: `const all = root.querySelectorAll('[data-el="rule"]'); all[1].querySelector('[data-el="what"]').value = 'state'; all[1].querySelector('[data-el="value"]').value = 'paid'; all[2].querySelector('[data-el="what"]').value = 'customer';` });
  expect(await read(page)).toEqual([[RULES[0][0], { what: 'state', test: 'is', value: 'paid' }], RULES[1]]);
});
test('fill() leaves out what the app does not have any more, and gives it back', async ({ page }) => {
  await open(page, HTML); const good = { what: 'price', test: 'less', value: '20' }, old = [{ what: 'colour', test: 'is', value: 'red' }, { what: 'price', test: 'about', value: '1' }, { what: 'state', test: 'is', value: 'lost' }];
  expect(await page.evaluate(rules => (window as any).lib['filter-rules'].fill((window as any).one('#part'), rules), [[old[0], good], [old[1]], [old[2]]])).toEqual(old); expect(await read(page)).toEqual([[good]]); await expect(page.locator('[data-el="group"]')).toHaveCount(1);
});
test('with data-controlled the app hears what a rule is about now, and a rule that comes again', async ({ page }) => {
  await open(page, HTML.replace('id="part"', 'id="part" data-controlled')); await rule(page, 0).getByLabel('What').selectOption('state');
  expect(await told(page)).toEqual([{ of: 'part', does: 'what', group: 0, rule: 0, what: 'state', rules: [[RULES[0][1]], RULES[1]], sentence: 'Invoices where the state is open, or the customer is Mill Bakery' }]);
  await page.evaluate(() => { (window as any).one('[data-el="what"]').value = 'price'; }); await page.locator('[data-el="remove"]').first().click(); await rule(page, 0).getByLabel('How').selectOption('less'); await rule(page, 0).getByLabel('How').selectOption('more'); expect((await told(page)).map(t => t.does)).toEqual(['remove', 'change', 'change']);
  await page.locator('[data-el="remove"]').first().click(); await rule(page, 0).getByLabel('How').dispatchEvent('change'); expect((await told(page)).map(t => t.does), 'the rule is there again').toEqual(['remove', 'change']);
});
test('with data-controlled the library tells and writes nothing', async ({ page }) => {
  await open(page, HTML.replace('id="part"', 'id="part" data-controlled')); const was = await page.locator('#part').innerHTML(); await page.locator('[data-el="remove"]').first().click(); await page.locator('[data-el="more"]').first().click(); await rule(page, 1).getByLabel('State').selectOption('late');
  expect((await told(page)).map(t => t.does)).toEqual(['remove', 'add', 'change']); expect(await page.locator('#part').innerHTML()).toBe(was);
});
test('two lines on a phone and one where there is room, in the order in which one reads', async ({ page }) => {
  for (const [width, lines] of [[390, 2], [320, 2], [1000, 1]]) for (const dir of ['', 'rtl']) {
    await page.setViewportSize({ width, height: 800 }); await open(page, HTML, { dir, css: 'select, input { box-sizing: border-box; height: 44px }' });
    const got = await rule(page, 0).evaluate(e => { const boxes = [...e.querySelectorAll('[data-el="what"], [data-el="test"], [data-el="value"]')].map(x => x.getBoundingClientRect()); return { lines: new Set(boxes.map(b => Math.round(b.top))).size, first: getComputedStyle(e).direction === 'rtl' ? boxes[1].left > boxes[2].left : boxes[1].left < boxes[2].left, wide: document.documentElement.scrollWidth }; });
    expect(got, `${width} ${dir}`).toEqual({ lines, first: true, wide: width });
  }
});
test('axe finds nothing: with rules, with a new one, and with none', async ({ page }) => {
  await open(page, HTML); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await axe()).toEqual([]); await page.locator('[data-el="other"]').click(); expect(await axe()).toEqual([]); for (let i = 0; i < 4; i++) await page.locator('[data-el="remove"]').first().click(); expect(await axe()).toEqual([]);
});
