#!/usr/bin/env node
// The components for React: ui/lib/react/<part>.js with its types, and an example of each in ui/react/<part>.jsx. Made from the contracts and the markup, and never by hand.
//
//   node ui/react.mjs            writes them
//   node ui/react.mjs --check    exit 1, with a line for each fault. `node ui/check.mjs` asks the same, so CI does too
//
// The contract says which elements a component has (`elements`), what it tells (`types.partchange`) and where its value stands (`types.value`). The markup, parts/<part>.html, says what each element is: a button, a list.
// So React has no second markup. What both have in common, and the only file written by hand, is lib/react/part.js.
//
// types.value: { "in": "tab", "name": "aria-selected", "is": "value" }. The attribute `name` of the element `in` follows `is` of the event. One of some (a tab): it is true where the value of the element is that one.
// "many": the attribute that it is with data-many, where that is another one.
// "is": "input" for a native field: its own value, or `checked`. "name": "shown" for a dialog: it is open; with "is": "close" the native event tells that it closes. A name of types.calls, as `place`: that function writes the value.
// "in": "x, y", "is": "x, y": two fields, each with its own name of the event. "plus": 1: the field counts from 1 and the event from 0. "begins": "null": the code of what an example begins with, where the markup does not say it.
// types.tags: { "full": "p", "line": null }. What an element is that no markup shows; null: the library makes it, or it is one of a part in it, so it has no component.
// types.given: { "fill": "{ terms: [...] }" }. The function fill(element, data) of the script is a prop of the component; the code is the data of the example. A function `feed` is drawn again after each drawing of React, for such a component draws only when it is told to; a function with the name of the component makes what runs in it (scenes).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contractsOf, keysOf, shapesOf } from './types.mjs';

const LIB = fileURLToPath(new URL('./lib/', import.meta.url)), EXAMPLES = fileURLToPath(new URL('./react/', import.meta.url));
const FOLDERS = { parts: '', instruments: 'instruments/' };
const BY_HAND = ['part.js', 'part.d.ts'];
const FIRST = '// Made by ui/react.mjs from';
const FIXED = ['type', 'popover', 'data-part', 'autocomplete']; // what an element always has, when it has it each time in the markup
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const NAMES = { class: 'className', for: 'htmlFor', 'accept-charset': 'acceptCharset' };
const CAMEL = 'tabIndex maxLength minLength autoComplete autoFocus autoCapitalize inputMode readOnly colSpan rowSpan dateTime noValidate formNoValidate contentEditable spellCheck crossOrigin srcSet enterKeyHint popoverTarget popoverTargetAction repeatCount attributeName'.split(' ');
for (const name of CAMEL) NAMES[name.toLowerCase()] = name;
const NUMBERS = new Set('tabIndex maxLength minLength colSpan rowSpan rows cols size aria-level aria-valuenow aria-valuemin aria-valuemax aria-posinset aria-setsize aria-rowcount aria-colcount aria-rowindex aria-colindex'.split(' '));

/** The props of a component that are functions of its script: "fill", "shown". The data comes first. */
const callsOf = ({ types = {} }) => { const { given = {}, value } = types; return [...Object.keys(given).sort((a, b) => (b === 'fill') - (a === 'fill')), ...value && (value.name === 'shown' || value.name in (types.calls ?? {})) ? [value.name] : []]; };
export const pascal = name => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());
/** The words of a key that can name two: "x, y". */
const both = words => words.split(', ');
const read = file => readFileSync(file, 'utf8');
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const plain = text => text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, ten, name) => hex ? String.fromCodePoint(parseInt(hex, 16)) : ten ? String.fromCodePoint(+ten) : ENTITIES[name] ?? all);

