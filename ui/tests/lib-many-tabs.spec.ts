// Many tabs on the bare markup: ten at 700 px, the chosen one always in view, the rest in the menu, and the arrows go to all ten.
// Read: www.w3.org/WAI/ARIA/apg/patterns/tabs/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const TEN = ['Facts', 'People', 'Invoices', 'Orders', 'Prices', 'Letters', 'Deliveries', 'Agreements', 'Notes', 'History'];
const ten = (names = TEN, more = '', out: string[] = []) => `<button type="button" id="before">Before</button><div data-part="many-tabs" data-el="many-tabs" id="many"${more}><div data-part="tabs" data-el="tabs" id="row" aria-label="Mill Bakery">${names.map((n, i) => `<button type="button" data-el="tab" value="${n}" aria-controls="of-${i}"${i ? '' : ' aria-selected="true"'}>${n}</button>`).join('')}</div>
<button type="button" data-el="more" id="more" popovertarget="rest" data-away>More</button><div data-part="menu" data-el="menu" id="rest" popover>${names.filter(n => !out.includes(n)).map(n => `<button type="button" data-el="item" value="${n}">${n}</button>`).join('')}</div></div>${names.map((n, i) => `<div data-el="panel" id="of-${i}"${i ? ' hidden' : ''}>All ${n}</div>`).join('')}<button type="button" id="after">After</button>`;
const CSS = '#many button { padding: 6px 14px } #row { gap: 3px; padding-inline: 2px 5px } #many { gap: 7px; padding: 0 4px; border: 1px solid }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
/** What a person sees in the row, what the menu has, and whether something stands out, is cut or lies in a second line. */
const now = (page: Page) => page.evaluate(() => {
  const one = (window as any).one, el = one('#many') as HTMLElement, r = el.getBoundingClientRect(), tabs = [...el.querySelectorAll<HTMLElement>('[data-el="tab"]')], button = one('#more') as HTMLElement;
  const there = [...tabs, button].filter(e => !e.hasAttribute('data-away')), boxes = there.map(e => e.getBoundingClientRect());
  return { row: there.map(e => e.textContent), menu: [...el.querySelectorAll<HTMLElement>('[data-el="item"]')].filter(e => !e.hidden).map(e => e.textContent), on: tabs.filter(e => e.getAttribute('aria-selected') === 'true').map(e => e.textContent).join(), panel: [...(window as any).root.querySelectorAll('[data-el="panel"]')].filter((e: any) => !e.hidden).map((e: any) => e.textContent).join(),
    bad: [...tabs.some(e => e.hasAttribute('data-away') && getComputedStyle(e).clipPath === 'none') ? ['away, and seen'] : [], ...boxes.some(b => b.left < r.left || b.right > r.right + .1) ? ['out'] : [], ...document.documentElement.scrollWidth > innerWidth ? ['wider than the page'] : [], ...there.filter(e => e.scrollWidth > e.clientWidth).map(e => `cut ${e.textContent}`), ...Math.max(...boxes.map(b => b.top)) >= Math.min(...boxes.map(b => b.bottom)) ? ['two lines'] : []] };
});
const whole = (row: string[], on: string) => ({ row, menu: TEN.filter(n => !row.includes(n)), on, panel: `All ${on}`, bad: [] as string[] });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1440, height: 600 } });

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) test.describe(`${shadow ? 'in a shadow root' : 'in the document'}${dir && ', from right to left'}`, () => {
  test('ten tabs at 700 px: what does not fit is in the menu, and each one that is chosen comes into view', async ({ page }) => {
    await open(page, ten(), { shadow, dir, css: CSS }); expect(await now(page)).toEqual(whole(TEN, 'Facts'));
    await wide(page, 700); const first = await now(page); expect(first).toEqual(whole([...TEN.slice(0, first.row.length - 1), 'More'], 'Facts')); expect(first.row.length).toBeGreaterThan(5);
    for (const name of ['History', 'Notes', 'Agreements']) {
      await page.locator('#more').click(); await page.getByRole('menuitem', { name }).click(); const is = await now(page), n = is.row.length; expect(is, name).toEqual(whole([...TEN.slice(0, n - 2), name, 'More'], name)); expect(await at(page), 'the focus is at the tab').toBe(name);
    }
    expect((await told(page)).filter(e => e.of === 'row')).toEqual(['History', 'Notes', 'Agreements'].map(value => ({ of: 'row', value, on: true })));
    await wide(page, 1440); expect(await now(page)).toEqual(whole(TEN, 'Agreements'));
  });
});
test('by key: one stop, an arrow goes to all ten and round, and the one with the focus is always seen', async ({ page }) => {
  await open(page, ten(), { css: CSS }); await wide(page, 700); await page.locator('#before').focus(); await press(page, 'Tab', 'Facts');
  for (const name of [...TEN.slice(1), 'Facts']) { await press(page, 'ArrowRight', name); await drawn(page); const is = await now(page); expect(is.row, name).toContain(name); expect(is).toEqual(whole(is.row as string[], name)); }
  await press(page, 'ArrowLeft', 'History'); await press(page, 'Home', 'Facts'); await press(page, 'End', 'History'); await drawn(page); expect((await now(page)).row).toContain('History');
  await press(page, 'Tab', 'More'); await page.keyboard.press('ArrowDown'); expect(TEN).toContain(await at(page)); await press(page, 'Escape', 'More'); await press(page, 'Tab', 'After');
});
test('at each width from 200 to 1440 px: one line, nothing is cut, no tab is lost, and no room is left for one more', async ({ page }) => {
  await open(page, ten(), { css: CSS }); const long = await page.locator('[data-el="tab"]').evaluateAll(all => all.map(e => e.getBoundingClientRect().width));
  for (const chosen of ['Facts', 'Agreements']) {
    await wide(page, 1440); await page.getByRole('tab', { name: chosen }).click(); await page.locator('#before').focus(); const counts = new Set<number>();
    for (let px = 1440; px >= 200; px -= 31) {
      await wide(page, px); const is = await now(page); expect(is, `${px} px`).toEqual(whole(is.row as string[], chosen)); expect(is.row, `${px} px`).toContain(chosen); counts.add(is.row.length); if (is.row.length > TEN.length - 1) continue;
      const next = TEN.findIndex(n => !is.row.includes(n)), left = await page.evaluate(() => (window as any).one('#many').getBoundingClientRect().right - 5 - (window as any).one('#more').getBoundingClientRect().right); expect(left, `${px} px: ${TEN[next]} has room`).toBeLessThan(long[next] + 3);
    }
    expect(counts.size).toBeGreaterThan(5);
  }
});
test('a name that is wider than the row is cut, and pushes nothing out; a tab with no item stays; a new name is heard', async ({ page }) => {
  const LONG = 'All that was ever sold to the bakery at the old mill'; await open(page, ten([LONG, ...TEN.slice(1)]), { css: `${CSS} #host { display: grid } #many [data-el="tab"] { min-width: auto }` }); await wide(page, 320); expect(await now(page)).toMatchObject({ row: [LONG, 'More'], bad: [`cut ${LONG}`] });
  await wide(page, 1440); await open(page, ten(TEN, '', ['Letters']), { css: CSS }); await wide(page, 420); let is = await now(page); expect(is.row).toContain('Letters'); expect([...is.row.slice(0, -1), ...is.menu].sort()).toEqual([...TEN].sort()); expect(is.bad).toEqual([]);
  await wide(page, 1440); await open(page, ten(), { css: CSS }); await wide(page, 960); expect((await now(page)).menu).toEqual([]); await page.evaluate(() => { (window as any).one('[value="People"]').textContent = 'People to write to, and those who pay the invoices'; }); await drawnAfter(page, 50); is = await now(page); expect(is.menu.length).toBeGreaterThan(0); expect(is.bad).toEqual([]);
  await wide(page, 1440); expect((await now(page)).menu).toEqual([]); await page.addStyleTag({ content: '#many [data-el="tab"] { letter-spacing: 9px }' }); await drawnAfter(page, 50); is = await now(page); expect(is.menu.length, 'other letters').toBeGreaterThan(0); expect(is.bad).toEqual([]);
});
test('the app says no: the tab stays as it was, and an arrow still shows who has the focus; a tab that is off or gone is so in the menu', async ({ page }) => {
  await open(page, ten(), { css: CSS }); await wide(page, 700); await page.evaluate(() => { (window as any).no = (d: any) => d.value === 'History' && d.item.dataset.el === 'tab'; });
  await page.locator('#more').click(); await page.getByRole('menuitem', { name: 'History' }).click(); expect((await now(page)).on).toBe('Facts'); expect(await at(page)).toBe('More');
  await page.locator('#before').focus(); await press(page, 'Tab', 'Facts'); await press(page, 'ArrowLeft', 'History'); await drawn(page); const is = await now(page); expect(is.on).toBe('Facts'); expect(is.row).toEqual(expect.arrayContaining(['Facts', 'History'])); expect(is.bad).toEqual([]);
  await page.evaluate(() => { const one = (window as any).one; one('[data-el="tab"][value="Notes"]').disabled = true; one('[data-el="tab"][value="Deliveries"]').hidden = true; }); await drawn(page); await page.evaluate(() => (window as any).one('[data-el="tab"][value="Agreements"]').setAttribute('aria-disabled', 'true')); await page.locator('#more').click(); await expect(page.getByRole('menuitem', { name: 'Agreements', disabled: true })).toBeVisible(); await expect(page.getByRole('menuitem', { name: 'Notes', disabled: true })).toBeVisible(); await expect(page.getByRole('menuitem', { name: 'Deliveries' })).toHaveCount(0);
});
test('the app draws the tabs again, or all of the part, in its listener: nothing breaks, and the focus is at the new tab', async ({ page }) => {
  for (const what of ['#many', '#row']) {
    await wide(page, 1440); await open(page, ten(), { css: CSS, app: `root.addEventListener('partchange', e => { if (e.target.id !== 'row') return; const old = one('${what}'), html = old.outerHTML.replace(/ aria-selected="[a-z]+"/g, '').replace('value="' + e.detail.value + '"', '$& aria-selected="true"'); e.preventDefault(); old.outerHTML = html; });` });
    await page.getByRole('tab', { name: 'People' }).click(); await drawn(page); expect((await now(page)).on, what).toBe('People'); await wide(page, 700); await page.locator('#more').click(); await page.getByRole('menuitem', { name: 'History' }).click(); await drawn(page); expect((await now(page)).on).toBe('History'); expect((await now(page)).row).toContain('History'); expect(await at(page), what).toBe('History');
  }
});
test('the focus is not lost when there is room again, and an open menu closes when its items change', async ({ page }) => {
  await open(page, ten(), { css: CSS }); await wide(page, 700); await page.locator('#more').focus(); await wide(page, 1440); expect(await at(page)).toBe('Facts');
  await wide(page, 700); await page.locator('#more').click(); await wide(page, 500); await expect(page.locator('#rest')).toBeHidden(); expect(await at(page)).toBe('More');
});
test('data-controlled: the library puts nothing away; the bare markup; with no script all tabs are there', async ({ page, browser }) => {
  await open(page, ten(TEN, ' data-controlled'), { css: CSS }); await wide(page, 500); expect(await page.locator('#many [data-el="tab"][data-away], #many[data-row]').count()).toBe(0);
  await wide(page, 1440); await open(page, ten(), { css: CSS }); await page.locator('#many').evaluate(e => e.setAttribute('data-controlled', '')); await wide(page, 500); expect(await page.locator('#many [data-el="tab"][data-away]').count(), 'said later').toBe(0);
  await wide(page, 1440); await open(page, bare('many-tabs')); await page.getByRole('tab', { name: 'Orders' }).click(); await expect(page.getByRole('tabpanel', { name: 'Orders' })).toHaveText('One order each Monday.');
  const quiet = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 600 } })).newPage(); await open(quiet, ten(), { script: false, css: CSS }); for (const name of TEN) await expect(quiet.locator(`[data-el="tab"][value="${name}"]`)).toBeInViewport({ ratio: 1 }); await expect(quiet.locator('#more')).toBeHidden(); await quiet.context().close();
});
test('axe finds nothing: all in the row, some in the menu, and with the menu open; a screen reader counts all ten', async ({ page }) => {
  await open(page, `<h1>Mill Bakery</h1>${ten()}`, { css: CSS }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await wide(page, 700); expect(await faults()).toEqual([]); await expect(page.getByRole('tablist', { name: 'Mill Bakery' }).getByRole('tab')).toHaveCount(10); await page.locator('#more').click(); expect(await faults()).toEqual([]);
});
