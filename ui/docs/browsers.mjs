#!/usr/bin/env node
// The least version of each browser for what the library and the looks to take use: ui/docs/data/browsers.json.
//
//   npm pack @mdn/browser-compat-data, unpack it, and:  node ui/docs/browsers.mjs --bcd <folder>/package/data.json
//   node ui/docs/browsers.mjs --check        needs no data: exit 1 when the CSS or the scripts use a thing that the table does not know
//
// The CSS is read whole: each at-rule, property, keyword of a property, selector and function that the data of MDN knows. For the scripts the list is below, each with the words
// that show it in the code; a name in a script that is newer than the table and is not in the list stops the build.
// A version is what the data says. No test ran in it: what was tested is a field of its own.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'acorn';

const HERE = dirname(fileURLToPath(import.meta.url)), UI = join(HERE, '..'), OUT = join(HERE, 'data', 'browsers.json');
const BROWSERS = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', safari: 'Safari', safari_ios: 'Safari on iOS', chrome_android: 'Chrome on Android', firefox_android: 'Firefox on Android', samsunginternet_android: 'Samsung Internet' };

// a part works without these, and without what stands under them in the data; what a person misses then
export const EXTRA = {
  'css.at-rules.starting-style': 'a sheet or a note is there at once, with no way in',
  'css.properties.display.is_transitionable': 'a sheet or a note goes at once, with no way out',
  'css.properties.transition-behavior': 'a sheet or a note goes at once, with no way out',
  'css.properties.overlay': 'a sheet or a note goes at once, with no way out',
  'css.selectors.details-content': 'a disclosure opens with no motion',
  'css.properties.text-wrap': 'lines break at another word',
  'css.properties.overscroll-behavior': 'at the end of a long sheet the page behind it can scroll',
  'css.properties.overscroll-behavior-x': 'at the end of the strip of groups the page can bounce or go back',
  'css.selectors.marker': 'the number of a step has the colour of the words beside it',
  'css.properties.cursor': 'a phone has no pointer to draw',
  'css.properties.overflow-clip-margin': 'the edge of a sheet is cut 12 px earlier',
  'css.types.easing-function.linear-function': 'a move stops with no spring',
  'css.properties.field-sizing': 'a field keeps its width',
  'css.properties.content-visibility': 'the years of a thread that are out of view are laid out too, so a very long one is slower',
  'css.properties.contain-intrinsic-size': 'nothing: it stands beside content-visibility',
  'css.properties.scrollbar-width': 'a scroll bar can stand under the groups of a sphere, or beside the years of a thread',
  'css.properties.box-decoration-break': 'the name with -webkit- does the same',
  'css.properties.forced-color-adjust': 'nothing: a browser with no forced colours needs no word about them',
  'css.properties.user-select': 'the name with -webkit- does the same',
  'api.CloseWatcher': 'the way back of a phone does not close a picked card by itself: the app calls close()',
  'api.HTMLDialogElement.closedBy': 'the library closes the sheet at a tap beside it by itself',
  'api.HTMLDialogElement.requestClose': 'the app cannot refuse that a tap beside the sheet closes it',
  'api.PointerEvent.getCoalescedEvents': 'a very fast slide can leave out a field',
  'css.properties.resize': 'nothing: a phone shows no handle at a text area',
  'css.properties.text-decoration.dashed': 'a quiet button of a form shows no dashed line while it works; aria-busy still says it',
  'api.TouchEvent': 'nothing: a browser with no touch events has no finger that ends in a throw',
};
// the scripts and the markup: [what it is, its key in the data, the words in the code, the scripts it is in]
export const SCRIPTS = [
  ['a native dialog', 'api.HTMLDialogElement.showModal', /\.showModal\(/], ['closedby', 'api.HTMLDialogElement.closedBy', /closedBy/], ['requestClose()', 'api.HTMLDialogElement.requestClose', /requestClose/],
  ['checkVisibility()', 'api.Element.checkVisibility', /checkVisibility\(/], [':modal', 'css.selectors.modal', /:modal/], ['a popover', 'api.HTMLElement.showPopover', /showPopover\(/], [':popover-open', 'css.selectors.popover-open', /:popover-open/],
  ['modules', 'javascript.statements.import', /^import /m], ['??=', 'javascript.operators.nullish_coalescing_assignment', /\?\?=/], ['at()', 'javascript.builtins.Array.at', /\.at\(/],
  ['pointer events', 'api.Element.setPointerCapture', /setPointerCapture/], ['getCoalescedEvents()', 'api.PointerEvent.getCoalescedEvents', /getCoalescedEvents/],
  ['CloseWatcher', 'api.CloseWatcher', /CloseWatcher/], ['its end', 'api.CloseWatcher.destroy', /watch\??\.destroy\(/],
  ['CSS.escape()', 'api.CSS.escape_static', /CSS\.escape/], ['touch events', 'api.TouchEvent.changedTouches', /changedTouches/], ['the fingers that are down', 'api.TouchEvent.touches', /\.touches\b/], ['the fingers on the part', 'api.TouchEvent.targetTouches', /targetTouches/], ['a listener with a signal', 'api.EventTarget.addEventListener.options_parameter.options_signal_parameter', /signal: /], ['prefers-reduced-motion', 'css.at-rules.media.prefers-reduced-motion', /prefers-reduced-motion/],
];

// names of the library that a browser has for another thing
const OWN = ['side', 'level', 'ink', 'to', 'hand', 'turn', 'in', 'address', 'first'];
const extraOf = key => Object.keys(EXTRA).find(e => key === e || key.startsWith(`${e}.`));
const list = (folder, end) => existsSync(folder) ? readdirSync(folder).filter(n => n.endsWith(end)).sort().map(n => join(folder, n)) : [];
/** What a person takes, and its files. The starter has no tokens.css: a new look begins from it, and nobody takes it. */
export const groups = () => [
  { name: 'standard parts', files: [...list(join(UI, 'lib'), '.css'), ...list(join(UI, 'lib'), '.js')] },
  { name: 'instruments', files: [...list(join(UI, 'lib', 'instruments'), '.css'), join(UI, 'lib', 'core.js'), ...list(join(UI, 'lib', 'instruments'), '.js')] },
  ...readdirSync(join(UI, 'concepts')).filter(n => existsSync(join(UI, 'concepts', n, 'design', 'tokens.css'))).sort().map(n => ({ name: `look ${n}`, look: n, files: [join(UI, 'concepts', n, 'components.css'), ...['extra.css', 'reader.css'].map(f => join(UI, 'concepts', n, f)).filter(existsSync), join(UI, 'concepts', n, 'design', 'tokens.css'), ...list(join(UI, 'concepts', n, 'instruments'), '.css'), ...list(join(UI, 'concepts', n, 'instruments'), '.js')] })),
];
const read = files => files.map(f => readFileSync(f, 'utf8')).join('\n');

/** The words of the CSS, with the place in the data that each would have. A name of one maker (-webkit-, -moz-) stands beside the other one and is not looked at. */
export function words(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)|"[^"]*"/g, '""'), found = new Set();
  for (const [, n] of text.matchAll(/@([a-z][a-z-]*)/g)) found.add(`css.at-rules.${n}`);
  for (const [, n, value] of text.matchAll(/[;{]\s*([a-z][a-z-]*)\s*:\s*([^;{}]*)/g)) { found.add(`css.properties.${n}`); for (const [v] of value.matchAll(/[a-z][a-z-]*/g)) found.add(`css.properties.${n}.${v}`); }
  for (const [, n] of text.matchAll(/::?([a-z][a-z-]*)/g)) found.add(`css.selectors.${n}`);
  for (const [, n] of text.matchAll(/(?<![\w:-])([a-z][a-z-]*)\(/g)) found.add(`css.types.${n}`);
  return found;
}
// functions that the data has under another name
const PLACES = { 'css.types.color-mix': 'css.types.color.color-mix', 'css.types.linear': 'css.types.easing-function.linear-function', 'css.types.light-dark': 'css.types.color.light-dark' };

function build(data) {
  const at = key => key.split('.').reduce((o, k) => o?.[k], data), number = v => parseFloat(String(v).replace('≤', ''));
  /** The first version that has it whole, with no flag and no other name. */
  const since = (key, browser) => {
    const said = at(key)?.__compat.support[browser], all = (Array.isArray(said) ? said : [said]).filter(s => s?.version_added && s.version_added !== 'preview' && !s.prefix && !s.flags && !s.alternative_name && !s.version_removed);
    return (all.find(s => !s.partial_implementation) ?? all[0])?.version_added.replace('≤', '') ?? null;
  };
  const out = [];
  for (const { name, look, files } of groups()) {
    const css = read(files.filter(f => f.endsWith('.css'))), js = read(files.filter(f => f.endsWith('.js')));
    const keys = new Set([...words(css)].map(k => PLACES[k] ?? k).filter(k => at(k)?.__compat));
    for (const [, key, seen] of SCRIPTS) if (seen.test(js)) { if (!at(key)?.__compat) throw new Error(`the data has no ${key}`); keys.add(key); }
    const needs = [...keys].filter(k => !extraOf(k)), least = {};
    for (const b of Object.keys(BROWSERS)) {
      const all = needs.map(key => ({ key, version: since(key, b) })), none = all.filter(a => a.version === null);
      if (none.length) throw new Error(`${name}: ${BROWSERS[b]} has not got ${none.map(n => n.key).join(', ')}. Is it needed? Then say so on the page; else a line in EXTRA`);
      const top = Math.max(...all.map(a => number(a.version))), version = all.find(a => number(a.version) === top).version;
      least[b] = { version, date: data.browsers[b].releases[version]?.release_date ?? null, for: all.filter(a => number(a.version) === top).map(a => a.key).sort() };
    }
    // a script may use a name that is newer than all this and is in no list
    for (const member of members(files.filter(f => f.endsWith('.js')))) {
      const places = [...(index(data).get(member) ?? [])];
      if (!places.length || SCRIPTS.some(([, key]) => places.includes(key))) continue;
      for (const b of ['chrome', 'firefox', 'safari']) if (places.every(p => number(since(p, b) ?? 1e9) > number(least[b].version))) throw new Error(`${name}: .${member} is newer than ${BROWSERS[b]} ${least[b].version} (${places.slice(0, 3).join(', ')}). Add it to SCRIPTS`);
    }
    const extra = [...new Set([...keys].map(extraOf).filter(Boolean))].map(key => ({ key, without: EXTRA[key], since: Object.fromEntries(Object.keys(BROWSERS).map(b => [b, since(key, b)])) })).filter(e => Object.entries(e.since).some(([b, v]) => v === null || number(v) > number(least[b].version)));
    out.push({ name, ...look && { look }, least, extra: extra.sort((a, b) => a.key < b.key ? -1 : 1) });
  }
  return out;
}
/** The names after a dot in the scripts, but those that the scripts give to their own objects. */
function members(files) {
  const names = new Set(), own = new Set(), walk = node => { if (!node || typeof node !== 'object') return; if (Array.isArray(node)) return node.forEach(walk); if (node.type === 'MemberExpression' && !node.computed) names.add(node.property.name); if (node.type === 'Property' && !node.computed) own.add(node.key.name); for (const k in node) if (k !== 'type') walk(node[k]); };
  for (const file of files) walk(parse(readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }));
  return [...names].filter(n => !own.has(n) && !OWN.includes(n));
}
let all;
function index(data) {
  if (all) return all;
  all = new Map();
  for (const [top, places] of [['api', data.api], ['javascript.builtins', data.javascript.builtins], ['javascript.builtins.Intl', data.javascript.builtins.Intl]]) for (const face in places) for (const name in places[face]) if (name !== '__compat' && name !== face) { const n = name.replace(/_static$/, ''); all.set(n, [...all.get(n) ?? [], `${top}.${face}.${name}`]); }
  return all;
}

/** What the code uses now and the table does not know. A word that is no feature of the data is not seen without the data: the build sees it. */
export function missing(table) {
  const was = new Set(table.words.split(' ')), now = new Set(groups().flatMap(g => [...words(read(g.files.filter(f => f.endsWith('.css'))))]));
  return [...now].filter(w => !was.has(w)).sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), bcd = args[args.indexOf('--bcd') + 1];
  if (args.includes('--check')) {
    const lost = missing(JSON.parse(readFileSync(OUT, 'utf8')));
    console.log(lost.length ? `the table does not know: ${lost.join(', ')}. Build it again (the head of ui/docs/browsers.mjs says how)` : 'the table knows each word of the CSS');
    process.exitCode = lost.length ? 1 : 0;
  } else if (!args.includes('--bcd')) { console.error('say --bcd <data.json of @mdn/browser-compat-data>, or --check'); process.exitCode = 2; }
  else {
    const data = JSON.parse(readFileSync(bcd, 'utf8')), rows = build(data);
    const played = Object.fromEntries(JSON.parse(readFileSync(join(dirname(createRequire(import.meta.url).resolve('playwright-core/package.json')), 'browsers.json'), 'utf8')).browsers.map(b => [b.name, b.browserVersion]));
    const table = {
      about: 'The least version of each browser for what the library uses. Written by ui/docs/browsers.mjs: change nothing here by hand.',
      source: { name: '@mdn/browser-compat-data', version: data.__meta.version, date: data.__meta.timestamp.slice(0, 10), licence: 'CC0-1.0', url: 'https://github.com/mdn/browser-compat-data' },
      browsers: BROWSERS,
      tested: {
        chromium: { version: played.chromium, say: 'each run: the library, the switchboard with all looks, the front check' },
        webkit: { version: played.webkit, say: 'each run: the library and the switchboard with all looks. Not the front check, and not Safari itself' },
        firefox: { version: null, say: 'not tested' },
        phone: { version: null, say: 'not tested: phones are only imitated in Chromium' },
        least: { version: null, say: 'not tested: a least version is what the data says, and no test ran in it' },
      },
      groups: rows,
      words: [...new Set(groups().flatMap(g => [...words(read(g.files.filter(f => f.endsWith('.css'))))]))].sort().join(' '), // for --check: what this table was made from
    };
    writeFileSync(OUT, JSON.stringify(table, null, 1) + '\n');
    for (const g of rows) console.log(g.name.padEnd(16), Object.entries(g.least).map(([b, l]) => `${b} ${l.version} (${l.for.map(k => k.split('.').at(-1)).join(', ')})`).slice(0, 5).join('  '), '| without:', g.extra.map(e => e.key.split('.').slice(1).join('.')).join(', '));
    console.log(`${relative(process.cwd(), OUT)}: data ${data.__meta.version}`);
  }
}
