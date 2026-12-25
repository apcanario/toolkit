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

test('fantasy: the number and the name of the slider are over the cut, and the grip and the scale are in the tile, at each size of the window', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await page.goto(`${FILE}?theme=fantasy&mode=${mode}`);
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      const found = await page.locator('#grid [data-cell="slider"]').evaluate(cell => {
        const of = (s: string) => cell.querySelector(s)!.getBoundingClientRect(), tile = of('.block'), grip = of('.grip'), number = of('.big'), name = of('label');
        return { number: grip.top - number.bottom, name: grip.top - name.bottom, head: Math.min(number.top, name.top) - tile.top, foot: tile.bottom - Math.max(grip.bottom, of('.scale').bottom), apart: Math.max(number.top - name.bottom, number.left - name.right) };
      });
      expect(Math.min(found.number, found.name), `${mode}, ${width} x ${height}: between the words and the grip`).toBeGreaterThanOrEqual(0);
      expect(Math.min(found.head, found.foot), `${mode}, ${width} x ${height}: in the tile`).toBeGreaterThan(0);
      expect(found.apart, `${mode}, ${width} x ${height}: the number does not lie over the name`).toBeGreaterThanOrEqual(0);
    }
  }
});

test('scifi: the number of the slider does not lie over its name, at each size of the window', async ({ page }) => {
  await page.goto(`${FILE}?theme=scifi&mode=light`);
  for (const [width, height] of [...WINDOWS, [1280, 900], [1600, 900]]) {
    await page.setViewportSize({ width, height });
    const found = await page.locator('#grid [data-cell="slider"]').evaluate(cell => { const of = (s: string) => cell.querySelector(s)!.getBoundingClientRect(), number = of('.figure'), name = of('.what'); return { apart: number.top - name.bottom, line: of('.level').top - number.bottom, high: number.height }; });
    expect(found.apart, `${width} x ${height}: under the name`).toBeGreaterThanOrEqual(0);
    expect(found.line, `${width} x ${height}: on its line`).toBeGreaterThanOrEqual(0);
    expect(found.high, `${width} x ${height}: a large number`).toBeGreaterThan(38);
  }
});

for (const mode of ['dark', 'light'] as const) for (const [width, height] of [[360, 780], [390, 844], [1440, 900]]) test(`fantasy: the serpent of the handpan lies over no word of a field, ${mode}, ${width} px`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width, height });
  await page.goto(`${FILE}?theme=fantasy&mode=${mode}`);
  const pan = page.locator('.played [data-cell="handpan"]');
  await pan.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await expect(pan.locator('.adder')).toBeAttached();
  await page.evaluate(() => { document.getElementById('bar')!.style.visibility = 'hidden'; return document.fonts.ready; });
  // where the letters are: the range of the text and not its line, which is higher than they are. Then the ground at that place with the serpent and with none
  const words = await pan.locator('.name-of').evaluateAll(all => all.map(e => { const o = [...e.querySelectorAll('[data-el]')].map(s => { const r = s.getBoundingClientRect(), k = r.height * 0.2; return { x: r.x, y: r.y + k, right: r.right, foot: r.bottom - k }; }), x = Math.min(...o.map(r => r.x)), y = Math.min(...o.map(r => r.y)); return { name: e.textContent, x, y, width: Math.max(...o.map(r => r.right)) - x, height: Math.max(...o.map(r => r.foot)) - y }; }));
  expect(words.length).toBe(9);
  await pan.locator('.name-of').evaluateAll(all => { for (const e of all) (e as HTMLElement).style.visibility = 'hidden'; });
  const shots = async () => { const out: string[] = []; for (const { x, y, width, height } of words) out.push((await page.screenshot({ clip: { x, y, width, height }, scale: 'css' })).toString('base64')); return out; };
  const over = await shots();
  await pan.locator('.adder').evaluate(e => { (e as HTMLElement).style.visibility = 'hidden'; });
  const bare = await shots();
  const share = await page.evaluate(async pairs => { const of = async (s: string) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const g = new OffscreenCanvas(i.width, i.height).getContext('2d')!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }; const out: number[] = []; for (const [a, b] of pairs) { const p = await of(a), q = await of(b); let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 48) n++; out.push(n / (p.length / 4)); } return out; }, over.map((s, i) => [s, bare[i]]));
  expect(words.flatMap((w, i) => share[i] > 0 ? [`${w.name} ${(share[i] * 100).toFixed(1)} %`] : []), `${mode}, ${width} px`).toEqual([]);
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
    w.frame = (f: FrameRequestCallback) => frame.call(window, f);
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
  // each picture is of a page that was painted whole. The frames of the page are held, so its own way to ask for one is used
  const painted = () => page.evaluate(async () => { const all = document.documentElement.style, next = () => new Promise(done => (window as any).frame(done)); all.display = 'none'; await next(); await next(); all.display = ''; await next(); await next(); });
  // at rest: two pictures are the same
  const rest = async () => { await painted(); let shot = await page.screenshot(); await expect.poll(async () => { const was = shot; shot = await page.screenshot(); return was.equals(shot); }).toBe(true); return shot; };
  const over = await rest();
  await page.evaluate(() => { (window as any).copy.style.display = 'none'; });
  const without = await rest();
  expect(over.equals(without), 'the copy is seen').toBe(true);
});

test('the ring of the focus is whole round the name of a tile and round a name in the bar, on all four sides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${FILE}?theme=esc`);
    await page.keyboard.press('Tab');
    for (const [where, off] of [['#grid > .cap .name', -1], ['#grid .played .name', -1], ['#themes .switch', 3]] as const) {
      const name = page.locator(where).first(), word = () => name.evaluate(n => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().x; });
      await name.scrollIntoViewIfNeeded();
      const was = await word();
      await name.focus();
      await page.keyboard.press('Shift');
      expect(Math.abs(await word() - was), `${where}: the word does not move`).toBeLessThan(0.6);
      const r = (await name.boundingBox())!, shot = (await page.screenshot()).toString('base64');
      const ink = await name.evaluate(n => getComputedStyle(n).outlineColor.match(/\d+/g)!.map(Number)), ring = await page.evaluate(async ([shot, x, y, w, h, off, ink]) => {
        const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
        const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0);
        return [[x - off, y + h / 2], [x + w + off, y + h / 2], [x + w / 2, y - off], [x + w / 2, y + h + off]].map(([a, b]) => { const d = c.getImageData(Math.floor(a), Math.floor(b), 1, 1).data; return ink.every((v, k) => Math.abs(v - d[k]) < 40); });
      }, [shot, r.x, r.y, r.width, r.height, off, ink] as const);
      expect(ring, `${where} at ${width} px: left, right, top, foot`).toEqual([true, true, true, true]);
    }
  }
});
