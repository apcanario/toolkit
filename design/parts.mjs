// Opens the page of parts (front.py, page()) in one look and one mode, and waits until it stands still.
import { pathToFileURL } from 'node:url';

export const GRID = '#grid';
/** The height of the window for a picture of the whole grid: a wide board grows with the window up to an end of its own, a phone has a fixed one. */
export const TALL = 1600;

/** Another size of the window, in `wait` ms or an error: Playwright waits for the answer of the browser with no limit. */
export async function resize(page, size, wait = 30_000) {
  let late;
  try { await Promise.race([page.setViewportSize(size), new Promise((_, no) => { late = setTimeout(no, wait, new Error(`the browser gave no answer to a window of ${size.width} by ${size.height} px in ${wait / 1000} s`)); })]); } finally { clearTimeout(late); }
}

/** picture: '' (as a person sees it), 'named' (the parts and their names) or 'parts' (the parts alone). wait: see resize(). */
export async function openParts(page, file, { look, mode = 'light', width = 390, height = 844, picture = '', wait } = {}) {
  await resize(page, { width, height }, wait);
  await page.goto(`${pathToFileURL(file)}?${new URLSearchParams({ ...look && { theme: look }, mode })}`);
  if (picture) await page.evaluate(p => { document.documentElement.dataset.picture = p; }, picture);
  await page.evaluate(async () => {
    // two frames, or a quarter of a second: evaluate() has no time limit
    const two = () => new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 250); }), root = document.getElementById('grid').shadowRoot;
    // a tile out of sight has no layout, and what is measured here is all of them
    const all = new CSSStyleSheet();
    all.replaceSync('[data-item] { content-visibility: visible !important; }');
    // the board draws each other look one time on a hidden copy: it is gone when all is quiet
    await Promise.all([...document.fonts].map(f => f.load().catch(() => {})));
    const until = performance.now() + 60_000;
    for (let quiet = 0; quiet < 3;) { if (performance.now() > until) throw new Error('the board still draws its other looks after a minute'); await two(); quiet = document.querySelector('body > div[aria-hidden="true"]') ? 0 : quiet + 1; }
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, all];
    await two();
  });
}

/** Opens the sheet or the note of the look, as a tap does, and waits for the end of its motion. */
export async function openLayer(page, part) {
  await page.evaluate(async name => {
    const root = document.getElementById('grid').shadowRoot, layer = root.querySelector(name === 'sheet' ? 'dialog' : '[popover]');
    root.querySelector(name === 'sheet' ? '[data-opens]' : '[data-toasts]').click();
    root.activeElement?.blur();
    await new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 250); });
    await Promise.race([new Promise(r => setTimeout(r, 5000)), Promise.allSettled(layer.getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished))]);
  }, part);
}
