// Frames that come late on purpose, as on a busy machine: a test that waits for a time and not for a picture turns red. WebKit on GitHub is red by chance for that reason.
//   python3 gallery/board_build.py --one-file --files; cd ui && npx playwright test -c late.config.ts lib-pads --project chromium
// A frame is late as a whole, with all that waits for it: one of eight by 240 ms, and the first one of a page by 400. What measures a speed or counts frames is red here too, and is right.
import { chromium } from '@playwright/test';
import base from './playwright.config';

const late = () => {
  const raf = window.requestAnimationFrame.bind(window); let waits = new Map<number, FrameRequestCallback>(), id = 0, asked = false, first = true;
  const ask = () => { const to = performance.now() + (first ? 400 : Math.random() < 0.125 ? 240 : 0); first = false; asked = true;
    const go = (t: number) => { if (performance.now() < to) return void raf(go); asked = false; const all = waits; waits = new Map(); for (const [n, f] of all) if (!gone.delete(n)) try { f(t); } catch (e) { reportError(e); } }; raf(go); };
  const gone = new Set<number>();
  window.requestAnimationFrame = f => { waits.set(++id, f); if (!asked) ask(); return id; };
  window.cancelAnimationFrame = n => { if (!waits.delete(n) && n <= id) { gone.add(n); setTimeout(() => gone.delete(n)); } };
};
const launch = chromium.launch.bind(chromium);
chromium.launch = async options => {
  const browser = await launch(options), make = browser.newContext.bind(browser);
  browser.newContext = async options => { const context = await make(options); await context.addInitScript(late); return context; };
  return browser;
};
export default { ...base, testDir: 'tests' };
