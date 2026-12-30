// A row of the settings: its value, the sign of one that opens, the states, in each theme of the base.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { BASED, clean, example, openTaken } from './taken';

const PARTS = ['row', 'sheet', 'choice', 'button'], LONG = '<ul data-el="list"><li data-part="row" data-el="row"><button type="button" aria-haspopup="dialog"><span data-el="name">Reminder on the days of rest</span> <span data-el="value">Donaudampfschifffahrtsgesellschaft</span></button></li></ul>';
test.afterAll(clean);

test('a setting says its value, opens with the keyboard and takes the new one', async ({ page }) => {
  await openTaken(page, 'rcl', PARTS, example('parts/row.settings.html'));
  const length = page.getByRole('button', { name: 'Length 10 min' }), sign = () => page.locator('#length').evaluate(el => getComputedStyle(el, '::after').clipPath);
  await page.keyboard.press('Tab'); await expect(length).toBeFocused();
  expect(await sign()).toContain('polygon'); expect(await page.locator('#pace').evaluate(el => getComputedStyle(el, '::after').clipPath)).toBe('none');
  const rest = await length.evaluate(el => getComputedStyle(el).backgroundColor);
  await page.keyboard.press('Enter'); await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('#length')).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => page.locator('#length').evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(rest);
  await page.getByRole('radio', { name: '20' }).click(); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Length 20 min' })).toBeFocused();
  await page.keyboard.press('Tab'); await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pace Even' })).toBeFocused();
});

for (const theme of BASED) test(`${theme}: the value is at the end of the line, can be read, and a long one stays in the row`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await openTaken(page, theme, PARTS, `<main>${example('parts/row.settings.html')}${LONG}</main>`, { mode });
    const got = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-part="row"] > button')].map(b => {
      const box = b.getBoundingClientRect(), name = b.querySelector('[data-el="name"]')!.getBoundingClientRect(), value = b.querySelector('[data-el="value"]')!.getBoundingClientRect();
      return { high: box.height, apart: value.left - name.right, out: Math.max(0, value.right - box.right, b.scrollWidth - b.clientWidth), end: box.right - value.right };
    }));
    const say = `${mode} ${width} ${JSON.stringify(got)}`;
    expect(got.every(g => g.high >= 44 && g.apart >= 4 && g.out < 1 && g.end < 60), say).toBe(true);
    expect(Math.abs(got[0].end - got[1].end), `${say}: the values end on one line`).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), say).toBeLessThanOrEqual(0);
    if (width === 390) expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => !['page-has-heading-one', 'region'].includes(v.id)).map(v => `${v.id} ${v.nodes[0].html}`)).toEqual([]);
  }
});

test('with forced colours only a row that opens has a sign', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openTaken(page, 'rcl', PARTS, example('parts/row.settings.html').replace('id="pace"', 'id="pace" aria-haspopup="false"'));
  const ground = (id: string) => page.locator(id).evaluate(el => getComputedStyle(el, '::after').backgroundColor);
  expect(await ground('#length')).toBe('rgb(0, 0, 0)'); expect(await ground('#pace')).toMatch(/, 0\)$/);
});
