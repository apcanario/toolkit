// Menu bar on the bare markup: a row of names with a menu behind each, three levels deep, by key, by mouse and by finger. What a menu alone does: lib-hang.spec.ts.
// Read: www.w3.org/WAI/ARIA/apg/patterns/menubar/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn } from './drawn';

const CSS = 'button { min-height: 44px }', BAR = bare('menu-bar'), OUT = `${BAR}<button type="button" id="after">After</button>`;
const name = (page: Page, words: string) => page.locator('[data-el="opener"]', { hasText: words }), item = (page: Page, words: string) => page.getByRole('menuitem', { name: words, exact: true });
/** The ids of the menus that are open. */
const openOnes = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-part="menu"]:popover-open')].map((m: any) => m.id).join(' '));
const chosen = async (page: Page) => (await told(page)).filter(e => e.value !== undefined).map(({ of, value, on }) => [of, value, on]);
const stops = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="opener"]')].filter((n: any) => n.tabIndex === 0).map((n: any) => n.textContent));

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 900, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('one stop of the Tab key, the arrows, the ends and a letter in the row; nothing opens by that', async ({ page }) => {
    await open(page, OUT, { shadow, css: CSS });
    await press(page, 'Tab', 'File'); await press(page, 'ArrowRight', 'Edit'); await press(page, 'ArrowRight', 'View'); await press(page, 'ArrowRight', 'File'); await press(page, 'ArrowLeft', 'View');
    await press(page, 'Home', 'File'); await press(page, 'End', 'View'); await press(page, 'e', 'Edit'); expect(await openOnes(page)).toBe('');
    expect(await stops(page)).toEqual(['Edit']); await press(page, 'Tab', 'After'); await press(page, 'Shift+Tab', 'Edit');
  });
  test('three levels by key: in, out, chosen, and the focus is at the name again', async ({ page }) => {
    await open(page, OUT, { shadow, css: CSS }); await press(page, 'Tab', 'File');
    await press(page, 'ArrowDown', 'Open…'); await press(page, 'ArrowDown', 'Save as'); await press(page, 'ArrowRight', 'Picture'); await press(page, 'ArrowRight', 'Small'); expect(await openOnes(page)).toBe('file save-as picture');
    await press(page, 'ArrowLeft', 'Picture'); expect(await openOnes(page)).toBe('file save-as'); await press(page, 'Enter', 'Small'); await press(page, 'Escape', 'Picture'); expect(await openOnes(page), 'one Escape, one level').toBe('file save-as');
    await press(page, 'ArrowRight', 'Small'); await press(page, 'ArrowDown', 'Large'); await told(page); await press(page, 'Enter', 'File'); expect(await openOnes(page)).toBe(''); expect(await chosen(page)).toEqual([['picture', 'large', true]]);
  });
  test('with a menu open the arrows go to the menu beside, also from a level below', async ({ page }) => {
    await open(page, OUT, { shadow, css: CSS }); await press(page, 'Tab', 'File'); await press(page, 'Enter', 'Open…');
    await press(page, 'ArrowRight', 'Undo'); expect(await openOnes(page)).toBe('edit'); await press(page, 'ArrowRight', 'Show the grid'); await press(page, 'ArrowRight', 'Open…'); await press(page, 'ArrowLeft', 'Show the grid'); expect(await openOnes(page)).toBe('view');
    await press(page, 'ArrowRight', 'Open…'); await press(page, 'ArrowDown', 'Save as'); await press(page, 'ArrowRight', 'Picture'); await press(page, 'ArrowDown', 'Paper'); await press(page, 'ArrowRight', 'Undo'); expect(await openOnes(page), 'from the second level, all of it closed').toBe('edit');
    await drawn(page); expect(await at(page), 'nothing takes the focus back later').toBe('Undo'); await expect(name(page, 'File')).toHaveAttribute('aria-expanded', 'false'); await expect(name(page, 'Edit')).toHaveAttribute('aria-expanded', 'true');
    await press(page, 'Escape', 'Edit'); expect(await openOnes(page)).toBe(''); await press(page, 'ArrowRight', 'View'); expect(await openOnes(page), 'closed, so the next one stays closed').toBe('');
  });
});
test('up from a name goes to the last item, and Tab in a menu closes all and goes on', async ({ page }) => {
  await open(page, OUT, { css: CSS }); await press(page, 'Tab', 'File'); await press(page, 'ArrowUp', 'Save as'); await press(page, 'ArrowRight', 'Picture'); await press(page, 'Tab', 'After'); expect(await openOnes(page)).toBe('');
});
test('from right to left the arrows go the other way', async ({ page }) => {
  await open(page, OUT, { css: CSS, dir: 'rtl' }); await press(page, 'Tab', 'File'); await press(page, 'ArrowLeft', 'Edit'); await press(page, 'ArrowRight', 'File'); await press(page, 'ArrowDown', 'Open…'); await press(page, 'ArrowLeft', 'Undo'); await press(page, 'ArrowRight', 'Open…');
  await press(page, 'ArrowDown', 'Save as'); await press(page, 'ArrowLeft', 'Picture'); await press(page, 'ArrowRight', 'Save as');
});
test('by mouse: a press opens, the way along the row opens the next one, three levels come as the mouse rests, and a press outside closes all', async ({ page }) => {
  await open(page, OUT, { css: CSS });
  await name(page, 'File').hover(); await name(page, 'Edit').hover(); await drawn(page); expect(await openOnes(page), 'with none open the mouse opens nothing').toBe(''); expect(await at(page), 'and takes no focus').toBe('');
  await name(page, 'View').click(); expect(await openOnes(page)).toBe('view'); await name(page, 'File').hover(); expect(await openOnes(page)).toBe('file');
  await item(page, 'Save as').hover(); await expect(page.locator('#save-as')).toBeVisible(); await item(page, 'Picture').hover(); await expect(page.locator('#picture')).toBeVisible(); expect(await openOnes(page)).toBe('file save-as picture');
  await told(page); await item(page, 'Small').click(); expect(await openOnes(page)).toBe(''); expect(await chosen(page)).toEqual([['picture', 'small', true]]);
  await name(page, 'File').click(); await item(page, 'Save as').click(); expect(await openOnes(page)).toBe('file save-as'); await page.mouse.click(800, 500); await expect(page.locator('#file')).toBeHidden(); expect(await openOnes(page)).toBe('');
  await name(page, 'File').click(); await name(page, 'File').click(); expect(await openOnes(page), 'the second press closes it').toBe('');
  await name(page, 'File').click(); await name(page, 'Edit').hover(); await name(page, 'Edit').click(); expect(await openOnes(page), 'also one that the way along the row opened').toBe('');
});
test('a tick turns, and the app can keep it', async ({ page }) => {
  await open(page, OUT, { css: CSS }); await name(page, 'View').click(); await told(page); await page.getByRole('menuitemcheckbox', { name: 'Show the rulers' }).click();
  expect(await chosen(page)).toEqual([['view', 'rulers', true]]); await expect(page.locator('[value="rulers"]')).toHaveAttribute('aria-checked', 'true');
});
test('a name that is off: it is reached and opens nothing, by key and by mouse', async ({ page }) => {
  await open(page, OUT.replace('popovertarget="edit"', 'popovertarget="edit" aria-disabled="true"'), { css: CSS }); await press(page, 'Tab', 'File'); await press(page, 'ArrowRight', 'Edit');
  for (const key of ['ArrowDown', 'Enter']) { await page.keyboard.press(key); expect(await openOnes(page), key).toBe(''); }
  await press(page, 'ArrowLeft', 'File'); await press(page, 'Enter', 'Open…'); await press(page, 'ArrowRight', 'Edit'); expect(await openOnes(page), 'the one before is closed').toBe('');
  await name(page, 'File').click(); await name(page, 'Edit').hover(); await drawn(page); expect(await openOnes(page)).toBe('file');
});
test('the app says no to an opening: the focus is on that name, and nothing is open', async ({ page }) => {
  await open(page, OUT, { css: CSS }); await press(page, 'Tab', 'File'); await press(page, 'ArrowDown', 'Open…'); await page.evaluate(() => { document.getElementById('edit')!.addEventListener('partchange', e => { if ((e as CustomEvent).detail.open) e.preventDefault(); }); });
  await press(page, 'ArrowRight', 'Edit'); expect(await openOnes(page)).toBe('');
});
test('outside of a bar a menu keeps its two levels and its arrows', async ({ page }) => {
  await open(page, BAR.replace('data-part="menu-bar"', 'data-part="none"'), { css: CSS }); await page.locator('[popovertarget="file"]').click(); await press(page, 'ArrowRight', 'Open…');
  await press(page, 'ArrowDown', 'Save as'); await press(page, 'ArrowRight', 'Picture'); await press(page, 'ArrowRight', 'Picture'); expect(await openOnes(page)).toBe('file save-as');
});
test('with data-controlled the app writes the roles and the stop, and the keys and the menus go on', async ({ page }) => {
  await open(page, OUT.replace('data-part="menu-bar"', 'data-part="menu-bar" data-controlled'), { css: CSS }); expect(await page.locator('[data-part="menu-bar"]').getAttribute('role')).toBe(null); await name(page, 'File').focus(); await press(page, 'ArrowRight', 'Edit'); expect(await name(page, 'Edit').getAttribute('tabindex')).toBe(null); await press(page, 'ArrowDown', 'Undo');
});
test('a name that the app adds, and one that it takes away with the stop', async ({ page }) => {
  await open(page, OUT, { css: CSS }); await page.evaluate(() => { const w = window as any, bar = w.one('[data-part="menu-bar"]'); bar.querySelector('[data-el="opener"]').remove(); bar.insertAdjacentHTML('beforeend', '<button type="button" data-el="opener" popovertarget="help">Help</button><div data-part="menu" data-el="menu" id="help" popover><button type="button" data-el="item" value="how">How it works</button></div>'); });
  await expect(name(page, 'Help')).toHaveAttribute('role', 'menuitem'); expect(await stops(page)).toEqual(['Edit']); await press(page, 'Tab', 'Edit'); await press(page, 'ArrowLeft', 'Help'); await press(page, 'Enter', 'How it works');
});
for (const wide of [390, 1024, 1440]) test(`at ${wide} px, with words 40 percent longer and twice the size: no name is cut, and each level is in the window`, async ({ page }) => {
  await page.setViewportSize({ width: wide, height: 700 });
  for (const css of [CSS, `${CSS} button { font-size: 200% !important }`]) {
    const more = ['Arrange', 'Window', 'Help'].map(w => `<button type="button" data-el="opener" popovertarget="x">${w}</button>`).join('');
    await open(page, OUT.replace('</div>\n<button type="button" id="after"', `${more}</div>\n<button type="button" id="after"`).replace(/>([A-Z][^<]*)</g, (_, w) => `>${w}${'n'.repeat(Math.ceil(w.length * .4))}<`), { css });
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-el="opener"]')].filter(n => n.scrollWidth > n.clientWidth + 1 || n.getBoundingClientRect().right > innerWidth).length)).toBe(0);
    await name(page, 'File').click(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); expect(await openOnes(page)).toBe('file save-as picture');
    await drawn(page); for (const b of await page.evaluate(() => [...document.querySelectorAll(':popover-open')].map(m => { const r = m.getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom]; }))) for (const free of b) expect(free).toBeGreaterThanOrEqual(0);
  }
});
test('a screen reader hears a menu bar, and axe finds nothing', async ({ page }) => {
  await open(page, OUT, { css: CSS }); const axe = async () => expect((await new AxeBuilder({ page }).include('[data-part="menu-bar"]').analyze()).violations.map(v => [v.id, v.nodes.map(n => n.html)])).toEqual([]); await axe();
  await expect(page.getByRole('menubar', { name: 'Drawing' })).toHaveCount(1); await expect(page.getByRole('menubar').getByRole('menuitem')).toHaveText(['File', 'Edit', 'View']); await expect(name(page, 'File')).toHaveAttribute('aria-haspopup', 'menu');
  await name(page, 'File').click(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await expect(page.getByRole('menu', { name: 'Picture' })).toBeVisible(); await axe();
});
test.describe('by finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });
  test('each level opens with a tap, on a phone too, and a tap on another name goes there', async ({ page }) => {
    await open(page, OUT, { css: CSS }); await name(page, 'File').tap(); await item(page, 'Save as').tap(); await item(page, 'Picture').tap(); expect(await openOnes(page)).toBe('file save-as picture');
    await told(page); await item(page, 'Large').tap(); expect(await chosen(page)).toEqual([['picture', 'large', true]]); expect(await openOnes(page)).toBe('');
    await name(page, 'File').tap(); await name(page, 'View').tap(); await expect(page.locator('#view')).toBeVisible(); expect(await openOnes(page)).toBe('view');
  });
});
