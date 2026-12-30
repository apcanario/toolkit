// History: what happened, one under the other. The markup says all of it; the code is for the button that brings more alone.
// A press tells the app, which puts the next ones in and gives its promise in e.detail.until. Until then the button is busy. Then the focus is on the first one that came, for the button is under all of them now, or gone.
// Read on 2026-12-28: https://www.w3.org/WAI/WCAG22/Techniques/html/H48 and https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html . The rule: parts/history.json.
import { all, define, give, isOff, isSeen, named, partOf, send, set } from './core.js';
import { say } from './said.js';

const PART = 'history', SHORT = 400; // ms: what is there sooner is not told as one that is on its way
const eventsOf = el => all(el, '[data-el="event"]');

/** What came is there, or it did not come. The focus goes there only when nobody took it to another place. */
function end(el, more, before, held, came) {
  more.removeAttribute('aria-busy');
  set(el, 'data-is', came ? 'done' : 'failed');
  const now = el.getRootNode().activeElement ?? document.activeElement;
  if (!held || (now !== more && now !== document.body)) return;
  // an app that draws the page again has a new button, and new ones in the place of the old: then the number of them says which came
  const button = named(el, 'more'), list = eventsOf(el), last = list.indexOf(before.at(-1)), first = list[last < 0 ? before.length : last + 1];
  const goal = came && first || (button && isSeen(button) ? button : list.at(-1));
  if (!goal) return;
  if (goal !== button) give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
}

define(PART, {
  sync(el) {
    // a list with no numbers is no list any more for VoiceOver in Safari
    for (const list of all(el, '[data-el="events"]')) give(list, 'role', 'list');
    say(el, SHORT);
  },
  on: {
    click(e, root) {
      const el = partOf(e, PART), more = el && e.target.closest('[data-el="more"]');
      if (!more || !el.contains(more) || isOff(more) || more.getAttribute('aria-busy') === 'true') return;
      const before = eventsOf(el), held = root.activeElement === more, detail = { more: true };
      if (!send(el, detail)) return;
      set(more, 'aria-busy', true);
      set(el, 'data-is', 'work');
      Promise.resolve(detail.until).then(came => end(el, more, before, held, came !== false), () => end(el, more, before, held, false));
    },
  },
});
