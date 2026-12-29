// Skip: the way of a link to the content, and no part of its own. It is for skip-link and top-bar.
import { give } from './core.js';

/** The focus to what the link names, and the page goes there: a link alone does neither in a shadow root, and moves no focus. A click with a key held, or one that the app took, stays with the browser. */
export function skip(e, link) {
  const id = link?.getAttribute('href')?.split('#')[1], goal = id && link.getRootNode().getElementById(decodeURIComponent(id));
  if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
  goal.scrollIntoView({ block: 'start' });
}
