// The choice of what a pull request looks at (touched.mjs): a fault that is planted in it lets a fault into main. `node --test ui/touched.test.mjs`
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { TOGETHER, choose, components, entries, guideRuns, leftOut, namesIn, pageRuns, runs, staysIn, users } from './touched.mjs';
import { each, takes, undrawn } from './each.mjs';
import { byFile, counted, middle, slices, tests, weights } from './times.mjs';
import { APART, contract } from './front-check.mjs';

const LIB = fileURLToPath(new URL('lib/', import.meta.url)), M = (...paths) => choose(paths.map(p => ['M', p])), all = components();

test('what is shared, new, gone, renamed or unknown starts all', () => {
  for (const path of [
    'ui/lib/draw/button.css', 'ui/lib/draw/names.css', 'ui/lib/core.js', 'ui/lib/hang.js', 'ui/lib/hang.css', 'ui/lib/lib.css', 'ui/lib/calendar.js', 'ui/lib/groups.json', 'ui/lib/undrawn.json', // shared in the library
    'ui/tokens/standard.tokens.json', 'ui/fronts/esc/design/tokens.json', 'ui/fronts/esc/theme.css', 'ui/fronts/rcl/components.css', 'ui/concepts/tube/front.js', 'ui/fronts/esc/app.toml', 'tokens/build.mjs', // a token, a look
    'ui/front-check.mjs', 'ui/front-check-page.js', 'ui/front-known.json', 'ui/touched.mjs', 'ui/times.mjs', 'ui/playwright.config.ts', 'ui/planted.config.ts', 'ui/tests/planted.spec.ts', 'gate/test_looks.py', 'ui/guide-check.mjs', // the check
    'ui/tests/desk-page.ts', 'ui/tests/drawn.ts', 'ui/tests/front-check/side-by-side.ts', 'ui/tests/front-check/tidy/components.css', 'ui/tests/front-check.spec.ts', 'ui/tests/swap-judge.ts', 'ui/tests/times.json', // the tests
    'ui/gallery/board.js', 'ui/gallery/board.json', 'ui/take.py', 'package.json', 'package-lock.json', '.github/workflows/ci.yml', 'docs/plans/ar-18/faults-42.mjs', 'docs/plans/lib-r/parts.html', 'docs/plans/i7/world.html', 'docs/plans/i9/handbook.html',
    'ui/lib/parts/nobody-knows.html', 'ui/nobody-knows.txt', 'nobody-knows',
  ]) {
    const got = M('ui/lib/stars.js', path);
    assert.equal(got.all, true, path);
    assert.ok(got.why.includes(path), got.why);
  }
  for (const status of ['D', 'R100', 'T', 'U']) assert.equal(choose([[status, 'ui/lib/parts/stars.html']]).all, true, status);
  // a new file with no name of a component, or a new list
  for (const path of ['ui/lib/nobody.js', 'ui/lib/nobody.css', 'ui/lib/draw/nobody.css', 'ui/each/nobody.json', 'ui/tests/nobody-page.ts', 'ui/fronts/rcl/nobody.css', 'ui/docs/data/access.json']) assert.equal(choose([['A', path]]).all, true, path);
  assert.equal(choose([]).all, true);
});

test('a component starts itself, those that take something from it, and no other', () => {
  const tag = M('ui/lib/tag-field.js'), stars = M('ui/lib/stars.js', 'CHANGELOG.md', 'docs/NEXT.md');
  assert.deepEqual([stars.all, stars.parts, stars.quiet], [false, ['stars'], 2]);
  assert.ok(runs('stars', stars) && runs('card,stars', stars) && !runs('card', stars) && !runs(['card', 'row'], stars));
  assert.ok(runs('text-field', stars), 'a tile that is no component runs');
  assert.ok(tag.parts.includes('tag-field'));
  for (const [changed, takes] of [['month', 'date'], ['toolbar', 'text-editor'], ['person', 'comments'], ['breadcrumbs', 'page-head'], ['count', 'foot-bar'], ['form', 'form-steps'], ['slider', 'slider-ticks'], ['sphere', 'sphere-swap'], ['table', 'open-rows'], ['waiting', 'huge-table'], ['act-on-many', 'pick-rows']])
    assert.ok(M(`ui/lib/parts/${changed}.html`).parts?.includes(takes) || M(`ui/lib/instruments/${changed}.html`).parts?.includes(takes), `${takes} takes ${changed}`);
  for (const file of ['ui/lib/parts/stars.json', 'ui/lib/parts/stars.bread.html', 'ui/lib/draw/stars.css', 'ui/lib/stars.css', 'ui/fronts/rcl/markup/stars.html']) assert.deepEqual(M(file).parts, ['stars'], file);
});

