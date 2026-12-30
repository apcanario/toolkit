#!/usr/bin/env node
// The types of the library for TypeScript: ui/lib/<part>.d.ts, made from the contracts, and never by hand.
//
//   node ui/types.mjs            writes them
//   node ui/types.mjs --check    exit 1, with a line for each fault. `node ui/check.mjs` asks the same, so CI does too
//
// A contract has them under `types`: `partchange` (the shapes of detail), `of` (the parts in it whose events come through it too), `listener` (what a listener may write into detail),
// `calls` (each function that a page calls), `names` (shapes that have a name) `element` (when the part is one kind of element) `value` (where its value stands in the markup) and `given` (the functions with which a page gives it its data, each with some data as code), `tags` (what an element is that no markup shows): ui/react.mjs reads these three. The words round them (`events`, `calls`) are for a person.
// The check holds the three together: the words of a contract, its types, and the code that sends the event or has the function.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'acorn';

const LIB = fileURLToPath(new URL('./lib/', import.meta.url));
const FOLDERS = { parts: '', instruments: 'instruments/' }; // the folder of the contracts -> that of the scripts and the types
const KEYS = ['element', 'partchange', 'of', 'listener', 'calls', 'names', 'value', 'given', 'tags'];
const SHARED = ['Id', 'Place', 'Role', 'Plural']; // names of core.d.ts that a contract may use
const FIRST = '// Made by ui/types.mjs from';

