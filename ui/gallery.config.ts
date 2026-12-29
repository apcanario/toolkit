// The rule pack of verify/ on each page of the gallery: cd ui && npx playwright test -c gallery.config.ts
import { verifyConfig } from '../verify/dist/index.js';

// compare.html holds every system, at five widths, by both theme paths: more than the default 30 s
export default verifyConfig({ timeout: 120_000, ...process.env.CI ? { workers: 3 } : {}, testDir: 'tests', testMatch: 'gallery.site.ts' });
