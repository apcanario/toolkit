// The group "Form" of the switchboard: the plain fields and buttons, after the parts and before the instruments. How they are drawn is judged by ui/front-check.mjs.
// First: python3 ui/gallery/board_build.py --one-file --files
import { expect, test, type Page } from '@playwright/test';
import { FORM as TILES, LOOKS, MODES } from './looks';

const OUT = new URL('../gallery/out/', import.meta.url), FILE = new URL('switchboard.html', OUT).href;
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
let noise: string[] = [];
test.beforeEach(({ page }) => { noise = []; page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); }); page.on('pageerror', e => noise.push(String(e))); });
test.afterEach(() => { expect(noise).toEqual([]); });
/** The class of the first input: that of the look that dresses the group now. */
const dress = (page: Page) => page.locator('#form').evaluate(h => h.shadowRoot!.querySelector('[data-el="input"]')!.className);

for (const [width, columns] of [[320, 1], [390, 1], [768, 2], [1440, 3]]) test(`${width} px: after the parts and before the instruments, in ${columns} columns, one place in each look and mode, and each control is 44 px or more and in its tile`, async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width, height: 900 });
  await page.goto(FILE);
  await page.locator('#forms').evaluate(e => e.scrollIntoView());
  await expect(page.locator('#form')).toBeInViewport();
  let first: unknown;
  for (const look of LOOKS) for (const mode of MODES) {
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    if (await page.locator('html').getAttribute('data-mode') !== mode) await page.locator('#mode').evaluate((e: HTMLElement) => e.click());
    await expect(page.locator('#form')).toHaveAttribute('data-mode', mode);
    const m = await page.locator('#form').evaluate(host => {
      const root = host.shadowRoot!, box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }, bad: string[] = [];
      for (const cell of root.querySelectorAll('[data-cell]')) {
        const c = cell.getBoundingClientRect();
        for (const e of cell.querySelectorAll('input, textarea, button, select')) {
          // the words of a checkbox are its place too; a table scrolls in its own box
          const r = (e.closest('label') ?? e).getBoundingClientRect();
          if (e.closest('table')) continue;
          if (r.height < 43.9 || r.width < 43.9) bad.push(`${(e as HTMLInputElement).id || e.textContent}: ${r.width} x ${r.height}`);
          if (r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom) bad.push(`${(e as HTMLInputElement).id || e.textContent}: out of its tile`);
        }
      }
      return { cells: [...root.querySelectorAll('[data-item]')].map(box), bad };
    });
    expect(m.bad, `${look} ${mode}`).toEqual([]);
    expect(m.cells, `${look} ${mode}`).toEqual(first ??= m.cells);
    expect(new Set(m.cells.map(c => c[0])).size).toBe(columns);
  }
  expect(await page.evaluate(() => { const at = (id: string) => document.getElementById(id)!.getBoundingClientRect(); return [at('grid').bottom <= at('forms').top, at('forms').bottom <= at('instruments').top, document.documentElement.scrollWidth <= innerWidth]; })).toEqual([true, true, true]);
});

test('the states are native, and a screen reader hears them', async ({ page }) => {
  await page.goto(FILE);
  const form = page.locator('#form');
  expect(await form.locator('[data-item]').count()).toBe(Object.keys(TILES).length);
  await expect(form.getByLabel('Name', { exact: true })).toHaveValue('Slow water');
  await expect(form.getByLabel('Place')).toHaveAttribute('placeholder', 'Town or beach');
  await expect(form.getByRole('textbox', { name: 'Password' })).toHaveAttribute('type', 'password');
  await expect(form.locator('[type="date"]')).toHaveValue('2026-12-24');
  await expect(form.getByRole('textbox', { name: 'Notes' })).toHaveJSProperty('localName', 'textarea');
  await expect(form.getByLabel('Number, read only')).not.toBeEditable();
  await expect(form.getByLabel('Code, disabled')).toBeDisabled();
  await expect(form.getByRole('button', { name: 'Saving' })).toHaveAttribute('aria-busy', 'true');
  await expect(form.getByRole('button', { name: 'Send' })).toBeDisabled();
  // the error is true: it goes when the address is right, and comes back when it is wrong and the person leaves the field
  const mail = form.getByLabel('Email'), error = page.getByText('Write an address with an @.');
  await expect(mail).toHaveAttribute('aria-invalid', 'true');
  await expect(mail).toHaveAccessibleDescription('Write an address with an @.');
  await mail.fill('sea@example.org');
  await expect(error).toBeHidden();
  await expect(mail).toHaveAttribute('aria-invalid', 'false');
  await mail.fill('sea');
  await expect(error).toBeHidden();
  await mail.blur();
  await expect(error).toBeVisible();
});

