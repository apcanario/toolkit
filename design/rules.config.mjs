// The rule pack of verify/ on the pages of directions.py. It is .mjs because Node and Playwright change no .ts file inside node_modules.
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyConfig } from '../verify/dist/index.js';

const reporter = fileURLToPath(new URL('../verify/dist/reporter.js', import.meta.url));
export default verifyConfig({
  testDir: '.', testMatch: 'rules.site.mjs', outputDir: join(tmpdir(), `design-rules-${process.pid}`), timeout: 60_000, workers: '100%',
  reporter: [['list'], [reporter, { outputFile: process.env.DESIGN_REPORT }]],
});
