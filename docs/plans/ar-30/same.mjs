// Before and after, pixel by pixel, with no tolerance: every component that the base draws, in each of the 14 themes, as take.py gives it to an app. A theme that uses nothing of AR-30 must look the same.
//   git worktree add --detach /tmp/base <commit>; node docs/plans/ar-30/same.mjs /tmp/base . [commit of 0.6.0]
// With a third word the markup is that of this older version, on the library of both sides: a page that was made with it and got the new files. Exit 1 when one pixel differs. VERIFY_CHROMIUM: the browser.
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), run = promisify(execFile), [before, after, old = ''] = process.argv.slice(2);
const DUMP = `
import sys, json, re; sys.path.insert(0, 'ui')
import take
from pathlib import Path
R = Path('.').resolve(); old = sys.argv[1]
class Here:
    name = 'here'; there = {p.relative_to(R).as_posix() for d in ('lib', 'concepts', 'fronts') for p in (R / 'ui' / d).rglob('*') if p.is_file()}
    read = staticmethod(lambda n: (R / n).read_bytes())
parts = take.based(Here.there); parts = [p for p in parts if f'ui/lib/parts/{p}.json' in Here.there or f'ui/lib/instruments/{p}.json' in Here.there]
was = take.Clone(R, old) if old else None
out = {}
for f in sorted((R / 'ui').glob('*/*/*.css')):
    if f.name not in ('theme.css', 'values.css') or f.parts[-3] == 'lib': continue
    look = f.parent.name; got = take.look_of(look, parts, Here)
    page = got if not was else take.look_of(look, [p for p in parts if any(f'ui/lib/{d}/{p}.json' in was.there for d in ('parts', 'instruments'))], was)
    out[look] = {'home': f'ui/{f.parts[-3]}/{look}', 'css': got['look/look.css'].decode(), 'markup': {n[12:-5]: b.decode() for n, b in page.items() if n.startswith('look/markup/')}}
print(json.dumps(out))`;
const sides = await Promise.all([before, after].map(async at => ({ at: resolve(at), looks: JSON.parse((await run('python3', ['-c', DUMP, old], { cwd: at, maxBuffer: 1 << 28 })).stdout) })));
const KIND = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }, MODALS = ['sheet', 'dialog', 'side-panel', 'small-question', 'tour'];
const server = createServer((q, r) => {
  const [, n, look, ...rest] = q.url.split('?')[0].split('/'), side = sides[n], one = side?.looks[look]; if (!one) return r.writeHead(404).end();
  if (rest[0] === 'page') { const only = rest[1], parts = Object.entries(one.markup).filter(([p]) => !only || p === only), names = new Set(parts.flatMap(([, h]) => [...h.matchAll(/data-part="([^"]+)"/g)].map(m => m[1])));
    return r.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/${n}/${look}/lib/look/look.css"><style>body{margin:12px;background:var(--a-page)}section{container-type:inline-size;padding:8px 0;break-inside:avoid}@media(min-width:1000px){main{columns:3;column-gap:24px}}</style><main>${parts.map(([p, h]) => `<section id="s-${p}">${h}</section>`).join('')}</main><script type="module">import { mount } from '/${n}/${look}/lib/core.js'; ${[...names].map(p => ['', 'instruments/'].filter(d => existsSync(join(side.at, `ui/lib/${d}${p}.js`))).map(d => `import '/${n}/${look}/lib/${d}${p}.js';`).join('')).join('')} mount(document); window.ok = 1;</script>`); }
  if (rest.join('/') === 'lib/look/look.css') return r.writeHead(200, { 'content-type': 'text/css' }).end(one.css);
  const path = rest[1] === 'look' ? join(side.at, one.home, ...rest.slice(2)) : join(side.at, 'ui', ...rest); let body; try { body = readFileSync(path); } catch { return r.writeHead(404).end(); }
  r.writeHead(200, { 'content-type': KIND[extname(path)] ?? 'text/plain' }).end(body);
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}`, jobs = Object.keys(sides[1].looks).filter(l => !process.env.LOOKS || process.env.LOOKS.split(',').includes(l));
const STILL = '*,*::before,*::after,*::backdrop{transition:none!important;animation:none!important;caret-color:transparent!important}';
let same = 0, bad = 0;
// a browser for each side: with two themes in one browser its tabs waited for each other, and for ever
const browsers = await Promise.all([0, 1].map(() => chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {})));
{
  const tabs = await Promise.all(browsers.map(b => b.newPage({ reducedMotion: 'reduce' })));
  for (let look; (look = jobs.shift());) {
    await Promise.all(tabs.map(async (tab, n) => { await tab.clock.setFixedTime(new Date('2026-12-30T10:00:00Z')); await tab.goto(`${url}/${n}/${look}/page`); await tab.waitForFunction(() => window.ok); await tab.evaluate(async css => { document.head.append(Object.assign(document.createElement('style'), { textContent: css })); await Promise.all([...document.fonts].map(f => f.load())); await Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode().catch(() => 0); })); }, STILL); }));
    for (const [mode, size] of [['light', ''], ['dark', 'dense']]) for (const width of [390, 1440]) for (const open of ['', ...MODALS]) {
      const take = () => Promise.all(tabs.map(async tab => {
        await tab.setViewportSize({ width, height: 844 });
        await tab.evaluate(([mode, size, open]) => { Object.assign(document.documentElement.dataset, { mode, size }); for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (open) document.querySelector(`#s-${open} dialog`)?.showModal(); document.activeElement?.blur(); scrollTo(0, 0); }, [mode, size, open]);
        await tab.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 60))))); const file = await tab.screenshot({ fullPage: !open });
        return { file, high: await tab.evaluate(() => [...document.querySelectorAll('section')].map(s => { const r = s.getBoundingClientRect(); return [s.id.slice(2), r.x, r.y + scrollY, r.width, r.height]; })) };
      }));
      // a component that measures itself draws one frame later: a picture that differs is taken again, and is a difference when it differs each time
      let a, b; for (let n = 0; n < 4; n++) { [a, b] = await take(); if (a.file.equals(b.file)) break; }
      if (a.file.equals(b.file)) { same++; continue; }
      const where = await tabs[0].evaluate(async ([x, y, list]) => { const [p, q] = await Promise.all([x, y].map(async s => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); })); if (p.width !== q.width || p.height !== q.height) return `another size: ${p.width}x${p.height}, ${q.width}x${q.height}`; const hit = {}; let most = 0; for (let i = 0; i < p.data.length; i += 4) { const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2])); if (!d) continue; most = Math.max(most, d); const at = i / 4, px = at % p.width, py = at / p.width | 0, s = list.find(([, l, t, w, h]) => px >= l && px < l + w && py >= t && py < t + h)?.[0] ?? 'over the page'; hit[s] = (hit[s] ?? 0) + 1; } return `${JSON.stringify(hit)}, most ${most} of 255`; }, [a.file.toString('base64'), b.file.toString('base64'), a.high]);
      bad++; console.log(look, mode, size, width, open || 'all', where, JSON.stringify(a.high.map((r, i) => [r[0], r[4], b.high[i]?.[4]]).filter(r => r[1] !== r[2])).slice(0, 300));
    }
  }
}
await Promise.all(browsers.map(b => b.close())); server.close(); console.log(`${same} pictures are the same to the last pixel, ${bad} differ`); process.exitCode = bad ? 1 : 0;
