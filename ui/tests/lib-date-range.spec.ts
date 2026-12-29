// A first and a last day on the bare markup: two native date inputs, and a calendar where two presses pick both.
// Read: www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, early, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); await page.clock.setFixedTime(new Date(2026, 11, 28, 23, 30)); });
test.afterEach(() => { expect(errors).toEqual([]); });

const from = (page: Page) => page.locator('#report-from'), to = (page: Page) => page.locator('#report-to'), box = (page: Page) => page.getByRole('dialog', { name: 'Days of the report' }), opener = (page: Page) => page.getByRole('button', { name: 'Show the calendar' });
const are = async (page: Page, first: string, last: string) => { await expect(from(page)).toHaveValue(first); await expect(to(page)).toHaveValue(last); };
/** The day with the focus. */
const at = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.value ?? '');
const day = (page: Page, value: string) => page.locator(`[data-el="day"][value="${value}"]:not([hidden])`);
const keys = async (page: Page, ...all: [string, string][]) => { for (const [key, want] of all) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); } };
const FORM = (inside: string) => `<form id="f">${inside}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const HEARS = 'window.heard = []; for (const t of ["input", "change"]) root.addEventListener(t, e => heard.push(`${t} ${e.target.name} ${root.getElementById("report-from").value} ${root.getElementById("report-to").value}`)); window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].join(" ")); });';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0));
const sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0));

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: open, go to the first day, take it, go to the last one, take it; the box closes and the form has both', async ({ page }) => {
    await open(page, FORM(bare('date-range')), { shadow, app: HEARS }); await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await expect.poll(() => at(page)).toBe('2026-12-07'); await expect(page.getByText('Pick the first day')).toBeVisible();
    await keys(page, ['ArrowRight', '2026-12-08'], ['ArrowDown', '2026-12-15'], ['Enter', '2026-12-15']); await expect(page.getByText('Pick the last day')).toBeVisible(); await expect(page.getByText('Pick the first day')).toBeHidden(); await are(page, '2026-12-07', '2026-12-18');
    await keys(page, ['ArrowDown', '2026-12-22'], ['ArrowLeft', '2026-12-21']); await told(page); await page.keyboard.press('Space'); await expect(box(page)).toBeHidden(); await are(page, '2026-12-15', '2026-12-21'); await expect(opener(page)).toBeFocused();
    expect((await told(page)).filter(e => 'from' in e)).toEqual([{ of: 'date-range', from: '2026-12-15', to: '2026-12-21' }]);
    expect(await heard(page)).toEqual(['from', 'to'].flatMap(n => ['input', 'change'].map(t => `${t} ${n} 2026-12-15 2026-12-21`)));
    await page.locator('#send').click(); expect(await sent(page)).toEqual(['from,2026-12-15 to,2026-12-21']);
  });
  test('the keys of the days: a day, a week, the ends of the week, a month, a year', async ({ page }) => {
    await open(page, bare('date-range'), { shadow }); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-07');
    await keys(page, ['ArrowLeft', '2026-12-06'], ['Home', '2026-11-30'], ['End', '2026-12-06'], ['ArrowUp', '2026-11-29'], ['PageDown', '2026-12-29'], ['ArrowRight', '2026-12-30'], ['ArrowRight', '2026-12-31'], ['PageDown', '2027-01-31'], ['PageDown', '2027-02-28'], ['Shift+PageUp', '2026-02-28'], ['Shift+PageDown', '2027-02-28'], ['PageUp', '2027-01-28']);
    await expect(page.locator('[data-el="month"]')).toHaveText('January 2027');
  });
  test('Escape closes it, also after the first of two days: nothing has changed, and it begins anew', async ({ page }) => {
    await open(page, bare('date-range'), { shadow, app: HEARS }); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-07'); await keys(page, ['ArrowDown', '2026-12-14'], ['Enter', '2026-12-14']); await page.keyboard.press('Escape');
    await expect(box(page)).toBeHidden(); await expect(opener(page)).toBeFocused(); await are(page, '2026-12-07', '2026-12-18'); expect(await heard(page)).toEqual([]);
    await page.keyboard.press('Enter'); await expect(page.getByText('Pick the first day')).toBeVisible(); await expect.poll(() => at(page)).toBe('2026-12-07'); await expect(day(page, '2026-12-18')).toHaveAttribute('data-is', 'to');
  });
  test('one stop for the days: Tab goes from the days out of the box, which closes; the opener says if it is open', async ({ page }) => {
    await open(page, `${bare('date-range')}<button id="next">Next</button>`, { shadow }); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await opener(page).focus(); await page.keyboard.press('Enter'); await expect.poll(() => at(page)).toBe('2026-12-07'); await expect(opener(page)).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Shift+Tab'); await expect(page.getByRole('button', { name: 'Next month' })).toBeFocused(); await page.keyboard.press('Enter'); await expect(page.locator('[data-el="month"]')).toHaveText('January 2027'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('2027-01-07');
    await page.keyboard.press('Tab'); await expect(page.locator('#next')).toBeFocused(); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
  });
  test('in a field Space, F4 and Alt with the arrow open this calendar', async ({ page }) => {
    await open(page, bare('date-range'), { shadow, app: 'window.kept = []; addEventListener("keydown", e => { if (e.key !== "Escape" && e.key !== "Alt") kept.push(e.defaultPrevented); });' }); for (const key of ['Space', 'F4', 'Alt+ArrowDown']) { await to(page).focus(); await page.keyboard.press(key); await expect(box(page), key).toBeVisible(); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect(to(page), 'the focus goes back to the field').toBeFocused(); }
    expect(await page.evaluate(() => (window as any).kept), 'the browser does not open its own beside it').toEqual([true, true, true]); await are(page, '2026-12-07', '2026-12-18');
  });
});
test('picked, and opened again at once: it comes in at the first day just picked', async ({ page }) => {
  await open(page, bare('date-range'));
  expect(await early(page, 'report-from', `press.focus(); press.click(); for (const d of ['23', '29']) one('[data-el="day"][value="2026-12-' + d + '"]').click(); press.click();`)).toEqual(['2026-12-23', '2026-12-23']); await expect(box(page)).toBeVisible();
});
for (const shadow of [false, true]) test(`the way back is that of now, when it goes fast: by key from a field, then by the button${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, bare('date-range'), { shadow });
  expect(await early(page, 'report-from', "field.focus(); key(field, 'F4'); key(document, 'Escape'); press.focus(); press.click(); key(document, 'Escape');"), 'the button opened it last').toEqual(['opener', 'opener']);
});
test('closed, and a person goes to the button at once: the focus stays there (F4 in a field)', async ({ page }) => {
  await open(page, bare('date-range'));
  expect(await early(page, 'report-from', "field.focus(); key(field, 'F4'); key(document, 'Escape'); press.focus();")).toEqual(['opener', 'opener']);
});
test('the first day of the week and all words are of the app', async ({ page }) => {
  const week = [['7', 'dom', 'domingo'], ['1', 'seg', 'segunda-feira'], ['2', 'ter', 'terça-feira'], ['3', 'qua', 'quarta-feira'], ['4', 'qui', 'quinta-feira'], ['5', 'sex', 'sexta-feira'], ['6', 'sáb', 'sábado']];
  await open(page, bare('date-range').replace(/<thead>.*<\/thead>/, `<thead><tr>${week.map(([d, s, l]) => `<th scope="col" data-el="weekday" data-day="${d}" abbr="${l}">${s}</th>`).join('')}</tr></thead>`).replace(/data-months="[^"]*"/, 'data-months="janeiro,fevereiro,março,abril,maio,junho,julho,agosto,setembro,outubro,novembro,dezembro"').replace(/data-title="[^"]*"/, 'data-title="{month} de {year}"').replace(/data-name="[^"]*"/, 'data-name="{weekday}, {day} de {month} de {year}"').replace(/data-from="{[^"]*"/, 'data-from="{date}, primeiro dia"').replace(/data-to="[^"]*"/, 'data-to="{date}, último dia"').replace(/data-today="[^"]*"/, 'data-today="{date}, hoje"'));
  await opener(page).click(); await expect(page.locator('[data-el="month"]')).toHaveText('dezembro de 2026');
  for (const [value, name] of [['2026-12-07', 'segunda-feira, 7 de dezembro de 2026, primeiro dia'], ['2026-12-18', 'sexta-feira, 18 de dezembro de 2026, último dia'], ['2026-12-28', 'segunda-feira, 28 de dezembro de 2026, hoje'], ['2026-12-13', 'domingo, 13 de dezembro de 2026']]) await expect(day(page, value)).toHaveAttribute('aria-label', name);
  // the 1st is a Tuesday: the third place when the week begins on Sunday, and the second when it begins on Monday
  const column = () => day(page, '2026-12-01').evaluate(e => (e.closest('td') as HTMLTableCellElement).cellIndex); expect(await column()).toBe(2); await keys(page, ['Home', '2026-12-06'], ['End', '2026-12-12']);
  await open(page, bare('date-range')); await opener(page).click(); expect(await column()).toBe(1);
});
test('by mouse: two presses in any order, and the days between them show before the second', async ({ page }) => {
  await open(page, bare('date-range'), { app: HEARS }); await opener(page).click(); await day(page, '2026-12-23').click(); await day(page, '2026-12-21').hover(); await expect(day(page, '2026-12-22')).toHaveAttribute('data-is', 'in'); await expect(day(page, '2026-12-21')).toHaveAttribute('data-is', 'from'); await expect(day(page, '2026-12-23')).toHaveAttribute('data-is', 'to'); await expect(day(page, '2026-12-10')).not.toHaveAttribute('data-is');
  await day(page, '2026-12-21').click(); await are(page, '2026-12-21', '2026-12-23'); await opener(page).click(); await expect(day(page, '2026-12-22').locator('xpath=..')).toHaveAttribute('aria-selected', 'true'); await expect(day(page, '2026-12-24').locator('xpath=..')).toHaveAttribute('aria-selected', 'false'); await expect(page.locator('[data-el="days"]')).toHaveAttribute('aria-multiselectable', 'true');
  await day(page, '2026-12-24').click(); await day(page, '2026-12-24').click(); await are(page, '2026-12-24', '2026-12-24'); await opener(page).click(); await expect(day(page, '2026-12-24')).toHaveAccessibleName('Thursday, 24 December 2026, first and last day');
});
test('a last day before the first is wrong at once when one leaves the field, stops the form, and is right again when the first one goes back', async ({ page }) => {
  await open(page, FORM(bare('date-range')), { app: HEARS }); const error = page.getByText('Write the first day or a later one');
  const leave = async (one: ReturnType<typeof to>, value: string) => { await one.fill(value); await one.blur(); };
  await leave(to(page), '2026-12-01'); await expect(error).toBeVisible(); await expect(to(page)).toHaveAttribute('aria-invalid', 'true'); await page.locator('#send').click(); expect(await sent(page)).toEqual([]);
  await leave(from(page), '2026-12-01'); await expect(error).toBeHidden(); await page.locator('#send').click(); expect(await sent(page)).toEqual(['from,2026-12-01 to,2026-12-01']);
  await leave(from(page), '2026-12-02'); await expect(error).toBeVisible(); await page.locator('#reset').click(); await are(page, '2026-12-07', '2026-12-18'); await expect(error).toBeHidden(); expect(await to(page).evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(true);
  // an error of the app stays
  await to(page).evaluate((e: HTMLInputElement) => { e.setCustomValidity('These days are taken'); (window as any).sync(e.closest('[data-part="date-range"]')); }); expect(await to(page).evaluate((e: HTMLInputElement) => e.validationMessage)).toBe('These days are taken');
});
test('the first day alone asks nothing of an empty last one', async ({ page }) => {
  await open(page, FORM(bare('date-range').replaceAll('type="date"', 'type="date" required').replace(/ value="2026-12-\d+"/g, ''))); await from(page).fill('2026-12-02'); await from(page).blur(); await expect(page.getByText('Write the first day or a later one')).toBeHidden();
  await from(page).fill(''); await opener(page).click(); await expect.poll(() => at(page), 'with none picked it opens at today, by the clock of the person').toBe('2026-12-28'); await expect(day(page, '2026-12-28')).toHaveAttribute('aria-current', 'date'); await expect(day(page, '2026-12-28')).toHaveAccessibleName('Monday, 28 December 2026, today');
});
test('outside its form it is reset too, with no error in its markup that says so', async ({ page }) => {
  await open(page, `${bare('date-range').replace(/<p data-el="error".*?<\/p>/g, '').replaceAll('type="date"', 'type="date" form="f"')}${FORM('')}`); await to(page).fill('2026-12-01'); expect(await to(page).evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(false); await page.locator('#reset').evaluate((e: HTMLElement) => e.click()); /* no press of a mouse: the field keeps the focus and shows no error */ await are(page, '2026-12-07', '2026-12-18'); await expect.poll(() => to(page).evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(true);
});
test('min and max: no key and no press goes out of them, and what is out is off', async ({ page }) => {
  await open(page, bare('date-range').replaceAll('min="2026-01-01" max="2027-12-31"', 'min="2026-11-20" max="2026-12-20"')); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-07');
  await keys(page, ['PageDown', '2026-12-20'], ['ArrowRight', '2026-12-20'], ['Shift+PageUp', '2026-11-20'], ['ArrowUp', '2026-11-20']); await expect(page.getByRole('button', { name: 'Month before' })).toHaveAttribute('aria-disabled', 'true'); await page.getByRole('button', { name: 'Next month' }).click(); await expect(page.locator('[data-el="month"]')).toHaveText('December 2026');
  await expect(page.getByRole('button', { name: 'Next month' })).toHaveAttribute('aria-disabled', 'true'); await expect(day(page, '2026-12-21')).toHaveAttribute('aria-disabled', 'true'); await day(page, '2026-12-21').click({ force: true }); await expect(page.getByText('Pick the first day')).toBeVisible();
});
test('each month has its days in their places, a leap year too, and is as high as the others', async ({ page }) => {
  await open(page, bare('date-range').replaceAll(/ (?:min|max)="[^"]*"/g, '').replace('2026-12-07', '2028-02-29')); await opener(page).click(); await expect.poll(() => at(page)).toBe('2028-02-29'); const high = new Set<number>();
  for (let i = 0; i < 14; i++) {
    const seen = await page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="day"]:not([hidden])')].map((b: any) => [b.value, b.textContent, b.closest('td').cellIndex]));
    const [y, m] = seen[0][0].split('-').map(Number); expect(seen).toEqual(Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, n) => [`${y}-${String(m).padStart(2, '0')}-${String(n + 1).padStart(2, '0')}`, String(n + 1), (new Date(Date.UTC(y, m - 1, n + 1)).getUTCDay() + 6) % 7]));
    high.add(await box(page).evaluate(e => (e as HTMLElement).offsetHeight)); await page.keyboard.press('PageDown');
  }
  expect(high.size).toBe(1);
});
test('from right to left the side arrows change places', async ({ page }) => {
  await open(page, bare('date-range'), { dir: 'rtl' }); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-07'); await keys(page, ['ArrowLeft', '2026-12-08'], ['ArrowRight', '2026-12-07']);
});
test('off and read only: no calendar; a fieldset that goes on brings it back', async ({ page }) => {
  await open(page, `<fieldset id="set" disabled>${bare('date-range')}</fieldset>`); await expect(opener(page)).toBeDisabled(); await page.evaluate(() => { (window as any).root.getElementById('set').disabled = false; }); await opener(page).click(); await expect(box(page)).toBeVisible(); await page.keyboard.press('Escape');
  await page.evaluate(() => { const e = (window as any).root.getElementById('report-to'); e.readOnly = true; (window as any).sync(e.closest('[data-part="date-range"]')); }); await expect(opener(page)).toHaveAttribute('aria-disabled', 'true'); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden(); await from(page).focus(); await page.keyboard.press('Alt+ArrowDown'); await expect(box(page)).toBeHidden();
});
test('the app says no: the fields stay; the app draws the state: the library writes none', async ({ page }) => {
  await open(page, bare('date-range'), { app: 'window.no = d => "from" in d;' }); const pick = async () => { await opener(page).click(); await day(page, '2026-12-21').click(); await day(page, '2026-12-22').click(); await expect(box(page)).toBeHidden(); }; await pick(); await are(page, '2026-12-07', '2026-12-18');
  await open(page, bare('date-range').replace('data-part="date-range"', 'data-part="date-range" data-controlled').replace('data-el="opener"', 'data-el="opener" popovertarget="b"').replace('data-el="box" popover', 'data-el="box" id="b" popover role="dialog"')); await pick(); await are(page, '2026-12-07', '2026-12-18'); expect((await told(page)).filter(e => 'from' in e)).toEqual([{ of: 'date-range', from: '2026-12-21', to: '2026-12-22' }]);
});
test('an app that draws the part again at each event ends with the two days that were picked', async ({ page }) => {
  await open(page, `<div id="app">${bare('date-range')}</div>`, { app: `const html = root.getElementById('app').innerHTML; window.state = { from: '2026-12-07', to: '2026-12-18' };
    root.addEventListener('input', e => { state[e.target.name] = e.target.value; root.getElementById('app').innerHTML = html.replace('2026-12-07', state.from).replace('2026-12-18', state.to); });` });
  await opener(page).click(); await day(page, '2026-12-21').click(); await day(page, '2026-12-24').click(); await are(page, '2026-12-21', '2026-12-24'); expect(await page.evaluate(() => (window as any).state)).toEqual({ from: '2026-12-21', to: '2026-12-24' });
});
test('a day that the app corrects as it hears of it stays corrected: the last one at the first, and one at itself', async ({ page }) => {
  const f = 'root.getElementById("report-from")', t = 'root.getElementById("report-to")';
  for (const [listens, want] of [[`if (e.target === ${f}) ${t}.value = "2026-12-23"`, ['2026-12-21', '2026-12-23']], [`if (e.target === ${f}) ${f}.value = "2026-12-22"`, ['2026-12-22', '2026-12-24']]] as const) {
    await open(page, bare('date-range'), { app: `root.addEventListener('input', e => { ${listens}; });` }); await opener(page).click(); await day(page, '2026-12-21').click(); await day(page, '2026-12-24').click(); await are(page, want[0], want[1]);
  }
});
test('an app that draws the days again while one has the focus: the arrows go on from there', async ({ page }) => {
  await open(page, bare('date-range')); await opener(page).click(); await expect.poll(() => at(page)).toBe('2026-12-07'); await keys(page, ['ArrowRight', '2026-12-08'], ['Enter', '2026-12-08']);
  await page.evaluate(() => { const body = (window as any).one('[data-el="days"] tbody'); body.innerHTML = body.innerHTML; }); await expect.poll(() => at(page)).toBe('2026-12-08'); await keys(page, ['ArrowRight', '2026-12-09']); await expect(page.getByText('Pick the last day')).toBeVisible();
});
test('two of them on a page do not mix', async ({ page }) => {
  await open(page, bare('date-range') + bare('date-range').replaceAll('report-', 'other-').replace('Days of the report', 'Other days').replace('Show the calendar', 'Show the other calendar')); await page.getByRole('button', { name: 'Show the other calendar' }).click(); await expect(page.getByRole('dialog', { name: 'Other days' })).toBeVisible();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await expect(page.locator('#other-from')).toHaveValue('2026-12-08'); await are(page, '2026-12-07', '2026-12-18');
});
test('the two fields share a line with the button at its end, and there is one sign of a calendar', async ({ page, browserName }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, `<div style="width: 340px">${bare('date-range')}</div>`, { dir }); const x = await page.evaluate(() => ['#report-from', '#report-to', '[data-el="opener"]'].map(s => { const r = (window as any).one(s).getBoundingClientRect(); return [r.left, r.right, r.bottom]; })), list = dir ? [...x].reverse() : x;
    expect(list[0][1] <= list[1][0] && list[1][1] <= list[2][0], JSON.stringify(x)).toBe(true); expect(Math.max(...x.map(r => r[1]))).toBeLessThanOrEqual(1280);
    // with no sign of its own the field is narrower than one that has it. WebKit has none to take away
    expect(await page.evaluate(() => { const own = (window as any).one('#report-from'), plain = own.cloneNode(), wide = (e: HTMLElement) => { e.style.cssText = 'position: absolute; width: auto; font: 16px sans-serif; padding: 0'; return e.offsetWidth; }; document.body.append(plain); return wide(plain) - wide(own); })).toBeGreaterThan(browserName === 'webkit' ? -1 : 8);
  }
});
test('axe finds nothing: closed, open, between the two days, wrong and off', async ({ page }) => {
  await open(page, `<main><h1>A report</h1>${bare('date-range').replace('"Month before"></button>', '"Month before">‹</button>').replace('"Next month"></button>', '"Next month">›</button>')}</main>`); const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id} ${v.nodes[0].html}`)).toEqual([]);
  await axe(); await opener(page).click(); await axe(); await day(page, '2026-12-21').click(); await axe(); await page.keyboard.press('Escape'); await to(page).fill('2026-12-01'); await to(page).blur(); await expect(page.getByText('Write the first day or a later one')).toBeVisible(); await axe();
  await page.evaluate(() => { for (const e of (window as any).root.querySelectorAll('input')) e.disabled = true; }); await axe();
});
test('the calendar hangs at its button in both ways of reading, and in a low window it scrolls and is not cut', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, `<div style="width: 340px; margin-inline-start: 400px">${bare('date-range')}</div>`, { dir }); await opener(page).click(); await expect(box(page)).toHaveAttribute('data-hangs', 'under');
    const [button, hangs] = await Promise.all([opener(page), box(page)].map(one => one.evaluate(e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right }; }))); expect(Math.abs(dir ? button.left - hangs.left : button.right - hangs.right), dir).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 390, height: 220 }); await open(page, bare('date-range')); await opener(page).click(); await expect.poll(() => box(page).evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && e.scrollHeight > e.clientHeight; })).toBe(true);
});
