// pixelStage in a real Chromium: the true pixels of a phone of 1080, and the safe edges. By hand, not in the CI:
//     CHROMIUM=<path of chrome> node docs/plans/en4/phone.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

const engine = readFileSync(new URL('../../../engines/stage/stage.js', import.meta.url)), HOSTILE = '*{box-sizing:border-box;transition:all .3s} div{display:none;min-height:50px;min-width:20px;max-height:3px;padding:9px;border:4px solid}';
const page = css => `<!doctype html><meta name=viewport content="width=device-width,viewport-fit=cover"><style>html,body{margin:0;height:100%;overflow:hidden}${css}</style><canvas style="position:fixed;left:0;top:0;width:var(--w,100%);height:var(--h,100%);image-rendering:pixelated"></canvas>
<script type=module>import { pixelStage } from './stage.js'; window.drawn = 0; const c = document.querySelector('canvas');
window.st = pixelStage(c, { width: 135, rows: 240, draw(g, s) { drawn++; for (let x = 0; x < s.w; x++) { g.fillStyle = x % 2 ? 'rgb(0 0 0)' : 'rgb(255 255 255)'; g.fillRect(x, 0, 1, s.h); } } });</script>`;
const server = createServer((q, a) => { const js = q.url === '/stage.js'; a.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html' }); a.end(js ? engine : page(q.url === '/hostile' ? HOSTILE : ':root{--w:calc(1080px / 2.625);--h:calc(1920px / 2.625)}')); });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const url = `http://127.0.0.1:${server.address().port}`, executablePath = process.env.CHROMIUM || undefined;
const frames = p => p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));

// a real ratio, not the emulated one: the emulated phone says CSS pixels
let b = await chromium.launch({ executablePath, args: ['--force-device-scale-factor=2.625', '--window-size=900,1000'] });
let p = await (await b.newContext({ viewport: null })).newPage(); await p.goto(url); await p.waitForFunction('drawn > 0');
const got = await p.evaluate(() => { const c = document.querySelector('canvas'); return { width: c.width, short: Math.round(c.clientWidth * devicePixelRatio), k: st.size().k, x: st.size().x }; });
assert.deepEqual(got, { width: 1080, short: 1079, k: 8, x: 0 });
const png = (await p.screenshot()).toString('base64');
const runs = await p.evaluate(async b64 => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = new OffscreenCanvas(1080, 1), g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, 1080, 1).data, out = []; let n = 0; for (let x = 0; x < 1080; x++) { n++; if (x === 1079 || d[x * 4] !== d[x * 4 + 4]) { out.push(n); n = 0; } } return out; }, png);
assert.deepEqual(runs, Array(135).fill(8)); await b.close();
console.log('1080 pixels: 135 big pixels of 8, on the screenshot too; clientWidth would give', got.short);

// each edge alone, late, with a half turn, on a page whose CSS wants to change each div
b = await chromium.launch({ executablePath });
for (const path of ['/', '/hostile']) {
  const c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true }), cdp = await c.newCDPSession(p = await c.newPage());
  await p.goto(url + path); await p.waitForFunction('drawn > 0');
  for (const [top, right, bottom, left] of [[0, 0, 0, 0], [38, 0, 0, 0], [0, 0, 38, 0], [0, 38, 0, 0], [0, 0, 0, 38], [0, 38, 0, 0], [30, 0, 16, 0], [16, 0, 30, 0], [0, 0, 0, 0]]) {
    const before = await p.evaluate('drawn');
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } }); await frames(p); await frames(p);
    const { safe, k, n, ratio } = await p.evaluate(() => ({ safe: st.size().safe, k: st.size().k, n: drawn, ratio: devicePixelRatio })), up = v => Math.max(0, Math.ceil(v * ratio / k - 0.01));
    assert.deepEqual(safe, { top: up(top), right: up(right), bottom: up(bottom), left: up(left) }, `${path} ${[top, right, bottom, left]}`); assert.ok(n - before <= 1, `${n - before} drawings for one change`);
  }
  console.log(`${path}: each edge is heard, one drawing for each change`); await c.close();
}
await b.close(); server.close();
