// The picture dictionary of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, SIGNS, told } from './book-page';
import { drawnAfter } from './drawn';

const PHONE = { width: 390, height: 844 }, BOX = 'height: 460px';
const search = (page: Page) => page.locator('[data-el="search"]'), left = (page: Page) => page.locator('[data-el="left"]'), sign = (page: Page, id: string) => page.locator(`[data-sign="${id}"]`);
const large = (page: Page) => page.locator('dialog'), name = (page: Page) => page.locator('[data-el="about"] [data-name]'), before = (page: Page) => page.locator('[data-el="before"]'), after = (page: Page) => page.locator('[data-el="after"]');
const shown = (page: Page) => page.locator('[data-sign]').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => (e as HTMLElement).dataset.sign));
let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); await page.setViewportSize(PHONE); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('each sign is a button with its picture and its name; how many pictures it has is a dot for each, and is said', async ({ page }) => {
    await open(page, 'picture-dictionary', { shadow, box: BOX });
    await expect(left(page)).toHaveText('15 signs');
    expect(await page.locator('[data-heading]').allTextContents()).toEqual(['The way', 'Water', 'Night']);
    await expect(page.getByRole('button', { name: 'Way 1', exact: true })).toHaveCount(1);
    await expect(sign(page, 'help').locator('[data-steps] > i')).toHaveCount(3); await expect(page.getByRole('button', { name: '3 pictures Help' })).toHaveCount(1);
    await expect(sign(page, 'drink').locator('[data-steps]')).toHaveCount(0);
  });
  test('a tap opens the large view: next goes on over the groups, back at the left of it; at an end the button is off and keeps the focus; closed, the focus is on the sign that one saw last, and that one is in view', async ({ page }) => {
    await open(page, 'picture-dictionary', { shadow, box: BOX });
    await sign(page, 'way0').click();
    await expect(large(page)).toBeVisible(); await expect(large(page)).toHaveAttribute('aria-label', 'Way 1');
    await expect(page.locator('[data-el="about"]')).toContainText('1 of 15'); await expect(before(page)).toHaveAttribute('aria-disabled', 'true');
    expect(await focused(page)).toBe('Close');
    const [b, a] = [await before(page).boundingBox(), await after(page).boundingBox()];
    expect(b!.x + b!.width).toBeLessThanOrEqual(a!.x);
    const picture = await page.locator('[data-el="stage"]').boundingBox();
    for (let i = 0; i < 14; i++) await after(page).click();
    await expect(name(page)).toHaveText('Help'); await expect(after(page)).toHaveAttribute('aria-disabled', 'true'); expect(await focused(page)).toBe('Next');
    expect(await after(page).boundingBox(), 'the button did not move').toEqual(a); expect(await page.locator('[data-el="stage"]').boundingBox()).toEqual(picture);
    expect(await page.locator('[data-el="stage"] img').evaluateAll(all => all.map(i => (i as HTMLImageElement).alt))).toEqual(['Picture 1 of 3. A lamp goes round', 'Picture 2 of 3', 'Picture 3 of 3']);
    expect(await page.locator('[data-el="stage"] [data-number]').allTextContents()).toEqual(['1', '2', '3']);
    const seen = () => page.locator('[data-el="stage"] img').evaluateAll(all => all.map(i => { const r = i.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; })), high = await seen();
    expect([new Set(high.map(p => p[0])).size, high.map(p => p[1])], 'square pictures on a phone: one under the other').toEqual([1, high.map(p => p[1]).sort((x, y) => x - y)]);
    await page.setViewportSize({ width: 1000, height: 800 }); const wide = await seen(); expect([new Set(wide.map(p => p[1])).size, wide.map(p => p[0])], 'on a desk: side by side, the first at the left').toEqual([1, wide.map(p => p[0]).sort((x, y) => x - y)]);
    await page.setViewportSize(PHONE);
    await after(page).click({ force: true }); await expect(name(page)).toHaveText('Help');
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(large(page)).toBeHidden(); await expect.poll(() => focused(page)).toContain('Help'); await expect(sign(page, 'help')).toBeInViewport({ ratio: 0.9 });
    const all = await told(page);
    expect(all[0]).toEqual({ phase: 'open', id: 'way0', at: 1, of: 15, by: 'hand' }); expect(all.at(-1)).toEqual({ phase: 'close', id: 'help' });
  });
  test('a search looks in names, meanings and in what one sees; the large view goes through what is left; nothing found is said', async ({ page }) => {
    await open(page, 'picture-dictionary', { shadow, box: BOX });
    await search(page).fill('cross'); await expect(left(page)).toHaveText('1 of 15 signs'); expect(await shown(page)).toEqual(['way3']);
    await search(page).fill('lamp'); await expect(left(page)).toHaveText('2 of 15 signs'); expect(await shown(page)).toEqual(['come', 'help']);
    await sign(page, 'come').click(); await expect(page.locator('[data-el="about"]')).toContainText('1 of 2');
    await after(page).click(); await expect(name(page)).toHaveText('Help'); await expect(after(page)).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Escape'); await expect(large(page)).toBeHidden();
    await search(page).fill('deepwater'); await expect(left(page)).toHaveText('1 of 15 signs'); await expect(page.locator('mark')).toHaveText('Deep-water');
    await search(page).fill('giraffe'); await expect(left(page)).toHaveText('Nothing for “giraffe”');
    await page.getByRole('button', { name: 'Show all 15 signs' }).click(); expect((await shown(page)).length).toBe(15);
  });
  test('a finger to the left brings the next one, to the right the one before; a short way, a way down and a second finger bring nothing', async ({ page }) => {
    await open(page, 'picture-dictionary', { shadow, box: BOX });
    await sign(page, 'way1').click();
    const drag = async (dx: number, dy = 0, two = false) => { await page.locator('[data-el="stage"]').evaluate((s, [dx, dy, two]) => {
      const r = s.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, send = (type: string, x: number, y: number, id = 7) => s.firstElementChild!.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: id, pointerType: 'touch', isPrimary: id === 7, clientX: x, clientY: y }));
      send('pointerdown', x, y); if (two) send('pointerdown', x + 40, y, 8);
      for (let i = 1; i <= 5; i++) send('pointermove', x + (dx as number) * i / 5, y + (dy as number) * i / 5);
      send('pointerup', x + (dx as number), y + (dy as number));
    }, [dx, dy, two] as const); return name(page).textContent(); };
    expect(await drag(-90)).toBe('Way 3'); expect(await drag(120, 30)).toBe('Way 2'); expect(await drag(-30)).toBe('Way 2'); expect(await drag(-90, 120)).toBe('Way 2'); expect(await drag(-120, 0, true)).toBe('Way 2');
    expect(await page.locator('[data-el="stage"]').evaluate(s => (s as HTMLElement).style.getPropertyValue('--drag'))).toBe('');
  });
});

