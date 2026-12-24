// The rules of engines/README.md, as a check. Exit 1, and a line for each fault.
//     node engines/check.mjs [folder] [--rules]     each folder in it is an engine (none: engines/). --rules: no type check and no interface tests
import { parse } from 'acorn';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), TSC = join(HERE, '../node_modules/typescript/bin/tsc');
const NAMED = new Set(`aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan
  darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue
  dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon
  lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon
  mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange
  orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver
  skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen currentcolor canvastext`.split(/\s+/));
const COLOUR = /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i;
export const SYNTAX = 2020; // the newest syntax and library of an engine: README.md says it, with the Chrome that has it
const FONT = /\bfont(?:-family)?\s*:|\b(?:sans-serif|serif|monospace|system-ui|cursive)\b|\d(?:px|em|rem|pt)\s+["']?[a-z]/i;
const TEXT = /^(?:textContent|innerText|innerHTML|outerHTML|title|placeholder|alt|ariaLabel|ariaDescription|ariaValueText|ariaRoleDescription)$/;
const TEXT_ATTR = /^(?:title|placeholder|alt|aria-(?:label|description|valuetext|roledescription))$/;
const LETTERS = /\p{L}/u, SENTENCE = /\p{L}{2,}[,.!?]?\s+\p{L}{2,}/u;
const KEYED = /^(?:getItem|setItem|removeItem|createObjectStore|deleteDatabase)$/, STORE = /^(?:localStorage|sessionStorage)$/;

const BROWSER = /^(?:navigator|window|document|screen|location|localStorage|sessionStorage|indexedDB|caches|matchMedia|AudioContext|Capacitor)$/;

const isNode = v => v && typeof v.type === 'string';
const kids = n => Object.values(n).flat().filter(isNode);
/** Each node with those round it, the nearest first. */
function* walk(n, up = []) { yield [n, up]; for (const k of kids(n)) yield* walk(k, [n, ...up]); }
const nameOf = n => n?.type === 'Identifier' ? n.name : n?.type === 'MemberExpression' ? (n.computed ? n.property.value : n.property.name) : n?.type === 'ChainExpression' ? nameOf(n.expression) : undefined;
const textOf = n => n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateElement' ? n.value.cooked ?? '' : undefined;
const holds = (n, yes) => { for (const [k] of walk(n)) if (yes(k)) return true; return false; };

/** The faults of one file of an engine. `web`: the one file that a native file may import. */
export function checkCode(code, web) {
  let tree;
  try { tree = parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true }); } catch (e) { return [`does not parse: ${e.message}`]; }
  try { parse(code, { ecmaVersion: SYNTAX, sourceType: 'module' }); } catch (e) { return [`newer than ES${SYNTAX}, so an old WebView does not load it: ${e.message}`]; }
  const bad = [], say = (n, what) => bad.push(`${n.loc.start.line}: ${what}`), nodes = [...walk(tree)];

  // a name that holds text of the engine itself: const KEY = 'x', or a default value
  const own = new Set(), ownText = n => holds(n, k => textOf(k)?.trim() || (k.type === 'Identifier' && own.has(k.name)));
  const gets = nodes.flatMap(([n]) => n.type === 'VariableDeclarator' && n.init ? [[n.id, n.init]] : n.type === 'AssignmentPattern' || n.type === 'AssignmentExpression' ? [[n.left, n.right]] : []);
  for (let size = -1; size !== own.size;) { size = own.size; for (const [to, from] of gets) if (to.type === 'Identifier' && !/Function/.test(from.type) && ownText(from)) own.add(to.name); }
  const key = (n, at) => { if (n && ownText(n)) say(at, 'a storage key that the app did not give: take it as an argument, with no default'); };
  const shown = (n, at) => { if (n && holds(n, k => LETTERS.test(textOf(k) ?? ''))) say(at, 'a word that a person reads: the app gives it'); };

  for (const [n, up] of nodes) {
    const from = /^(?:Import|ExportNamed|ExportAll)Declaration$/.test(n.type) || n.type === 'ImportExpression' ? n.source : n.type === 'CallExpression' && /^(?:require|importScripts)$/.test(nameOf(n.callee)) ? n.arguments[0] : undefined;
    if (from && (!web || from.value !== `./${web}`)) say(n, `imports ${from.value ?? 'a file that is not named'}: an engine needs nothing else${web ? ` but ./${web}` : ''}`);

    const text = textOf(n);
    if (text !== undefined && !n.directive && !up.some(u => u === from) && !/^(?:Import|Export)/.test(up[0]?.type)) {
      const forUs = up.some(u => (u.type === 'NewExpression' || u.type === 'CallExpression') && (/Error$/.test(nameOf(u.callee)) || nameOf(u.callee.object) === 'console'));
      if (!forUs) {
        if (COLOUR.test(text) || NAMED.has(text.trim().toLowerCase())) say(n, `a colour: ${text}`);
        if (FONT.test(text)) say(n, `a font: ${text}`);
        if (SENTENCE.test(text) && !(up[0]?.type === 'ExpressionStatement' && up[0].directive)) say(n, `words for a person: "${text}". The app gives them (the text of an Error is free)`);
      }
    }
    if (n.type === 'AssignmentExpression') {
      const to = nameOf(n.left);
      if (TEXT.test(to)) shown(n.right, n);
      if (/^font(?:Family)?$/.test(to)) say(n, 'sets a font');
      if (to === 'cookie') say(n, 'writes a cookie');
    }
    // Node has a navigator of its own, so a load in Node does not find this one
    const isName = n.type === 'Identifier' && !(up[0]?.type === 'Property' && up[0].key === n && !up[0].computed && !up[0].shorthand);
    const ofPage = up[0]?.type !== 'MemberExpression' || up[0].object === n || up[0].computed || nameOf(up[0].object) === 'globalThis';
    if (isName && ofPage && BROWSER.test(n.name) && !up.some(u => /Function/.test(u.type)) && up[0]?.operator !== 'typeof') say(n, `touches ${n.name} while the file loads: do it in a function`);
    if (n.type === 'Identifier' && n.name === 'FontFace') say(n, 'loads a font');
    if (n.type === 'MemberExpression' && STORE.test(nameOf(n.object))) {
      if (n.computed) key(n.property, n);
      else if (nameOf(n) === 'clear') say(n, 'clears the whole storage, also what is of the app');
      else if (!/^(?:getItem|setItem|removeItem|key|length)$/.test(nameOf(n))) say(n, `a storage key that the app did not give: ${nameOf(n)}`);
    }
    if (n.type === 'CallExpression' || n.type === 'NewExpression') {
      const fn = nameOf(n.callee), [first, second] = n.arguments;
      if (KEYED.test(fn) || (/^(?:open|delete)$/.test(fn) && holds(n.callee, k => k.type === 'Identifier' && /^(?:indexedDB|caches)$/.test(k.name)))) key(first, n);
      if (/^(?:alert|confirm|prompt|Notification|SpeechSynthesisUtterance|createTextNode)$/.test(fn)) shown(first, n);
      if (fn === 'setAttribute' && TEXT_ATTR.test(first?.value)) shown(second, n);
    }
  }
  return [...new Set(bad)];
}