/** What a look draws in the place for art (draw.js), for one that is written in TypeScript or with JSDoc. */
const ART = `${FIRST} its own text for art.js. Do not edit.
import type { PartName } from './core.js';
/** place: the element to draw in. part: the component, to read and not to write. signal: the place goes away. What it gives back is called when the state of the component changes. */
export type Drawing = (place: HTMLElement, part: HTMLElement, more: { signal: AbortSignal }) => (() => void) | void;
export type Drawings = { [name in PartName | (string & {})]?: Drawing };
/** core.js calls these two, and a page never does. */
/** What draw.js draws of the instruments: \`export const instruments: Instruments = { radar: { frame(part, view, still, now, pen) { const [g, ink] = pen(view); … } } }\`. */
export type Instruments = { [name in PartName | (string & {})]?: object };
/** draw/ink.js calls it, and a page never does. */
export function instruments(): Promise<Instruments>;
export function adorn(el: Element, names?: string): void;
export function unart(el: Element): void;
`;
const CORE = `${FIRST} the contracts, and from its own text for core.js. Do not edit.
/** The parts that are in your project: the types of each one add its line here. */
export interface Parts {}
export type PartName = keyof Parts;
/** What a part tells you: \`PartDetail<'tabs'>\`. */
export type PartDetail<N extends PartName> = N extends unknown ? Parts[N] extends { detail: infer D } ? D : never : never;
/** The event of a part. A listener that hears more than one part says which: \`(e as PartChange<'tabs'>).detail\`. A part that sends none itself has that of any part in it. */
export type PartChange<N extends PartName = PartName> = CustomEvent<OneOf<[PartDetail<N>] extends [never] ? PartDetail<PartName> : PartDetail<N>>>;
/** The element of a part, as \`document.querySelector('[data-part="tabs"]')\` gives it. */
export type PartElement<N extends PartName> = PartListens<N> & Omit<Parts[N] extends { element: infer E } ? E : HTMLElement, keyof PartListens<N>>;
/** The events that a part knows: its own and those of the browser. Your own event: add it to HTMLElementEventMap. */
export type PartEvents<N extends PartName> = Omit<HTMLElementEventMap, 'partchange'> & { partchange: PartChange<N> };
export interface PartListens<N extends PartName> {
  addEventListener<K extends keyof PartEvents<N>>(type: K, listener: (this: HTMLElement, e: PartEvents<N>[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof PartEvents<N>>(type: K, listener: (this: HTMLElement, e: PartEvents<N>[K]) => unknown, options?: boolean | EventListenerOptions): void;
}
/** No part of this name is in your project: the name is wrong, or its file is not taken. */
export interface NoSuchPart<N extends string> { 'no part of this name': N }

/** The id of a thing of your data. */
export type Id = string | number;
/** Where a box hangs: at an element, or at a point. */
export type Place = Element | { getBoundingClientRect(): DOMRect };
/** The number of a colour of the look, and of a sign. */
export type Role = 1 | 2 | 3 | 4 | 5 | 6;
/** Words with a form for each plural of the language. */
export type Plural = { other: string } & { [form in 'zero' | 'one' | 'two' | 'few' | 'many' | 'none']?: string };

type KeysOf<T> = T extends unknown ? keyof T : never;
type Filled<T, K extends PropertyKey> = T extends unknown ? T & { [P in Exclude<K, keyof T>]?: undefined } : never;
/** One of some shapes. What a shape does not have is undefined in it, so each name can be asked for, and a wrong name is a fault. */
export type OneOf<T> = Filled<T, KeysOf<T>>;

/** Puts the listeners on the document or on a shadow root, one time, after all parts are imported. Gives back what takes them away. A second call for the same root throws. */
export declare function mount(root?: Document | ShadowRoot): () => void;
/** Brings an element, and every part in it, in line with its markup: after your code wrote a value itself. */
export declare function sync(el: Element | Document | ShadowRoot): void;

// ---- a selector that ends with a part gives the element of that part. Not a list of selectors, and not a part in brackets, as in :has(): what they find can be another element
type Last<S extends string> = S extends \`\${string}[data-part="\${infer R}\` ? R extends \`\${string}[data-part="\${string}\` ? Last<R> : R : never;
type Named<S extends string> = [Last<S>] extends [never] ? never : Last<S> extends \`\${infer N}"]\${infer Rest}\` ? Rest extends \`\${string}\${' ' | '>' | '+' | '~' | ','}\${string}\` ? never : N : never;
type OfPart<S extends string> = S extends \`\${string},\${string}\` | \`\${string}(\${string}[data-part="\${string}\` ? never : [Named<S>] extends [never] ? never : S;
type Found<S extends string> = Named<S> extends infer N ? N extends PartName ? PartElement<N> : N extends string ? NoSuchPart<N> : never : never;
declare global {
  interface ParentNode {
    querySelector<S extends string>(selectors: OfPart<S>): Found<S> | null;
    querySelectorAll<S extends string>(selectors: OfPart<S>): NodeListOf<Found<S> & Node>;
  }
  interface Element { closest<S extends string>(selector: OfPart<S>): Found<S> | null }
  interface GlobalEventHandlersEventMap { partchange: PartChange }
  interface ElementEventMap { partchange: PartChange }
  interface ShadowRootEventMap { partchange: PartChange }
}
`;

const list = v => v === undefined ? [] : [v].flat();
const pascal = name => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());
const read = file => readFileSync(file, 'utf8');
const words = text => new Set(text.match(/[A-Za-z_]\w*/g));

/** { part: { contract, folder } } of a library: that of this repo, or a copy with a fault in it. */
export function contractsOf(lib = LIB) {
  const out = {};
  for (const folder of Object.keys(FOLDERS)) for (const file of readdirSync(join(lib, folder)).sort()) {
    if (/^[\w-]+\.json$/.test(file)) out[file.slice(0, -5)] = { folder, contract: JSON.parse(read(join(lib, folder, file))) };
  }
  return out;
}

