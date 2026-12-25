// The look of a product against the pictures of design/approved/: the page of parts, made of front/ as it is now, and the screens of the app.
//   design/screens.config.mjs   export default screensConfig();
//   design/screens.spec.mjs     compareParts();  and  compareScreens({ base: 'dist', screens: { today: '/index.html' } });
// python3 <toolkit>/design/check.py screens makes the page and starts this. Pictures are made and compared in GitHub Actions only: fonts and drawing differ on each machine.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve } from '../verify/dist/index.js';
import { GRID, openParts, resize, TALL } from './parts.mjs';

export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'en-GB', timezoneId: 'UTC' };
export const THEMES = ['light', 'dark'];
export const WIDTHS = JSON.parse(readFileSync(new URL('contract.json', import.meta.url), 'utf8')).pictures;
export const SHOT = { animations: 'disabled', caret: 'hide', scale: 'device' };
export const partName = (width, mode) => `parts-${width}-${mode}.png`;
// A pixel differs when its colour is more than 1 % away (about 2 steps of 255 in grey), and no pixel may differ. README.md, "Tolerance", has the measurement.
export const TOLERANCE = { threshold: 0.01, maxDiffPixels: 0 };

// ms for one size of the window. Less than the 30 s of a test, or the test ends first and does not say why
const WAIT = 10_000;

const inCi = process.env.GITHUB_ACTIONS === 'true';

/** Fonts loaded and the screen as tall as the page, so that a bar at the foot is drawn once, at the foot. */
export async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await resize(page, PHONE.viewport, WAIT);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await resize(page, { width: PHONE.viewport.width, height }, WAIT);
  await page.evaluate(() => new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 250); }));
}

/** The Playwright config. Its folder is design/; the pictures are in approved/ beside it. */
export function screensConfig(c = {}) {
  const exe = process.env.VERIFY_CHROMIUM;
  return {
    testDir: '.', testMatch: 'screens.spec.mjs', outputDir: '../test-results/screens', fullyParallel: true, forbidOnly: inCi, retries: 0, reporter: 'list',
    // a missing picture is a failure; only --update-snapshots makes one
    updateSnapshots: 'none', snapshotPathTemplate: '{testDir}/approved/{arg}{ext}',
    expect: { toHaveScreenshot: { ...TOLERANCE, ...SHOT } },
    ...c, use: { ...PHONE, contextOptions: { reducedMotion: PHONE.reducedMotion }, ...(exe ? { launchOptions: { executablePath: exe } } : {}), ...c.use },
  };
}

/** Compared and made in GitHub Actions only. */
function guard(info) {
  if (!inCi && ['all', 'changed'].includes(info.config.updateSnapshots)) throw new Error('Pictures are made in GitHub Actions only: run the workflow design-baselines (design/README.md)');
  test.skip(!inCi, 'NOT COMPARED here: pictures are compared in GitHub Actions only');
}

/** Every part of front/, at three widths, light and dark. check.py makes the page and names it in DESIGN_PARTS. */
export function compareParts() {
  for (const width of WIDTHS) for (const mode of THEMES) test(`parts ${width} ${mode}`, async ({ page }, info) => {
    guard(info);
    if (!process.env.DESIGN_PARTS) throw new Error('start this with: python3 node_modules/toolkit/design/check.py screens');
    await openParts(page, process.env.DESIGN_PARTS, { mode, width, height: TALL, picture: 'parts', wait: WAIT });
    await expect(page.locator(GRID)).toHaveScreenshot(partName(width, mode));
  });
}

/** The screens of the app: one test per screen and theme. `ready(page, name)` brings the app to the approved content: a fixed date, fixed data. */
export function compareScreens({ base, screens, ready }) {
  let site;
  test.beforeAll(async () => { site = await serve(base); });
  test.afterAll(() => site?.close());
  for (const [name, path] of Object.entries(screens)) for (const theme of THEMES) {
    test(`${name} ${theme}`, async ({ page }, info) => {
      guard(info);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(site.origin + path);
      await ready?.(page, name);
      await settle(page);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}