/** The arguments of each exported function: its names, and if one can be left out (a default value, or [ ] or = in the JSDoc). A pattern has no name. */
export function paramsOf(code) {
  const tree = parse(code, { ecmaVersion: 'latest', sourceType: 'module' }), found = {}, fns = new Map();
  for (const top of tree.body) for (const d of [top.declaration ?? top].flatMap(x => x?.type === 'VariableDeclaration' ? x.declarations.map(v => [v.id.name, v.init]) : [[x?.id?.name, x]])) if (/Function/.test(d[1]?.type)) fns.set(d[0], d[1]);
  const out = Object.fromEntries(tree.body.filter(n => n.type === 'ExportNamedDeclaration').flatMap(n => n.declaration ? (n.declaration.declarations ?? [n.declaration]).map(d => [d.id.name, d.id.name]) : n.specifiers.map(s => [s.exported.name, s.local.name])));
  for (const [as, name] of Object.entries(out)) if (fns.has(name)) found[as] = fns.get(name).params.map(p => {
    const rest = p.type === 'RestElement', to = p.type === 'AssignmentPattern' ? p.left : rest ? p.argument : p, id = to.type === 'Identifier' ? to.name : null;
    const said = id && new RegExp(`@param\\s*(?:\\{.*=\\}\\s*${id.replace('$', '\\$')}\\b|\\{.*\\}\\s*\\[\\s*${id.replace('$', '\\$')}\\b)`).test(code);
    return { id, rest, free: p.type === 'AssignmentPattern' || Boolean(said) };
  });
  return found;
}

