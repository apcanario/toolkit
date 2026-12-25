// The pictures of the parts that LIB-KEYS touched, from before the step and of now: the same page, the same size, at rest. A browser that paints twice can give a dot some steps of 255 more or less: that is measured on the page of now, two times.
// Not here: lib-em/ten.html, whose rings and scenes move by themselves; the same page differs from itself there.
//   VERIFY_CHROMIUM=... node docs/plans/lib-keys/equal.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../../../', import.meta.url), BEFORE = '906d0066', PAGES = ['fix-f/form', 'i3/pads', 'i4/pads', 'i5/dials', 'i6/steps', 'i10/book'].map(p => `docs/plans/${p}.html`);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const STEPS = 12;
let other = 0;
const looks = async (path, colorScheme, tries = 3) => {
  const shots = [];
  for (const body of [execFileSync('git', ['show', `${BEFORE}:${path}`], { cwd: root, maxBuffer: 1e8 }), readFileSync(new URL(path, root)), readFileSync(new URL(path, root))]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme, reducedMotion: 'reduce' });
    // a look that throws gets the same throw each time
    await page.addInitScript(() => { let seed = 7; Math.random = () => (seed = seed * 48271 % 2147483647) / 2147483647; crypto.getRandomValues = list => { for (let i = 0; i < list.length; i++) list[i] = Math.floor(Math.random() * 2 ** 32); return list; }; });
    await page.route('**/*', r => r.request().url() === 'http://equal.test/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body }) : /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    await page.goto('http://equal.test/'); await page.evaluate(() => document.fonts.ready);
    const high = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)), all = [];
    for (let y = 0; y < Math.min(high, 14400); y += 900) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(400); all.push((await page.screenshot({ animations: 'disabled' })).toString('base64')); }
    shots.push(all); await page.close();
  }
  const [old, now, again] = shots, page = await browser.newPage();
  /** The dots that differ, and by how many steps of 255 at the most. */
  const apart = (a, b) => a === b ? { dots: 0, most: 0 } : page.evaluate(async both => {
    const [p, q] = await Promise.all(both.map(async src => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
    let dots = 0, most = 0;
    for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d) { dots++; most = Math.max(most, d); } }
    return { dots, most };
  }, [a, b]);
  const sum = async list => { let dots = 0, most = 0; for (const [i, s] of now.entries()) { const d = await apart(s, list[i]); dots += d.dots; most = Math.max(most, d.most); } return { dots, most }; };
  const before = await sum(old), noise = await sum(again);
  await page.close();
  if (old.length !== now.length || before.most > STEPS) { if (tries > 1) return looks(path, colorScheme, tries - 1); other++; } // the form paints one corner in two ways, by chance
  console.log(`${path} ${colorScheme}: ${now.length} pictures; beside those of before ${before.dots} dots differ, by ${before.most} of 255 at the most; the page of now two times: ${noise.dots}, by ${noise.most}`);
};
await Promise.all(['light', 'dark'].map(async mode => { for (const path of PAGES) await looks(path, mode); }));
await browser.close();
process.exitCode = other ? 1 : 0;
