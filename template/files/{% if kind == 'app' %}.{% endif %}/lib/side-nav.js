// Side nav: the main menu at the side of an app. In full, folded to a rail of pictures, or over the page where the window is narrow: the same element in all three places, so each link stands in the page one time.
// In the rail a group opens as a box beside its button (hang.js), and the words of a row are its tooltip (tooltip.js). Over the page the menu is a native popover: the browser lays it over the page and closes it with Escape or a click outside.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ (buttons and links with the Tab key, and no role menu). The rule: parts/side-nav.json.
import { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } from './core.js';
import { hide, isOpen, listens, openersOf } from './hang.js';
import { close } from './tooltip.js';

const PART = 'side-nav', NAV = `[data-part="${PART}"]`, BODY = `${NAV} [data-el="body"]`, RAIL = 'data-rail', AWAY = 'data-away', NOW = '[aria-current]:not([aria-current="false"])';
const kept = new WeakMap(); // the head of a group -> did it stand open before the menu became a rail?
const heard = new WeakMap(); // root -> the media queries that it hears
const shared = listens(BODY);
const isSide = el => !el.dataset.side || matchMedia(el.dataset.side).matches;
const isRail = el => el.hasAttribute(RAIL) && !el.hasAttribute('popover');
const groups = el => all(el, '[data-el="group"]').flatMap(group => { const head = named(group, 'head'), body = named(group, 'body'); return head && body ? [[head, body]] : []; });
/** What of a bar the menu holds too, while it lies over the page: data-menu, the id of the menu. In a controlled bar the app folds it. */
const besideOf = (el, root) => el.id ? all(root, `[data-menu="${CSS.escape(el.id)}"]`).filter(one => !one.closest('[data-part="top-bar"][data-controlled]')) : [];
const homes = new WeakMap(); // the menu -> its root, for when it has gone
const drop = (one, ...names) => { for (const name of names) one.removeAttribute(name); };
/** What hang.js wrote on a box that is none any more. The rest of its style is of the app. */
function unhang(box) { for (const name of ['left', 'top', '--hang-wide', '--hang-high', '--hang-at']) box.style.removeProperty(name); drop(box, 'data-hangs', ...box.getAttribute('style') ? [] : ['style']); }
/** Where the menu goes to when it takes the focus: the current page, or its closed group, or the first row. */
const startOf = el => [...all(el, NOW), ...all(el, '[data-el="link"], [data-el="head"]')].find(isSeen);

/** At the side, or over the page and closed. The focus stays with the menu. */
function stand(el, root) {
  const side = isSide(el), openers = openersOf(el, root), others = besideOf(el, root), at = root.activeElement, held = !!at && el.contains(at), lost = !side && !!at && others.some(one => one.contains(at) || one.id && at.getAttribute('popovertarget') === one.id), turns = el.hasAttribute('popover') === side;
  if (turns) { if (side) el.removeAttribute('popover'); else el.setAttribute('popover', ''); }
  for (const button of openers) { if (button.hasAttribute(AWAY) !== side) button.toggleAttribute(AWAY, side); set(button, 'aria-expanded', !side && isOpen(el)); }
  for (const one of others) if (one.hasAttribute(AWAY) === side) one.toggleAttribute(AWAY, !side);
  if (!turns || !held && !lost && !openers.includes(at)) return;
  const goal = side ? held && isSeen(at) ? at : startOf(el) : openers.find(isSeen);
  if (goal !== root.activeElement) goal?.focus({ preventScroll: true });
}
/** In the rail the words of a row are a tooltip and its name; in full they are words. */
function names(el, rail) {
  for (const row of all(el, '[data-el="link"], [data-el="head"], [data-el="rail"]')) {
    const words = named(row, 'words'), is = words?.dataset.part === 'tooltip';
    if (!words || row.closest('[data-el="body"]') || is === rail) continue;
    if (rail) { set(words, 'data-part', 'tooltip'); set(words, 'role', 'tooltip'); set(words, 'popover', 'manual'); give(words, 'data-side', 'beside'); set(row, 'aria-labelledby', idOf(words, el.getRootNode())); }
    else { close(); drop(words, 'data-part', 'role', 'popover', 'data-side'); unhang(words); drop(row, 'aria-labelledby'); }
  }
}
/** In the rail a group is a box that its head opens; in full it folds in its place, and is as it was before. */
function boxes(el, rail) {
  const at = el.getRootNode().activeElement;
  for (const [head, body] of groups(el)) {
    const is = body.hasAttribute('popover'), held = is !== rail && body.contains(at);
    if (rail && !is) {
      kept.set(head, head.getAttribute('aria-expanded') === 'true');
      set(body, 'popover', ''); give(body, 'data-side', 'beside'); set(head, 'popovertarget', idOf(body, el.getRootNode()));
    } else if (!rail && is) {
      drop(body, 'popover', 'data-side'); unhang(body); drop(head, 'popovertarget');
      set(head, 'aria-expanded', !!kept.get(head));
    }
    if (rail) set(head, 'aria-expanded', isOpen(body)); else give(head, 'aria-expanded', false);
    // the links went away with the focus on one of them
    if (held && !isSeen(at)) head.focus({ preventScroll: true });
  }
}
/** A closed group that has the current page in it says so at its head. In the rail always, for the rail is all that stands there. */
function tell(el) {
  for (const [head, body] of groups(el)) {
    if (body.querySelector(NOW) && (isRail(el) || head.getAttribute('aria-expanded') !== 'true')) set(head, 'aria-current', 'true');
    else if (head.getAttribute('aria-current') === 'true') head.removeAttribute('aria-current');
  }
}
function draw(el, root = el.getRootNode()) {
  stand(el, root);
  const rail = isRail(el), button = named(el, 'rail');
  if (button) set(button, 'aria-expanded', !rail);
  names(el, rail);
  boxes(el, rail);
  tell(el);
}

