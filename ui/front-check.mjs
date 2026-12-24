#!/usr/bin/env node
// The front check: is a look (a folder of ui/fronts/) complete, correct, and not a copy of another one? How to read it: ui/lib/README.md has the contract, this file has the rules.
//   node ui/front-check.mjs ui/fronts/<name>... [--part button,row] [--json] [--known ui/front-known.json]
// It opens each part in each mode in Chromium, puts each control in each state of the contract, and judges the pixels.
// One line per fault, then a summary. Exit 0: no fault. 1: faults. 2: it could not run.
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { basename, dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { change, changed, crossed, cutInk, decode, drawnAt, edge, ink, mark, share } from './front-check-pixels.mjs';

const run = promisify(execFile), UI = dirname(fileURLToPath(import.meta.url)), LIB = join(UI, 'lib');
export const MODES = ['light', 'dark'];

// ---- the numbers -----------------------------------------------------------------------------------------------------------------------
const TEXT = 4.5, LARGE = 3, SHAPE = 3, ROUND = .05; // contrast; a colour in 8 bits is off by up to .05
const DRAWN = 12;       // pixels that must change, or nobody sees the state
const FOCUS_AREA = 64;  // pixels of a focus mark at 3:1: a dot of 8 by 8
const CUT = 8;           // pixels of a focus frame in the letters of a word: less is the round of an edge
const MOVED = 1;         // px that a press may move another target: the half pixel of a layout
const ICON_AREA = 20, MARK_AREA = 24, SLIDER_AREA = 60;
const PICTURE = 52;      // px: what is larger is no mark, it is a picture
const LINE = 8;          // px: what is lower is a line
const SAYS = .03;        // of the pixels of a picture that a value or a state must change, or it says nothing
const TOLD = 400;        // or so many pixels, 20 by 20: a figure on a large picture
const PICTURES = 3;      // the pictures of a look that may say nothing
const OWN = ['switch', 'tab', 'summary']; // controls that a look draws the state of: a sky with a boat is a switch
const ALIKE = .8;       // plan, part 1: two looks that share more than this part of the styles of a part are one look
// the tiles of the board (ui/gallery/frame.css): [screen, width, height of the tile]
const TILES = [[320, 288, 184], [360, 158, 184], [390, 173, 184], [1000, 174, 222], [1920, 595, 221]];
const TALL = [[1000, 174, 452], [1920, 283, 454]]; // the sheet, over two rows
const TILE_HIGH = 200;  // the first row of the board, on a phone
// the group "Form" of the board: the fields and buttons of the library in the states that an app has them in. It is no part, so it has no contract: its bare markup is in ui/gallery/board_form.html. [height of its tile (frame.css)]
const FORM = { 'text-field': 336, 'typed-fields': 336, 'fixed-fields': 190, 'form-buttons': 128 };
const FORM_TILES = [[320, 288], [360, 328], [390, 358], [1000, 230], [1920, 595]];
const sizeOf = part => part in FORM ? { w: 358, h: FORM[part] } : { w: 173, h: TILE_HIGH };
const AT = { x: 24, y: 24 }, SCREEN = { width: 390, height: 600 };

// ---- the contract ------------------------------------------------------------------------------------------------------------------------
/** What the check does with each state of a contract. A state that is not here is a fault, so a new part or a new state cannot be forgotten. */
const HANDLED = {
  button: 'rest hover focus pressed disabled busy on', choice: 'rest hover focus pressed chosen disabled', switch: 'off on hover focus pressed disabled',
  slider: 'rest focus dragging disabled minimum maximum', tabs: 'rest hover focus pressed chosen disabled|panel off', disclosure: 'closed open hover focus pressed',
  pager: 'rest hover focus pressed|at an end', field: 'rest hover focus empty disabled|not valid|read only', row: 'rest current|when it holds an a or a button',
  card: 'rest|when it is an a or a button', sheet: 'closed open opening closing backdrop', toast: 'closed open opening closing',
  'text-field': 'rest hover focus empty disabled|not valid|read only', 'typed-fields': 'rest hover focus', 'fixed-fields': 'rest focus', 'form-buttons': 'rest hover focus pressed disabled busy',
};
/** The first words of each line of `order` in a contract: how the check reads it. */
const WAYS = ['left to right', 'as one reads', 'low at the left'];
const orderOf = part => part in FORM ? {} : JSON.parse(readFileSync(join(LIB, 'parts', `${part}.json`), 'utf8')).order ?? {};
const bareOf = part => part in FORM ? readFileSync(join(UI, 'gallery/board_form.html'), 'utf8').split(`<template data-tile="${part}">`)[1].split('</template>')[0] : readFileSync(join(LIB, 'parts', `${part}.html`), 'utf8');
const statesOf = part => (HANDLED[part] ?? '').split('|').flatMap((s, i) => i ? [s] : s.split(' '));

export function contract(lib = LIB) {
  const parts = readdirSync(join(lib, 'parts')).filter(f => f.endsWith('.json') && !f.endsWith('.guide.json')).map(f => basename(f, '.json')), faults = [];
  for (const part of parts) {
    const states = Object.keys(JSON.parse(readFileSync(join(lib, 'parts', `${part}.json`), 'utf8')).states);
    for (const s of states) if (!statesOf(part).includes(s)) faults.push({ look: 'lib', part, state: s, rule: 'contract', reason: 'front-check.mjs does not know this state: add it to HANDLED and to TAKES in front-check-page.js' });
  }
  for (const part of parts) {
    const { elements, order = {} } = JSON.parse(readFileSync(join(lib, 'parts', `${part}.json`), 'utf8'));
    for (const [names, words] of Object.entries(order)) {
      if (!WAYS.some(w => words.startsWith(w))) faults.push({ look: 'lib', part, rule: 'contract', reason: `the order of ${names} begins with none of these: ${WAYS.join(', ')}` });
      for (const name of names.split(', ')) if (!elements[name]) faults.push({ look: 'lib', part, rule: 'contract', reason: `order names ${name}, which is no element of the part` });
    }
  }
  const css = noComments(readFileSync(join(lib, 'lib.css'), 'utf8')), found = [...css.matchAll(/([\w-]+)\s*:\s*[^;{}]+;/g)].map(m => m[1]);
  for (const name of found) if (!['display', 'overflow', 'font-size'].includes(name)) faults.push({ look: 'lib', rule: 'library style', reason: `lib.css sets ${name}: the library has no look` });
  return { parts, faults };
}

// ---- rules that read the files -----------------------------------------------------------------------------------------------------------------
const noComments = text => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
const lineOf = (text, at) => text.slice(0, at).split('\n').length;
const read = path => existsSync(path) ? readFileSync(path, 'utf8') : null;
const places = html => { const count = {}; for (const m of html.matchAll(/data-el="([^"]+)"/g)) count[m[1]] = (count[m[1]] ?? 0) + 1; return count; };

const STATE_NAME = 'aria-[\\w-]+|role|tabindex|hidden|open|disabled|value|checked|selected|data-(?:at|count|mode|el|part|value|many|controlled)';
const WRITES = [
  [new RegExp(`\\b(?:set|remove|toggle)Attribute(?:NS)?\\(\\s*(?:null\\s*,\\s*)?['"\`](?:${STATE_NAME})['"\`]`, 'g'), 'an attribute of state'],
  [/\.(?:aria[A-Z]\w*|role|tabIndex|hidden|open|disabled|value|valueAsNumber|checked|selected|indeterminate|readOnly)\s*(?:[-+*/|&?]{0,2}=(?!=)|\+\+|--)/g, 'a property of state'],
  [/\.dataset\.(?:at|count|mode|el|part|value|many|controlled)\s*(?:[-+*/|&?]{0,2}=(?!=)|\+\+|--)/g, 'data of a part'],
  [/\.(?:focus|blur|click|showModal|show|close|requestClose|showPopover|hidePopover|togglePopover|dispatchEvent|setCustomValidity|setRangeText|stepUp|stepDown|reset)\s*\(/g, 'a call that changes the state or the focus'],
];
const NAMES = /--ks?-[\w-]+|(?<=\.)k-[\w-]+|(?<=class="(?:[^"]*\s)?)k-[\w-]+/g;

function readFront(folder, parts) {
  const look = basename(folder), faults = [], say = (rule, reason, more = {}) => faults.push({ look, rule, reason, ...more });
  const css = read(join(folder, 'components.css')), script = read(join(folder, 'front.js')), markup = {}, broken = new Set();
  for (const file of ['components.css', 'design/tokens.json', 'roles.json', 'app.toml']) if (!existsSync(join(folder, file))) say('missing', `${file} is not there`);

  for (const part of parts) {
    const html = read(join(folder, 'markup', `${part}.html`)), bare = places(bareOf(part));
    // a look that is not on the board can be without the group; one that has a tile of it has all
    if (html === null && part in FORM && !Object.keys(FORM).some(p => existsSync(join(folder, 'markup', `${p}.html`)))) { broken.add(part); continue; }
    if (html === null) { say('missing', `markup/${part}.html is not there`, { part }); broken.add(part); continue; }
    markup[part] = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, '');
    const own = places(markup[part]);
    for (const name of new Set([...Object.keys(bare), ...Object.keys(own)])) {
      if ((bare[name] ?? 0) === (own[name] ?? 0)) continue;
      say('missing', `markup/${part}.html has ${own[name] ?? 0} of data-el="${name}", the part has ${bare[name] ?? 0}`, { part }); broken.add(part);
    }
    const words = markup[part].replace(/<[^>]*>/g, '').trim();
    if (words) say('markup words', `markup/${part}.html has words of its own: "${words.slice(0, 40)}"`, { part });
    if (/<script|\son\w+=/i.test(markup[part])) say('state write', `markup/${part}.html has a script`, { part });
  }

  const texts = [['components.css', css && noComments(css)], ['front.js', script && noComments(script).replace(/(^|[^:'"`\w])\/\/.*$/gm, '$1')], ['design/tokens.json', read(join(folder, 'design/tokens.json'))], ...parts.map(p => [`markup/${p}.html`, markup[p]])].filter(([, t]) => t);
  for (const [file, text] of texts) {
    const all = (pattern, rule, reason) => { for (const m of text.matchAll(pattern)) say(rule, `${file}:${lineOf(text, m.index)} ${reason(m[0].trim())}`); };
    all(file.endsWith('.json') ? /--ks?-[\w-]+|"ks?-[\w-]+"/g : NAMES, 'k- name', m => `"${m}" is a name of the old kit`);
    if (file.endsWith('.json')) continue;
    // an SVG names its language with an address: that is no request
    all(/(?<!xmlns(?::\w+)?=["'])(?:https?:)?\/\/[\w-]+(?:\.[\w-]+)+[^\s"')]*/g, 'network', m => `asks the network for ${m}`);
    all(/url\(\s*["']?(?:\.\.\/|\/)[^)]*\)/g, 'import', m => `${m} is outside the folder of the look`);
  }
  if (css) {
    const text = texts[0][1];
    for (const m of text.matchAll(/@import\b[^;]*;?/g)) say('import', `components.css:${lineOf(text, m.index)} @import: a look has no shared file`);
    // what stands before a "{" and is no at-rule is a selector; words in quotes and in [attributes] are not names of elements
    for (const m of text.matchAll(/([^{};]+)\{/g)) {
      const selector = m[1].trim().replace(/"[^"]*"|'[^']*'|\[[^\]]*\]/g, s => ' '.repeat(s.length));
      if (selector.startsWith('@') && !selector.startsWith('@scope')) continue;
      const bad = selector.match(/:root\b|(?<![\w.#:-])(?:html|body)(?![\w-])/);
      if (bad) say('root selector', `components.css:${lineOf(text, m.index + m[0].indexOf(m[1].trim()))} "${m[1].trim().replace(/\s+/g, ' ').slice(0, 60)}": a look lives in :host, it does not reach ${bad[0]}`);
    }
  }
  if (script) {
    const text = texts.find(([f]) => f === 'front.js')[1];
    for (const [pattern, what] of WRITES) for (const m of text.matchAll(pattern)) say('state write', `front.js:${lineOf(text, m.index)} "${m[0].trim()}": ${what}; front.js reads state and never writes it`);
    for (const m of text.matchAll(/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b/g)) say('network', `front.js:${lineOf(text, m.index)} ${m[0]}`);
    for (const m of text.matchAll(/\bimport\s*(?:\(|[^'"`;(]*?from\s*)?\s*['"`](?!\.\/)([^'"`]+)['"`]/g)) say('import', `front.js:${lineOf(text, m.index)} imports ${m[1]}: a look takes nothing from outside its folder`);
  }
  return { look, folder, css, markup, broken, faults, script: !!script };
}

/** The tokens as CSS, and what app.toml says is the same on purpose. */
async function readTokens(front, tmp) {
  const { folder, look, faults } = front, tokens = join(folder, 'design/tokens.json'), out = join(tmp, `${look}-${Math.random().toString(36).slice(2)}.css`);
  front.purpose = {}; front.tokens = '';
  await Promise.all([
    existsSync(tokens) && run('node', [join(UI, '..', 'tokens', 'build.mjs'), tokens, out]).then(() => { front.tokens = readFileSync(out, 'utf8'); }, e => faults.push({ look, rule: 'missing', reason: `design/tokens.json does not build: ${String(e.stderr || e.message).trim().split('\n').at(-1)}` })),
    // Node reads no TOML; Python 3.11 does, and the board needs it too
    existsSync(join(folder, 'app.toml')) && run('python3', ['-c', 'import sys, tomllib, json; print(json.dumps(tomllib.load(open(sys.argv[1], "rb")), default=str))', join(folder, 'app.toml')]).then(({ stdout }) => { front.purpose = JSON.parse(stdout).same_on_purpose ?? {}; }, e => faults.push({ look, rule: 'missing', reason: `app.toml cannot be read: ${String(e.stderr).trim().split('\n').at(-1)}` })),
  ]);
  for (const [key, why] of Object.entries(front.purpose)) {
    const [part, ...rest] = key.split('.'), state = rest.join('.');
    if (state !== 'mode' && !statesOf(part).includes(state) || !HANDLED[part]) faults.push({ look, rule: 'same_on_purpose', ...HANDLED[part] && { part, state }, reason: `"${key}" is not a part and a state of the contract ("button.busy", or "card.mode" for light and dark)` });
    else if (state === 'focus') faults.push({ look, part, state, rule: 'same_on_purpose', reason: 'a focus mark cannot be left out' });
    else if (typeof why !== 'string' || why.trim().length < 8) faults.push({ look, part, state, rule: 'same_on_purpose', reason: 'the reason is missing' });
  }
}

// ---- the page of one part ----------------------------------------------------------------------------------------------------------------------
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const FACES = /@(?:font-face|property)\b[^{]*\{[^{}]*\}\s*/g; // these do nothing in a shadow tree
const SITE = 'http://front.test';

function pageOf(front, part) {
  const css = front.css ?? '', data = {
    part, bare: bareOf(part).trim(), markup: front.markup[part], front: front.tokens + css.replace(FACES, ''),
    lib: readFileSync(join(LIB, 'lib.css'), 'utf8'), frame: readFileSync(join(UI, 'gallery', 'frame.css'), 'utf8'), start: front.script ? '/front/front.js' : null,
  };
  data.modules = [...new Set([...data.bare.matchAll(/data-part="([^"]+)"/g)].map(m => m[1]))].filter(p => existsSync(join(LIB, `${p}.js`)));
  // the ground of the page is a grey that no look has: a tile that is not drawn is seen
  return `<!doctype html><html lang="en"><title>${part}</title><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><style>body { margin: 0; background: #8b8b8b } #host { position: absolute; left: ${AT.x}px; top: ${AT.y}px }\n${(css.match(FACES) ?? []).join('\n')}</style>
<main id="host"><template shadowrootmode="open"><div style="display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 100%"><div data-cell="${part}"></div></div></template></main>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script type="module" src="/check.js"></script></html>`;
}

/** One tab that opens one part after the other. */
class Tab {
  static async open(browser) {
    const tab = new Tab(), context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 1 });
    const page = tab.page = await context.newPage();
    tab.cdp = await context.newCDPSession(page);
    tab.noise = [];
    page.on('pageerror', e => tab.noise.push({ rule: 'script', reason: String(e).split('\n')[0] }));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== SITE) { tab.noise.push({ rule: 'network', reason: `asks the network for ${url.href}` }); return route.abort(); }
      if (url.pathname === '/front/page.html') return route.fulfill({ contentType: 'text/html', body: tab.html });
      const [, where, ...rest] = decodeURIComponent(url.pathname).split('/'), base = { front: tab.folder, lib: LIB }[where];
      const file = url.pathname === '/check.js' ? join(UI, 'front-check-page.js') : base && normalize(join(base, ...rest));
      if (file && existsSync(file)) return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
      tab.noise.push({ rule: 'network', reason: `asks for ${url.pathname.replace('/front/', '')}, which is not in the folder of the look` });
      return route.fulfill({ status: 404, body: '' });
    });
    await Promise.all(['DOM.enable', 'CSS.enable', 'Animation.enable'].map(m => tab.cdp.send(m)));
    return tab;
  }
  async load(front, part, mode) {
    this.noise.length = 0; this.forced = [];
    Object.assign(this, { front, part, mode, folder: front.folder, html: pageOf(front, part).replace('id="host"', `id="host" data-mode="${mode}"`) });
    await this.page.setViewportSize(SCREEN);
    // what front.js draws moves: the pictures are taken where it stands still
    await this.page.emulateMedia({ reducedMotion: front.script ? 'reduce' : 'no-preference' });
    await this.page.goto(`${SITE}/front/page.html`);
    await this.page.waitForFunction(() => window.ready, null, { timeout: 15000 }).catch(() => { throw new Error(this.noise.map(n => n.reason).join('; ') || 'the page did not start'); });
    const { w, h } = sizeOf(part);
    await this.do('size', w, h);
  }
  do(name, ...args) { return this.page.evaluate(([n, a]) => window.check[n](...a), [name, args]); }
  async shot(clip) { return decode(Buffer.from((await this.cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { ...clip, scale: 1 } })).data, 'base64')); }
  /** The look, or the page with no words, or with bars for words. */
  async view(name, clip) { await this.do('view', name); const img = await this.shot(clip); await this.do('view', 'look'); return img; }
  /** :hover and :active on the element and all that holds it, as a pointer gives them; no pointer, so nothing is clicked and nothing gets the focus. */
  async force(id, state) {
    const classes = { hover: ['hover'], pressed: ['active'], dragging: ['active'] }[state];
    if (!classes) return;
    await this.cdp.send('DOM.getDocument', { depth: 0 });
    for (let n = await this.do('depth', id) - 1; n >= 0; n--) {
      const { result } = await this.cdp.send('Runtime.evaluate', { expression: `check.up(${id}, ${n})` }), { nodeId } = await this.cdp.send('DOM.requestNode', { objectId: result.objectId });
      await this.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: classes });
      this.forced.push(nodeId);
    }
  }
  async free() { for (const nodeId of this.forced.splice(0)) await this.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] }); }
}

const grow = (r, by) => { const x = Math.max(0, Math.floor(r.x - by)), y = Math.max(0, Math.floor(r.y - by)); return { x, y, width: Math.min(SCREEN.width, Math.ceil(r.x + r.w + by)) - x, height: Math.min(SCREEN.height, Math.ceil(r.y + r.h + by)) - y }; };
const inClip = (r, clip) => ({ x: r.x - clip.x, y: r.y - clip.y, w: r.w, h: r.h });
const whole = clip => ({ x: 0, y: 0, w: clip.width, h: clip.height });
const said = n => n.toFixed(n < 10 ? 1 : 0);

/** All that needs a browser, for one part of one look in one mode. */
async function look(tab, job) {
  const { front, part, mode, first } = job, faults = [];
  const say = (rule, reason, more = {}) => faults.push({ look: front.look, part, mode, rule, reason, ...more });
  await tab.load(front, part, mode);
  if (job.stylesOnly) { const layer = ['sheet', 'toast'].includes(part); if (layer) await tab.do('open'); return { faults: [], styles: await tab.do('styles'), base: await tab.do('bareStyles') }; }
  const tile = { x: AT.x, y: AT.y, ...sizeOf(part) }, tileClip = grow(tile, 0);
  for (const w of new Set(await tab.page.evaluate(() => window.front.wrote))) say('state write', `front.js wrote ${w} when it started`);
  if (front.script) {
    const a = await tab.shot(tileClip);
    await tab.page.waitForTimeout(350);
    if (changed(a, await tab.shot(tileClip), whole(tileClip)) >= DRAWN) { say('motion', 'front.js moves with prefers-reduced-motion', { state: 'rest' }); await tab.page.evaluate(() => window.front.stop?.()); }
  }
  // a colour that is too weak at rest is told one time, not again in each state that keeps it
  const low = new Map();
  const worse = (what, state, r) => { const was = low.get(what) ?? Infinity; if (r > was * .75) return false; low.set(what, r); if (!/rest|opens|open$/.test(state)) low.set(what, was); return true; };
  const contrast = async (texts, clip, state) => {
    const live = texts.filter(t => !t.off && t.rect.w > 2 && t.rect.h > 2);
    if (!live.length) return;
    const bare = await tab.view('bare', clip), bars = await tab.view('bars', clip), cut = live.some(t => t.cut) && [await tab.view('look', clip), await tab.view('uncut', clip)];
    // a bar does not go through the pieces of a date, nor the dots of a password: there the words themselves are read
    const plain = live.some(t => t.dots) && await tab.view('look', clip);
    for (const t of live) {
      const r = t.dots ? cutInk(plain, bare, inClip(t.ink, clip), t.size) : t.cut ? cutInk(...cut, inClip(t.ink, clip), t.size) : ink(bars, bare, inClip(t.ink, clip)), need = t.large ? LARGE : TEXT;
      if (r !== null && r < need - ROUND && worse(`${t.name} ${t.text}`, state, r)) say('contrast', `"${t.text}" has ${said(r)}:1, not ${need}:1`, { state, element: t.name });
    }
  };
  const shapes = async (at, img, clip, target, state) => {
    const box = inClip(at.box, clip), words = at.text.map(t => inClip(t.full, clip));
    const need = at.icon ? [ICON_AREA, 3, 'the drawing in the button'] : at.mark ? [target.states.includes('dragging') ? SLIDER_AREA : MARK_AREA, target.name.startsWith('summary') ? 3 : 0, target.states.includes('dragging') ? 'the track, the fill and the thumb' : 'the mark'] : null;
    if (need) { const r = mark(img, box, words, need[0], need[1]); if (r < SHAPE - ROUND && worse(`${target.name} mark`, state, r)) say('contrast', `${need[2]} has ${said(r)}:1, not ${SHAPE}:1`, { state, element: target.name }); }
    if (at.entry) { const r = edge(img, box); if (r < SHAPE - ROUND && worse(`${target.name} edge`, state, r)) say('contrast', `the edge of the field has ${said(r)}:1, not ${SHAPE}:1`, { state, element: target.name }); }
  };

  // the frame of the focus and the words round it: both pictures have no words, so what is new in them is the frame
  let area = tileClip; // the words of the whole tile, or of what lies open over it: a frame can be drawn far from its control
  const cuts = async (state, was, element) => {
    const bare = await tab.view('bare', area);
    for (const t of await tab.do('words')) {
      if (t.date) continue; // the browser puts a ground of its own behind the day, the month or the year that has the focus
      const r = inClip({ ...t.ink, y: Math.max(t.ink.y, t.rect.y), h: Math.min(t.ink.y + t.ink.h, t.rect.y + t.rect.h) - Math.max(t.ink.y, t.rect.y) }, area);
      if (r.w > 2 && r.h > 2 && crossed(bare, was, r) >= CUT) say('focus', `the focus frame cuts through "${t.text}"`, { state, element });
    }
  };
  // what a press does to the other targets: `was` is where they were before it
  const moved = async (id, was, state, element) => {
    for (const [i, o] of (await tab.do('others', id)).entries()) {
      const px = Math.max(...['x', 'y', 'w', 'h'].map(k => Math.abs(o.box[k] - was[i].box[k]))), what = `${o.name}${o.text ? ` "${o.text}"` : ''}`;
      if (o.shown !== was[i].shown) say('press', `it ${o.shown ? 'shows' : 'hides'} ${what}: a press moves no other target`, { state, element });
      else if (o.shown && px > MOVED) say('press', `it moves ${what} by ${Math.round(px)} px: a press moves no other target`, { state, element });
    }
  };
  // each control and row, in each state
  const states = async () => {
    for (const target of await tab.do('find')) {
      const { id, name } = target;
      await tab.do('clear', id);
      const rest = await tab.do('about', id), clip = grow(rest.box, 12), still = await tab.shot(clip), empty = target.states.includes('focus') && await tab.view('bare', area), places = await tab.do('others', id);
      await contrast(rest.text, clip, 'rest');
      await shapes(rest, still, clip, target, 'rest');
      for (const state of target.states) {
        const base = state === 'empty' ? 'rest' : state, now = await tab.do('apply', id, base === 'rest' ? 'empty' : base);
        await tab.force(id, state);
        const own = state === 'open' ? { ...clip, ...(({ x, y }) => ({ x, y }))(grow(now.box, 12)) } : clip, img = await tab.shot(own), at = ['hover', 'pressed', 'dragging'].includes(state) ? await tab.do('about', id) : now;
        if (state === 'focus') {
          const r = change(img, still, whole(clip), FOCUS_AREA);
          if (r < SHAPE - ROUND) say('focus', changed(img, still, whole(clip)) < DRAWN ? 'no focus mark' : `the focus mark has ${said(r)}:1, not ${SHAPE}:1, or is smaller than 8 by 8 px`, { state, element: name });
          await cuts(state, empty, name);
        } else if (changed(img, still, near(rest.box, clip, state === 'open' ? 0 : 3)) < DRAWN) say('state', state === 'empty' ? 'the words of a placeholder look like words that a person typed' : 'the paint is the same as at rest', { state, element: name });
        if (['pressed', 'dragging'].includes(state)) await moved(id, places, state, name);
        if (!['disabled', 'at an end'].includes(state)) { await contrast(at.text, own, state); await shapes(at, img, own, target, state); }
        await tab.free();
        // the chosen one takes the focus and the pointer too
        if (['chosen', 'on', 'current'].includes(state) && target.states.includes('focus')) {
          const bare = await tab.view('bare', area);
          await tab.do('apply', id, 'focus');
          await cuts(`${state}, focus`, bare, name);
          const r = change(await tab.shot(clip), img, whole(clip), FOCUS_AREA);
          if (r < SHAPE - ROUND) say('focus', `no focus mark of ${SHAPE}:1 on the one that is ${state}`, { state: `${state}, focus`, element: name });
          await tab.do('clear', id); await tab.do('apply', id, state);
          await tab.force(id, 'hover');
          await contrast((await tab.do('about', id)).text, clip, `${state}, hover`);
          await tab.free();
          if (target.states.includes('pressed')) { const at = await tab.do('others', id); await tab.force(id, 'pressed'); await moved(id, at, `${state}, pressed`, name); await tab.free(); }
        }
        await tab.do('clear', id);
      }
    }
  };
  // under an open summary is its body, which is no mark: there only the summary counts
  const near = (box, clip, by) => { const r = inClip(box, clip), x = Math.max(0, r.x - by), y = Math.max(0, r.y - by); return { x, y, w: Math.min(clip.width, r.x + r.w + by) - x, h: Math.min(clip.height, r.y + r.h + by) - y }; };

  const picture = await tab.shot(tileClip);
  for (const name of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: 'hidden', element: name });
  await contrast(await tab.do('words'), tileClip, 'as it opens');
  for (const f of await tab.do('hits')) say('hit size', f.reason, { element: f.name });
  await states();

  const layer = ['sheet', 'toast'].includes(part), pictures = [picture];
  if (layer) {
    const all = { x: 0, y: 0, ...SCREEN }, before = await tab.shot(all);
    await tab.do('foot', 100);
    await tab.do('open');
    const { name, box, shown } = await tab.do('layer'), after = await tab.shot(all);
    pictures.push(after);
    if (!shown || changed(after, before, box) < DRAWN) say('state', 'it is open, and nothing is seen', { state: 'open', element: name });
    if (part === 'sheet') {
      const covers = box.x <= 0 && box.y <= 0 && box.w >= SCREEN.width && box.h >= SCREEN.height;
      const beside = [{ x: 0, y: 0, w: SCREEN.width, h: Math.max(box.y, 0) }, { x: 0, y: box.y + box.h, w: SCREEN.width, h: Math.max(0, SCREEN.height - box.y - box.h) }, // over it, under it, and for a drawer at a side: left and right
        { x: 0, y: 0, w: Math.max(box.x, 0), h: SCREEN.height }, { x: box.x + box.w, y: 0, w: Math.max(0, SCREEN.width - box.x - box.w), h: SCREEN.height }];
      if (!covers && beside.every(r => changed(after, before, r) < DRAWN)) say('state', 'no backdrop: the page beside the sheet looks as before', { state: 'backdrop', element: name });
      for (const reason of await tab.do('scrolls')) say('fit', reason, { state: 'open', element: name });
    } else if (box.y + box.h > SCREEN.height - 100 + 1) say('fit', 'the note covers what the page keeps free at its foot (--foot)', { state: 'open', element: name });
    if (box.x < -1 || box.y < -1 || box.x + box.w > SCREEN.width + 1 || box.y + box.h > SCREEN.height + 1) say('fit', 'it goes out of the screen', { state: 'open', element: name });
    if (shown) {
      await contrast(await tab.do('words'), grow(box, 0), 'open');
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'open', element: f.name });
      area = all;
      await states();
    }
  }
  const touches = async state => { for (const [element, why] of await tab.do('touches')) say('picture', `it looks like a control and is none: ${why}`, { state, element }); };
  const styles = first ? { styles: await tab.do('styles'), base: await tab.do('bareStyles') } : {};

  // the boxes do not know a mode
  if (first) {
    const fit = (list, state) => { for (const f of list) say('fit', f.reason, { state, element: f.name }); };
    for (const [screen, w, h = FORM[part]] of part in FORM ? FORM_TILES : layer ? [[320, 288, 184], [390, 173, 184]] : TILES) {
      await tab.page.setViewportSize({ width: screen, height: 600 });
      await tab.do('size', w, screen < 700 && ['button', 'choice'].includes(part) ? TILE_HIGH : h);
      const at = `at ${screen} px`;
      if (!layer) await touches(at);
      const said = open => open ? `open, ${at}` : at;
      for (const [names, words] of Object.entries(orderOf(part))) {
        const way = WAYS.find(w => words.startsWith(w));
        if (way === 'low at the left') { if (!await risesRight(tab)) say('order', `a tap at the right end gives no higher value than one at the left end: the contract says ${way}`, { state: at, element: names }); } else for (const f of await tab.do('order', names.split(', '), way, words.includes('on one line'))) say('order', f.reason, { state: said(layer), element: f.name });
      }
      if (layer) { fit(await tab.do('layerFits'), `open, ${at}`); continue; }
      fit(await tab.do('fits'), at);
      if (part === 'disclosure') fit(await tab.do('openEach'), `open, ${at}`);
      if (part === 'slider') fit(await tab.do('range'), `maximum, ${at}`);
      if (part === 'field') { const m = await tab.do('errorMoves'); fit(m.fits, `not valid, ${at}`); if (m.px > 1) say('fit', `the field moves ${Math.round(m.px)} px when the error shows: keep a place for it`, { state: `not valid, ${at}` }); }
    }
    if (layer) {
      await tab.page.setViewportSize({ width: 320, height: 568 });
      await tab.do('size', 288, 184);
    }
  }

  // motion, for a person who asked for less of it: time nearly stands, so the shortest transition is still there when it is read
  if (layer || front.script) await tab.load(front, part, mode);
  if (layer && first) { // the closed tile of a sheet or a note, before it opens again
    for (const [screen, w, h] of part === 'sheet' ? [...TILES.slice(0, 3), ...TALL] : TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, h); await touches(`at ${screen} px`); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', ...Object.values(sizeOf(part)));
  }
  await tab.page.emulateMedia({ reducedMotion: 'reduce' });
  await tab.cdp.send('Animation.setPlaybackRate', { playbackRate: .01 });
  await tab.do('still', false);
  const told = new Set(), once = m => { const k = `${m.name} ${m.property}`; return !told.has(k) && !!told.add(k); };
  const moves = async (state, element) => { for (const m of (await tab.do('moving')).filter(once)) say('motion', `${m.property} moves for ${m.ms} ms with prefers-reduced-motion`, { state, element: m.name || element }); };
  await moves('rest');
  const walk = async () => {
    for (const { id, states: list, name } of await tab.do('find')) for (const state of list) { await tab.do('apply', id, state); await tab.force(id, state); await moves(state, name); await tab.free(); await tab.do('clear', id); await moves(state, name); }
  };
  await walk();
  if (layer) { await tab.do('open'); await moves('open'); await walk(); }
  await tab.cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  const silent = await drawings(tab, job, say);
  for (const n of tab.noise) say(n.rule, n.reason);
  return { faults, pictures, silent, ...styles };
}

/** A finger near the left end of a slider, then near its right end. */
async function risesRight(tab) {
  const at = [];
  for (const side of [.15, .85]) { const { x, y, w, h } = await tab.do('thumb'); await tab.page.mouse.click(x + w * side, y + h / 2); at.push((await tab.do('thumb')).at); }
  await tab.do('thumb', true);
  return at[1] > at[0];
}

/** The share of a drawing that stands in the middle of its control, .6 of it each way. */
const inside = ({ own }, { w, n }, r) => own.filter(i => { const at = i / n, x = at % w, y = Math.floor(at / w); return Math.abs(x - r.x - r.w / 2) < r.w * .3 && Math.abs(y - r.y - r.h / 2) < r.h * .3; }).length / own.length;

/** The pictures of a part: which are in a control, which look like one, and which say nothing (these come back). On a phone in both modes; in the tile of a wide screen, which can show more, in the first mode. */
async function drawings(tab, { front, part, mode, first }, say) {
  const silent = [], near = (a, b) => a.x - 6 <= b.x + b.w && b.x - 6 <= a.x + a.w && a.y - 6 <= b.y + b.h && b.y - 6 <= a.y + a.h;
  const large = b => Math.max(b.w, b.h) > PICTURE && Math.min(b.w, b.h) > LINE, layer = ['sheet', 'toast'].includes(part), phone = sizeOf(part);
  const passes = [{ screen: SCREEN.width, w: phone.w, h: phone.h }, ...first && !(part in FORM) ? [{ screen: 1920, w: part === 'sheet' ? 283 : 595, h: part === 'sheet' ? 454 : 221 }] : [], ...layer ? [{ open: true }] : []];
  for (const { open = false, screen, w, h } of passes) {
    await tab.load(front, part, mode);
    if (open) await tab.do('open'); else if (screen !== SCREEN.width) { await tab.page.setViewportSize({ width: screen, height: SCREEN.height }); await tab.do('size', w, h); }
    const state = open ? 'open' : `at ${screen} px`, clip = open ? { x: 0, y: 0, ...SCREEN } : { ...AT, width: w, height: h }, list = await tab.do('drawings');
    if (!list.length) continue;
    if (open && first) for (const [element, why] of await tab.do('touches')) say('picture', `it looks like a control and is none: ${why}`, { state, element });
    await tab.do('gone', null);
    const bare = await tab.view('bare', clip), seen = [];
    for (const d of list) {
      await tab.do('gone', d.id);
      const paint = drawnAt(bare, await tab.view('bare', clip), inClip({ x: d.reach.x - 12, y: d.reach.y - 12, w: d.reach.w + 24, h: d.reach.h + 24 }, clip));
      if (paint.box && !paint.faint) seen.push({ ...d, ...paint, says: false });
    }
    await tab.do('gone', null);
    const count = seen.length && await tab.do('readings');
    for (let i = 0; i < count; i++) {
      await tab.do('reading', i);
      const now = await tab.view('bare', clip);
      for (const d of seen) { const part = share(d.own, bare, now); if (part >= SAYS || part * d.own.length >= TOLD) d.says = true; }
      await tab.do('reading', null);
    }
    // in a control. The same drawing in the next switch says what this one can say
    const told = new Set(), tell = (d, reason) => { const element = `${d.control} ${d.name}`; if (!told.has(element)) say('picture', `a picture of ${d.box.w} by ${d.box.h} px is in a control${reason}`, { state, element }); told.add(element); };
    for (const d of seen.filter(d => d.control && large(d.box))) {
      // the key itself can be drawn: a solid thing as large as the control
      if (d.own.length > d.box.w * d.box.h * .6 && d.box.w * d.box.h > d.home.w * d.home.h * .6) continue;
      if (d.box.w > d.home.w * .8 && d.box.h > d.home.h * .8 && inside(d, bare, inClip(d.home, clip)) < .05) continue; // corners or ticks all round, and the middle is free: that is its frame
      if (d.kind === 'item') { if (!silent.some(o => o.kind === 'item' && o.screen === screen)) silent.push({ part, name: d.name, kind: d.kind, screen }); } // low, mid, high: the one place for a picture in a control, and it is one of the three
      else if (!OWN.includes(d.kind)) tell(d, `: a word and a mark of ${PICTURE} px at the most`);
      else if (!seen.some(o => o.name === d.name && o.kind === d.kind && o.says)) tell(d, ', and says nothing about it');
    }
    // beside the controls: what touches is one picture
    const groups = [];
    for (const d of seen.filter(d => !d.control)) {
      const touching = groups.filter(g => g.some(o => near(o.box, d.box)));
      groups.push([...touching.flat(), d]);
      for (const g of touching) groups.splice(groups.indexOf(g), 1);
    }
    for (const g of groups) if (g.some(d => large(d.box)) && !g.some(d => d.says)) silent.push({ part, name: g.reduce((a, d) => d.own.length > a.own.length ? d : a).name, open, screen });
  }
  return silent;
}

// ---- two looks that are too alike ----------------------------------------------------------------------------------------------------------------
/** The share of the styles that are equal, of those that one of the two looks sets: what the browser gives to both says nothing. */
export function alike(a, b) {
  let same = 0, all = 0;
  for (const el in a.styles) a.styles[el].forEach((v, i) => {
    const w = b.styles[el]?.[i];
    if (v === a.base[el]?.[i] && w === b.base[el]?.[i]) return;
    all++; if (v === w) same++;
  });
  return all ? same / all : 1;
}

// ---- all of it ---------------------------------------------------------------------------------------------------------------------------------------
const key = f => [f.look, f.part ?? '', f.element ?? '', f.state ?? '', f.rule].join(' | ');
export const lineFor = f => [f.look.padEnd(5), (f.part ?? '-').padEnd(10), (f.mode ?? '-').padEnd(10), (f.state ?? '-').padEnd(14), `${f.rule}:`, f.element ? `${f.element}: ${f.reason}` : f.reason].join('  ');
/** One line for a fault that is in both modes, and one for the same fault at five widths. */
function merge(faults) {
  const lines = new Map();
  for (const f of faults) {
    const wide = f.state?.match(/^(.*?)(?:, )?at (\d+) px$/), k = JSON.stringify([f.look, f.part, f.element, wide ? wide[1] : f.state, f.rule, f.reason.replace(/-?[\d.]+(?=:1,| px\b| by )/g, '#')]), old = lines.get(k);
    if (!old) { lines.set(k, { ...f, modes: new Set([f.mode].filter(Boolean)), widths: wide ? [+wide[2]] : [], at: wide?.[1] }); continue; }
    if (f.mode) old.modes.add(f.mode);
    if (wide && !old.widths.includes(+wide[2])) old.widths.push(+wide[2]);
    const n = r => parseFloat(r.reason.match(/([\d.]+):1,/)?.[1]);
    if (n(f) < n(old)) old.reason = f.reason;
  }
  return [...lines.values()].map(({ modes, widths, at, ...f }) => ({ ...f, mode: modes.size ? [...modes].sort().reverse().join('+') : undefined, state: widths.length ? `${at ? `${at}, ` : ''}at ${widths.sort((a, b) => a - b).join(', ')} px` : f.state }));
}

export async function check(folders, { parts: only, jobs = Math.min(8, Math.max(2, cpus().length)), siblings = true, modes = MODES, browser: given } = {}) {
  const began = Date.now(), { parts: own, faults } = contract(), all = [...own, ...Object.keys(FORM).filter(p => only?.includes(p) || folders.some(f => existsSync(join(f, 'markup', `${p}.html`))))], parts = only?.length ? all.filter(p => only.includes(p)) : all;
  if (only?.some(p => !all.includes(p))) throw new Error(`no such part: ${only.filter(p => !all.includes(p)).join(', ')}`);
  for (const f of folders) if (!existsSync(f)) throw new Error(`no such folder: ${f}`);
  const fronts = folders.map(f => readFront(resolve(f), parts)), names = new Set(fronts.map(f => f.folder));
  // a new look is compared with the looks that are there, also when they are not asked for
  const others = siblings && only === undefined ? [...new Set(fronts.map(f => dirname(f.folder)))].flatMap(d => readdirSync(d).map(n => join(d, n))).filter(d => !names.has(d) && existsSync(join(d, 'app.toml'))).map(f => readFront(f, parts)) : [];
  const tmp = mkdtempSync(join(tmpdir(), 'front-check-')), results = new Map();
  try {
    await Promise.all([...fronts, ...others].map(f => readTokens(f, tmp)));
    const list = [];
    for (const front of [...fronts, ...others]) for (const part of parts) {
      if (front.broken.has(part) || !front.css) continue;
      if (others.includes(front)) list.push({ front, part, mode: MODES[0], stylesOnly: true });
      else for (const mode of modes) list.push({ front, part, mode, first: mode === MODES[0] });
    }
    // the long ones first, so that no worker ends alone
    const weight = p => ['button', 'choice', 'toast', 'sheet', 'field', 'tabs', 'slider', 'disclosure'].indexOf(p) + 1 || 20;
    list.sort((a, b) => weight(a.part) - weight(b.part));
    const inOrder = [...list], launch = () => chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
    await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, async () => {
      const browser = given ?? await launch();
      try {
        const tab = await Tab.open(browser);
        for (let job = list.shift(); job; job = list.shift()) {
          const { look: name } = job.front;
          try { const r = await look(tab, job); job.faults = r.faults; results.set(`${job.front.folder} ${job.part} ${job.mode}`, r); }
          catch (e) { job.faults = [{ look: name, part: job.part, mode: job.mode, rule: 'script', reason: `the part could not be checked: ${String(e.message).split('\n')[0]}` }]; await tab.page.goto('about:blank').catch(() => {}); }
        }
        await tab.page.context().close();
      } finally { if (!given) await browser.close(); }
    }));
    // in the order of the list, not of the clock: two runs say the same
    for (const job of inOrder) faults.push(...job.faults);
  } finally { rmSync(tmp, { recursive: true, force: true }); }

  for (const front of fronts) {
    faults.push(...front.faults);
    const get = (part, mode) => results.get(`${front.folder} ${part} ${mode}`)?.pictures;
    const ready = parts.filter(p => get(p, 'light') && get(p, 'dark'));
    const same = ready.filter(p => get(p, 'light').every((a, i) => changed(a, get(p, 'dark')[i], { x: 0, y: 0, w: a.w, h: a.h }) < DRAWN));
    if (same.length && same.length === ready.length) faults.push({ look: front.look, rule: 'mode', reason: 'light and dark are the same: one mode is missing' });
    else for (const part of same) faults.push({ look: front.look, part, rule: 'mode', state: 'mode', reason: 'light and dark are the same picture: one mode is not drawn' });
  }
  // an open sheet and an open note are measured on a phone, and a person meets them on each screen
  for (const front of fronts) for (const mode of modes) for (const screen of mode === modes[0] ? [SCREEN.width, 1920] : [SCREEN.width]) {
    const silent = parts.flatMap(p => results.get(`${front.folder} ${p} ${mode}`)?.silent ?? []).filter(d => d.open || d.screen === screen);
    if (silent.length > PICTURES) faults.push({ look: front.look, mode, state: `at ${screen} px`, rule: 'picture', reason: `${silent.length} pictures say nothing about a value or a state, not ${PICTURES} at the most: ${silent.map(d => `${d.part}${d.open ? ' (open)' : ''} ${d.name}`).join(', ')}` });
  }
  const shares = [], every = [...fronts, ...others];
  for (let i = 0; i < fronts.length; i++) for (let j = i + 1; j < every.length; j++) for (const part of parts) {
    const a = results.get(`${every[i].folder} ${part} ${MODES[0]}`), b = results.get(`${every[j].folder} ${part} ${MODES[0]}`);
    if (!a?.styles || !b?.styles) continue;
    const share = alike(a, b);
    shares.push({ looks: [every[i].look, every[j].look], part, share: +share.toFixed(2) });
    if (share > ALIKE) faults.push({ look: every[i].look, part, rule: 'alike', reason: `${Math.round(share * 100)} % of the styles are those of ${every[j].look}: more than ${ALIKE * 100} % is one look, not two` });
  }
  // what a look leaves the same on purpose is no fault; a line that covers nothing goes
  const kept = [];
  for (const front of fronts) front.unused = new Set(Object.keys(front.purpose));
  for (const f of faults) {
    const front = fronts.find(x => x.look === f.look), name = `${f.part}.${f.state}`;
    if (front && ['state', 'mode'].includes(f.rule) && front.purpose[name]) front.unused.delete(name); else kept.push(f);
  }
  for (const front of fronts) for (const name of front.unused) {
    const [part, state] = [name.split('.')[0], name.split('.').slice(1).join('.')];
    if (parts.includes(part) && !front.broken.has(part) && !kept.some(f => f.look === front.look && f.rule === 'same_on_purpose' && f.part === part && f.state === state)) kept.push({ look: front.look, part, state, rule: 'same_on_purpose', reason: 'the state is drawn: take the line out of app.toml' });
  }
  const order = f => [fronts.findIndex(x => x.look === f.look), f.part ? parts.indexOf(f.part) : -1];
  const out = merge(kept).sort((a, b) => order(a)[0] - order(b)[0] || order(a)[1] - order(b)[1]);
  return { looks: fronts.map(f => f.look), parts, faults: out, alike: shares, seconds: (Date.now() - began) / 1000 };
}

/** Faults of today, each with a reason. A line that no longer comes is a fault too: so the list can only get shorter. */
export function sift(faults, known, looks) {
  const left = known.filter(k => looks.includes(k.look)), hit = new Set(), fresh = [];
  for (const f of faults) { const k = left.find(k => k.fault === key(f)); if (k) hit.add(k); else fresh.push(f); }
  for (const k of left) if (!hit.has(k)) fresh.push({ look: k.look, rule: 'known', reason: `repaired: take "${k.fault}" out of the list` });
  return { fresh, known: faults.length - (fresh.length - left.filter(k => !hit.has(k)).length) };
}

async function main(args) {
  const value = name => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, flag = name => { const i = args.indexOf(name); return i >= 0 && !!args.splice(i, 1); };
  const json = flag('--json'), list = value('--known'), only = value('--part')?.split(','), jobs = value('--jobs');
  if (!args.length || args.some(a => a.startsWith('--'))) { console.error('usage: node ui/front-check.mjs ui/fronts/<name>... [--part button,row] [--json] [--known <file>] [--jobs n]'); return 2; }
  const result = await check(args.map(a => a.replace(/\/$/, '')), { parts: only, ...jobs && { jobs: +jobs } });
  let known = 0;
  if (list) { const file = JSON.parse(readFileSync(list, 'utf8')); ({ fresh: result.faults, known } = sift(result.faults, file.faults, result.looks)); result.known = known; }
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const f of result.faults) console.log(lineFor(f));
    const per = result.looks.map(l => `${l} ${result.faults.filter(f => f.look === l).length}`).join(', ');
    console.log(`${result.faults.length ? '\n' : ''}front check: ${result.looks.length} looks, ${result.parts.length} parts and tiles, 2 modes: ${result.faults.length} faults (${per})${list ? `, ${known} known` : ''}, ${result.seconds.toFixed(0)} s`);
  }
  return result.faults.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2)).catch(e => { console.error(`front check: ${e.message}`); return 2; });
