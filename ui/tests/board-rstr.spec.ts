// rstr throws by chance (ui/fronts/rstr/front.js): two loads differ, one seed is one picture, and no word and no control knows of the seed.
// First: python3 ui/gallery/board_build.py --one-file --files
import { expect, test, type Page } from '@playwright/test';
import { paintedWhole } from './drawn';

test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });
const open = async (page: Page, more = '', mode = 'dark') => { await page.goto(`${FILE}?theme=rstr&mode=${mode}${more}`); await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); };
const now = (page: Page) => page.locator('#seed output').textContent();
/** What each tile shows, and the box of each control and each word. */
const board = (page: Page) => page.locator('#grid').evaluate(host => {
  // each tile is laid out, also those that are far from the screen. The plain set is asked in board-form.spec.ts
  for (const e of host.shadowRoot!.querySelectorAll<HTMLElement>('[data-item]')) e.style.contentVisibility = 'visible';
  const root = host.shadowRoot!, art = (e: Element) => [...e.querySelectorAll('[data-print]')].map(p => p.innerHTML).join('');
  return { tiles: Object.fromEntries([...root.querySelectorAll<HTMLElement>(':not([data-board-plain]) > [data-cell]')].map(c => [c.dataset.cell, art(c)])), boxes: [...root.querySelectorAll(':not([data-board-plain]) > [data-cell] [data-el]')].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(';') };
});
const other = (a: Record<string, string>, b: Record<string, string>) => Object.keys(a).filter(k => a[k] !== b[k]).length;

