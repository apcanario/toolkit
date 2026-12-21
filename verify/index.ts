// The rule pack's entry: verifySite() in a spec file, verifyConfig() in playwright.config.ts.
import { fileURLToPath } from 'node:url';
import type { PlaywrightTestConfig } from '@playwright/test';

export { verifySite, checkPage, checkTheme, type Found } from './run.ts';
export { resolveConfig, RULE_NAMES, DEFAULTS, type SiteConfig, type Rule, type Thresholds } from './config.ts';
export { RULES } from './rules/index.ts';
export { serve } from './serve.ts';

/** A Playwright config for the pack: list, HTML and verify-report.json reporters; VERIFY_CHROMIUM picks a browser. */
export function verifyConfig(c: PlaywrightTestConfig = {}, outputFile = 'verify-report.json'): PlaywrightTestConfig {
  const exe = process.env.VERIFY_CHROMIUM;
  return {
    fullyParallel: true, forbidOnly: !!process.env.CI, retries: 0,
    reporter: [['list'], ['html', { open: 'never' }], [fileURLToPath(new URL('./reporter.ts', import.meta.url)), { outputFile }]],
    ...c,
    use: { ...(exe ? { launchOptions: { executablePath: exe } } : {}), ...c.use },
  };
}
