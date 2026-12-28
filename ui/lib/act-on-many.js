// Act on many: one line that is always there. With nothing ticked it says so; with some it says how many, and has what can be done with all of them. Its height never changes, so nothing moves under the mouse.
// How many is a number of the app, or of pick-rows, in data-count. The tools are the part `toolbar`, so what does not fit is in its menu. The rule: parts/act-on-many.json.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ and https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
import { define, give, isOff, isSeen, named, partOf, send, sync, write } from './core.js';
import { hideIt } from './said.js';
import './toolbar.js';

const PART = 'act-on-many', BAR = '[data-part="toolbar"]';
/** The words for a number, from the app: data-none for 0, data-one, data-few and so on for the forms that the language of the page has, data-text for the rest. */
function wordsFor(el, count) {
  const own = el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined;
  let form, digits;
  try { form = new Intl.PluralRules(own).select(count); digits = count.toLocaleString(own); } catch { form = 'other'; digits = String(count); } // a language that the browser cannot read
  return (count ? el.dataset[form] ?? el.dataset.text : el.dataset.none)?.replaceAll('{count}', digits);
}

define(PART, {
  sync(el, root) {
    const count = Math.max(0, Number(el.dataset.count) || 0), said = named(el, 'said'), bar = el.querySelector(BAR), clear = named(el, 'clear'), text = wordsFor(el, count), at = root.activeElement, held = at && el.contains(at);
    give(said, 'role', 'status');
    if (el.hasAttribute('data-bare') === count > 0) el.toggleAttribute('data-bare', !count);
    for (const one of [clear, bar]) hideIt(one, !count);
    hideIt(named(el, 'every'), !count || !el.hasAttribute('data-offer'));
    if (text !== undefined) write(said, text);
    // in this task and not a frame later: nobody sees tools that have no room
    if (count && bar) sync(bar);
    // what had the focus went: it stays in the line
    if (!held || isSeen(at)) return;
    if (count && clear) return clear.focus({ preventScroll: true });
    give(said, 'tabindex', -1);
    said.focus({ preventScroll: true });
  },
  on: {
    click(e) {
      const el = partOf(e, PART), one = el && e.target.closest('[data-el="clear"], [data-el="every"], [data-el="tool"]');
      if (!one || !el.contains(one) || isOff(one) || e.defaultPrevented) return;
      const name = one.dataset.el;
      send(el, name === 'tool' ? { act: one.getAttribute('value'), tool: one } : { [name]: true });
    },
  },
});
