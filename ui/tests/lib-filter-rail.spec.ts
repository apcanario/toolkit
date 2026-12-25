// The filter rail (ui/lib/instruments/filter-rail.js), on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { errorsOf, focused, middleOf, openBare, pause, read, run, tap } from './lib-bare';

const BARE = read('lib/instruments/filter-rail.html');
const SECTIONS = `const SECTIONS = [{ id: 'groups', name: 'Beds', items: [['trees', 'Trees', 18], ['herbs', 'Herbs', 7], ['roots', 'Roots', 0]].map(([id, name, count], i) => ({ id, name, count, role: i + 2 })) }, { id: 'kinds', name: 'Kinds', items: [{ id: 1, name: 'Wild' }, { id: 2, name: 'Sown' }] }, { id: 'order', name: 'Order', kind: 'order', items: [{ id: 'name', name: 'Name', ways: ['A to Z', 'Z to A'] }, { id: 'size', name: 'Size', ways: ['large first', 'small first'] }] }];`;
async function open(page: Page, { shadow = false, attrs = '', more = '', at = 'margin: 40px 0 0 30px' } = {}) {
  await openBare(page, { shadow, html: `<div class="box">${BARE.replace('data-part="filter-rail"', `data-part="filter-rail" ${attrs}`)}</div>`, styles: ['filter-rail.css'], css: `.box { width: 220px; height: 60px; ${at}; font: 14px sans-serif } [data-el="list"] { background: white }`, script: `import * as rail from './lib/instruments/filter-rail.js';
    ${SECTIONS} const part = root.querySelector('[data-part]'); Object.assign(window, { rail, part, SECTIONS });
    root.addEventListener('partchange', e => { told.push({ ...e.detail, of: e.target.dataset.part, same: inTask(), was: rail.chosen(part) }); });
    rail.fill(part, { sections: SECTIONS${more} }); mount(root);` });
}
const list = (page: Page) => page.locator('[data-el="list"]'), rail = (page: Page) => page.locator('[data-el="rail"]'), item = (page: Page, name: string) => list(page).getByRole('button', { name, exact: false });
const told = (page: Page) => run(page, 'told'), ALL = { groups: ['trees', 'herbs', 'roots'], kinds: [1, 2], order: { id: 'name', way: 0 } };
const marks = (page: Page) => run(page, `[...part.querySelectorAll('[data-el="marks"] > *')].map(m => m.dataset.role + (m.hasAttribute('data-on') ? ' on' : ''))`);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = errorsOf(page); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a mark for each group; a tap opens the list, with a pressed button for each group and its count; a tap on one tells the full set, one time, before the change', async ({ page }) => {
    await open(page, { shadow });
    expect(await marks(page)).toEqual(['2 on', '3 on', '4 on']);
    await expect(list(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Filter, 3 of 3' })).toHaveCount(1);
    await tap(page, await middleOf(page, '[data-el="rail"]'));
    await expect(list(page)).toBeVisible();
    expect(await list(page).getByRole('button', { pressed: true }).allTextContents()).toEqual(['Trees18', 'Herbs7', 'Roots0', 'Wild', 'Sown', 'NameA to Z']);
    await tap(page, await middleOf(page, '[data-item][value="herbs"]'));
    expect(await told(page)).toEqual([{ phase: 'set', section: 'groups', set: { ...ALL, groups: ['trees', 'roots'] }, of: 'filter-rail', same: true, was: ALL }]);
    await expect(item(page, 'Herbs')).toHaveAttribute('aria-pressed', 'false');
    expect(await marks(page)).toEqual(['2 on', '3', '4 on']);
    await expect(rail(page)).toHaveAccessibleName('Filter, 2 of 3');
    await expect(page.locator('[data-el="count"]')).toHaveText('2 of 3');
    await item(page, 'Sown').click();
    expect((await told(page)).at(-1), 'an id that is a number stays one').toMatchObject({ section: 'kinds', set: { groups: ['trees', 'roots'], kinds: [1] } });
    await expect(list(page), 'it stays open for the next one').toBeVisible();
  });
  test('a tap outside, Escape and the rail itself close it; after Escape the focus is on the rail', async ({ page }) => {
    await open(page, { shadow });
    for (const how of ['outside', 'escape', 'rail'] as const) {
      await rail(page).click();
      await expect(list(page), how).toBeVisible();
      expect(await run(page, "part.hasAttribute('data-open')")).toBe(true);
      if (how === 'outside') await page.mouse.click(380, 700); else if (how === 'escape') { await item(page, 'Trees').focus(); await page.keyboard.press('Escape'); expect(await focused(page)).toBe('rail'); } else await rail(page).click();
      await expect(list(page), how).toBeHidden();
      expect(await run(page, "part.hasAttribute('data-open')")).toBe(false);
    }
    await rail(page).click(); await run(page, 'rail.close(part)'); await expect(list(page)).toBeHidden();
    expect(await told(page)).toEqual([]);
  });
});

