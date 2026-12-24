// Each kind of change is named, with what an app must do; what breaks nothing is silent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { changes, contracts } from './breaking.mjs';

const TOOL = fileURLToPath(new URL('./breaking.mjs', import.meta.url));
const base = () => structuredClone({ tabs: { part: 'tabs', elements: { tab: 'a button', note: 'optional: a word' }, states: { rest: '', chosen: 'tab[aria-selected="true"]' }, events: { partchange: '{value}' }, keys: { 'Left, Right': 'the next tab' }, sets: ['role'] }, card: { part: 'card', elements: {} } });
const after = change => { const now = base(); change(now); return changes(base(), now); };

test('the same contracts: nothing', () => assert.deepEqual(changes(base(), base()), []));
for (const [name, change, want] of [
  ['a part that is gone', n => delete n.card, /^card: the part is gone\. Stay at your version/],
  ['an element that is gone', n => delete n.tabs.elements.tab, /^tabs, elements: take data-el="tab" out of your markup/],
  ['a new element that must be there', n => n.tabs.elements.panel = 'any element', /^tabs, elements: write data-el="panel" in your markup: any element/],
  ['an element with other words', n => n.tabs.elements.tab = 'a link', /^tabs, elements: look at your data-el="tab"\. It was: a button\. It is: a link/],
  ['an element that was optional', n => n.tabs.elements.note = 'a word', /^tabs, elements: look at your data-el="note"/],
  ['a state that is gone', n => delete n.tabs.states.chosen, /^tabs, states: take the drawing of "chosen" out of your look/],
  ['a new state', n => n.tabs.states.busy = '[aria-busy]', /^tabs, states: draw the state "busy" in your look: \[aria-busy\]/],
  ['a state with another selector', n => n.tabs.states.chosen = '[data-on]', /^tabs, states: change the selector of "chosen".* It was: tab\[aria-selected="true"\]\. It is: \[data-on\]/],
  ['an event that is gone', n => delete n.tabs.events.partchange, /^tabs, events: take away what listens for partchange/],
  ['an event with another detail', n => n.tabs.events.partchange = '{on}', /^tabs, events: look at what listens for partchange\. It was: \{value\}\. It is: \{on\}/],
  ['a key that is gone', n => delete n.tabs.keys['Left, Right'], /^tabs, keys: tell the people .*Left, Right does nothing now/],
  ['a new key', n => n.tabs.keys.Home = 'the first tab', /^tabs, keys: look if your app has Home for itself\. Now it is: the first tab/],
  ['a key that does another thing', n => n.tabs.keys['Left, Right'] = 'nothing', /^tabs, keys: tell the people .*does another thing/],
]) test(name, () => { const lines = after(change); assert.equal(lines.length, 1, lines.join('\n')); assert.match(lines[0], want); });

test('what breaks nothing is silent: a new part, an optional element, a new event, an element that need not be there now, other keys of the contract', () => {
  assert.deepEqual(after(n => { n.dial = { part: 'dial', elements: { a: 'b' } }; n.tabs.elements.mark = 'optional: a mark'; n.tabs.events.ready = '{}'; n.tabs.elements.tab = 'optional: a button'; n.tabs.sets = []; }), []);
});

test('the command: the contracts of a commit are those of the folder when nothing changed; a commit that is not there gives 2', () => {
  assert.ok(contracts().tabs.elements.tab && contracts('HEAD').tabs.elements.tab);
  assert.equal(contracts()['tabs.guide'], undefined, 'a guide is no contract');
  const done = spawnSync(process.execPath, [TOOL, '--since', 'HEAD', '--github'], { encoding: 'utf8' });
  assert.equal(done.status, 0, done.stderr);
  assert.match(done.stdout, /\d+ since HEAD/);
  const lost = spawnSync(process.execPath, [TOOL, '--since', 'nothere'], { encoding: 'utf8' });
  assert.equal(lost.status, 2);
  assert.match(lost.stderr, /could not look/);
});
