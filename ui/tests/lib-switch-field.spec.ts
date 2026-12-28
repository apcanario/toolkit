// The switch in a form on the bare markup: a native checkbox that is heard as a switch, and what the form sends.
// Read: www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const one = (page: Page, name: string) => page.getByRole('switch', { name, exact: true }), HOME = 'Someone is at home', MESSAGE = 'Send me a message on the way', ERROR = 'Someone must be there to sign';
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.name || e.id : ''; });
const sent = (page: Page) => page.evaluate(() => [...new FormData((window as any).root.getElementById('f'))].map(([k, v]) => `${k}=${v}`));
const FORM = (inside: string, more = '') => `<form id="f"${more}>${inside}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const HEARS = 'window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].join(" ")); });';

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('it is heard as a switch, on or off, with a name that stays; a press on its words turns it', async ({ page }) => {
    await open(page, bare('switch-field').replaceAll(' role="switch"', ''), { shadow }); await expect(one(page, HOME)).toBeChecked(); await expect(one(page, MESSAGE)).not.toBeChecked(); await expect(one(page, HOME)).toHaveAccessibleDescription('The driver rings one time');
    await page.getByText(MESSAGE).click(); await expect(one(page, MESSAGE)).toBeChecked(); await one(page, MESSAGE).click(); await expect(one(page, MESSAGE)).not.toBeChecked();
    await page.getByText('Insure it').click({ force: true }); await expect(one(page, 'Insure it')).toBeChecked();
  });
  test('by key: Tab goes to each, Space turns it, Enter sends the form and turns nothing', async ({ page }) => {
    await open(page, FORM(bare('switch-field')), { shadow, app: HEARS }); await page.keyboard.press('Tab'); expect(await at(page)).toBe('home'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('message');
    await page.keyboard.press('Space'); await expect(one(page, MESSAGE)).toBeChecked(); await page.keyboard.press('Enter'); await expect(one(page, MESSAGE)).toBeChecked(); expect(await page.evaluate(() => (window as any).sent)).toEqual(['home,on message,on']);
  });
});
test('it goes with the form as the browser\'s own checkbox does: on, off, with a value, off by a fieldset, and after a reset', async ({ page }) => {
  await open(page, FORM(`<fieldset id="set">${bare('switch-field').replace('name="message"', 'name="message" value="yes"')}<label>Twin<input id="twin" name="twin" type="checkbox" value="yes"></label></fieldset>`));
  const pair = async (want: string[]) => { const all = await sent(page), of = (name: string) => all.filter(e => e.startsWith(`${name}=`)).map(e => e.split('=')[1]); expect(of('message')).toEqual(want); expect(of('twin')).toEqual(want); expect(of('insure'), 'one that is off by disabled is not sent').toEqual([]); };
  await pair([]); await page.getByText(MESSAGE).click(); await page.locator('#twin').check(); await pair(['yes']); await page.locator('#set').evaluate((e: HTMLFieldSetElement) => { e.disabled = true; }); await pair([]); await page.locator('#set').evaluate((e: HTMLFieldSetElement) => { e.disabled = false; }); await pair(['yes']);
  await page.locator('#reset').click(); await pair([]); await expect(one(page, HOME)).toBeChecked();
});
test('one that must be on: its error shows when it is turned off, is heard with it, and goes; a reset takes it away', async ({ page }) => {
  await open(page, FORM(bare('switch-field'))); const home = one(page, HOME), error = page.getByText(ERROR);
  await home.click(); await expect(error).toBeVisible(); await expect(home).toHaveAttribute('aria-invalid', 'true'); await expect(home).toHaveAccessibleDescription(`The driver rings one time ${ERROR}`); expect((await told(page)).filter(e => 'valid' in e)).toEqual([{ of: 'switch-field', valid: false }]);
  await home.click(); await expect(error).toBeHidden(); await expect(home).toHaveAttribute('aria-invalid', 'false'); await home.click(); await page.locator('#reset').click(); await expect(error).toBeHidden(); await expect(home).toBeChecked();
});
test('outside its form it is reset with it, and its error goes', async ({ page }) => {
  await open(page, `<form id="f"><button type="reset" id="reset">Reset</button></form>${bare('switch-field').replace('name="home"', 'name="home" form="f"')}`); await one(page, HOME).click(); await expect(page.getByText(ERROR)).toBeVisible();
  await page.locator('#reset').click(); await expect(one(page, HOME)).toBeChecked(); await expect(page.getByText(ERROR)).toBeHidden(); await expect(one(page, HOME)).toHaveAttribute('aria-invalid', 'false');
});
test('in the part form: a wrong one stops it, its line leads to it, and the error goes when the app takes its rule away', async ({ page }) => {
  await open(page, FORM(`<div data-el="errors" hidden><h2 data-el="heading">Repair</h2><ul data-el="list"><li data-el="line"><a href="#home">${HOME}</a></li></ul></div>${bare('switch-field').replace('name="home"', 'id="home" name="home"').replace(' checked>', '>')}`, ' data-part="form"'), { app: HEARS });
  await page.locator('#send').click(); expect(await page.evaluate(() => (window as any).sent)).toEqual([]); await expect(page.getByText(ERROR)).toBeVisible(); await page.getByRole('link', { name: HOME }).click(); expect(await at(page)).toBe('home');
  await page.locator('#home').evaluate((e: HTMLInputElement) => { e.required = false; }); await page.locator('#send').click(); await expect(page.getByText(ERROR)).toBeHidden(); expect(await page.evaluate(() => (window as any).sent)).toEqual(['']);
});
test('with no script it is a switch already, and it goes with the form', async ({ page }) => {
  await open(page, FORM(bare('switch-field')), { script: false }); await page.getByText(MESSAGE).click(); await expect(one(page, MESSAGE)).toBeChecked(); expect(await page.evaluate(() => [...new FormData(document.forms[0])].map(String))).toEqual(['home,on', 'message,on']);
});
test('axe finds nothing: on, off, wrong and disabled', async ({ page }) => {
  await open(page, `<main><h1>A parcel</h1>${bare('switch-field')}</main>`); const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await axe(); await one(page, HOME).click(); await expect(page.getByText(ERROR)).toBeVisible(); await axe();
});