/** The interface file, and if a loaded module has what it says. */
export function checkFace(face, name) {
  const bad = [], text = v => typeof v === 'string' && v.trim();
  if (face.name !== name) bad.push(`\`name\` is not ${name}`);
  if (!text(face.what)) bad.push('`what` has no sentence');
  if (!Number.isInteger(face.interface) || face.interface < 1) bad.push('`interface` is not a whole number from 1');
  if (Object.keys(face.apps ?? {}).length < 2) bad.push('`apps` names fewer than two apps: what one app needs stays in that app');
  if (!face.never?.length || !face.never.every(text)) bad.push('`never` does not say what the engine must not do');
  if (!Array.isArray(face.phone) || !face.phone.every(text)) bad.push('`phone` is no list (what only a real phone can prove; [] when there is nothing)');
  if (!Object.keys(face.exports ?? {}).length) bad.push('`exports` is empty');
  for (const [fn, says] of Object.entries(face.exports ?? {})) {
    if (!text(says.does)) bad.push(`exports.${fn}: \`does\` has no sentence`);
    if (!text(says.gives) && !(says.gives && typeof says.gives === 'object' && Object.values(says.gives).every(text))) bad.push(`exports.${fn}: \`gives\` is no sentence, and no list of names with a sentence each`);
  }
  for (const [event, does] of Object.entries(face.events ?? {})) if (!text(does)) bad.push(`events.${event}: no sentence`);
  return bad;
}

export function agree(face, module, code = '') {
  const said = Object.keys(face.exports ?? {}), bad = [], read = paramsOf(code);
  for (const fn of Object.keys(module)) if (!said.includes(fn)) bad.push(`exports ${fn}, which the interface file does not name`);
  for (const fn of said) {
    const { params } = face.exports[fn], real = module[fn];
    if (!(fn in module)) { bad.push(`does not export ${fn}, which the interface file names`); continue; }
    if (typeof real !== 'function') { if (params) bad.push(`${fn} is no function, and the interface file gives it \`params\``); continue; }
    if (!Array.isArray(params)) { bad.push(`${fn} is a function: the interface file needs \`params\` ([] for none)`); continue; }
    const must = params.findIndex(p => /\?$|^\.\.\./.test(p)), least = must < 0 ? params.length : must;
    if (real.length < least || real.length > params.length) bad.push(`${fn} takes ${real.length} arguments, the interface file says ${params.join(', ') || 'none'}`);
    else read[fn]?.forEach(({ id, rest, free }, i) => {
      const [, dots, name, q] = params[i]?.match(/^(\.\.\.)?(.*?)(\?)?$/) ?? [];
      if (id && name !== id) bad.push(`${fn}: argument ${i + 1} is ${id}, the interface file says ${params[i]}`);
      if (rest !== Boolean(dots) || (!rest && id && free !== Boolean(q))) bad.push(`${fn}: ${id} ${rest ? 'is a rest (write "...' + id + '")' : free ? 'can be left out (write "' + id + '?")' : 'has no default value and no [ ] in the JSDoc'}, the interface file says ${params[i]}`);
    });
  }
  return bad;
}

