// Tag field: round the input of a `multiselect`, with a tag for each answer that is picked. The answers, the list, the values and the error are of multiselect.js, and each tag is a `tag`.
// Here: which tags show, and the keys. All tags are one stop of the Tab key, the arrows walk over them and into the input, and Backspace in the empty input takes the last one away.
// Read on 2026-12-28: Fluent 2 (tag picker) for Backspace. The arrows are those that docs/plans/ar-17/README.md names of Atlassian. The rule: parts/tag-field.json.
import { all, define, give, isControlled, isOff, named, partOf, set } from './core.js';
import { heldOf, letGo, open } from './multiselect.js';
import { hideIt, valuesOf } from './pick-list.js';
import { holders } from './tag.js';

const PART = 'tag-field', TAG = '[data-part="tag"]', REMOVE = '[data-el="remove"]';
const fieldOf = el => el.closest('[data-part="multiselect"]');
const inputOf = el => named(el, 'input');
/** The app draws the state: here the focus is moved, and nothing is written. */
const isTheirs = el => isControlled(el) || !fieldOf(el) || isControlled(fieldOf(el));
const buttonOf = tag => named(tag, 'remove');
const valueOf = tag => tag.dataset.value ?? (named(tag, 'words') ?? tag).textContent.trim();
/** The tags that one sees and that have a button. */
const seen = el => all(el, TAG).filter(tag => !tag.hidden && buttonOf(tag));
/** One stop for all of them: the button that has the focus, else the last one, which is the nearest to the input. */
const stops = (el, on = seen(el).at(-1)) => { if (!isTheirs(el)) for (const tag of all(el, TAG)) if (buttonOf(tag)) set(buttonOf(tag), 'tabindex', tag === on ? 0 : -1); };
const goTo = one => one.focus({ preventScroll: true });

/** Which tags show, and which of them can go. */
function tell(el) {
  const field = fieldOf(el), input = inputOf(el);
  if (!input || isTheirs(el)) return;
  const values = new Set(valuesOf(field)), held = new Set(heldOf(field)), off = input.matches(':disabled') || input.readOnly;
  let back = false;
  for (const tag of all(el, TAG)) {
    const value = valueOf(tag);
    back ||= tag.hidden && values.has(value);
    hideIt(tag, !values.has(value));
    if (buttonOf(tag)) set(buttonOf(tag), 'aria-disabled', off || held.has(value));
  }
  hideIt(named(el, 'tags'), !all(el, TAG).some(tag => !tag.hidden));
  // one that is there again is not gone; and the same words are heard anew the next time
  if (back) say(el, '');
  stops(el, seen(el).find(tag => tag.contains(el.getRootNode().activeElement)));
}
/** What a screen reader hears when one is gone: the words of the app, in a line that nobody sees. */
const say = (el, words) => { const line = named(el, 'told'), text = words ? (el.dataset.says ?? '').replaceAll('{words}', words) : ''; if (line && !isTheirs(el) && line.textContent !== text) line.textContent = text; };

function away(el, tag, root) {
  const at = seen(el).indexOf(tag), order = seen(el).map(valueOf), value = valueOf(tag), button = buttonOf(tag), had = button.contains(root.activeElement), words = (named(tag, 'words') ?? tag).textContent.trim();
  if (!letGo(fieldOf(el), value)) return;
  tell(el);
  say(el, words);
  // the app took the focus to another place
  if (!had || root.activeElement && root.activeElement !== button && root.activeElement !== document.body) return;
  // the next one, else the one before; with none left the input
  const left = new Map(seen(el).map(one => [valueOf(one), one])), next = [...order.slice(at + 1), ...order.slice(0, at).reverse()].find(one => left.has(one));
  if (next === undefined) return goTo(inputOf(el));
  stops(el, left.get(next));
  goTo(buttonOf(left.get(next)));
}

// tag.js would take the tag out of the page: here it is hidden, and shows when its answer is picked again
holders.set(PART, { ready: tell, take: away });

define(PART, {
  sync(el) {
    const line = named(el, 'told');
    if (line) give(line, 'role', 'status');
    tell(el);
  },
  on: {
    // after each pick and each one that goes, when the values are there
    change(e) { const el = partOf(e, PART); if (el && e.target === inputOf(el)) tell(el); },
    keydown(e, root) {
      const el = partOf(e, PART), input = el && inputOf(el), { key } = e;
      if (!input || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      // nobody says when a fieldset, read-only or an answer goes on again
      tell(el);
      const tags = seen(el), rtl = getComputedStyle(el).direction === 'rtl', back = key === (rtl ? 'ArrowRight' : 'ArrowLeft'), on = key === (rtl ? 'ArrowLeft' : 'ArrowRight');
      if (e.target === input) {
        if (key === 'Backspace' && !input.value) {
          // a key that is held empties the words, and stops there
          const last = tags.filter(tag => !isOff(buttonOf(tag))).at(-1);
          if (last && !e.repeat) { e.preventDefault(); away(el, last, root); }
        } else if (back && tags.length && input.selectionStart === 0 && input.selectionEnd === 0) { e.preventDefault(); goTo(buttonOf(tags.at(-1))); }
        return;
      }
      const at = tags.findIndex(tag => tag.contains(e.target));
      if (at < 0 || !(back || on || key === 'Home' || key === 'End')) return;
      e.preventDefault();
      const to = key === 'Home' ? 0 : key === 'End' ? tags.length : back ? Math.max(0, at - 1) : at + 1;
      goTo(to < tags.length ? buttonOf(tags[to]) : input);
    },
    focusin(e) { const el = partOf(e, PART); if (el && e.target.closest(REMOVE)) tell(el); },
    // the focus stays where it is, and an open list stays open
    mousedown(e) { const el = partOf(e, PART); if (!el) return; tell(el); if (e.target !== inputOf(el)) e.preventDefault(); },
    // a press on the ground of the field is one on its input
    click(e) { const el = partOf(e, PART); if (el && !e.defaultPrevented && [el, named(el, 'tags')].includes(e.target) && !inputOf(el).matches(':disabled')) { goTo(inputOf(el)); open(fieldOf(el)); } },
  },
});
