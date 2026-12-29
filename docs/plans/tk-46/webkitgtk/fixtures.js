// Takes the place of @playwright/test in the copy: the same tests, with a browser that is WebKitGTK.
const real = require('playwright/test'); const { spawn } = require('child_process'); const rl = require('readline');
globalThis.__gtk ??= new Map(); const APP = __dirname + '/app.py', WS = __dirname + '/ws.so';
function launch() { return new Promise((ok, no) => { const p = spawn('/usr/bin/python3.12', [APP], { env: { ...process.env, LD_PRELOAD: WS }, stdio: ['pipe', 'pipe', process.env.GTKLOG ? 'inherit' : 'ignore'] }), wait = new Map(); let n = 0;
  const app = { send: c => new Promise((y, x) => { const id = ++n; wait.set(id, [y, x]); p.stdin.write(JSON.stringify({ ...c, id }) + '\n'); }), close: () => { p.stdin.end(); setTimeout(() => p.kill('SIGTERM'), 300).unref(); } };
  rl.createInterface({ input: p.stdout }).on('line', l => { let m; try { m = JSON.parse(l); } catch { return; } if (m.port) { app.port = m.port; ok(app); } else if (m.id) { const [y, x] = wait.get(m.id); wait.delete(m.id); m.error ? x(new Error(m.error)) : y(); } else console.log('GTK', l); });
  p.on('exit', c => { no(new Error('app ended ' + c)); for (const [, x] of wait.values()) x(new Error('app ended')); }); }); }
const open = new Set();
async function newContext(o = {}) { const { webkit } = require('playwright'); let app; for (let i = 0; !app; i++) try { app = await launch(); } catch (e) { if (i > 3) throw e; } const base = `http://127.0.0.1:${app.port}`; __gtk.set(base, app); const opts = { viewport: { width: 1280, height: 720 }, colorScheme: 'light', ...o };
  if (o.viewport === null) opts.viewport = undefined; globalThis.__gtkNext = opts;
  let b; for (let i = 0; ; i++) try { b = await webkit.connectOverCDP(base); break; } catch (e) { if (i > 20) throw e; await new Promise(r => setTimeout(r, 100)); }
  globalThis.__gtkNext = undefined; const c = b.contexts()[0], page = c.pages()[0]; if (opts.viewport) await page.setViewportSize(opts.viewport);
  let given = false; c.newPage = async () => { if (given) return (await newContext(opts)).newPage(); given = true; return page; };
  c.close = async () => { open.delete(c); __gtk.delete(base); app.close(); await b.close().catch(() => {}); }; page.close = c.close; open.add(c); return c; }
const pick = o => Object.fromEntries(['viewport', 'colorScheme', 'reducedMotion', 'hasTouch', 'isMobile', 'contrast', 'forcedColors'].filter(k => o[k] !== undefined && o[k] !== null).map(k => [k, o[k]]));
const test = real.test.extend({
  browser: [async ({}, use) => { await use({ newContext, newPage: async o => (await newContext(o)).newPage(), browserType: () => ({ name: () => 'webkit' }), version: () => '27', contexts: () => [...open], close: async () => {} }); for (const c of open) await c.close(); }, { scope: 'worker' }],
  context: async ({ viewport, colorScheme, hasTouch, contextOptions }, use) => { const c = await newContext({ ...pick({ viewport, colorScheme, hasTouch }), ...pick(contextOptions ?? {}) }); await use(c); await c.close(); },
  page: async ({ context }, use) => { await use(await context.newPage()); },
});
module.exports = Object.assign(test, real, { test, default: test });