test('"All" turns into "None" when all are on, and back; both tell one event', async ({ page }) => {
  await open(page);
  await rail(page).click();
  const every = page.locator('[data-all="groups"]');
  await expect(every).toHaveText('None'); await expect(every).toHaveAccessibleName('None, Beds');
  await every.click();
  await expect(every).toHaveText('All');
  expect(await marks(page)).toEqual(['2', '3', '4']);
  await item(page, 'Herbs').click(); await expect(every, 'one is not all').toHaveText('All');
  await every.click(); await expect(every).toHaveText('None');
  expect((await told(page)).map((t: any) => t.set.groups)).toEqual([[], ['herbs'], ['trees', 'herbs', 'roots']]);
  expect((await told(page)).every((t: any) => t.set.kinds.length === 2 && t.set.order.id === 'name'), 'each time the whole set').toBe(true);
  await page.locator('[data-all="kinds"]').click(); await expect(page.locator('[data-all="kinds"]')).toHaveText('All'); await expect(every).toHaveText('None');
});
test('an order: a tap on another one takes it, a tap on the one that is on turns it round', async ({ page }) => {
  await open(page);
  await rail(page).click();
  for (const [name, set, words] of [['Name', { id: 'name', way: 1 }, 'NameZ to A'], ['Name', { id: 'name', way: 0 }, 'NameA to Z'], ['Size', { id: 'size', way: 0 }, 'Sizelarge first'], ['Size', { id: 'size', way: 1 }, 'Sizesmall first'], ['Name', { id: 'name', way: 0 }, 'NameA to Z']] as const) {
    await page.locator('[data-items="order"] > button', { hasText: name }).click();
    expect((await told(page)).at(-1)).toMatchObject({ section: 'order', set: { order: set } });
    expect(await page.locator('[data-items="order"] > [aria-pressed="true"]').allTextContents()).toEqual([words]);
  }
  expect((await told(page)).length).toBe(5);
});
test('keys: Enter opens, Tab goes into the list, the arrows go from button to button, Space turns one', async ({ page }) => {
  await open(page);
  await rail(page).focus(); await page.keyboard.press('Enter');
  await expect(list(page)).toBeVisible();
  await page.keyboard.press('Tab'); expect(await run(page, 'document.activeElement.dataset.all')).toBe('groups');
  await page.keyboard.press('Tab'); await page.keyboard.press('ArrowDown');
  expect(await run(page, 'document.activeElement.value')).toBe('herbs');
  await page.keyboard.press('Space');
  expect((await told(page)).map((t: any) => t.set.groups)).toEqual([['trees', 'roots']]);
});
test('the app can refuse, set a part of it with no event, and bring other data: what was put away stays away, and what is new is on', async ({ page }) => {
  await open(page, { more: ", set: { groups: ['trees'] }" });
  expect(await run(page, 'rail.chosen(part)')).toEqual({ ...ALL, groups: ['trees'] });
  await rail(page).click();
  await run(page, "root.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await item(page, 'Herbs').click();
  expect(await run(page, 'rail.chosen(part)')).toEqual({ ...ALL, groups: ['trees'] });
  await expect(item(page, 'Herbs')).toHaveAttribute('aria-pressed', 'false');
  await run(page, "rail.set(part, { groups: ['herbs', 'nobody'], order: { id: 'size', way: 1 } })");
  expect([await run(page, 'rail.chosen(part)'), (await told(page)).length]).toEqual([{ groups: ['herbs'], kinds: [1, 2], order: { id: 'size', way: 1 } }, 1]);
  // a set that the app got is its own: what it does with it changes nothing here
  await run(page, "rail.chosen(part).groups.push('x'); told[0].set.groups.length = 0"); expect((await run(page, 'rail.chosen(part)')).groups).toEqual(['herbs']);
  await run(page, "rail.fill(part, { sections: [{ ...SECTIONS[0], items: [...SECTIONS[0].items.slice(0, 2), { id: 'fruit', name: 'Fruit', count: 3 }] }, SECTIONS[2]] })");
  expect(await run(page, 'rail.chosen(part)')).toEqual({ groups: ['herbs', 'fruit'], order: { id: 'size', way: 1 } });
  await run(page, "rail.fill(part, { sections: [{ id: 'groups', name: 'Dishes', items: [{ id: 'soups', name: 'Soups' }, { id: 'pies', name: 'Pies' }] }] })");
  expect(await run(page, 'rail.chosen(part)'), 'another world: all of it is on').toEqual({ groups: ['soups', 'pies'] });
});
test('data-controlled: it only says it, and the app writes the set', async ({ page }) => {
  await open(page, { attrs: 'data-controlled' });
  await rail(page).click(); await expect(list(page)).toBeVisible();
  await item(page, 'Herbs').click();
  expect((await told(page)).map((t: any) => t.set.groups)).toEqual([['trees', 'roots']]);
  await expect(item(page, 'Herbs')).toHaveAttribute('aria-pressed', 'true');
  await run(page, "rail.set(part, { groups: ['trees', 'roots'] })"); await expect(item(page, 'Herbs')).toHaveAttribute('aria-pressed', 'false');
});
for (const [width, height, at, over] of [[360, 640, 'margin: 10px 0 0 200px', false], [360, 640, 'margin: 560px 0 0 0', true], [320, 480, 'margin: 200px 0 0 40px', true], [1440, 800, 'margin: 60px 0 0 1300px', false]] as const) test(`the list is in the window and does not lie on the rail, at ${width} by ${height} px, ${at}; its targets have 44 px`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await open(page, { at: `${at}; width: 140px` });
  await rail(page).click();
  const l = (await list(page).boundingBox())!, r = (await rail(page).boundingBox())!;
  expect(l.x).toBeGreaterThanOrEqual(0); expect(l.x + l.width).toBeLessThanOrEqual(width); expect(l.y).toBeGreaterThanOrEqual(0); expect(l.y + l.height).toBeLessThanOrEqual(height);
  expect(l.y >= r.y + r.height || l.y + l.height <= r.y, 'beside the rail').toBe(true);
  expect(l.y + l.height <= r.y).toBe(over);
  expect(await list(page).locator('button').evaluateAll(all => all.map(b => b.getBoundingClientRect()).filter(b => Math.min(b.width, b.height) < 44).length)).toBe(0);
  expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44);
  // the page scrolls under it: the list stays at the rail
  await page.mouse.move(4, 4); await run(page, 'scrollBy(0, 30)'); await pause(page, 60);
  const m = (await list(page).boundingBox())!, s = (await rail(page).boundingBox())!;
  expect(Math.abs(over ? (m.y + m.height) - s.y : m.y - (s.y + s.height))).toBeCloseTo(6, 0);
});
test('a row that stands for a state has its form on the mark while it is on: so the list says what a ring on the ball is', async ({ page }) => {
  await open(page);
  await run(page, "rail.fill(part, { sections: [SECTIONS[0], { id: 'state', name: 'State', items: ['full', 'ring', 'dashed', 'hole'].map(state => ({ id: state, name: state, state })) }] })");
  await rail(page).click();
  const masks = () => page.locator('[data-section="state"] [data-item] > i').evaluateAll(all => all.map(i => getComputedStyle(i).maskImage));
  const on = await masks();
  expect(on[0]).toBe('none'); expect(new Set(on).size, 'four forms').toBe(4);
  expect(await page.locator('[data-section="state"] [data-item]').evaluateAll(all => all.map(b => (b as HTMLElement).dataset.role ?? null)), 'and no colour of a group').toEqual([null, null, null, null]);
  await page.locator('[data-all="state"]').click();
  expect(await masks()).toEqual(['none', 'none', 'none', 'none']);
});
test('small data stands in the markup', async ({ page }) => {
  await openBare(page, { html: BARE.replace('</div>\n</div>', '</div><script type="application/json" data-el="data">{"sections":[{"id":"a","name":"A","items":[{"id":"x","name":"X"}]}]}</script></div>'), styles: ['filter-rail.css'], script: "import './lib/instruments/filter-rail.js';\nwindow.part = root.querySelector('[data-part]'); mount(root);" });
  expect(await marks(page)).toEqual(['1 on']);
});

