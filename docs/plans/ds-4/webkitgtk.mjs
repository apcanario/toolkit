// The front check in WebKitGTK, for a machine that cannot get the WebKit of Playwright: `apt-get install webkit2gtk-driver xvfb`, then
//   xvfb-run -a node docs/plans/ds-4/webkitgtk.mjs <look folder>... [--part button,row]
// It gives front-check.mjs a browser that knows the few calls that the check needs, over WebDriver. The page stands in a frame of the size of the screen, for a window of GTK has a least width.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { deflateSync } from 'node:zlib';
import { check, lineFor } from '../../../ui/front-check.mjs';
import { decode } from '../../../ui/front-check-pixels.mjs';

const MINI = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', SITE = 'http://front.test', wait = ms => new Promise(done => setTimeout(done, ms));
const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function encode(w, h, rgb) {
  const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type, 'latin1'), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
}

export async function webkitgtk(port = 4500 + process.pid % 400) {
  const driver = spawn('WebKitWebDriver', [`--port=${port}`], { stdio: 'ignore' });
  const ask = async (method, path, body) => { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method, ...body && { body: JSON.stringify(body) } }), { value } = await r.json(); if (value?.error) throw new Error(`${value.error}: ${value.message}`); return value; };
  for (let i = 0; i < 50; i++) try { await ask('GET', '/status'); break; } catch { await wait(100); }
  const { sessionId } = await ask('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: MINI, args: ['--automation'] } } } }), S = `/session/${sessionId}`;
  // one size for all screens: a window that changes loses the focus, and with it each focus mark
  await ask('POST', `${S}/window/rect`, { x: 0, y: 0, width: 2000, height: 760 });
  await ask('POST', `${S}/timeouts`, { script: 30_000 });
  let handler = null, size = { width: 390, height: 600 };
  const server = createServer(async (req, res) => {
    if (req.url === '/frame') return res.setHeader('content-type', 'text/html').end('<!doctype html><style>body { margin: 0 } iframe { border: 0; display: block }</style><iframe id="f"></iframe>');
    if (req.url === '/favicon.ico') return res.writeHead(204).end();
    await handler({ request: () => ({ url: () => SITE + req.url }), abort: () => res.destroy(), fulfill: ({ status = 200, contentType = 'text/plain', body }) => { res.writeHead(status, { 'content-type': contentType }).end(body); } });
  }).listen(0, '127.0.0.1');
  await new Promise(done => server.once('listening', done));
  const home = `http://127.0.0.1:${server.address().port}`;
  const run = (code, args = []) => ask("POST", `${S}/execute/async`, { script: `const given = [...arguments], done = given.pop(); (async () => { ${code} })().then(v => done({ v: v === undefined ? null : v }), e => done({ e: String(e) }));`, args }).then(r => { if (r?.e) throw new Error(r.e); return r?.v; });
  const outside = async does => { await ask('POST', `${S}/frame`, { id: null }); await does(); await ask('POST', `${S}/frame`, { id: 0 }); };
  const page = {
    on() {}, async route(_, does) { handler = does; }, emulateMedia: async () => {}, waitForTimeout: wait, viewportSize: () => size,
    async waitForFunction(f, arg, { timeout = 15000 } = {}) { for (const from = Date.now(); Date.now() - from < timeout; await wait(40)) if (await page.evaluate(f).catch(() => false)) return; throw new Error('late'); },
    async setViewportSize(s) { size = s; if (page.home) await outside(() => run(`Object.assign(document.getElementById('f').style, { width: '${s.width}px', height: '${s.height}px' }); await new Promise(requestAnimationFrame);`)); },
    async goto(url) { if (!page.home) { await ask('POST', `${S}/url`, { url: `${home}/frame` }); page.home = true; } else await ask('POST', `${S}/frame`, { id: null });
      await run(`const f = document.getElementById('f'); Object.assign(f.style, { width: '${size.width}px', height: '${size.height}px' }); await new Promise(done => { f.onload = done; f.src = '${url.replace(SITE, home)}?${Math.random()}'; });`); await ask('POST', `${S}/frame`, { id: 0 }); },
    async screenshot({ clip = { x: 0, y: 0, ...size } } = {}) {
      // WebDriver gives the last frame that was painted
      await run('await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 20))));');
      let all; await outside(async () => { all = decode(Buffer.from(await ask('GET', `${S}/screenshot`), 'base64')); });
      const w = Math.round(clip.width), h = Math.round(clip.height), rgb = new Uint8Array(w * h * 3);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + Math.round(clip.y)) * all.w + x + Math.round(clip.x)) * all.n; rgb.set(all.px.subarray(i, i + 3), (y * w + x) * 3); }
      return encode(w, h, rgb);
    },
    context: () => ({ close: async () => {} }),
  };
  page.evaluate = (f, arg = null) => run(`return await (${f})(given[0]);`, [arg]);
  return { browserType: () => ({ name: () => 'webkit' }), newContext: async () => ({ newPage: async () => page }), close: async () => { await ask('DELETE', S).catch(() => {}); server.close(); driver.kill(); } };
}

if (process.argv[1]?.endsWith('webkitgtk.mjs')) {
  const args = process.argv.slice(2), at = args.indexOf('--part'), parts = at < 0 ? undefined : args.splice(at, 2)[1].split(',');
  const browser = await webkitgtk();
  try {
    const r = await check(args, { parts, all: true, siblings: false, webkit: browser, page: !!process.env.PICTURES });
    for (const [i, f] of r.faults.entries()) { console.log(lineFor(f)); if (f.picture && process.env.PICTURES) writeFileSync(`${process.env.PICTURES}/webkit-${i}.png`, Buffer.from(f.picture.png, 'base64')); }
    console.log(`${r.faults.length} faults, ${r.seconds.toFixed(0)} s`);
  } finally { await browser.close(); }
}
