// Pick in levels on the bare markup: a street in a town in a country, by key, by mouse, on a phone, and with levels that come later.
// Read: www.w3.org/WAI/ARIA/apg/patterns/treeview/ and combobox/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, early, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const CSS = '[data-el="option"] { min-height: 30px }', HTML = bare('pick-in-levels');
const input = (page: Page) => page.locator('#street'), box = (page: Page) => page.locator('[data-el="box"]'), opener = (page: Page) => page.locator('[data-el="opener"]'), option = (page: Page, value: string) => page.locator(`[data-el="option"][value="${value}"]`);
/** The option with the focus, or the name of what else has it. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.value || e?.dataset?.el || ''; });
const is = (page: Page, want: string) => expect.poll(() => at(page)).toBe(want);
const keys = async (page: Page, ...all: [string, string][]) => { for (const [key, want] of all) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); } };
const begin = async (page: Page, want = 'flores') => { await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await is(page, want); };
const FORM = (inside: string) => `<form id="f">${inside}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const HEARS = 'window.heard = []; for (const t of ["input", "change"]) root.addEventListener(t, e => heard.push(`${t} ${e.target.value}`)); window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].join(" ")); });';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0)), sent = (page: Page) => page.evaluate(() => (window as any).sent.splice(0));
const part = (page: Page, f: string) => page.evaluate(`(() => { const el = one('[data-part="pick-in-levels"]'), input = one('[data-el="input"]'), list = one('[data-el="list"]'); ${f} })()`);
/** The levels that one sees, each by its branch. */
const levels = (page: Page) => page.locator('[data-el="level"]').evaluateAll(all => all.filter(e => (e as HTMLElement).checkVisibility()).map(e => (e as HTMLElement).dataset.of ?? '-').join(' '));
const words = async (page: Page) => (await opener(page).innerText()).replace(/\s+/g, ' ').trim();
const EMPTY = HTML.replace(' value="flores"', '').replace('Portugal, Porto,', '').replace('last">Rua das Flores<', 'last"><');
/** The levels under Lisbon, Porto and Spain come from the app. */
const LATE = EMPTY.replace(/(<div data-el="level" data-of="(?:lis|opo|es)"[^>]*><p data-el="head">\w+<\/p>).*(<\/div>)/g, '$1$2');
const GIVE = (of: string, ...values: string[]) => `one('[data-of="${of}"]').insertAdjacentHTML('beforeend', ${JSON.stringify(values)}.map(v => '<button type="button" data-el="option" value="' + v + '">' + v + '</button>').join(''))`;

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: open, back, into another branch, take an end; the box closes, the focus is back and the form has it', async ({ page }) => {
    await open(page, FORM(HTML), { shadow, css: CSS, app: HEARS }); expect(await words(page)).toBe('Portugal, Porto, Rua das Flores'); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
    await begin(page); await expect(opener(page)).toHaveAttribute('aria-expanded', 'true'); expect(await levels(page)).toBe('- pt opo');
    await keys(page, ['ArrowLeft', 'opo']); expect(await levels(page), 'the level that one left is closed').toBe('- pt'); await keys(page, ['ArrowUp', 'lis'], ['ArrowRight', 'augusta'], ['ArrowDown', 'prata']); expect(await levels(page)).toBe('- pt lis'); expect(await heard(page), 'on the way nothing is taken').toEqual([]); await told(page);
    await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); await expect(opener(page)).toBeFocused(); await expect(input(page)).toHaveValue('prata'); expect(await words(page)).toBe('Portugal, Lisbon, Rua da Prata');
    expect((await told(page)).filter(e => 'value' in e)).toEqual([{ of: 'pick-in-levels', value: 'prata', way: ['pt', 'lis'] }]); expect(await heard(page)).toEqual(['input prata', 'change prata']);
    await page.locator('#send').click(); expect(await sent(page)).toEqual(['street,prata']); await page.locator('#reset').click(); await expect(input(page)).toHaveValue('flores'); await expect.poll(() => words(page)).toBe('Portugal, Porto, Rua das Flores'); await begin(page);
  });
  test('Escape from any level: the box closes, the value stays, and the focus is on the button', async ({ page }) => {
    await open(page, HTML, { shadow, css: CSS, app: HEARS }); await begin(page); await keys(page, ['ArrowLeft', 'opo'], ['ArrowLeft', 'pt'], ['ArrowDown', 'es'], ['Enter', 'mad']); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect(opener(page)).toBeFocused(); await expect(input(page)).toHaveValue('flores'); expect(await heard(page)).toEqual([]); await begin(page); expect(await levels(page), 'and it opens at the value again').toBe('- pt opo');
  });
  test('one stop: Tab goes out of the box, which closes', async ({ page }) => {
    await open(page, `<button id="first">First</button>${HTML}<button id="next">Next</button>`, { shadow, css: CSS }); await opener(page).focus(); await page.keyboard.press('Tab'); await expect(page.locator('#next'), 'closed there is one stop').toBeFocused(); await page.keyboard.press('Shift+Tab'); await expect(opener(page), 'and not the input that nobody sees').toBeFocused(); await page.keyboard.press('Shift+Tab'); await expect(page.locator('#first'), 'and one goes on past it').toBeFocused(); await begin(page); await page.keyboard.press('Tab'); await expect(page.locator('#next')).toBeFocused(); await expect(box(page)).toBeHidden();
  });
  test('the name of the field, and a form that is wrong, bring the focus to the button', async ({ page }) => {
    await open(page, FORM(EMPTY), { shadow, css: CSS, app: HEARS }); expect(await words(page)).toBe('Choose a street'); await page.getByText('Street', { exact: true }).first().click(); await expect(opener(page)).toBeFocused();
    await page.locator('#send').click(); expect(await sent(page)).toEqual([]); await expect(opener(page)).toBeFocused(); await expect(page.locator('[data-el="error"]')).toBeVisible(); await expect(opener(page)).toHaveAttribute('aria-invalid', 'true'); await expect(opener(page)).toHaveAttribute('aria-describedby', new RegExp(` ${await page.locator('[data-el="error"]').getAttribute('id')}$`)); await expect(opener(page)).toHaveAttribute('aria-required', 'true');
    await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['Enter', 'augusta']); await page.keyboard.press('Enter'); await expect(page.locator('[data-el="error"]')).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-invalid', 'false'); await page.locator('#send').click(); expect(await sent(page)).toEqual(['street,augusta']);
  });
});
test('the arrows open it, go in a level and stop at its ends; an end has nowhere to go in', async ({ page }) => {
  await open(page, HTML, { css: CSS }); for (const key of ['ArrowDown', 'ArrowUp']) { await opener(page).focus(); await page.keyboard.press(key); await expect(box(page), key).toBeVisible(); await is(page, 'flores'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); }
  await begin(page); await keys(page, ['Home', 'almada'], ['ArrowUp', 'almada'], ['End', 'santa-catarina'], ['ArrowDown', 'santa-catarina'], ['ArrowRight', 'santa-catarina'], ['ArrowUp', 'miragaia'], ['ArrowLeft', 'opo'], ['ArrowLeft', 'pt'], ['ArrowLeft', 'pt']); await expect(box(page)).toBeVisible();
});
test('taken, and opened again at once: it comes in at the one just taken, in its level', async ({ page }) => {
  await open(page, HTML, { css: CSS });
  expect(await early(page, 'street', `press.focus(); press.click(); one('[value="santa-catarina"]').click(); press.click();`)).toEqual(['santa-catarina', 'santa-catarina']);
  await open(page, EMPTY, { css: CSS });
  expect(await early(page, 'street', `press.focus(); press.click(); for (const v of ['pt', 'opo', 'almada']) one('[value="' + v + '"]').click(); press.click();`), 'the first time it came in at a country').toEqual(['almada', 'almada']);
});
test('one that is off is reached, heard as off, and not taken', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); await begin(page); await keys(page, ['ArrowDown', 'miragaia']); await page.keyboard.press('Enter'); await option(page, 'miragaia').click({ force: true }); await expect(box(page)).toBeVisible(); await expect(input(page)).toHaveValue('flores');
  await part(page, "one('[value=\"es\"]').setAttribute('aria-disabled', 'true')"); await option(page, 'es').click({ force: true }); expect(await levels(page), 'nor does a branch open').toBe('- pt opo'); expect(await heard(page)).toEqual([]);
});
test('letters find an option of the level, with no accent, and a word with a space', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); await begin(page); await page.keyboard.type('rua de s'); expect(await at(page)).toBe('santa-catarina'); await expect(box(page), 'the space took nothing').toBeVisible(); expect(await heard(page)).toEqual([]); await page.waitForTimeout(800); await keys(page, ['ArrowLeft', 'opo'], ['ArrowLeft', 'pt'], ['s', 'es'], ['Enter', 'mad']);
});
test('by mouse: a branch opens beside, another one takes its place, an end closes; a press beside the box closes it', async ({ page }) => {
  await open(page, `${HTML}<p id="beside" style="margin-top: 500px">Beside</p>`, { css: CSS, app: HEARS }); await opener(page).click(); await option(page, 'es').click(); expect(await levels(page)).toBe('- es'); await expect(option(page, 'es')).toHaveAttribute('aria-expanded', 'true'); await expect(option(page, 'pt')).toHaveAttribute('aria-expanded', 'false'); await expect(option(page, 'pt'), 'it holds what is chosen').toHaveAttribute('data-holds', '');
  const [a, b] = await page.evaluate(() => ['es', 'mad'].map(v => { const r = (window as any).one(`[value="${v}"]`).getBoundingClientRect(); return { x: r.x, width: r.width }; })); expect(b.x).toBeGreaterThanOrEqual(a.x + a.width); await option(page, 'sev').click(); await option(page, 'sierpes').click(); await expect(input(page)).toHaveValue('sierpes'); await expect(box(page)).toBeHidden(); expect(await heard(page)).toEqual(['input sierpes', 'change sierpes']); await expect(opener(page)).toBeFocused();
  await opener(page).click(); await option(page, 'sierpes').click(); expect(await heard(page), 'the same one is no change').toEqual([]); await opener(page).click(); await page.locator('#beside').click(); await expect(box(page)).toBeHidden();
});
test('on a phone one level stands alone, as wide as the field, and the button over it goes back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 }); await open(page, `<div style="padding: 16px">${HTML}</div>`, { css: CSS }); await begin(page); expect(await levels(page)).toBe('opo'); const back = page.locator('[data-el="back"]'); await expect(back).toHaveText('Back from Porto');
  const [field, hung] = [(await opener(page).boundingBox())!, (await box(page).boundingBox())!]; expect(Math.abs(field.width - hung.width)).toBeLessThan(1.5); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await back.click(); expect(await levels(page)).toBe('pt'); await is(page, 'opo'); await expect(back).toHaveText('Back from Portugal'); await keys(page, ['Shift+Tab', 'back'], ['Enter', 'pt']); await expect(back).toBeHidden(); await keys(page, ['ArrowDown', 'es'], ['ArrowRight', 'mad'], ['ArrowLeft', 'es'], ['ArrowRight', 'mad'], ['Shift+Tab', 'back'], ['ArrowLeft', 'es']);
  await page.keyboard.press('Escape'); await expect(opener(page)).toBeFocused();
});
test('the window gets another width while it is open: columns, one level, and columns again', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await begin(page); await page.setViewportSize({ width: 390, height: 700 }); await expect.poll(() => levels(page)).toBe('opo'); expect(await at(page)).toBe('flores'); await page.setViewportSize({ width: 1200, height: 700 }); await expect.poll(() => levels(page)).toBe('- pt opo');
  await page.setViewportSize({ width: 650, height: 700 }); await expect.poll(() => levels(page), 'two levels have room and three have not: one stands there from the first on').toBe('opo'); await keys(page, ['ArrowLeft', 'opo'], ['ArrowLeft', 'pt']); expect(await levels(page)).toBe('-');
});
test('a level that comes later: words at once, and the focus goes in when it is there', async ({ page }) => {
  await open(page, LATE, { css: CSS, app: 'root.addEventListener("partchange", e => { if (e.detail.into === "opo") e.detail.until = new Promise(done => { window.bring = done; }); });' }); await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['ArrowDown', 'opo'], ['Enter', 'opo']); await expect(page.getByText('One moment')).toBeVisible(); await expect(page.locator('[data-of="opo"]')).toHaveAttribute('aria-busy', 'true');
  await told(page); await page.keyboard.press('Enter'); expect(await told(page), 'nobody asks a second time').toEqual([]); await page.evaluate(`${GIVE('opo', 'x', 'y')}; bring()`); await is(page, 'x'); await expect(page.getByText('One moment')).toBeHidden(); await expect(page.locator('[data-of="opo"]')).not.toHaveAttribute('aria-busy'); await keys(page, ['ArrowDown', 'y']); await page.keyboard.press('Enter'); await expect(input(page)).toHaveValue('y'); expect(await words(page)).toBe('Portugal, Porto, y');
});
test('a level that comes later while a person is elsewhere takes no focus; one that does not come says so, and can be asked for again', async ({ page }) => {
  await open(page, LATE, { css: CSS, app: 'window.asked = []; root.addEventListener("partchange", e => { if (e.detail.into) { asked.push(e.detail.into); if (e.detail.into !== "es") e.detail.until = new Promise((done, bad) => { window.fail = bad; }); } });' });
  await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['ArrowDown', 'opo'], ['Enter', 'opo'], ['ArrowDown', 'bga']); await page.evaluate(GIVE('opo', 'x')); await expect(option(page, 'x')).toBeVisible(); expect(await at(page)).toBe('bga');
  await keys(page, ['Home', 'lis'], ['Enter', 'lis']); await page.evaluate('fail()'); await expect(page.getByText('They did not come')).toBeVisible(); await expect(page.getByText('One moment')).toBeHidden(); await page.keyboard.press('Enter'); await expect(page.getByText('One moment')).toBeVisible(); await expect(page.getByText('They did not come')).toBeHidden(); expect(await page.evaluate('asked')).toEqual(['pt', 'opo', 'lis', 'lis']);
  await keys(page, ['ArrowLeft', 'pt'], ['ArrowDown', 'es'], ['Enter', 'es']); await expect(page.getByText('One moment')).toBeVisible(); await page.keyboard.press('Enter'); expect(await page.evaluate('asked.filter(x => x === "es").length'), 'with no promise nobody asks a second time either').toBe(1); await page.evaluate(GIVE('es', 'z')); await is(page, 'z');
});
test('on a phone the focus waits on the way back while a level is on its way', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 }); await open(page, LATE, { css: CSS }); await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['Enter', 'back']); await expect(page.getByText('One moment')).toBeVisible(); await page.evaluate(GIVE('lis', 'x')); await is(page, 'x');
});
test('closed and opened again while a level is on its way: the app is asked one time, and the focus goes in when it is there', async ({ page }) => {
  await open(page, LATE, { css: CSS, app: 'window.asked = []; root.addEventListener("partchange", e => { if (e.detail.into === "lis") { asked.push("lis"); e.detail.until = new Promise(done => { window.bring = done; }); } });' }); for (let i = 0; i < 2; i++) { await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['Enter', 'lis']); await expect(page.getByText('One moment')).toBeVisible(); if (!i) { await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); } }
  expect(await page.evaluate('asked')).toEqual(['lis']); await page.evaluate(`${GIVE('lis', 'x')}; bring()`); await is(page, 'x');
});
test('the window gets narrow while a level is on its way, or did not come: the focus is on the way back', async ({ page }) => {
  for (const bad of [false, true]) { await page.setViewportSize({ width: 1024, height: 700 }); await open(page, LATE, { css: CSS, app: 'root.addEventListener("partchange", e => { if (e.detail.into === "lis") e.detail.until = new Promise((done, no) => { window.fail = no; }); });' }); await begin(page, 'pt'); await keys(page, ['Enter', 'lis'], ['Enter', 'lis']); if (bad) { await page.evaluate('fail()'); await expect(page.getByText('They did not come')).toBeVisible(); } await page.setViewportSize({ width: 390, height: 700 }); await is(page, 'back'); await keys(page, ['ArrowLeft', 'lis']); }
});
test('on a phone a small field has a box in which one can read', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 }); await open(page, `<div style="width: 120px">${HTML}</div>`, { css: CSS }); await begin(page); expect((await box(page).boundingBox())!.width).toBeGreaterThanOrEqual(220);
});
test('a value whose level is not there yet keeps the words of the app, also after another one and a reset', async ({ page }) => {
  await open(page, FORM(LATE.replace('name="street"', 'name="street" value="far"').replace('last"><', 'last">Far Street<').replace('way"><', 'way">Spain, Madrid,<')), { css: CSS }); expect(await words(page)).toBe('Spain, Madrid, Far Street'); await begin(page, 'pt'); await keys(page, ['ArrowDown', 'es'], ['ArrowDown', 'fr'], ['Enter', 'par'], ['Enter', 'rivoli']); await page.keyboard.press('Enter'); expect(await words(page)).toBe('France, Paris, Rue de Rivoli'); await page.locator('#reset').click(); await expect.poll(() => words(page)).toBe('Spain, Madrid, Far Street');
});
test('off, read only or in a fieldset that goes off: nothing opens it, and an open one closes', async ({ page }) => {
  await open(page, `<fieldset id="set">${HTML}</fieldset>`, { css: CSS }); for (const name of ['disabled', 'readOnly']) { await part(page, `input.${name} = true`); await expect(opener(page), name).toHaveAttribute('aria-disabled', 'true'); await opener(page).click({ force: true }); await expect(box(page)).toBeHidden(); await opener(page).focus(); await page.keyboard.press('ArrowDown'); await expect(box(page)).toBeHidden(); await part(page, `input.${name} = false`); await expect(opener(page)).toHaveAttribute('aria-disabled', 'false'); }
  await begin(page); await page.evaluate("one('#set').disabled = true"); await expect(box(page)).toBeHidden(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
});
test('the app says no: the box stays closed, the level away, the value as it was', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: HEARS }); await page.evaluate('window.no = d => d.open'); await opener(page).click(); await expect(box(page)).toBeHidden(); await page.evaluate('window.no = d => d.into === "es" || "value" in d'); await begin(page); await option(page, 'es').click(); expect(await levels(page)).toBe('- pt opo'); await option(page, 'almada').click(); await expect(input(page)).toHaveValue('flores'); expect(await heard(page)).toEqual([]); await expect(opener(page)).toBeFocused();
});
test('a key that is held presses one time: it opens, goes in one level, takes, and sends no form', async ({ page }) => {
  const hold = async (key: string) => { for (let i = 0; i < 4; i++) await page.keyboard.down(key); await page.keyboard.up(key); };
  await open(page, FORM(EMPTY), { css: CSS, app: HEARS }); await opener(page).focus(); await page.keyboard.down('Enter'); await is(page, 'pt'); await hold('Enter'); expect(await at(page)).toBe('pt'); await hold('Enter'); expect(await at(page), 'one level and no more').toBe('lis'); await hold('Space'); expect(await at(page)).toBe('augusta'); await hold('Enter'); await expect(box(page), 'and it does not open again').toBeHidden(); await expect(input(page)).toHaveValue('augusta'); expect(await sent(page)).toEqual([]);
});
test('the app draws the levels again while it is open: the focus stays on the same one, or goes where one comes in', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await begin(page); await keys(page, ['End', 'santa-catarina']); await part(page, 'list.innerHTML = list.innerHTML'); await is(page, 'santa-catarina'); expect(await levels(page)).toBe('- pt opo'); await part(page, "one('[value=\"santa-catarina\"]').remove()"); await is(page, 'flores'); await part(page, "one('[data-of=\"opo\"]').remove()"); await is(page, 'lis'); expect(await levels(page)).toBe('- pt');
  await page.setViewportSize({ width: 390, height: 700 }); await expect(page.locator('[data-el="back"]'), 'the way back knows it too').toHaveText('Back from Portugal');
  await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden();
});
test('a focus that went away while the box is open stays away when the app calls sync', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await begin(page); await page.evaluate('root.activeElement.blur()'); await part(page, 'sync(el)'); expect(await at(page)).toBe(''); await expect(box(page)).toBeVisible();
});
test('an app that draws the part again when it hears the value gets the change too, and the focus is on the new button', async ({ page }) => {
  await open(page, `<div id="place">${HTML}</div>`, { css: CSS, app: `${HEARS} root.addEventListener("input", e => { const v = e.target.value; one("#place").innerHTML = one("#place").innerHTML; one("#street").value = v; });` }); await opener(page).click(); await option(page, 'almada').click(); expect(await heard(page)).toEqual(['input almada', 'change almada']); await expect(input(page)).toHaveValue('almada'); await expect(opener(page)).toBeFocused();
});
test('drawn again or moved while it is open: the button says that it is closed, and opens it', async ({ page }) => {
  await open(page, `${HTML}<div id="other"></div>`, { css: CSS }); await begin(page); await page.evaluate("one('#other').append(one('[data-part=\"field\"]'))"); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await begin(page); await page.keyboard.press('Escape'); await expect(opener(page)).toBeFocused();
});
test('from right to left the two side arrows change places, and the levels go to the left', async ({ page }) => {
  await open(page, HTML, { css: CSS, dir: 'rtl' }); await begin(page); await keys(page, ['ArrowRight', 'opo'], ['ArrowUp', 'lis'], ['ArrowLeft', 'augusta']); const [end, branch] = await page.evaluate(() => ['augusta', 'lis'].map(v => (window as any).one(`[value="${v}"]`).getBoundingClientRect().x)); expect(end, 'both read in one moment: the box moves as it gets wider').toBeLessThan(branch);
});
test('many options: each level scrolls by itself, and the open one is in view in each', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await part(page, `for (const [of, value] of [['pt', 'opo'], ['opo', 'flores']]) { const level = one('[data-of="' + of + '"]'); one('[value="' + value + '"]').insertAdjacentHTML('beforebegin', Array.from({ length: 60 }, (_, i) => '<button type="button" data-el="option" value="' + of + i + '">More ' + i + '</button>').join('')); }`); await begin(page);
  for (const value of ['opo', 'flores']) await expect.poll(() => option(page, value).evaluate(e => { const a = e.getBoundingClientRect(), b = e.parentElement!.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; }), value).toBe(true); expect(await box(page).evaluate(e => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
});
test('an input outside its form follows a reset; code that writes the value calls sync', async ({ page }) => {
  await open(page, `<form id="far"><button type="reset" id="reset">Reset</button></form>${HTML.replace('id="street"', 'id="street" form="far"')}`, { css: CSS }); await part(page, "input.value = 'mayor'; sync(el)"); expect(await words(page)).toBe('Spain, Madrid, Calle Mayor'); await page.locator('#reset').click(); await expect.poll(() => words(page)).toBe('Portugal, Porto, Rua das Flores');
});
test('data-controlled: the app draws the levels and the value, and the focus goes along', async ({ page }) => {
  await open(page, HTML.replace('data-el="pick-in-levels"', 'data-el="pick-in-levels" data-controlled').replace('data-el="opener"', 'data-el="opener" popovertarget="b"').replace('data-el="box"', 'data-el="box" id="b"').replace('value="pt"', 'value="pt" aria-expanded="true"').replace('value="opo"', 'value="opo" aria-expanded="true"'), { css: CSS, app: "root.addEventListener('partchange', e => { const { into, way } = e.detail; if (into === undefined) return; for (const o of root.querySelectorAll('[data-el=\"option\"]')) o.setAttribute('aria-expanded', way.includes(o.value)); for (const l of root.querySelectorAll('[data-el=\"level\"]')) l.hidden = !['', ...way].includes(l.dataset.of ?? ''); });" });
  await begin(page); await page.keyboard.press('ArrowLeft'); await is(page, 'opo'); expect(await levels(page)).toBe('- pt'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await is(page, 'augusta'); await told(page); await page.keyboard.press('Enter'); expect((await told(page)).filter(e => 'value' in e)).toEqual([{ of: 'pick-in-levels', value: 'augusta', way: ['pt', 'lis'] }]); await expect(input(page)).toHaveValue('flores'); expect(await words(page)).toBe('Portugal, Porto, Rua das Flores');
});
test('axe finds nothing, and a screen reader gets the levels: closed, open, on a phone, on its way, wrong and off', async ({ page }) => {
  const look = async (is: string) => expect((await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]);
  await open(page, `<main><h1>Customer</h1>${LATE}</main>`, { css: CSS }); await look('closed'); await expect(page.getByRole('combobox', { name: 'Street' })).toBeVisible(); await begin(page, 'pt'); await expect(page.getByRole('tree', { name: 'Street' })).toBeVisible(); await expect(option(page, 'pt')).toHaveAttribute('aria-level', '1'); await keys(page, ['Enter', 'lis']); await expect(option(page, 'lis')).toHaveAttribute('aria-level', '2'); await expect(page.getByRole('group', { name: 'Town' })).toBeVisible(); await look('open');
  await keys(page, ['Enter', 'lis']); await look('on its way'); await page.setViewportSize({ width: 390, height: 700 }); await expect(page.locator('[data-el="back"]')).toBeVisible(); await look('on a phone'); await page.keyboard.press('Escape'); await part(page, 'input.checkValidity()'); await look('wrong'); await part(page, 'input.disabled = true'); await look('off');
});
