// Skip: the way of a link to the content, and no part of its own. It is for skip-link and top-bar.
import { give } from './core.js';

/** The focus to what the link names, and the page goes there: a link alone does neither in a shadow root, and moves no focus. A click with a key held, or one that the app took, stays with the browser. */
export function skip(e, link) {
  const [page, id] = link?.getAttribute('href')?.split('#') ?? [], root = link?.getRootNode();
  // a link to another page is the browser's, also when this one has that id too
  if (!id || page && link.href.split('#')[0] !== location.href.split('#')[0]) return;
  let goal = root.getElementById(id);
  try { goal ??= root.getElementById(decodeURIComponent(id)); } catch { /* a % that stands for itself */ }
  if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
  goal.scrollIntoView({ block: 'start' });
}
