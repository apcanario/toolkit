// Tag: a short word about a thing. One that a person can take away has a button in it; one that only says something has none, and takes no focus.
// Read on 2026-12-27: M3 (chips, accessibility) for the key Delete, Atlassian (tag group) for the focus after it. The rule: parts/tag.json.
import { all, define, give, idOf, isOff, named, partOf, send, set } from './core.js';

const PART = 'tag', TAG = `[data-part="${PART}"]`, BUTTON = '[data-el="remove"]';
/** A part that has tags in it and takes them away itself (tag-field.js): its name -> { ready(el): bring its tags in line before one is judged, take(el, tag, root): what it does with one when the app said yes }. */
export const holders = new Map();
const setOf = tag => tag.closest('[data-el="tags"]');
const buttonOf = tag => { const button = named(tag, 'remove'); return button && !isOff(button) && !tag.hidden ? button : null; };

function remove(tag) {
  const button = named(tag, 'remove'), root = tag.getRootNode(), list = setOf(tag), held = tag.contains(root.activeElement);
  const tags = list ? all(list, TAG) : [], at = tags.indexOf(tag), others = [...tags.slice(at + 1), ...tags.slice(0, at).reverse()];
  const [holder, does] = [...holders].map(([name, does]) => [tag.closest(`[data-part="${name}"]`), does]).find(([el]) => el) ?? [];
  if (holder) does.ready(holder);
  if (!button || isOff(button)) return;
  const go = send(tag, { value: tag.dataset.value ?? (named(tag, 'words') ?? tag).textContent.trim(), on: false, item: tag });
  if (go && holder) return does.take(holder, tag, root);
  if (go) tag.remove();
  // the app keeps it, or draws the set itself: then its focus is its own
  if (!held || tag.isConnected) return;
  // the next one that can go too, else the one before; with none left the set, which has a name
  const next = others.filter(one => one.isConnected).map(buttonOf).find(Boolean);
  if (next) return next.focus({ preventScroll: true });
  if (list?.isConnected && (!root.activeElement || root.activeElement === document.body)) { give(list, 'tabindex', -1); list.focus({ preventScroll: true }); }
}

define(PART, {
  sync(el, root) {
    const button = named(el, 'remove'), words = named(el, 'words');
    // "Remove" and the words of the tag: the app writes each of them one time
    if (button && words && !button.hasAttribute('aria-labelledby')) set(button, 'aria-labelledby', `${idOf(button, root)} ${idOf(words, root)}`);
  },
  on: {
    click(e) { const tag = partOf(e, PART); if (tag && !e.defaultPrevented && e.target.closest(BUTTON)) remove(tag); },
    // on a Mac the key with the word Delete is Backspace
    keydown(e) {
      const tag = partOf(e, PART);
      if (!tag || !['Delete', 'Backspace'].includes(e.key) || e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !e.target.closest(BUTTON)) return;
      e.preventDefault();
      remove(tag);
    },
  },
});
