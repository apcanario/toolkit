// The strips of pixelStage and the download of file-out in a real Chromium. By hand, not in the CI (10 seconds):
//     CHROMIUM=<path of chrome> node docs/plans/en5/page.mjs [<commit>]     <commit>: stage.js as that commit has it, to see the fault (ea899ad)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

const ROOT = new URL('../../../', import.meta.url), read = path => readFileSync(new URL(path, ROOT), 'utf8'), [commit] = process.argv.slice(2);
const FILES = { '/stage.js': commit ? execFileSync('git', ['show', `${commit}:engines/stage/stage.js`], { cwd: ROOT, encoding: 'utf8' }) : read('engines/stage/stage.js'), '/file-out.js': read('engines/file-out/file-out.js') };
const PAGE = `<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%;overflow:hidden}canvas{position:fixed;left:0;top:0;width:100%;height:100%;image-rendering:pixelated}</style><canvas></canvas><dialog><button>Save</button></dialog>
<script type=module>import { pixelStage } from './stage.js'; import { canShare, save, share } from './file-out.js';
const c = document.querySelector('canvas'); // each pixel of the picture has a colour of its own: its column and its row
window.st = pixelStage(c, { width: 135, rows: 240, draw(g, s) { const d = g.createImageData(s.w, s.h); for (let i = 0; i < s.w * s.h; i++) d.data.set([i % s.w, Math.floor(i / s.w) % 256, Math.floor(i / s.w / 256), 255], i * 4); g.putImageData(d, 0, 0); } });
document.querySelector('dialog').showModal();
document.querySelector('button').onclick = async () => { const made = n => new File([new Uint8Array(n).fill(7)], 'a poster ' + n + '.png', { type: 'image/png' }); window.said = [];
  for (const n of [1000, 3000000]) { said.push(save(made(n), 4000)); await new Promise(r => setTimeout(r, 150)); }
  said.push(typeof navigator.share, canShare([made(1)]), await share([made(1)])); window.links = document.querySelectorAll('a').length; };</script>`;
const server = createServer((q, a) => { const js = FILES[q.url]; a.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html' }); a.end(js ?? PAGE); });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
let wrong = 0;
for (const [width, height, deviceScaleFactor] of [[393, 873, 3], [873, 393, 3], [390, 844, 3], [412, 915, 2.625], [100, 700, 1]]) {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }); await p.goto(`http://127.0.0.1:${server.address().port}`); await p.waitForFunction('st.size().h > 0');
  const got = await p.evaluate(() => { const c = document.querySelector('canvas'), { width: W, height: H } = c, s = st.size(), d = c.getContext('2d').getImageData(0, 0, W, H).data, near = (v, n) => Math.max(0, Math.min(n - 1, v)); let bad = 0;
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const x = near(Math.floor((X - s.x) / s.k), s.w), y = near(Math.floor((Y - s.y) / s.k), s.h), i = (Y * W + X) * 4; if (d[i] !== x || d[i + 1] !== y % 256 || d[i + 2] !== y >> 8) bad++; }
    return { W, H, k: s.k, left: s.x, above: s.y, under: H - s.y - s.h * s.k, bad }; });
  console.log(`${got.W} x ${got.H}, step ${got.k}, left ${got.left}, above ${got.above}, under ${got.under}: ${got.bad} pixels not in line`); wrong += got.bad; await p.close();
}
const p = await b.newPage({ acceptDownloads: true }), came = []; p.on('download', d => came.push(d)); await p.goto(`http://127.0.0.1:${server.address().port}`);
await p.click('button'); await p.waitForFunction('window.links !== undefined');
const files = await Promise.all(came.map(async d => [d.suggestedFilename(), readFileSync(await d.path()).filter(v => v === 7).length]));
assert.deepEqual(files, [['a poster 1000.png', 1000], ['a poster 3000000.png', 3000000]]); assert.deepEqual(await p.evaluate(() => [said.slice(0, 2), links]), [[true, true], 0]);
console.log('two files saved from an open dialog, with their names and bytes; no link left. navigator.share, canShare, share:', ...(await p.evaluate(() => said.slice(2))));
await b.close(); server.close(); process.exitCode = wrong ? 1 : 0;
