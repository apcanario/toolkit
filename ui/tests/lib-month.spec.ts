// A month on the bare markup: one day by key and by mouse, what the form gets, days that are not free, the words and the first day of the week of the app.
// Read: www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ and /patterns/grid/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); await page.clock.setFixedTime(new Date(2026, 11, 28, 23, 30)); });
test.afterEach(() => { expect(errors).toEqual([]); });

const HTML = `<form id="f"><button type="button" id="before">Before</button>${bare('month')}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const LISTEN = "window.heard = []; for (const type of ['input', 'change']) root.addEventListener(type, e => heard.push(`${type} ${e.target.value}`));";
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0) as string[]);
const value = (page: Page) => page.evaluate(() => new FormData((window as any).one('form')).get('visit'));
const title = (page: Page) => page.locator('[data-el="title"]'), day = (page: Page, text: string) => page.locator(`[data-el="day"][value="${text}"]:not([hidden])`);
/** The day with the focus. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.value || e?.dataset.el || e?.id || ''; });
const keys = async (page: Page, ...all: [string, string][]) => { for (const [key, want] of all) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); } };
/** The app writes in the markup or in the input, and calls sync(). */
const write = (page: Page, code: string) => page.evaluate(`{ const el = one('[data-part="month"]'), input = el.querySelector('input'); ${code}; sync(el); }`);
const start = (page: Page, html = HTML, more = {}) => open(page, html, { app: LISTEN, ...more });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: one stop for the days, the arrows go to a day, Enter and Space take it, and the form has it', async ({ page }) => {
    await start(page, HTML, { shadow }); await page.locator('#before').focus();
    await keys(page, ['Tab', 'before'], ['Tab', 'after'], ['Tab', '2026-12-16'], ['ArrowRight', '2026-12-17'], ['ArrowDown', '2026-12-24']); expect(await value(page), 'an arrow takes nothing').toBe('2026-12-16');
    await keys(page, ['ArrowLeft', '2026-12-23'], ['Enter', '2026-12-23']); expect(await value(page)).toBe('2026-12-23'); await expect(day(page, '2026-12-23')).toHaveAttribute('data-is', 'picked'); expect(await heard(page)).toEqual(['input 2026-12-23', 'change 2026-12-23']); expect(await told(page)).toEqual([{ of: 'month', value: '2026-12-23' }]);
    await keys(page, ['ArrowUp', '2026-12-16'], ['Space', '2026-12-16']); expect(await value(page)).toBe('2026-12-16'); await expect(page.locator('[data-is="picked"]')).toHaveCount(1); await keys(page, ['Tab', 'send']);
  });
  test('the keys of the days: a day, a week, the ends of the week, a month, a year', async ({ page }) => {
    await start(page, HTML, { shadow }); await day(page, '2026-12-16').focus();
    await keys(page, ['Home', '2026-12-14'], ['End', '2026-12-20'], ['ArrowRight', '2026-12-21'], ['ArrowUp', '2026-12-14'], ['PageUp', '2026-11-14'], ['PageDown', '2026-12-14'], ['ArrowDown', '2026-12-21'], ['ArrowDown', '2026-12-28'], ['ArrowRight', '2026-12-29'], ['ArrowRight', '2026-12-30'], ['ArrowRight', '2026-12-31'], ['ArrowRight', '2027-01-01'], ['ArrowLeft', '2026-12-31'], ['PageDown', '2027-01-31'], ['PageDown', '2027-02-28'], ['Shift+PageUp', '2026-02-28'], ['Shift+PageDown', '2027-02-28']);
    await expect(title(page)).toHaveText('February 2027'); expect(await heard(page)).toEqual([]);
  });
});
test('by mouse: a press takes a day, the two arrows go a month and take nothing', async ({ page }) => {
  await start(page); await page.getByRole('button', { name: 'Next month' }).click(); await expect(title(page)).toHaveText('January 2027'); expect(await value(page)).toBe('2026-12-16'); await expect(page.locator('[data-is="picked"]')).toHaveCount(0);
  await day(page, '2027-01-05').click(); expect(await value(page)).toBe('2027-01-05'); await page.getByRole('button', { name: 'Month before' }).click(); await page.getByRole('button', { name: 'Month before' }).click(); await expect(title(page)).toHaveText('November 2026');
  expect(await page.locator('[data-el="day"][tabindex="0"]:not([hidden])').count(), 'and Tab still reaches a day').toBe(1);
});
test('a day that is not free: the arrows reach it, nobody takes it, and it is told from one out of reach', async ({ page }) => {
  await start(page); await day(page, '2026-12-16').focus(); await keys(page, ['ArrowRight', '2026-12-17'], ['ArrowDown', '2026-12-24'], ['Enter', '2026-12-24'], ['ArrowRight', '2026-12-25']); await day(page, '2026-12-25').click({ force: true }); await day(page, '2026-12-20').click({ force: true });
  expect(await value(page)).toBe('2026-12-16'); expect(await heard(page)).toEqual([]);
  for (const one of ['06', '13', '20', '27', '24', '25']) { await expect(day(page, `2026-12-${one}`), one).toHaveAttribute('data-is', 'taken'); await expect(day(page, `2026-12-${one}`)).toHaveAttribute('aria-disabled', 'true'); }
  await expect(page.locator('[data-is="taken"]')).toHaveCount(6); await expect(day(page, '2026-12-23')).toHaveAttribute('aria-disabled', 'false');
  await write(page, "input.min = '2026-12-10'; input.max = '2026-12-30'"); await expect(day(page, '2026-12-09')).toHaveAttribute('aria-disabled', 'true'); await expect(day(page, '2026-12-09')).not.toHaveAttribute('data-is'); await expect(day(page, '2026-12-10')).toHaveAttribute('aria-disabled', 'false'); await expect(day(page, '2026-12-31')).toHaveAttribute('aria-disabled', 'true');
});
test('min and max: no key and no arrow goes out of them', async ({ page }) => {
  await start(page); await write(page, "input.min = '2026-12-10'; input.max = '2027-01-20'"); await expect(page.locator('[data-el="before"]')).toHaveAttribute('aria-disabled', 'true'); await page.locator('[data-el="before"]').click({ force: true }); await expect(title(page)).toHaveText('December 2026');
  await day(page, '2026-12-16').focus(); await keys(page, ['ArrowUp', '2026-12-10'], ['ArrowLeft', '2026-12-10'], ['PageUp', '2026-12-10'], ['PageDown', '2027-01-10'], ['PageDown', '2027-01-20'], ['ArrowRight', '2027-01-20']); await told(page); await keys(page, ['PageDown', '2027-01-20'], ['Shift+PageDown', '2027-01-20']); expect(await told(page), 'and the app hears of no month out there').toEqual([]); await expect(page.locator('[data-el="after"]')).toHaveAttribute('aria-disabled', 'true');
});
test('the app hears of another month before it is there: it writes which days are not free, or says no', async ({ page }) => {
  await start(page, HTML, { app: "root.addEventListener('partchange', e => { if (e.detail.month === '2027-01') e.target.dataset.off = '2027-01-04'; });" }); await page.locator('[data-el="after"]').click(); expect(await told(page)).toEqual([{ of: 'month', month: '2027-01' }]); await expect(page.locator('[data-is="taken"]')).toHaveCount(1); await expect(day(page, '2027-01-04')).toHaveAttribute('data-is', 'taken');
  await page.evaluate(() => { (window as any).no = (d: any) => d.month === '2027-02'; }); await page.locator('[data-el="after"]').click(); await expect(title(page)).toHaveText('January 2027'); await day(page, '2027-01-16').focus(); await keys(page, ['PageDown', '2027-01-16'], ['ArrowRight', '2027-01-17']);
});
test('the words and the first day of the week are of the app', async ({ page }) => {
  const names = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'], heads = names.map((n, i) => `<th scope="col" data-el="weekday" data-day="${i || 7}" abbr="${n}">${n[0]}</th>`).join('');
  const pt = HTML.replace(/<thead>.*<\/thead>/, `<thead><tr>${heads}</tr></thead>`).replace(/data-months="[^"]*"/, 'data-months="janeiro, fevereiro, março, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro"').replace('data-title="{month} {year}"', 'data-title="{month} de {year}"').replace(/data-name="[^"]*"/, 'data-name="{weekday}, {day} de {month} de {year}"').replace(/data-picked="[^"]*"/, 'data-picked="{date}, escolhido"').replace(/data-today="[^"]*"/, 'data-today="{date}, hoje"');
  await start(page, pt); await expect(title(page)).toHaveText('dezembro de 2026'); await expect(day(page, '2026-12-16')).toHaveAttribute('aria-label', 'Quarta-feira, 16 de dezembro de 2026, escolhido'); await expect(day(page, '2026-12-28')).toHaveAttribute('aria-label', 'Segunda-feira, 28 de dezembro de 2026, hoje');
  await day(page, '2026-12-16').focus(); await keys(page, ['Home', '2026-12-13'], ['End', '2026-12-19']); // a Sunday, and the Saturday after it
  await expect(page.locator('tbody tr').first().locator('button:not([hidden])')).toHaveCount(5); // 1 December 2026 is a Tuesday
  await expect(day(page, '2026-12-20'), 'a number in data-off is the day and not the column').toHaveAttribute('data-is', 'taken');
});
test('today is that of the clock of the person, also half an hour before midnight; with no value the month begins there', async ({ page }) => {
  await start(page, HTML.replace(' value="2026-12-16"', '')); await expect(page.locator('[aria-current="date"]')).toHaveAttribute('value', '2026-12-28'); await expect(page.locator('[data-el="day"][tabindex="0"]')).toHaveAttribute('value', '2026-12-28'); expect(await value(page)).toBe(''); await expect(page.locator('[data-is="picked"]')).toHaveCount(0);
});
test('the app writes the value: its month comes into view; a reset brings the first one back, also for an input that is of a form elsewhere', async ({ page }) => {
  await start(page); await write(page, "input.value = '2027-05-04'"); await expect(title(page)).toHaveText('May 2027'); await expect(day(page, '2027-05-04')).toHaveAttribute('data-is', 'picked'); expect(await heard(page)).toEqual([]);
  await page.locator('#reset').click(); await expect(title(page)).toHaveText('December 2026'); await expect(day(page, '2026-12-16')).toHaveAttribute('data-is', 'picked');
  await page.unrouteAll(); await start(page, `<form id="f"><button type="reset" id="reset">Reset</button></form>${bare('month').replace('name="visit"', 'name="visit" form="f"')}`); await day(page, '2026-12-21').click(); await page.locator('#reset').click(); await expect(day(page, '2026-12-16')).toHaveAttribute('data-is', 'picked');
});
test('the app says no, or draws the state itself: the value stays, and the days are drawn', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).no = (d: any) => 'value' in d; }); await day(page, '2026-12-21').click(); expect(await value(page)).toBe('2026-12-16'); expect(await heard(page)).toEqual([]); await expect(day(page, '2026-12-16')).toHaveAttribute('data-is', 'picked');
  await page.unrouteAll(); await start(page, HTML.replace('data-el="month"', 'data-el="month" data-controlled')); await day(page, '2026-12-21').click(); expect(await value(page)).toBe('2026-12-16'); expect(await told(page)).toEqual([{ of: 'month', value: '2026-12-21' }]); await page.locator('[data-el="after"]').click(); await expect(title(page)).toHaveText('January 2027');
  await write(page, "input.value = '2026-12-21'"); await expect(day(page, '2026-12-21')).toHaveAttribute('data-is', 'picked');
});
test('an app that draws the days again as it hears one: the focus is on that day; and after a press on the page it takes no focus', async ({ page }) => {
  const again = "window.again = () => { const el = one('[data-part=\"month\"]'), new_ = el.cloneNode(true); el.querySelector('tbody').replaceWith(new_.querySelector('tbody')); };";
  await start(page, HTML, { app: `${again} root.addEventListener('change', () => again());` }); await day(page, '2026-12-16').focus(); await keys(page, ['ArrowRight', '2026-12-17']); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-17'); await keys(page, ['ArrowRight', '2026-12-18']);
  await page.mouse.click(600, 700); await page.evaluate(() => new Promise(done => setTimeout(done, 30))); await page.evaluate(() => (window as any).again()); await page.evaluate(() => new Promise(done => setTimeout(done, 30))); expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});
for (const event of ['partchange', 'change']) test(`an app that draws the whole month again at ${event}: the focus is on the day that the new one has`, async ({ page }) => {
  await start(page, HTML.replace('name="visit"', 'name="visit" id="visit"'), { app: `root.addEventListener('${event}', e => { const value = e.detail?.value ?? e.target.value, el = one('[data-part="month"]'), now = el.cloneNode(true); now.querySelector('input').value = value; el.replaceWith(now); });` });
  await day(page, '2026-12-16').focus(); await keys(page, ['ArrowRight', '2026-12-17'], ['Enter', '2026-12-17'], ['ArrowRight', '2026-12-18']); expect(await value(page)).toBe('2026-12-17');
});
test('a reset goes back to the month of the value, also when one had only looked at others', async ({ page }) => {
  await start(page); await page.locator('[data-el="after"]').click(); await page.locator('#reset').click(); await expect(title(page)).toHaveText('December 2026');
});
test('a min that hid the picked day and goes back: that day is in view again', async ({ page }) => {
  await start(page); await write(page, "input.min = '2027-02-01'"); await expect(title(page)).toHaveText('February 2027'); await write(page, "input.min = '2026-01-01'"); await expect(title(page)).toHaveText('December 2026');
});
test('off, with a fieldset too, and read only: nobody takes a day; read only one still looks at other months', async ({ page }) => {
  await start(page, `<form><fieldset id="all" disabled>${bare('month')}</fieldset></form>`); await expect(day(page, '2026-12-21')).toHaveAttribute('aria-disabled', 'true'); await expect(page.locator('[data-el="after"]')).toHaveAttribute('aria-disabled', 'true'); await expect(day(page, '2026-12-21')).not.toHaveAttribute('data-is');
  await page.locator('#all').evaluate(e => { (e as HTMLFieldSetElement).disabled = false; }); await expect(day(page, '2026-12-21')).toHaveAttribute('aria-disabled', 'false'); await expect(page.locator('[data-el="after"]')).toHaveAttribute('aria-disabled', 'false');
  await write(page, 'input.readOnly = true'); await day(page, '2026-12-21').click({ force: true }); expect(await value(page)).toBe('2026-12-16'); await page.locator('[data-el="after"]').click(); await expect(title(page)).toHaveText('January 2027');
});
test('from right to left: the arrows to the side change places', async ({ page }) => {
  await start(page, HTML, { dir: 'rtl' }); await day(page, '2026-12-16').focus(); await keys(page, ['ArrowLeft', '2026-12-17'], ['ArrowRight', '2026-12-16'], ['Home', '2026-12-14']);
});
test('each month has the height of six weeks, so the arrows stay under the hand', async ({ page }) => {
  await start(page); const high = () => page.locator('[data-part="month"]').evaluate(e => e.getBoundingClientRect().height); const was = await high(); for (const code of ['2027-02-01', '2026-02-02', '2026-08-31']) { await write(page, `input.value = '${code}'`); expect(await high(), code).toBe(was); }
});
test('what a screen reader hears, and axe finds nothing: a day, today, one that is not free, and off', async ({ page }) => {
  await start(page); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  await expect(page.getByRole('group', { name: 'Day of the visit' })).toBeVisible(); await expect(page.getByRole('grid', { name: 'Days' })).toBeVisible(); await expect(page.getByRole('grid')).not.toHaveAttribute('aria-multiselectable'); await expect(page.getByRole('columnheader').first()).toHaveAttribute('abbr', 'Monday');
  await expect(page.getByRole('gridcell', { selected: true })).toHaveCount(1); await expect(page.getByRole('button', { name: 'Wednesday, 16 December 2026, picked' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Monday, 28 December 2026, today' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Friday, 25 December 2026', disabled: true })).toBeVisible(); await expect(title(page)).toHaveAttribute('aria-live', 'polite');
  expect(await axe()).toEqual([]); await write(page, 'input.disabled = true'); expect(await axe()).toEqual([]);
});
