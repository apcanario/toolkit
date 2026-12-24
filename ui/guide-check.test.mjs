// The guides are clean, and one planted fault for each rule (and each half of a rule) is found, with the file, the key and the repair in the message.
// Rule 5 in a browser: tests/lib-guides.spec.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, guides, KNOWN, LIB, line, needed } from './guide-check.mjs';

const known = () => JSON.parse(readFileSync(KNOWN, 'utf8'));
// the parts that had no guide on the day of the check. A new part is not among them: it brings its guide
const FIRST = ['button', 'card', 'choice', 'dial', 'disclosure', 'field', 'meter', 'pager', 'queued-switch', 'row', 'sheet', 'slider', 'step-grid', 'switch', 'toast', 'touch-pad'];

test('the guides are clean', () => assert.deepEqual(check().faults.map(line), []));
test('the list of known gaps only gets shorter', () => assert.deepEqual(known().gaps.filter(p => !FIRST.includes(p)), [], 'write its guide: ui/guide.md'));

const TABS = 'parts/tabs.guide.json', PAN = 'instruments/handpan.guide.json';
/** The faults of a copy of the library in which `plant` changed something. */
function faults(plant) {
  const repo = mkdtempSync(join(tmpdir(), 'guide-')), lib = join(repo, 'ui/lib'), list = known();
  try {
    cpSync(LIB, lib, { recursive: true });
    // a line of `seen` can name a plan: the copy has their text, and not their pictures and pages
    cpSync(join(LIB, '../../docs/plans'), join(repo, 'docs/plans'), { recursive: true, filter: f => statSync(f).isDirectory() || f.endsWith('.md') });
    plant({
      list,
      edit: (file, change) => { const at = join(lib, file), value = JSON.parse(readFileSync(at, 'utf8')); writeFileSync(at, JSON.stringify(change(value) ?? value)); },
      write: (file, text) => writeFileSync(join(lib, file), text),
      drop: file => rmSync(join(lib, file)),
    });
    return check({ lib, known: list, repo }).faults;
  } finally { rmSync(repo, { recursive: true, force: true }); }
}
const planted = (name, plant, want) => test(`found: ${name}`, () => {
  const found = faults(plant).map(line);
  assert.equal(found.length, 1, found.join('\n') || 'nothing was found');
  for (const part of want) assert.ok(found[0].includes(part), `"${part}" is not in: ${found[0]}`);
  assert.match(found[0], /\. Repair: \S/);
});
const tabs = change => ({ edit }) => edit(TABS, change);

test('the copy itself has no fault', () => assert.deepEqual(faults(() => {}), []));