// ---- what the review of step I8 broke ----
test('new data while the event is heard: the tap is put on the new data, the next tap goes on from it, and the focus stays on its row', async ({ page }) => {
  await open(page);
  await run(page, `(() => { let n = 0; part.addEventListener('partchange', () => { n++; rail.fill(part, { sections: SECTIONS.map(s => s.id !== 'groups' ? s : { ...s, items: [...s.items.map(i => ({ ...i, count: i.count + n })), { id: 'late', name: 'Late', count: n }] }) }); }); })()`);
  await rail(page).click(); await item(page, 'Herbs').focus();
  for (const [groups, on] of [[['trees', 'roots', 'late'], 'false'], [['trees', 'herbs', 'roots', 'late'], 'true'], [['trees', 'roots', 'late'], 'false']] as const) {
    await page.keyboard.press('Space');
    await expect(item(page, 'Herbs')).toHaveAttribute('aria-pressed', on);
    expect((await run(page, 'rail.chosen(part)')).groups).toEqual(groups);
    await expect(item(page, 'Herbs')).toBeFocused();
  }
  await page.locator('[data-all="kinds"]').focus(); await page.keyboard.press('Enter');
  expect((await run(page, 'rail.chosen(part)')).kinds).toEqual([]); await expect(page.locator('[data-all="kinds"]')).toBeFocused();
  await expect(list(page)).toBeVisible();
});
test('ids of sections that are numbers, and more than six groups: the colours and signs begin again', async ({ page }) => {
  await open(page);
  await run(page, `rail.fill(part, { sections: [{ id: 1, name: 'Many', items: Array.from({ length: 8 }, (_, id) => ({ id, name: 'Bed ' + id })) }, { id: 0, name: 'Order', kind: 'order', items: [{ id: 0, name: 'Up' }, { id: 1, name: 'Down' }] }] })`);
  expect(await marks(page)).toEqual([1, 2, 3, 4, 5, 6, 1, 2].map(n => `${n} on`));
  await rail(page).click();
  await item(page, 'Bed 0').click(); await item(page, 'Down').click(); await page.locator('[data-all="1"]').click();
  expect((await told(page)).map((t: any) => [t.section, t.set[1].length, t.set[0].id])).toEqual([[1, 7, 0], [0, 7, 1], [1, 8, 1]]);
});
test('taken out of the page while it is open, and put back: it is closed, says so, and opens again', async ({ page }) => {
  await open(page);
  await rail(page).click(); await expect(list(page)).toBeVisible(); await pause(page, 60);
  await run(page, `(() => { window.box = part.parentElement; part.remove(); })()`); await pause(page, 100);
  expect(await run(page, "part.hasAttribute('data-open')")).toBe(false);
  await run(page, 'box.append(part)'); await expect(list(page)).toBeHidden();
  await rail(page).click(); await expect(list(page)).toBeVisible();
  expect(await run(page, "part.hasAttribute('data-open')")).toBe(true);
});
test('the page scrolls while the list is open: it goes with its rail, and is closed when the rail has left the window, at both ends', async ({ page }) => {
  await open(page, { at: 'margin: 900px 0 1500px 30px' });
  for (const [to, off] of [[850, 1200], [500, 60]]) {
    await run(page, `scrollTo(0, ${to})`);
    await rail(page).click(); await expect(list(page)).toBeVisible();
    await run(page, `scrollBy(0, 20)`); await pause(page, 60); await expect(list(page), 'still in the window').toBeVisible();
    await run(page, `scrollTo(0, ${off})`);
    await expect(list(page), `at ${off}`).toBeHidden();
    expect(await run(page, "part.hasAttribute('data-open')")).toBe(false);
    expect(await run(page, 'scrollY'), 'the page stays where the person took it').toBe(off);
  }
});
test('a rail that scrolls away in a box, and not in the window, takes its list with it', async ({ page }) => {
  await open(page);
  await run(page, `(() => { const box = part.parentElement, side = document.createElement('div'); side.id = 'side'; side.style.cssText = 'height: 200px; overflow: auto; margin-top: 200px'; box.before(side); side.append(box); box.style.marginBottom = '900px'; })()`);
  await rail(page).click(); await expect(list(page)).toBeVisible();
  await page.locator('#side').evaluate(e => { e.scrollTop = 20; }); await pause(page, 60); await expect(list(page)).toBeVisible();
  await page.locator('#side').evaluate(e => { e.scrollTop = 150; });
  await expect(list(page)).toBeHidden();
});
