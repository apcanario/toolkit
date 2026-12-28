// Table bar: what stands over a table. First the search and the tools, then how many rows there are, which filters are on, and one button that takes them all away.
// Its search is search.js, its tools are toolbar.js, each filter that is on is a tag of tag.js. This file ties them together: it has no key of its own and it filters nothing.
// `instead` is the place for the actions of the rows that a person has ticked: they stand where the search and the tools stood, so nothing under the bar moves.
// Read on 2026-12-27: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html for how many there are, https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ for the tools. The rule: parts/table-bar.json.
import { all, define, give, isOff, isSeen, named, partOf, send } from './core.js';
import './search.js';
import './tag.js';
import './toolbar.js';

const PART = 'table-bar';
/** An element of the bar, and not one of the same name in a part that stands in it, or among the actions of the ticked rows. */
const own = (el, name) => all(el, `[data-el="${name}"]`).find(one => one.parentElement.closest('[data-part], [data-el="instead"]') === el);
/** The filters that a person can take away. */
const free = el => { const tags = own(el, 'tags'); return tags ? all(tags, '[data-part="tag"]').filter(tag => { const button = named(tag, 'remove'); return button && !isOff(button) && !tag.hidden; }) : []; };
const valueOf = tag => tag.dataset.value ?? (named(tag, 'words') ?? tag).textContent.trim();
/** The filter that has the focus, its value and its place: an app may take it out, or draw all of them again, long after the press. There is one focus, so there is one. */
let held = null;
const nowhere = root => { const at = root.activeElement, out = document.activeElement; return (!at || at === document.body) && (root.nodeType === 9 || !out || out === document.body); };
const take = one => { if (one) { give(one, 'tabindex', -1); one.focus({ preventScroll: true }); } };

define(PART, {
  sync(el, root) {
    const count = own(el, 'count'), off = own(el, 'all-off'), tags = own(el, 'tags'), instead = own(el, 'instead'), at = root.activeElement, many = free(el).length, few = many < 2;
    give(el, 'role', 'group');
    if (count) give(count, 'role', 'status');
    if (off && off.hidden !== few) off.hidden = few; // for one filter its own cross is enough
    if (held?.el === el && !held.tag.isConnected && nowhere(root)) {
      const left = free(el), { value, place } = held, next = left.find(tag => valueOf(tag) === value) ?? left[Math.min(place, many - 1)];
      held = null;
      return next ? named(next, 'remove').focus({ preventScroll: true }) : take(count ?? tags);
    }
    if (!at || at === el || !el.contains(at) || (at === tags ? many : isSeen(at))) return;
    // what had the focus is gone: the last filter, the button for all of them, or the line that the actions took the place of
    take(instead && !instead.hidden && own(el, 'upper')?.contains(at) ? instead : count ?? tags);
  },
  on: {
    focusin(e) { const el = partOf(e, PART), tag = el && partOf(e, 'tag'), place = tag ? free(el).indexOf(tag) : -1; held = place < 0 ? null : { el, tag, value: valueOf(tag), place }; },
    // the focus goes nowhere, and its filter is still there: a person let go
    focusout(e, root) { if (!e.relatedTarget && held) setTimeout(() => { if (held?.tag.isConnected && nowhere(root)) held = null; }); },
    click(e) {
      const el = partOf(e, PART), off = el && e.target.closest('[data-el="all-off"]');
      if (!off || off !== own(el, 'all-off') || isOff(off) || e.defaultPrevented) return;
      const tags = free(el);
      // one word to the app and not one for each: it asks its server one time
      if (send(el, { clear: true, values: tags.map(valueOf), item: off })) for (const tag of tags) tag.remove();
    },
  },
});
