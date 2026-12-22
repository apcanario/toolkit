// A site's config, as tests/report.spec.ts runs it: OUT is where the report goes.
import { verifyConfig } from '../../dist/index.js';

export default verifyConfig({ testDir: '.', testMatch: 'verify.site.ts', timeout: Number(process.env.SITE_TIMEOUT ?? 30_000), outputDir: `${process.env.OUT}/results` },
  `${process.env.OUT}/verify-report.json`);
