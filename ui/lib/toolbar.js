// Toolbar: the tools that a person needs often, in one row and with one stop of the Tab key. What does not fit goes into the menu at its end, and comes back when there is room.
// The app writes a tool in the row, and the same one as an item of the menu, with the same value: one of the two is shown. The library makes no node, and an item of the menu clicks its tool, so the app hears one thing.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/, read on 2026-12-27. The rule: parts/toolbar.json. The menu is menu.js.
import { all, define, give, isControlled, isOff, named, partOf, set } from './core.js';
import { boxOf, hide, isOpen } from './hang.js';
import './menu.js';

const PART = 'toolbar', BAR = `[data-part="${PART}"]`, TOOL = '[data-el="tool"]', MORE = '[data-el="more"]', LINE = '[data-el="line"]', STOP = `${TOOL}, ${MORE}`, ITEM = '[data-el="item"]', AWAY = 'data-away';
// what stands in the row, and not in a box that one of its buttons opens
const inRow = (el, selector) => all(el, selector).filter(one => { const box = one.closest('[popover]'); return !box || !el.contains(box); });
const isAway = one => one.hasAttribute(AWAY);
const valueOf = one => one.getAttribute('value') ?? one.dataset.value ?? null;
const menuOf = el => boxOf(named(el, 'more'), 'menu', el.getRootNode());
const inMenu = (menu, selector) => all(menu, selector).filter(one => one.closest('[data-part="menu"]') === menu);
/** Tool -> its item in the menu. A tool with none stays in the row, and so does one that opens a menu while its item has no level below. */
const pairs = (el, menu) => new Map(inRow(el, TOOL).flatMap(tool => {
  const value = valueOf(tool), item = value !== null && inMenu(menu, ITEM).find(one => valueOf(one) === value);
  return item && (!tool.hasAttribute('popovertarget') || item.hasAttribute('popovertarget')) ? [[tool, item]] : [];
}));
const put = (one, away) => { if (isAway(one) !== away) one.toggleAttribute(AWAY, away); };
/** A line stands between two groups that are there: not at an end, and not beside another line. off(line, on): writes it, one time for each. */
function lines(list, shown, off) {
  const stay = new Set();
  let line = null, before = false;
  for (const one of list) {
    if (one.matches(LINE)) { if (before) { line = one; before = false; } } else if (shown(one)) { if (line) stay.add(line); line = null; before = true; }
  }
  for (const one of list) if (one.matches(LINE)) off(one, !stay.has(one));
}
/** Does something in the row stand out of it? */
function isOver(el) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = name => parseFloat(s[name]), left = r.left + px('borderLeftWidth') + px('paddingLeft'), right = r.right - px('borderRightWidth') - px('paddingRight');
  return [...el.children].some(one => {
    if (one.hasAttribute('popover') || !one.getClientRects().length || /absolute|fixed/.test(getComputedStyle(one).position)) return false;
    const { left: a, right: b } = one.getBoundingClientRect();
    return a < left - .5 || b > right + .5;
  });
}
/** What an item says is what its tool says. */
function same(el, menu = menuOf(el)) {
  if (menu) for (const [tool, item] of pairs(el, menu)) {
    if (isOff(tool)) set(item, 'aria-disabled', true); else item.removeAttribute('aria-disabled');
    if (tool.hasAttribute('aria-pressed')) set(item, 'aria-checked', tool.getAttribute('aria-pressed'));
  }
}
/** Which tools are in the row. All of it in one go, before the browser draws: nobody sees a step of it. */
function fit(el) {
  const menu = menuOf(el), more = named(el, 'more');
  if (isControlled(el)) return;
  if (!menu || !el.getClientRects().length) return stop(el);
  el.toggleAttribute('data-row', true); // from now on it is one row: with no script it is as many as it needs
  const root = el.getRootNode(), at = root.activeElement, held = !!at && at !== el && el.contains(at), pair = pairs(el, menu), row = inRow(el, `${STOP}, ${LINE}`), tools = row.filter(one => one.matches(TOOL)), was = tools.map(isAway);
  const there = one => !isAway(one) && one.getClientRects().length > 0, off = (one, on) => { if (one.hidden !== on) one.hidden = on; }, tidy = () => lines(row.filter(one => !one.matches(MORE)), there, put);
  // an item with no tool in the row is always in the menu, so its button is always there
  const always = inMenu(menu, ITEM).some(item => ![...pair.values()].includes(item) && !item.hidden);
  for (const tool of tools) put(tool, false);
  tidy();
  // first with no button for the rest. It takes no room, and is not taken away: it can have the focus
  const position = more.style.position;
  if (!always) more.style.position = 'absolute';
  const whole = !always && !isOver(el);
  more.style.position = position;
  put(more, whole);
  if (!whole) for (const tool of tools.filter(one => pair.has(one) && there(one)).reverse()) { if (!isOver(el)) break; put(tool, true); tidy(); }
  const changed = tools.some((tool, i) => isAway(tool) !== was[i]);
  // what is in an open menu changes under the hand: it closes
  if (changed && isOpen(menu)) hide(menu);
  for (const [tool, item] of pair) off(item, !isAway(tool));
  lines(inMenu(menu, `${ITEM}, ${LINE}`), one => !one.hidden, off);
  stop(el);
  // the tool that had the focus is in the menu now, or the button of the menu went: the focus stays in the row
  const now = root.activeElement;
  if (held && (!now || !el.contains(now) || now.closest(`[${AWAY}]`) || now.closest('[popover]:not(:popover-open)'))) (isAway(more) ? free(el).filter(one => one !== more).at(-1) : more)?.focus({ preventScroll: true });
}
/** What a key can reach. The app may hide a tool with `hidden` or with a style; in a row that nobody sees now nothing is said of the styles. */
const free = el => { const shown = el.getClientRects().length > 0; return inRow(el, STOP).filter(one => !one.hidden && !isAway(one) && !one.disabled && (!shown || one.getClientRects().length > 0)); };
/** One stop of the Tab key: the tool that had the focus last, or the first that is not off. A tool in the menu, which its item clicks, is none. */
function stop(el, on) {
  const list = free(el), to = list.includes(on) ? on : list.find(one => one.getAttribute('tabindex') === '0') ?? list.find(one => !isOff(one)) ?? list[0];
  for (const one of inRow(el, STOP)) set(one, 'tabindex', one === to ? 0 : -1);
}

