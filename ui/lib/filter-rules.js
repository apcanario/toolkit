// Filter rules: a person says which records they want, one rule in each line. The rules in one group belong together with "and", and the groups stand beside each other with "or"; so there is never a question of which word goes first.
// Above them stands the whole filter as one sentence, made of the words that the app gave to its lists. It is a live region: a screen reader hears it after each change.
// The library makes no field of its own: a new rule is a copy of the template of the app. The rule: parts/filter-rules.json.
import { all, define, idOf, isControlled, isOff, named, partOf, send, set } from './core.js';
import { hideIt } from './said.js';

const PART = 'filter-rules', RULE = '[data-el="rule"]', GROUP = '[data-el="group"]', LATER = 600; // ms: after the last letter that is typed
const groupsOf = el => all(el, GROUP);
const rulesIn = group => all(group, RULE);
const chosenOf = select => select?.selectedOptions[0];
const wordsOf = option => option?.dataset.say ?? option?.textContent.trim() ?? '';
/** Does this test ask for a value? "has no date" does not. */
const asks = rule => !!named(rule, 'value') && !chosenOf(named(rule, 'test'))?.hasAttribute('data-alone');
/** The value in words: that of an option, a day as a person writes it, or what was typed. */
function said(control) {
  if (control.localName === 'select') return control.value === '' ? '' : wordsOf(chosenOf(control));
  if (control.type === 'date' && control.value) return new Date(`${control.value}T00:00Z`).toLocaleDateString(control.closest('[lang]')?.lang || document.documentElement.lang || undefined, { dateStyle: 'long', timeZone: 'UTC' });
  return control.value.trim();
}
const isDone = rule => !!named(rule, 'test') && (!asks(rule) || named(rule, 'value').value.trim() !== '' && named(rule, 'value').validity.valid);
const phrase = rule => [wordsOf(chosenOf(named(rule, 'what'))), wordsOf(chosenOf(named(rule, 'test'))), asks(rule) ? said(named(rule, 'value')) : ''].filter(Boolean).join(' ');
const dataOf = rule => ({ what: named(rule, 'what').value, test: named(rule, 'test').value, ...asks(rule) && { value: named(rule, 'value').value.trim() } });
/** The rules that are ready, in their groups: a rule with no value yet does not count. without: one that goes. */
const ready = (el, without) => groupsOf(el).map(group => rulesIn(group).filter(rule => rule !== without && isDone(rule))).filter(rules => rules.length);
/** "Invoices where the price is more than 100 and the state is open, or the customer is Mill Bakery" */
function sentence(el, groups) {
  const line = named(el, 'sentence'), from = named(el, 'new')?.content, word = name => ((from && named(from, name)) ?? named(el, name))?.textContent.trim() ?? '';
  if (!groups.length) return line?.dataset.none ?? '';
  return (line?.dataset.text ?? '{rules}').replace('{rules}', () => groups.map(rules => rules.map(phrase).join(` ${word('and')} `)).join(`, ${word('or')} `));
}
/** The rules of now as data: [[{ what, test, value }]], a list for each group. */
export const read = el => ready(el).map(rules => rules.map(dataOf));
/** The same rules as one sentence. */
export const say = el => sentence(el, ready(el));

const told = new WeakMap(), timers = new WeakMap(); // part -> the rules that the app has; the time after a letter
/** The words round the rules, and the sentence. */
function draw(el, root) {
  const groups = groupsOf(el), line = named(el, 'sentence'), words = say(el);
  groups.forEach((group, i) => {
    hideIt(named(group, 'or'), i === 0);
    const rules = rulesIn(group);
    rules.forEach((rule, n) => {
      hideIt(named(rule, 'where'), n > 0); hideIt(named(rule, 'and'), n === 0);
      if (!named(rule, 'test')) kindOf(el, rule);
      const value = named(rule, 'value');
      if (value) hideIt(value, !asks(rule));
      set(rule, 'role', 'group'); set(rule, 'aria-label', phrase(rule));
      // a screen reader hears "Take away", and which one
      const remove = named(rule, 'remove');
      if (remove) set(remove, 'aria-describedby', idOf(rule, root));
    });
    const more = named(group, 'more');
    if (more && rules.length) set(more, 'aria-describedby', idOf(rules.at(-1), root));
  });
  hideIt(named(el, 'other'), !groups.length); hideIt(named(el, 'first'), groups.length > 0);
  if (line && line.textContent !== words) line.textContent = words;
}
/** The test and the value that go with what the rule is about, from their template. */
function kindOf(el, rule) {
  const kind = all(el, 'template[data-el="kind"]').find(one => one.dataset.value === named(rule, 'what').value);
  if (kind) named(rule, 'rest').replaceChildren(kind.content.cloneNode(true));
}
const fresh = (el, name) => { const group = named(named(el, 'new').content, 'group'); return (name === 'group' ? group : named(group, 'rule')).cloneNode(true); };

