// The names of the sphere in pictures and in numbers, with a clock of its own: 1800 pictures while the garden turns, then 800 with one point chosen.
//   VERIFY_CHROMIUM=<chromium> node docs/plans/lib-swipe/names.mjs <start of the names of the pictures> <ui/lib, or that of another commit> minimal,wado [light,dark]
// For each picture: shown, how many names; on, marks with a name under one; onSmall, the small points; over, names over names; jumps, names that moved beside their point; born, new names; brief, names that lived under 0.4 s.
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('@playwright/test');
const [out, lib, looks, modes = 'light,dark'] = process.argv.slice(2), UI = new URL('../../../ui/', import.meta.url).pathname, T = { js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', html: 'text/html' };
const b = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const dir = l => existsSync(`${UI}fronts/${l}`) ? `fronts/${l}` : `concepts/${l}`;
const one = async (look, mode) => {
  const p = await b.newPage({ viewport: { width: 390, height: 460 }, deviceScaleFactor: 2 }), d = dir(look), read = f => readFileSync(f.startsWith('lib/') ? `${lib}/${f.slice(4)}` : UI + f);
  p.on('pageerror', e => console.log(look, String(e)));
  await p.route('http://n.test/**', r => { const f = decodeURIComponent(new URL(r.request().url()).pathname.slice(1)); if (f === 'p.html') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8><body style="margin:0"></body>' }); try { r.fulfill({ contentType: T[f.split('.').pop()], body: read(f) }); } catch { r.fulfill({ status: 404 }); } });
  await p.goto('http://n.test/p.html');
  await p.evaluate(async ([d, mode, html]) => {
    // the frames go when the test says so
    let q = [], t = 1000; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
    window.go = (n, by = 16.7) => { for (let i = 0; i < n; i++) { t += by; const l = q; q = []; for (const f of l) f(t); window.each?.(); } };
    const css = async f => (await fetch('/' + f)).text(), host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), comp = await css(`${d}/components.css`), sheet = new CSSStyleSheet();
    const faces = [...comp.matchAll(/@font-face\s*\{[^}]*\}/g)].map(m => m[0].replace(/url\((["']?)(?!data:)([^"')]+)\1\)/g, (_, _q, u) => `url(/${d}/${u.replace('./', '')})`)); const st = document.createElement('style'); st.textContent = faces.join('\n'); document.head.append(st);
    sheet.replaceSync([await css('lib/lib.css'), await css('lib/instruments/sphere.css'), await css(`${d}/design/tokens.css`), comp, await css(`${d}/instruments/sphere.css`)].join('\n').replace(/@font-face\s*\{[^}]*\}/g, ''));
    root.adoptedStyleSheets = [sheet]; host.dataset.mode = mode; host.style.cssText = 'width:390px;height:460px'; root.innerHTML = `<div style="height:100%">${html.replace('data-el="sphere"', 'data-el="sphere" data-part="sphere" aria-label="Garden"')}</div>`; document.body.append(host);
    const [s, { look }, { mount }, { garden }] = await Promise.all([import('/lib/instruments/sphere.js'), import(`/${d}/instruments/sphere.js`), import('/lib/core.js'), import('/gallery/board_data.js')]);
    const part = root.querySelector('[data-part]'); mount(root); s.fill(part, garden()); let ball; s.wear(part, { ...look, frame: (a, b2, ...c) => { ball = b2; window.ball = b2; return look.frame(a, b2, ...c); } });
    await document.fonts.ready; await new Promise(r => setTimeout(r, 300));
    Object.assign(window, { part, s, names: root.querySelector('[data-el=names]'), stage: root.querySelector('[data-el=stage]') });
    const last = new Map(), N = window.N = { frames: 0, shown: 0, on: 0, onSmall: 0, over: 0, jumps: 0, worst: 0, born: 0, brief: 0 }, since = new Map(); let f = 0;
    window.each = () => { f++; if (!window.ball || window.ball.born < 1) return; const W = stage.clientWidth, H = stage.clientHeight, tags = [...names.children].filter(e => e.dataset.id && !e.hasAttribute('data-going')).map(e => { const m = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\)/.exec(e.style.transform); return { i: +e.dataset.id, x: +m[1], y: +m[2], w: e.offsetWidth, h: e.offsetHeight }; }); N.frames++; N.shown += tags.length;
      const mx = W / 2 + (ball.cx ?? 0), my = H / 2 + (ball.cy ?? 0), hit = (g, i) => { const X = mx + ball.x[i], Y = my + ball.y[i], r = ball.r[i], dx = Math.max(g.x - X, 0, X - g.x - g.w), dy = Math.max(g.y - Y, 0, Y - g.y - g.h); return Math.hypot(dx, dy) < r; };
      for (const g of tags) { for (let i = 0; i < ball.n; i++) if (ball.z[i] > 0 && i !== g.i && ball.alpha[i] > .15 && hit(g, i)) { if (ball.named[i]) N.on++; else N.onSmall++; } for (const o of tags) if (o.i > g.i && g.x < o.x + o.w && o.x < g.x + g.w && g.y < o.y + o.h && o.y < g.y + g.h) N.over++;
        const at = [g.x - mx - ball.x[g.i], g.y - my - ball.y[g.i]], was = last.get(g.i); if (was) { const by = Math.hypot(at[0] - was[0], at[1] - was[1]); if (by > 3) N.jumps++; N.worst = Math.max(N.worst, by); } else { N.born++; since.set(g.i, f); } last.set(g.i, at); }
      for (const i of [...last.keys()]) if (!tags.some(g => g.i === i)) { last.delete(i); if (f - since.get(i) < 24) N.brief++; } };
  }, [d, mode, read(`${d}/instruments/sphere.html`).toString()]);
  await p.evaluate(() => go(230)); const shot = async n => p.screenshot({ path: `${out}-${look}-${mode}-${n}.png` });
  await p.evaluate(() => { Object.assign(N, { frames: 0, shown: 0, on: 0, onSmall: 0, over: 0, jumps: 0, worst: 0, born: 0, brief: 0 }); }); await shot('rest');
  await p.evaluate(() => go(1800)); const rest = await p.evaluate(() => ({ ...N })); await shot('later');
  await p.evaluate(() => { Object.assign(N, { frames: 0, shown: 0, on: 0, onSmall: 0, over: 0, jumps: 0, worst: 0, born: 0, brief: 0 }); s.select(part, 'rose'); go(200); }); await shot('chosen'); await p.evaluate(() => go(600)); const ch = await p.evaluate(() => ({ ...N }));
  const say = n => Object.entries(n).map(([k, v]) => `${k} ${k === 'frames' || k === 'worst' ? Math.round(v) : (v / n.frames).toFixed(3)}`).join('  ');
  console.log(`${look} ${mode} turning: ${say(rest)}\n${look} ${mode} chosen:  ${say(ch)}`); await p.close();
};
const jobs = looks.split(',').flatMap(l => modes.split(',').map(m => [l, m])); await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(...jobs.shift()); })); await b.close();
