import type { Page } from '@playwright/test';

/** Two frames that the browser did draw. On a busy machine a frame comes late, in WebKit on GitHub by more than 0.4 s: a time alone does not say that a change is seen, or that a finger reaches what came. */
export const drawn = (page: Page) => page.evaluate(() => new Promise<void>(done => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done))); }));
/** Wait `ms`, and then for the picture. For each look, touch or question after a change. Not where the time itself is what is asked (a stroke, a hold, a speed, the middle of a motion), and not where the test counts the frames that the page asks for. ../late.config.ts makes frames late on purpose. */
export const drawnAfter = async (page: Page, ms: number) => { await page.waitForTimeout(ms); await drawn(page); };
/** The tiles of the board that are far out of view wait for their look (board.js, `late`): this waits until none does. For a test that reads what nobody sees. */
export const allDressed = (page: Page) => page.waitForFunction(() => ![...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')].some(e => e.style.contentVisibility === 'hidden'));
/** All of the page painted anew, in one go. Chromium paints a part of it when that part changes, and the grain of a gradient or the edge of a round corner is then another by some steps of 255, so two pictures of one state differ by chance (docs/plans/train-9/grain.mjs). Before each of two pictures that must be the same to the last pixel. */
export const paintedWhole = async (page: Page) => {
  await page.evaluate(() => new Promise<void>(done => { const all = document.documentElement.style; all.display = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { all.display = ''; done(); })); }));
  await drawn(page);
};
/** All fonts of the page are loaded. A stand-in is a font of the machine, local(): it can be away, and WebKit says so as an error. Then nothing is missing, for the page takes the next one. */
export const fontsHere = async (page: Page) => { await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(e => { if (!f.family.includes('stand-in')) throw e; })))); };
