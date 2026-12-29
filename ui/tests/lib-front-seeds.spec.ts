// What front.js of rstr throws (ui/fronts/rstr/front.js) never reaches a word: 200 seeds, the board and the instruments, light and dark. The rest of rstr: board-rstr.spec.ts.
// First: python3 ui/gallery/board_build.py --one-file --files
import { expect, test, type Page } from '@playwright/test';
import { drawnAfter } from './drawn';

test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });
const open = async (page: Page, more = '', mode = 'dark') => { await page.goto(`${FILE}?theme=rstr&mode=${mode}${more}`); await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(e => { if (!f.family.includes('stand-in')) throw e; /* a font of the machine, local(): it can be away, and WebKit says so as an error */ })))); };
// Each word lies on the machine. So its contrast, that the front check measures, is the one of each seed: in the box of a word no pixel changes with the seed.
for (const mode of ['light', 'dark']) for (const part of ['board', 'instruments, 1 of 6', 'instruments, 2 of 6', 'instruments, 3 of 6', 'instruments, 4 of 6', 'instruments, 5 of 6', 'instruments, 6 of 6'] as const) test(`${mode}, ${part}: over 200 seeds no pixel changes in the box of a word`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: part === 'board' ? 1500 : 6200 });
  await open(page, '&seed=1', mode);
  // the board has put its sheets for the last time: before that one of ours would go with the cut (settled() of board.js)
  await expect.poll(() => page.evaluate(() => { const root = document.getElementById('grid')!.shadowRoot!; return !root.querySelector('[data-look]') && root.adoptedStyleSheets.length; })).toBe(4); await drawnAfter(page, 300);
  if (part === 'board') { await page.evaluate(() => { const gone = new CSSStyleSheet(), root = document.getElementById('grid')!.shadowRoot!; gone.replaceSync('[data-board-plain], ::slotted(.played) { display: none !important; }'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, gone]; }); await page.setViewportSize({ width: 390, height: Math.ceil(await page.locator('#grid').evaluate(e => e.getBoundingClientRect().bottom + scrollY)) + 200 }); await drawnAfter(page, 600); }
  if (part !== 'board') { await page.locator('.played').first().evaluate(e => e.scrollIntoView()); await expect(page.locator('.played [data-cell="queued-switch"] .qs-key').first()).toBeVisible(); await drawnAfter(page, 600);
    // a tile with no print and no canvas is the same for each seed: without them the others are in one picture, a sixth of them in each test, for 200 pictures of all of them are too slow for one
    // hidden by a rule and not by `display` on the tile: the board writes that itself in each change of look, and a tile that comes back moves all that is under it
    const high = await page.locator('.played').evaluateAll((places, sixth) => { let n = 0; const gone = new CSSStyleSheet(); gone.replaceSync('[data-gone], [data-board-tiles], [data-board-name] { display: none !important; }'); for (const p of [document.getElementById('grid')!, ...places]) p.shadowRoot!.adoptedStyleSheets = [...p.shadowRoot!.adoptedStyleSheets, gone]; const own = places.flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).filter(d => d.shadowRoot); for (const d of own) if (!d.shadowRoot!.querySelector('[data-print], canvas') || n++ % 6 !== sixth) d.parentElement!.toggleAttribute('data-gone', true); return document.getElementById('grid')!.getBoundingClientRect().height; }, +part[13] - 1);
    await page.setViewportSize({ width: 390, height: Math.ceil(high) + 200 }); await page.locator('.played').first().evaluate(e => e.scrollIntoView()); await drawnAfter(page, 600); }
  await page.locator('#bar').evaluate(e => { e.style.visibility = 'hidden'; });
  const read = () => page.evaluate(where => {
    const hosts = where === 'board' ? [document.getElementById('grid')!] : [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).filter(d => d.shadowRoot), out: { name: string; x: number; y: number; w: number; h: number }[] = [];
    for (const host of hosts) for (const e of host.shadowRoot!.querySelectorAll('[data-el]')) { if (e.closest('dialog, [popover]') || ![...e.childNodes].some(n => n.nodeType === 3 && (n as Text).data.trim()) || !e.checkVisibility({ opacityProperty: true }) || e.getBoundingClientRect().width < 2) continue; /* one for the ear only */ const g = document.createRange(); for (const n of e.childNodes) if (n.nodeType === 3 && (n as Text).data.trim()) { g.selectNodeContents(n); const r = g.getBoundingClientRect(); out.push({ name: `${e.closest('[data-cell]')!.getAttribute('data-cell')} "${(n as Text).data.trim()}"`, x: Math.ceil(r.x), y: Math.ceil(r.y + r.height * .15), w: Math.floor(r.width) - 1, h: Math.floor(r.height * .7) }); } }
    return out;
  }, part);
  // two balls that have no place yet both show their words: the part says when they have it
  if (part !== 'board') await expect.poll(() => page.locator('.played [data-part="sphere-swap"]').evaluateAll(all => all.every(e => !e.checkVisibility() || e.hasAttribute('data-laid')))).toBe(true);
  // where the words are, when they stand still
  let words = await read(); await expect.poll(async () => { const was = JSON.stringify(words); words = await read(); return JSON.stringify(words) === was; }, { intervals: [300] }).toBe(true);
  // the six together have more than 25 too; a sixth with the ball and the lines of light has two
  expect(words.length).toBeGreaterThan(part === 'board' ? 25 : 1);
  expect(words.filter(w => w.y < 0 || w.y + w.h > page.viewportSize()!.height), 'all are in the picture').toEqual([]);
  // The first picture must have each word in it: a cold WebKit gives pictures in which a tile is not painted yet, and two of those are the same too. A box with no ink has one colour
  const empty = async () => page.evaluate(async ([shot, words]) => {
    const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
    return words.filter(w => { const { data } = c.getImageData(w.x, w.y, Math.max(1, w.w), Math.max(1, w.h)); let low = 765, high = 0; for (let k = 0; k < data.length; k += 4) { const v = data[k] + data[k + 1] + data[k + 2]; low = Math.min(low, v); high = Math.max(high, v); } return high - low < 90; }).map(w => w.name);
  }, [(await page.screenshot()).toString('base64'), words] as const);
  await expect.poll(empty, { message: 'words that are not in the picture', timeout: 20_000 }).toEqual([]);
  // 200 times: Chromium writes the same pixels into a larger file that is made three times as fast, and the caret and the letters are at rest here
  const cdp = page.context().browser()!.browserType().name() === 'chromium' ? await page.context().newCDPSession(page) : null;
  const shoot = async () => cdp ? (await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data : (await page.screenshot({ type: 'png' })).toString('base64');
  let first: string | null = null; const found = new Map<string, number>();
  for (let i = 1; i <= 200; i++) {
    // only what is in the picture gets the seed: the others would be drawn 200 times for nobody
    await page.evaluate(([seed, where]) => { for (const e of where === 'board' ? [document.getElementById('grid')!] : [...document.querySelectorAll('.played')].flatMap(p => [...p.shadowRoot!.querySelectorAll('div')]).filter(d => d.shadowRoot && d.checkVisibility())) (e as HTMLElement).dataset.seed = seed; }, [(Math.imul(i, 0x9E3779B1) >>> 0).toString(16), part] as const);
    const shot = await shoot();
    for (const name of await page.evaluate(async ([shot, words, keep]) => {
      const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
      const all = words.map(w => c.getImageData(w.x, w.y, Math.max(1, w.w), Math.max(1, w.h)).data), old = (window as any).firstWords;
      if (keep) { (window as any).firstWords = all; return []; }
      return words.filter((_, k) => all[k].some((v, j) => Math.abs(v - old[k][j]) > 2)).map(w => w.name);
    }, [shot, words, first === null] as const)) found.set(name, (found.get(name) ?? 0) + 1);
    first = 'kept';
  }
  expect(await read(), 'a word stands at another place than at the beginning: a tile moved, and the pixels say nothing').toEqual(words);
  // with the count: one that differs in nearly each seed says that the first picture was the wrong one
  expect([...found].map(([name, n]) => `${name}: ${n} of 199`)).toEqual([]);
});