/** The faults of one engine, a line for each. */
export async function checkEngine(dir, name) {
  const bad = [], web = `${name}.js`, native = `${name}-native.js`, there = readdirSync(dir), read = f => readFileSync(join(dir, f), 'utf8');
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) || name.endsWith('-native')) bad.push(`${name}: a name has small letters, digits and -, and does not end in -native`);
  const need = [web, `${name}.json`, `${name}.test.mjs`];
  for (const f of need) if (!there.includes(f)) bad.push(`${name}/${f}: missing`);
  for (const f of there) if (![...need, native].includes(f)) bad.push(`${name}/${f}: no file of an engine`);
  let face = null;
  if (there.includes(`${name}.json`)) try { face = JSON.parse(read(`${name}.json`)); bad.push(...checkFace(face, name).map(b => `${name}/${name}.json: ${b}`)); } catch (e) { bad.push(`${name}/${name}.json: ${e.message}`); }
  for (const f of [web, native].filter(f => there.includes(f))) {
    const found = checkCode(read(f), f === native ? web : undefined);
    bad.push(...found.map(b => `${name}/${f}:${b}`));
    if (!face || found.some(b => /imports |does not parse/.test(b))) continue;
    try { bad.push(...agree(face, await import(pathToFileURL(join(dir, f))), read(f)).map(b => `${name}/${f}: ${b}`)); } catch (e) { bad.push(`${name}/${f}: does not load where there is no browser (${e.message}): touch the browser in a function, not while the file loads`); }
  }
  if (there.includes(`${name}.test.mjs`)) {
    const test = read(`${name}.test.mjs`);
    if (!/^each\(import\.meta\.url,/m.test(test)) bad.push(`${name}/${name}.test.mjs: does not call each(import.meta.url, …) of ../each.mjs, so it does not run against each file`);
    if (new RegExp(`['"\`]\\./${name}(?:-native)?\\.js`).test(test)) bad.push(`${name}/${name}.test.mjs: reads a file of the engine itself: load() gives it`);
  }
  return bad;
}

/** Strict: each argument has its JSDoc type, and nothing of the language is newer than SYNTAX. Loose: what a plain app runs (gate/adopt/tsconfig.check.json) finds nothing in its copy. */
export function checkTypes(files) {
  if (!files.length) return [];
  if (!existsSync(TSC)) return ['TypeScript is not installed: run npm ci in the toolkit'];
  return [true, false].flatMap(strict => {
    const got = spawnSync(process.execPath, [TSC, '--ignoreConfig', '--allowJs', '--checkJs', '--noEmit', '--strict', String(strict), '--target', 'es2024', '--module', 'esnext', '--moduleResolution', 'bundler', '--lib', `es${strict ? SYNTAX : 2024},dom,dom.iterable`, '--types', '', '--pretty', 'false', ...files], { encoding: 'utf8' });
    return got.status === 0 ? [] : [`types (${strict ? 'strict' : 'loose'}):\n${(got.stdout + got.stderr + (got.error ?? '')).trim()}`];
  });
}

export function runTests(files) {
  if (!files.length) return [];
  const { NODE_TEST_CONTEXT, ...env } = process.env;       // a test may call this
  const got = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...files], { encoding: 'utf8', env });
  const said = (got.stdout + got.stderr).split('\n').filter(line => !/^\s*✔/.test(line)).join('\n').trim();
  return got.status === 0 ? [] : [`the interface tests failed:\n${said}`];
}

export async function checkAll(folder = HERE, { rules = false } = {}) {
  const names = readdirSync(folder, { withFileTypes: true }).filter(d => d.isDirectory() && d.name !== 'node_modules').map(d => d.name).sort(), bad = [];
  if (!names.length) return [`${folder}: no engine in it`];
  for (const name of names) bad.push(...await checkEngine(join(folder, name), name));
  if (resolve(folder) === resolve(HERE)) { const guide = readFileSync(join(HERE, 'README.md'), 'utf8'); for (const n of names) if (!guide.includes(`\n| \`${n}\` |`)) bad.push(`README.md: no line for ${n} in the table`); }
  if (rules) return bad;
  const files = ends => names.flatMap(n => ends.map(end => join(folder, n, n + end))).filter(f => existsSync(f));
  return [...bad, ...checkTypes(files(['.js', '-native.js'])), ...runTests(files(['.test.mjs']))];
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), folder = resolve(args.find(a => !a.startsWith('--')) ?? HERE), bad = await checkAll(folder, { rules: args.includes('--rules') });
  console.log(bad.length ? bad.join('\n') : `engines ok: ${readdirSync(folder, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).join(', ')}`);
  process.exitCode = bad.length ? 1 : 0;
}
