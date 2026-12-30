// Each word has its room, and each thing to press stands clear of the next one: the example app (ui/example/) in the 14 themes, at 390, 1024 and 1440 px, as it is and with words 40 percent longer. What is asked: fit.ts.
// take.py reads a commit: a change in ui/ is here after `git commit`.
import { expect, test, type Page } from '@playwright/test';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { promisify } from 'node:util';
import { longer, misfits } from './fit.ts';

const UI = new URL('../', import.meta.url).pathname, APP = join(UI, 'example'), KIND: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const TAKEN = readFileSync(join(APP, 'README.md'), 'utf8').match(/take\.py ([\w -]+?) --look/)![1].split(' ');
const THEMES = ['theme.css', 'values.css'].flatMap(file => ['fronts', 'concepts'].flatMap(d => readdirSync(join(UI, d)).filter(n => existsSync(join(UI, d, n, file)))));
const made: string[] = []; test.afterAll(() => { for (const to of made) rmSync(to, { recursive: true }); });
async function open(page: Page, theme: string) {
  const lib = mkdtempSync(join(tmpdir(), 'fit-')); made.push(lib); await promisify(execFile)('python3', [join(UI, 'take.py'), ...TAKEN, '--look', theme, '--into', lib]);
  await page.route('http://example.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1) || 'index.html', file = path.startsWith('lib/') ? join(lib, path.slice(4)) : join(APP, path); return existsSync(file) ? r.fulfill({ contentType: KIND[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : r.fulfill({ status: 204 }); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
}
const settle = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => new Promise<void>(ok => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 60))))));
const fits = async (page: Page, place: string, within?: string) => { await settle(page); expect(await page.evaluate(misfits, within), place).toEqual([]); };
/** What one can press in the bar to go to a place. The name goes home, and the link to the content stays on the page. */
const ways = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-part="top-bar"] :is(a, button):not([data-el="name"], [data-el="skip"])')].filter(e => e.checkVisibility()).map(e => e.getAttribute('aria-label') ?? e.textContent!.trim()));

test('fourteen themes are asked', () => { expect(THEMES).toHaveLength(14); });

for (const theme of THEMES) test(`${theme}: no text is cut or over its box, 8 px between two things to press, and one way to navigate on a phone`, async ({ page }) => {
  test.slow(); await open(page, theme);
  for (const width of [390, 1024, 1440]) for (const long of [false, true]) {
    const place = `${theme}, ${width} px${long ? ', words 40 percent longer' : ''}`; await page.setViewportSize({ width, height: 2200 }); await page.goto('http://example.test/'); await settle(page); if (long) await page.evaluate(longer);
    await fits(page, place);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${place}: the page is not wider than the window`).toBeLessThanOrEqual(width);
    if (width === 390) {
      expect(await ways(page), place).toEqual(['Menu']);
      const menu = page.getByRole('button', { name: 'Menu' }), nav = page.locator('#main-menu'); await menu.click();
      for (const head of await nav.locator('[data-el="head"]').all()) await head.click(); // all groups open
      const there = await nav.locator('a').evaluateAll(all => all.filter(a => a.checkVisibility()).map(a => a.getAttribute('href'))); expect(there, `${place}: all places`).toEqual(['#today', '#invoices', '#customers', '#month', '#customer', '#sales', '#stock', '#staff']);
      await fits(page, `${place}, the menu`, '#main-menu'); await page.keyboard.press('Escape'); await expect(nav).toBeHidden(); await expect(menu).toBeFocused();
      // the longest text of the table, brought into view by a finger, is there in full between what stays
      if (!long) expect(await page.evaluate(() => { const cell = document.querySelector('td[data-long]')!, box = cell.closest('[data-part="table"]')!, row = cell.parentElement!, name = row.querySelector('th')!, act = row.querySelector('[data-act]')!, words = document.createRange(); words.selectNodeContents(cell); box.scrollLeft += words.getBoundingClientRect().left - name.getBoundingClientRect().right - 1; const r = words.getBoundingClientRect(); return Math.round(Math.max(0, r.right - act.getBoundingClientRect().left)); }), `${place}: px of the long text that stay under the buttons`).toBe(0);
    } else {
      expect(await ways(page), place).toHaveLength(3); expect(await page.locator('#main-menu [data-over]').isVisible(), `${place}: the places of the bar are not in the menu too`).toBe(false);
    }
    const acts = page.locator('[popovertarget="more-acts"]'); if (await acts.isVisible()) { await acts.click(); await fits(page, `${place}, more actions`, '#more-acts'); await page.keyboard.press('Escape'); }
    await page.locator('tbody [data-tick] input').nth(1).check(); await fits(page, `${place}, a row is ticked`, '[data-part="pick-rows"]');
    await page.locator('[data-act] button').nth(2).click(); await fits(page, `${place}, the menu of a row`, '#row-actions');
    await page.locator('#row-actions [value="open"]').click(); await fits(page, `${place}, the panel`, '#invoice'); await page.keyboard.press('Escape');
    await page.locator('[data-opens="new-invoice"]').click(); await fits(page, `${place}, the dialog`, '#new-invoice');
  }
});

test('the check finds what is planted: a long word, a cut text, a text over its neighbour, two keys that touch', async ({ page }) => {
  await open(page, 'minimal'); await page.setViewportSize({ width: 390, height: 2200 }); await page.goto('http://example.test/'); await fits(page, 'before');
  const plant = async (what: () => void, says: RegExp) => { await page.reload(); await settle(page); await page.evaluate(what); await settle(page); expect((await page.evaluate(misfits)).join('\n')).toMatch(says); };
  await plant(() => { const one = document.querySelector<HTMLElement>('[data-part="page-head"] [data-el="main"]')!; one.style.width = '120px'; one.style.whiteSpace = 'nowrap'; one.textContent = 'Donaudampfschifffahrtsgesellschaft'; }, /over its box: button main "Donaudampf/);
  await plant(() => { const one = document.querySelector<HTMLElement>('td[data-long]')!; one.textContent = 'Donaudampfschifffahrtsgesellschaft'; Object.assign(one.style, { whiteSpace: 'nowrap', maxWidth: '10ch', width: '10ch', minWidth: '0', overflow: 'hidden', overflowWrap: 'normal' }); one.closest('[data-part="table"]')!.scrollLeft = 120; }, /cut: table td "Donaudampf/);
  await plant(() => { document.querySelector<HTMLElement>('[data-el="about"]')!.style.marginTop = '-24px'; }, /over its neighbour: page-head title/);
  await plant(() => { document.querySelector<HTMLElement>('[data-el="toolbar"]')!.style.gap = '2px'; }, /2 px between: button tool "Late" and button tool "December"/);
});

test('a window that gets narrow and wide again: the focus stays with the places, and a page of the bar is in one of the two', async ({ page }) => {
  await open(page, 'minimal'); await page.setViewportSize({ width: 1024, height: 900 }); await page.goto('http://example.test/'); await settle(page);
  const pages = page.locator('#pages'), menu = page.getByRole('button', { name: 'Menu' }); await pages.getByText('Stock').focus();
  await page.setViewportSize({ width: 390, height: 900 }); await expect(pages).toBeHidden(); await expect(menu).toBeFocused();
  await page.setViewportSize({ width: 1024, height: 900 }); await expect(menu).toBeHidden(); await expect(pages).toBeVisible(); await expect(pages).not.toHaveAttribute('popover'); await expect(page.locator('#main-menu a[aria-current="page"]')).toBeFocused();
});
