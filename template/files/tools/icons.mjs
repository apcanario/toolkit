// Every icon from one source, www/icon.svg. Run `npm run icons` after you change it. From the template: do not edit.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = new URL('..', import.meta.url);
const svg = readFileSync(new URL('www/icon.svg', root), 'utf8');
const exe = process.env.VERIFY_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage();
mkdirSync(new URL('assets/', root), { recursive: true });
for (const [size, file] of [[192, 'www/icon-192.png'], [512, 'www/icon-512.png'], [1024, 'assets/icon-only.png']]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  writeFileSync(fileURLToPath(new URL(file, root)), await page.screenshot({ omitBackground: true }));
  console.log(`icons: ${file}`);
}
await browser.close();
