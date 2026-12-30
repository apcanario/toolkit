'use strict';
{
const $core = (() => {
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'aria-busy', 'hidden', 'min', 'max', 'data-text', 'data-at', 'data-count', 'data-is', 'data-controlled', 'src'];
let ids = 0;

function define(name, part) { PARTS.set(name, part); }

const all = (el, selector) => [...el.querySelectorAll(selector)];
const within = (el, selector) => [...el.matches?.(selector) ? [el] : [], ...all(el, selector)];
const named = (el, name) => el.querySelector(`[data-el="${name}"]`);
const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
const partOf = (e, name) => e.target.closest?.(`[data-part="${name}"]`);
const idOf = (el, root) => { while (!el.id) { const id = `part-${++ids}`; if (!root.getElementById(id)) el.id = id; } return el.id; };
const isSeen = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && !el.closest('details:not([open]) > :not(summary)');
const holdTop = (box, top = box.scrollTop) => { setTimeout(() => setTimeout(() => { if (box.scrollTop !== top) box.scrollTop = top; })); };
const is = (el, name) => el.getAttribute(name) === 'true';
const isOff = el => el.disabled || is(el, 'aria-disabled');
const isControlled = el => el.hasAttribute('data-controlled');
const send = (el, detail) => el.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail })) && !isControlled(el);
const write = (el, text) => {
  const node = [...el?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
function turn(el, state) {
  if (!el || isOff(el)) return;
  const on = !is(el, state);
  if (send(el, { on })) set(el, state, on);
}

function redrawn(el, item, id, root, focused, find) {
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (now === el && el.contains(item)) return false;
  if (now) {
    sync(now);
    if (focused && (!root.activeElement || root.activeElement === document.body)) find(now)?.focus();
  }
  return true;
}

const free = item => !isOff(item) && !item.hidden;
const chosen = (items, state) => items.find(i => is(i, state));
function rove(items, on) {
  const stop = on && free(on) ? on : items.find(free);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
}
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
function pick(group, item, root, { items, state, many = false }) {
  if (isOff(item) || (!many && is(item, state))) return;
  const value = valueOf(item), on = !many || !is(item, state), focused = item === root.activeElement, id = group.id, go = send(group, { value, on, item });
  if (redrawn(group, item, id, root, focused, now => all(now, items).find(i => valueOf(i) === value)) || !go) return;
  if (many) set(item, state, on);
  else for (const other of all(group, items)) set(other, state, other === item);
  sync(group);
}
function arrows(e, group, root, kind) {
  const item = e.target.closest?.(kind.items);
  if (!item || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = all(group, kind.items).filter(free), at = list.indexOf(item), next = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
  const to = { ArrowRight: at + next, ArrowLeft: at - next, Home: 0, End: list.length - 1, ...kind.upDown && { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  goal.focus();
  if (!kind.many) pick(group, goal, root, kind);
}

const owed = new Set();
const pay = one => { if (owed.delete(one) && !one.e.defaultPrevented) one.run(); };
function afterReset(e, run) { const one = { e, run }; owed.add(one); setTimeout(resetDone); }
const resetDone = () => { for (const one of owed) if (!one.e.eventPhase) pay(one); };

const ASKED = new WeakMap(), waits = new Set();
let art, coming;
function asked(root) {
  const at = root.documentElement ?? root.querySelector?.('[data-place]'), names = at && getComputedStyle(at).getPropertyValue('--a-art').trim();
  if (at) ASKED.set(root, names === 'none' ? '' : names);
}
function adorn(el, root) {
  if (!ASKED.has(root)) asked(root);
  const names = ASKED.get(root);
  if (art) art.adorn(el, names);
  else if (names) {
    waits.add(root);
    coming ??= import('./art.js').then(file => { art = file; for (const one of waits) for (const el of all(one, EACH)) adorn(el, one); waits.clear(); }, error => { console.error(error); coming = undefined; }); // it did not come: the next look at a part asks again
  }
}

const look = (el, root) => { adorn(el, root); const part = PARTS.get(el.dataset.part); part?.strokes?.(el); if (!isControlled(el)) part?.sync?.(el, root); };
function sync(el) {
  resetDone();
  const root = el.getRootNode();
  if (el === root) asked(root);
  for (const one of within(el, EACH)) look(one, root);
  for (const part of PARTS.values()) part.opens?.(el, root);
}

function turned(e) {
  const at = e.target, back = e.key === 'ArrowRight';
  if (!back && e.key !== 'ArrowLeft' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !at.matches?.('input:is([type="range"], [type="radio"])') || getComputedStyle(at).direction !== 'rtl' || getComputedStyle(at).writingMode !== 'horizontal-tb') return; // one that stands upright has its least value below with rtl
  if (at.type === 'radio') {
    const list = all(at.getRootNode(), 'input[type="radio"]').filter(one => one === at || one.name && one.name === at.name && one.form === at.form && !one.matches(':disabled') && isSeen(one)), to = list[(list.indexOf(at) + (back ? -1 : 1) + list.length) % list.length];
    e.preventDefault();
    if (to !== at) { to.focus(); to.click(); }
    return;
  }
  if (at.step === 'any') return;
  e.preventDefault();
  const was = at.value;
  if (back) at.stepDown(); else at.stepUp();
  if (at.value !== was) for (const type of ['input', 'change']) at.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController(), { signal } = off;
  for (const type of new Set([...PARTS.values()].flatMap(part => Object.keys(part.on ?? {})))) root.addEventListener(type, resetDone, { signal, capture: true });
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    root.addEventListener(type, e => handler(e, root), { signal, capture: ['close', 'cancel', 'invalid', 'submit', 'beforetoggle', 'toggle', 'load', 'error'].includes(type) });
  }
  root.addEventListener('keydown', turned, { signal });
  sync(root);
  root.addEventListener('reset', /** @param {any} e */ ({ target }) => setTimeout(() => { if (target.isConnected) sync(target); }), { signal });
  addEventListener('pageshow', () => sync(root), { signal });
  const seen = new MutationObserver(records => {
    resetDone();
    const added = new Set(), changed = new Set();
    const round = el => { for (let up = el?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up); };
    const spoken = out => { if (out) round(root.getElementById(out.getAttribute('for'))); };
    for (const r of records) {
      if (ASKED.get(root) && ((r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest('[data-art]') || r.addedNodes.length && [...r.addedNodes].every(node => /** @type {any} */ (node).hasAttribute?.('data-art')))) continue;
      const at = /** @type {any} */ (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      round(at);
      spoken(at?.closest('output[for]'));
      for (const node of r.removedNodes) if (node.nodeType === 1) for (const el of within(node, EACH)) if (!el.isConnected) { art?.unart(el); PARTS.get(el.dataset.part)?.gone?.(el); }
      for (const node of r.addedNodes) if (node.nodeType === 1) { added.add(node); within(node, 'output[for]').forEach(spoken); }
    }
    const inAdded = el => !!el && (added.has(el) || inAdded(el.parentElement));
    for (const el of added) if (el.isConnected && !inAdded(el.parentElement)) sync(el);
    for (const el of changed) if (el.isConnected && !inAdded(el)) look(el, root);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
  return () => { off.abort(); seen.disconnect(); waits.delete(root); if (art) for (const el of all(root, EACH)) art.unart(el); roots.delete(root); };
}
return { define, all, within, named, set, give, partOf, idOf, isSeen, holdTop, isOff, isControlled, send, write, turn, redrawn, chosen, rove, pick, arrows, afterReset, resetDone, sync, mount };
})();
const $entry = (() => {
const { afterReset, all, give, idOf, isControlled, named, partOf, send, set } = $core;

const outside = (form, selector) => form.localName !== 'form' ? [] : [...Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form)].filter(one => !form.contains(one)).map(one => one.closest(selector)).filter(Boolean);

function withSets(selector, again) {
  const watched = new WeakSet();
  return el => { for (let set = el.parentElement?.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) {
    if (watched.has(set)) continue;
    const here = set;
    watched.add(here);
    new MutationObserver(() => all(here, selector).forEach(again)).observe(here, { attributeFilter: ['disabled'] });
  } };
}

const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

const entry = name => ({
  sync(el, root) {
    const input = named(el, 'input'), label = named(el, 'label'), error = named(el, 'error');
    if (!input) return;
    if (label?.localName === 'label' && !label.contains(input)) give(label, 'for', idOf(input, root));
    const wrong = !!error && !error.hidden && error.textContent.trim() !== '';
    if (error) give(error, 'role', 'alert');
    const own = [named(el, 'hint'), error].filter(Boolean).map(x => idOf(x, root)), others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && !own.includes(id));
    const ids = [...others, ...own.filter(id => { const x = root.getElementById(id); return x && !x.hidden && x.textContent.trim(); })].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
    if (error) set(input, 'aria-invalid', wrong);
  },
  on: {
    input(e) { judge(partOf(e, name), false); },
    change(e) { judge(partOf(e, name), true); },
    invalid(e) { judge(partOf(e, name), true); },
    reset(e) { const { target } = e; afterReset(e, () => { const mine = `[data-part="${name}"]`; for (const el of [...all(target, mine), ...outside(target, mine)]) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});
return { outside, withSets, judge, entry };
})();
const $hang = (() => {
const { all, isControlled, send, set } = $core;

const GAP = 4, EDGE = 8, OPEN = ':popover-open'; // px: between the button and the box, and from the box to the edge of the window
const hung = new WeakMap(); // box -> what ends its hold
const used = new WeakMap(); // box -> what it was opened at: the focus goes back to there
const pressed = new WeakMap(); // box -> the one of its buttons that opened it
const given = new WeakSet(); // the boxes that hide() has closed: the focus is back already, and the browser tells of it later
const alone = new WeakSet(); // the boxes that had one button when they opened: the next one that is alone is that one, whatever its value
const open = []; // the boxes that are open, the last one on top: { box, close }

const openersOf = (box, root) => all(root, `[popovertarget="${CSS.escape(box.id)}"]`).filter(button => box.id && !box.contains(button));
const kindOf = name => name.startsWith('[') ? name : `[data-part="${name}"]`;
const boxOf = (button, name, root) => { const box = button && root.getElementById(button.getAttribute('popovertarget')); return box?.matches(kindOf(name)) && !box.contains(button) ? box : null; };
const isOpen = box => box.matches(OPEN);

const PAIR = '[data-part="split-button"]';
const holderOf = (box, at) => { const pair = box.matches(`${PAIR} > [data-part="menu"]`) && box.parentElement; return pair && at.nodeType === 1 && pair.contains(at) ? pair : at; };
const above = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
function inView(at) {
  let { left, top, right, bottom } = at.getBoundingClientRect();
  const cut = r => { left = Math.max(left, r.left); top = Math.max(top, r.top); right = Math.min(right, r.right); bottom = Math.min(bottom, r.bottom); };
  const { clientWidth, clientHeight } = document.documentElement;
  cut({ left: 0, top: 0, right: clientWidth, bottom: clientHeight });
  const point = at.nodeType !== 1;
  for (let el = point ? at.of : at, on = true, out = false; on && el; el = above(el)) {
    const s = getComputedStyle(el);
    if (out && s.position === 'static' && s.transform === 'none' && s.translate === 'none' && s.scale === 'none' && s.rotate === 'none' && s.filter === 'none' && !/paint|layout|strict|content/.test(s.contain)) continue;
    out = s.position === 'absolute';
    if (el !== at && el !== document.body && el !== document.documentElement && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) cut(el.getBoundingClientRect());
    on = s.position !== 'fixed'; // what is over the page is fixed too
  }
  return point ? right >= left && bottom >= top : right > left && bottom > top;
}

const own = new WeakMap(); // box -> its own size, with no limit but the window
function measure(box, put) {
  const scrolled = [box, ...all(box, '*')].filter(el => el.scrollTop || el.scrollLeft).map(el => [el, el.scrollTop, el.scrollLeft]);
  put('--hang-high', 'none');
  own.set(box, [box.offsetWidth, box.offsetHeight]);
  return () => { for (const [el, top, left] of scrolled) { if (el.scrollTop !== top) el.scrollTop = top; if (el.scrollLeft !== left) el.scrollLeft = left; } };
}
function place(box, at, anew = true) {
  const r = holderOf(box, at).getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement, rtl = getComputedStyle(at.nodeType === 1 ? at : box).direction === 'rtl';
  const fits = { over: r.top - GAP - EDGE, under: high - EDGE - r.bottom - GAP, left: r.left - GAP - EDGE, right: wide - EDGE - r.right - GAP };
  const put = (name, value) => { if (box.style.getPropertyValue(name) !== value) box.style.setProperty(name, value); };
  put('--hang-wide', `${Math.max(0, wide - 2 * EDGE)}px`);
  put('--hang-at', `${r.width}px`); // for a box that is as wide as what it hangs on
  const restore = anew || !own.has(box) ? measure(box, put) : null, [w, h] = own.get(box), [ahead, back] = rtl ? ['left', 'right'] : ['right', 'left'];
  const beside = box.dataset.side === 'beside' ? fits[ahead] >= w ? ahead : fits[back] >= w ? back : null : null;
  const [first, other] = box.dataset.side === 'over' ? ['over', 'under'] : ['under', 'over'], side = beside ?? (fits[first] >= h || fits[first] >= fits[other] ? first : other);
  const most = Math.max(0, beside ? high - 2 * EDGE : fits[side]), tall = Math.min(h, most);
  const keep = (v, size, room) => Math.round(Math.max(EDGE, Math.min(v, room - EDGE - size)));
  put('--hang-high', `${Math.floor(most)}px`);
  put('left', `${keep(side === 'left' ? r.left - GAP - w : side === 'right' ? r.right + GAP : rtl !== (at.nodeType === 1 && box.dataset.from === 'end') ? r.right - w : r.left, w, wide)}px`);
  put('top', `${keep(side === 'over' ? r.top - GAP - tall : side === 'under' ? r.bottom + GAP : r.top, tall, high)}px`);
  restore?.();
  set(box, 'data-hangs', side);
}

const usedBy = box => pressed.get(box) ?? used.get(box);
const press = (box, button) => { used.set(box, button); pressed.set(box, button); };
function drawn(old, all) {
  const value = old.getAttribute('value'), same = all.filter(button => value !== null ? button.getAttribute('value') === value : !button.hasAttribute('value'));
  return (old.id && all.find(button => button.id === old.id)) || (same.length === 1 ? same[0] : null);
}
const tell = (box, root, on) => { if (isControlled(box)) return; const all = openersOf(box, root), one = pressed.get(box); for (const button of all) set(button, 'aria-expanded', on && (button === one || !all.includes(one))); };
function hang(box, at, close = () => hide(box)) {
  hung.get(box)?.();
  const off = new AbortController();
  const isEl = at.nodeType === 1, home = (isEl ? at : box).getRootNode();
  let asked = 0, looked = 0, last = '';
  const stop = () => { off.abort(); sizes.disconnect(); cancelAnimationFrame(asked); cancelAnimationFrame(looked); hung.delete(box); leave(box); };
  const again = (anew = true) => {
    if (!box.isConnected) { tell(box, home, false); return stop(); }
    if (!isOpen(box)) return stop();
    const old = pressed.get(box);
    if (old && !old.isConnected) {
      const all = openersOf(box, home), now = alone.has(box) && all.length === 1 ? all[0] : drawn(old, all), held = used.get(box);
      if (!now) return close();
      pressed.set(box, now);
      if (!held || held.nodeType === 1 && !held.isConnected) used.set(box, now);
      if (isEl && !at.isConnected) at = now;
      tell(box, home, true);
    }
    if (inView(at)) place(box, at, anew); else close();
  };
  const look = () => { looked = requestAnimationFrame(look); const r = holderOf(box, at).getBoundingClientRect(), now = [r.x, r.y, r.width, r.height, at.isConnected, pressed.get(box)?.isConnected, box.isConnected].join(); if (now !== last) { const first = !last; last = now; if (!first) again(false); } };
  const sizes = new ResizeObserver(() => { cancelAnimationFrame(asked); asked = requestAnimationFrame(() => again()); });
  hung.set(box, stop);
  enter(box, close);
  addEventListener('resize', () => again(), { signal: off.signal });
  box.addEventListener('beforetoggle', e => { if (e.target === box && e.newState === 'closed') stop(); }, { signal: off.signal });
  sizes.observe(box);
  place(box, at);
  look();
  return stop;
}
const leave = box => { const i = open.findIndex(one => one.box === box); if (i >= 0) open.splice(i, 1); if (!open.length) document.removeEventListener('keydown', escape, true); };
function enter(box, close) { leave(box); open.push({ box, close }); document.addEventListener('keydown', escape, true); }
function escape(e) {
  while (open.length && !isOpen(open.at(-1).box)) leave(open.at(-1).box);
  const top = open.at(-1);
  if (e.key !== 'Escape' || e.isComposing || !top || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  top.close();
}

function show(box, at) {
  if (at) used.set(box, at);
  if (at && !isOpen(box)) { if (at.nodeType === 1 && openersOf(box, box.getRootNode()).includes(at)) pressed.set(box, at); else pressed.delete(box); }
  if (!isOpen(box)) box.showPopover(at?.nodeType === 1 ? { source: at } : {});
  if (!isOpen(box)) return false;
  if (!hung.has(box)) hold(box, box.getRootNode());
  return true;
}
function hide(box) {
  if (!isOpen(box)) return;
  box.hidePopover();
  back(box);
  given.add(box);
}
const openerOf = (box, root) => { const at = used.get(box); return at && (at.nodeType !== 1 || at.isConnected) ? at : openersOf(box, root)[0]; };
function hold(box, root) {
  const all = openersOf(box, root);
  if (pressed.get(box)?.isConnected === false) pressed.delete(box);
  const at = openerOf(box, root);
  if (!pressed.has(box) && all.includes(at)) pressed.set(box, at);
  if (all.length === 1) alone.add(box); else alone.delete(box);
  if (at) hang(box, at);
}
function back(box) {
  const root = box.getRootNode(), at = root.activeElement, opener = openerOf(box, root);
  if ((!at || at === document.body || box.contains(at)) && (root.nodeType !== 9 || !document.activeElement || document.activeElement === document.body || box.contains(document.activeElement))) opener?.focus?.({ preventScroll: true });
}

const holds = (box, el) => box.contains(el) || open.some(one => one.box !== box && one.box.contains(el) && used.get(one.box)?.nodeType === 1 && box.contains(used.get(one.box)));
const listens = (name, refuses = () => false, more = _ => ({})) => ({
  click(e, root) { const button = e.target.closest?.('[popovertarget]'), box = boxOf(button, name, root); if (box) press(box, button); },
  beforetoggle(e, root) {
    const box = e.target, on = e.newState === 'open';
    if (!box.matches?.(kindOf(name)) || on && isOpen(box)) return;
    if (on && refuses(box)) return e.preventDefault();
    const go = send(box, { open: on, ...more(box) });
    if (on && !go && !isControlled(box)) return e.preventDefault();
    tell(box, root, on);
    if (on) { given.delete(box); enter(box, () => hide(box)); }
    if (on) requestAnimationFrame(() => { if (box.isConnected && isOpen(box) && !hung.has(box)) hold(box, root); });
    else { hung.get(box)?.(); leave(box); }
  },
  toggle(e) { if (e.target.matches?.(kindOf(name)) && e.newState === 'closed' && !isOpen(e.target) && !given.delete(e.target)) back(e.target); },
  focusout(e, root) {
    const to = e.relatedTarget;
    if (!to) return;
    for (let box = e.target.closest?.(kindOf(name)); box; box = box.parentElement?.closest(kindOf(name))) if (isOpen(box) && !holds(box, to) && !openersOf(box, root).includes(to)) box.hidePopover();
  },
});
return { openersOf, boxOf, isOpen, place, usedBy, hang, show, hide, listens };
})();
const $skip = (() => {
const { give } = $core;

function skip(e, link) {
  const [page, id] = link?.getAttribute('href')?.split('#') ?? [], root = link?.getRootNode();
  if (!id || page && link.href.split('#')[0] !== location.href.split('#')[0]) return;
  let goal = root.getElementById(id);
  try { goal ??= root.getElementById(decodeURIComponent(id)); } catch { /* a % that stands for itself */ }
  if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
  goal.scrollIntoView({ block: 'start' });
}
return { skip };
})();
const $button = (() => {
const { define, partOf, turn } = $core;

define('button', {
  on: { click(e) { const el = partOf(e, 'button'); if (el?.hasAttribute('aria-pressed')) turn(el, 'aria-pressed'); } },
});
return {  };
})();
const $tabs = (() => {
const { all, arrows, chosen, define, give, idOf, isControlled, isOff, partOf, pick, rove, set, sync } = $core;

const KIND = { items: '[data-el="tab"]', state: 'aria-selected' };
const panelOf = (tab, root) => root.getElementById(tab.getAttribute('aria-controls') ?? '');

define('tabs', {
  sync(el, root) {
    const tabs = all(el, KIND.items), on = chosen(tabs, KIND.state) ?? tabs.find(t => !isOff(t) && !t.hidden), panels = new Map();
    give(el, 'role', 'tablist');
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, KIND.state, tab === on);
      const panel = panelOf(tab, root);
      if (panel && (tab === on || !panels.has(panel))) panels.set(panel, tab);
    }
    rove(tabs, on);
    for (const [panel, tab] of panels) {
      give(panel, 'role', 'tabpanel');
      set(panel, 'aria-labelledby', idOf(tab, root));
      if (panel.hidden !== (tab !== on)) panel.hidden = tab !== on;
    }
  },
  opens(el, root) {
    if (!root.querySelectorAll || el === root) return;
    for (const bar of all(root, '[data-part="tabs"]')) if (!isControlled(bar) && !el.contains(bar) && all(bar, KIND.items).some(tab => { const panel = panelOf(tab, root); return panel && el.contains(panel) && !panel.hasAttribute('aria-labelledby'); })) sync(bar);
  },
  on: {
    click(e, root) { const el = partOf(e, 'tabs'), item = el && e.target.closest(KIND.items); if (item) pick(el, item, root, KIND); },
    keydown(e, root) { const el = partOf(e, 'tabs'); if (el) arrows(e, el, root, KIND); },
  },
});
return {  };
})();
const $disclosure = (() => {
const { all, define, give, idOf, isOff, partOf, send, set } = $core;

const folds = new WeakMap(); // the fold that a details waits for

const elementOf = (el, name) => all(el, `[data-el="${name}"]`).find(x => x.parentElement.closest('[data-part]') === el);
const isOpen = button => button.getAttribute('aria-expanded') === 'true';
function sync(el, root) {
  const button = el.localName !== 'details' && elementOf(el, 'head'), body = button && elementOf(el, 'body');
  if (!body) return;
  give(button, 'aria-expanded', false);
  give(button, 'aria-controls', idOf(body, root));
  body.inert = !isOpen(button);
  el.toggleAttribute('data-open', isOpen(button));
}

define('disclosure', {
  sync,
  on: {
    click(e, root) {
      const head = e.defaultPrevented ? null : e.target.closest?.('[data-el="head"]'), part = head && partOf(e, 'disclosure');
      if (part && part.localName !== 'details' && elementOf(part, 'head') === head) {
        const open = !isOpen(head);
        if (!isOff(head) && send(part, { open })) { set(head, 'aria-expanded', open); sync(part, root); }
        return;
      }
      const summary = e.target.closest?.('summary'), el = summary?.parentElement;
      if (!el || el !== partOf(e, 'disclosure') || e.defaultPrevented) return;
      const own = e.target.closest('a[href], button, input, select, textarea');
      if (own && summary.contains(own)) return;
      const fold = { open: !el.open || folds.has(el) };
      if (!send(el, fold)) return e.preventDefault();
      folds.delete(el);
      if (fold.open ? el.open : fold.until) e.preventDefault();
      if (fold.open || !fold.until) return;
      folds.set(el, fold);
      const end = () => { if (folds.get(el) === fold) { folds.delete(el); el.open = false; } };
      Promise.resolve(fold.until).then(end, end);
    },
  },
});
return {  };
})();
const $field = (() => {
const { define } = $core;
const { entry } = $entry;

define('field', entry('field'));
return {  };
})();
const $tooltip = (() => {
const { define, give, isControlled, send } = $core;
const { hang, isOpen } = $hang;

const WAIT = 500, LEAVE = 200, WARM = 400; // ms: the mouse rests this long, has this long for the way to the words, and the next control answers at once so long after one was read
let now = null, next, end, warm = -Infinity, pressed = null, hand = null; // now: { el, at, stop }. hand: the control that a pointer took last, until a key is pressed

function of(e, root) {
  for (let at = e.target.closest?.('[aria-describedby], [aria-labelledby]'); at; at = at.parentElement?.closest('[aria-describedby], [aria-labelledby]'))
    for (const id of `${at.getAttribute('aria-describedby') ?? ''} ${at.getAttribute('aria-labelledby') ?? ''}`.split(/\s+/).filter(Boolean)) { const el = root.getElementById(id); if (el?.dataset.part === 'tooltip') return { el, at }; }
  return null;
}
const same = one => one && now?.at === one.at;
function show(el, at) {
  clearTimeout(next); clearTimeout(end);
  if (now?.el === el && now.at === at) return;
  close();
  if (!at.isConnected || !el.isConnected || !send(el, { open: true }) && !isControlled(el)) return;
  el.showPopover();
  now = { el, at };
  now.stop = hang(el, at, close);
}
function close() {
  clearTimeout(next); clearTimeout(end);
  if (!now) return;
  const { el, stop } = now;
  now = null;
  stop?.();
  warm = performance.now();
  if (!el.isConnected || !isOpen(el)) return;
  send(el, { open: false });
  el.hidePopover();
}
const inWords = (e, to = e.target) => !!now && to?.nodeType === 1 && now.el.contains(to);

define('tooltip', {
  sync(el) { give(el, 'role', 'tooltip'); },
  on: {
    pointerover(e, root) {
      if (e.pointerType === 'touch') return;
      const one = of(e, root);
      if (inWords(e) || same(one)) return clearTimeout(end);
      if (!one || one.at === pressed || !one.el.hasAttribute('popover')) return;
      clearTimeout(next);
      next = setTimeout(show, now || performance.now() - warm < WARM ? 0 : WAIT, one.el, one.at);
    },
    pointerout(e, root) {
      const one = of(e, root), to = e.relatedTarget;
      if (one && one.at.contains(to) || inWords(e, to)) return;
      if (one) { clearTimeout(next); pressed = null; }
      if ((same(one) || inWords(e)) && !(now.at === root.activeElement && now.at.matches(':focus-visible'))) { clearTimeout(end); end = setTimeout(close, LEAVE); }
    },
    focusin(e, root) { const one = of(e, root); if (one && one.at === e.target && one.at !== hand && one.at.matches(':focus-visible')) { clearTimeout(next); next = setTimeout(() => { if (one.at.getRootNode().activeElement === one.at) show(one.el, one.at); }); } },
    focusout(e) { if (now?.at === e.target) close(); },
    pointerdown(e, root) { const one = of(e, root); clearTimeout(next); hand = one?.at ?? null; if (one) { pressed = one.at; if (same(one)) close(); } },
    keydown() { hand = null; },
    click(e, root) { const one = of(e, root); if (same(one)) close(); },
  },
});
return { show, close };
})();
const $top_bar = (() => {
const { all, define, isControlled, named, partOf, set } = $core;
const { hide, isOpen, listens } = $hang;
const { skip } = $skip;

const PART = 'top-bar', BAR = `[data-part="${PART}"]`, FOLD = `${BAR} [data-el="fold"]`, AWAY = 'data-away', CAN = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
const widths = new WeakMap(), shared = listens(FOLD);
const NOW = '[aria-current]:not([aria-current="false"])';
const buttonOf = (el, fold) => fold.id ? all(el, `[data-el="open"][popovertarget="${CSS.escape(fold.id)}"]`)[0] : undefined;
const pairs = el => all(el, FOLD).flatMap(fold => { const button = buttonOf(el, fold); return button ? [[fold, button]] : []; });
const put = (one, away) => { if (one.hasAttribute(AWAY) !== away) one.toggleAttribute(AWAY, away); };
function fold(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  put(button, !on);
}
function isOver(el) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = name => parseFloat(s[name]), left = r.left + px('borderLeftWidth') + px('paddingLeft'), right = r.right - px('borderRightWidth') - px('paddingRight');
  return [...el.children].some(one => {
    if (one.hasAttribute('popover') || !one.getClientRects().length || /absolute|fixed/.test(getComputedStyle(one).position)) return false;
    const { left: a, right: b } = one.getBoundingClientRect();
    return a < left - .5 || b > right + .5;
  });
}
function fit(el) {
  if (isControlled(el) || !el.getClientRects().length) return;
  const list = pairs(el), wide = el.clientWidth;
  if (list.some(([box]) => box.hasAttribute('popover') && isOpen(box)) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one row: with no script it is as many as it needs
  const at = el.getRootNode().activeElement, held = at && list.find(([box, button]) => box.contains(at) || button.contains(at));
  for (const [box, button] of list) fold(box, button, false);
  for (const [box, button] of list.toReversed()) { if (!isOver(el)) break; fold(box, button, true); }
  if (held) { const [box, button] = held, on = box.hasAttribute('popover'); if (on !== button.contains(at)) (on ? button : box.querySelector(NOW) ?? box.querySelector(CAN))?.focus({ preventScroll: true }); }
}
function tell(el) {
  for (const [box, button] of pairs(el)) {
    set(button, 'aria-expanded', box.hasAttribute('popover') && isOpen(box));
    const now = named(button, 'now'), current = now && box.querySelector(NOW);
    if (now) { const words = current?.textContent.trim().replace(/\s+/g, ' ') ?? ''; if (now.textContent !== words) now.textContent = words; }
  }
}
const seen = new WeakSet(), waits = new Set();
let sizes, marks, frame = 0;
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(BAR)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(BAR)))) if (one && !isControlled(one)) tell(one); });
  if (!seen.has(el)) marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  for (const one of [el, ...el.children]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { tell(el); fit(el); watch(el); },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      skip(e, partOf(e, PART) && e.target.closest('[data-el="skip"]'));
      const box = e.target.closest?.(`${FOLD}[popover]`);
      if (box && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest('a[href]')) hide(box);
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const box = e.target, field = e.newState === 'open' && box.matches(FOLD) && isOpen(box) && !box.querySelector('a[href]') && box.querySelector('input:not([type="hidden"], :disabled)');
      if (field) field.focus({ preventScroll: true });
    },
  },
});
return {  };
})();
const $side_nav = (() => {
const { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } = $core;
const { hide, isOpen, listens, openersOf } = $hang;
const { close } = $tooltip;

const PART = 'side-nav', NAV = `[data-part="${PART}"]`, BODY = `${NAV} [data-el="body"]`, RAIL = 'data-rail', AWAY = 'data-away', NOW = '[aria-current]:not([aria-current="false"])';
const kept = new WeakMap(); // the head of a group -> did it stand open before the menu became a rail?
const heard = new WeakMap(); // root -> the media queries that it hears
const shared = listens(BODY);
const isSide = el => !el.dataset.side || matchMedia(el.dataset.side).matches;
const isRail = el => el.hasAttribute(RAIL) && !el.hasAttribute('popover');
const groups = el => all(el, '[data-el="group"]').flatMap(group => { const head = named(group, 'head'), body = named(group, 'body'); return head && body ? [[head, body]] : []; });
const drop = (one, ...names) => { for (const name of names) one.removeAttribute(name); };
function unhang(box) { for (const name of ['left', 'top', '--hang-wide', '--hang-high', '--hang-at']) box.style.removeProperty(name); drop(box, 'data-hangs', ...box.getAttribute('style') ? [] : ['style']); }
const startOf = el => [...all(el, NOW), ...all(el, '[data-el="link"], [data-el="head"]')].find(isSeen);

function stand(el, root) {
  const side = isSide(el), openers = openersOf(el, root), at = root.activeElement, held = !!at && el.contains(at), turns = el.hasAttribute('popover') === side;
  if (turns) { if (side) el.removeAttribute('popover'); else el.setAttribute('popover', ''); }
  for (const button of openers) { if (button.hasAttribute(AWAY) !== side) button.toggleAttribute(AWAY, side); set(button, 'aria-expanded', !side && isOpen(el)); }
  if (!turns || !held && !openers.includes(at)) return;
  const goal = side ? held && isSeen(at) ? at : startOf(el) : openers.find(isSeen);
  if (goal !== root.activeElement) goal?.focus({ preventScroll: true });
}
function names(el, rail) {
  for (const row of all(el, '[data-el="link"], [data-el="head"], [data-el="rail"]')) {
    const words = named(row, 'words'), is = words?.dataset.part === 'tooltip';
    if (!words || row.closest('[data-el="body"]') || is === rail) continue;
    if (rail) { set(words, 'data-part', 'tooltip'); set(words, 'role', 'tooltip'); set(words, 'popover', 'manual'); give(words, 'data-side', 'beside'); set(row, 'aria-labelledby', idOf(words, el.getRootNode())); }
    else { close(); drop(words, 'data-part', 'role', 'popover', 'data-side'); unhang(words); drop(row, 'aria-labelledby'); }
  }
}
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
    if (held && !isSeen(at)) head.focus({ preventScroll: true });
  }
}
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
  },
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
      else if (body && !body.hasAttribute('popover')) { const open = head.getAttribute('aria-expanded') !== 'true'; if (send(body, { open }) && !isControlled(el)) { set(head, 'aria-expanded', open); tell(el); } }
      else if (e.target.closest('a[href]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const box = e.target.closest(`${BODY}[popover]`); if (box) hide(box); else if (el.hasAttribute('popover')) hide(el); }
    },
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
      else if (e.newState === 'closed' && !on && (!at || at === document.body || el.contains(at)) && [null, document.body, root.host].includes(document.activeElement)) openersOf(el, root).find(isSeen)?.focus({ preventScroll: true });
    },
    focusout(e, root) {
      shared.focusout(e, root);
      const el = partOf(e, PART), to = e.relatedTarget;
      if (to && el?.hasAttribute('popover') && isOpen(el) && !el.contains(to) && !openersOf(el, root).includes(to)) el.hidePopover();
    },
  },
});
return {  };
})();
const $find = (() => {
const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const EMPTY = new Set('a an and are as at be by can for from i in is it its me my need of on or person so something that the their then there they this to want what when which who will with you your'.split(' '));
const wordsOf = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const root = word => word.length > 4 ? word.replace(/(?:ings?|ed|es|s|e)$/, '') : word;
const asked = text => { const all = wordsOf(text), some = all.filter(w => !EMPTY.has(w)); return [...new Set(some.length ? some : all)]; };
const setOf = text => { const all = [...new Set(wordsOf(text))]; return { all, roots: new Set(all.map(root)) }; };
const has = (words, word) => words.roots.has(root(word)) ? 1 : word.length > 2 && words.all.some(w => w.startsWith(word)) ? 0.7 : 0;

const find = document.getElementById('find'), query = document.getElementById('query'), results = document.getElementById('results'), count = document.getElementById('found-now');
const SHOWN = 6;
let pages;
const read = () => pages ??= fetch(`${find.dataset.from}search.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => list.map(page => ({
  ...page, sets: [[setOf(page.name), 8 / Math.sqrt(setOf(page.name).all.length || 1)], [setOf(page.names.join(' ')), 6], [setOf(page.is), 4], [setOf(page.group ?? ''), 3], [setOf(page.words), 1]], said: page.needs.map(need => [need, setOf(need)]),
}))).catch(e => { pages = undefined; throw e; });
function rank(list, text) {
  const want = asked(text);
  if (!want.length) return [];
  const typed = wordsOf(text).join(' ');
  const worth = want.map(w => Math.log(1 + list.length / (1 + list.filter(p => p.sets.some(([set]) => has(set, w)) || p.said.some(([, set]) => has(set, w))).length)));
  return list.map(page => {
    const needs = page.said.map(([need, set]) => [need, want.reduce((sum, w, i) => sum + has(set, w) * worth[i], 0)]).sort((a, b) => b[1] - a[1]);
    let hit = 0, score = 0;
    want.forEach((w, i) => {
      const all = [...page.sets.map(([set, weight]) => has(set, w) * weight), ...page.said.map(([, set]) => has(set, w) * 5)], best = Math.max(...all);
      if (best) hit += 1;
      score += (best + new Set(all).size / 100) * worth[i];
    });
    const name = wordsOf(page.name).join(' '), begins = name.startsWith(typed) ? 2 : wordsOf(name).some(w => w.startsWith(typed)) ? 1 : 0;
    if (hit * 2 < want.length && !begins) return { score: 0 };
    const all = score * (hit / want.length) ** 2 + (needs[0]?.[1] ?? 0) * 3;
    return { page, need: needs[0]?.[1] ? needs[0][0] : '', score: begins === 2 ? 5000 - 50 * name.length + Math.min(all, 49) : all + 25 * begins };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.need.length - b.need.length);
}
const rows = (list, text) => {
  const want = asked(text).filter(w => w.length > 3), marked = line => line.split(/([\p{L}\p{N}]+)/u).map(w => want.some(one => wordsOf(w).length && has(setOf(w), one)) ? make('mark', { textContent: w }) : w);
  return list.map(({ page, need }) => make('li', {}, make('a', { href: find.dataset.from + page.to, textContent: page.name }), ...page.group ? [make('small', { textContent: page.group })] : [], ...page.is ? [make('p', {}, ...marked(page.is))] : [], ...need ? [make('p', { className: 'need' }, 'When ', ...marked(need))] : []));
};
async function answer() {
  const text = query.value;
  let list, found = 0;
  try { list = rank(await read(), text); } catch { find.dataset.open = ''; count.textContent = 'The list did not load. Try it again.'; return; }
  if (text !== query.value || !find.contains(document.activeElement)) return;
  found = list.length;
  list = list.slice(0, SHOWN);
  if (!text.trim()) list = (await read()).filter(page => page.to.startsWith('parts/')).map(page => ({ page: { ...page, is: '' }, need: '' }));
  find.dataset.open = '';
  results.replaceChildren(...rows(list, text).flatMap((row, i) => { const { group } = list[i].page; if (text.trim()) return [row]; row.querySelector('small')?.remove(); return group === list[i - 1]?.page.group ? [row] : [make('li', { className: 'of', textContent: group }), row]; }));
  count.textContent = !text.trim() ? 'All components' : found ? `${found} found${found > SHOWN ? `, here are the best ${SHOWN}` : ''}` : 'Nothing has these words. Say it in another way, or ';
  if (!list.length) count.append(make('a', { href: `${find.dataset.from}which.html`, textContent: 'see all needs' }));
}
const isOpen = () => 'open' in find.dataset, links = () => [...results.querySelectorAll('a')];
const close = () => { delete find.dataset.open; results.replaceChildren(); count.textContent = ''; };
const go = async () => { if (!query.value.trim()) return; await answer(); if (query.value.trim()) links()[0]?.click(); };
query.addEventListener('input', () => { if (query.value.trim()) answer(); else close(); });
query.addEventListener('focus', () => { if (query.value.trim() && !isOpen()) answer(); });
find.addEventListener('submit', go);
find.addEventListener('keydown', e => {
  if (e.isComposing) return;
  const all = links(), at = all.indexOf(document.activeElement), step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') { if (!isOpen() && !query.value) return; e.preventDefault(); e.stopPropagation(); query.value = ''; close(); query.focus(); }
  else if (step && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    if (at < 0 && step < 0) return;
    e.preventDefault();
    if (!isOpen()) return answer();
    (at + step < 0 ? query : all[Math.min(at + step, all.length - 1)])?.focus();
  } else if (at >= 0 && (e.key === 'Backspace' || e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) query.focus();
});
find.addEventListener('focusout', e => { if (e.relatedTarget && !find.contains(e.relatedTarget)) close(); });
document.addEventListener('pointerdown', e => { if (isOpen() && !find.contains(e.target)) close(); });
results.addEventListener('click', e => { if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { query.value = ''; close(); } });

find.dataset.ready = '';
if (find.dataset.waits === 'go') go(); else if (find.dataset.waits || query.value.trim()) answer();
return { make, asked, setOf, has, read, rank, rows };
})();
const $page = (() => {
const { isSeen, mount } = $core;

const KEY = Symbol.for('toolkit.lib.roots');
if (!globalThis[KEY]?.has(document)) mount(document); // the board did it already where there is one

const onward = () => { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && 'moved' in to.dataset) location.replace(to.href); };
onward();
addEventListener('hashchange', onward);

const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const heard = make('p', { className: 'hush', role: 'status' });
document.body.append(heard);
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or no https */ }
  const box = make('textarea', { value: text, className: 'hush' });
  document.body.append(box);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
document.addEventListener('click', async e => {
  const button = e.target.closest('.copy');
  if (!button) return;
  const { of } = button.dataset, here = (of ? document.querySelector(`.example iframe[src$="/${of}"]`)?.closest('.example') : button.closest('figure'))?.querySelector('pre code');
  const code = here?.textContent ?? await fetch(`${button.dataset.from}.json`).then(r => r.json()).then(part => part.examples.find(e => e.page.endsWith(`/${of}`)).code, () => '');
  const text = of ? [...document.querySelectorAll('.code code')].find(c => c.textContent.includes('<!-- the example -->')).textContent.replace('<!-- the example -->', () => code) : code;
  const done = !!code && await copy(text), word = button.dataset.word ??= button.textContent;
  button.focus();
  button.textContent = heard.textContent = done ? 'Copied' : 'Select it';
  if (!done && here) getSelection().selectAllChildren(here);
  setTimeout(() => { button.textContent = word; heard.textContent = ''; }, 2000);
});
document.addEventListener('click', e => {
  const more = e.target.closest('.more');
  if (more) { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', open); more.dataset.word ??= more.textContent; more.textContent = open ? 'Show less' : more.dataset.word; }
});

const allLooks = document.getElementById('all-looks'), themes = document.getElementById('themes');
allLooks?.addEventListener('click', () => { const open = allLooks.getAttribute('aria-expanded') !== 'true'; allLooks.setAttribute('aria-expanded', open); allLooks.dataset.word ??= allLooks.textContent; allLooks.textContent = open ? 'One row' : allLooks.dataset.word; });
if (themes) { const edges = () => { themes.toggleAttribute('data-before', themes.scrollLeft > 2); themes.toggleAttribute('data-after', themes.scrollLeft + themes.clientWidth < themes.scrollWidth - 2); }; themes.addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe(themes); }
const forms = document.querySelector('.forms'), tiles = document.getElementById('played');
if (forms) {
  const names = [...forms.children].map(item => item.value), first = document.querySelector('.copy.form');
  const follow = () => { const on = forms.querySelector('[aria-checked="true"]'); if (!first) return; first.hidden = !on?.dataset.of; if (on?.dataset.of) Object.assign(first.dataset, { of: on.dataset.of, from: on.dataset.from }); };
  new MutationObserver(follow).observe(forms, { subtree: true, attributeFilter: ['aria-checked'] });
  follow();
  forms.addEventListener('partchange', e => tiles.scrollTo({ left: names.indexOf(e.detail.value) * (tiles.clientWidth + 12), behavior: 'instant' }));
  tiles.addEventListener('scroll', () => { const at = Math.round(tiles.scrollLeft / (tiles.clientWidth + 12)); [...forms.children].forEach((item, i) => { if (item.getAttribute('aria-checked') !== String(i === at)) item.setAttribute('aria-checked', i === at); }); }, { passive: true });
}

const find = document.getElementById('find'), query = document.getElementById('query');
let came = 'ready' in find.dataset;
const bring = () => {
  if (came || 'ready' in find.dataset) return;
  came = true;
  document.head.append(make('script', { src: `${find.dataset.from}js/find.js`, onerror() { this.remove(); came = false; find.dataset.open = ''; document.getElementById('found-now').textContent = 'The search did not load. Type again.'; } }));
};
query.addEventListener('focus', bring);
query.addEventListener('input', bring);
find.addEventListener('submit', e => { e.preventDefault(); if (!('ready' in find.dataset)) find.dataset.waits = 'go'; });
query.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !('ready' in find.dataset)) { e.preventDefault(); find.dataset.waits = 'open'; } });
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.composedPath()[0].closest?.('input, textarea, select, [contenteditable], [role="textbox"], dialog[open]')) return;
  e.preventDefault();
  query.focus();
  query.select();
});
if (document.activeElement === query) bring();

const menu = document.querySelector('.side'), own = menu?.querySelector('[aria-current="page"]'), marks = [...document.querySelectorAll('.side a[href^="#"]')];
const keep = (id, open) => { try { sessionStorage.setItem('library menu', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('library menu')), [id]: open })); } catch { /* private: it stays for this page */ } };
menu?.addEventListener('partchange', e => { if (e.target.dataset.el === 'body') keep(e.target.id, e.detail.open); });
menu?.addEventListener('click', e => {
  const link = e.target.closest('a[data-el="link"]');
  if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (link !== own) return keep(`places-${link.pathname.split('/').at(-1).replace('.html', '')}`, true);
  if (!own.hasAttribute('aria-controls')) return;
  e.preventDefault();
  e.stopPropagation();
  const open = own.getAttribute('aria-expanded') !== 'true';
  own.setAttribute('aria-expanded', open);
  keep(own.getAttribute('aria-controls'), open);
});
own?.addEventListener('keydown', e => { if (e.key === ' ' && own.hasAttribute('aria-controls')) { e.preventDefault(); if (!e.repeat) own.click(); } });
if (own && !menu.hasAttribute('popover')) {
  const now = [...menu.querySelectorAll('[data-el="head"][aria-current]'), own].findLast(isSeen);
  if (now) menu.scrollTop += now.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 3;
  const name = menu.querySelector('h2'), foot = menu.getBoundingClientRect().top + name.offsetHeight + parseFloat(getComputedStyle(name).top), half = [...menu.querySelectorAll('a')].filter(isSeen).map(a => a.getBoundingClientRect()).find(r => r.top <= foot && r.bottom > foot);
  if (half && menu.scrollTop) menu.scrollTop += half.top - foot + 6;
}
if (marks.length) {
  const at = [...new Set(marks.map(a => a.hash.slice(1)))].map(id => document.getElementById(id));
  let wait = 0;
  const look = () => { wait = 0; const now = at.findLast(h => h.getBoundingClientRect().top < innerHeight / 3); for (const a of marks) a.toggleAttribute('data-now', !!now && a.hash === `#${now.id}`); };
  addEventListener('scroll', () => { wait ||= requestAnimationFrame(look); }, { passive: true });
  look();
}

for (const a of document.querySelectorAll('.files a')) a.download = '';

const frames = [...document.querySelectorAll('.live iframe')];
const left = (frame, to) => { frame.closest('figure').querySelector('.left').textContent = to; };
addEventListener('message', e => {
  const frame = frames.find(f => f.contentWindow === e.source), { high, to } = e.data?.example ?? {};
  if (!frame) return;
  if (high) frame.height = Math.max(high, 48);
  if (to) left(frame, `It left the page for ${to}`);
});
for (const frame of frames) {
  const src = frame.getAttribute('src');
  let loads = 0;
  frame.addEventListener('load', () => { if ((loads += 1) % 2 === 0) { left(frame, 'It left the page'); frame.src = src; } });
}
return {  };
})();
const $which = (() => {
const { asked, has, make, rank, read, rows, setOf } = $find;

const need = document.getElementById('need');
if (need) {
  need.closest('[data-part]').hidden = false;
  const found = document.getElementById('found'), hint = found.textContent, groups = [...document.querySelectorAll('.needs')].map(box => ({ box, own: setOf(box.querySelector('h3').textContent + ' ' + (box.querySelector(':scope > p')?.textContent ?? '')), items: [...box.querySelectorAll('li')].map(li => [li, setOf(li.textContent)]) }));
  const heads = [...document.querySelectorAll('main > h2')], near = make('ul', { className: 'results' });
  need.closest('[data-part]').after(near);
  const filter = async () => {
    const text = need.value, want = asked(text);
    near.replaceChildren();
    let shown = 0, lines = 0;
    for (const { box, own, items } of groups) {
      const whole = want.every(w => has(own, w));
      let some = whole;
      for (const [li, set] of items) { li.hidden = !whole && !want.every(w => has(set, w) || has(own, w)); some ||= !li.hidden; lines += !li.hidden; }
      box.hidden = !some;
      shown += some;
    }
    if (!shown) {
      const list = await read().then(all => rank(all, text).slice(0, 6), () => []);
      if (text !== need.value) return;
      near.replaceChildren(...rows(list, text));
      for (const { box, items } of groups) { box.hidden = list.length > 0; for (const [li] of items) li.hidden = false; }
      found.textContent = list.length ? 'No line has all these words. These come near' : 'Nothing has these words. This is the whole list';
    }
    for (const head of heads) { let el = head.nextElementSibling, any = false; while (el && el.localName !== 'h2') { any ||= !el.hidden; el = el.nextElementSibling; } head.hidden = !any; }
    if (shown) found.textContent = want.length ? `${lines} ${lines === 1 ? 'need' : 'needs'}, ${shown} ${shown === 1 ? 'answer' : 'answers'}` : hint;
  };
  need.addEventListener('input', filter);
  filter();
}
return {  };
})();
}