planted('1, a contract with no guide', ({ drop }) => drop(TABS), ['ui/lib/parts/tabs.guide.json', 'the file', 'rule 1', 'write the guide of tabs']);
planted('1, a known gap that has a guide', ({ list }) => list.gaps.push('tabs'), ['ui/guide-known.json', 'gaps: "tabs"', 'rule 1', 'take its name out']);
planted('1, a known gap that is no part', ({ list }) => list.gaps.push('menu'), ['ui/guide-known.json', 'gaps: "menu"', 'rule 1', 'take it out']);
planted('1, a guide with no contract', ({ write }) => write('parts/tab.guide.json', '{}'), ['ui/lib/parts/tab.guide.json', 'rule 1', 'the name of a contract']);
planted('2, instead names nothing', tabs(g => { g.not_when[1].instead = 'choise'; }), ['ui/lib/parts/tabs.guide.json', 'not_when[1].instead', 'rule 2', '"choise" is no part', 'choice']);
planted('2, instead names a form that nobody has written', tabs(g => { g.not_when[1].instead = 'dial:fader'; }), [TABS, 'not_when[1].instead', 'rule 2', 'write "dial"']);
planted('2, instead names a form that is not there', ({ edit }) => { edit(PAN, g => { g.forms = [{ name: 'slide', is: 'Bands to slide over.' }]; }); edit(TABS, g => { g.related.push('handpan:bands'); }); }, [TABS, 'related[3]', 'rule 2', 'handpan:slide']);
planted('2, a native element that does nothing', tabs(g => { g.not_when[0].instead = 'native:div'; }), [TABS, 'not_when[0].instead', 'rule 2', 'select']);
planted('2, related names nothing', tabs(g => { g.related[0] = 'menu'; }), [TABS, 'related[0]', 'rule 2', '"menu" is no part']);
planted('3, a case with no source', tabs(g => { delete g.use_when[0].seen; }), [TABS, 'use_when[0].seen', 'rule 3', 'has no source', 'at <commit>']);
planted('3, a source with no commit', tabs(g => { g.use_when[2].seen = g.use_when[2].seen.replace(/, at \w+$/, ''); }), [TABS, 'use_when[2].seen', 'rule 3', 'names no commit']);
planted('3, a repo that is not in the list', tabs(g => { g.use_when[0].seen = 'elsewhere src/app.ts: tabs, at 1234567'; }), [TABS, 'use_when[0].seen', 'rule 3', '"elsewhere" is not in the list of public repos', 'write the case in a plan']);
planted('3, the contract is no source', tabs(g => { g.use_when[0].seen = 'toolkit ui/lib/parts/tabs.json: states, at 1234567'; }), [TABS, 'use_when[0].seen', 'rule 3', 'is the contract of the part']);
planted('3, a plan that is not there', tabs(g => { g.use_when[0].seen = 'docs/plans/2020-01-01-no.md, part 3: four apps'; }), [TABS, 'use_when[0].seen', 'rule 3', 'is not there']);
planted('3, a pattern that is not there', tabs(g => { g.use_when[0].seen = 'WAI-ARIA pattern tab-bar'; }), [TABS, 'use_when[0].seen', 'rule 3', 'no pattern']);
planted('4, a key that the contract owns', tabs(g => { g.keys = { Tab: 'one stop' }; }), [TABS, 'keys', 'rule 4', 'belongs to the contract', 'take it out']);
planted('4, a key of the keyboard in the text', tabs(g => { g.access[0] = 'Enter opens a view'; }), [TABS, 'access[0]', 'rule 4', '"Enter"', 'the contract says']);
planted('5, a file that is not there', ({ drop }) => drop('parts/tabs.bad-menu.html'), [TABS, 'examples[1].markup', 'rule 5', 'write ui/lib/parts/tabs.bad-menu.html']);
planted('6, a sentence that is too long', tabs(g => { g.is = `${'Views '.repeat(24)}.`; }), [TABS, 'is', 'rule 6', '145 letters', '140']);
planted('6, the first example is a bad one', tabs(g => { g.examples.reverse(); }), [TABS, 'examples[0].good', 'rule 6', 'put a good one first']);
planted('7, a part that nobody finds, when the list of gaps is empty', ({ list, edit, drop, write }) => {
  // a library of three parts that all have a guide, and nothing sends a person to the pager
  for (const part of list.gaps) if (part !== 'pager') drop(`${['dial', 'meter', 'queued-switch', 'step-grid', 'touch-pad'].includes(part) ? 'instruments' : 'parts'}/${part}.json`);
  for (const { part, folder, guide } of guides()) if (guide && !['tabs', 'handpan'].includes(part)) for (const end of ['json', 'guide.json']) drop(`${folder.split('/').at(-1)}/${part}.${end}`);
  list.gaps = [];
  edit(TABS, g => { g.not_when = [{ say: 'a person plays', instead: 'handpan', why: 'it sounds' }]; g.related = []; write('parts/pager.guide.json', JSON.stringify({ ...g, part: 'pager' })); });
  edit(PAN, g => { g.not_when = [{ say: 'a person looks', instead: 'tabs', why: 'it shows' }]; g.related = []; });
}, ['ui/lib/parts/pager.guide.json', 'the file', 'rule 7', 'no other guide names pager', 'related']);

planted('form, a key that is not there', tabs(g => { delete g.limits; }), [TABS, 'limits', 'form', 'the known holes']);
planted('form, a key that no guide has', tabs(g => { g.not_when[0].case = 'x'; }), [TABS, 'not_when[0].case', 'form', 'say, instead, why']);
planted('form, a date that is none', tabs(g => { g.status.reviewed = 'soon'; }), [TABS, 'status.reviewed', 'form', '"soon"']);
planted('form, a file that is no JSON', ({ write }) => write(TABS, '{'), [TABS, 'the file', 'form', 'is no JSON']);

test('what an element of a contract needs: "optional" at the start of its line takes it out, and one line can name two', () => {
  const of = part => needed(guides().find(p => p.part === part).contract);
  assert.deepEqual(of('tabs'), ['tabs', 'tab', 'panel']);
  assert.deepEqual(of('handpan'), ['handpan', 'field', 'note', 'octave']);
});
test('the command: 0 when clean, 1 with a fault, 2 when it cannot run', () => {
  const run = (...args) => spawnSync(process.execPath, [fileURLToPath(new URL('guide-check.mjs', import.meta.url)), ...args], { encoding: 'utf8' });
  const clean = run(), dir = mkdtempSync(join(tmpdir(), 'guide-')), file = join(dir, 'known.json');
  writeFileSync(file, JSON.stringify({ ...known(), gaps: [...known().gaps, 'tabs'] }));
  const bad = run('--known', file), no = run('--known', join(dir, 'none.json'));
  rmSync(dir, { recursive: true, force: true });
  assert.equal(clean.status, 0, clean.stderr);
  assert.equal(bad.status, 1); assert.match(bad.stderr, /gaps: "tabs"/);
  assert.equal(no.status, 2);
});