const seen = new WeakSet(), waits = new Set();
let sizes, asked = 0;
/** A new width of the row, or of a tool in it: a face that comes in, the dense size. In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(BAR)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(asked);
    asked = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  for (const one of [el, ...inRow(el, STOP)]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}
const stopOf = e => { const el = partOf(e, PART), one = el && e.target.closest(STOP); return one && inRow(el, STOP).includes(one) ? [el, one] : []; };
const last = e => { const [el, one] = stopOf(e); if (el && !isControlled(el)) stop(el, one); };

define(PART, {
  sync(el) {
    give(el, 'role', 'toolbar');
    for (const line of inRow(el, 'hr')) give(line, 'aria-orientation', 'vertical');
    same(el);
    fit(el);
    stop(el);
    watch(el);
  },
  on: {
    focusin: last,
    click: last, // some browsers give a button no focus when a mouse clicks it
    keydown(e) {
      const [el, one] = stopOf(e);
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing || e.target.matches('input, select, textarea')) return;
      const list = free(el), n = list.length, at = list.indexOf(one), ahead = getComputedStyle(el).direction === 'rtl' ? -1 : 1, to = { ArrowRight: at + ahead, ArrowLeft: at - ahead, Home: 0, End: n - 1 }[e.key];
      if (to === undefined || at < 0) return;
      e.preventDefault();
      list[(to + n) % n].focus();
    },
    // the app may have turned a tool off, and nothing told of it
    beforetoggle(e) { const el = e.target.closest?.(BAR); if (el && e.newState === 'open' && !isControlled(el) && menuOf(el) === e.target) same(el, e.target); },
    // an item that stands for a tool: the tool is clicked, and the item then says what the tool says
    partchange(e) {
      const el = e.target.parentElement?.closest(BAR), item = e.detail?.item;
      if (!el || !item || e.defaultPrevented || menuOf(el) !== e.target) return;
      const tool = [...pairs(el, e.target)].find(([, one]) => one === item)?.[0];
      if (!tool) return;
      e.preventDefault();
      if (!isOff(tool)) tool.click();
      if (!isControlled(el)) same(el, e.target);
    },
  },
});
