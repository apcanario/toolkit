// The screens of a product against design/approved/: one picture per screen and theme, at 390 px.
//   design/screens.config.mjs   export default screensConfig();
//   design/screens.spec.mjs     compareScreens({ base: 'dist', screens: { today: '/index.html#today' } });
// Pictures are made and compared in GitHub Actions only: fonts and drawing differ on each machine.
import { expect, test } from '@playwright/test';
import { serve } from '../verify/dist/index.js';

export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: 'en-GB', timezoneId: 'UTC' };
export const THEMES = ['light', 'dark'];
// A pixel differs when its colour is more than 1 % away (about 2 steps of 255 in grey), and no pixel may differ. README.md, "Tolerance", has the measurement.
export const TOLERANCE = { threshold: 0.01, maxDiffPixels: 0 };

const inCi = process.env.GITHUB_ACTIONS === 'true';

/** Fonts loaded and the screen as tall as the page, so that a bar at the foot is drawn once, at the foot. */
export async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.setViewportSize({ width: PHONE.viewport.width, height: PHONE.viewport.height });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: PHONE.viewport.width, height });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/** The Playwright config. Its folder is design/; the pictures are in approved/ beside it. */
export function screensConfig(c = {}) {
  const exe = process.env.VERIFY_CHROMIUM;
  return {
    testDir: '.', testMatch: 'screens.spec.mjs', outputDir: '../test-results/screens', fullyParallel: true, forbidOnly: inCi, retries: 0, reporter: 'list',
    // a missing picture is a failure; only --update-snapshots makes one
    updateSnapshots: 'none', snapshotPathTemplate: '{testDir}/approved/{arg}{ext}',
    expect: { toHaveScreenshot: { ...TOLERANCE, animations: 'disabled', caret: 'hide', scale: 'device' } },
    ...c, use: { ...PHONE, contextOptions: { reducedMotion: PHONE.reducedMotion }, ...(exe ? { launchOptions: { executablePath: exe } } : {}), ...c.use },
  };
}

/** One test per screen and theme. `ready(page, name)` brings the app to the approved content: a fixed date, fixed data. */
export function compareScreens({ base, screens, ready }) {
  let site;
  test.beforeAll(async () => { site = await serve(base); });
  test.afterAll(() => site?.close());
  for (const [name, path] of Object.entries(screens)) for (const theme of THEMES) {
    test(`${name} ${theme}`, async ({ page }, info) => {
      const writes = ['all', 'changed'].includes(info.config.updateSnapshots);
      if (!inCi && writes) throw new Error('Pictures are made in GitHub Actions only: run the workflow design-baselines (design/README.md)');
      test.skip(!inCi, 'NOT COMPARED here: pictures are compared in GitHub Actions only');
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(site.origin + path);
      await ready?.(page, name);
      await settle(page);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}
