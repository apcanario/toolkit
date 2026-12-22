// The rule pack of verify/ on the gallery that new-system.py writes, at the five default widths, as ui/gallery.config.ts does.
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyConfig } from '../verify/dist/index.js';

const reporter = fileURLToPath(new URL('../verify/dist/reporter.js', import.meta.url));
export default verifyConfig({
  testDir: '.', testMatch: 'gallery.site.mjs', outputDir: join(tmpdir(), `design-gallery-${process.pid}`), timeout: 120_000,
  reporter: [['list'], [reporter, { outputFile: process.env.DESIGN_REPORT }]],
});
