// Contents: links to the places of one page. It marks the link of the place that a person reads: the app says which (data-at), or the scroll does (data-follow).
// It comes from the list of sections of github.com/apcanario/learning at 9daef92: kit/shell.js:121 (barState), :145 (inView) and :147.
//   import './contents.js'; import { mount, sync } from './core.js'; mount(document);   after a change of data-follow: sync(part)
import { all, define, isControlled, send, set } from './core.js';

const PART = 'contents', SLACK = 40; // px: a place that is this near under the line is read already
const following = new Set(), panes = new WeakSet();
const linksOf = el => all(el, '[data-el="link"]');
const placeOf = (link, root) => root.getElementById(link.getAttribute('href')?.slice(1) ?? '');

function mark(el) {
  linksOf(el).forEach((link, i) => {
    if (i + 1 === +el.dataset.at) set(link, 'aria-current', el.dataset.current ?? 'true'); else if (link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
}
/** The number of the last place above the line, 1 before all of them. 0: none of them is on the page now. The line is under what covers the head of the page: data-under, or the bar that the list is in. */
function read(el, root) {
  const over = root.getElementById(el.dataset.under ?? '') ?? el.closest('[data-el="bar"]'), line = Math.max(0, over?.getBoundingClientRect().bottom ?? 0) + SLACK;
  let at = 0;
  linksOf(el).forEach((link, i) => {
    const place = placeOf(link, root);
    if (place?.getClientRects().length) at = place.getBoundingClientRect().top <= line ? i + 1 : at || 1;
  });
  return at;
}
function follow(root) {
  for (const el of following) {
    if (!el.isConnected || !el.hasAttribute('data-follow')) { following.delete(el); continue; }
    if (el.getRootNode() !== root) continue;
    const at = read(el, root);
    if (at && at !== +el.dataset.at && send(el, { at, link: linksOf(el)[at - 1], by: 'scroll' })) { el.dataset.at = at; mark(el); }
  }
}
// a pane that scrolls in the page: its event does not go up, so the pane itself is heard
function hear(el, root) {
  for (let up = linksOf(el).map(link => placeOf(link, root)).find(Boolean)?.parentElement; up && up !== document.body; up = up.parentElement) {
    if (!/auto|scroll/.test(getComputedStyle(up).overflowY)) continue;
    if (!panes.has(up)) { panes.add(up); up.addEventListener('scroll', () => follow(root), { passive: true }); }
    return;
  }
}

define(PART, {
  sync(el, root = el.getRootNode()) {
    if (el.hasAttribute('data-follow') && !isControlled(el)) {
      if (!following.has(el)) { following.add(el); hear(el, root); }
      if (!el.hasAttribute('data-at')) el.dataset.at = read(el, root) || 1;
    } else following.delete(el);
    if (el.hasAttribute('data-at')) mark(el);
  },
  on: { scroll(e, root) { if (following.size) follow(root); } },
});
