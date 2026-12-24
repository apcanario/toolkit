// The rdr look of the library beside the app itself: the same data in the same moment, on the live page of rdr. It prints how much of each picture is another one, and writes rdr-beside-app.jpg (left the app, right the look).
//   git clone https://github.com/apcanario/rdr <folder>; git -C <folder> checkout e4bb2af; python3 -m http.server 8201 -d <folder>
//   node docs/plans/lib-r/equal.mjs http://localhost:8201/
// The clouds are not in it: the chord is data of the app, and the look has two that stand still.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), look = f => readFileSync(new URL(`../../../ui/fronts/rdr/${f}`, import.meta.url), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM }), page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage(), pairs = [];
await page.route('**/__look/*', r => r.fulfill({ contentType: 'text/javascript', body: look(`instruments/${r.request().url().split('/').pop()}`) }));
await page.goto(process.argv[2] ?? 'http://localhost:8201/');
await page.waitForTimeout(500);
// the inks of the look at home, which is dark: its tokens, and what the file of the part adds
const inks = css => css.replace(/:host\(\[data-mode="light"\]\)[^{]*\{[^}]*\}/g, '').match(/--[\w-]+:[^;}]+/g).join(';');
const tap = async (part, x, y) => { const r = await page.locator(`[data-part=${part}]`).boundingBox(); await page.mouse.click(r.x + r.width * x, r.y + r.height * y); };
for (const part of ['radar', 'bloom', 'strip']) {
  if (part === 'radar') { await tap(part, 0.9, 0.5); await tap(part, 0.5, 0.95); }
  if (part === 'bloom') { await page.click('#view'); await page.click('#view'); await page.click('#play'); await page.waitForTimeout(3300); await page.click('#play'); await tap(part, 0.7, 0.5); }
  const found = await page.evaluate(async ([name, own]) => {
    const [kind, { look }, screen, plate] = await Promise.all([`/parts/instruments/${name}.js`, `/__look/${name}.js`, '/screen.js', '/plate.js'].map(f => import(f))), part = plate[name], app = document.getElementById(name === 'strip' ? 'strip' : 'cv'), canvas = document.createElement('canvas');
    part.style.cssText += `;${own}`; canvas.hidden = true; part.append(canvas);
    if (name === 'strip') part.querySelectorAll('li')[8].setAttribute('data-other', '');
    const copy = from => { const g = Object.assign(document.createElement('canvas'), { width: app.width, height: app.height }).getContext('2d'); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, app.width, app.height); g.drawImage(from, 0, 0); return g; };
    // both in one task, so in one moment
    screen.draw(); const a = copy(app);
    kind.wear(part, look); kind.draw(part, 0); const b = copy(canvas);
    const [x, y] = [a, b].map(g => g.getImageData(0, 0, app.width, app.height).data); let other = 0, most = 0;
    for (let i = 0; i < x.length; i += 4) { const far = Math.max(...[0, 1, 2].map(k => Math.abs(x[i + k] - y[i + k]))); if (far > 24) other++; most = Math.max(most, far); }
    return { other: other / x.length * 4, most, pair: [a, b].map(g => g.canvas.toDataURL()) };
  }, [part, `${inks(look('design/tokens.css').split(':host([')[0])};${inks(look(`instruments/${part}.css`))}`]);
  console.log(`${part}: ${(found.other * 100).toFixed(3)} % of the picture is more than 24 of 255 from the app; the most is ${found.most}`);
  pairs.push(found.pair);
}
const sheet = await browser.newPage({ viewport: { width: 400, height: 300 } });
await sheet.setContent(`<body style="margin:0;display:inline-grid;grid-template-columns:auto auto;gap:8px;background:#777">${pairs.flat().map(src => `<img src="${src}">`).join('')}`);
await sheet.waitForTimeout(200);
await sheet.locator('body').screenshot({ path: fileURLToPath(new URL('rdr-beside-app.jpg', import.meta.url)), type: 'jpeg', quality: 82 });
await browser.close();
