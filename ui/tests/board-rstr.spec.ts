// rstr throws by chance (ui/fronts/rstr/front.js): two loads differ, one seed is one picture, and no word and no control knows of the seed.
// First: python3 ui/gallery/board_build.py --one-file --files
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });
const open = async (page: Page, more = '', mode = 'dark') => { await page.goto(`${FILE}?theme=rstr&mode=${mode}${more}`); await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); };
const now = (page: Page) => page.locator('#seed output').textContent();
/** What each tile shows, and the box of each control and each word. */
const board = (page: Page) => page.locator('#grid').evaluate(host => {
  const root = host.shadowRoot!, art = (e: Element) => [...e.querySelectorAll('[data-print]')].map(p => p.innerHTML).join('');
  return { tiles: Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-cell]')].map(c => [c.dataset.cell, art(c)])), boxes: [...root.querySelectorAll('[data-el]')].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(';') };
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
  const shots = async (p: Page) => { await p.setViewportSize({ width: 390, height: 4600 }); await expect(p.locator('#played [data-cell="queued-switch"] .qs-key').first()).toBeVisible(); await p.waitForTimeout(500); return p.screenshot(); };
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
  await moves('field', () => page.getByRole('textbox', { name: 'Day' }).fill('7'));
  await moves('pager', () => page.getByRole('button', { name: 'Page after' }).click());
  await moves('choice', () => page.getByRole('radio', { name: 'High' }).click());
  await page.locator('#instruments').evaluate(e => e.scrollIntoView());
  await expect(page.locator('#played [data-cell="dial"] .v-ring')).toHaveCount(1);
  await moves('dial', () => page.locator('#played [data-cell="dial"] input').press('End'), '#played');
  await moves('number-drag', () => page.locator('#played [data-cell="number-drag"] input').press('ArrowUp'), '#played');
});
// Each word lies on the machine. So its contrast, that the front check measures, is the one of each seed: in the box of a word no pixel changes with the seed.
for (const mode of ['light', 'dark']) for (const part of ['board', 'instruments, 1 of 6', 'instruments, 2 of 6', 'instruments, 3 of 6', 'instruments, 4 of 6', 'instruments, 5 of 6', 'instruments, 6 of 6'] as const) test(`${mode}, ${part}: over 200 seeds no pixel changes in the box of a word`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: part === 'board' ? 1500 : 6200 });
  await open(page, '&seed=1', mode);
  if (part !== 'board') { await page.locator('#instruments').evaluate(e => e.scrollIntoView()); await expect(page.locator('#played [data-cell="queued-switch"] .qs-key').first()).toBeVisible(); await page.waitForTimeout(600);
    // a tile with no print and no canvas is the same for each seed: without them the others are in one picture, a sixth of them in each test, for 200 pictures of all of them are too slow for one
    const high = await page.locator('#played').evaluate((p, sixth) => { let n = 0; const own = [...p.shadowRoot!.querySelectorAll('div')].filter(d => d.shadowRoot); for (const d of own) if (!d.shadowRoot!.querySelector('[data-print], canvas') || n++ % 6 !== sixth) (d.parentElement as HTMLElement).style.display = 'none'; return p.getBoundingClientRect().height; }, +part[13] - 1);
    await page.setViewportSize({ width: 390, height: Math.ceil(high) + 200 }); await page.locator('#instruments').evaluate(e => e.scrollIntoView()); await page.waitForTimeout(600); }
  await page.locator('#bar').evaluate(e => { e.style.visibility = 'hidden'; });
  const words = await page.evaluate(where => {
    const hosts = where === 'board' ? [document.getElementById('grid')!] : [...document.getElementById('played')!.shadowRoot!.querySelectorAll('div')].filter(d => d.shadowRoot), out: { name: string; x: number; y: number; w: number; h: number }[] = [];
    for (const host of hosts) for (const e of host.shadowRoot!.querySelectorAll('[data-el]')) { if (e.closest('dialog, [popover]') || ![...e.childNodes].some(n => n.nodeType === 3 && (n as Text).data.trim()) || !e.checkVisibility({ opacityProperty: true })) continue; const g = document.createRange(); for (const n of e.childNodes) if (n.nodeType === 3 && (n as Text).data.trim()) { g.selectNodeContents(n); const r = g.getBoundingClientRect(); out.push({ name: `${e.closest('[data-cell]')!.getAttribute('data-cell')} "${(n as Text).data.trim()}"`, x: Math.ceil(r.x), y: Math.ceil(r.y + r.height * .15), w: Math.floor(r.width) - 1, h: Math.floor(r.height * .7) }); } }
    return out;
  }, part);
  // the six together have more than 25 too; a sixth with the ball and the lines of light has two
  expect(words.length).toBeGreaterThan(part === 'board' ? 25 : 1);
  expect(words.filter(w => w.y < 0 || w.y + w.h > page.viewportSize()!.height), 'all are in the picture').toEqual([]);
  let first: string | null = null; const found = new Set<string>();
  for (let i = 1; i <= 200; i++) {
    // only what is in the picture gets the seed: the others would be drawn 200 times for nobody
    await page.evaluate(([seed, where]) => { for (const e of where === 'board' ? [document.getElementById('grid')!] : [...document.getElementById('played')!.shadowRoot!.querySelectorAll('div')].filter(d => d.shadowRoot && d.checkVisibility())) (e as HTMLElement).dataset.seed = seed; }, [(Math.imul(i, 0x9E3779B1) >>> 0).toString(16), part] as const);
    const shot = (await page.screenshot({ type: 'png' })).toString('base64');
    for (const name of await page.evaluate(async ([shot, words, keep]) => {
      const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
      const all = words.map(w => c.getImageData(w.x, w.y, Math.max(1, w.w), Math.max(1, w.h)).data), old = (window as any).firstWords;
      if (keep) { (window as any).firstWords = all; return []; }
      return words.filter((_, k) => all[k].some((v, j) => Math.abs(v - old[k][j]) > 2)).map(w => w.name);
    }, [shot, words, first === null] as const)) found.add(name);
    first = 'kept';
  }
  expect([...found]).toEqual([]);
});
test('after New seed in another place, the instruments and the view of one part have the seed that the bar says', async ({ page }) => {
  await open(page, '&seed=0C4F-2A19');
  await page.locator('#instruments').scrollIntoViewIfNeeded();
  await expect(page.locator('#played [data-print="pad"]')).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('#seed [value="new"]').click();
  for (const look of ['ram', 'rstr']) await page.locator(`#themes [value="${look}"]`).click();
  await page.locator('#instruments').scrollIntoViewIfNeeded();
  const seed = String(await now(page)).slice(1), seeds = (at: string) => page.locator(at).evaluateAll(all => [...new Set(all.filter(e => e.shadowRoot).map(e => (e as HTMLElement).dataset.seed))]);
  await expect.poll(() => seeds('#played [data-seed]')).toEqual([seed]);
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
