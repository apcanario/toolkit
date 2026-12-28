// Grey forms: what the page is about to show, drawn in grey in its own place until the data is there. They come only where nothing stands yet, so no word goes away and no focus is lost.
// Read on 2026-12-28: https://atlassian.design/components/skeleton/usage (the same size, away at once), https://fluent2.microsoft.design/components/web/react/core/skeleton/usage (aria-busy, one live region),
// https://www.carbondesignsystem.com/building-blocks/core/patterns/loading (the first load of a page, and no button). The rule: parts/grey-forms.json.
import { define, isControlled, set } from './core.js';
import { hideIt, isOf, say } from './said.js';

const PART = 'grey-forms', EARLY = 'data-early', AFTER = 300, LATE = 1000; // ms: shorter, and no grey is seen; shorter, and the start is not said
const worlds = new WeakMap();
/** Its own, and not one of a component in what came. */
const own = (el, name) => el.querySelector(`:scope > [data-el="${name}"]`);
const isEmpty = el => !el || !el.childElementCount && !el.textContent.trim();
const end = world => { clearTimeout(world?.timer); };

define(PART, {
  gone(el) { end(worlds.get(el)); worlds.delete(el); },
  sync(el) {
    const is = isOf(el), content = own(el, 'content'), was = worlds.get(el);
    if (was?.is !== is) {
      const after = +(el.dataset.after ?? AFTER), world = { is, grey: is === 'work' && isEmpty(content), timer: 0 };
      end(was);
      worlds.set(el, world);
      // the room is taken from the first moment; the grey comes a little later. A page that comes with them from its server shows them at once
      const early = world.grey && after > 0 && (!!was || 'after' in el.dataset);
      el.toggleAttribute(EARLY, early);
      if (early) world.timer = setTimeout(() => { if (!isControlled(el)) el.removeAttribute(EARLY); }, after);
    }
    const { grey } = worlds.get(el);
    hideIt(own(el, 'forms'), !grey);
    if (content) { hideIt(content, grey); if (is === 'work') set(content, 'aria-busy', true); else content.removeAttribute('aria-busy'); }
    if (own(el, 'said')) say(el, LATE);
  },
});