test('with keys: arrows go over the pictures as one sees them, Enter opens, arrows go on in the large view, Escape closes', async ({ page }) => {
  await open(page, 'picture-dictionary', { box: BOX });
  const columns = await page.locator('[data-section="way"] [data-sign]').evaluateAll(all => new Set(all.map(b => Math.round(b.getBoundingClientRect().x))).size);
  expect(columns).toBe(3);
  await sign(page, 'way1').focus();
  await page.keyboard.press('ArrowDown'); expect(await focused(page)).toBe('Way 5');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); expect(await focused(page), 'the last line is shorter').toBe('Way 11');
  await page.keyboard.press('ArrowDown'); expect(await focused(page), 'over to the next group').toBe('Deep-water');
  await page.keyboard.press('ArrowUp'); expect(await focused(page)).toBe('Way 11');
  await page.keyboard.press('End'); expect(await focused(page)).toContain('Help'); await expect(sign(page, 'help')).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press('Home'); await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
  await expect(name(page)).toHaveText('Way 2');
  await page.keyboard.press('Escape'); await expect.poll(() => focused(page)).toBe('Way 2');
  expect((await told(page)).filter(t => t.phase === 'open').every(t => t.by === 'key')).toBe(true);
});
test('a tap on a group goes there; a picture that does not come leaves its place and its name', async ({ page }) => {
  await open(page, 'picture-dictionary', { box: BOX, data: { ...SIGNS, signs: SIGNS.signs.map((s, i) => i ? s : { ...s, pictures: ['http://book.test/pictures/gone.svg'] }) } });
  await expect(page.locator('[data-sign="way0"] img')).toHaveAttribute('data-gone', '');
  const [a, b] = await Promise.all(['way0', 'way1'].map(id => page.locator(`[data-sign="${id}"] [data-plate]`).boundingBox()));
  expect([a!.width, a!.height]).toEqual([b!.width, b!.height]); expect(Math.abs(a!.width - a!.height)).toBeLessThan(1);
  await page.locator('[data-to="water"]').click(); expect(await focused(page)).toBe('Water');
});
test('the app: it refuses, it opens a sign that an address names, and new data in another language keep the sign that is open; data that do not fit are named', async ({ page }) => {
  await open(page, 'picture-dictionary', { box: BOX });
  expect(await run(page, "lib.show(part, 'deep')")).toBe(true); await expect(name(page)).toHaveText('Deep-water'); expect(await told(page)).toEqual([]);
  await run(page, "lib.fill(part, { ...DATA, lang: 'pt', signs: DATA.signs.map(s => ({ ...s, name: s.name + ' PT' })), words: { after: 'Seguinte', left: { other: '{n} sinais' } } })");
  await expect(name(page)).toHaveText('Deep-water PT'); await expect(large(page)).toBeVisible(); await expect(after(page)).toHaveText('Seguinte');
  await page.keyboard.press('Escape');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
  await sign(page, 'way0').click(); await expect(large(page)).toBeHidden();
  for (const [data, say] of [["{ signs: [{ id: 'a', name: 'A' }] }", 'has no picture'], ["{ groups: [{ id: 'g', name: 'G' }], signs: [{ name: 'A', group: 'x', pictures: ['a.svg'] }] }", 'is in the group "x"']]) expect(await run(page, `(() => { try { lib.fill(part, ${data}); } catch (e) { return e.message; } })()`)).toContain(say);
});
test('no picture is loaded before it comes near, and the next one is there before the tap', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { if (r.url().includes('/pictures/')) asked.push(r.url().match(/(\w+)\.svg/)![1]); });
  const many = { groups: [{ id: 'g', name: 'All' }], signs: Array.from({ length: 300 }, (_, i) => ({ id: `s${i}`, name: `Sign ${i}`, group: 'g', pictures: [`http://book.test/pictures/${i}.svg`] })) };
  await open(page, 'picture-dictionary', { box: BOX, data: many });
  await drawnAfter(page, 300);
  expect(asked.length).toBeLessThan(150);
  await run(page, "lib.show(part, 's200')"); await expect.poll(() => asked.includes('201') && asked.includes('199')).toBe(true);
});
test('at 320 px and with long words nothing is wider than the page, each target has 44 px or more; on a phone on its side the picture keeps half of the screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const long = 'Donaudampfschifffahrtsgesellschaft';
  await open(page, 'picture-dictionary', { data: { ...SIGNS, signs: SIGNS.signs.map(s => ({ ...s, name: s.name + long, meaning: `${long} `.repeat(12) })) } });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await sign(page, 'help').click();
  expect(await page.locator('dialog button').evaluateAll(all => all.map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44 || r.right > 320 || r.bottom > 568).length)).toBe(0);
  expect(await page.locator('[data-el="stage"]').evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThan(150);
  await page.setViewportSize({ width: 740, height: 360 });
  const stage = (await page.locator('[data-el="stage"]').boundingBox())!, foot = (await page.locator('[data-el="foot"]').boundingBox())!;
  expect(stage.height).toBeGreaterThan(300); expect(foot.x).toBeGreaterThanOrEqual(stage.x + stage.width - 1);
});

