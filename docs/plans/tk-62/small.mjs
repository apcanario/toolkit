// How often does small.html stand still? node small.mjs <seconds> <gc|plain> [browser] [more flags for V8, or --flags of the browser]
import { chromium } from '@playwright/test';
const [seconds = '50', how = 'gc', exe = '', ...more] = process.argv.slice(2), rest = ms => new Promise(r => setTimeout(r, ms)), until = (work, ms) => Promise.race([work.catch(() => null), rest(ms).then(() => null)]);
const v8 = [...how === 'gc' ? ['--expose-gc'] : [], ...more.filter(f => f.startsWith('v8:')).map(f => f.slice(3))], args = [...v8.length ? [`--js-flags=${v8.join(' ')}`] : [], ...more.filter(f => !f.startsWith('v8:'))];
const open = () => chromium.launch({ args, ...exe ? { executablePath: exe } : {} });
let browser = await open(), frames = 0, hangs = 0; const end = Date.now() + seconds * 1000, version = browser.version(), took = [];
while (Date.now() < end) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), from = Date.now(); let was = 0, still = 0;
  await page.goto(new URL('small.html', import.meta.url).href);
  while (Date.now() < end && still < 4) { await rest(700); const now = await until(page.evaluate('count'), 1500); if (now === null || now === was) still++; else { still = 0; was = now; } }
  frames += was;
  if (still >= 4) { hangs++; took.push(was); await until(browser.close(), 3000); browser = await open(); }
}
console.log(`Chromium ${version}, ${how} ${more.join(' ')}: ${frames} frames, ${hangs} hangs, after ${took.join(', ')} frames`);
process.exit();
