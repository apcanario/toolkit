// What a pull request must look at in ui/: the components that it changes, and those that take something from them. Who asks: playwright.config.ts, the tests that stand one time for each component, and front-check.mjs.
//   TOUCHED_BASE=<commit> node ui/touched.mjs      says what a pull request with the changes of this folder since that commit would leave out, and why
// The answer is "all" unless it is certain. All: a push to main, the night, a person at a machine, no base, a file that is new, gone or renamed, and each file that stands in no line of CONCERNS.
// So a file that nobody thought of costs time and hides no fault. main always looks at all.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), KEEP = 'TOUCHED_ANSWER';
const read = path => { try { return readFileSync(path, 'utf8'); } catch { return ''; } }, list = path => { try { return readdirSync(path, { withFileTypes: true }); } catch { return []; } };

/** The components: each has a contract in ui/lib/parts or ui/lib/instruments. */
export const components = (root = ROOT) => ['parts', 'instruments'].flatMap(f => list(join(root, 'ui/lib', f)).map(e => e.name).filter(n => /^[\w-]+\.json$/.test(n)).map(n => n.slice(0, -5))).sort();

/** What a changed file concerns. A pattern with a name in brackets: that component. WORDS: nobody but tests that run each time reads it. SITE: the pages of the documentation, so each page is tested.
    PLAN: a page or a script beside a plan. Tests read some of them, so it is asked if one names it. ALWAYS: a file of tests that no choice leaves out. What is in no line here concerns all.
    Not here, on purpose: ui/lib/draw, the tokens and the CSS of a look, the files of ui/lib that are no component (core.js, hang.js ...), the check, the helpers of the tests, the board, the packages. */
