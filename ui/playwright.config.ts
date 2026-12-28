// The behaviour tests: the kit (kit.spec.ts), the front check (front-check.spec.ts), the library (lib*.spec.ts) and the switchboard (swap*.spec.ts and board.spec.ts, after gallery/board_build.py --one-file --files).
// UI_WEBKIT=1 runs the library and the switchboard in WebKit too: `npx playwright install webkit` first. The rule pack on the gallery has its own config: gallery.config.ts.
import { defineConfig } from '@playwright/test';

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  testDir: 'tests', testMatch: process.env.SHARD ? /swap-probe\.spec\.ts$/ /* TEMPORARY, TK-31 */ : /(kit|(front-check|lib|swap|board)[\w-]*)\.spec\.ts$/, fullyParallel: true, forbidOnly: !!process.env.CI, reporter: 'list',
  projects: [
    { name: 'chromium', use: exe ? { launchOptions: { executablePath: exe } } : {} },
    ...process.env.UI_WEBKIT ? [{ name: 'webkit', testMatch: /(lib|swap|board)[\w-]*\.spec\.ts$/, use: { browserName: 'webkit' as const } }] : [],
  ],
});