test('a change of look keeps what a person typed, the focus and the caret; out of view the group waits, and it is dressed when it comes near', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  const form = page.locator('#form');
  const [first, second, third] = LOOKS, own = await dress(page);
  await theme(page, second).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', /./);
  await page.waitForTimeout(100);
  expect(await dress(page), 'far below').toBe(own);
  await page.locator('#forms').evaluate(e => e.scrollIntoView());
  await expect.poll(() => dress(page)).not.toBe(own);
  const place = form.getByLabel('Place');
  await place.fill('Aljezur and back');
  await place.evaluate((e: HTMLInputElement) => { e.focus(); e.setSelectionRange(3, 5); });
  await form.getByRole('textbox', { name: 'Notes' }).fill('Two lines\nof words');
  await place.focus();
  await place.evaluate((e: HTMLInputElement) => e.setSelectionRange(3, 5));
  for (const look of [third, first, ...LOOKS.slice(-2)]) {
    const was = await dress(page);
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    await expect.poll(() => dress(page), look).not.toBe(was);
    await expect(place).toBeFocused();
    expect(await place.evaluate((e: HTMLInputElement) => [e.value, e.selectionStart, e.selectionEnd]), look).toEqual(['Aljezur and back', 3, 5]);
    await expect(form.getByRole('textbox', { name: 'Notes' })).toHaveValue('Two lines\nof words');
  }
});

test('one tile in all looks: a tap on its name, the word of each look, and the way back to the tile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  for (const [name, word] of Object.entries(TILES)) {
    await page.getByRole('button', { name: `${word} in all looks` }).click();
    await expect(page).toHaveURL(new RegExp(`part=${name}`));
    await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
    expect(await page.locator('.one').evaluateAll(all => all.filter(b => { const c = b.shadowRoot!.querySelector('[data-cell]')!, r = c.getBoundingClientRect(); return [...c.querySelectorAll('input, textarea, button, p')].some(e => { const q = e.getBoundingClientRect(); return !e.closest('table') && q.height && (q.bottom > r.bottom + 1 || q.right > r.right + 1); }); }).length), `${name}: out of its tile`).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: `${word} in all looks` })).toBeFocused();
  }
});

test('with no script the group is there, in the look of its page', async ({ browser }) => {
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), still = await plain.newPage();
  for (const look of [LOOKS[1], LOOKS.at(-1)]) {
    await still.goto(new URL(`site/${look}/index.html`, OUT).href);
    await expect(still.getByLabel('Email')).toBeVisible();
    expect((await still.getByLabel('Name', { exact: true }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await plain.close();
});

test('the button that empties the search is over the input, also while the input has the focus: in each look', async ({ page }) => {
  await page.goto(FILE);
  await page.locator('#forms').evaluate(e => e.scrollIntoView());
  for (const look of LOOKS) {
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    const search = page.locator('#form [data-part="search"]'), input = search.locator('[data-el="input"]');
    await input.fill('rain');
    await expect(input).toBeFocused();
    await search.locator('[data-el="clear"]').click({ timeout: 3000 });
    await expect(input, look).toHaveValue('');
  }
});