test('a guide starts the page and the examples of its component, and no test of what it does', () => {
  const guide = M('ui/lib/parts/table.guide.json', 'ui/lib/stars.js');
  assert.deepEqual([guide.all, guide.parts, guide.pages], [false, ['stars'], ['table']]);
  assert.ok(pageRuns('table', guide) && guideRuns('table', guide) && !runs('table', guide) && !pageRuns('card', guide));
  assert.ok(!guideRuns('card', { ...guide, site: true }) && pageRuns('card', { ...guide, site: true }));
});

const ROOT = fileURLToPath(new URL('..', import.meta.url)), OWN = { word: 'Night light', height: 200, states: 'rest hover focus pressed|asleep', takes: { button: ['PRESS'] }, undrawn: ['ram'] };
/** A copy of what the choice reads, with a component that main does not have: as a slice adds one. */
function added(more = () => {}, own = OWN) {
  const root = mkdtempSync(join(tmpdir(), 'added-')), put = (path, text) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); changes.push([existsSync(join(ROOT, path)) ? 'M' : 'A', path]); }, changes = [];
  try {
    for (const f of ['ui/lib', 'ui/each', 'ui/tests', 'ui/gallery/board.json', 'ui/front-check.mjs', 'ui/fronts/rcl/markup']) if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(root, f), { recursive: true });
    put('ui/each/night-light.json', JSON.stringify(own));
    put('ui/lib/night-light.js', "import { part } from './core.js';\n"); put('ui/lib/night-light.css', '[data-part="night-light"] { display: grid; }'); put('ui/lib/draw/night-light.css', '[data-part="night-light"] > button { color: red; }');
    put('ui/lib/parts/night-light.json', '{}'); put('ui/lib/parts/night-light.guide.json', '{}'); put('ui/lib/parts/night-light.html', '<div data-part="night-light"><button data-part="button"></button></div>');
    put('ui/tests/lib-night-light.spec.ts', "import { open } from './desk-page';\nopen('night-light');\n");
    for (const f of ['CHANGELOG.md', 'docs/NEXT.md', 'portfolio/notes.md', 'ui/lib/README.md', 'ui/product/CHANGELOG.md', 'ui/product/VERSION', 'ui/gallery/records.json', 'ui/test_undrawn.py', 'ui/lib/parts/table.guide.json', 'docs/plans/ar-18/faults-99.mjs', 'template/files/x/night-light.js']) changes.push(['M', f]);
    more(put, root);
    const now = choose(changes, root);
    return { now, left: leftOut(now, root) };
  } finally { rmSync(root, { recursive: true, force: true }); }
}
test('a pull request that adds a component starts that component, and no other', () => {
  const { now, left } = added();
  assert.deepEqual([now.all, now.touched, now.parts, now.pages, now.site], [false, ['night-light'], ['night-light'], ['night-light', 'table'], false], now.why);
  assert.ok(!left.includes('lib-night-light.spec.ts'), 'its own tests');
  assert.deepEqual(TOGETHER.filter(n => !left.includes(`lib-${n}.spec.ts`)), [], 'the tests of others together do not have it');
  assert.ok(left.length > 90, `${left.length} files of tests are left out`);
  // it stands in another one: then that one is looked at too
  assert.deepEqual(added(put => put('ui/lib/parts/stars.html', '<div data-part="stars"><i data-part="night-light"></i></div>')).now.parts, ['night-light', 'stars']);
  assert.ok(added(put => put('ui/tests/lib-stars.spec.ts', "test('beside a night-light')")).left.every(f => f !== 'lib-stars.spec.ts'));
});
test('a pull request that adds a component and changes what others read starts all, and says where its lines can stand', () => {
  for (const list of ['ui/front-check.mjs', 'ui/front-check-page.js', 'ui/gallery/board.json', 'ui/gallery/frame.css', 'ui/lib/undrawn.json']) { const { now } = added(put => put(list, readFileSync(join(ROOT, list), 'utf8'))); assert.equal(now.all, true, list); assert.match(now.why, /ui\/each\/<name>\.json/); }
  assert.match(added(put => put('ui/lib/night-light.css', 'button { color: red; }')).now.why, /can reach another component/);
  assert.match(added(put => put('ui/lib/draw/night-light.css', '[data-part="menu"] { color: red; }')).now.why, /can reach another component/);
  // a file of the library beside it: its own as long as nobody else takes it
  const own = "import { sun } from './sun.js';\n";
  assert.deepEqual(added(put => { put('ui/lib/sun.js', 'export const sun = 1;'); put('ui/lib/night-light.js', own); }).now.parts, ['night-light']);
  assert.match(added(put => put('ui/lib/sun.js', 'export const sun = 1;')).now.why, /sun\.js is new and of no component: nobody takes it/);
  assert.match(added((put, root) => { put('ui/lib/sun.js', 'export const sun = 1;'); put('ui/lib/night-light.js', own); writeFileSync(join(root, 'ui/lib/menu.js'), own); }).now.why, /menu takes it too/);
});
test('the file of a component: a key that nobody reads, and one that is not there, are said; the looks that wait for it are in the list', () => {
  const ui = mkdtempSync(join(tmpdir(), 'each-')), put = own => { mkdirSync(join(ui, 'each'), { recursive: true }); mkdirSync(join(ui, 'lib'), { recursive: true }); writeFileSync(join(ui, 'each/night-light.json'), JSON.stringify(own)); writeFileSync(join(ui, 'lib/undrawn.json'), '{ "looks": { "ram": ["menu"] } }'); return ui; };
  try {
    assert.deepEqual(undrawn(put(OWN)), { ram: ['menu', 'night-light'] });
    assert.deepEqual(takes(OWN), { button: ['hover', 'focus', 'pressed'] });
    assert.throws(() => each(put({ ...OWN, hight: 3 })), /nobody reads hight/);
    assert.throws(() => each(put({ ...OWN, is: ['layer', 'lair'] })), /"lair" in "is"/);
    // what is asked on the page of every component can take nothing away from another one
    for (const key of ['unseen', 'away', 'by_script']) {
      for (const bad of ['p', '[data-el="text"]', '[data-part="night-light"] i, h3', '[data-part="night-light"] ~ p', ':not([data-part="night-light"])']) assert.throws(() => each(put({ ...OWN, [key]: key === 'unseen' ? [bad] : bad })), /can match what is not in this component/, `${key} ${bad}`);
      const good = '[data-part="night-light"] > i, [data-part="night-light"][hidden]'; assert.doesNotThrow(() => each(put({ ...OWN, [key]: key === 'unseen' ? [good] : good })));
    }
    assert.throws(() => each(put({ ...OWN, place: 'gap: 0; } p { color: red;' })), /declarations alone/);
    assert.throws(() => each(put({ ...OWN, takes: undefined })), /does not say "takes"/);
    assert.doesNotThrow(() => each(put({ ...OWN, takes: undefined, states: 'rest dense|asleep' })));
    for (const key of ['word', 'height', 'states', 'undrawn']) assert.throws(() => each(put({ ...OWN, [key]: undefined })), new RegExp(`does not say "${key}"`));
  } finally { rmSync(ui, { recursive: true, force: true }); }
});
test('the table that a script writes starts the pages of the components whose entry is another one, or all pages', () => {
  const table = (...parts) => JSON.stringify({ about: 'x', parts: parts.map(([part, cells]) => ({ part, cells })) });
  assert.deepEqual(entries(table(['a', 1], ['b', 1]), table(['a', 1], ['b', 2], ['c', 1])), ['b', 'c']);
  assert.equal(entries(table(['a', 1]), table(['a', 1]).replace('x', 'y')), null);
  assert.equal(entries(null, table(['a', 1])), null);
  const path = 'ui/docs/data/access.json', is = JSON.parse(readFileSync(join(ROOT, path), 'utf8')), now = choose([['M', path]], ROOT, () => JSON.stringify({ ...is, parts: is.parts.slice(1) }));
  assert.deepEqual([now.all, now.site, now.pages], [false, false, [is.parts[0].part]]);
  assert.equal(M(path).site, true, 'with no text of the base: all pages');
});

