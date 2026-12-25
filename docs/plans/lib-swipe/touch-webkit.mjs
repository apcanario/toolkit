// Real touch in a WebKit: the touches go into a window of WebKitGTK as those of a screen do, and WebKit itself decides what is a tap and what scrolls. The WebKit of Playwright has no door for a stroke.
//   apt-get install libwebkit2gtk-4.1-dev gcc pkg-config xvfb;   node docs/plans/lib-swipe/touch-webkit.mjs [ui/lib of another version]
// WebKitGTK is not Safari on a phone: the same engine, another hand. It sends the events of a mouse after a tap, pointerdown too, so a part that acts when the finger comes down hears a tap two times here.
import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const ROOT = new URL('../../../', import.meta.url).pathname, LIB = resolve(process.argv[2] ?? join(ROOT, 'ui/lib')), read = f => readFileSync(join(LIB, f), 'utf8');
const TYPES = { js: 'text/javascript', css: 'text/css' }, folder = mkdtempSync(join(tmpdir(), 'touch-')), program = join(folder, 'touch');
execSync(`gcc ${join(ROOT, 'docs/plans/lib-swipe/touch-webkit.c')} -o ${program} $(pkg-config --cflags --libs webkit2gtk-4.1)`, { shell: '/bin/bash', stdio: ['ignore', 'ignore', 'inherit'] });

const markup = (part, attrs, folder = 'instruments') => read(`${folder}/${part}.html`).replace('data-part=', `${attrs} data-part=`);
const GARDEN = readFileSync(join(ROOT, 'ui/gallery/board_data.js'), 'utf8');
const PAGES = {
  radar: ['radar', 'data-swipe="page"', ''], bloom: ['bloom', 'data-swipe="page"', "own.feed(part, () => ({ w: 340, h: 340, turn: 2.5, length: 1, stages: 6, lines: 4, low: 0, high: 100, at: () => [20, 40, 60, 80] }));"],
  held: ['radar', '', ''], thread: ['thread', '', "own.fill(part, { groups: [{ id: 'g', name: 'Work' }], items: Array.from({ length: 20 }, (_, i) => ({ id: 'n' + i, date: String(1990 + i), name: 'Thing ' + i, group: 'g' })) });"],
  sphere: ['sphere', '', "const { garden } = await import('/board_data.js'); own.fill(part, garden()); own.wear(part, { frame(p, b) { window.ball = b; } });"],
  hidden: ['hidden-controls', '', "window.pressed = 0; part.querySelector('button').addEventListener('click', () => pressed++); part.removeAttribute('data-after');"],
};
const page = name => { const [part, attrs, more] = PAGES[name], css = part === 'hidden-controls' ? '' : read(`instruments/${part}.css`), js = part === 'hidden-controls' ? './lib/hidden-controls.js' : `./lib/instruments/${part}.js`;
  return `<!doctype html><meta name="viewport" content="width=device-width"><title>${name}</title><style>${css} body { margin: 0; height: 4000px } #box { width: 340px; height: 340px; margin: 200px 25px } button { min-height: 44px } [data-el="names"] > * { background: #fff; font: 13px/16px sans-serif }</style><div id="box">${markup(part, attrs, part === 'hidden-controls' ? 'parts' : 'instruments')}</div>
  <script type="module">import * as own from '${js}'; import { mount } from './lib/core.js'; const part = window.part = document.querySelector('[data-part]'); window.told = []; document.addEventListener('partchange', e => { const { item, point, ...rest } = e.detail; told.push(rest); }); mount(document); ${more} window.ready = true;</script>`; };