const WORDS = 'words', SITE = 'site', PLAN = 'plan', ALWAYS = 'always';
const CONCERNS = [
  [/^ui\/lib\/README\.md$/, WORDS], [/^ui\/(?:README|guide|front-check)\.md$/, WORDS],
  [/^ui\/lib\/(?:parts\/|instruments\/)?([\w-]+)(?:\.[\w-]+)*\.(?:js|css|html|json)$/],
  [/^ui\/(?:fronts|concepts)\/[\w-]+\/(?:markup|instruments)\/([\w-]+)\.(?:html|css|js)$/],
  [/^ui\/tests\/lib-([\w-]+)\.spec\.ts$/], [/^ui\/tests\/(?:kit|lib|swap|board)[\w-]*\.spec\.ts$/, ALWAYS],
  [/^ui\/(?:docs|product)\//, SITE], [/^ui\/test_\w+\.py$/, WORDS],
  [/^(?:CHANGELOG|AGENTS|README)\.md$/, WORDS], [/^docs\/NEXT\.md$/, WORDS], [/^portfolio\//, WORDS], [/^design\/md\//, WORDS],
  [/^docs\/plans\/.*\.(?:md|jpg|png)$/, WORDS], [/^docs\/plans\//, PLAN],
  // the copies of the library that a new product gets: units (template) holds them against ui/lib, and nothing in ui/ reads them
  [/^template\/files\//, WORDS],
];

/** The words of a file that can be the name of a component. */
const words = text => new Set(text.match(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? []);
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
  for (const [, , body] of tables) for (const [, key, value] of body.matchAll(/'?([\w-]+)'?: (\[[^\]]*\]|'[^']*')/g)) for (const [, n] of value.matchAll(/'([\w-]+)(?:\.css)?'/g)) (names.get(key) ?? names.set(key, new Set()).get(key)).add(n);
  const known = new Set([...all, ...names.keys()]), back = new Map([...known].map(n => [n, new Set()]));
  for (const [who, of] of names) for (const n of of) back.get(n)?.add(who);
  return from => { const out = new Set(from), wait = [...from]; for (let n = wait.pop(); n; n = wait.pop()) for (const u of back.get(n) ?? []) if (!out.has(u)) { out.add(u); wait.push(u); } return out; };
}

/** All that is code in ui/ and could read a page of a plan: the tests and their helpers, the check, the site, the board. */
function usersOfPlans(root) {
  const ui = join(root, 'ui'), out = [];
  for (const folder of ['.', 'tests', 'tests/front-check', 'docs', 'gallery', 'make', 'product']) for (const e of list(join(ui, folder))) if (e.isFile() && /\.(?:ts|mjs|js|py|json)$/.test(e.name) && !/^touched\./.test(e.name)) out.push(read(join(ui, folder, e.name)));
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

/** changes: [status, path] of each file, as `git diff --name-status` says it. */
export function choose(changes, root = ROOT) {
  const all = components(root), touched = new Map(), specs = [], quiet = [], everything = why => ({ all: true, why }), used = () => used.text ??= usersOfPlans(root);
  let site = false;
  if (!changes.length) return everything('the diff is empty');
  for (const [status, path] of changes) {
    const line = CONCERNS.find(([pattern]) => pattern.test(path)), name = line?.[0].exec(path)[1];
    // new or gone is no matter here: no test that can be left out reads it
    if (line?.[1] === PLAN && used().includes(basename(path))) return everything(`${path} is named by a file in ui/`);
    if ([WORDS, SITE, PLAN].includes(line?.[1])) { quiet.push(path); site ||= line[1] === SITE; continue; }
    if (!line) return everything(`${path} concerns more than one component, or nobody knows whom`);
    if (status !== 'M') return everything(`${path} is new, gone or has another name (${status})`);
    if (line[1] === ALWAYS || path.startsWith('ui/tests/') && !all.includes(name)) { specs.push(basename(path)); continue; }
    if (!all.includes(name)) return everything(`${path} is of no component: it is shared`);
    if (path.startsWith('ui/tests/')) { specs.push(basename(path)); continue; }
    if (/^ui\/lib\/(?:instruments\/)?[\w-]+\.css$/.test(path) && !staysIn(read(join(root, path)), name)) return everything(`${path} has a rule that can reach another component`);
    touched.set(name, [...touched.get(name) ?? [], path]);
  }
  const parts = users(root)([...touched.keys()]);
  return { all: false, touched: [...touched.keys()].sort(), parts: [...parts].sort(), specs, site, quiet: quiet.length };
}

const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const changesOf = (...range) => { const all = git('diff', '--name-status', '--no-renames', '-z', ...range).split('\0'), out = []; for (let i = 0; i + 1 < all.length; i += 2) out.push([all[i], all[i + 1]]); return out; };

/** The job has one commit. A fetch that fails is tried again; one that fails to the end is told apart, for another job of the same run can have the base (`apart`). */
function fetch(base) {
  for (let i = 0; ; i++) try { return git('fetch', '-q', '--no-tags', '--depth=1', 'origin', base); } catch (e) { if (i === 3) { e.apart = true; throw e; } Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, +(process.env.TOUCHED_WAIT ?? 2000) * 2 ** i); }
}
/** The changes of a pull request on GitHub: the commit that is tested is main with the pull request in it, so its first parent is the base. */
function onGitHub(env) {
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')), pull = event.pull_request;
  if (pull?.base?.ref !== 'main') throw new Error('it does not go to main');
  const [, base, head, more] = git('cat-file', '-p', 'HEAD').split('\n\n')[0].match(/^parent \w+$/gm)?.reduce((l, p) => [...l, p.slice(7)], ['']) ?? [];
  if (!base || !head || more || head !== pull.head.sha) throw new Error('the commit is not main with this pull request in it');
  try { git('cat-file', '-e', `${base}^{tree}`); } catch { fetch(base); }
  return changesOf(base, 'HEAD');
}

/** One answer for a run and all that it starts: the workers of Playwright must have the same list of tests as the process that made them. */
export function answer(env = process.env) {
  if (env[KEEP]) return JSON.parse(env[KEEP]);
  let out;
  try {
    if (env.GITHUB_EVENT_NAME) out = env.GITHUB_EVENT_NAME === 'pull_request' ? choose(onGitHub(env)) : { all: true, why: `this is no pull request (${env.GITHUB_EVENT_NAME})` };
    else out = env.TOUCHED_BASE ? choose([...changesOf(env.TOUCHED_BASE), ...git('ls-files', '-z', '--others', '--exclude-standard').split('\0').filter(Boolean).map(f => ['A', f])]) : { all: true, why: 'this is no pull request' };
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
export const pageRuns = (name, now = answer()) => now.site || runs(name, now);

/** The files of tests that this run leaves out. Only a file with the name of a component can be one, and only when neither it nor a helper that it imports has the name of a component that is looked at.
    One that takes something from the changed one counts too: the page of a helper loads right-click.js, and that one loads long-press.js. */
export function leftOut(now = answer(), root = ROOT) {
  if (now.all) return [];
  const all = new Set(components(root)), dir = join(root, 'ui/tests');
  const textOf = (file, seen = new Set()) => { if (seen.has(file)) return ''; seen.add(file); const text = read(file); return text + [...text.matchAll(/from '(\.[^']+)'/g)].map(([, to]) => { const at = resolve(dirname(file), to); return textOf(existsSync(`${at}.ts`) ? `${at}.ts` : at, seen); }).join('\n'); };
  return list(dir).map(e => e.name).filter(f => { const name = f.match(/^lib-([\w-]+)\.spec\.ts$/)?.[1]; if (!all.has(name) || now.parts.includes(name) || now.specs.includes(f)) return false; const has = words(textOf(join(dir, f))); return !now.parts.some(p => has.has(p)); }).sort();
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
