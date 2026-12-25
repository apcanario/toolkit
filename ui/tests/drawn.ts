import type { Page } from '@playwright/test';

/** Two frames that the browser did draw. On a busy machine a frame comes late, in WebKit on GitHub by more than 0.4 s: a time alone does not say that a change is seen, or that a finger reaches what came. */
export const drawn = (page: Page) => page.evaluate(() => new Promise<void>(done => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done))); }));
/** Wait `ms`, and then for the picture. For each look, touch or question after a change. Not where the time itself is what is asked (a stroke, a hold, a speed, the middle of a motion), and not where the test counts the frames that the page asks for. ../late.config.ts makes frames late on purpose. */
export const drawnAfter = async (page: Page, ms: number) => { await page.waitForTimeout(ms); await drawn(page); };