const server = createServer((q, r) => { const f = q.url.slice(1); try { const body = f.endsWith('.html') ? page(f.slice(0, -5)) : f === 'board_data.js' ? GARDEN : read(f.replace(/^lib\//, '')); r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : TYPES[f.split('.').pop()] }).end(body); } catch { r.writeHead(404).end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const { http_proxy, https_proxy, HTTP_PROXY, HTTPS_PROXY, all_proxy, ALL_PROXY, ...env } = process.env;
const window_ = spawn('xvfb-run', ['-a', program], { stdio: ['pipe', 'pipe', 'ignore'], env: { ...env, LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1' } }), answers = [], waits = [];
createInterface({ input: window_.stdout }).on('line', line => { const w = waits.shift(); if (w) w(line); else answers.push(line); });
const say = line => window_.stdin.write(`${line}\n`), ask = async script => { say(`J ${script.replaceAll('\n', ' ')}`); const line = answers.shift() ?? await new Promise(done => waits.push(done)); if (line.startsWith('ERR')) throw new Error(line); return JSON.parse(line); };
const open = async name => { say(`L http://127.0.0.1:${server.address().port}/${name}.html`); for (let i = 0; i < 50; i++) { if (await ask('return JSON.stringify(!!window.ready)')) return; say('W 50'); } throw new Error(`${name} does not start`); };
const now = more => ask(`return JSON.stringify({ y: Math.round(scrollY), told: told.splice(0), ${more ?? ''} })`), wait = ms => say(`W ${ms}`);
const tap = (...at) => { at.forEach(([x, y], i) => say(`D ${i} ${x} ${y}`)); wait(40); at.forEach(([x, y], i) => say(`U ${i} ${x} ${y}`)); wait(400); };
/** One or more fingers along a way, in steps of a frame, that rest at the end. */
const stroke = (from, ...ways) => { let at = from.map(p => [...p]); at.forEach(([x, y], i) => say(`D ${i} ${x} ${y}`)); for (const [dx, dy] of ways) { const start = at; for (let k = 1; k <= 8; k++) { at = start.map(([x, y]) => [x + dx * k / 8, y + dy * k / 8]); at.forEach(([x, y], i) => say(`M ${i} ${x} ${y}`)); wait(16); } } wait(200); at.forEach(([x, y], i) => say(`U ${i} ${x} ${y}`)); wait(400); };
let bad = 0;
const is = (what, good, seen) => { if (!good) bad++; console.log(`${good ? 'good' : 'BAD '} ${what}${good ? '' : `: ${JSON.stringify(seen)}`}`); };

// the box is from 25, 200 to 365, 540. The mark at the right of a radar: 345, 370
for (const name of ['radar', 'bloom']) {
  await open(name);
  tap([345, 370]); let s = await now(); is(`${name}: a tap acts one time`, s.told.length === 1 && s.told[0].by === 'hand' && s.y === 0, s);
  stroke([[300, 450]], [0, -200]); s = await now(); is(`${name}: a swipe up scrolls the page and does nothing else`, s.y > 100 && !s.told.length, s);
  const low = s.y; stroke([[300, 250]], [0, 100]); s = await now(); is(`${name}: a swipe down scrolls back`, s.y < low - 40 && !s.told.length, s);
  await ask('scrollTo(0, 0); return 1'); wait(200);
  stroke([[100, 480]], [60, 0], [0, -200]); s = await now(); is(`${name}: across first, then up: the page scrolls`, s.y > 60 && !s.told.length, s);
  await ask('scrollTo(0, 0); return 1'); wait(200);
  tap([345, 370], [45, 370]); s = await now(); is(`${name}: two fingers do nothing`, !s.told.length, s);
  stroke([[80, 370]], [200, 0]); s = await now(); is(`${name}: a stroke across does nothing`, !s.told.length && s.y === 0, s);
  tap([345, 370]); s = await now(); is(`${name}: and the next tap is heard`, s.told.length === 1, s);
}
await open('held'); stroke([[300, 450]], [0, -200]); let s = await now(); is('radar with no option: the page stands, and the finger acts when it comes down', s.y <= 30 && // WebKitGTK gives the first step to the page before it asks; so it did with the files from before
  s.told.length >= 1, s);
await open('thread');
const years = 'years: Math.round(part.querySelector("[data-el=years]").scrollTop)', to = async (y, years) => { await ask(`scrollTo(0, ${y}); part.querySelector("[data-el=years]").scrollTop = ${years}; return 1`); wait(400); return now('years: Math.round(part.querySelector("[data-el=years]").scrollTop)'); };
{ let a = await to(100, 0); stroke([[200, 200]], [0, 80]); let b = await now(years); is('thread, the first year, on to the top of the page: the page scrolls', b.y < a.y - 30 && b.years === 0, [a, b]);
  a = await to(100, 0); stroke([[200, 400]], [0, -200]); b = await now(years); is('thread, the first year, on through the years: the years scroll', b.years > 80 && b.y === a.y, [a, b]);
  await to(100, 1e6); a = await to(100, 1e6); stroke([[200, 400]], [0, -200]); b = await now(years); is('thread, the last year, on down the page: the page scrolls', b.y > a.y + 80 && Math.abs(b.years - a.years) < 3, [a, b]);
  a = await to(100, 600); stroke([[200, 200]], [0, 150]); b = await now(years); is('thread, between: the years scroll', b.years < a.years - 60 && b.y === a.y, [a, b]); }
await open('sphere'); wait(4000);
{ const q = 'q: Math.atan2(ball.m[2], ball.m[8])', a = await now(q); stroke([[150, 370]], [120, 0]); const b = await now(q); is('sphere: a finger turns the ball, and the page stands', Math.abs(b.q - a.q) > 0.3 && b.y === 0, [a, b]);
  wait(1200); const names = await now("names: [...part.querySelectorAll('[data-el=names] > *')].map(n => n.textContent)"); is('sphere: names are there', names.names.length >= 4, names); }
await open('hidden');
{ const where = await ask("const r = part.querySelector('button').getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2])"), state = "pressed, hidden: part.hasAttribute('data-hidden')";
  tap(where); let s = await now(state); is('hidden controls: they are shown, a tap presses', s.pressed === 1, s);
  await ask("part.setAttribute('data-hidden', ''); return 1"); tap(where); s = await now(state); is('hidden controls: the touch that brings them back presses nothing', s.pressed === 1 && !s.hidden, s);
  tap(where); s = await now(state); is('hidden controls: the next one presses', s.pressed === 2, s);
  await ask("part.setAttribute('data-after', '0.4'); part.removeAttribute('data-hidden'); return 1"); say(`D 0 ${where.join(' ')}`); wait(1000); s = await now(state); is('hidden controls: nothing goes away under a finger', !s.hidden, s);
  say(`U 0 ${where.join(' ')}`); wait(900); s = await now(state); is('hidden controls: and they go when it has left', s.hidden, s); }
console.log(bad ? `${bad} bad` : 'all good');
window_.stdin.end(); server.close(); rmSync(folder, { recursive: true, force: true });
process.exitCode = bad ? 1 : 0;
