// Contents: links to the places of one page. It marks the link of the place that a person reads: the app says which (data-at), or the scroll does (data-follow).
// It comes from the list of sections of github.com/apcanario/learning at 9daef92: kit/shell.js:121 (barState), :145 (inView) and :147.
//   import './contents.js'; import { mount, sync } from './core.js'; mount(document);   after a change of data-follow: sync(part)
import { all, define, isControlled, send, set } from './core.js';

const PART = 'contents', SLACK = 40; // px: a place that is this near under the line is read already
const following = new Set(), roots = new WeakSet();
const linksOf = el => all(el, '[data-el="link"]');
/** The place in the page that a link goes to: as the browser finds it, by the name as it is written, or with its signs read (caf%C3%A9). */
export function placeOf(link, root) {
  const name = link.getAttribute('href')?.slice(1) ?? '';
  try { return root.getElementById(name) ?? root.getElementById(decodeURIComponent(name)); } catch { return null; }
}

function mark(el) {
  linksOf(el).forEach((link, i) => {
    if (i + 1 === +el.dataset.at) set(link, 'aria-current', el.dataset.current ?? 'true'); else if (link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
}
/** The box round a place that scrolls by itself, if there is one: the page is none, and a box with overflow-x: hidden says "auto" and has nothing to scroll. */
function paneOf(place) {
  for (let at = place?.parentElement; at && at !== document.body; at = at.parentElement) if (at.scrollHeight > at.clientHeight && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return null;
}
/** The number of the last place above the line, 1 before all of them. 0: none of them is on the page now. The line is under the head of the pane that the places are in, and under what covers the head of the page: data-under, or the bar that the list is in. With data-line it is at that part of the height of the pane, or of the window. */
function read(el, root) {
  const over = root.getElementById(el.dataset.under ?? '') ?? el.closest('[data-el="bar"]'), places = linksOf(el).map(link => placeOf(link, root)), pane = paneOf(places.find(Boolean));
  const box = pane?.getBoundingClientRect(), line = el.dataset.line ? (box?.top ?? 0) + (box?.height ?? innerHeight) * parseFloat(el.dataset.line) / 100 : Math.max(0, over?.getBoundingClientRect().bottom ?? 0, box?.top ?? 0) + SLACK;
  let at = 0;
  places.forEach((place, i) => {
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
// a pane that scrolls in the page: its event does not go up, so it is heard on the way down. A text that comes later has its pane then
function hear(root) {
  if (roots.has(root)) return;
  roots.add(root);
  root.addEventListener('scroll', e => { if (e.target !== root && following.size) follow(root); }, { capture: true, passive: true });
}

define(PART, {
  sync(el, root = el.getRootNode()) {
    if (el.hasAttribute('data-follow') && !isControlled(el)) {
      if (!following.has(el)) { following.add(el); hear(root); }
      if (!el.hasAttribute('data-at')) el.dataset.at = read(el, root) || 1;
    } else following.delete(el);
    if (el.hasAttribute('data-at')) mark(el);
  },
  on: { scroll(e, root) { if (following.size) follow(root); } },
});