test('each file that comes onto the page of a component is known as one that it takes', () => {
  // read here in another way than in touched.mjs: the imports, one by one, and each data-part of the markup
  const text = f => { try { return readFileSync(join(LIB, f), 'utf8'); } catch { return ''; } }, from = users();
  const closure = file => { const seen = new Set(), wait = [file]; for (let f = wait.pop(); f; f = wait.pop()) { if (seen.has(f)) continue; seen.add(f); for (const [, to] of text(f).matchAll(/^(?:import|export)\b[^'\n]*'([^']+\.js)'/gm)) wait.push(join(f, '..', to)); } return [...seen]; };
  let pairs = 0;
  for (const part of all) {
    const folder = readdirSync(join(LIB, 'parts')).includes(`${part}.json`) ? 'parts' : 'instruments';
    const markup = readdirSync(join(LIB, folder)).filter(f => f === `${part}.html` || f.startsWith(`${part}.`) && f.endsWith('.html')).map(f => text(join(folder, f)).replace(/<!--[\s\S]*?-->/g, '')).join('\n');
    const inside = [...markup.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]), scripts = [part, ...inside].flatMap(p => [`${p}.js`, `instruments/${p}.js`]).filter(f => text(f)).flatMap(closure);
    for (const other of new Set([...inside, ...scripts.map(f => f.split('/').at(-1).slice(0, -3))])) if (all.includes(other)) { pairs++; assert.ok(from([other]).has(part), `${part} takes ${other}, and touched.mjs does not know it`); }
  }
  assert.ok(pairs > all.length * 1.5, `${pairs} pairs`);
});

test('the site, the tests that always run and the pages of a plan', () => {
  const site = M('ui/docs/build.py', 'ui/lib/stars.js'), page = choose([['A', 'docs/plans/nobody/reads-this.html'], ['M', 'ui/tests/lib-trail.spec.ts'], ['M', 'ui/tests/swap.spec.ts']]);
  assert.ok(site.site && pageRuns('card', site) && !runs('card', site), 'each page of the site, and no more');
  assert.deepEqual([page.all, page.parts, page.specs], [false, [], ['lib-trail.spec.ts', 'swap.spec.ts']]);
  for (const f of page.specs) assert.ok(!leftOut(page).includes(f), `${f} runs each time`);
  // no file of tests that can be left out reads the site or the words: it would not hear of them
  const dir = new URL('tests/', import.meta.url);
  for (const f of readdirSync(dir).filter(f => all.includes(f.match(/^lib-([\w-]+)\.spec\.ts$/)?.[1]))) assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8').replace(/^\s*\/\/.*$/gm, ''), /(?<!\.\.\/)\.\.\/(?:docs\/(?!plans\/)|product\/)|README\.md|CHANGELOG|test_\w+\.py/, f);
});

test('a style sheet that can reach another component starts all', () => {
  assert.ok(staysIn('[data-part="a"] { b: c } @media (x) { [data-part="a"] [data-el="b"], :is([data-part="a"] p, [data-part="a"][open]) i { d: e; &:hover { f: g } } } @keyframes a-in { from { x: y } to { x: z } }', 'a'));
  for (const css of ['p { a: b }', '[data-part="a"], button { a: b }', '[data-part="ab"] { a: b }', ':host { a: b }', '@media (x) { [data-el="b"] { c: d } }', '@layer x { [data-part="a"] { b: c } } * { d: e }', '@keyframes a { to { x: y } } p { a: b }',
    ':not([data-part="a"]) > button { c: d }', '[data-part="a"] ~ * { c: d }', '[data-part="a"] + [data-part="b"] { c: d }', 'body:has([data-part="a"]) button { c: d }', '[data-part="a"] { & ~ button { c: d } }', '[data-part="a"] { + b { c: d } }', '[data-part="a"] { p & { c: d } }',
    ':is([data-part="a"], button) { c: d }', '@keyframes spin { to { x: y } }', '@property --gap { syntax: "*" }', '@media (x) { [data-part="a"] { b: c } } p { d: e }',
    ':not(:is([data-part="a"])) > button { c: d }', 'body:has(:where([data-part="a"])) button { c: d }', '[data-part="a"] { &:is(p) ~ q { c: d } }', '[data-part="a"] { &[open] + p { c: d } }',
    '[data-part="a"]::before { content: "/*" } p { c: d } q::before { content: "*/" }', '[data-part="a"] { x: url("a;b{c") } p { c: d }', '[data-part="a"] { x: url(a;b{c) } p { c: d }']) assert.equal(staysIn(css, 'a'), false, css);
  assert.equal(M('ui/lib/drawer.css').all, true); // it has a rule for what stands beside a drawer
});

test('only the tests of a component that nothing reaches are left out', () => {
  const left = leftOut(M('ui/lib/instruments/sphere.js'));
  assert.ok(left.includes('lib-stars.spec.ts') && left.includes('lib-handpan.spec.ts') && !left.includes('lib-sphere.spec.ts') && !left.includes('lib-sphere-swap.spec.ts'));
  for (const f of left) assert.ok(all.includes(f.slice(4, -8)) || TOGETHER.includes(f.slice(4, -8)), `${f} has the name of a component, or is in TOGETHER`);
  // a file in TOGETHER names what it looks at, and goes over no folder and no list of all: such a one would not hear of a new component
  for (const name of TOGETHER) {
    const file = fileURLToPath(new URL(`tests/lib-${name}.spec.ts`, import.meta.url)), text = readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '');
    assert.ok([...namesIn(file)].some(n => all.includes(n)), `${name} names a component`);
    assert.doesNotMatch(text, /readdirSync|\bWHOLE\b|\bDESK\b|switchboard\.html|take\.py|\.\.\/docs\/(?!plans)/, name);
  }
  assert.ok(!leftOut(M('ui/lib/instruments/step-grid.js')).includes('lib-steps.spec.ts') && !leftOut(M('ui/lib/parts/card.html')).includes('lib-front-seeds.spec.ts'), 'by its name, and by the board that it opens');
  assert.ok(leftOut(M('ui/lib/stars.js')).includes('lib-front-seeds.spec.ts') && !leftOut(M('ui/lib/menu.js')).includes('lib-front-seeds.spec.ts'), 'the menu is one of the few tiles');
  assert.ok(!leftOut(M('ui/lib/parts/button.html')).some(f => /desk-page/.test(readFileSync(new URL(`tests/${f}`, import.meta.url), 'utf8'))), 'the page of these tests has the button on it');
  assert.ok(!leftOut(M('ui/tests/lib-stars.spec.ts')).includes('lib-stars.spec.ts'), 'a test that changed runs');
  // right-click.js stands on the page of the tests of a desktop app, and it loads long-press.js, which that page does not name
  assert.ok(!leftOut(M('ui/lib/long-press.js')).includes('lib-stars.spec.ts'), 'long-press.js comes onto that page by right-click.js');
  assert.deepEqual(leftOut({ all: true }), []);
});

let first;
/** A repository as GitHub makes it for a pull request: main, a branch, and the two together as the commit that is tested, with no history. */
function pull(change, { event = {}, on = 'pull_request', shallow = true, alone = false, lost = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'touched-')), far = join(dir, 'far'), here = join(dir, 'here'), git = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    // the first commit is the same for all of them, so it is made one time and each has a copy of it
    if (!first) {
      first = mkdtempSync(join(tmpdir(), 'touched-first-')); process.on('exit', () => rmSync(first, { recursive: true, force: true }));
      mkdirSync(join(first, 'ui'));
      for (const f of ['lib', 'each', 'front-check.mjs', 'touched.mjs', 'each.mjs', 'tests'].filter(f => existsSync(new URL(f, import.meta.url)))) cpSync(new URL(f, import.meta.url), join(first, 'ui', f), { recursive: true });
      git(first, 'init', '-q', '-b', 'main'); git(first, 'add', '.'); git(first, 'commit', '-qm', 'one'); git(first, 'gc', '-q');
    }
    cpSync(first, far, { recursive: true, preserveTimestamps: true });
    git(far, 'checkout', '-qb', 'work');
    change(join(far, 'ui')); git(far, 'add', '.'); git(far, 'commit', '-qm', 'two');
    const head = git(far, 'rev-parse', 'HEAD'); git(far, 'checkout', '-q', 'main');
    // main goes on, in a file that would start all: it is not of the pull request
    writeFileSync(join(far, 'ui/lib/core.js'), `// main\n${readFileSync(join(far, 'ui/lib/core.js'), 'utf8')}`); git(far, 'commit', '-qam', 'three');
    if (!alone) git(far, 'merge', '-q', '--no-ff', '-m', 'both', 'work');
    git(far, 'config', 'uploadpack.allowAnySHA1InWant', 'true');
    execFileSync('git', ['clone', '-q', ...shallow ? ['--depth=1'] : [], `file://${far}`, here], { stdio: 'ignore' });
    if (lost) git(here, 'remote', 'set-url', 'origin', join(dir, 'nowhere'));
    const file = join(dir, 'event.json'); writeFileSync(file, JSON.stringify({ pull_request: { head: { sha: head }, base: { ref: 'main' }, ...event } }));
    const { TOUCHED_ANSWER, TOUCHED_BASE, ...env } = process.env;
    return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `import { answer } from ${JSON.stringify(join(here, 'ui/touched.mjs'))}; console.log(JSON.stringify(answer()))`], { encoding: 'utf8', env: { ...env, TOUCHED_WAIT: '1', GITHUB_EVENT_NAME: on, GITHUB_EVENT_PATH: file } }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const append = (...files) => ui => { for (const f of files) writeFileSync(join(ui, f), `${readFileSync(join(ui, f), 'utf8')}\n/* more */\n`); };
