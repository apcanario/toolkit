// A picture of the built first page at 390 px, light and dark, in test-results/. Run `npm run shot`. From the template: do not edit.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { serve } from 'toolkit/verify';

const root = new URL('..', import.meta.url);
const site = await serve(fileURLToPath(new URL('dist', root)));
const exe = process.env.VERIFY_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
mkdirSync(new URL('test-results/', root), { recursive: true });
for (const colorScheme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme });
  await page.goto(site.origin + '/');
  const file = fileURLToPath(new URL(`test-results/first-look-${colorScheme}.png`, root));
  await page.screenshot({ path: file });
  console.log(file);
  await page.close();
}
await browser.close();
site.close();
