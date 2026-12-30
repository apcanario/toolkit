// Room for the words in the view of one part (words.ts says what is asked). On the board itself it is asked on the page that each width is asked on: swap-layout.spec.ts.
import { expect, test } from '@playwright/test';
import { FEW, LOOKS, MODES, PARTS } from './looks';
import { MORE, ROOM, read, settle } from './words';

test.describe.configure({ timeout: 90_000 });
// the view of one part, at a phone, where four tiles stand beside each other and each is narrow, and at a wide screen, in the same way
for (const mode of MODES) test(`room for the words in the view of one part, ${mode}, at 390, 1000 and 1440 px`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const faults: string[] = [];
  for (const [n, part] of PARTS.entries()) for (const [i, width] of (n % 2 ? [390, 1000, 1440] : [1440, 1000, 390]).entries()) {
    await page.setViewportSize({ width, height: 900 });
    if (!i) { await page.goto(`${FEW}?part=${part}&mode=${mode}`); await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length); }
    await settle(page);
    faults.push(...(await page.evaluate(read, { look: '', room: ROOM, more: MORE, view: true })).map(f => `${f} (${mode}, ${width} px)`));
  }
  expect(faults).toEqual([]);
});
