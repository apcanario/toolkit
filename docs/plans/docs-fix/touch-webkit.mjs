// The repairs of DOCS-FIX that a finger feels, in a WebKit: real touches into a window of WebKitGTK, with the program of ../lib-swipe/touch-webkit.c. It is not Safari on a phone.
//   apt-get install libwebkit2gtk-4.1-dev gcc pkg-config xvfb;   node docs/plans/docs-fix/touch-webkit.mjs [ui/lib of another version]
import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const ROOT = new URL('../../../', import.meta.url).pathname, LIB = resolve(process.argv[2] ?? join(ROOT, 'ui/lib')), read = f => readFileSync(join(LIB, f), 'utf8');
const folder = mkdtempSync(join(tmpdir(), 'touch-')), program = join(folder, 'touch');
execSync(`gcc ${join(ROOT, 'docs/plans/lib-swipe/touch-webkit.c')} -o ${program} $(pkg-config --cflags --libs webkit2gtk-4.1)`, { shell: '/bin/bash', stdio: ['ignore', 'ignore', 'inherit'] });
const ROSE = "{ id: 'rose', kind: 'Flowers', name: 'Rose', line: 'Planted in May.', near: [1, 2, 3, 4].map(i => ({ id: i, name: 'Near ' + i })), actions: [{ id: 'keep', name: 'Keep' }] }";
/** A page with one part in a box, 340 px wide, from 25, 200. */
const page = (part, high, more) => `<!doctype html><meta name="viewport" content="width=device-width"><style>${read(`instruments/${part}.css`)} body { margin: 0; height: 4000px } #box { width: 340px; height: ${high}px; margin: 200px 25px }</style><div id="box">${read(`instruments/${part}.html`)}</div>
  <script type="module">import * as own from './lib/instruments/${part}.js'; import { mount } from './lib/core.js'; const part = window.part = document.querySelector('[data-part]'); mount(document); ${more} window.ready = true;</script>`;
const PAGES = { card: page('picked-card', 340, `own.show(part, ${ROSE});`), low: page('picked-card', 150, `own.show(part, ${ROSE});`),
  rail: page('filter-rail', 60, "own.fill(part, { sections: [{ id: 'g', name: 'Beds', items: [{ id: 'a', name: 'Trees', count: 3 }, { id: 'b', name: 'Herbs', count: 4 }] }] });"),
  sheet: `<!doctype html><meta name="viewport" content="width=device-width"><style>${read('lib.css')}</style>${read('parts/sheet.html')}<script type="module">window.wrong = []; addEventListener('error', e => wrong.push(e.message)); await import('./lib/sheet.js'); const { mount } = await import('./lib/core.js'); mount(document); window.ready = true;</script>` };
PAGES.edit = `<!doctype html><meta name="viewport" content="width=device-width"><style>${read('lib.css')} body { margin: 0; padding: 200px 0 0 20px } button { min-width: 44px; min-height: 44px }</style>${read('parts/edit-list.html')}<script type="module">import './lib/edit-list.js'; import { mount } from './lib/core.js'; const part = window.part = document.querySelector('[data-part]'); window.told = []; part.addEventListener('partchange', e => told.push(e.detail.what)); mount(document);
  window.mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; window.redraw = () => { const [x, y] = mid(part.querySelector('[data-el=add]')); part.innerHTML = part.innerHTML; const [a, b] = mid([...part.querySelectorAll('[data-el=remove]')].at(-1)); Object.assign(part.style, { position: 'relative', left: x - a + 'px', top: y - b + 'px' }); }; window.ready = true;</script>`;
