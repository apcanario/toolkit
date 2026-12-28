// What a choice sends with a form, on the bare markup, beside native radios and checkboxes that say the same.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { open, press, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const TIMES = ['morning', 'noon', 'evening'], EXTRAS = ['card', 'ribbon', 'box'];
const one = (on = 'noon', value = on, more = '') => `<div data-part="choice" data-el="choice" id="time" aria-label="Time">${TIMES.map(v => `<button type="button" data-el="item" value="${v}"${v === on ? ' aria-checked="true"' : ''}>${v}</button>`).join('')}<textarea data-el="value" name="time"${more} hidden>${value}</textarea></div>`;
const many = (on = ['card', 'box'], value = on.join('\n')) => `<div data-part="choice" data-el="choice" id="extra" data-many aria-label="Extras">${EXTRAS.map(v => `<button type="button" data-el="item" value="${v}"${on.includes(v) ? ' aria-pressed="true"' : ''}>${v}</button>`).join('')}<textarea data-el="value" name="extra" hidden>${value}</textarea></div>`;
const TWINS = `<div>${TIMES.map(v => `<label>n ${v}<input type="radio" name="time2" value="${v}"${v === 'noon' ? ' checked' : ''}></label>`).join('')}${EXTRAS.map(v => `<label>n ${v}<input type="checkbox" name="extra2" value="${v}"${v !== 'ribbon' ? ' checked' : ''}></label>`).join('')}</div>`;
const form = (inside: string) => `<form id="f" aria-label="Parcel"><fieldset id="set"><legend>Parcel</legend>${inside}</fieldset><button>Send</button><button type="reset">Reset</button></form>`;
const HEARS = 'window.heard = []; window.sent = []; root.addEventListener("change", e => heard.push(e.target.name + "=" + e.target.value)); root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].map(x => x.join("="))); });';
const sends = (page: Page) => page.evaluate(() => [...new FormData((window as any).one('#f'))].map(x => x.join('=')));
const item = (page: Page, name: string) => page.locator(`button[data-el="item"][value="${name}"]`);
const pair = async (page: Page, want: string[]) => { const all = await sends(page), of = (twin: boolean) => all.filter(x => /^\w+2=/.test(x) === twin).map(x => x.replace('2=', '=')); expect(of(false)).toEqual(want); expect(of(true), 'the native ones').toEqual(want); };

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('it sends what radios and checkboxes send: at the start, after a tap, with none, off by a fieldset, and after a reset', async ({ page }) => {
    await open(page, form(one() + many() + TWINS), { shadow, app: HEARS }); await pair(page, ['time=noon', 'extra=card', 'extra=box']);
    await item(page, 'evening').click(); await page.getByLabel('n evening').check(); await item(page, 'ribbon').click(); await page.getByLabel('n ribbon').check(); await pair(page, ['time=evening', 'extra=card', 'extra=ribbon', 'extra=box']);
    for (const name of EXTRAS) { await item(page, name).click(); await page.getByLabel(`n ${name}`).uncheck(); } await pair(page, ['time=evening']);
    const turn = (off: boolean) => page.evaluate(off => { (window as any).one('#set').disabled = off; }, off); await turn(true); await pair(page, []); await turn(false); await pair(page, ['time=evening']);
    await page.getByRole('button', { name: 'Reset' }).click(); await pair(page, ['time=noon', 'extra=card', 'extra=box']);
    await expect(item(page, 'noon')).toHaveAttribute('aria-checked', 'true'); await expect(item(page, 'evening')).toHaveAttribute('aria-checked', 'false'); await expect(item(page, 'noon')).toHaveAttribute('tabindex', '0'); await expect(item(page, 'ribbon')).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('button', { name: 'Send' }).click(); expect((await page.evaluate(() => (window as any).sent))[0].filter((x: string) => !/2=/.test(x))).toEqual(['time=noon', 'extra=card', 'extra=box']);
  });
  test('by key: an arrow chooses and the form has the value; the form hears one change for each, when the value is there', async ({ page }) => {
    await open(page, form(one() + many()), { shadow, app: HEARS }); await page.keyboard.press('Tab'); await press(page, 'ArrowRight', 'evening'); await press(page, 'ArrowRight', 'morning'); expect(await sends(page)).toEqual(['time=morning', 'extra=card', 'extra=box']);
    await press(page, 'Tab', 'card'); await press(page, 'ArrowRight', 'ribbon'); await page.keyboard.press('Space'); expect(await sends(page)).toEqual(['time=morning', 'extra=card', 'extra=ribbon', 'extra=box']);
    expect(await page.evaluate(() => (window as any).heard)).toEqual(['time=evening', 'time=morning', 'extra=card\nribbon\nbox']);
    await item(page, 'morning').click(); expect(await page.evaluate(() => (window as any).heard.length), 'the one that is on already').toBe(3);
  });
});
test('the app says no: neither the state nor the value changes, and no change is heard', async ({ page }) => {
  await open(page, form(one()), { app: `${HEARS} window.no = d => d.value === 'evening';` }); await item(page, 'evening').click(); expect(await sends(page)).toEqual(['time=noon']); expect(await page.evaluate(() => (window as any).heard)).toEqual([]); expect((await told(page)).map(t => t.value)).toEqual(['evening']);
});
test('the app writes: the state brings the value along, and the value the state; a value of no item is not sent', async ({ page }) => {
  await open(page, form(one() + many()));
  await page.evaluate(() => { const w = window as any; w.one('[value="noon"]').setAttribute('aria-checked', 'false'); w.one('[value="morning"]').setAttribute('aria-checked', 'true'); }); await expect.poll(() => sends(page)).toEqual(['time=morning', 'extra=card', 'extra=box']);
  const write = (name: string, value: string) => page.evaluate(([name, value]) => { const w = window as any, at = w.one(`[name="${name}"]`); at.value = value; w.sync(at.parentElement); }, [name, value]);
  await write('extra', 'ribbon\nzebra'); expect(await sends(page)).toEqual(['time=morning', 'extra=ribbon']); await expect(item(page, 'ribbon')).toHaveAttribute('aria-pressed', 'true'); await expect(item(page, 'card')).toHaveAttribute('aria-pressed', 'false');
  await write('time', 'evening'); expect(await sends(page)).toEqual(['time=evening', 'extra=ribbon']); await expect(item(page, 'evening')).toHaveAttribute('tabindex', '0'); await write('time', 'evening\nnoon'); expect(await sends(page), 'one of many is one').toHaveLength(2); await write('time', ''); expect(await sends(page)).toEqual(['extra=ribbon']);
});
test('the state at the start with no value written: it is sent, and a reset brings it back', async ({ page }) => {
  await open(page, form(one('noon', '') + many(['card'], ''))); expect(await sends(page)).toEqual(['time=noon', 'extra=card']); await item(page, 'evening').click(); await item(page, 'card').click(); expect(await sends(page)).toEqual(['time=evening']);
  await page.getByRole('button', { name: 'Reset' }).click(); await expect.poll(() => sends(page)).toEqual(['time=noon', 'extra=card']); await expect(item(page, 'noon')).toHaveAttribute('aria-checked', 'true');
});
test('a tap wins over a value that the app wrote and did not say; items that come later find their value', async ({ page }) => {
  await open(page, form(one() + many())); await page.evaluate(() => { (window as any).one('[name="time"]').value = 'morning'; }); await item(page, 'evening').click(); expect(await sends(page)).toContain('time=evening'); await expect(item(page, 'evening')).toHaveAttribute('aria-checked', 'true');
  await page.evaluate(() => { (window as any).one('[name="extra"]').value = 'ribbon'; }); await item(page, 'box').click(); expect(await sends(page)).toEqual(['time=evening', 'extra=ribbon', 'extra=box']);
  await open(page, form('<div data-part="choice" data-el="choice" id="time" aria-label="Time"><textarea data-el="value" name="time" hidden>noon</textarea></div>')); await page.evaluate(() => { const b = document.createElement('button'); b.type = 'button'; b.dataset.el = 'item'; b.value = 'noon'; b.textContent = 'noon'; (window as any).one('#time').append(b); });
  await expect(item(page, 'noon')).toHaveAttribute('aria-checked', 'true'); expect(await sends(page)).toEqual(['time=noon']);
});
test('a choice outside its form is sent and reset with it', async ({ page }) => {
  await open(page, `${form('')}${one('noon', 'noon', ' form="f"')}`); await item(page, 'evening').click(); expect(await sends(page)).toEqual(['time=evening']); await page.getByRole('button', { name: 'Reset' }).click(); await expect(item(page, 'noon')).toHaveAttribute('aria-checked', 'true'); expect(await sends(page)).toEqual(['time=noon']);
});
test('two parts with one name, and a field between them: each value is there one time, in its place', async ({ page }) => {
  await open(page, form(`${many()}<input name="extra" value="mine">${many(['ribbon', 'box']).replace('id="extra"', 'id="again"')}`)); expect(await sends(page)).toEqual(['extra=card', 'extra=box', 'extra=mine', 'extra=ribbon', 'extra=box']);
});
test('with no textarea it sends nothing, as before; with data-controlled the app writes the value and the form still gets one entry for each', async ({ page }) => {
  await open(page, form(one().replace(/<textarea.*<\/textarea>/, '') + many().replace('data-many', 'data-many data-controlled'))); await item(page, 'evening').click(); await expect(item(page, 'evening')).toHaveAttribute('aria-checked', 'true'); await item(page, 'ribbon').click(); expect(await sends(page)).toEqual(['extra=card', 'extra=box']);
});
test('the app draws the part again while it hears of the tap: the new one is sent', async ({ page }) => {
  await open(page, form(`<div id="place">${one()}</div>`), { app: `const html = ${JSON.stringify(one('evening'))}; root.addEventListener('partchange', () => { one('#place').innerHTML = html; });` }); await item(page, 'evening').focus(); await page.keyboard.press('Space'); await expect(item(page, 'evening')).toHaveAttribute('aria-checked', 'true'); expect(await sends(page)).toEqual(['time=evening']);
});
test('axe finds nothing: a choice with a value in a form', async ({ page }) => {
  await open(page, `<main><h1>A parcel</h1>${form(one() + many())}</main>`); expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
});
