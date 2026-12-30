// The two tables of the documentation: they say only what the data or a test says, and a table that is wrong is found.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tokenizer } from 'acorn';
import { COLUMNS, contracts, faults, HELD, table } from './access.mjs';
import { missing, words } from './browsers.mjs';

const read = name => JSON.parse(readFileSync(new URL(`./data/${name}.json`, import.meta.url), 'utf8'));

test('access: each test that the table names is there, and the file is the one that the build gives', () => {
  assert.deepEqual(faults(), []);
  const done = spawnSync(process.execPath, [fileURLToPath(new URL('./access.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
  assert.equal(done.status, 0, done.stdout + done.stderr);
});
test('access: each cell has a state, and only one with a test says that something is held', () => {
  for (const { part, cells } of read('access').parts) {
    assert.deepEqual(Object.keys(cells), Object.keys(COLUMNS), part);
    for (const [column, cell] of Object.entries(cells)) {
      assert.ok(['held', 'partly', 'none', 'not needed'].includes(cell.state), `${part} ${column}`);
      assert.equal(['held', 'partly'].includes(cell.state), !!cell.by, `${part} ${column}`);
      if (cell.state !== 'held') assert.ok(cell.say, `${part} ${column} says why`);
    }
  }
});
test('access, planted: a test that is gone, a key that the contract lost, a new key, a new part, a date of a person', () => {
  assert.match(faults(contracts(), HELD, () => '').join('\n'), /tabs, keys: ui\/tests\/lib-parts\.spec\.ts has no "tabs: roles/);
  const all = contracts();
  delete all.tabs.contract.keys.Tab;
  assert.match(faults(all).join('\n'), /tabs, keys: the contract has no "Tab" now/);
  all.switch.contract.keys.Home = 'the first';
  all.toast.reviewed = '2027-01-01';
  all.knob = { kind: 'part', contract: { keys: { Tab: 'x' } }, reviewed: null };
  const of = part => table(all).parts.find(p => p.part === part).cells;
  assert.deepEqual([of('switch').keys.state, of('switch').keys.say], ['partly', 'not pressed by a test: Home']);
  assert.deepEqual(of('toast').person, { state: 'held', by: 'a person', say: '2027-01-01' });
  assert.ok(Object.values(of('knob')).every(c => c.state === 'none'), 'a new part has empty cells and is no fault');
});
test('browsers: the source is named, each group has a version for each browser, and what was not tested says so', t => {
  const { source, browsers, groups, tested } = read('browsers');
  assert.match(source.version, /^\d+\.\d+\.\d+$/);
  assert.ok(source.name && source.date && source.licence && source.url);
  assert.deepEqual(groups.map(g => g.name).slice(0, 2), ['standard parts', 'instruments']);
  for (const g of groups) for (const b of Object.keys(browsers)) { assert.match(g.least[b].version, /^\d+(\.\d+)*$/, `${g.name} ${b}`); assert.ok(g.least[b].for.length); }
  assert.equal(tested.firefox.say, 'not tested');
  // a new word in the CSS is a note here and no fault: another branch can add a part while the table is old
  const lost = missing(read('browsers'));
  if (lost.length) t.diagnostic(`the browser table is old, build it again: ${lost.join(', ')}`);
});
test('browsers: the words of the CSS', () => {
  const got = words('/* @gone */ @media (x) { .a:hover::before { width: round(down, 1px, 2px); --own: mod(1); background: url(a:b) } } :host { text-wrap: pretty }');
  for (const w of ['css.at-rules.media', 'css.selectors.hover', 'css.selectors.before', 'css.properties.width', 'css.types.round', 'css.types.mod', 'css.properties.text-wrap.pretty']) assert.ok(got.has(w), w);
  assert.ok(![...got].some(w => /gone|--own|css\.selectors\.b$/.test(w)));
});

// ---- the scripts of the site go out without the comments that have lines of their own
const HERE = fileURLToPath(new URL('.', import.meta.url));
/** What build.py makes of these texts. */
const bare = texts => { const done = spawnSync('python3', ['-c', 'import json, sys\nsys.path.insert(0, sys.argv[1])\nfrom build import bare\njson.dump([bare(t) for t in json.load(sys.stdin)], sys.stdout)', HERE], { input: JSON.stringify(texts), encoding: 'utf8', maxBuffer: 1e8 }); assert.equal(done.status, 0, done.stderr); return JSON.parse(done.stdout); };
/** What a browser reads of a script: no comments. A new line counts between two tokens. */
const tokens = code => [...tokenizer(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true })].map((t, i, all) => [t.type.label, t.value?.pattern ?? t.value, !!i && all[i - 1].loc.end.line < t.loc.start.line].join(' '));
test('the scripts without comments are the same scripts: a parser reads each one before and after', () => {
  const files = ['../lib', '../lib/instruments', '../gallery', '.'].flatMap(folder => readdirSync(new URL(`${folder}/`, import.meta.url)).filter(f => f.endsWith('.js')).map(f => new URL(`${folder}/${f}`, import.meta.url))), texts = files.map(f => readFileSync(f, 'utf8')), less = bare(texts);
  assert.ok(files.length > 60);
  files.forEach((file, i) => assert.deepEqual(tokens(less[i]), tokens(texts[i]), file.pathname));
  assert.ok(less.join('').length < texts.join('').length * 0.95, 'and they are smaller');
  assert.ok(!less.some(text => /^\s*\/\//m.test(text)));
});
test('the scripts without comments, planted: words that only look like a comment are found', () => {
  const [text] = bare(['const a = `\n// not a comment\n`;\n']);
  assert.notDeepEqual(tokens(text), tokens('const a = `\n// not a comment\n`;\n'));
  // what bare() does not know: the parser sees each one, as other tokens or as no script at all
  for (const code of ['const r = /[;] // x/;\n', "s = '\\'; // x';\n", 'const b = `\nfoo, // x\n`;\n', 'const c = `\na\n\nb\n`;\n', 'const f = `\n  a\n`;\n', "const d = '{ /* x */ }';\n", 'const e = a => { return/** @type {any} */ a; };\n']) assert.throws(() => assert.deepEqual(tokens(bare([code])[0]), tokens(code)), code);
  assert.deepEqual(bare(['a(); // goes\n  // goes\n/** goes\n * too */\n/* stays */ b();\n']), ['a();\n/* stays */ b();\n']);
  assert.deepEqual(bare(["a('x; // y');\nb(`; // z\n`);\n"]), ["a('x; // y');\nb(`; // z\n`);\n"], 'in quotes it is no comment');
  assert.deepEqual(bare(['f(/** @param {any} e */ ({ t }) => /** @type {any} */ (t));\ntry { g(); } catch { /* no matter */ }\n']), ['f(({ t }) => (t));\ntry { g(); } catch { }\n'], 'a type, and why a block is empty');
  assert.deepEqual(bare(['/* a */ b();\nc();\nd(); /* e */\nf();\n']), ['/* a */ b();\nc();\nd(); /* e */\nf();\n']);
});
