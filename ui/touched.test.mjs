// The choice of what a pull request looks at (touched.mjs): a fault that is planted in it lets a fault into main. `node --test ui/touched.test.mjs`
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { choose, components, leftOut, pageRuns, runs, staysIn, users } from './touched.mjs';
import { byFile, tests, weights } from './times.mjs';
import { APART, contract } from './front-check.mjs';

const LIB = fileURLToPath(new URL('lib/', import.meta.url)), M = (...paths) => choose(paths.map(p => ['M', p])), all = components();

test('what is shared, new, gone, renamed or unknown starts all', () => {
  for (const path of [
    'ui/lib/draw/button.css', 'ui/lib/draw/names.css', 'ui/lib/core.js', 'ui/lib/hang.js', 'ui/lib/hang.css', 'ui/lib/lib.css', 'ui/lib/calendar.js', 'ui/lib/groups.json', 'ui/lib/undrawn.json', // shared in the library
    'ui/tokens/standard.tokens.json', 'ui/fronts/esc/design/tokens.json', 'ui/fronts/esc/theme.css', 'ui/fronts/rcl/components.css', 'ui/concepts/tube/front.js', 'ui/fronts/esc/app.toml', 'tokens/build.mjs', // a token, a look
    'ui/front-check.mjs', 'ui/front-check-page.js', 'ui/front-known.json', 'ui/touched.mjs', 'ui/times.mjs', 'ui/playwright.config.ts', 'ui/guide-check.mjs', // the check
    'ui/tests/desk-page.ts', 'ui/tests/drawn.ts', 'ui/tests/front-check/side-by-side.ts', 'ui/tests/front-check/tidy/components.css', 'ui/tests/front-check.spec.ts', 'ui/tests/swap-judge.ts', 'ui/tests/times.json', // the tests
    'ui/gallery/board.js', 'ui/gallery/board.json', 'ui/take.py', 'package.json', 'package-lock.json', '.github/workflows/ci.yml', 'docs/plans/ar-18/faults-42.mjs', 'docs/plans/lib-r/parts.html', 'docs/plans/i7/world.html', 'docs/plans/i9/handbook.html',
    'ui/lib/parts/nobody-knows.html', 'ui/nobody-knows.txt', 'nobody-knows',
  ]) {
    const got = M('ui/lib/stars.js', path);
    assert.equal(got.all, true, path);
    assert.ok(got.why.includes(path), got.why);
  }
  for (const status of ['A', 'D', 'R100', 'T', 'U']) assert.equal(choose([[status, 'ui/lib/parts/stars.html']]).all, true, status);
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
  for (const file of ['ui/lib/parts/stars.json', 'ui/lib/parts/stars.guide.json', 'ui/lib/parts/stars.bread.html', 'ui/lib/stars.css', 'ui/fronts/rcl/markup/stars.html']) assert.deepEqual(M(file).parts, ['stars'], file);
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
  for (const f of left) assert.ok(all.includes(f.slice(4, -8)), `${f} has the name of a component`);
  assert.ok(!leftOut(M('ui/lib/parts/button.html')).some(f => /desk-page/.test(readFileSync(new URL(`tests/${f}`, import.meta.url), 'utf8'))), 'the page of these tests has the button on it');
  assert.ok(!leftOut(M('ui/tests/lib-stars.spec.ts')).includes('lib-stars.spec.ts'), 'a test that changed runs');
  // right-click.js stands on the page of the tests of a desktop app, and it loads long-press.js, which that page does not name
  assert.ok(!leftOut(M('ui/lib/long-press.js')).includes('lib-stars.spec.ts'), 'long-press.js comes onto that page by right-click.js');
  assert.deepEqual(leftOut({ all: true }), []);
});

/** A repository as GitHub makes it for a pull request: main, a branch, and the two together as the commit that is tested, with no history. */
function pull(change, { event = {}, on = 'pull_request', shallow = true, alone = false, lost = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'touched-')), far = join(dir, 'far'), here = join(dir, 'here'), git = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    mkdirSync(join(far, 'ui'), { recursive: true });
    for (const f of ['lib', 'front-check.mjs', 'touched.mjs', 'tests']) cpSync(new URL(f, import.meta.url), join(far, 'ui', f), { recursive: true });
    git(far, 'init', '-q', '-b', 'main'); git(far, 'add', '.'); git(far, 'commit', '-qm', 'one'); git(far, 'checkout', '-qb', 'work');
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

test('a job that cannot fetch the base says that it stands alone, and a part of the board is red then: the other parts could be cut from another list', () => {
  const alone = pull(append('lib/stars.js'), { lost: true });
  assert.deepEqual([alone.all, alone.apart], [true, true]);
  const list = answer => { try { return execFileSync('npx', ['playwright', 'test', 'lib-stars', '--list', '--shard', '1/4'], { cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8', stdio: 'pipe', env: { ...process.env, TOUCHED_ANSWER: JSON.stringify(answer) } }); } catch (e) { return `red: ${e.stdout}${e.stderr}`; } };
  assert.match(list(alone), /^red: [^]*run it again/);
  assert.match(list({ all: true, why: 'a test' }), /Total: \d+ test/);
});

test('the parts of the board are cut by their time, and a file that nobody measured is in one of them', () => {
  assert.deepEqual(weights({ a: [10, 100], b: [100, 100] }, ['b', 'a'], 2), [10, 100]);
  assert.deepEqual(weights({ a: [10, 300], b: [10, 100] }, ['a', 'b', 'c'], 4).map(Math.round), [3, 3, 3, 11]);
  // the first part has 100 s beside these, so it gets fewer of them
  assert.deepEqual(weights({ a: [10, 100], b: [100, 100] }, ['a', 'b'], 2, 100), [5, 105]);
  const log = '2026-12-29T06:32:19.2Z   ✓  808 [chromium] › tests/lib-a.spec.ts:1:3 › words (with these) (1.5s)\n  -  809 [chromium] › tests/lib-a.spec.ts:2:3 › left out\n  ✓   1 tests/b.spec.ts:1:1 › c (500ms)\n';
  assert.deepEqual(byFile(tests(log)), { 'b.spec.ts': [1, .5], 'lib-a.spec.ts': [2, 1.5] });
});

test('each look has its check in the job front or in the jobs board, and a pull request asks for the parts that it reaches', () => {
  const looks = ['fronts', 'concepts'].flatMap(f => readdirSync(new URL(f, import.meta.url)).map(n => fileURLToPath(new URL(`${f}/${n}`, import.meta.url)))), apart = APART.looks();
  assert.ok(apart.length && apart.length < looks.length && apart.every(f => looks.includes(f)));
  // front takes what is not in this list, and the tests are made from the same list
  assert.match(readFileSync(APART.test, 'utf8'), /const LOOKS = APART\.looks\(\)[^]*for \(const \[i, look\] of LOOKS\.entries\(\)\) test\(/);
  assert.match(readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8'), /playwright test swap board lib /, 'the jobs board run the files that begin with lib');
  // each component is a part that the front check knows, or an instrument, whose own tests are in lib-<name>.spec.ts
  const parts = contract().parts;
  assert.deepEqual(all.filter(p => !parts.includes(p) && !readdirSync(join(LIB, 'instruments')).includes(`${p}.json`)), []);
});
