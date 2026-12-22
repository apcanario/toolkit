// The kit's behaviour tests (tests/*.spec.ts). The rule pack on the gallery has its own config: gallery.config.ts.
import { defineConfig } from '@playwright/test';

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  testDir: 'tests', testMatch: /kit\.spec\.ts$/, fullyParallel: true, forbidOnly: !!process.env.CI, reporter: 'list',
  use: exe ? { launchOptions: { executablePath: exe } } : {},
});
