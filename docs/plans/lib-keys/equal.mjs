// The pictures of the parts that LIB-KEYS touched, from before the step and of now: the same page, the same size, at rest. They must be equal to the last dot.
//   VERIFY_CHROMIUM=... node docs/plans/lib-keys/equal.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../../../', import.meta.url), BEFORE = '906d0066', PAGES = ['fix-f/form', 'i3/pads', 'i4/pads', 'i5/dials', 'i6/steps', 'i10/book', 'lib-em/ten'].map(p => `docs/plans/${p}.html`);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
let other = 0;
const looks = async (path, colorScheme) => {
  const shots = [];
  for (const body of [execFileSync('git', ['show', `${BEFORE}:${path}`], { cwd: root, maxBuffer: 1e8 }), readFileSync(new URL(path, root)), readFileSync(new URL(path, root))]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme, reducedMotion: 'reduce' });
    await page.route('**/*', r => r.request().url() === 'http://equal.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body }) : /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await page.goto('http://equal.test/'); await page.evaluate(() => document.fonts.ready);
    const high = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)), all = [];
    for (let y = 0; y < Math.min(high, 14400); y += 900) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(60); all.push((await page.screenshot({ animations: 'disabled' })).toString('base64')); }
    shots.push(all); await page.close();
  }
  const [old, now, again] = shots, differ = now.filter((s, i) => s !== old[i]).length + Math.abs(old.length - now.length), noise = now.filter((s, i) => s !== again[i]).length;
  if (differ > noise) other++;
  console.log(`${path} ${colorScheme}: ${now.length} pictures, ${differ} other than before; the same page two times: ${noise} other`);
};
await Promise.all(['light', 'dark'].map(async mode => { for (const path of PAGES) await looks(path, mode); }));
await browser.close();
process.exitCode = other ? 1 : 0;