test('two loads with no seed differ in eight tiles or more, and no control and no word moves', async ({ page }) => {
  await open(page); const one = await board(page), first = await now(page);
  await open(page); const two = await board(page);
  expect(first).toMatch(/^#[0-9A-F]{4}-[0-9A-F]{4}$/);
  expect(await now(page)).not.toBe(first);
  expect(other(one.tiles, two.tiles)).toBeGreaterThanOrEqual(8);
  expect(two.boxes).toBe(one.boxes);
  expect(new Set(Object.values(one.tiles)).size, 'no two tiles have the same print').toBe(Object.keys(one.tiles).length);
});
test('the same seed gives the same pixels, in the board and in the instruments; the address has it, and a reload keeps it', async ({ page, browser }) => {
  // an instrument is drawn when it is less than one window away, so the window grows with the board above it
  const shots = async (p: Page) => { await p.setViewportSize({ width: 390, height: 8000 }); await expect(p.locator('.played [data-cell="queued-switch"] .qs-key').first()).toBeVisible(); await p.waitForTimeout(500); await paintedWhole(p); return p.screenshot(); };
  await open(page, '&seed=0C4F2A19');
  expect(new URL(page.url()).searchParams.get('seed')).toBe('0C4F-2A19');
  const again = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await open(again, '&seed=0c4f-2a19');
  // each tile is drawn when it comes near, in its own time: when both pages have all of theirs, they are the same to the pixel
  await expect.poll(async () => { const [a, b] = await Promise.all([shots(page), shots(again)]); return a.equals(b); }, { timeout: 15_000 }).toBe(true);
  await again.close();
  await page.locator('#seed [value="new"]').click();
  // what a lock keeps is of a person and not of the seed: a fresh page has the strips of its own seed
  const seed = await now(page), { choice: _, ...was } = (await board(page)).tiles;
  await page.reload();
  expect(await now(page)).toBe(seed);
  expect((await board(page)).tiles).toMatchObject(was);
});
test('New seed, and the way back: also the instruments, the same pictures; the lock keeps its strip', async ({ page }) => {
  await open(page, '&seed=77');
  await expect(page.locator('#seed [value="back"]')).toBeDisabled();
  const strips = () => page.locator('#grid [data-print="choice"] > svg').evaluateAll(all => all.map(s => s.innerHTML)), was = await board(page), one = await strips();
  await page.locator('#seed [value="new"]').click();
  await expect.poll(async () => other((await board(page)).tiles, was.tiles)).toBeGreaterThanOrEqual(8);
  const two = await strips();
  expect([two[0] === one[0], two[1] === one[1], two[2] === one[2]], 'Rain and Sea are pressed: the head and the foot stay').toEqual([true, false, true]);
  // the middle is locked now, and the foot is open
  await page.getByRole('button', { name: 'Wind', exact: true }).click(); await page.getByRole('button', { name: 'Sea', exact: true }).click();
  expect(await strips(), 'a lock alone changes nothing').toEqual(two);
  await page.locator('#seed [value="new"]').click();
  await expect.poll(async () => (await strips())[2]).not.toBe(two[2]);
  expect((await strips()).slice(0, 2)).toEqual(two.slice(0, 2));
  // away to another look and back: what is kept is kept
  const kept = await strips();
  for (const look of ['ram', 'rstr']) await page.locator(`#themes [value="${look}"]`).click();
  await expect.poll(strips).toEqual(kept);
  // with all three locks open the way back gives the first board, the choice too
  for (const name of ['Rain', 'Wind']) await page.getByRole('button', { name, exact: true }).click();
  for (let i = 0; i < 2; i++) await page.locator('#seed [value="back"]').click();
  expect(await now(page)).toBe('#0000-0077');
  await expect.poll(async () => { const { tiles } = await board(page); return Object.keys(tiles).filter(k => tiles[k] !== was.tiles[k]); }).toEqual([]);
  await expect(page.locator('#seed [value="back"]')).toBeDisabled();
});
test('a print follows its part: what is typed, a page, the level, a turn of the dial; Start prints another one', async ({ page }) => {
  await open(page, '&seed=5');
  const art = (name: string, root = '#grid') => page.locator(`${root} [data-cell="${name}"] [data-print]`).evaluateAll(all => all.map(e => e.innerHTML).join(''));
  const moves = async (name: string, act: () => Promise<unknown>, root?: string) => { const was = await art(name, root); await act(); await expect.poll(() => art(name, root), name).not.toBe(was); };
  await moves('button', () => page.getByRole('button', { name: 'Start' }).click());
  await moves('field', () => page.getByRole('textbox', { name: 'Day', exact: true }).fill('7'));
  await moves('pager', () => page.getByRole('button', { name: 'Page after' }).click());
  await moves('choice', () => page.getByRole('radio', { name: 'High' }).click());
  await page.locator('.played [data-cell="dial"]').evaluate(cell => (cell.getRootNode() as ShadowRoot).host.parentElement!.scrollIntoView({ block: 'center' }));
  await expect(page.locator('.played [data-cell="dial"] .v-ring')).toHaveCount(1);
  await moves('dial', () => page.locator('.played [data-cell="dial"] input').press('End'), '.played');
  await moves('number-drag', () => page.locator('.played [data-cell="number-drag"] input').press('ArrowUp'), '.played');
});
// Over 200 seeds no pixel changes in the box of a word: lib-front-seeds.spec.ts
test('after New seed in another place, the instruments and the view of one part have the seed that the bar says', async ({ page }) => {
  await open(page, '&seed=0C4F-2A19');
  await page.locator('#group-music').scrollIntoViewIfNeeded();
  await expect(page.locator('.played [data-print="pad"]')).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('#seed [value="new"]').click();
  for (const look of ['ram', 'rstr']) await page.locator(`#themes [value="${look}"]`).click();
  await page.locator('#group-music').scrollIntoViewIfNeeded();
  const seed = String(await now(page)).slice(1), seeds = (at: string) => page.locator(at).evaluateAll(all => [...new Set(all.filter(e => e.shadowRoot).map(e => (e as HTMLElement).dataset.seed))]);
  await expect.poll(() => seeds('.played [data-seed]')).toEqual([seed]);
  await page.getByRole('button', { name: 'Button in all looks', exact: true }).click();
  await expect(page.locator('#compare-list .one').first()).toBeVisible();
  expect(await seeds('#compare-list [data-seed]')).toEqual([seed]);
});
test('a closed lock holds its strip at each level, also when it is the only one', async ({ page }) => {
  await open(page, '&seed=51');
  const strips = () => page.locator('#grid [data-print="choice"] > svg').evaluateAll(all => all.map(s => s.innerHTML)), lock = (name: string) => page.getByRole('button', { name, exact: true });
  for (const only of [['Rain'], ['Wind'], ['Sea'], ['Rain', 'Wind', 'Sea']]) for (const level of ['Low', 'Mid', 'High']) {
    for (const name of ['Rain', 'Wind', 'Sea']) if (await lock(name).getAttribute('aria-pressed') === 'true') await lock(name).click();
    await page.getByRole('radio', { name: level }).click();
    for (const name of only) await lock(name).click();
    const was = await strips();
    let others = 0; // at Low all have one colour, and one throw in 121 deals the same two open strips again: so all four throws are asked
    for (let i = 0; i < 4; i++) { await page.locator('#seed [value="new"]').click(); const is = await strips(); others += +is.some((s, k) => s !== was[k]); ['Rain', 'Wind', 'Sea'].forEach((name, k) => { if (only.includes(name)) expect(is[k], `${level}, ${only} closed: ${name}`).toBe(was[k]); }); }
    if (only.length < 3) expect(others, `${level}, ${only}: the open strips are others`).toBeGreaterThan(0);
  }
});
test('with nothing typed the print has no ink, and no old word', async ({ page }) => {
  await open(page, '&seed=51');
  const field = page.locator('#grid [data-cell="field"]'), inked = () => field.locator('[data-print] path').count();
  expect(await inked()).toBeGreaterThan(0);
  await field.locator('input').fill('');
  await expect.poll(inked).toBe(0);
  await field.locator('input').fill('8');
  await expect.poll(inked).toBeGreaterThan(0);
});