/** The nodes of a markup file: { tag, attrs, children, up }, and a string for a text. The files are well formed: each element that opens closes. */
export function nodesOf(html, file = 'markup') {
  const top = { tag: '', attrs: {}, children: [] };
  let at = top, last = 0;
  const TOKEN = /<!--[^]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>"/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  for (let m; (m = TOKEN.exec(html));) {
    if (m.index > last) at.children.push(plain(html.slice(last, m.index)));
    last = TOKEN.lastIndex;
    const [, closes, tag, rest, self] = m;
    if (!tag) continue;
    if (closes) {
      if (at.tag !== tag) throw new Error(`${file}: </${tag}> closes <${at.tag}>`);
      at = at.up;
      continue;
    }
    const attrs = {};
    for (const [, name, a, b, c] of rest.matchAll(/([^\s=>"/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[name] = a ?? b ?? c ?? null;
    for (const name in attrs) if (attrs[name] !== null) attrs[name] = plain(attrs[name]);
    const node = { tag, attrs, children: [], up: at };
    at.children.push(node);
    if (tag === 'script' || tag === 'style' || tag === 'textarea') {
      const end = html.indexOf(`</${tag}>`, last), text = html.slice(last, end);
      if (text) node.children.push(tag === 'textarea' ? plain(text) : text);
      last = TOKEN.lastIndex = end + tag.length + 3;
    } else if (!VOID.has(tag) && !self) at = node;
  }
  if (html.slice(last).trim()) at.children.push(plain(html.slice(last)));
  if (at !== top) throw new Error(`${file}: <${at.tag}> does not close`);
  return top;
}
const every = node => node.children.flatMap(c => typeof c === 'string' ? [] : [c, ...every(c)]);

/** The names of the elements of a contract. One key can name two: "note, octave". */
const elementsOf = contract => Object.keys(contract.elements ?? {}).flatMap(key => key.split(',').map(k => k.trim())).filter(k => /^[\w-]+$/.test(k));
const nearest = node => { for (let up = node; up?.tag; up = up.up) if (up.attrs['data-part']) return up; };

/** Which component an element is: { part, el }, el null for the component itself. None: it is plain HTML. */
function ownerOf(node, file, all) {
  const { 'data-part': part, 'data-el': el } = node.attrs, has = (p, name) => name !== p && elementsOf(all[p].contract).includes(name);
  if (part === file) return { part, el: null };
  if (part && (!el || el === part || !all[part] || !has(file, el))) return all[part] ? { part, el: null } : null;
  if (part) return { part: file, el };
  if (!el) return null;
  for (let up = nearest(node); up; up = nearest(up.up)) if (all[up.attrs['data-part']] && has(up.attrs['data-part'], el)) return { part: up.attrs['data-part'], el };
  return has(file, el) ? { part: file, el } : null;
}

/** What each component is made of: { part: { root: { tag, fixed }, elements: { tab: { tag, fixed } } } }. */
export function madeOf(lib = LIB) {
  const all = contractsOf(lib), seen = {}, lent = {}, pages = {}, faults = [];
  for (const [name, { folder }] of Object.entries(all)) {
    const own = readdirSync(join(lib, folder)).filter(f => f.endsWith('.html') && f.split('.')[0] === name && !f.includes('.bad-')).sort((a, b) => a.length - b.length);
    for (const file of own) {
      const top = nodesOf(read(join(lib, folder, file)), `${folder}/${file}`);
      if (file === `${name}.html`) pages[name] = top;
      for (const node of every(top)) { const of = ownerOf(node, name, all); if (of) ((seen[of.part] ??= {})[of.el ?? ''] ??= []).push({ node, own: of.part === name }); if (of && of.part !== name) (lent[name] ??= new Set()).add(node.attrs['data-el']); }
    }
  }
  const out = {};
  for (const [name, { folder, contract }] of Object.entries(all)) {
    const made = found => {
      const mine = found.filter(f => f.own).length ? found.filter(f => f.own) : found, fixed = {};
      for (const key of [...FIXED, 'data-el']) { const first = found[0].node.attrs[key]; if (first !== undefined && found.every(f => f.node.attrs[key] === first)) fixed[key] = first ?? ''; }
      return { tag: mine[0].node.tag, fixed };
    };
    const root = seen[name]?.[''], elements = {};
    if (!root) { faults.push(`${folder}/${name}.html has no data-part="${name}"`); continue; }
    for (const el of elementsOf(contract)) {
      if (el === root[0].node.attrs['data-el'] || el === name) continue;
      const tag = contract.types?.tags?.[el];
      if (seen[name][el]) elements[el] = { ...made(seen[name][el]) };
      else if (tag) elements[el] = { tag, fixed: { ...tag === 'button' && { type: 'button' }, ...tag === 'script' && { type: 'application/json' }, 'data-el': el } };
      // that of a part in it, as the item of a menu
      else if (tag !== null && !lent[name]?.has(el) && !all[el]) faults.push(`${folder}/${name}.json: ${el} has no component for React, for no markup shows it. Say its tag in types.tags, or null when the library makes it`);
    }
    for (const el of Object.keys(contract.types?.tags ?? {})) if (!elementsOf(contract).includes(el) || seen[name][el]) faults.push(`${folder}/${name}.json: types.tags has ${el}, and ${seen[name][el] ? 'the markup shows its tag' : 'there is no such element'}`);
    out[name] = { folder, contract, root: made(root), elements, page: pages[name], script: existsSync(join(lib, FOLDERS[folder], `${name}.js`)) };
    out[name].root.fixed['data-part'] = name;
  }
  return { all, made: out, faults };
}

// ---- the components
const text = value => `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n')}'`;
const propOf = name => NAMES[name] ?? (/^(?:data|aria)-/.test(name) || !name.includes('-') ? name : name.replace(/-(\w)/g, (_, c) => c.toUpperCase()));
const sheet = fixed => `{ ${Object.entries(fixed).map(([k, v]) => `${/^\w+$/.test(propOf(k)) ? propOf(k) : `'${propOf(k)}'`}: ${text(v)}`).join(', ')} }`;
const nameOf = (part, el) => pascal(part) + (el ? pascal(el) : '');

function componentOf(name, { folder, contract, root, elements, script }) {
  const up = folder === 'instruments' ? '../instruments/' : '../';
  const own = callsOf(contract), has = contract.types?.calls ?? {}, takes = own.filter(n => n !== 'shown');
  if (own.includes('shown')) takes.push(...has.show ? ['show'] : ['begin'], ...has.hide ? ['hide'] : []);
  const show = has.show ? 'show' : '(el, opener) => { begin(el, opener); el.showModal(); }', calls = own.map(n => n === 'shown' ? `shown: shows(${show}${has.hide ? ', hide' : ''})` : n === 'feed' ? 'feed: feeds(feed, draw, loop)' : n === name ? `${n}: runs(${n})` : n).join(', '), helps = [own.includes('shown') && 'shows', own.includes('feed') && 'feeds', own.includes(name) && 'runs'].filter(Boolean);
  if (own.includes('feed')) takes.push('draw');
  const value = contract.types?.value, told = value && value.name !== 'shown' && value.is !== 'input' ? `in: '${value.in}', name: '${propOf(value.name)}'${value.many ? `, many: '${value.many}'` : ''}, is: '${both(value.is)[0]}'` : '';
  const line = (el, { tag, fixed }) => `export const ${nameOf(name, el)} = /* @__PURE__ */ element('${nameOf(name, el)}', '${tag}', ${sheet(fixed)}${!el && (calls || told) ? `, ${calls ? `{ ${calls} }` : '{}'}${told ? `, { ${told} }` : ''}` : ''});`;
  return `'use client';
${FIRST} ${folder}/${name}.json and ${folder}/${name}.html. Do not edit.
${own.includes('feed') ? `import { loop } from '${folder === 'instruments' ? up : `${up}instruments/`}frames.js';\n` : ''}${script ? `import ${takes.length ? `{ ${takes.join(', ')} } from ` : ''}'${up}${name}.js';\n` : ''}import { ${['element', ...helps].join(', ')} } from './part.js';

${[line('', root), ...Object.entries(elements).map(([el, e]) => line(el, e))].join('\n')}
`;
}
const about = words => typeof words === 'string' ? `/** ${words.replaceAll('*/', '* /')} */\n` : '';
function typesOf(name, { folder, contract, root, elements }) {
  const up = folder === 'instruments' ? '../instruments/' : '../', says = {};
  for (const [key, words] of Object.entries(contract.elements ?? {})) for (const one of key.split(',')) says[one.trim()] = words;
  return `${FIRST} ${folder}/${name}.json and ${folder}/${name}.html. Do not edit.
import type { ${callsOf(contract).filter(n => n !== 'shown').join(', ')} } from '${up}${name}.js';
import type { PartComponent${Object.keys(elements).length ? ', PartElementComponent' : ''} } from './part.js';

${about(says[root.fixed['data-el']] ?? says[name])}export declare const ${nameOf(name)}: PartComponent<'${name}', '${root.tag}'${callsOf(contract).length ? `, { ${callsOf(contract).map(n => n === 'shown' ? 'shown?: boolean' : `${n}?: Parameters<typeof ${n}>[1]`).join(', ')} }` : ''}>;
${Object.entries(elements).map(([el, { tag }]) => `${about(says[el])}export declare const ${nameOf(name, el)}: PartElementComponent<'${name}', '${tag}'>;\n`).join('')}`;
}

// ---- the examples
/** The type of a name in the event: "{ value: string, on: true }" has `true` for on. */
const kindOf = (shapes, name) => shapes.map(shape => new RegExp(`\\b${name}\\??: ([^,;}]+)`).exec(shape)?.[1].trim()).find(Boolean) ?? '';
const isYes = (attrs, name) => name in attrs && attrs[name] !== 'false';

/** The state of an example: what it begins with, and which attribute of which element follows it. It is that of the first component on the page that has such an element. */
function stateOf(name, all, top) {
  const value = all[name].contract.types?.value;
  if (!value) return null;
  const nodes = every(top), isIn = (node, root) => { for (let up = node; up?.tag; up = up.up) if (up === root) return true; return false; };
  const isCall = callsOf(all[name].contract).includes(value.name), ins = both(value.in), tells = n => ins.includes(n.attrs['data-el']) || ins.includes(n.attrs['data-part']), holds = n => isCall || value.name in n.attrs || ['value', 'checked'].includes(value.name) || value.in === name;
  // a part that stands in a field of another part has its label there, and its field too
  const roots = nodes.filter(n => n.attrs['data-part'] === name); const root = [n => value.name in n.attrs, holds].flatMap(has => roots.filter(r => nodes.some(n => tells(n) && isIn(n, r) && has(n))))[0], inside = root ? nodes.filter(n => tells(n) && isIn(n, root)) : [];
  if (!root) return null;
  const first = inside.find(n => value.name in n.attrs) ?? inside.find(holds), on = map => new Map(map), checks = value.name === 'checked';
  if (value.is === 'input') {
    if (checks && first.attrs.type === 'radio') {
      const group = inside.filter(n => n.attrs.name === first.attrs.name), was = group.find(n => 'checked' in n.attrs);
      const clears = shapesOf(name, all).some(s => /\bvalue: ''/.test(s)) ? [root, 'onPartchange={e => setValue(e.detail.value)}'] : undefined;
      return { hear: clears, on: on(group.map(n => [n, `checked={value === ${text(n.attrs.value ?? '')}} onChange={() => setValue(${text(n.attrs.value ?? '')})}`])), start: text(was?.attrs.value ?? ''), name: 'value' };
    }
    if (checks) return { on: on([[first, 'checked={on} onChange={e => setOn(e.currentTarget.checked)}']]), start: String('checked' in first.attrs), name: 'on' };
    const chosen = first.tag === 'select' && (every(first).find(o => 'selected' in o.attrs) ?? every(first).find(o => o.tag === 'option'));
    const was = chosen ? chosen.attrs.value ?? chosen.children.join('') : first.tag === 'textarea' ? first.children.join('') : first.attrs.value ?? (first.attrs.type === 'range' ? '50' : '');
    return { on: on([[first, `value={value} ${first.tag === 'select' ? 'onChange' : 'onInput'}={e => setValue(e.currentTarget.value)}`]]), start: text(was), name: 'value' };
  }
  if (ins.length > 1) {
    const names = both(value.is), plus = value.plus ?? 0, fields = ins.map(el => inside.find(n => n.attrs['data-el'] === el));
    if (names.length !== ins.length || fields.includes(undefined)) return null; // check() says it
    const [[start], ...more] = fields.map((n, i) => [String(n.attrs.value - plus), names[i]]);
    return { hear: [root, `onPartchange={e => { ${names.map(n => `set${pascal(n)}(e.detail.${n});`).join(' ')} }}`], on: on(fields.map((n, i) => [n, `value={${names[i]}${plus ? ` + ${plus}` : ''}}`])), start, name: names[0], more };
  }
  if (value.is === 'close') return { on: on([[first, 'shown={open} onClose={() => setOpen(false)}']]), start: 'false', name: 'open', opens: first.attrs.id };
  const shapes = shapesOf(name, all), kind = kindOf(shapes, value.is), set = `set${pascal(value.is)}`, not = shapes.some(s => !keysOf(s).includes(value.is)) ? `e.detail.${value.is} !== undefined && ` : '';
  const hear = [first.attrs['data-part'] ? first : root, `onPartchange={e => ${not ? `{ if (e.detail.${value.is} !== undefined) ${set}(e.detail.${value.is}); }` : `${set}(e.detail.${value.is})`}}`], prop = propOf(value.name), is = { hear, name: value.is };
  const written = first.tag === 'textarea' ? first.children.join('') : first.attrs[value.name] ?? '';
  if (/\[\]$/.test(kind)) return { ...is, on: on([[first, `${prop}={${value.is}.join('\\n')}`]]), start: `[${written.split('\n').filter(Boolean).map(text).join(', ')}]` };
  // more of them, each on or off by itself: the event says which one
  if (/boolean/.test(kind) && inside.length > 1 && shapes.every(s => keysOf(s).includes('index'))) return { name: value.is, hear: [root, `onPartchange={e => ${set}(all => all.map((was, i) => i === e.detail.index ? e.detail.${value.is} : was))}`], on: on(inside.map((n, i) => [n, `${prop}={${value.is}[${i}]}`])), start: `[${inside.map(n => isYes(n.attrs, value.name)).join(', ')}]` };
  if (/boolean|true|false/.test(kind)) return { ...is, on: on([[first, `${prop}={${value.is}}`]]), start: String(isYes(first.attrs, value.name)) };
  if (/number/.test(kind)) return { ...is, on: on([[first, `${prop}={${value.is}}`]]), start: String(+written || 40) };
  if (value.name === 'value' || isCall) return { ...is, on: on([[first, `${prop}={${value.is}}`]]), start: value.begins ?? text(written) };
  const word = n => n.attrs.value ?? n.attrs['data-value'] ?? n.attrs.id ?? n.children.filter(c => typeof c === 'string').join('').trim(), was = inside.find(n => isYes(n.attrs, value.name));
  return { ...is, on: on(inside.map(n => [n, `${prop}={${value.is} === ${text(word(n))}}`])), start: text(was ? word(was) : '') };
}

const spelled = value => /["\\\n{}]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`;
function attribute(name, value, node, isPart) {
  if (name === 'style') return `style={{ ${value.split(';').map(s => s.trim()).filter(Boolean).map(s => { const i = s.indexOf(':'), key = s.slice(0, i).trim(); return `${key.startsWith('--') ? `'${key}'` : propOf(key)}: ${text(s.slice(i + 1).trim())}`; }).join(', ')} }}`;
  if (node.tag === 'input' && name === 'value' && !['radio', 'checkbox', 'submit', 'button'].includes(node.attrs.type)) return `defaultValue=${spelled(value ?? '')}`;
  if (name === 'checked') return 'defaultChecked';
  const prop = propOf(name);
  if (value === null || value === '' && /^(?:hidden|required|disabled|open|multiple|readOnly)$/.test(prop)) return name.startsWith('data-') && !isPart ? `${prop}=""` : prop;
  if ((NUMBERS.has(prop) || ['meter', 'progress'].includes(node.tag) && /^(?:min|max|low|high|optimum)$/.test(prop)) && /^-?\d+(?:\.\d+)?$/.test(value)) return `${prop}={${value}}`;
  return `${prop}=${spelled(value)}`;
}
/** A text of JSX: its spaces at an end are said, for JSX takes them away with a new line. */
const spoken = words => /[{}<>&\\]/.test(words) ? `{${JSON.stringify(words)}}` : words;

export function exampleOf(name, made, all) {
  const { contract, page } = made[name], state = stateOf(name, all, page), uses = new Map(), given = Object.entries(contract.types?.given ?? {}), fills = part => part !== name && made[part].contract.types?.given?.fill;
  // a part in it that is nothing without its data, as the two balls of sphere-swap: the example gives it that of its own page
  const whole = given.find(([, code]) => code.length > 60) ?? every(page).map(n => ownerOf(n, name, all)).filter(of => of && !of.el && fills(of.part)).map(of => ['', fills(of.part)])[0];
  let first = true;
  const jsx = (node, deep) => {
    const pad = '  '.repeat(deep), of = ownerOf(node, name, all), is = of && (of.el ? made[of.part].elements[of.el] : made[of.part].root);
    const tag = is ? nameOf(of.part, of.el) : node.tag, attrs = [];
    if (is) { if (!uses.has(of.part)) uses.set(of.part, new Set()); uses.get(of.part).add(tag); }
    if (is && is.tag !== node.tag) attrs.push(`as="${node.tag}"`);
    const rules = state?.on.get(node);
    for (const [key, value] of Object.entries(node.attrs)) {
      if (is && is.fixed[key] === (value ?? '')) continue;
      if (rules && (key === contract.types.value.name)) continue;
      if (key === 'data-opens' && state?.opens === value) { attrs.push('aria-haspopup="dialog" onClick={() => setOpen(true)}'); continue; }
      if (node.tag === 'option' && key === 'selected') continue;
      attrs.push(attribute(key, value, node, !!is));
    }
    let kids = node.children;
    if (node.tag === 'textarea') { if (!rules && kids.length) attrs.push(`defaultValue={${JSON.stringify(kids.join(''))}}`); kids = []; }
    if (node.tag === 'select' && !rules) { const on = every(node).find(o => 'selected' in o.attrs); if (on) attrs.push(`defaultValue=${spelled(on.attrs.value ?? on.children.join(''))}`); }
    if (first && is && of.part === name && !of.el) { first = false; for (const [key, code] of given) attrs.push(`${key}={${whole?.[0] === key ? 'DATA' : code}}`); }
    if (is && !of.el && fills(of.part)) attrs.push('fill={DATA}');
    if (rules) attrs.push(rules);
    if (state?.hear?.[0] === node) attrs.push(state.hear[1]);
    const head = `<${[tag, ...attrs].join(' ')}`, broken = head.length + pad.length > 150 ? `<${tag}\n${attrs.map(a => `${pad}  ${a}`).join('\n')}\n${pad}` : head;
    if (node.tag === 'script' || node.tag === 'style') return `${head}>{${JSON.stringify(kids.join(''))}}</${tag}>`;
    let still = false; // in a pre each space and each new line counts
    for (let up = node; up?.tag; up = up.up) still ||= up.tag === 'pre';
    const inner = still ? kids : kids.map(c => typeof c === 'string' ? c.replace(/\s*\n\s*/g, m => c.trim() ? ' ' : '') : c).filter(c => c !== '');
    if (!inner.length) return `${broken}${broken === head ? ' ' : ''}/>`;
    if (inner.every(c => typeof c === 'string')) return `${broken}>${inner.join('') === inner.join('').trim() ? spoken(inner.join('')) : `{${JSON.stringify(inner.join(''))}}`}</${tag}>`;
    const lines = inner.map(c => typeof c !== 'string' ? jsx(c, deep + 1) : c === c.trim() ? spoken(c) : `{${JSON.stringify(c)}}`);
    return `${broken}>\n${lines.map(l => `${pad}  ${l}\n`).join('')}${pad}</${tag}>`;
  };
  const tops = page.children.filter(c => typeof c !== 'string'), many = tops.length > 1, body = tops.map(n => jsx(n, many ? 3 : 2)), rest = page.children.filter(c => typeof c === 'string' && c.trim());
  if (rest.length) throw new Error(`${name}.html has a text with no element round it`);
  const back = many ? `    <>\n${body.map(b => `      ${b}\n`).join('')}    </>` : `    ${body[0]}`;
  return `// Made by ui/react.mjs from ${made[name].folder}/${name}.html. Do not edit.
${state ? "import { useState } from 'react';\n" : ''}${[...uses].map(([part, names]) => `import { ${[...names].sort().join(', ')} } from './lib/react/${part}.js';\n`).join('')}${/\bfits\(/.test(whole?.[1] ?? '') ? `import { fits } from './lib/instruments/${name}.js';\n` : ''}${given.some(([, code]) => code.startsWith('{ stage,')) ? "import { stage } from './engines/stage.js';\n" : ''}${whole ? `\nconst DATA = ${whole[1]};\n` : ''}
export function Example() {
${state ? `  const [${state.name}, set${pascal(state.name)}] = useState(${state.start})${(state.more ?? []).map(([start, n]) => `, [${n}, set${pascal(n)}] = useState(${start})`).join('')};\n` : ''}  return (
${back}
  );
}
`;
}

/** { name of the file, from ui/: its text }. */
export function filesOf(lib = LIB) {
  const { all, made, faults } = madeOf(lib), out = {};
  for (const name of Object.keys(made)) {
    out[`lib/react/${name}.js`] = componentOf(name, made[name]);
    out[`lib/react/${name}.d.ts`] = typesOf(name, made[name]);
    out[`react/${name}.jsx`] = exampleOf(name, made, all);
  }
  return { files: out, faults, made, all };
}
const placeOf = (file, lib, examples) => file.startsWith('react/') ? join(examples, file.slice(6)) : join(lib, file.slice(4));
const thereIn = (lib, examples) => [
  ...(existsSync(join(lib, 'react')) ? readdirSync(join(lib, 'react')) : []).filter(f => !BY_HAND.includes(f)).map(f => `lib/react/${f}`),
  ...(existsSync(examples) ? readdirSync(examples) : []).filter(f => f.endsWith('.jsx')).map(f => `react/${f}`)];

/** A line for each fault. */
export function check(lib = LIB, examples = EXAMPLES) {
  const { files, faults, made, all } = filesOf(lib), out = [...faults];
  for (const [name, { folder, contract, elements }] of Object.entries(made)) {
    for (const key of callsOf(contract)) if (key !== 'shown' && !contract.types.calls?.[key]) out.push(`${folder}/${name}.json: types.given has ${key}, and types.calls does not`);
    const say = why => out.push(`${folder}/${name}.json: ${why}`), value = contract.types?.value;
    if (!value) continue;
    for (const key of Object.keys(value)) if (!['in', 'name', 'many', 'is', 'plus', 'begins'].includes(key)) say(`types.value.${key} is no key of a value. There: in, name, many, is, plus, begins`);
    if (both(value.in).length !== both(value.is).length) say(`types.value is in ${value.in}, and is ${value.is}: as many names in both`);
    for (const el of both(value.in)) if (el !== name && !elements[el] && el !== made[name].root.fixed['data-el'] && !elementsOf(contract).includes(el)) say(`types.value is in ${el}, and there is no such element`);
    for (const is of both(value.is)) if (!['input', 'close'].includes(is) && !kindOf(shapesOf(name, all), is)) say(`types.value is ${is} of the event, and no shape in types.partchange has it`);
    if (!files[`react/${name}.jsx`].includes('useState(')) say(`types.value is in ${value.in}, and the first component in ${name}.html has none`);
  }
  for (const [file, words] of Object.entries(files)) { const at = placeOf(file, lib, examples); if (!existsSync(at) || read(at) !== words) out.push(`${file} is not what its contract and its markup say: node ui/react.mjs`); }
  for (const file of thereIn(lib, examples)) if (!files[file]) out.push(`${file} has no contract: node ui/react.mjs`);
  return out;
}
export function write(lib = LIB, examples = EXAMPLES) {
  const { files, faults } = filesOf(lib);
  if (faults.length) throw new Error(faults.join('\n'));
  mkdirSync(join(lib, 'react'), { recursive: true });
  mkdirSync(examples, { recursive: true });
  for (const file of thereIn(lib, examples)) if (!files[file]) rmSync(placeOf(file, lib, examples));
  for (const [file, words] of Object.entries(files)) writeFileSync(placeOf(file, lib, examples), words);
  return Object.keys(files).length / 3;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--check') {
    const found = check();
    console.log(found.join('\n') || `ui react: ok (${thereIn(LIB, EXAMPLES).length / 3} components)`);
    process.exitCode = found.length ? 1 : 0;
  } else console.log(`ui react: ${write()} components`);
}