PAGES.reader = page('trail-reader', 400, "own.open(part, 'one');").replace('mount(document); own', "own.fill(part, { draw(id, box) { box.innerHTML = '<h1>One</h1><p style=\"height: 700px\">Text</p>'; return { name: 'One', kind: 'Page' }; } }); mount(document); own");
const server = createServer((q, r) => { const f = q.url.slice(1); try { const html = f.endsWith('.html'), body = html ? PAGES[f.slice(0, -5)] : read(f.replace(/^lib\//, '')); r.writeHead(200, { 'content-type': `${html ? 'text/html' : 'text/javascript'}; charset=utf-8` }); r.end(body); } catch { r.writeHead(404); r.end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const { http_proxy, https_proxy, HTTP_PROXY, HTTPS_PROXY, all_proxy, ALL_PROXY, ...env } = process.env;
const view = spawn('xvfb-run', ['-a', program], { stdio: ['pipe', 'pipe', 'ignore'], env: { ...env, LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1' } }), answers = [], waits = [];
createInterface({ input: view.stdout }).on('line', line => { const w = waits.shift(); if (w) w(line); else answers.push(line); });
const say = line => view.stdin.write(`${line}\n`), wait = ms => say(`W ${ms}`);
const ask = async script => { say(`J ${script}`); const line = answers.shift() ?? await new Promise(done => waits.push(done)); if (line.startsWith('ERR')) throw new Error(line); return JSON.parse(line); };
const open = async name => { say(`L http://127.0.0.1:${server.address().port}/${name}.html`); for (let i = 0; i < 50; i++) { if (await ask('return JSON.stringify(!!window.ready)')) return; wait(50); } throw new Error(`${name} does not start`); };
const stroke = ([x, y], dy) => { say(`D 0 ${x} ${y}`); for (let k = 1; k <= 8; k++) { say(`M 0 ${x} ${y + dy * k / 8}`); wait(16); } wait(150); say(`U 0 ${x} ${y + dy}`); wait(500); };
const now = () => ask('const c = part.querySelector("[data-el=card]"); return JSON.stringify({ page: Math.round(scrollY), card: Math.round(c.scrollTop), more: c.scrollHeight - c.clientHeight })');
let bad = 0;
const is = (what, good, seen) => { if (!good) bad++; console.log(`${good ? 'good' : 'BAD '} ${what}: ${JSON.stringify(seen)}`); };

await open('card'); stroke([195, 480], -200); let s = await now(); is('picked card with room: the page scrolls', s.page > 60 && s.more <= 0, s);
await open('low'); stroke([195, 300], -40); s = await now(); is('picked card with no room: the card scrolls first', s.card > 0 && s.more > 0, s);
await ask('scrollTo(0, 0); part.querySelector("[data-el=card]").scrollTop = 1e6; return 1'); wait(400); stroke([195, 300], -200); s = await now(); is('at its end the page goes on', s.page > 60, s);
await open('reader'); wait(500); const read_ = () => ask('return JSON.stringify({ page: Math.round(scrollY), text: Math.round(part.querySelector("[data-el=body]").scrollTop) })');
stroke([195, 520], -100); s = await read_(); is('trail reader: the text scrolls first', s.text > 40 && s.page === 0, s);
await ask('part.querySelector("[data-el=body]").scrollTop = 1e6; return 1'); wait(400); stroke([195, 520], -200); s = await read_(); is('at its end the page goes on', s.page > 60, s);
await open('rail'); const list = () => ask('return JSON.stringify({ page: Math.round(scrollY), open: part.querySelector("[data-el=list]").matches(":popover-open") })');
await ask('part.querySelector("[data-el=rail]").click(); return 1'); wait(200); s = await list(); is('filter rail: the list opens', s.open, s);
await ask('scrollTo(0, 100); return 1'); wait(300); s = await list(); is('it stays while its rail is in the window', s.open, s);
await ask('scrollTo(0, 600); return 1'); wait(300); s = await list(); is('it goes with its rail', !s.open && s.page === 600, s);
await open('sheet'); await ask('document.querySelector("[data-opens]").click(); return 1'); wait(300);
const sheet = () => ask('return JSON.stringify({ open: document.querySelector("dialog").open, wrong })');
s = await sheet(); is('sheet: it opens', s.open && !s.wrong.length, s); say('D 0 4 4'); wait(40); say('U 0 4 4'); wait(500); s = await sheet(); is('a tap beside it closes it', !s.open && !s.wrong.length, s);
await open('edit'); const p = await ask('return JSON.stringify(mid(part.querySelector("[data-el=add]")))');
say(`D 0 ${p.join(' ')}`); wait(40); await ask('redraw(); return 1'); wait(60); say(`U 0 ${p.join(' ')}`); wait(500); s = await ask('return JSON.stringify({ told, rows: part.querySelectorAll("[data-el=row]").length })'); is('edit list drawn again under a press on Add: no row goes', s.rows === 3 && !s.told.length, s);
say(`D 0 ${p.join(' ')}`); wait(40); say(`U 0 ${p.join(' ')}`); wait(500); s = await ask('return JSON.stringify({ told, rows: part.querySelectorAll("[data-el=row]").length })'); is('and the next tap on the cross counts', s.rows === 2, s);
view.stdin.end(); server.close(); rmSync(folder, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
