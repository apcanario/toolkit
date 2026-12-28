// Tree: a list with levels. A person opens a branch to see what is in it, and chooses one thing. One stop of the Tab key for all of it, and the arrows go.
// The markup is a list in a list. The line of each thing is the treeitem, and it owns the list that comes after it, as in the navigation tree of the W3C: so the name of a branch is its own line, and not all that is under it. Open or closed is aria-expanded alone (tree.css hides the rest), chosen is aria-selected alone.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/treeview/, read on 2026-12-28. The rule: parts/tree.json.
import { all, chosen, define, give, idOf, isControlled, isOff, named, partOf, pick, redrawn, send, set, sync } from './core.js';

const PART = 'tree', TREE = `[data-part="${PART}"]`, NODE = '[data-el="node"]', LINE = '[data-el="line"]', KIND = { items: LINE, state: 'aria-selected' }, SOON = 700; // ms: letters that come sooner are one word
const child = (el, name) => [...el.children].find(one => one.dataset.el === name);
const nodeOf = line => line.closest(NODE);
const groupOf = line => child(nodeOf(line), 'group');
const wordsOf = line => named(line, 'name')?.textContent ?? '';
const isOpen = line => line.getAttribute('aria-expanded') === 'true';
/** The line of the branch that it is in. */
const above = line => { const node = nodeOf(line).parentElement?.closest(`${NODE}, ${TREE}`)?.closest(NODE); return node ? child(node, 'line') ?? null : null; };
const valueOf = line => line.dataset.value ?? (line.id || wordsOf(line).trim());
/** The lines that one can see, from the top down. */
const inView = list => [...list.children].flatMap(node => { const line = !node.hidden && child(node, 'line'); return line ? [line, ...isOpen(line) && groupOf(line) ? inView(groupOf(line)) : []] : []; });
/** The line itself, or that of the closed branch that hides it. */
const shown = line => { let at = line; for (let up = line; up; up = above(up)) if (nodeOf(up).hidden) at = above(up); else if (up !== line && !isOpen(up)) at = up; return at; };
/** Where the Tab key comes in: at the chosen one, or at the first. */
const door = el => { const on = chosen(all(el, LINE), KIND.state); return on && shown(on); };
const lineAt = (el, root) => { const at = root.activeElement; return at && el.contains(at) ? at.closest(LINE) : null; };
/** One stop of the Tab key. One that is off can be it too: a person goes past it and hears it. */
const stopAt = (el, line, lines = all(el, `${LINE}[tabindex="0"]`)) => { const stop = line ?? inView(el)[0]; for (const one of lines) if (one !== stop) set(one, 'tabindex', -1); if (stop) set(stop, 'tabindex', 0); };

function draw(el, root) {
  const lines = all(el, LINE), on = chosen(lines, KIND.state);
  give(el, 'role', 'tree');
  for (const line of lines) {
    const group = groupOf(line), waits = named(line, 'waits'), busy = line.getAttribute('aria-busy') === 'true';
    give(nodeOf(line), 'role', 'none');
    give(line, 'role', 'treeitem');
    if (group) { give(group, 'role', 'group'); give(line, 'aria-expanded', false); set(line, 'aria-owns', idOf(group, root)); } else { line.removeAttribute('aria-expanded'); line.removeAttribute('aria-owns'); }
    if (waits && waits.hidden === busy) waits.hidden = !busy;
    if (line !== on && isOff(line)) line.removeAttribute(KIND.state); else set(line, KIND.state, line === on);
    // a closed branch says that the chosen one is in it
    const holds = !!on && !!group?.contains(on) && !isOpen(line);
    if (line.hasAttribute('data-holds') !== holds) line.toggleAttribute('data-holds', holds);
  }
  // a branch that closes round the focus takes it
  const held = lineAt(el, root), seen = held && shown(held);
  if (held && seen !== held) seen?.focus({ preventScroll: true });
  stopAt(el, seen ?? door(el), lines);
}

const heard = new WeakSet();
let states;
/** An app opens a branch in code with aria-expanded alone. */
function watch(el) {
  states ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(TREE)))) if (one?.isConnected && !isControlled(one)) draw(one, one.getRootNode()); });
  if (!heard.has(el)) { heard.add(el); states.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] }); }
}

function turn(el, line, open, root) {
  if (!groupOf(line) || isOpen(line) === open) return;
  const value = valueOf(line), { id } = el, focused = line === root.activeElement, yes = send(el, { value, open, item: line });
  if (redrawn(el, line, id, root, focused, now => all(now, LINE).find(one => valueOf(one) === value)) || !yes) return;
  set(line, 'aria-expanded', open);
  sync(el);
}

const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
let typed = { el: null, text: '', at: 0 };
const isTyping = (el, now) => typed.el === el && now - typed.at < SOON;
/** The next one whose name begins with what was typed. The same letter again goes to the next one that has it. */
function find(el, list, at, key, now) {
  const text = isTyping(el, now) ? typed.text + key : key, has = (from, start) => [...list.slice(from), ...list.slice(0, from)].find(one => plain(wordsOf(one)).startsWith(start));
  typed = { el, text, at: now };
  const start = plain(text) + (/\S\s+$/.test(text) ? ' ' : '');
  return start && (has(text.length > 1 ? at : at + 1, start) ?? (new Set(start).size === 1 ? has(at + 1, start[0]) : null));
}

define(PART, {
  sync(el, root) { draw(el, root); watch(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), line = el && !e.defaultPrevented && e.target.closest(LINE);
      if (!line) return;
      if (e.target.closest('[data-el="turn"]') && groupOf(line)) turn(el, line, !isOpen(line), root); else pick(el, line, root, KIND);
    },
    keydown(e, root) {
      const el = partOf(e, PART), line = e.target, { key } = e;
      // a field that an app puts into a line has its own keys
      if (!el || !line.matches(LINE) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const letter = key.length === 1 && (key !== ' ' || isTyping(el, e.timeStamp));
      if (e.shiftKey && !letter) return;
      const list = inView(el), at = list.indexOf(line), [ahead, back] = getComputedStyle(el).direction === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'], open = isOpen(line);
      if (letter) { const to = find(el, list, at, key, e.timeStamp); if (to) to.focus(); else if (key === ' ') pick(el, line, root, KIND); else return; }
      else if (key === ahead) { if (groupOf(line)) { if (open) inView(groupOf(line))[0]?.focus(); else turn(el, line, true, root); } }
      else if (key === back) { if (open) turn(el, line, false, root); else above(line)?.focus(); }
      else if (key === 'Enter' || key === ' ') pick(el, line, root, KIND);
      else { const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[key]; if (to === undefined) return; list[to]?.focus(); }
      e.preventDefault();
    },
    // while the focus is in it the Tab key leaves from there; the next time it comes in at the chosen one
    focusin(e) { const el = partOf(e, PART), line = el && e.target.closest(LINE); if (line && !isControlled(el)) stopAt(el, line); },
    focusout(e) { const el = partOf(e, PART); if (el && !isControlled(el) && !el.contains(e.relatedTarget)) stopAt(el, door(el)); },
  },
});
