// The line in place of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, told } from './reading-page';
import { drawnAfter } from './drawn';

const lines = (page: Page) => page.locator('[data-el="line"]'), found = (page: Page) => page.locator('[data-el="line"][aria-current="true"]'), more = (page: Page) => page.locator('[data-el="more"]'), said = (page: Page) => page.locator('[data-el="told"]');
const top = (page: Page) => found(page).evaluate(l => l.getBoundingClientRect().top);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('the found line with three before it and three after; who and when over each, and its own line breaks', async ({ page }) => {
    await open(page, 'line-in-place', { shadow });
    await expect(lines(page)).toHaveCount(7);
    expect(await lines(page).evaluateAll(all => all.map(l => l.getAttribute('aria-current')))).toEqual([null, null, null, 'true', null, null, null]);
    await expect(found(page).locator('em')).toHaveText('1931-02-16 · Marta');
    expect(await found(page).locator('[data-text]').evaluate(t => { const r = document.createRange(); r.selectNodeContents(t); return [t.textContent, new Set([...r.getClientRects()].map(b => Math.round(b.top))).size]; })).toEqual(['Line 30, fog.\nThe second line of it.', 2]);
    await expect(said(page)).toBeEmpty();
  });
  for (const where of ['in a box', 'in the page'] as const) test(`more brings ten on each side, and the found line stays at the same height, in no frame anywhere else, ${where}; the focus stays on the button`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await open(page, 'line-in-place', { shadow, ...where === 'in a box' ? { box: 'height: 420px' } : { before: '<div style="height:500px"></div>', after: '<div style="height:900px"></div>' } });
    if (where === 'in the page') await found(page).evaluate(l => l.scrollIntoView({ block: 'center' }));
    else expect(await found(page).evaluate(l => { const b = l.closest('[data-el="scroll"]')!.getBoundingClientRect(), r = l.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - b.top - b.height / 2); }), 'it begins in the middle of its box').toBeLessThan(2);
    const was = await top(page);
    await more(page).evaluate(b => (b as HTMLElement).focus({ preventScroll: true }));
    await run(page, "window.seen = new Set(); (function look() { seen.add(Math.round($el('lines').querySelector('[aria-current]').getBoundingClientRect().top)); requestAnimationFrame(look); })()");
    for (const n of [27, 47]) { await page.keyboard.press('Enter'); await expect(lines(page)).toHaveCount(n); await drawnAfter(page, 60); expect(Math.abs(await top(page) - was)).toBeLessThanOrEqual(1); await expect(said(page)).toHaveText(/^10 more on each side\.\s?$/); }
    expect(await run(page, 'Math.max(...seen) - Math.min(...seen)'), 'one height in each frame, to a dot').toBeLessThanOrEqual(1);
    await expect(more(page)).toBeFocused();
    expect(await lines(page).evaluateAll(all => all.map(l => /Line (\d+)/.exec(l.textContent!)![1]).join())).toBe(Array.from({ length: 47 }, (_, i) => i + 7).join());
    expect((await told(page))).toEqual([{ phase: 'more', id: 30, before: 13, after: 13, by: 'key' }, { phase: 'more', id: 30, before: 23, after: 23, by: 'key' }]);
  });
  test('at an end of the record that side does not grow, and with all of it there the button goes and the found line has the focus', async ({ page }) => {
    await open(page, 'line-in-place', { shadow, box: 'height: 420px', data: `{ ...(${'(() => { const L = Array.from({ length: 30 }, (_, i) => ({ who: "Rui", text: "Line " + i })); window.asked = []; return { id: 5, lines(id, b, a) { asked.push([b, a]); const from = Math.max(0, id - b), to = Math.min(L.length, id + a + 1); return { before: L.slice(from, id), line: L[id], after: L.slice(id + 1, to), first: from === 0, last: to === L.length }; } }; })()'}) }` });
    const was = await top(page);
    await more(page).focus(); await page.keyboard.press('Enter');
    await expect(said(page)).toHaveText('2 more before it, 10 more after it.');
    expect(await top(page)).toBeCloseTo(was, 0);
    await page.keyboard.press('Enter');
    await expect(said(page)).toHaveText('10 more after it.');
    await page.keyboard.press('Enter');
    await expect(said(page)).toHaveText('1 more after it. This is all of it.');
    await expect(more(page)).toBeHidden(); await expect(found(page)).toBeFocused();
    expect(await run(page, 'asked')).toEqual([[3, 3], [13, 13], [5, 23], [5, 33]]);
    await expect(lines(page)).toHaveCount(30);
  });
});

