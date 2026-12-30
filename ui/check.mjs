// The kit's check. No dependency but for the types.
//   node ui/check.mjs                     the kit: names, literals, base file, each token file in ui/tokens/; and the types of the library and its components for React against its contracts (types.mjs, which needs acorn, and react.mjs)
//   node ui/check.mjs --tokens <file>...  an app's own token file against the contract
//   node ui/check.mjs --copy <folder>     an app's copy of kit.css, kit.js and base.css against this version
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
export const contract = JSON.parse(readFileSync(join(HERE, 'contract.json'), 'utf8'));
export const names = Object.values(contract.groups).flatMap(g => Object.keys(g)).map(n => contract.prefix + n);
export const semantic = Object.keys(contract.semantic.names).map(n => contract.semantic.prefix + n);
const element = Object.keys(contract.element).map(n => contract.prefix + n);
const kinds = Object.fromEntries([...Object.values(contract.groups).flatMap(g => Object.entries(g)).map(([n, d]) => [contract.prefix + n, d.kind]),
  ...Object.entries(contract.semantic.names).map(([n, d]) => [contract.semantic.prefix + n, d.kind])]);

// ---- CSS to a flat list of declarations
const blank = s => s.replace(/[^\n]/g, ' ');
export function declarations(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, blank), out = [], stack = [];
  let start = 0, depth = 0, quote = '';
  const lineAt = i => src.slice(0, i).split('\n').length;
  const flush = end => {
    const raw = src.slice(start, end), text = raw.trim(), at = start + raw.length - raw.trimStart().length, colon = text.indexOf(':');
    if (text && !text.startsWith('@')) out.push(colon < 0 ? { prop: text, value: '', line: lineAt(at), stack: [...stack], broken: true }
      : { prop: text.slice(0, colon).trim(), value: text.slice(colon + 1).trim().replace(/\s+/g, ' '), line: lineAt(at), stack: [...stack], end });
    start = end + 1;
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (depth) continue;
    else if (c === '{') { stack.push(src.slice(start, i).trim().replace(/\s+/g, ' ')); start = i + 1; }
    else if (c === '}') { flush(i); stack.pop(); }
    else if (c === ';') flush(i);
  }
  return out;
}
const selectorOf = d => d.stack.at(-1) ?? '';
const refs = v => [...v.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]);