test.describe('a throw', () => {
  test.use({ hasTouch: true });
  test('after a quick swipe over the large picture the next tap on a button counts', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium takes real touches from a test');
    await open(page, 'picture-dictionary', { box: BOX });
    // a machine that has much to do, as in the test "a throw" of lib-steps.spec.ts
    await run(page, '(() => { setInterval(() => { const t = performance.now(); while (performance.now() - t < 12); }, 25); return 1; })()');
    await sign(page, 'way1').click();
    const cdp = await page.context().newCDPSession(page), at = await page.locator('[data-el="stage"]').evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width * 0.8, y: r.y + r.height / 2 }; }), back = (await before(page).boundingBox())!;
    const touch = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y!, id: 1 }] });
    for (let i = 1; i <= 8; i++) {
      await touch('touchStart', at.x, at.y); await touch('touchMove', at.x - 90, at.y - 6); await touch('touchMove', at.x - 180, at.y - 12); await touch('touchEnd');
      await expect(name(page), `swipe ${i}`).toHaveText('Way 3');
      await touch('touchStart', back.x + back.width / 2, back.y + back.height / 2); await touch('touchEnd');
      await expect(name(page), `the tap after swipe ${i}`).toHaveText('Way 2', { timeout: 1500 });
    }
  });
});

test('in a page that keeps html still and scrolls its body: with the arrows a small picture comes into view, down and up again', async ({ page }) => {
  await open(page, 'picture-dictionary', { css: 'html { height: 100%; overflow: hidden } body { height: 100%; overflow: auto }' });
  await page.setViewportSize({ width: 390, height: 420 });
  const inView = () => page.evaluate(() => { const { root, part } = window as any, r = root.activeElement.getBoundingClientRect(), head = part.querySelector('[data-el="head"]').getBoundingClientRect(); return [r.top >= head.bottom - 1, r.bottom <= innerHeight + 1]; });
  await page.locator('[data-el="list"] button').first().focus();
  await page.keyboard.press('End');
  expect(await inView(), 'the last one').toEqual([true, true]);
  expect(await page.evaluate(() => document.body.scrollTop)).toBeGreaterThan(100);
  await page.keyboard.press('Home');
  expect(await inView(), 'the first one').toEqual([true, true]);
});