/** Something is another one now: tell the app, when the rules that count are not those that it has. */
function commit(el, root) {
  clearTimeout(timers.get(el));
  if (!el.isConnected) return;
  const rules = read(el), now = JSON.stringify(rules);
  if (now !== told.get(el)) { told.set(el, now); send(el, { does: 'change', rules, sentence: say(el) }); }
  if (!isControlled(el)) draw(el, root);
}
function add(el, group, root) {
  if (!send(el, { does: 'add', group: group ? groupsOf(el).indexOf(group) : groupsOf(el).length })) return;
  let rule;
  if (group) { rule = fresh(el, 'rule'); rulesIn(group).at(-1).after(rule); } else { const next = fresh(el, 'group'); named(el, 'groups').append(next); rule = named(next, 'rule'); }
  kindOf(el, rule);
  draw(el, root);
  named(rule, 'what').focus();
  commit(el, root); // a test that asks for no value counts at once
}
function remove(el, rule, root) {
  const group = rule.closest(GROUP), rules = ready(el, rule).map(one => one.map(dataOf)), every = all(el, RULE), at = every.indexOf(rule), next = every[at + 1] ?? every[at - 1];
  if (!send(el, { does: 'remove', group: groupsOf(el).indexOf(group), rule: rulesIn(group).indexOf(rule), rules, sentence: sentence(el, ready(el, rule)) })) return;
  told.set(el, JSON.stringify(rules));
  // before it goes: what had the focus in it would leave it to nobody
  if (rulesIn(group).length > 1) rule.remove(); else group.remove();
  draw(el, root);
  (next ? named(next, 'remove') : named(el, 'first'))?.focus();
}
/** Put these rules there: the filter of an address, or one that was saved. The app knows them, so no event. */
export function fill(el, rules) {
  const root = el.getRootNode();
  clearTimeout(timers.get(el));
  named(el, 'groups').replaceChildren(...rules.filter(list => list.length).map(list => {
    const group = fresh(el, 'group'), first = named(group, 'rule');
    first.replaceWith(...list.map(data => {
      const rule = fresh(el, 'rule');
      named(rule, 'what').value = data.what; kindOf(el, rule);
      named(rule, 'test').value = data.test;
      if (data.value !== undefined && named(rule, 'value')) named(rule, 'value').value = data.value;
      return rule;
    }));
    return group;
  }));
  told.set(el, JSON.stringify(read(el)));
  draw(el, root);
}

define(PART, {
  sync(el, root) { if (!told.has(el)) told.set(el, JSON.stringify(read(el))); draw(el, root); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      const { el: name } = button.dataset;
      if (name === 'remove') remove(el, button.closest(RULE), root); else if (name === 'more') add(el, button.closest(GROUP), root); else if (name === 'other' || name === 'first') add(el, null, root);
    },
    // a key that is held takes one rule away, and not all of them
    keydown(e) { if (e.repeat && ['Enter', ' '].includes(e.key) && partOf(e, PART) && e.target.closest('button')) e.preventDefault(); },
    input(e, root) {
      const el = partOf(e, PART);
      if (!el || !e.target.matches('[data-el="value"]')) return;
      clearTimeout(timers.get(el));
      timers.set(el, setTimeout(() => commit(el, root), LATER));
    },
    change(e, root) {
      const el = partOf(e, PART), rule = el && e.target.closest(RULE);
      if (!rule) return;
      if (e.target.matches('[data-el="what"]') && !isControlled(el)) kindOf(el, rule);
      commit(el, root);
    },
  },
});
