// What front.js of rstr throws (ui/fronts/rstr/front.js) never reaches a word: 200 seeds, the board and the instruments, light and dark. The rest of rstr: board-rstr.spec.ts.
// First: python3 ui/gallery/board_build.py --one-file --files
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });
const open = async (page: Page, more = '', mode = 'dark') => { await page.goto(`${FILE}?theme=rstr&mode=${mode}${more}`); await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); };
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
  // each tile is dressed when it comes into view, in its own time: the first picture is one that stands still
  let was = Buffer.alloc(0); await expect.poll(async () => { const now = await page.screenshot(), same = now.equals(was); was = now; return same; }, { intervals: [400], timeout: 15_000 }).toBe(true);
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
