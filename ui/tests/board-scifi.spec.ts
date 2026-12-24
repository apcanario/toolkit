// The look scifi: what its reviewers found after all other tests were green (docs/plans/look-scifi/, 24 December 2026).
// First: python3 ui/gallery/board_build.py --one-file
import { expect, test, type Locator, type Page } from '@playwright/test';

const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href, MODES = ['light', 'dark'];
type Colour = number[];
const light = (c: Colour) => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a: Colour, b: Colour) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const inkOf = (el: Locator) => el.evaluate(e => getComputedStyle(e).color.match(/[\d.]+/g)!.slice(0, 3).map(Number));
/** The colour of one place in an element, in parts of its box. */
async function at(page: Page, el: Locator, x: number, y: number): Promise<Colour> {
  const shot = (await el.screenshot()).toString('base64');
  return page.evaluate(async ([shot, x, y]) => {
    const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d')!; c.drawImage(i, 0, 0);
    return [...c.getImageData(Math.floor(i.width * +x), Math.floor(i.height * +y), 1, 1).data].slice(0, 3);
  }, [shot, x, y]);
}
const open = async (page: Page, mode: string) => { await page.setViewportSize({ width: 390, height: 844 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`${FILE}?theme=scifi&mode=${mode}`); await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); };

for (const mode of MODES) {
  test(`${mode}: out of service: one can read the word, and what was on still differs from what was off`, async ({ page }) => {
    await open(page, mode);
    const [, repeat, later] = await page.locator('[data-cell="button"] button').all();
    await repeat.evaluate((e: HTMLButtonElement) => { e.disabled = true; });
    const [was, off] = [await at(page, repeat, .12, .3), await at(page, later, .12, .3)];
    expect(ratio(await inkOf(repeat), was), 'on, and out of service').toBeGreaterThan(3);
    expect(ratio(await inkOf(later), off), 'off, and out of service').toBeGreaterThan(3);
    expect(Math.max(...was.map((v, i) => Math.abs(v - off[i]))), 'they are the same').toBeGreaterThan(6);
  });

  test(`${mode}: white says "on": an action is clear glass, and a hand on it does not take its word away`, async ({ page }) => {
    await open(page, mode);
    const [start, repeat] = await page.locator('[data-cell="button"] button').all();
    expect(ratio(await at(page, start, .12, .5), await at(page, repeat, .12, .5)), 'Start looks as Repeat, which is on').toBeGreaterThan(1.15);
    await start.hover(); await page.mouse.down();
    expect(ratio(await inkOf(start), await at(page, start, .12, .5)), 'the word of a pressed button').toBeGreaterThan(4.5);
    await page.mouse.up();
  });

  test(`${mode}: a note that is held stays in front, and its name can be read in each frame`, async ({ page }) => {
    await open(page, mode);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const field = page.locator('[data-part="handpan"] [data-el="field"]').nth(2);
    await field.scrollIntoViewIfNeeded();
    const rest = await at(page, field, .5, .84), box = (await field.boundingBox())!;
    const cut = await field.evaluate(e => { const g = new OffscreenCanvas(1, 1).getContext('2d')!; g.fillStyle = getComputedStyle(e).getPropertyValue('--cut-far'); g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); });
    const watch = (ms: number) => field.evaluate((e, ms) => new Promise<{ t: number; seen: number; ink: number[] }[]>(done => {
      const from = performance.now(), all: { t: number; seen: number; ink: number[] }[] = [], lit = e.querySelector('.lit-of')!;
      const look = () => { const t = performance.now() - from; all.push({ t, seen: +getComputedStyle(lit).opacity, ink: getComputedStyle(e).color.match(/[\d.]+/g)!.slice(0, 3).map(Number) }); if (t < ms) requestAnimationFrame(look); else done(all); };
      look();
    }), ms);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const seen = watch(2600);
    await page.mouse.down(); await page.waitForTimeout(1500); await page.mouse.up();
    const frames = await seen;
    expect(Math.min(...frames.filter(f => f.t > 200 && f.t < 1400).map(f => f.seen)), 'the light of a held note').toBe(1);
    expect(frames.at(-1)!.seen, 'after the hand').toBe(0);
    for (const f of frames) if (f.seen) expect(ratio(f.ink, rest.map((v, i) => v * (1 - f.seen) + cut[i] * f.seen)), `the name at ${Math.round(f.t)} ms, light ${f.seen.toFixed(2)}`).toBeGreaterThan(4.5);
  });
}

test('the heads of the rows that open stay where they are, at each width', async ({ page }) => {
  for (const width of [360, 390, 1024, 1440]) {
    await open(page, 'light');
    await page.setViewportSize({ width, height: 900 });
    const heads = page.locator('[data-cell="disclosure"] summary'), places = () => heads.evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().top + scrollY)));
    await heads.first().scrollIntoViewIfNeeded();
    const were = await places();
    for (const n of [1, 0, 0, 1]) { await heads.nth(n).click(); expect(await places(), `${width} px, a tap on row ${n + 1}`).toEqual(were); }
  }
});