// ---- literals
export const COLOURS = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const SYSTEM = /(?<![\w-])(?:Highlight|HighlightText|Canvas|CanvasText|ButtonText|ButtonFace|ButtonBorder|LinkText|GrayText|Field|FieldText|Mark|MarkText|AccentColor|AccentColorText|ActiveText|VisitedText|SelectedItem|SelectedItemText)(?![\w-])/i;
export const HEX = /#[0-9a-f]{3,8}\b/i;
export const COLOUR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
const LENGTH = /(?<![\w#-])[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?(?:px|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc)\b/i;
const TIME = /(?<![\w#-])(?:\d+\.?\d*|\.\d+)m?s\b/i;
// what a person can see: the value is a token, or one of the words that mean "nothing of its own"
const LOOK = /^(?:font(?:-.+)?|line-height|letter-spacing|word-spacing|text-transform|text-shadow|text-decoration(?:-.+)?|-webkit-text-.+|box-shadow|filter|backdrop-filter|mix-blend-mode|color|caret-color|accent-color|fill|stroke|background(?:-.+)?|border(?:-.+)?|outline(?:-.+)?|padding(?:-.+)?|gap|row-gap|column-gap|opacity|scale|rotate|transform|content|column-rule(?:-.+)?|scrollbar-color|list-style(?:-.+)?|clip-path|(?:-webkit-)?mask(?:-.+)?|text-emphasis(?:-.+)?|zoom|quotes|aspect-ratio|transition(?:-.+)?|animation(?:-.+)?)$/;
const NOTHING = /^(?:inherit|none|0|transparent|currentcolor)$/i;
// the only words that may stand beside a token in such a value
const BESIDE = new Set('calc max min linear-gradient to left right allow-discrete scale translate overlay display opacity'.split(' '));
// the numbers of structure: nothing, one, all, and the half in "/ 2"
const STRUCTURE = new Set(['0', '1', '2', '100%']);

function literalsIn(value) {
  const bare = value.replace(/var\(\s*--[\w-]+/g, 'var(').replace(/--[\w-]+/g, '');
  const out = [];
  if (HEX.test(bare) || COLOUR_FN.test(bare)) out.push('a colour');
  for (const w of bare.match(/(?<![\w-])[a-z]+(?![\w(-])/gi) ?? []) if (COLOURS.has(w.toLowerCase())) out.push(`the colour ${w}`);
  if (LENGTH.test(bare)) out.push(`the size ${bare.match(LENGTH)[0]}`);
  if (TIME.test(bare)) out.push(`the time ${bare.match(TIME)[0]}`);
  return out;
}

export function checkKitCss(css, file = 'kit.css') {
  const out = [], used = new Set(), decls = declarations(css), privates = new Set(['--_at']);
  for (const d of decls) if (d.prop.startsWith('--_')) privates.add(d.prop);
  if (/@import\b/i.test(css.replace(/\/\*[\s\S]*?\*\//g, ''))) out.push(`${file}: @import brings in CSS that this check does not read`);
  for (const d of decls) {
    const say = m => out.push(`${file}:${d.line} ${selectorOf(d)} { ${d.prop}: ${d.value} }: ${m}`);
    if (d.broken) { say('not a declaration'); continue; }
    if (d.prop.startsWith('--') && !d.prop.startsWith('--_')) say(`the kit sets ${d.prop}; only a token file sets a token`);
    for (const r of refs(d.value)) {
      if (names.includes(r)) used.add(r);
      else if (!privates.has(r)) say(`${r} is not in the contract`);
    }
    const allowed = contract.allowedLiterals.some(a => a.selector === selectorOf(d) && a.property === d.prop && a.value === d.value);
    if (allowed) continue;
    const found = literalsIn(d.value), forced = d.stack.some(s => /forced-colors:\s*active/.test(s));
    for (const l of found) say(`${l} is a literal; use a token`);
    if (SYSTEM.test(d.value.replace(/(["'])(?:\\.|(?!\1).)*\1/g, ''))) { if (!forced) say('a system colour outside forced-colors'); continue; }
    if (/var\(\s*--k-[\w-]+\s*,/.test(d.value)) say('a token with a fallback; base.css gives every token a value');
    const rest = d.value.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '').replace(/--[\w-]+/g, '');
    if (!found.length) for (const n of rest.match(/(?<![\w-])[-+]?(?:\d+\.?\d*|\.\d+)(?:%|[a-z]+)?/gi) ?? []) if (!STRUCTURE.has(n) && n !== '1fr') say(`the number ${n} is a literal; use a token`);
    // a private name can go into any of these, so it obeys the same rule
    if (!(LOOK.test(d.prop) || d.prop.startsWith('--_')) || NOTHING.test(d.value) || (d.prop === 'opacity' && d.value === '1')) continue;
    if (!d.value.includes('var(')) { if (!found.length) say('a look that is not a token'); continue; }
    for (const w of rest.match(/(?<![\w-])-?[a-z][\w-]*/gi) ?? []) if (w !== 'var' && !BESIDE.has(w)) say(`the word "${w}" beside a token is a literal`);
  }
  for (const n of names) if (!used.has(n)) out.push(`${file}: ${n} is in the contract and no component reads it`);
  return out;
}

const NODES = 'append appendChild prepend before after insertBefore insertAdjacentElement insertAdjacentHTML insertAdjacentText replaceWith replaceChild replaceChildren removeChild remove moveBefore createElement createElementNS createTextNode createDocumentFragment cloneNode importNode splitText insertRow insertCell deleteRow deleteCell insertNode deleteContents extractContents surroundContents normalize attachShadow write writeln execCommand'.split(' ').join('|');
const JS_NO = [
  [/\bstyle\b(?!\.setProperty\(\s*['"]--_at['"])|\b(?:cssText|attributeStyleMap|adoptedStyleSheets|CSSStyleSheet|insertRule)\b|\.\s*animate\s*\(/, 'the script writes a style'],
  [new RegExp(`\\.\\s*(?:${NODES})\\b|(['"\`])(?:${NODES})\\1|\\b(?:innerHTML|outerHTML|setHTML|setHTMLUnsafe|DOMParser)\\b|\\b(?:textContent|innerText|outerText|nodeValue)\\b['"\`\\]]*\\s*[-+*/|&?]*=(?!=)|\\.\\s*(?:value|text|defaultValue)\\s*[-+*/|&?]*=(?![=>])|\\bnew\\s+(?:Text|Option|Image|Audio|Comment|Range|DocumentFragment)\\b`), 'the script makes, moves or removes a node'],
  [/\}(?:px|r?em|%|[sd]?v[wh]|m?s|deg)\b/, 'a unit after a number is a literal'],
  [/(['"`])\s*(?:arial|helvetica(?: neue)?|georgia|times(?: new roman)?|verdana|courier(?: new)?|inter|roboto|anton|newsreader|space mono|serif|sans-serif|monospace|system-ui)\b[^'"`]*\1/i, 'a font is a literal; use a token'],
];
export function checkKitJs(js, file = 'kit.js') {
  const out = [];
  js.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[\s;{}(,])\/\/.*$/gm, (m, a) => a + blank(m.slice(a.length))).split('\n').forEach((text, i) => {
    const say = m => out.push(`${file}:${i + 1} ${text.trim().slice(0, 90)}: ${m}`);
    for (const [, , s] of text.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
      for (const l of literalsIn(s)) if (!/^the colour/.test(l) || COLOURS.has(s.trim().toLowerCase())) say(`${l} is a literal; use a token`);
      for (const n of s.match(/--[\w-]+/g) ?? []) if (n !== '--_at') say(`${n}: the script sets --_at only`);
    }
    for (const [re, why] of JS_NO) if (re.test(text)) say(why);
  });
  return out;
}

// ---- the kind of a value
const UNIT = '(?:px|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc)';
const LINE = /^(?:solid|dashed|dotted|double|groove|ridge|inset|outset)$/;
// one letter per part: C a colour, G a gradient or picture, L a length, Z a bare 0, P a percentage, N a number, T a time, E a curve, S a text, F an fr, M minmax() or repeat(); a word stays
function shape(value) {
  let v = value.replace(/(["'])(?:\\.|(?!\1).)*\1/g, ' \x01S ').replace(/url\(\s*(?:\x01S|[^()]*)\s*\)/gi, ' \x01G ');
  for (let old = ''; old !== v;) {
    old = v;
    v = v.replace(/([\w-]+)\(([^()]*)\)/g, (m, name, args) => {
      const n = name.toLowerCase();
      if (!args.trim()) return ' \x01? ';
      if (/^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)$/.test(n)) return args.includes('\x01G') ? ' \x01? ' : ' \x01C ';
      if (/gradient$|^image-set$/.test(n)) return ' \x01G ';
      if (/^(?:calc|min|max|clamp|env)$/.test(n)) return ' \x01L ';
      if (/^(?:cubic-bezier|steps|linear)$/.test(n)) return ' \x01E ';
      if (/^(?:minmax|repeat|fit-content)$/.test(n)) return ' \x01M ';
      return ' \x01? ';
    });
  }
  return v.replace(/([,/])/g, ' $1 ').trim().split(/\s+/).map(w => {
    if (w[0] === '\x01') return w[1];
    const x = w.toLowerCase();
    if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(x) || COLOURS.has(x) || /^(?:transparent|currentcolor)$/.test(x) || SYSTEM.test(w)) return 'C';
    if (/^[-+]?0(?:\.0+)?$/.test(x)) return 'Z';
    if (new RegExp(`^[-+]?(?:\\d+\\.?\\d*|\\.\\d+)${UNIT}$`).test(x)) return 'L';
    if (/^[-+]?(?:\d+\.?\d*|\.\d+)%$/.test(x)) return 'P';
    if (/^(?:\d+\.?\d*|\.\d+)m?s$/.test(x)) return 'T';
    if (/^(?:\d+\.?\d*|\.\d+)fr$/.test(x)) return 'F';
    if (/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(x)) return 'N';
    if (/^(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$/.test(x)) return 'E';
    return x;
  });
}
// a length under 0 outside a function: the browser drops the whole declaration
const under0 = v => { for (let old = ''; old !== v;) { old = v; v = v.replace(/\([^()]*\)/g, ''); } return /(?:^|\s)-[\d.]/.test(v); };
const LEN = p => 'LZP'.includes(p) && p.length === 1;
const layers = ps => ps.join(' ').split(' , ').map(l => l.split(' '));
const sorted = (ps, want) => ps.length <= want.length && ps.every(p => want.includes(p)) && new Set(ps).size === ps.length;
const line = (ps, v) => ps.some(p => LINE.test(p)) && sorted(ps.map(p => LINE.test(p) ? 'line' : p === 'Z' ? 'L' : p), ['L', 'line', 'C']) && !under0(v);
const KIND = {
  colour: ps => ps.join() === 'C',
  ground: ps => ps.join() === 'none' || layers(ps).every((l, i, a) => l.some(p => p === 'C' || p === 'G') && (i === a.length - 1 || !l.includes('C'))
    && l.filter(p => p === 'C').length < 2 && l.every(p => /^[CG/]$/.test(p) || LEN(p) || /^(?:center|top|bottom|left|right|cover|contain|(?:no-)?repeat|fixed)$/.test(p))),
  size: (ps, v) => ps.join() === 'L' && !under0(v),
  length: (ps, v) => ps.length === 1 && LEN(ps[0]) && !under0(v),
  offset: ps => ps.length === 1 && LEN(ps[0]),
  lengths: (ps, v) => ps.length <= 4 && ps.every(LEN) && !under0(v),
  limit: (ps, v) => ps.length === 1 && !under0(v) && (LEN(ps[0]) || ps[0] === 'none'),
  border: (ps, v) => /^(?:none|Z)$/.test(ps.join()) || line(ps, v),
  ring: (ps, v) => line(ps, v) && ps.includes('L') && !/(?:^|\s)0(?:\.0+)?[a-z]/.test(v),
  shadow: ps => ps.join() === 'none' || layers(ps).every(l => { const n = l.filter(p => p === 'L' || p === 'Z').length, o = l.filter(p => p !== 'L' && p !== 'Z');
    return n >= 2 && n <= 4 && sorted(o, ['C', 'inset']); }),
  font: (ps, v) => !/(["'])\s*\1/.test(v) && layers(ps).every(l => l.length && l.every(p => p === 'S' || /^[a-z_-][\w-]*$/.test(p)) && !l.includes('none')),
  weight: (ps, v) => /^(?:normal|bold)$/.test(v) || (ps.join() === 'N' && +v >= 1 && +v <= 1000),
  case: (ps, v) => /^(?:none|uppercase|lowercase|capitalize)$/.test(v),
  track: (ps, v) => v === 'normal' || (ps.length === 1 && /^[LZ]$/.test(ps[0])),
  opacity: (ps, v) => /^[NZ]$/.test(ps.join()) && +v >= 0 && +v <= 1,
  number: (ps, v) => ps.join() === 'N' && +v > 0,
  time: ps => /^(?:T|T,E|E,T)$/.test(ps.join()),
  columns: ps => ps.every(p => /^(?:[LPFM]|auto|min-content|max-content)$/.test(p)),
  content: ps => /^(?:none|[SG]+(?:,\/,S)?)$/.test(ps.join().replace(/(?<=[SG]),(?=[SG])/g, '')),
};
// every var() of a value put in its place; null when a name has no value, undefined when it reads itself
function resolve(value, env, depth = 0) {
  if (depth > 100) return undefined;
  const at = value.search(/var\(/);
  if (at < 0) return value;
  let i = at + 4, level = 1;
  while (i < value.length && level) { if (value[i] === '(') level++; else if (value[i] === ')') level--; i++; }
  const [, name, , other] = value.slice(at + 4, i - 1).match(/^\s*(--[\w-]+)\s*(,([\s\S]*))?$/) ?? [];
  const put = env[name] ?? other;
  return put === undefined ? null : resolve(value.slice(0, at) + put.trim() + value.slice(i), env, depth + 1);
}
const BASE = declarations(readFileSync(join(HERE, 'tokens/base.css'), 'utf8')).filter(d => names.includes(d.prop));

/** Each name, worked out for each block of a token file over its :root and base.css, against the kind of the contract. */
function checkKinds(decls, file) {
  const out = new Set(), blocks = Map.groupBy(decls, d => d.stack.join('|')), envOf = ds => Object.fromEntries(ds.map(d => [d.prop, d.value]));
  const root = decls.filter(d => /^(?::root|:root, \.k-accent)$/.test(selectorOf(d)) && !d.stack.some(s => s.startsWith('@media')));
  for (const block of blocks.values()) {
    const env = { ...envOf(BASE), ...envOf(root), ...envOf(block) }, own = new Map([...root, ...block].map(d => [d.prop, d]));
    const fails = list => list.filter(n => {
      if (env[n] === undefined) return false;
      const value = resolve(env[n], env);
      if (value === undefined) { out.add(`${file}: ${n}: reads itself in a circle, so it has no value`); return true; }
      if (value === null) return false; // a missing name has its own message
      if (KIND[kinds[n]](shape(value), value.trim().toLowerCase())) return false;
      const d = own.get(n), kind = `${kinds[n]}: ${contract.kinds[kinds[n]]}`;
      out.add(d ? `${file}:${d.line} ${n}: "${d.value.slice(0, 60)}" is not of the kind ${kind}` : `${file}: ${n}: base.css makes "${value.slice(0, 60)}" of the semantic names; not of the kind ${kind}`);
      return true;
    });
    // a wrong semantic value would name every token made from it again
    if (!fails(semantic).length) fails(names);
  }
  return [...out];
}

// ---- token files
function checkValues(decls, file, own) {
  const out = [], known = new Set([...names, ...semantic, ...element]);
  for (const d of decls) {
    const say = m => out.push(`${file}:${d.line} ${d.prop}: ${m}`);
    if (d.broken) { say('not a declaration'); continue; }
    if (d.prop !== 'color-scheme' && !own.has(d.prop)) say(element.includes(d.prop) ? 'an app sets it on one element, not a token file' : 'extra: not in the contract');
    if (!d.value) say('no value');
    for (const r of refs(d.value)) if (!known.has(r)) say(`reads ${r}, which is not in the contract`);
    if (!d.stack.some(s => /^@layer kit\.tokens(?:\.base)?$/.test(s))) say('outside the layer kit.tokens, so it would beat the app');
  }
  return out;
}
const list = s => s.split(',').map(x => x.trim());

export function checkBase(css, file = 'base.css') {
  const decls = declarations(css), out = checkValues(decls, file, new Set(names)), have = decls.map(d => d.prop);
  for (const n of names) {
    const times = have.filter(h => h === n).length;
    if (times !== 1) out.push(`${file}: ${n} is ${times ? `set ${times} times` : 'missing'}`);
  }
  for (const d of decls) if (selectorOf(d) !== ':root, .k-accent') out.push(`${file}:${d.line} ${d.prop}: outside ":root, .k-accent"`);
  const read = new Set(decls.flatMap(d => refs(d.value)));
  for (const s of semantic) if (!read.has(s)) out.push(`${file}: ${s} fills nothing`);
  return out;
}

export function checkTokens(css, file) {
  const decls = declarations(css), out = [...checkValues(decls, file, new Set([...names, ...semantic])), ...checkKinds(decls, file)];
  const root = new Set(decls.filter(d => selectorOf(d) === ':root' && !d.stack.some(s => s.startsWith('@media'))).map(d => d.prop));
  for (const s of semantic) if (!root.has(s)) out.push(`${file}: ${s} is missing from :root`);
  const seen = new Set();
  for (const d of decls) {
    const key = `${d.stack.join('|')}|${d.prop}`, sels = list(selectorOf(d));
    if (seen.has(key)) out.push(`${file}:${d.line} ${d.prop}: set twice in one block`);
    seen.add(key);
    // base.css sets every name on .k-accent, so a name that is changed on :root alone would fall back there
    if (names.includes(d.prop)) for (const s of sels) if (!s.endsWith('.k-accent') && !sels.includes(s === ':root' ? '.k-accent' : `${s} .k-accent`))
      out.push(`${file}:${d.line} ${d.prop}: the block for "${s}" does not name .k-accent, so an element with its own accent would lose this value`);
  }
  // a file taken from a real look names the line of each value
  if (/@source\s/.test(css)) {
    const lines = css.split('\n');
    for (const d of decls) {
      let i = d.line - 1; while (i < lines.length && !/;\s*(?:\/\*.*)?$/.test(lines[i])) i++;
      if (!/\/\*\s*(?::\d+|derived)/.test(lines[i] ?? '')) out.push(`${file}:${d.line} ${d.prop}: no source line and no "derived"`);
    }
  }
  return out;
}

export function checkCopy(folder) {
  const out = [];
  for (const [name, file] of [['kit.css', 'kit.css'], ['kit.js', 'kit.js'], ['base.css', 'tokens/base.css']]) {
    const copy = join(folder, name);
    if (!existsSync(copy)) out.push(`${copy}: missing`);
    else if (!readFileSync(copy).equals(readFileSync(join(HERE, file)))) out.push(`${copy}: not the same as ui/${file} of this version`);
  }
  return out;
}

export function checkAll() {
  const read = f => readFileSync(join(HERE, f), 'utf8'), count = names.length, out = [];
  if (new Set(names).size !== count) out.push('contract.json: a name is there twice');
  for (const [n, k] of Object.entries(kinds)) if (!KIND[k] || !contract.kinds[k]) out.push(`contract.json: ${n} has no known kind`);
  out.push(...checkKitCss(read('kit.css')), ...checkKitJs(read('kit.js')), ...checkBase(read('tokens/base.css'), 'tokens/base.css'));
  for (const f of readdirSync(join(HERE, 'tokens')).filter(f => f.endsWith('.css') && f !== 'base.css').sort()) out.push(...checkTokens(read(`tokens/${f}`), `tokens/${f}`));
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [flag, ...rest] = process.argv.slice(2);
  if (flag && (!['--tokens', '--copy'].includes(flag) || !rest.length)) { console.error('usage: check.mjs [--tokens <file>... | --copy <folder>]'); process.exit(2); }
  const found = flag === '--copy' ? checkCopy(rest[0])
    : flag === '--tokens' ? rest.flatMap(f => checkTokens(readFileSync(f, 'utf8'), basename(f))) : checkAll();
  if (!flag) found.push(...(await import('./types.mjs')).check(), ...(await import('./react.mjs')).check());
  found.forEach(f => console.log(f));
  console.log(found.length ? `ui check: ${found.length} finding(s)` : `ui check: ok (${names.length} names, ${semantic.length} semantic names, ${contract.allowedLiterals.length} allowed literal)`);
  process.exit(found.length ? 1 : 0);
}
