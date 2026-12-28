// Many tabs: a frame round the part `tabs`. What does not fit stands in the menu at the end of the row; the chosen tab is always in the row.
// The app writes a tab in the row, and the same one as an item of the menu, with the same value. The library makes no node, and an item of the menu clicks its tab, so the app hears one thing.
// The tabs are those of tabs.js: its roles, its arrows, its panels. A tab that is away is not seen and is still there: an arrow goes to it, and a screen reader counts it. Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/. The rule: parts/many-tabs.json.
import { all, chosen, define, isControlled, isOff, named, partOf, set } from './core.js';
import { boxOf, hide, isOpen } from './hang.js';
import './menu.js';
import './tabs.js';

const PART = 'many-tabs', FRAME = `[data-part="${PART}"]`, TAB = '[data-el="tab"]', STATE = 'aria-selected', AWAY = 'data-away', ASKS = 'data-asks';
const rowOf = el => el.querySelector('[data-part="tabs"]');
const menuOf = el => boxOf(named(el, 'more'), 'menu', el.getRootNode());
const valueOf = one => one.getAttribute('value') ?? one.dataset.value ?? null;
/** Tab -> its item in the menu. A tab with none stays in the row. */
const pairs = (el, menu) => { const items = all(menu, '[data-el="item"]'); return new Map(all(rowOf(el), TAB).flatMap(tab => { const value = valueOf(tab), item = value !== null && items.find(one => valueOf(one) === value); return item ? [[tab, item]] : []; })); };
const put = (one, name, on) => { if (one.hasAttribute(name) !== on) one.toggleAttribute(name, on); };

/** How far each tab reaches from the side where a line begins, with all of them in one row, and what is left for them. Read in one go, with nothing cut and nothing away. */
function measure(el, row, tabs, more) {
  const away = all(row, `[${AWAY}]`), gone = more.hasAttribute(AWAY);
  for (const tab of away) tab.removeAttribute(AWAY);
  more.removeAttribute(AWAY);
  el.toggleAttribute(ASKS, true);
  const s = getComputedStyle(el), rtl = s.direction === 'rtl', px = name => parseFloat(s[name]), r = el.getBoundingClientRect(), start = rtl ? r.right - px('borderRightWidth') - px('paddingRight') : r.left + px('borderLeftWidth') + px('paddingLeft');
  const span = one => { const b = one.getBoundingClientRect(); return rtl ? [start - b.right, start - b.left] : [b.left - start, b.right - start]; };
  const out = { room: r.width - ['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight'].reduce((sum, name) => sum + px(name), 0), spans: tabs.map(span), row: span(row)[1], end: span(more)[1] };
  el.toggleAttribute(ASKS, false);
  for (const tab of away) tab.setAttribute(AWAY, '');
  put(more, AWAY, gone);
  return out;
}
/** An item is off when its tab is. */
const same = pair => { for (const [tab, item] of pair) if (isOff(tab)) set(item, 'aria-disabled', true); else item.removeAttribute('aria-disabled'); };
/** Which tabs are in the row: as many of the first ones as there is room for, and always the chosen one and the one that has the focus. In one go, before the browser draws: nobody sees a step of it. */
function fit(el) {
  const row = rowOf(el), more = named(el, 'more'), menu = row && menuOf(el);
  if (!menu || isControlled(el) || !el.getClientRects().length) return;
  put(el, 'data-row', true); // from now on it is one row: with no script it is as many as it needs
  const pair = pairs(el, menu), every = all(row, TAB), tabs = every.filter(tab => !tab.hidden), at = el.getRootNode().activeElement, on = chosen(tabs, STATE), { room, spans, row: long, end } = measure(el, row, tabs, more);
  const stays = tabs.map(tab => tab === on || tab === at || !pair.has(tab)), left = room - (end - spans.at(-1)?.[1]); // for the tabs, beside the button
  let first = tabs.length;
  if (long > room + .02) {
    const needs = n => (n ? spans[n - 1][1] : 0) + spans.reduce((sum, [, to], i) => i >= n && stays[i] ? sum + to - (i ? spans[i - 1][1] : 0) : sum, 0);
    for (first--; first > 0 && needs(first) > left + .02;) first--;
  }
  const was = every.map(tab => tab.hasAttribute(AWAY));
  tabs.forEach((tab, i) => put(tab, AWAY, i >= first && !stays[i]));
  const some = tabs.some(tab => tab.hasAttribute(AWAY));
  // what is in an open menu changes under the hand: it closes
  if (isOpen(menu) && every.some((tab, i) => tab.hasAttribute(AWAY) !== was[i])) hide(menu);
  for (const [tab, item] of pair) {
    const off = tab.hidden || !tab.hasAttribute(AWAY);
    if (item.hidden !== off) item.hidden = off;
  }
  same(pair);
  const held = more === el.getRootNode().activeElement;
  put(more, AWAY, !some);
  // the button had the focus and is not needed any more: the focus stays with the tabs
  if (held && !some) on?.focus({ preventScroll: true });
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
/** A new width of the row, or of a tab in it: a face that comes in, the dense size. In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(FRAME)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  for (const one of [el, ...all(el, `${TAB}, [data-el="more"]`)]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { fit(el); watch(el); },
  on: {
    // an app that keeps the choice for itself lets an arrow go to a tab that is away: who has the focus is seen
    focusin(e) { const el = partOf(e, PART); if (el && e.target.closest(`[data-part="tabs"] [${AWAY}]`)) fit(el); },
    // the app may have turned a tab off, and nothing told of it
    beforetoggle(e) { const menu = e.target, el = menu.parentElement?.closest(FRAME); if (el && e.newState === 'open' && !isControlled(el) && menuOf(el) === menu) same(pairs(el, menu)); },
    // an item of the menu stands for a tab: the tab is clicked, comes into the row, and has the focus
    partchange(e, root) {
      const menu = e.target, el = menu.parentElement?.closest(FRAME), item = e.detail?.item;
      if (!el || !item || e.defaultPrevented || menu.dataset.part !== 'menu' || !menu.isConnected || menuOf(el) !== menu) return;
      const tab = [...pairs(el, menu)].find(([, one]) => one === item)?.[0];
      if (!tab) return;
      e.preventDefault();
      if (isOff(tab)) return;
      const { id } = el, value = valueOf(tab);
      tab.click();
      // the app may have drawn the tabs again, or all of the part: then it is the new tab with this value
      const now = el.isConnected ? el : id && root.getElementById(id), there = now && all(rowOf(now), TAB).find(one => valueOf(one) === value);
      if (there?.getAttribute(STATE) !== 'true') return; // the app said no, or says it later
      if (!isControlled(now)) fit(now);
      there.focus({ preventScroll: true });
    },
  },
});
