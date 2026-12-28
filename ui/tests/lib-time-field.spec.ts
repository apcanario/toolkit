// A time on the bare markup: the native input, and a box with the times that the app offers.
// Read: www.w3.org/WAI/ARIA/apg/patterns/listbox/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, early, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const CSS = '[data-el="option"] { padding: 0 6px; min-height: 30px }', HTML = bare('time-field');
const input = (page: Page) => page.locator('#pick-up'), box = (page: Page) => page.locator('[data-el="box"]'), opener = (page: Page) => page.getByRole('button', { name: 'Show the times' }), option = (page: Page, value: string) => page.locator(`[data-el="option"][value="${value}"]`);
/** The time with the focus. */
const at = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.value ?? '');
const keys = async (page: Page, ...all: [string, string][]) => { for (const [key, want] of all) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); } };
const begin = async (page: Page, want = '09:30') => { await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await expect.poll(() => at(page)).toBe(want); };
const FORM = (inside: string) => `<form id="f">${inside}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const HEARS = 'window.heard = []; for (const t of ["input", "change"]) root.addEventListener(t, e => heard.push(`${t} ${e.target.value}`)); window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].join(" ")); });';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0)), sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0));
const part = (page: Page, f: string) => page.evaluate(`(() => { const el = one('[data-part="time-field"]'), input = one('#pick-up'), list = one('[data-el="list"]'); ${f} })()`);
const chosen = (page: Page) => page.locator('[data-el="option"][aria-selected="true"]').evaluateAll(all => all.map(e => (e as HTMLButtonElement).value).join(' '));

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: open, go to a time, take it; the box closes and the form has it', async ({ page }) => {
    await open(page, FORM(HTML), { shadow, css: CSS, app: HEARS }); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await begin(page); await expect(opener(page)).toHaveAttribute('aria-expanded', 'true');
    await keys(page, ['ArrowRight', '10:00'], ['ArrowDown', '12:00']); expect(await heard(page), 'to go there takes nothing').toEqual([]); await told(page); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); await expect(input(page)).toHaveValue('12:00'); await expect(opener(page)).toBeFocused();
    expect((await told(page)).filter(e => 'value' in e)).toEqual([{ of: 'time-field', value: '12:00' }]); expect(await heard(page)).toEqual(['input 12:00', 'change 12:00']); expect(await chosen(page)).toBe('12:00');
    await page.locator('#send').click(); expect(await sent(page)).toEqual(['pick-up,12:00']); await page.locator('#reset').click(); await expect(input(page)).toHaveValue('09:30'); await expect.poll(() => chosen(page)).toBe('09:30');
  });
  test('the arrows: a time, a line, the ends; there it stops, and a shorter last line gives its last one', async ({ page }) => {
    await open(page, HTML.replace(/<button type="button" data-el="option" value="17:30".*?<\/button>/, ''), { shadow, css: CSS }); await begin(page);
    await keys(page, ['ArrowLeft', '09:00'], ['ArrowUp', '09:00'], ['ArrowDown', '11:00'], ['ArrowUp', '09:00'], ['Home', '08:00'], ['ArrowLeft', '08:00'], ['End', '17:00'], ['ArrowRight', '17:00'], ['ArrowDown', '17:00'], ['ArrowLeft', '16:30'], ['ArrowUp', '14:30'], ['ArrowRight', '15:00'], ['ArrowRight', '15:30'], ['ArrowDown', '17:00']);
  });
  test('in the input Space, F4 and Alt with the arrow open this box, and Escape gives the focus back to it', async ({ page }) => {
    await open(page, HTML, { shadow, css: CSS, app: 'window.kept = []; addEventListener("keydown", e => { if (e.key !== "Escape" && e.key !== "Alt") kept.push(e.defaultPrevented); });' });
    for (const key of ['Space', 'F4', 'Alt+ArrowDown']) { await input(page).focus(); await page.keyboard.press(key); await expect(box(page), key).toBeVisible(); await expect.poll(() => at(page)).toBe('09:30'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect(input(page)).toBeFocused(); }
    expect(await page.evaluate(() => (window as any).kept), 'the browser does not open its own beside it').toEqual([true, true, true]); await expect(input(page)).toHaveValue('09:30');
    await begin(page); await page.keyboard.press('Escape'); await expect(opener(page), 'and to the button, when that opened it').toBeFocused();
  });
  test('one stop: Tab goes out of the box, which closes; the next time it is at the time of the input again', async ({ page }) => {
    await open(page, `${HTML}<button id="next">Next</button>`, { shadow, css: CSS }); await begin(page); await keys(page, ['ArrowDown', '11:30']); await page.keyboard.press('Tab'); await expect(page.locator('#next')).toBeFocused(); await expect(box(page)).toBeHidden(); await begin(page);
  });
  test('a taken time, and one that the input would refuse: reached, heard as off, and not taken', async ({ page }) => {
    await open(page, HTML, { shadow, css: CSS, app: HEARS }); await begin(page); await keys(page, ['ArrowRight', '10:00'], ['ArrowRight', '10:30']); await expect(option(page, '10:30')).toHaveAttribute('aria-disabled', 'true'); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible();
    await expect(option(page, '17:30'), 'after 17:00').toHaveAttribute('aria-disabled', 'true'); await option(page, '17:30').click({ force: true }); await expect(box(page)).toBeVisible(); await expect(input(page)).toHaveValue('09:30'); expect(await heard(page)).toEqual([]);
    await part(page, "input.max = '18:00'; sync(el)"); await expect(option(page, '17:30')).not.toHaveAttribute('aria-disabled'); await expect(option(page, '10:30'), 'what the app wrote stays').toHaveAttribute('aria-disabled', 'true');
  });
});
test('by mouse and finger: one press takes it, a press beside it closes, the button closes it again', async ({ page }) => {
  await open(page, `${HTML}<p id="beside" style="margin-top: 400px">Beside</p>`, { css: CSS, app: HEARS }); await opener(page).click(); await option(page, '14:00').click(); await expect(input(page)).toHaveValue('14:00'); await expect(box(page)).toBeHidden();
  await opener(page).click(); await expect(box(page)).toBeVisible(); await opener(page).click(); await expect(box(page)).toBeHidden(); await opener(page).click(); await page.locator('#beside').click(); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual(['input 14:00', 'change 14:00']);
  await opener(page).click(); await option(page, '14:00').click(); await expect(box(page)).toBeHidden(); expect(await heard(page), 'the same time is no change').toEqual([]);
});
test('what is typed is right without the box; the box follows, and comes in at the last time before it', async ({ page }) => {
  await open(page, FORM(HTML), { css: CSS, app: HEARS }); await input(page).fill('11:10'); expect(await chosen(page)).toBe(''); await begin(page, '11:00'); await page.keyboard.press('Escape'); await page.locator('#send').click(); expect(await sent(page)).toEqual(['pick-up,11:10']);
  await input(page).fill('11:30'); expect(await chosen(page)).toBe('11:30'); await input(page).fill(''); await begin(page, '08:00');
  await page.keyboard.press('Escape'); await input(page).fill('07:00'); await begin(page, '08:00');
});
test('a wrong time: words, no form; a time from the box repairs it', async ({ page }) => {
  await open(page, FORM(HTML), { css: CSS, app: HEARS }); await input(page).fill('19:00'); await page.locator('#send').click(); await expect(page.getByText('Choose a time from 8:00 to 17:00')).toBeVisible(); expect(await sent(page)).toEqual([]); await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
  await opener(page).click(); await option(page, '16:00').click(); await expect(page.getByText('Choose a time from 8:00 to 17:00')).toBeHidden(); await page.locator('#send').click(); expect(await sent(page)).toEqual(['pick-up,16:00']);
});
test('step, a night, and seconds: the box holds the rule of the input', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await part(page, "input.max = ''; input.step = 3600; sync(el)"); await expect(option(page, '09:30')).toHaveAttribute('aria-disabled', 'true'); await expect(option(page, '09:00')).not.toHaveAttribute('aria-disabled');
  await part(page, "input.step = 1800; input.min = '16:00'; input.max = '09:00'; sync(el)"); const off = await page.locator('[data-el="option"][aria-disabled="true"]').evaluateAll(all => all.map(e => (e as HTMLButtonElement).value)); expect(off).toContain('09:30'); expect(off).toContain('15:30'); expect(off).not.toContain('16:30'); expect(off).not.toContain('08:30');
  await part(page, "input.min = input.max = ''; input.step = 1; input.value = '09:00:00'; sync(el)"); expect(await chosen(page)).toBe('09:00'); await part(page, "input.value = '09:00:30'; sync(el)"); expect(await chosen(page)).toBe('');
});
test('digits find a time, also with no 0 before it', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await begin(page); await page.keyboard.type('14'); expect(await at(page)).toBe('14:00'); await page.waitForTimeout(800); await page.keyboard.type('9'); expect(await at(page)).toBe('09:00'); await page.waitForTimeout(800); await page.keyboard.type('08:3'); expect(await at(page)).toBe('08:30'); await page.waitForTimeout(800); await page.keyboard.type('16:3'); expect(await at(page)).toBe('16:30');
});
for (const [locale, want] of [['en-US', '2:30 PM'], ['de-DE', '14:30']]) test.describe(locale, () => {
  test.use({ locale });
  test('a time with no words reads as this browser writes it; the words of the app stay', async ({ page }) => {
    await open(page, HTML.replace('value="14:30">14:30<', 'value="14:30"><').replace('value="15:00">15:00<', 'value="15:00">3 in the afternoon<'), { css: CSS }); expect((await option(page, '14:30').textContent())!.replace(/\s/g, ' ')).toBe(want); await expect(option(page, '15:00')).toHaveText('3 in the afternoon'); await expect(option(page, '16:00')).toHaveText('16:00');
  });
});
test('off or read only: the button is off too, and nothing opens it; with no time there is nothing to open', async ({ page }) => {
  await open(page, `<fieldset id="set">${HTML}</fieldset>`, { css: CSS }); await part(page, 'input.disabled = true; sync(el)'); await expect(option(page, '17:30'), 'the rule holds').toHaveAttribute('aria-disabled', 'true'); await expect(opener(page)).toHaveAttribute('aria-disabled', 'true'); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden();
  await part(page, 'input.disabled = false; input.readOnly = true; sync(el)'); await expect(opener(page)).toHaveAttribute('aria-disabled', 'true'); await input(page).focus(); await page.keyboard.press('F4'); await expect(box(page)).toBeHidden(); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden();
  await part(page, 'input.readOnly = false; sync(el); list.replaceChildren()'); await expect(opener(page)).toHaveAttribute('aria-disabled', 'false'); await opener(page).click(); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
});
test('the app says no, and keeps it closed or keeps the time', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); await page.evaluate('window.no = d => d.open'); await opener(page).click(); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
  await page.evaluate('window.no = d => "value" in d'); await opener(page).click(); await option(page, '12:00').click(); await expect(input(page)).toHaveValue('09:30'); expect(await heard(page)).toEqual([]);
});
test('new times while the box is open: the focus stays on the same time, or goes where one comes in', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await begin(page); await keys(page, ['ArrowDown', '11:30']); const write = (times: string[]) => part(page, `list.innerHTML = ${JSON.stringify(times)}.map(v => '<button type="button" data-el="option" value="' + v + '"></button>').join('')`);
  await write(['11:00', '11:30', '12:00']); await expect.poll(() => at(page)).toBe('11:30'); await write(['08:30', '09:00', '13:00']); await expect.poll(() => at(page)).toBe('09:00'); await expect(option(page, '13:00')).toHaveAttribute('role', 'option'); await write([]); await write(['10:00']); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden();
});
test('an app that draws the part again when it hears the time gets the change too', async ({ page }) => {
  await open(page, `<div id="place">${HTML}</div>`, { css: CSS, app: `${HEARS} root.addEventListener("input", e => { const v = e.target.value; one("#place").innerHTML = one("#place").innerHTML; one("#pick-up").value = v; });` }); await opener(page).click(); await option(page, '12:00').click(); expect(await heard(page)).toEqual(['input 12:00', 'change 12:00']); await expect(input(page)).toHaveValue('12:00'); await expect(opener(page), 'and the focus').toBeFocused();
});
test('a key that is held opens the box and takes nothing', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); await input(page).fill('11:10'); await heard(page); await opener(page).focus(); await page.keyboard.down('Enter'); await expect.poll(() => at(page)).toBe('11:00'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(box(page)).toBeVisible(); await expect(input(page)).toHaveValue('11:10');
  await page.keyboard.press('Escape'); await input(page).focus(); await page.keyboard.down('Space'); await expect.poll(() => at(page)).toBe('11:00'); await page.keyboard.down('Space'); await page.keyboard.up('Space'); await expect(box(page)).toBeVisible(); expect(await heard(page)).toEqual([]);
  await page.keyboard.press('Space'); await expect(input(page)).toHaveValue('11:00');
});
test('Enter that is held after it took a time sends no form, and opens the box no second time', async ({ page }) => {
  await open(page, FORM(HTML), { css: CSS, app: HEARS });
  for (const way of ['input', 'button']) { if (way === 'input') { await input(page).focus(); await page.keyboard.press('F4'); await expect.poll(() => at(page)).not.toBe(''); } else await begin(page, '11:30'); await page.keyboard.press('ArrowDown'); await page.keyboard.down('Enter'); await expect(box(page)).toBeHidden(); await expect(way === 'input' ? input(page) : opener(page)).toBeFocused(); for (let i = 0; i < 3; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(box(page), way).toBeHidden(); expect(await sent(page), way).toEqual([]); }
  await input(page).focus(); await page.keyboard.press('Enter'); expect((await sent(page)).length, 'a new press does').toBe(1);
});
test('taken, and opened again at once: it comes in at the time just taken', async ({ page }) => {
  await open(page, HTML, { css: CSS });
  expect(await early(page, 'pick-up', `press.focus(); press.click(); one('[value="11:30"]').click(); press.click();`)).toEqual(['11:30', '11:30']); await expect(box(page)).toBeVisible();
});
for (const shadow of [false, true]) test(`the way back is that of now, when it goes fast: by key from the input, then by the button${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS });
  expect(await early(page, 'pick-up', "field.focus(); key(field, 'F4'); key(document, 'Escape'); press.focus(); press.click(); key(document, 'Escape');"), 'the button opened it last').toEqual(['opener', 'opener']);
});
test('closed, and a person goes to the button at once: the focus stays there (F4 in the input)', async ({ page }) => {
  await open(page, HTML, { css: CSS });
  expect(await early(page, 'pick-up', "field.focus(); key(field, 'F4'); key(document, 'Escape'); press.focus();")).toEqual(['opener', 'opener']);
});
test('in a night one comes in at the last time before it', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const night = (value: string, ...times: string[]) => part(page, `list.innerHTML = ${JSON.stringify(times)}.map(v => '<button type="button" data-el="option" value="' + v + '"></button>').join(''); input.min = '22:00'; input.max = '06:00'; input.value = '${value}'; sync(el)`), all = ['22:00', '23:00', '00:00', '01:00', '06:00'];
  await night('23:30', ...all); await begin(page, '23:00'); await page.keyboard.press('Escape'); await night('00:30', ...all); await begin(page, '00:00'); await page.keyboard.press('Escape'); await night('00:30', '22:00', '23:00', '06:00'); await begin(page, '23:00');
});
test('drawn again or moved while it is open: the button says that it is closed, and opens it', async ({ page }) => {
  await open(page, `${HTML}<div id="other"></div>`, { css: CSS }); await begin(page); await page.evaluate("one('#other').append(one('[data-part=\"field\"]'))"); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await page.evaluate("sync(one('[data-part=\"time-field\"]'))"); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await begin(page);
  await page.keyboard.press('Escape'); await input(page).focus(); await page.keyboard.press('F4'); await expect(option(page, '09:30')).toBeFocused(); await page.evaluate("host.append(one('[data-part=\"field\"]'))"); await begin(page); await page.keyboard.press('Escape'); await expect(opener(page), 'the way back is that of now').toBeFocused(); await begin(page);
  await part(page, "const old = one('[data-el=\"box\"]'), now = old.cloneNode(true); now.removeAttribute('id'); old.replaceWith(now);"); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await begin(page);
});
test('a fieldset that goes off closes it', async ({ page }) => {
  await open(page, `<fieldset id="set">${HTML}</fieldset>`, { css: CSS }); await begin(page); await page.evaluate("one('#set').disabled = true"); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
});
test('from right to left the two side arrows change places', async ({ page }) => {
  await open(page, HTML, { css: CSS, dir: 'rtl' }); await begin(page); await keys(page, ['ArrowLeft', '10:00'], ['ArrowRight', '09:30'], ['ArrowDown', '11:30']); const a = (await option(page, '08:00').boundingBox())!, b = (await option(page, '08:30').boundingBox())!; expect(b.x).toBeLessThan(a.x);
});
test('lines of four, or as many as --times says; in a low window the box scrolls to the time', async ({ page }) => {
  const row = () => page.locator('[data-el="option"]').evaluateAll(all => all.filter(e => (e as HTMLElement).offsetTop === (all[0] as HTMLElement).offsetTop).length); await open(page, HTML, { css: CSS }); await begin(page); expect(await row()).toBe(4);
  await page.setViewportSize({ width: 400, height: 200 }); await open(page, HTML.replace('value="09:30" required', 'value="16:30" required'), { css: `${CSS} [data-el="list"] { --times: 2 }` }); await begin(page, '16:30'); expect(await row()).toBe(2);
  // the box gets its place and its height with the first picture after it opens; before that it is as high as the window, and nobody sees it
  await expect.poll(async () => (await box(page).boundingBox())!.height).toBeLessThan(200); await expect.poll(async () => { const [o, b] = [await option(page, '16:30').boundingBox(), await box(page).boundingBox()]; return o!.y >= b!.y && o!.y + o!.height <= b!.y + b!.height + 1; }).toBe(true);
});
test('an input outside its form follows a reset, and data-controlled leaves the drawing to the app', async ({ page }) => {
  await open(page, `<form id="far"><button type="reset" id="reset">Reset</button></form>${HTML.replace('id="pick-up"', 'id="pick-up" form="far"')}`, { css: CSS }); await input(page).fill('12:00'); await page.locator('#reset').click(); await expect.poll(() => chosen(page)).toBe('09:30');
  await open(page, HTML.replace('data-el="time-field"', 'data-el="time-field" data-controlled').replace('data-el="opener"', 'data-el="opener" popovertarget="b"').replace('data-el="box"', 'data-el="box" id="b"'), { css: CSS }); await opener(page).click(); await expect.poll(() => at(page)).toBe('09:30'); await told(page); await option(page, '12:00').click(); expect((await told(page)).filter(e => 'value' in e)).toEqual([{ of: 'time-field', value: '12:00' }]); await expect(input(page)).toHaveValue('09:30'); expect(await chosen(page)).toBe('');
});
test('axe finds nothing: closed, open, wrong and off', async ({ page }) => {
  const look = async (is: string) => expect((await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]);
  await open(page, `<main><h1>Order</h1>${HTML}</main>`, { css: CSS }); await look('closed'); await begin(page); await expect(page.getByRole('listbox', { name: 'Pick-up' })).toBeVisible(); await look('open'); await page.keyboard.press('Escape'); await input(page).fill('19:00'); await input(page).blur(); await look('wrong'); await part(page, 'input.disabled = true'); await look('off');
});