test('on GitHub the changes are those of the pull request alone', () => assert.deepEqual(pull(append('lib/stars.js')).touched, ['stars']));
test('on GitHub a shared file, a new file and a helper of the tests start all', () => {
  assert.match(pull(append('lib/stars.js', 'lib/core.js')).why, /core\.js/);
  assert.match(pull(ui => writeFileSync(join(ui, 'lib/new.js'), '')).why, /new\.js/);
  assert.match(pull(append('tests/desk-page.ts')).why, /desk-page/);
});
test('main, the night, another base and a commit that is no merge start all', () => {
  assert.match(pull(append('lib/stars.js'), { on: 'push' }).why, /no pull request/);
  assert.match(pull(append('lib/stars.js'), { on: 'schedule' }).why, /no pull request/);
  assert.match(pull(append('lib/stars.js'), { event: { base: { ref: 'other' } } }).why, /not go to main/);
  assert.match(pull(append('lib/stars.js'), { alone: true }).why, /base cannot be read/);
  assert.match(pull(append('lib/stars.js'), { event: { head: { sha: 'f'.repeat(40) } } }).why, /base cannot be read/);
});

test('a job that cannot fetch the base says that it stands alone, and a part of the board or of the planted faults is red then: the other parts could be cut from another list', () => {
  const alone = pull(append('lib/stars.js'), { lost: true });
  assert.deepEqual([alone.all, alone.apart], [true, true]);
  const list = (answer, of = ['lib-stars']) => { try { return execFileSync('npx', ['playwright', 'test', ...of, '--list', '--shard', '1/6'], { cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8', stdio: 'pipe', env: { ...process.env, TOUCHED_ANSWER: JSON.stringify(answer) } }); } catch (e) { return `red: ${e.stdout}${e.stderr}`; } };
  assert.match(list(alone), /^red: [^]*run it again/);
  assert.match(list({ all: true, why: 'a test' }), /Total: \d+ test/);
  assert.match(list(alone, ['-c', 'planted.config.ts']), /^red: [^]*run it again/);
  assert.match(list({ all: true, why: 'a test' }, ['-c', 'planted.config.ts']), /Total: \d+ test/);
});

test('the parts of the board are cut by their time, and a file that nobody measured is in one of them', () => {
  assert.deepEqual(weights({ a: [10, 100], b: [100, 100] }, ['b', 'a'], 2), [10, 100]);
  assert.deepEqual(weights({ a: [10, 300], b: [10, 100] }, ['a', 'b', 'c'], 4).map(Math.round), [3, 3, 3, 11]);
  // the first part has 100 s beside these, so it gets fewer of them
  assert.deepEqual(weights({ a: [10, 100], b: [100, 100] }, ['a', 'b'], 2, 100), [5, 105]);
  // a new file with 60 tests before the long ones moves the cut by 60: with no number of now it would fall behind them
  assert.deepEqual(weights({ c: [10, 1000] }, ['b', 'c'], 2, 0, { b: 60, c: 10 }).map(Math.round), [65, 5]);
  // eight tests, the last one long: the cut stands before it, and by the mean of the file it would stand in the middle
  assert.deepEqual(slices([1, 1, 1, 1, 1, 1, 1, 70]), [1, 1, 1, 1, 1, 1, 1, 70]); assert.deepEqual(slices(Array(16).fill(10)), Array(8).fill(20)); assert.equal(slices([70]), null);
  assert.ok(weights({ a: [8, 77, [1, 1, 1, 1, 1, 1, 1, 70]] }, ['a'], 2)[0] > 7);
  assert.deepEqual(counted('Listing tests:\n  [chromium] › lib-a.spec.ts:1:3 › words\n  lib-a.spec.ts:9:1 › more\nTotal: 2 tests in 1 file\n'), { 'lib-a.spec.ts': 2 });
  const log = '2026-12-29T06:32:19.2Z   ✓  808 [chromium] › tests/lib-a.spec.ts:1:3 › words (with these) (1.5s)\n  -  809 [chromium] › tests/lib-a.spec.ts:2:3 › left out\n  ✓   1 tests/b.spec.ts:1:1 › c (500ms)\n';
  // a test of sideBySide() is told at the place where it is made, so the parts could not be cut by its file
  for (const file of readdirSync(new URL('tests', import.meta.url)).filter(f => /^(?:lib|swap|board).*\.spec\.ts$/.test(f))) assert.doesNotMatch(readFileSync(new URL(`tests/${file}`, import.meta.url), 'utf8'), /\bsideBySide\(/, file);
  // of three runs the middle one for each file, so one slow machine moves no cut; a file that the newest run does not have is gone
  assert.deepEqual(middle([{ a: [9, 30], b: [2, 5] }, { a: [8, 90], c: [1, 1] }, { a: [8, 40], b: [2, 7] }]), { a: [8, 40], b: [2, 7] });
  assert.deepEqual(byFile(tests(log)), { 'b.spec.ts': [1, .5], 'lib-a.spec.ts': [2, 1.5] });
});

test('the planted faults stand in four jobs: one half of those of the desktop parts in ui, the other half and all others in six parts in units jobs and in the job design', () => {
  const calls = ['ui/tests', 'verify/tests'].flatMap(dir => readdirSync(new URL(`../${dir}`, import.meta.url)).filter(f => f.endsWith('.spec.ts')).flatMap(f => [...readFileSync(new URL(`../${dir}/${f}`, import.meta.url), 'utf8').matchAll(/^(?:plantDesk\(\d\)|sideBySide\((?:PLANTED, name => `planted: \$\{name\}`, async|Object\.values\(EACH\)))/gm)].map(m => `${dir}/${f} ${m[0].slice(0, 24)}`)));
  assert.deepEqual(calls.sort(), ['ui/tests/front-check.spec.ts plantDesk(0)', 'ui/tests/planted.spec.ts plantDesk(1)', 'ui/tests/planted.spec.ts sideBySide(Object.values', 'ui/tests/planted.spec.ts sideBySide(PLANTED, name']);
  assert.match(readFileSync(new URL('tests/front-check/desk.ts', import.meta.url), 'utf8'), /DESK\.filter\(\(_, i\) => i % 2 === n\)/);
  // the job runs each test_*.py of ui/, that one starts the config, and the config has this file and no other
  const jobs = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(jobs, /folders: \[[^\]]*[,[] ?ui drift release[,\]]/); assert.match(jobs, /[,[] ?template[,\]]/); assert.match(jobs, /cd verify && npx playwright test/); assert.match(jobs, /discover -s "\$dir" -p 'test_\*\.py'/);
  const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
  const taken = ['test_planted.py', '../template/test_planted_template.py'].flatMap(file => { assert.ok(read(file).includes('["npx", "playwright", "test", "-c", "planted.config.ts", f"--shard={part}/6"]'), file); return read(file).match(/for part in \(([\d, ]+)\):/)[1].split(',').filter(Boolean).map(Number); });
  taken.push(...[...read('../verify/tests/looks.spec.ts').matchAll(/\['playwright', 'test', '-c', 'planted\.config\.ts', '--shard=(\d)\/6'\]/g)].map(m => +m[1]));
  assert.deepEqual(taken.sort(), [1, 2, 3, 4, 5, 6], 'each part of the planted faults runs in one job');
  // forced colours stands in no folder that a job runs by itself: this file starts it, or its tests go in silence
  assert.ok(read('../verify/tests/looks.spec.ts').includes("run('node', ['--test', 'verify/forced.test.mjs'], '../..')"));
  assert.ok(readFileSync(new URL('planted.config.ts', import.meta.url), 'utf8').includes('testMatch: /\\/planted\\.spec\\.ts$/'));
});
test('each look has its check in the job front or in one share of --apart, and a pull request asks for the parts that it reaches', () => {
  const looks = ['fronts', 'concepts'].flatMap(f => readdirSync(new URL(f, import.meta.url)).map(n => fileURLToPath(new URL(`${f}/${n}`, import.meta.url)))), apart = APART.looks();
  assert.ok(apart.length && apart.length < looks.length && apart.every(f => looks.includes(f)));
  // front takes what is not in this list, and the shares what is in it: each look in one share, and no share is empty
  const shares = Object.values(APART.shares).map(s => s.has());
  assert.ok(shares.every(s => s.length));
  assert.deepEqual(shares.flat().sort(), [...apart].sort());
  // each two looks of the list are compared in one share at the least: the one of the first of the two
  for (const [i, a] of apart.entries()) for (const b of apart.slice(i + 1)) { const own = shares.find(s => s.includes(a)); assert.ok(own.includes(b) || APART.beside(own).includes(b), `${a} and ${b}`); }
  const tool = readFileSync(new URL('front-check.mjs', import.meta.url), 'utf8'), jobs = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(tool, /mine = share \? APART\.shares\[share\]\.has\(\) : apart && APART\.looks\(\)/);
  assert.match(tool, /folders\.filter\(f => !APART\.looks\(\)\.some\(l => realpathSync\(l\) === realpathSync\(f\)\)\)/);
  // each share has a file that starts it, in a place that a job runs
  assert.deepEqual(Object.fromEntries(Object.entries(APART.shares).map(([name, s]) => [name, s.test])), Object.fromEntries(Object.entries({ gate: 'gate/test_looks.py', design: 'design/test_looks_design.py', verify: 'verify/tests/looks.spec.ts' }).map(([n, f]) => [n, fileURLToPath(new URL(`../${f}`, import.meta.url))])));
  for (const [name, s] of Object.entries(APART.shares)) assert.match(readFileSync(s.test, 'utf8'), name === 'verify' ? /\['ui\/front-check\.mjs', '--apart', '--share', 'verify', '--known', 'ui\/front-known\.json'\]/ : new RegExp(`\\["node", "ui/front-check\\.mjs", "--apart", "--share", "${name}", "--known", "ui/front-known\\.json"\\]`));
  assert.match(jobs, /folders: \[gate /); assert.match(jobs, /[,[] ?design[,\]]/); assert.match(jobs, /cd verify && npx playwright test/); assert.match(jobs, /discover -s "\$dir" -p 'test_\*\.py'/);
  assert.match(jobs, /playwright test swap board lib /, 'the jobs board run the files that begin with lib');
  // each component is a part that the front check knows, or an instrument, whose own tests are in lib-<name>.spec.ts
  const parts = contract().parts;
  assert.deepEqual(all.filter(p => !parts.includes(p) && !readdirSync(join(LIB, 'instruments')).includes(`${p}.json`)), []);
});