const seen = new WeakSet();
let marks;
/** An app that draws its pages itself says with aria-current alone that another one is the current one, and with data-rail that the menu is a rail. */
function watch(el) {
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(NAV)))) if (one?.isConnected && !isControlled(one)) draw(one); });
  if (!seen.has(el)) { seen.add(el); marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current', RAIL] }); }
}
const navOf = e => e.target.matches?.(NAV) ? e.target : null;

define(PART, {
  sync(el, root) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, NAV)) if (one.dataset.side === media && !isControlled(one)) draw(one, root); }); }
    draw(el, root);
    watch(el);
    homes.set(el, root);
  },
  // the menu has gone and no other one has its id: its places are in the bar again
  gone(el) { const root = homes.get(el); if (root && !root.getElementById(el.id)) for (const one of besideOf(el, root)) one.removeAttribute(AWAY); },
  // a button of the menu that came after it
  opens(el, root) { for (const button of within(el, '[popovertarget]')) { const nav = root.getElementById(button.getAttribute('popovertarget')); if (nav?.matches(NAV) && !nav.contains(button) && !isControlled(nav)) stand(nav, root); } },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART);
      if (!el || e.button) return;
      const head = e.target.closest('[data-el="head"]'), body = head && named(head.closest('[data-el="group"]'), 'body');
      if (e.target.closest('[data-el="rail"]')) { const rail = !el.hasAttribute(RAIL); if (send(el, { rail })) el.toggleAttribute(RAIL, rail); }
      else if (e.target.closest('[data-el="close"]')) hide(el);
      // in the rail the browser opens the box of the group
      else if (body && !body.hasAttribute('popover')) { const open = head.getAttribute('aria-expanded') !== 'true'; if (send(body, { open }) && !isControlled(el)) { set(head, 'aria-expanded', open); tell(el); } }
      // a link goes to another place: what lies over the page is out of its way, also when the router of an app took the click
      else if (e.target.closest('a[href]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const box = e.target.closest(`${BODY}[popover]`); if (box) hide(box); else if (el.hasAttribute('popover')) hide(el); }
    },
    // the box of the group lies where the words of its head would stand
    partchange(e) { if (e.detail?.open && e.target.dataset.part === 'tooltip' && e.target.closest(`${NAV} [data-el="head"][aria-expanded="true"]`)) e.preventDefault(); },
    beforetoggle(e, root) {
      const el = navOf(e), open = e.newState === 'open';
      if (!el) return shared.beforetoggle(e, root);
      const go = send(el, { open });
      if (open && !go && !isControlled(el)) return e.preventDefault();
      if (!isControlled(el)) for (const button of openersOf(el, root)) set(button, 'aria-expanded', open);
    },
    toggle(e, root) {
      const el = navOf(e);
      if (!el) return shared.toggle(e, root);
      const on = isOpen(el), at = root.activeElement;
      if (e.newState === 'open' && on && !el.contains(at)) startOf(el)?.focus();
      // the browser loses the focus in a shadow root, and with a click beside the menu. One that a person took to another place stays there
      else if (e.newState === 'closed' && !on && (!at || at === document.body || el.contains(at)) && [null, document.body, root.host].includes(document.activeElement)) openersOf(el, root).find(isSeen)?.focus({ preventScroll: true });
    },
    // the focus goes on to the page: the menu would lie over the place that has it
    focusout(e, root) {
      shared.focusout(e, root);
      const el = partOf(e, PART), to = e.relatedTarget;
      if (to && el?.hasAttribute('popover') && isOpen(el) && !el.contains(to) && !openersOf(el, root).includes(to)) el.hidePopover();
    },
  },
});
