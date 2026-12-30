// What a pull request must look at in ui/: the components that it changes, and those that take something from them. Who asks: playwright.config.ts, the tests that stand one time for each component, and front-check.mjs.
//   TOUCHED_BASE=<commit> node ui/touched.mjs      says what a pull request with the changes of this folder since that commit would leave out, and why
// The answer is "all" unless it is certain. All: a push to main, the night, a person at a machine, no base, a file that is new, gone or renamed, and each file that stands in no line of CONCERNS.
// So a file that nobody thought of costs time and hides no fault. main always looks at all.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { each } from './each.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), KEEP = 'TOUCHED_ANSWER';
const read = path => { try { return readFileSync(path, 'utf8'); } catch { return ''; } }, list = path => { try { return readdirSync(path, { withFileTypes: true }); } catch { return []; } };

/** The components: each has a contract in ui/lib/parts or ui/lib/instruments. */
export const components = (root = ROOT) => ['parts', 'instruments'].flatMap(f => list(join(root, 'ui/lib', f)).map(e => e.name).filter(n => /^[\w-]+\.json$/.test(n)).map(n => n.slice(0, -5))).sort();

/** What a changed file concerns. A pattern with a name in brackets: that component. WORDS: nobody but tests that run each time reads it. SITE: the pages of the documentation, so each page is tested.
    GUIDE: the guide of a component: its page and its examples read it, and no component does. DRAW: how the base draws a component: its file, when no rule in it can reach another one.
    TABLE: a list that is written by a script, with an entry for each component: those whose entry is another one.
    PLAN: a page or a script beside a plan. Tests read some of them, so it is asked if one names it. ALWAYS: a file of tests that no choice leaves out. What is in no line here concerns all.
    Not here, on purpose: the tokens and the CSS of a look, the files of ui/lib that are no component (core.js, hang.js ...), the lists of all components, the check, the helpers of the tests, the board, the packages. */
