// Drawer: the menu of a site. On a small screen it is a sheet at the side that one opens; where there is room (data-side) it stands there always. Its groups fold.
// Why it is not the sheet: a native dialog cannot be a part of the page on a wide screen and a sheet on a small one with one markup.
// It comes from the menu of github.com/apcanario/learning at 9daef92: kit/shell.js:42 to :73.
//   import './drawer.js'; import { mount } from './core.js'; mount(document);
import { all, define, give, isControlled, isSeen, named, partOf, send, set, within } from './core.js';

const PART = 'drawer', OPEN = `[data-part="${PART}"][data-open]`;
const heard = new WeakMap(); // root -> the media queries that it hears
const used = new WeakMap(); // drawer -> the opener that a person used
const held = new WeakMap(); // drawer -> the page behind it that it holds inert
const holders = new WeakMap(); // that page -> the open drawers that hold it. One that the app made inert has none, and stays so
const isSide = el => !!el.dataset.side && matchMedia(el.dataset.side).matches;
const headOf = group => named(group, 'head'), isUnfolded = group => headOf(group)?.getAttribute('aria-expanded') === 'true';
const of = (root, name, el) => all(root, `[data-${name}="${CSS.escape(el.id)}"]`);
// iOS sends a click only to an element that listens for one: the one on the root does the work
const listens = () => {};

function hold(el, page) {
  const was = held.get(el);
  if (was === page) return;
  if (was) {
    held.delete(el);
    holders.get(was).delete(el);
    if (![...holders.get(was)].some(other => other.isConnected)) { holders.delete(was); was.inert = false; }
  }
  if (!page || page.inert && !holders.has(page)) return;
  holders.set(page, (holders.get(page) ?? new Set()).add(el));
  held.set(el, page);
  page.inert = true;
}
function draw(el, root, open) {
  el.toggleAttribute('data-open', open);
  for (const scrim of of(root, 'scrim', el)) { scrim.toggleAttribute('data-open', open); scrim.addEventListener('click', listens); }
  for (const opener of of(root, 'drawer', el)) set(opener, 'aria-expanded', open);
  set(el, 'aria-hidden', !open && !isSide(el));
  hold(el, open && !isSide(el) ? root.getElementById(el.dataset.behind ?? '') : null);
}
function open(el, root) {
  if (!send(el, { open: true, group: null })) return;
  draw(el, root, true);
  // the page that one is on, in the middle of the list
  all(el, '[aria-current]').filter(item => !item.closest('[hidden]')).pop()?.scrollIntoView({ block: 'center' });
  named(el, 'close')?.focus();
}
/** Close it. The focus stays where it is: for a link that leaves the page. */
export function shut(el) {
  if (!el.hasAttribute('data-open') || !send(el, { open: false, group: null })) return false;
  draw(el, el.getRootNode(), false);
  return true;
}
const back = (el, root) => { if (shut(el)) [used.get(el), ...of(root, 'drawer', el)].find(opener => opener?.isConnected && isSeen(opener))?.focus({ preventScroll: true }); };
// the other groups that must close when this one opens
const others = group => { const set_ = group.closest('[data-accordion]'); return set_ ? all(set_, '[data-el="group"]').filter(other => !other.contains(group) && isUnfolded(other)) : []; };
/** Open the group of the page that one is on: no event, for no person asked for it. */
export function unfold(group) {
  for (const other of others(group)) set(headOf(other), 'aria-expanded', false);
  set(headOf(group), 'aria-expanded', true);
}

define(PART, {
  sync(el, root = el.getRootNode()) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, `[data-part="${PART}"]`)) if (one.dataset.side === media && !shut(one) && !isControlled(one)) draw(one, root, one.hasAttribute('data-open')); }); }
    if (isSide(el) && el.hasAttribute('data-open')) shut(el);
    draw(el, root, el.hasAttribute('data-open'));
    for (const group of all(el, '[data-el="group"]')) if (headOf(group)) give(headOf(group), 'aria-expanded', false);
    for (const one of within(el, '[data-accordion]')) all(one, '[data-el="group"]').filter(isUnfolded).slice(1).forEach(group => set(headOf(group), 'aria-expanded', false));
  },
  // an opener or a scrim that came after the drawer
  opens(el, root) {
    for (const at of within(el, '[data-drawer], [data-scrim]')) { const one = root.getElementById(at.dataset.drawer ?? at.dataset.scrim); if (one && !isControlled(one)) draw(one, root, one.hasAttribute('data-open')); }
  },
  on: {
    click(e, root) {
      const at = e.target.closest?.('[data-drawer], [data-scrim]');
      if (at) {
        const el = root.getElementById(at.dataset.drawer ?? at.dataset.scrim);
        // its drawer was taken out of the page while it was open: what it left goes too
        if (!el) { at.removeAttribute('data-open'); if (at.dataset.drawer) set(at, 'aria-expanded', false); return; }
        if (el.dataset.part !== PART) return;
        // the keyboard can reach an opener behind the open drawer: there it closes
        if (!at.dataset.drawer || el.hasAttribute('data-open')) return back(el, root);
        used.set(el, at);
        return open(el, root);
      }
      const el = partOf(e, PART), head = el && e.target.closest('[data-el="head"]'), group = head?.closest('[data-el="group"]');
      if (!el) return;
      if (e.target.closest('[data-el="close"]')) return back(el, root);
      // a disclosure in the group has a head too
      if (group && headOf(group) === head) {
        const on = !isUnfolded(group), closes = on ? others(group) : [];
        if (send(el, { open: on, group, closes })) on ? unfold(group) : set(head, 'aria-expanded', false);
      // a link goes to another place: the drawer is out of its way
      } else if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.target.closest('a[href]')) shut(el);
    },
    keydown(e, root) {
      // a dialog over it takes Escape for itself
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog:modal') && !root.querySelector('dialog:modal')) for (const el of all(root, OPEN)) { e.preventDefault(); back(el, root); }
    },
  },
});