// ---- the shapes
/** The shapes of the event of a part, and of the parts in it. */
export function shapesOf(name, all, seen = new Set()) {
  if (seen.has(name) || !all[name]) return [];
  seen.add(name);
  const { partchange, of } = all[name].contract.types ?? {};
  return [...new Set([...list(partchange), ...list(of).flatMap(one => shapesOf(one, all, seen))])];
}
/** What a listener may write into the detail of a part, and into that of the parts in it. */
function listenersOf(name, all, seen = new Set()) {
  if (seen.has(name) || !all[name]) return [];
  seen.add(name);
  const { listener, of } = all[name].contract.types ?? {};
  return [...new Set([...list(listener), ...list(of).flatMap(one => listenersOf(one, all, seen))])];
}
/** The names of a shape, those of the top alone: "{ a: string, at: { x: number } }" has a and at. */
export function keysOf(shape) {
  const out = [], bare = shape.replace(/'[^']*'|"[^"]*"/g, q => '_'.repeat(q.length));
  let deep = 0;
  for (const m of bare.matchAll(/=>|[{([<]|[})\]>]|([A-Za-z_]\w*)(\??)(?=\s*[:(])/g)) {
    if (m[0] === '=>') continue;
    if (m[1]) { if (deep === 1) out.push(m[1]); } else deep += '{([<'.includes(m[0]) ? 1 : -1;
  }
  return out;
}
/** The names in the words of an event: "{value, on, item}, before ..." has three. What is said of a name after a colon counts in the types alone. */
export function namedIn(text) {
  const out = new Set();
  let deep = 0, at = 0;
  const take = part => { for (const one of part.split(',')) { const name = /^\s*(?:\.\.\.)?\s*([A-Za-z_]\w*)\s*(?:[:(]|$)/.exec(one)?.[1]; if (name) out.add(name); } };
  // only braces that begin with a name, and only their top
  let flat = '';
  for (const c of text) {
    if ('{(['.includes(c)) { if (c === '{' && !deep) flat = ''; else flat += c === '(' ? '(' : ''; deep++; at++; continue; }
    if ('})]'.includes(c)) { deep = Math.max(0, deep - 1); if (c === '}' && !deep) take(flat); continue; }
    if (deep === 1) flat += c;
  }
  return out;
}

// ---- the files
const doc = text => text ? `/** ${text.replaceAll('*/', '* /')} */\n` : '';
/** The words of each function: { play: "a note of the app itself ..." }, from both forms that contracts have. */
function saysOf({ calls }) {
  const out = {};
  for (const [head, text] of Array.isArray(calls) ? calls.map(line => { const m = /^(.*?\))(?: of core\.js)?[,:]?\s*(.*)$/s.exec(line); return m ? [m[1], m[2]] : [line, '']; }) : Object.entries(calls ?? {})) {
    for (const [, name] of head.matchAll(/(?:^|,\s*)(\w+)\(/g)) out[name] = `${head}: ${text}`;
  }
  return out;
}
const isOwn = name => name !== 'sync' && name !== 'cleanNodes'; // of core.js and of rich-text.js

function typesOf(name, all) {
  const { contract, folder } = all[name], { types = {} } = contract, Name = pascal(name), core = `${folder === 'instruments' ? '../' : './'}core.js`;
  const shapes = shapesOf(name, all), says = saysOf(contract), own = types.names ?? {}, calls = Object.entries(types.calls ?? {});
  const detail = shapes.length ? `OneOf<\n${shapes.map(s => `  | ${s}`).join('\n')}\n>${listenersOf(name, all).map(l => ` & ${l}`).join('')}` : '';
  const element = types.element ?? 'HTMLElement', text = [detail, element, ...calls.map(([, t]) => t), ...Object.values(own)].join(' ');
  // a name of a part in it is written here again: that part need not be in the project
  const lent = {};
  for (const other of Object.values(all)) for (const [n, t] of Object.entries(other.contract.types?.names ?? {})) if (!own[n] && words(text).has(n)) lent[n] = t;
  const used = words([text, ...Object.values(lent)].join(' ')), shared = ['OneOf', ...SHARED].filter(n => used.has(n));
  const event = contract.events?.partchange;
  return `${FIRST} ${folder}/${name}.json. Do not edit.
${shared.length ? `import type { ${shared.join(', ')} } from '${core}';` : `import type {} from '${core}';`}
${Object.entries(lent).map(([n, t]) => `type ${n} = ${t};\n`).join('')}${Object.entries(own).map(([n, t]) => `export type ${n} = ${t};\n`).join('')}${detail ? `${doc(typeof event === 'string' ? event : '')}export type ${Name}Detail = ${detail};\n` : ''}declare module '${core}' {
  interface Parts { '${name}': { element: ${element}${detail ? `, detail: ${Name}Detail` : ''} } }
}
${calls.map(([n, t]) => `${doc(says[n])}export declare const ${n}: ${t};\n`).join('')}export {};
`;
}
/** The types of what a look draws an instrument with: look/<layout>.js in an app. The names are those of the contract. */
function drawnOf(all) {
  const out = {};
  for (const [name, { contract, folder }] of Object.entries(all)) {
    const look = Object.keys(contract.types?.names ?? {}).find(n => n.endsWith('Look'));
    if (folder !== 'instruments' || !look) continue;
    const from = `import type { ${look} } from '../instruments/${name}.js';\n`;
    out[`instruments/${name}.look.d.ts`] = `${FIRST} ${folder}/${name}.json: for look/${name}.js of an app. Do not edit.\n${from}${name === 'scenes' ? `export declare const colours: string[];\nexport declare const scene: ${look};\n` : `export declare const look: ${look};\n`}`;
  }
  return out;
}
/** { name of the file in ui/lib: its text }. */
export function filesOf(all) {
  const out = { 'core.d.ts': CORE, 'art.d.ts': ART };
  for (const [name, { folder }] of Object.entries(all)) out[`${FOLDERS[folder]}${name}.d.ts`] = typesOf(name, all);
  return Object.assign(out, drawnOf(all));
}
const madeIn = lib => ['', 'instruments/'].flatMap(f => readdirSync(join(lib, f)).filter(n => n.endsWith('.d.ts')).map(n => f + n));

// ---- the code
/** What a script has: its exports, the names that a function takes out of its first value (`taken`: "export function make({ title, text })"), how many values each of them takes (null: another file has the function, as in `export const open = openList`), and the names in each detail that it sends. */
export function codeOf(source) {
  const tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module' }), exported = {}, sent = new Set(), objects = new Map(), local = new Map(), told = [];
  const arity = fn => ({ most: fn.params.some(p => p.type === 'RestElement') ? Infinity : fn.params.length });
  const taken = {}, wordsIn = fn => { const first = fn?.params?.[0], p = first?.type === 'AssignmentPattern' ? first.left : first; return p?.type === 'ObjectPattern' && !p.properties.some(q => q.type === 'RestElement') ? p.properties.filter(q => q.type === 'Property' && !q.computed).map(q => q.key.name ?? String(q.key.value)) : null; };
  const isFn = n => n && /Function/.test(n.type);
  const walk = (n, visit) => { if (!n || typeof n.type !== 'string') return; visit(n); for (const v of Object.values(n)) for (const one of Array.isArray(v) ? v : [v]) if (one && typeof one === 'object') walk(one, visit); };
  for (const n of tree.body) {
    const d = n.type === 'ExportNamedDeclaration' ? n.declaration : n;
    if (d?.type === 'FunctionDeclaration') { local.set(d.id.name, arity(d)); const got = wordsIn(d); if (got && n.type === 'ExportNamedDeclaration') taken[d.id.name] = got; }
    if (d?.type === 'VariableDeclaration') for (const v of d.declarations) if (v.id.type === 'Identifier') { local.set(v.id.name, isFn(v.init) ? arity(v.init) : null); const got = isFn(v.init) && wordsIn(v.init); if (got && n.type === 'ExportNamedDeclaration') taken[v.id.name] = got; }
    if (n.type !== 'ExportNamedDeclaration') continue;
    for (const s of n.specifiers) exported[s.exported.name] = local.get(s.local.name) ?? null;
    if (d) for (const name of d.type === 'VariableDeclaration' ? d.declarations.map(v => v.id.name) : [d.id.name]) exported[name] = local.get(name) ?? null;
  }
  walk(tree, n => {
    if (n.type === 'VariableDeclarator' && n.init?.type === 'ObjectExpression' && n.id.type === 'Identifier') objects.set(n.id.name, [...objects.get(n.id.name) ?? [], n.init]);
    if (n.type === 'CallExpression' && (n.callee.name === 'send' || n.callee.property?.name === 'may')) told.push(n.arguments[1]);
    if (n.type === 'NewExpression' && n.callee.name === 'CustomEvent' && n.arguments[0]?.value === 'partchange') told.push(n.arguments[1]?.properties?.find(p => p.key?.name === 'detail')?.value);
  });
  const names = o => {
    if (o?.type === 'ObjectExpression') for (const p of o.properties) { if (p.type === 'SpreadElement') names(p.argument); else if (!p.computed) sent.add(p.key.name ?? String(p.key.value)); }
    if (o?.type === 'ConditionalExpression') { names(o.consequent); names(o.alternate); }
    if (o?.type === 'LogicalExpression') names(o.right);
  };
  for (const o of told) if (o?.type === 'Identifier') objects.get(o.name)?.forEach(names); else names(o);
  return { exported, sent, taken };
}
/** How many values a type takes: "(el: Element, on?: boolean) => void" takes two. null: it is no function. */
export function arityOf(type) {
  if (!/^[(<]/.test(type)) return null;
  const from = type.indexOf('('), args = [''];
  let deep = 0;
  for (const m of type.slice(from).matchAll(/=>|[^]/g)) {
    const c = m[0];
    if (deep === 1 && c === ',') { args.push(''); continue; }
    if ('({[<'.includes(c)) { if (deep++) args[args.length - 1] += c; continue; }
    if (')}]>'.includes(c)) { if (!--deep) break; }
    args[args.length - 1] += c;
  }
  return { most: args.filter(a => a.trim()).length };
}

/** A line for each fault. */
export function check(lib = LIB) {
  const all = contractsOf(lib), out = [], code = {};
  for (const [name, { folder, contract }] of Object.entries(all)) {
    const { types } = contract, say = why => out.push(`${folder}/${name}.json: ${why}`), file = join(lib, FOLDERS[folder], `${name}.js`);
    code[name] = existsSync(file) ? codeOf(read(file)) : { exported: {}, sent: new Set(), taken: {} };
    const told = Object.entries(contract.events ?? {}).filter(([e]) => e === 'partchange').map(([, t]) => t).join(' ');
    if (!types) {
      if (told) say('it sends partchange and has no `types`: write the shapes of detail there');
      if (Object.keys(saysOf(contract)).some(isOwn)) say('it has functions for a page and no `types`: write them under types.calls');
      continue;
    }
    for (const key of Object.keys(types)) if (!KEYS.includes(key)) say(`types.${key} is no key of types. There: ${KEYS.join(', ')}`);
    for (const one of list(types.of)) if (!all[one]) say(`types.of names ${one}, and there is no such part`);
    // the words and the shapes
    const own = list(types.partchange), shapes = new Set([...shapesOf(name, all), ...listenersOf(name, all)].flatMap(keysOf)), said = words(told);
    if (told && !shapes.size) say('it sends partchange, and `types` has no shape for it');
    if (own.length && !told) say('types.partchange has a shape, and events has no partchange');
    // the words that a function takes, by the name of their shape: "(words: DialogWords) => ..."
    const given = Object.fromEntries(Object.entries(types.calls ?? {}).flatMap(([n, type]) => { const shape = /^\(\w+\??: (\w+)\)/.exec(type)?.[1]; return code[name].taken[n] && types.names?.[shape] ? [[n, shape]] : []; }));
    const parts = new Set(Object.entries(types.names ?? {}).flatMap(([n, t]) => Object.values(given).includes(n) ? [] : keysOf(t))); // what is said of a thing in detail: "An item is {file, row, why}"; and what a function gives back
    for (const key of namedIn(told)) if (!shapes.has(key) && !parts.has(key)) say(`events.partchange says ${key}, and no shape in types has it`);
    for (const key of new Set([...own, ...list(types.listener)].flatMap(keysOf))) if (!said.has(key)) say(`types.partchange has ${key}, and the words of events.partchange do not name it`);
    // the functions
    const says = saysOf(contract), { exported, taken } = code[name];
    if ('make' in exported && !given.make) say(`${name}.js has make(), and its words cannot be compared: write make({ title, text }) there, with no "...", and their shape in types.names`);
    for (const [n, got] of Object.entries(taken)) {
      if (!given[n]) continue;
      const has = keysOf(types.names[given[n]]);
      for (const key of got) if (!has.includes(key)) say(`${n}() in ${name}.js takes ${key}, and types.names.${given[n]} does not have it`);
      for (const key of has) if (!got.includes(key)) say(`types.names.${given[n]} has ${key}, and ${n}() in ${name}.js does not take it`);
      for (const key of has) if (!words(says[n] ?? '').has(key)) say(`types.names.${given[n]} has ${key}, and the words of ${n}() do not name it`);
    }
    for (const n of Object.keys(says).filter(isOwn)) if (!(n in (types.calls ?? {})) && !parts.has(n)) say(`calls says ${n}(), and types.calls does not have it`);
    for (const [n, type] of Object.entries(types.calls ?? {})) {
      if (!(n in exported)) { say(`types.calls has ${n}, and ${name}.js does not export it`); continue; }
      const is = exported[n], want = arityOf(type);
      if (is && !want) say(`types.calls.${n} is no function, and ${name}.js has one`);
      if (is && want && want.most > is.most) say(`types.calls.${n} takes ${want.most} values, and the function in ${name}.js ${is.most}`);
    }
  }
  // pick() and turn() of core.js send for the parts that take them
  const core = parse(read(join(lib, 'core.js')), { ecmaVersion: 'latest', sourceType: 'module' }).body, sends = {};
  for (const { declaration: d } of core) if (d?.type === 'FunctionDeclaration') sends[d.id.name] = codeOf(read(join(lib, 'core.js')).slice(d.start, d.end)).sent;
  for (const [name, { folder }] of Object.entries(all)) {
    const file = join(lib, FOLDERS[folder], `${name}.js`), taken = existsSync(file) ? /^import \{([^}]*)\} from '\.{1,2}\/core\.js'/m.exec(read(file))?.[1] ?? '' : '';
    for (const one of words(taken)) for (const key of sends[one] ?? []) code[name].sent.add(key);
  }
  // the code: each name that it sends is in a shape of the part, or of one that has it in it
  for (const [name, { sent }] of Object.entries(code)) {
    const holds = [name, ...Object.keys(all).filter(n => list(all[n].contract.types?.of).includes(name))], known = new Set(holds.flatMap(n => [...shapesOf(n, all), ...listenersOf(n, all)]).flatMap(keysOf));
    for (const key of sent) if (!known.has(key)) out.push(`${name}.js sends ${key} in detail, and no shape in types of its contract has it`);
  }
  const files = filesOf(all);
  for (const [file, text] of Object.entries(files)) if (!existsSync(join(lib, file)) || read(join(lib, file)) !== text) out.push(`lib/${file} is not what its contract says: node ui/types.mjs`);
  for (const file of madeIn(lib)) if (!files[file]) out.push(`lib/${file} has no contract: node ui/types.mjs`);
  return out;
}

export function write(lib = LIB) {
  const files = filesOf(contractsOf(lib));
  for (const file of madeIn(lib)) if (!files[file]) rmSync(join(lib, file));
  for (const [file, text] of Object.entries(files)) writeFileSync(join(lib, file), text);
  return Object.keys(files).length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--check') {
    const found = check();
    console.log(found.join('\n') || `ui types: ok (${madeIn(LIB).length} files)`);
    process.exitCode = found.length ? 1 : 0;
  } else console.log(`ui types: ${write()} files`);
}
