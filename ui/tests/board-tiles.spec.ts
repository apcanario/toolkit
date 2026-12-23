// What the review of the live site saw on tiles of the board: a bird that is cut, a number under a carving, and a page that is not still after its load.
// First: python3 ui/gallery/board_build.py --one-file
import { expect, test, type Page } from '@playwright/test';

const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
// the board at the sizes of a window that give the lowest tiles, and one of each number of columns
const WINDOWS = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 760], [1440, 900], [1700, 900], [1920, 1080]];

test('eightbit: the gull stands whole on its boxes, at each size of the window, and beside the letter that it takes', async ({ page }) => {
  await page.goto(`${FILE}?theme=eightbit&mode=light`);
  for (const [width, height] of WINDOWS) {
    await page.setViewportSize({ width, height });
    const gull = await page.locator('#grid [data-cell="toast"]').evaluate(cell => {
      const of = (s: string) => cell.querySelector(s)!.getBoundingClientRect(), t = cell.getBoundingClientRect(), g = of('.gull'), due = of('.box.due');
      return { over: g.top - t.top, stands: Math.abs(g.bottom - of('.post').top), left: g.left - t.left, right: t.right - g.right, far: Math.abs(g.left - due.left), first: due.top - t.top };
    });
    expect(gull.over, `${width} x ${height}: the head of the gull`).toBeGreaterThanOrEqual(0);
    expect(gull.stands, `${width} x ${height}: on the boxes`).toBeLessThan(1);
    expect(Math.min(gull.left, gull.right, gull.first), `${width} x ${height}: in the tile`).toBeGreaterThan(0);
    expect(gull.far, `${width} x ${height}: at the letter`).toBeLessThan(80);
  }
});

test('fantasy: the number of the slider is over the carving, not under it, at each size of the window', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await page.goto(`${FILE}?theme=fantasy&mode=${mode}`);
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      const found = await page.locator('#grid [data-cell="slider"]').evaluate(cell => { const of = (s: string) => cell.querySelector(s)!.getBoundingClientRect(), shore = of('.shore'); return { gap: shore.top - of('.big').bottom, high: shore.height }; });
      expect(found.gap, `${mode}, ${width} x ${height}: between the number and the carving`).toBeGreaterThanOrEqual(0);
      expect(found.high, `${mode}, ${width} x ${height}: the carving is still a carving`).toBeGreaterThanOrEqual(48);
    }
  }
});

// The rule `motion` of verify/ takes two pictures 600 ms apart of a page that asks for less motion, and they must be the same to the last pixel.
const still = async (page: Page, times: number, wait: number) => { const all: Buffer[] = []; for (let i = 0; i < times; i++) { all.push(await page.screenshot()); await page.waitForTimeout(wait); } return all.slice(1).map((shot, i) => shot.equals(all[i])); };
for (const mode of ['dark', 'light'] as const) test(`esc, ${mode}, less motion: the screen is the same in two pictures, also when the text caret goes`, async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the repaint of a part of a tile is of Chromium');
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: mode });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${FILE}?theme=esc`);
  // the first pictures of the other looks are made on a copy: that has a test of its own
  await page.waitForFunction(() => !document.querySelector('body > div[inert]') && performance.now() > 1500);
  await expect.poll(() => page.evaluate(() => document.getElementById('grid')!.shadowRoot!.getAnimations().length)).toBe(0);
  expect(await still(page, 3, 600)).toEqual([true, true]);
});
test('while the board draws the other looks on a copy, the page does not change', async ({ page }) => {
  await page.addInitScript(() => {
    // the page is held with the copy in it, for two pictures: with it and without it. Not in its first frames, for they are of the page itself
    const w = window as any, append = Element.prototype.append, frame = window.requestAnimationFrame;
    let n = 0;
    Element.prototype.append = function (...a: any[]) {
      append.apply(this, a);
      if (this !== document.body || !(a[0] as HTMLElement)?.inert) return;
      w.copy = a[0];
      window.requestAnimationFrame = f => { if (++n < 8) return frame.call(window, f); w.held = true; return 0; };
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${FILE}?theme=esc`);
  await page.waitForFunction(() => (window as any).held, null, { polling: 50 });
  expect(await page.evaluate(() => (window as any).copy.isConnected), 'the copy is in the page').toBe(true);
  // the page is at rest with the copy in it: two pictures are the same
  let over = await page.screenshot();
  await expect.poll(async () => { const was = over; over = await page.screenshot(); return was.equals(over); }).toBe(true);
  await page.evaluate(() => { (window as any).copy.style.display = 'none'; });
  const without = await page.screenshot();
  expect(over.equals(without), 'the copy is seen').toBe(true);
});
