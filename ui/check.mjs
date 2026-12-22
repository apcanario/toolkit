// The kit's check. No dependency.
//   node ui/check.mjs                     the kit: names, literals, base file, each token file in ui/tokens/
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
const kitSemantic = contract.kitReadsSemantic.map(n => contract.semantic.prefix + n);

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
const COLOURS = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const SYSTEM = /\b(?:Highlight|HighlightText|Canvas|CanvasText|ButtonText|ButtonFace|ButtonBorder|LinkText|GrayText|Field|FieldText|Mark|MarkText)\b/;
const HEX = /#[0-9a-f]{3,8}\b/i;
const COLOUR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
const LENGTH = /(?<![\w#-])[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?(?:px|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc)\b/i;
const TIME = /(?<![\w#-])(?:\d+\.?\d*|\.\d+)m?s\b/i;
// what a person can see: the value is a token, or one of the words that mean "nothing of its own"
const LOOK = /^(?:font(?:-.+)?|line-height|letter-spacing|word-spacing|text-transform|text-shadow|text-decoration-.+|box-shadow|filter|backdrop-filter|color|caret-color|accent-color|fill|stroke|background(?:-.+)?|border(?:-.+)?|outline(?:-.+)?|padding(?:-.+)?|gap|row-gap|column-gap|scale|transition(?:-.+)?|animation(?:-.+)?)$/;
const NOTHING = /^(?:inherit|none|0|transparent|currentcolor)$/i;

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
  for (const d of decls) {
    const say = m => out.push(`${file}:${d.line} ${selectorOf(d)} { ${d.prop}: ${d.value} }: ${m}`);
    if (d.broken) { say('not a declaration'); continue; }
    if (d.prop.startsWith('--') && !d.prop.startsWith('--_')) say(`the kit sets ${d.prop}; only a token file sets a token`);
    for (const r of refs(d.value)) {
      if (names.includes(r)) used.add(r);
      else if (!privates.has(r) && !kitSemantic.includes(r)) say(`${r} is not in the contract`);
    }
    const allowed = contract.allowedLiterals.some(a => a.selector === selectorOf(d) && a.property === d.prop && a.value === d.value);
    if (allowed) continue;
    const found = literalsIn(d.value), forced = d.stack.some(s => /forced-colors:\s*active/.test(s));
    for (const l of found) say(`${l} is a literal; use a token`);
    if (SYSTEM.test(d.value)) { if (!forced) say('a system colour outside forced-colors'); continue; }
    if (/radius/.test(d.prop) && /%/.test(d.value)) say('a corner in % is a literal; use a token');
    if (d.prop === 'opacity' && !/^(?:0|1)$/.test(d.value) && !d.value.includes('var(')) say('an opacity is a literal; use a token');
    if (!found.length && LOOK.test(d.prop) && !NOTHING.test(d.value) && !d.value.includes('var(')) say('a look that is not a token');
  }
  for (const n of names) if (!used.has(n)) out.push(`${file}: ${n} is in the contract and no component reads it`);
  return out;
}

export function checkKitJs(js, file = 'kit.js') {
  const out = [];
  js.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[\s;{}(,])\/\/.*$/gm, (m, a) => a + blank(m.slice(a.length))).split('\n').forEach((text, i) => {
    const say = m => out.push(`${file}:${i + 1} ${text.trim().slice(0, 90)}: ${m}`);
    for (const [, , s] of text.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
      for (const l of literalsIn(s)) if (!/^the colour/.test(l) || COLOURS.has(s.trim().toLowerCase())) say(`${l} is a literal; use a token`);
      for (const n of s.match(/--[\w-]+/g) ?? []) if (n !== '--_at') say(`${n}: the script sets --_at only`);
    }
    if (/\.style\b(?!\.setProperty\(\s*['"]--_at['"])|cssText|adoptedStyleSheets|insertRule|\.animate\(|\[\s*['"`]style['"`]\s*\]|\(\s*['"`]style['"`]/.test(text)) say('the script writes a style');
    if (/\b(?:append|appendChild|prepend|before|after|insertBefore|insertAdjacent\w+|replaceWith|replaceChild|replaceChildren|removeChild|remove|createElement|createTextNode|cloneNode)\(|\b(?:inner|outer)HTML\b|\b(?:textContent|innerText)\s*=[^=]/.test(text)) say('the script makes, moves or removes a node');
  });
  return out;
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
  const read = new Set([...decls.flatMap(d => refs(d.value)), ...kitSemantic]);
  for (const s of semantic) if (!read.has(s)) out.push(`${file}: ${s} fills nothing`);
  return out;
}

export function checkTokens(css, file) {
  const decls = declarations(css), out = checkValues(decls, file, new Set([...names, ...semantic]));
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
  out.push(...checkKitCss(read('kit.css')), ...checkKitJs(read('kit.js')), ...checkBase(read('tokens/base.css'), 'tokens/base.css'));
  for (const f of readdirSync(join(HERE, 'tokens')).filter(f => f.endsWith('.css') && f !== 'base.css').sort()) out.push(...checkTokens(read(`tokens/${f}`), `tokens/${f}`));
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [flag, ...rest] = process.argv.slice(2);
  if (flag && (!['--tokens', '--copy'].includes(flag) || !rest.length)) { console.error('usage: check.mjs [--tokens <file>... | --copy <folder>]'); process.exit(2); }
  const found = flag === '--copy' ? checkCopy(rest[0])
    : flag === '--tokens' ? rest.flatMap(f => checkTokens(readFileSync(f, 'utf8'), basename(f))) : checkAll();
  found.forEach(f => console.log(f));
  console.log(found.length ? `ui check: ${found.length} finding(s)` : `ui check: ok (${names.length} names, ${semantic.length} semantic names, ${contract.allowedLiterals.length} allowed literal)`);
  process.exit(found.length ? 1 : 0);
}
