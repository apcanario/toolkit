// rcl before and after, pixel by pixel, with no tolerance: each component that moved, in each state, light and dark, dense, on a phone and on a desktop, right to left, with forced colours.
//   git worktree add --detach /tmp/before origin/main; node docs/plans/ar-21/same.mjs /tmp/before . rcl state,tag,count [folder for pictures of what differs]
// Each side is drawn by its own board_build.py and runs its own library. Exit 1 when one pixel differs.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [before, after, look, names, out] = process.argv.slice(2), parts = names.split(',');
const DUMP = `
import sys, json; sys.path.insert(0, 'ui/gallery')
import board_build as b
board = b.read(check=False); k = board.looks[sys.argv[1]]
print(json.dumps({"css": k.css, "faces": b.inside(k), "lib": board.lib, "frame": board.frame, "cells": {p: b.board_still.dress(board.form[p]["bare"], k.markup.get(p, "")) for p in sys.argv[2].split(",")}}))`;
const sides = [before, after].map(at => ({ at: resolve(at), ...JSON.parse(execFileSync('python3', ['-c', DUMP, look, names], { cwd: at, maxBuffer: 1 << 28 })) }));
const page = (s, part, n) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${part}</title><style>body{margin:0;background:#8b8b8b}#host{width:358px;height:520px}${s.faces}</style><div id="host"><template shadowrootmode="open"><style>${s.lib}\n${s.frame}\n${s.css}</style><div data-item="${part}" style="height:100%;grid-template:minmax(0,1fr)/minmax(0,1fr)"><div data-cell="${part}">${s.cells[part]}</div></div></template></div>
<script type="module">const root = document.getElementById('host').shadowRoot; window.root = root; import { mount } from '/${n}/ui/lib/core.js'; for (const p of new Set([...root.querySelectorAll('[data-part]')].map(e => e.dataset.part))) if (${JSON.stringify(parts.concat('button'))}.includes(p) && ${JSON.stringify(parts.concat('button').filter(p => existsSync(join(s.at, 'ui/lib', `${p}.js`))))}.includes(p)) await import('/${n}/ui/lib/' + p + '.js'); mount(root); window.ready = true;</script></html>`;
const server = createServer((q, r) => { const [, n, ...rest] = q.url.split('/'), s = sides[n]; if (!s) return r.writeHead(404).end(); if (rest[0] === 'page') return r.writeHead(200, { 'content-type': 'text/html' }).end(page(s, rest[1], n)); const f = join(s.at, ...rest); existsSync(f) ? r.writeHead(200, { 'content-type': extname(f) === '.js' ? 'text/javascript' : 'text/plain' }).end(readFileSync(f)) : r.writeHead(404).end(); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
// what an app or a person can make of a part: [name, script on the root]
const all = (sel, act) => `for (const e of root.querySelectorAll('${sel}')) { ${act} }`;
// the main button is a class in the drawing by hand and an attribute in the base
const MAIN = all('button', "if (root.querySelector('[data-place]')) e.dataset.kind = 'main'; else e.classList.add('pri')");
const FORMS = { state: [], tag: [['off', all('[data-el="remove"]', 'e.disabled = true')], ['off by aria', all('[data-el="remove"]', "e.setAttribute('aria-disabled', 'true')")]], count: [['0', all('[data-part="count"]', "e.dataset.count = 0; e.hidden = true")]],
  'large-number': [['down and bad', all('[data-el="trend"]', "e.dataset.way = 'down'; e.dataset.bad = ''")], ['wide', all('[data-el="group"]', "e.dataset.wide = ''")]], 'record-facts': [['names at the side', all('[data-part="record-facts"]', "e.dataset.names = 'side'")], ['off', all('button', 'e.disabled = true')], ['busy', all('button', "e.setAttribute('aria-busy', 'true')")], ['no act', all('button', 'e.remove()')], ['main', MAIN], ['main, off by aria', MAIN + all('button', "e.setAttribute('aria-disabled', 'true')")], ['main, off', MAIN + all('button', 'e.disabled = true')]],
  'nothing-here': [['no step', all('button', 'e.remove()')], ['off', all('button', "e.setAttribute('aria-disabled', 'true')")], ['long', all('[data-el="title"], [data-el="text"]', "e.textContent = 'Donaudampfschifffahrtsgesellschaft '.repeat(4)")]],
  person: [['large', all('[data-part="person"]', "e.dataset.large = ''")], ['letters', all('img', "e.remove()") + all('[data-part="person"]', "e.dataset.is = 'letters'")], ['rest open', all('[data-el="rest"]', "e.setAttribute('aria-expanded', 'true')")]],
  'split-button': [['open', "root.querySelector('[data-el=\"more\"]').click();"], ['off', all('[data-el="main"], [data-el="more"]', 'e.disabled = true')], ['busy', "root.querySelector('[data-el=\"main\"]').setAttribute('aria-busy', 'true')"]],
  'button-group': [['off', all('button', "e.setAttribute('aria-disabled', 'true')")], ['busy', "const [x, ...y] = root.querySelectorAll('button'); x.setAttribute('aria-busy', 'true'); for (const e of y) { e.dataset.waits = ''; e.setAttribute('aria-disabled', 'true'); }"], ['under each other', all('[data-part="button-group"]', "e.dataset.upright = ''")]],
  menu: [['open', "root.querySelector('[data-el=\"opener\"]').click();"], ['level below open', "root.querySelector('[data-el=\"opener\"]').click(); setTimeout(() => root.querySelector('[popovertarget=\"send-to\"]').click(), 60);"]],
  popover: [['open', "root.querySelector('[data-el=\"opener\"]').click();"]], tooltip: [['open', all('[data-part="tooltip"]', 'e.showPopover()')]],
  'cut-words': [['open', all('[data-el="all"]', 'e.click()')], ['nothing cut', all('[data-el="words"]', "e.textContent = 'Short'") + all('[data-el="all"]', 'e.hidden = true')]] };
// each state of each contract, and the picture that has it: a state with none stops the run. Two of `button` are in no picture, for the button of rcl has no such drawing outside its own tile, which moves with AR-22: pressed on, and a sign
const SEEN = { 'split-button': 'rest hover focus pressed disabled busy menu-open dense', 'button-group': 'rest hover focus pressed disabled busy the-others-wait under-each-other dense', menu: 'closed open opening closing rest hover focus pressed off on level-below-open dense', popover: 'closed open opening closing dense', tooltip: 'closed open opening closing dense', state: 'neutral information at-work success warning fault dense', tag: 'rest only-words can-go hover focus pressed disabled dense', count: 'new quiet cut point none dense', 'large-number': 'rest hover focus pressed up down the-same up-and-bad down-and-bad on-its-way no-value dense', 'record-facts': 'rest no-value names-at-the-side dense', 'nothing-here': 'rest with-no-next-step dense', person: 'picture letters alone large nobody hover focus pressed dense', 'cut-words': 'cut open whole hover focus pressed dense' };
for (const p of parts) { const lost = Object.keys(JSON.parse(readFileSync(join(sides[1].at, 'ui/lib/parts', `${p}.json`), 'utf8')).states).filter(n => !(SEEN[p] ?? '').split(' ').includes(n.replaceAll(' ', '-'))); if (lost.length) { console.log(`${p}: no picture of ${lost.join(', ')}. Add it to FORMS and SEEN`); process.exit(2); } }
// a lower level of a menu and the words of a tooltip come by themselves after a moment: both sides wait for them, in ms
const OPENS = { menu: 600, tooltip: 900, popover: 300, 'split-button': 300 };
const VIEWS = [[358, 'light', ''], [358, 'dark', ''], [595, 'light', ''], [1100, 'dark', ''], [358, 'light', 'dense'], [595, 'dark', 'dense'], [358, 'light', 'rtl'], [358, 'light', 'forced']];
// no partial raster: with it Chromium paints the edge of a sign in two ways, also with main against main
const browser = await chromium.launch({ args: ['--disable-partial-raster'], ...process.env.VERIFY_CHROMIUM && { executablePath: process.env.VERIFY_CHROMIUM } }); let shots = 0; const red = [];
async function one(part) {
  const tabs = await Promise.all(sides.map(async (_, i) => { const t = await browser.newPage({ viewport: { width: 1200, height: 560 }, reducedMotion: 'reduce' }); t.on('pageerror', e => red.push(`${part} ${i}: ${e.message}`)); return t; }));
  const both = f => Promise.all(tabs.map(f));
  const compare = async name => { shots++; const [a, b] = await both(t => t.locator('#host').screenshot({ animations: 'disabled' })); if (a.equals(b)) return; const apart = await differs(tabs[0], a, b); if (!apart[0]) return; red.push(`${part} / ${name}: ${apart[0]} pixels, at most ${apart[1]} steps of 255, in ${apart[2]}`); if (out) { mkdirSync(out, { recursive: true }); const f = `${part}-${name}`.replace(/\W+/g, '-'); writeFileSync(join(out, `${f}-0.png`), a); writeFileSync(join(out, `${f}-1.png`), b); } };
  for (const [name, act] of [['rest', ''], ...FORMS[part] ?? []]) for (const [wide, mode, more] of VIEWS) {
    await both((t, i) => t.goto(`http://127.0.0.1:${server.address().port}/${tabs.indexOf(t)}/page/${part}`)); await both(t => t.emulateMedia({ forcedColors: more === 'forced' ? 'active' : 'none', reducedMotion: 'reduce' }));
    await both(t => t.waitForFunction(() => window.ready, null, { timeout: 5000 })); await both(t => t.evaluate(([w, m, x]) => { const h = document.getElementById('host'); h.style.width = w + 'px'; h.dataset.mode = m; if (x === 'dense') h.dataset.size = x; if (x === 'rtl') document.documentElement.dir = h.dir = x; }, [wide, mode, more]));
    if (act) await both(t => t.evaluate(new Function('const root = window.root;' + act)));
    await both(t => t.evaluate(async () => { await document.fonts.ready; await new Promise(r => setTimeout(r, 400)); })); const at = `${name} ${wide} ${mode} ${more}`.trim(); await compare(at);
    // by name and not by place: the markup by hand can have a box before its button
    const n = await both(t => t.evaluate(() => [...window.root.querySelectorAll('button:not([hidden]), a')].map(e => [`${e.dataset.el} ${e.getAttribute('value')} ${e.getAttribute('aria-label')} ${e.textContent}`, e]).sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0).map(([, e], i) => { e.dataset.nth = i; }).length)).then(l => l[0]);
    for (let i = 0; i < Math.min(n, 8); i++) {
      const it = t => t.locator(`#host [data-nth="${i}"]`);
      if (part in OPENS) await both(t => t.waitForTimeout(OPENS[part]));
      if (await it(tabs[0]).evaluate(e => e.disabled || !e.checkVisibility() || !!e.closest('[popover]:not(:popover-open)'))) continue;
      let gone = false; await both(t => it(t).hover({ force: true, timeout: 3000 }).catch(e => { if (!/not visible/.test(e.message)) throw e; gone = true; })); if (gone) { await both(t => t.mouse.move(1190, 550)); continue; } // its menu closed under the mouse, on both sides or on one: what stands there is compared at the next step
      if (part in OPENS) await both(t => t.waitForTimeout(OPENS[part])); await compare(`${at}, hover ${i}`);
      await both(t => t.mouse.down()); if (part in OPENS) await both(t => t.waitForTimeout(OPENS[part])); await compare(`${at}, pressed ${i}`); await both(t => t.mouse.move(1190, 550)); await both(t => t.mouse.up());
      await both(async t => { await t.evaluate(() => window.root.activeElement?.blur()); await t.keyboard.press('Shift'); await it(t).focus(); }); await compare(`${at}, focus ${i}`); await both(t => t.evaluate(() => window.root.activeElement?.blur()));
    }
  }
  await both(t => t.close());
}
const differs = (tab, a, b) => tab.evaluate(async ([a, b]) => { const px = async s => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); }; const [x, y] = [await px(a), await px(b)]; if (x.width !== y.width || x.height !== y.height) return [1e9, 255, 'the size']; let n = 0, most = 0, box = [1e9, 1e9, 0, 0]; for (let i = 0; i < x.data.length; i += 4) { const d = Math.max(...[0, 1, 2].map(k => Math.abs(x.data[i + k] - y.data[i + k]))); if (d) { n++; most = Math.max(most, d); const p = i / 4, u = p % x.width, v = Math.floor(p / x.width); box = [Math.min(box[0], u), Math.min(box[1], v), Math.max(box[2], u), Math.max(box[3], v)]; } } return [n, most, `x ${box[0]} to ${box[2]}, y ${box[1]} to ${box[3]}`]; }, [a.toString('base64'), b.toString('base64')]);
const [share, of] = (process.env.SHARE ?? '1/1').split('/').map(Number), list = parts.filter((_, i) => i % of === share - 1); await Promise.all([0, 1, 2, 3].map(async () => { while (list.length) await one(list.shift()); }));
await browser.close(); server.close();
console.log(`${look}${of > 1 ? `, share ${share} of ${of}` : ''}: ${parts.filter((_, i) => i % of === share - 1).length} components, ${shots} pairs of pictures, ${red.length} differ`); red.slice(0, 60).forEach(r => console.log(' ', r)); process.exitCode = red.length ? 1 : 0;