const WORDS = 'words', SITE = 'site', PLAN = 'plan', ALWAYS = 'always', GUIDE = 'guide', DRAW = 'draw', TABLE = 'table';
const CONCERNS = [
  [/^ui\/lib\/README\.md$/, WORDS], [/^ui\/(?:README|guide|front-check)\.md$/, WORDS],
  [/^ui\/lib\/(?:parts|instruments)\/([\w-]+)\.guide\.json$/, GUIDE], [/^ui\/lib\/draw\/([\w-]+)\.css$/, DRAW], [/^ui\/docs\/data\/access\.json$/, TABLE],
  [/^ui\/lib\/(?:parts\/|instruments\/)?([\w-]+)(?:\.[\w-]+)*\.(?:js|css|html|json)$/],
  // the types are made from the contracts (ui/types.mjs), and no browser reads them: ui/check.mjs and types-kit.spec.ts look at all of them each time
  [/^ui\/lib\/(?:instruments\/)?[\w-]+(?:\.look)?\.d\.ts$/, WORDS],
  // the components for React and their examples are made from the contracts and the markup (ui/react.mjs): lib-react.spec.ts looks at all of them each time
  [/^ui\/(?:lib\/)?react\/[\w-]+\.(?:js|jsx|d\.ts)$/, WORDS], [/^ui\/tests\/lib-react\.spec\.ts$/, ALWAYS],
  [/^ui\/each\/([\w-]+)\.(?:json|check\.mjs|page\.js)$/],
  [/^ui\/(?:fronts|concepts)\/[\w-]+\/(?:markup|instruments)\/([\w-]+)\.(?:html|css|js)$/],
  [/^ui\/tests\/lib-([\w-]+)\.spec\.ts$/], [/^ui\/tests\/(?:types-kit|kit|lib|swap|board)[\w-]*\.spec\.ts$/, ALWAYS],
  // the numbers that the board writes of itself: the tests of them run each time. The words that go out with the library: no page of a component has them
  [/^ui\/gallery\/records\.json$/, WORDS], [/^ui\/product\/[A-Z]+(?:\.md)?$/, WORDS],
  [/^ui\/(?:docs|product)\//, SITE], [/^ui\/(?:test_\w+\.py|side_by_side\.py|[\w-]+\.test\.mjs)$/, WORDS],
  [/^(?:CHANGELOG|AGENTS|README)\.md$/, WORDS], [/^docs\/NEXT\.md$/, WORDS], [/^portfolio\//, WORDS], [/^design\/md\//, WORDS],
  [/^docs\/plans\/.*\.(?:md|jpg|png)$/, WORDS], [/^docs\/plans\//, PLAN],
  // the copies of the library that a new product gets: units (template) holds them against ui/lib, and nothing in ui/ reads them
  [/^template\/files\//, WORDS],
];

/** The words of a file that can be the name of a component. Each file of tests takes the same helpers, so a text is read one time. The set is for reading alone. */
const readWords = new Map();
const words = text => readWords.get(text) ?? readWords.set(text, new Set(text.match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [])).get(text);
/** How one component comes onto the page of another: by its name in data-part, in markup or in a script, or by one of its files. Comments are not read.
    A style sheet says how a component is drawn where it stands, and brings none: there only its files count. */
const named = (text, sheet = false) => {
  const code = text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, ' '), out = new Set();
  if (!sheet) for (const [, name] of code.matchAll(/(?:data-part|\bpart)[~|^$*]?\\?["'`]?\s*[=,:]\s*\\?["'`]?([a-z][\w-]*)/g)) out.add(name);
  for (const [, name] of code.matchAll(/([a-z][\w-]*)(?:\.[\w-]+)*\.(?:js|css|html)\b/g)) out.add(name);
  return out;
};

/** For each component those whose files name it, and those of these: a menu in a toolbar in a page head. More than need be is no harm. */
export function users(root = ROOT) {
  const all = components(root), lib = join(root, 'ui/lib'), looks = ['fronts', 'concepts'].flatMap(f => list(join(root, 'ui', f)).filter(e => e.isDirectory()).map(e => join(root, 'ui', f, e.name)));
  const folders = [lib, join(lib, 'parts'), join(lib, 'instruments'), ...looks.flatMap(l => [join(l, 'markup'), join(l, 'instruments')])];
  // a file of ui/lib that is no component is a knot on the way: calendar.js stands between month.js and date-range.js
  const names = new Map(), add = (who, text, sheet) => { const to = names.get(who) ?? names.set(who, new Set()).get(who); for (const n of named(text, sheet)) if (n !== who) to.add(n); };
  for (const folder of folders) for (const e of list(folder)) if (e.isFile() && /\.(?:js|css|html)$/.test(e.name)) add(e.name.split('.')[0], read(join(folder, e.name)), e.name.endsWith('.css'));
  // front-check.mjs says which layouts a part is made of, and which part is another one in another form
  const tables = [...read(join(root, 'ui/front-check.mjs')).matchAll(/^const (MADE_OF|FORMS) = \{([^}]*)\}/gm)];
  if (tables.length !== 2) throw new Error('ui/front-check.mjs does not say MADE_OF and FORMS as before');
  // and what the file of a component says of it (ui/each/), with what its own part of the check opens
  for (const [name, own] of Object.entries(each(join(root, 'ui')))) add(name, `${(own.made_of ?? []).join(' ')} ${read(join(root, `ui/each/${name}.page.js`))}`);
  for (const [, , body] of tables) for (const [, key, value] of body.matchAll(/'?([\w-]+)'?: (\[[^\]]*\]|'[^']*')/g)) for (const [, n] of value.matchAll(/'([\w-]+)(?:\.css)?'/g)) (names.get(key) ?? names.set(key, new Set()).get(key)).add(n);
  const known = new Set([...all, ...names.keys()]), back = new Map([...known].map(n => [n, new Set()]));
  for (const [who, of] of names) for (const n of of) back.get(n)?.add(who);
  return Object.assign(from => { const out = new Set(from), wait = [...from]; for (let n = wait.pop(); n; n = wait.pop()) for (const u of back.get(n) ?? []) if (!out.has(u)) { out.add(u); wait.push(u); } return out; }, { direct: name => back.get(name) ?? new Set() });
}

/** All that is code in ui/ and could read a page of a plan: the tests and their helpers, the check, the site, the board. */
function usersOfPlans(root) {
  const ui = join(root, 'ui'), out = [];
  // not the tests of the job `units`: they run each time
  for (const folder of ['.', 'tests', 'tests/front-check', 'each', 'docs', 'gallery', 'make', 'product']) for (const e of list(join(ui, folder))) if (e.isFile() && /\.(?:ts|mjs|js|py|json)$/.test(e.name) && !/^touched\.|^test_\w+\.py$|\.test\.mjs$/.test(e.name)) out.push(read(join(ui, folder, e.name)));
  return out.join('\n');
}

/** Does the layout of a component stay in it? The page of another one can have this sheet on it, so each rule must be for the component or for what stands inside of it. In doubt: no. */
export function staysIn(css, name) {
  // one pass for both: a string can hold the sign of a comment, and a comment a quote. Then no bracket of a text or an address is left; an address with no quotes that holds one is a doubt
  const code = css.replace(/\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'/g, m => m[0] === '/' ? ' ' : /[{};]|\/\*/.test(m) ? '""' : m), own = `[data-part="${name}"]`;
  if (/url\([^)"']*[{};]/.test(code) || /@(?:property|import|layer|font-face|namespace|page|counter-style)\b/.test(code)) return false;
  // a list, a selector or a row of compounds, cut where no bracket is open
  const cut = (text, at) => { const out = ['']; let depth = 0; for (const c of text) { if (c === '(' || c === '[') depth++; if (c === ')' || c === ']') depth--; if (!depth && at.includes(c)) out.push(c, ''); else out[out.length - 1] += c; } return out; };
  const each = list => cut(list, ',').filter((_, i) => !(i % 2)).map(one => one.trim());
  // what stands in :not() and :has(), with all brackets in it, is another element
  const without = text => { let out = '', depth = 0; for (let i = 0; i < text.length; i++) { if (!depth && /^:(?:not|has)\(/.test(text.slice(i))) { depth = 1; i += 4; continue; } if (depth) { if (text[i] === '(') depth++; if (text[i] === ')') depth--; } else out += text[i]; } return out; };
  // is each element that this compound can be the component? :is() and :where() are, when each of their list is
  const is = whole => { const compound = without(whole), groups = [...compound.matchAll(/:(?:is|where)\(((?:[^()]|\([^()]*\))*)\)/g)]; return compound.replace(/:[\w-]+\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, '').includes(own) || groups.some(([, list]) => each(list).every(inside)); };
  const inside = one => {
    const row = cut(one.replace(/\s*([>~+])\s*/g, '$1').trim().replace(/\s+/g, ' '), ' >~+'), at = row.findIndex((c, i) => !(i % 2) && is(c));
    return at >= 0 && !['~', '+'].includes(row[at + 1]);
  };
  const beside = one => { const row = cut(one.replace(/\s*([>~+])\s*/g, '$1').trim().replace(/\s+/g, ' '), ' >~+').filter(Boolean), at = row[0]?.startsWith('&') ? 1 : 0; return ['~', '+'].includes(row[at]) || one.includes('&') && !/^&[^&]*$/.test(one); };
  const stack = [];
  for (const [, head, sign] of code.matchAll(/([^{};]*)([{};])/g)) {
    if (sign === '}') { stack.pop(); continue; }
    if (sign === ';') continue;
    const text = head.trim(), up = stack.at(-1);
    if (up === 'keys') { stack.push('keys'); continue; }
    if (/^@(?:-webkit-)?keyframes\b/.test(text)) { if (!new RegExp(`^@\\S+\\s+${name}(?:-|$)`).test(text)) return false; stack.push('keys'); continue; }
    if (text.startsWith('@')) { if (!/^@(?:media|supports|container|starting-style)\b/.test(text)) return false; stack.push(up); continue; }
    // inside of a rule for the component: what stands in it, and itself, and not what stands beside it
    if (up === 'own' ? each(text).some(beside) : !each(text).every(inside)) return false;
    stack.push('own');
  }
  return true;
}

/** The components whose entry in access.json is not the one that it was, or null when more than that changed. */
export function entries(was, is) {
  try {
    const [a, b] = [was, is].map(t => JSON.parse(t)), of = t => new Map(t.parts.map(p => [p.part, JSON.stringify(p)])), [x, y] = [of(a), of(b)];
    if (JSON.stringify({ ...a, parts: 0 }) !== JSON.stringify({ ...b, parts: 0 })) return null;
    return [...new Set([...x.keys(), ...y.keys()])].filter(n => x.get(n) !== y.get(n));
  } catch { return null; }
}

/** The lists of all components: a slice that adds one need not change them. */
const hint = path => /^ui\/(?:front-check(?:-page)?\.(?:mjs|js)|gallery\/(?:board\.js|board\.json|frame\.css|page\.css|board_places\.css)|lib\/undrawn\.json)$/.test(path) ? '. For a new component: its lines can stand in a file of its own, ui/each/<name>.json (ui/lib/README.md, "A new component")' : '';
/** changes: [status, path] of each file, as `git diff --name-status` says it. was(path): its text in the base, or null.
    A file that is new, with the name of a component, is as one that changed: nobody read it before, and those who read it now are the component and what names it. One that is gone or has another name starts all.
    A new file of ui/lib that is no component (scale.js) goes with those that take it, when each of them is new or changed too: then nobody else hears of it. */
export function choose(changes, root = ROOT, was = () => null) {
  const all = components(root), touched = new Map(), specs = [], quiet = [], pages = new Set(), fresh = [], everything = why => ({ all: true, why }), used = () => used.text ??= usersOfPlans(root);
  let site = false;
  if (!changes.length) return everything('the diff is empty');
  for (const [status, path] of changes) {
    const line = CONCERNS.find(([pattern]) => pattern.test(path)), name = line?.[0].exec(path)[1], kind = line?.[1];
    // new or gone is no matter here: no test that can be left out reads it
    if (kind === PLAN && used().includes(basename(path))) return everything(`${path} is named by a file in ui/`);
    if ([WORDS, SITE, PLAN].includes(kind)) { quiet.push(path); site ||= kind === SITE; continue; }
    if (!line) return everything(`${path} concerns more than one component, or nobody knows whom${hint(path)}`);
    if (status !== 'M' && status !== 'A' || status === 'A' && kind === TABLE) return everything(`${path} is new, gone or has another name (${status})`);
    if (kind === TABLE) { const own = entries(was(path), read(join(root, path))); quiet.push(path); if (own) for (const n of own) pages.add(n); else site = true; continue; }
    if (kind === ALWAYS || path.startsWith('ui/tests/')) { specs.push(basename(path)); continue; }
    if (!all.includes(name)) { if (status === 'A' && /^ui\/lib\/[\w-]+\.js$/.test(path)) { fresh.push([name, path]); continue; } return everything(`${path} is of no component: it is shared${hint(path)}`); }
    if (kind === GUIDE) { pages.add(name); continue; }
    if ((kind === DRAW || /^ui\/lib\/(?:instruments\/)?[\w-]+\.css$/.test(path)) && !staysIn(read(join(root, path)), name)) return everything(`${path} has a rule that can reach another component`);
    touched.set(name, [...touched.get(name) ?? [], path]);
  }
  const reach = users(root), known = new Set([...touched.keys(), ...fresh.map(([n]) => n)]);
  for (const [name, path] of fresh) {
    const takers = [...reach.direct(name)], others = takers.filter(n => !known.has(n));
    if (!takers.length || others.length) return everything(`${path} is new and of no component: ${others.length ? `${others.join(', ')} takes it too, and did not change` : 'nobody takes it'}`);
  }
  const parts = reach([...touched.keys()]);
  return { all: false, touched: [...touched.keys()].sort(), parts: [...parts].sort(), specs, site, ...pages.size && { pages: [...pages].sort() }, quiet: quiet.length };
}

const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const changesOf = (...range) => { const all = git('diff', '--name-status', '--no-renames', '-z', ...range).split('\0'), out = []; for (let i = 0; i + 1 < all.length; i += 2) out.push([all[i], all[i + 1]]); return out; };

/** The job has one commit. A fetch that fails is tried again; one that fails to the end is told apart, for another job of the same run can have the base (`apart`). */
function fetch(base) {
  for (let i = 0; ; i++) try { return git('fetch', '-q', '--no-tags', '--depth=1', 'origin', base); } catch (e) { if (i === 3) { e.apart = true; throw e; } Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, +(process.env.TOUCHED_WAIT ?? 2000) * 2 ** i); }
}
/** The answer for a pull request on GitHub: the commit that is tested is main with the pull request in it, so its first parent is the base. */
function onGitHub(env) {
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')), pull = event.pull_request;
  if (pull?.base?.ref !== 'main') throw new Error('it does not go to main');
  const [, base, head, more] = git('cat-file', '-p', 'HEAD').split('\n\n')[0].match(/^parent \w+$/gm)?.reduce((l, p) => [...l, p.slice(7)], ['']) ?? [];
  if (!base || !head || more || head !== pull.head.sha) throw new Error('the commit is not main with this pull request in it');
  try { git('cat-file', '-e', `${base}^{tree}`); } catch { fetch(base); }
  return choose(changesOf(base, 'HEAD'), ROOT, textIn(base));
}
const textIn = commit => path => { try { return git('show', `${commit}:${path}`); } catch { return null; } };

/** One answer for a run and all that it starts: the workers of Playwright must have the same list of tests as the process that made them. */
export function answer(env = process.env) {
  if (env[KEEP]) return JSON.parse(env[KEEP]);
  let out;
  try {
    if (env.GITHUB_EVENT_NAME) out = env.GITHUB_EVENT_NAME === 'pull_request' ? onGitHub(env) : { all: true, why: `this is no pull request (${env.GITHUB_EVENT_NAME})` };
    else out = env.TOUCHED_BASE ? choose([...changesOf(env.TOUCHED_BASE), ...git('ls-files', '-z', '--others', '--exclude-standard').split('\0').filter(Boolean).map(f => ['A', f])], ROOT, textIn(env.TOUCHED_BASE)) : { all: true, why: 'this is no pull request' };
  } catch (e) { out = { all: true, why: `the base cannot be read: ${String(e.stderr || e.message).trim().split('\n')[0]}`, ...e.apart && { apart: true } }; }
  env[KEEP] = JSON.stringify(out);
  return out;
}
/** Is this component looked at in this run? `names`: one, or some with commas between them; one of them is enough. A name that is no component is a tile or a word, and runs. */
export function runs(names, now = answer()) {
  if (now.all) return true;
  const all = known ??= new Set(components());
  return (typeof names === 'string' ? names.split(',') : [...names]).some(n => !all.has(n) || now.parts.includes(n));
}
let known;

/** Is the page of this component in the documentation tested in this run? */
export const pageRuns = (name, now = answer()) => now.site || guideRuns(name, now);
/** Are the examples of its guide tested? */
export const guideRuns = (name, now = answer()) => !!now.pages?.includes(name) || runs(name, now);

/** Files of tests that look at some components together and have the name of none. The unit test holds that each names what it looks at, and lists no folder. What is in no list here and has not the name of a component runs each time. */
export const TOGETHER = ['beside', 'book', 'book-hard', 'cited', 'find', 'front-seeds', 'handbook', 'learn', 'line', 'pads', 'pictures', 'reading', 'shop', 'sphere-arcs', 'steps', 'tasks', 'trail', 'world2', 'worksteps'];
/** All that a file of tests and its helpers name: the words of their code, the components on the pages of plans that they open, and those of the board with few tiles, when they open that one. */
export function namesIn(file, root = ROOT) {
  const seen = new Set(), wait = [file], out = new Set();
  for (let f = wait.pop(); f; f = wait.pop()) {
    if (seen.has(f)) continue;
    seen.add(f);
    const text = read(f).replace(/^\s*\/\/.*$/gm, '');
    for (const w of words(text)) out.add(w);
    for (const [, to] of text.matchAll(/from '(\.[^']+)'/g)) { const at = resolve(dirname(f), to); wait.push(existsSync(`${at}.ts`) ? `${at}.ts` : at); }
    for (const [, page] of text.matchAll(/(docs\/plans\/[\w./-]+\.html)/g)) for (const [, part] of read(join(root, page)).matchAll(/data-part=\\?["']([\w-]+)/g)) out.add(part);
    if (/^import \{[^}]*\bFEW\b/m.test(text)) for (const part of onFew(root)) out.add(part);
  }
  return out;
}
/** The components on the board with few tiles: all but those of a desktop app, and of these the few. */
function onFew(root) {
  const { desk = {}, few = [] } = JSON.parse(read(join(root, 'ui/gallery/board.json')) || '{}');
  return components(root).filter(n => few.includes(n) || !(n in desk) && !existsSync(join(root, `ui/each/${n}.json`)));
}
/** The files of tests that this run leaves out. Only a file with the name of a component or of TOGETHER can be one, and only when neither it nor a helper that it imports has the name of a component that is looked at.
    One that takes something from the changed one counts too: the page of a helper loads right-click.js, and that one loads long-press.js. */
export function leftOut(now = answer(), root = ROOT) {
  if (now.all) return [];
  const all = new Set(components(root)), dir = join(root, 'ui/tests');
  return list(dir).map(e => e.name).filter(f => { const name = f.match(/^lib-([\w-]+)\.spec\.ts$/)?.[1]; if (!all.has(name) && !TOGETHER.includes(name) || now.parts.includes(name) || now.specs.includes(f)) return false; const has = namesIn(join(dir, f), root); return !now.parts.some(p => has.has(p)); }).sort();
}

/** For the log of the job: what is left out, and why. */
export function told(now = answer(), root = ROOT) {
  if (now.all) return `ui/touched.mjs: all is looked at: ${now.why}`;
  const all = components(root), out = leftOut(now, root), rest = all.filter(p => !now.parts.includes(p));
  return [`ui/touched.mjs: a pull request. It changes ${now.touched.length ? now.touched.join(', ') : 'no component'}${now.specs.length ? `, and the tests ${now.specs.join(', ')}` : ''}; ${now.quiet} other files that no component reads${now.site ? ', some of them of the site, so each of its pages is tested' : ''}.`,
    `  looked at in full: ${now.parts.filter(p => all.includes(p)).join(', ') || 'no component by itself'}, and all that tests the components together`,
    `  left out, for nothing in this pull request reaches them (main looks at them): ${rest.length} of ${all.length} components${rest.length ? `: ${rest.join(', ')}` : ''}`,
    `  files of tests left out: ${out.length}${out.length ? `: ${out.join(', ')}` : ''}`].join('\n');
}
if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) console.log(told());