test('a line that is not there any more: one sentence and no button; another line shows again', async ({ page }) => {
  await open(page, 'line-in-place');
  await run(page, 'lib.fill(part, { ...DATA, id: 999 })');
  await expect(page.locator('[data-el="lines"]')).toHaveText('This line is not there any more.'); await expect(more(page)).toBeHidden(); await expect(said(page)).toHaveText('This line is not there any more.');
  await run(page, 'lib.fill(part, { ...DATA, id: 1 })');
  await expect(lines(page)).toHaveCount(5); await expect(more(page)).toBeVisible(); await expect(said(page)).toBeEmpty();
});
test('lines that come late: a second tap waits, an answer for another line is left away; what did not load can be asked again; the app can refuse', async ({ page }) => {
  await open(page, 'line-in-place', { data: "{ id: 5, lines(id, b, a) { return new Promise((ok, no) => { (window.doors ??= []).push({ ok: () => ok({ before: Array.from({ length: b }, (_, i) => ({ text: 'b' + (b - i) })), line: { text: 'line ' + id }, after: Array.from({ length: a }, (_, i) => ({ text: 'a' + i })) }), no: () => no(new Error()) }); }); } }" });
  await expect(page.locator('[data-part]')).toHaveAttribute('aria-busy', 'true');
  await run(page, 'doors[0].no()');
  await expect(page.locator('[data-el="lines"]')).toHaveText('It did not load. Try again.');
  await more(page).click(); await run(page, 'doors[1].ok()');
  await expect(lines(page)).toHaveCount(7);
  await more(page).click(); await more(page).click({ force: true });
  expect(await run(page, 'doors.length')).toBe(3);
  await run(page, 'doors[2].no()');
  await expect(said(page)).toHaveText('It did not load. Try again.'); await expect(lines(page)).toHaveCount(7);
  await expect(page.locator('[data-el="trouble"]'), 'for the eye too').toHaveText('It did not load. Try again.');
  await more(page).click();
  await run(page, 'lib.fill(part, { ...DATA, id: 8 })'); await run(page, 'doors[4].ok()'); await run(page, 'doors[3].ok()');
  await page.waitForTimeout(30);
  await expect(lines(page)).toHaveCount(7); await expect(found(page)).toHaveText('line 8');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
  await more(page).click(); expect(await run(page, 'doors.length')).toBe(5);
});
test('more is asked for and the line is gone meanwhile: the lines that a person reads stay, the button goes and the found line has the focus', async ({ page }) => {
  await open(page, 'line-in-place');
  await run(page, 'LOG[30] = null');
  await more(page).focus(); await page.keyboard.press('Enter');
  await expect(lines(page)).toHaveCount(7); await expect(page.locator('[data-el="trouble"]')).toHaveText('This line is not there any more.'); await expect(more(page)).toBeHidden(); await expect(found(page)).toBeFocused();
});
test('at 320 px and with long words nothing is wider than the page, no line is cut, and the button has 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'.repeat(3);
  await open(page, 'line-in-place', { data: `{ id: 1, lines: () => ({ before: [{ who: '${long}', text: '${long}' }], line: { when: '1931', text: '${long}\\n  ${long}' }, after: [] }) }` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('[data-el="lines"] *').evaluateAll(all => all.filter(e => e.getBoundingClientRect().right > 320.5).length)).toBe(0);
  expect((await more(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
test('a box that gets its size later has the found line in the middle then, and from right to left the line stands at the right', async ({ page }) => {
  await open(page, 'line-in-place', { box: 'height: 300px; display: none', css: 'html { direction: rtl; } [data-el="line"][aria-current]::before { background: red; }' });
  await run(page, "part.parentElement.style.display = 'block'");
  await expect.poll(() => found(page).evaluate(l => { const b = l.closest('[data-el="scroll"]')!.getBoundingClientRect(), r = l.getBoundingClientRect(); return Math.round(Math.abs(r.top + r.height / 2 - b.top - b.height / 2)); })).toBeLessThan(2);
  expect(await found(page).evaluate(l => [getComputedStyle(l, '::before').right, getComputedStyle(l, '::before').width, getComputedStyle(l).paddingRight])).toEqual(['0px', '12px', '23px']);
});
