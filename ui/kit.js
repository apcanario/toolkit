// toolkit ui kit 1: roles, keys and state for markup that the app writes. No child is made, moved or removed; no canvas.
// All listeners are on the document, so markup that comes later works too. Each change of value sends a `k-change` event
// from the component, before the state changes: preventDefault() leaves the state to the app.
const KINDS = '.k-choice, .k-tabs, .k-pager, .k-slider, .k-sheet, [data-k-open]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'hidden', 'min', 'max', 'data-k-at', 'data-k-count'];

const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
let ids = 0;
const byId = id => document.getElementById(id);
const idOf = el => { while (!el.id) { const id = `k-${++ids}`; if (!byId(id)) el.id = id; } return el.id; };
const all = (el, selector) => [...el.querySelectorAll(selector)];
const is = (el, name) => el.getAttribute(name) === 'true';
const send = (el, detail) => el.dispatchEvent(new CustomEvent('k-change', { bubbles: true, cancelable: true, detail }));
const valueOf = item => item.getAttribute('value') ?? item.dataset.kValue ?? (item.id || item.textContent.trim());
// the characters of the text that is there change; no node does
const write = (out, text) => {
  const node = [...out?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
// what can take the focus in a group
const free = item => !item.disabled && !item.hidden;
// one tab stop per group
const rove = (items, on) => {
  const stop = on && free(on) ? on : items.find(free);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
};
// a pager with no data-k-count has no last place
const place = el => {
  const count = el.hasAttribute('data-k-count') ? +el.dataset.kCount || 0 : Infinity;
  return { count, at: Math.min(Math.max(+el.dataset.kAt || 1, 1), count) };
};

const KIT = {
  'k-choice'(el) {
    const many = el.hasAttribute('data-k-many'), chips = all(el, '.k-chip');
    give(el, 'role', many ? 'group' : 'radiogroup');
    for (const chip of chips) {
      if (!many) give(chip, 'role', 'radio');
      give(chip, many ? 'aria-pressed' : 'aria-checked', false);
    }
    if (!many) rove(chips, chips.find(c => is(c, 'aria-checked')));
  },
  'k-tabs'(el) {
    const tabs = all(el, '.k-tab'), on = tabs.find(t => is(t, 'aria-selected')) ?? tabs.find(free);
    give(el, 'role', 'tablist');
    const panels = new Map();
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, 'aria-selected', tab === on);
      const panel = byId(tab.getAttribute('aria-controls'));
      if (panel && (tab === on || !panels.has(panel))) panels.set(panel, tab);
    }
    rove(tabs, on);
    for (const [panel, tab] of panels) {
      give(panel, 'role', 'tabpanel');
      set(panel, 'aria-labelledby', idOf(tab));
      if (panel.hidden !== (tab !== on)) panel.hidden = tab !== on;
    }
  },
  'k-pager'(el) {
    const { at, count } = place(el), text = el.dataset.kText;
    give(el, 'role', 'group');
    for (const button of all(el, '[data-k-step]')) {
      const to = at + +button.dataset.kStep;
      set(button, 'aria-disabled', to < 1 || to > count);
    }
    if (text && (count < Infinity || !text.includes('{count}'))) write(el.querySelector('output'), text.replace('{at}', at).replace('{count}', count));
  },
  'k-slider'(el) {
    const range = el.querySelector('input'), out = el.querySelector('output');
    if (!range) return;
    const min = +(range.min || 0), max = +(range.max || 100);
    range.style.setProperty('--_at', max > min ? (range.value - min) / (max - min) : 0);
    if (!out) return;
    if (el.dataset.kText) write(out, el.dataset.kText.replace('{value}', range.value));
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  'k-sheet'(el) {
    const head = el.querySelector('h1, h2, h3'), named = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && byId(id));
    if (head && !named && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head));
  },
};

/** Bring one component, or every component under `root`, in line with its markup. An app calls it after it sets the value of a range in code. */
export function sync(root = document) {
  for (const el of [...root.matches?.(KINDS) ? [root] : [], ...all(root, KINDS)]) {
    for (const kind in KIT) if (el.classList.contains(kind)) KIT[kind](el);
    if (el.hasAttribute('data-k-open')) give(el, 'aria-haspopup', 'dialog');
  }
}

function pick(item) {
  const group = item.closest('.k-choice, .k-tabs');
  if (!group || item.disabled || is(item, 'aria-disabled')) return;
  const tabs = group.matches('.k-tabs'), many = !tabs && group.hasAttribute('data-k-many'), items = tabs ? '.k-tab' : '.k-chip';
  const state = tabs ? 'aria-selected' : many ? 'aria-pressed' : 'aria-checked', on = many ? !is(item, state) : true;
  if (!many && is(item, state)) return;
  const value = valueOf(item), focused = item === document.activeElement, id = group.id, go = send(group, { value, on, item });
  // the app drew the items, or the group with the same id, again in its listener: what it drew is the state; only the focus went with the old item
  const now = group.isConnected ? group : byId(id);
  if (now !== group || !group.contains(item)) {
    if (!now) return;
    sync(now);
    if (focused && document.activeElement === document.body) all(now, items).find(i => valueOf(i) === value)?.focus();
    return;
  }
  if (!go) return;
  if (many) set(item, state, on);
  else for (const other of all(group, items)) set(other, state, other === item);
  sync(group);
}

const outside = (e, sheet) => {
  const r = sheet.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const onScrim = e => e.target.matches?.('.k-sheet:modal') && outside(e, e.target);
let scrimDown = false;

function onClick(e) {
  // requestClose sends `cancel` first, as Escape does, so an app can refuse
  if (onScrim(e) && scrimDown) return e.target.requestClose ? e.target.requestClose() : e.target.close();
  const el = e.target.closest?.('.k-chip, .k-tab, [data-k-step], [data-k-open], [data-k-close]');
  if (!el) return;
  if (el.matches('.k-chip, .k-tab')) return pick(el);
  if (el.dataset.kOpen) { const sheet = byId(el.dataset.kOpen); if (sheet && !sheet.open) { sync(sheet); sheet.showModal(); } }
  if (el.hasAttribute('data-k-close')) el.closest('dialog')?.close(el.value);
  const pager = el.dataset.kStep && el.closest('.k-pager');
  if (!pager || is(el, 'aria-disabled')) return;
  const step = el.dataset.kStep, at = place(pager).at + +step, focused = el === document.activeElement, id = pager.id, go = send(pager, { at });
  const now = pager.isConnected ? pager : byId(id);
  if (now !== pager || !pager.contains(el)) {
    // the app drew the pager again in its listener: what it drew is the state; only the focus went with the old button
    if (focused && document.activeElement === document.body) now?.querySelector(`[data-k-step="${CSS.escape(step)}"]`)?.focus();
    return;
  }
  if (go) { pager.dataset.kAt = at; sync(pager); }
}

const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
// what the Tab key can reach: of the radios of one name, the browser stops at the checked one only
const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && x.checkVisibility({ visibilityProperty: true }));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
function onKey(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Tab') {
    const sheet = e.target.closest?.('.k-sheet:modal');
    if (!sheet) return;
    const stops = stopsIn(sheet), edge = e.shiftKey ? stops[0] : stops.at(-1);
    if (!stops.length || e.target === edge || (e.shiftKey && e.target === sheet)) {
      e.preventDefault();
      (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
    }
    return;
  }
  const item = e.target.closest?.('.k-chip, .k-tab'), group = item?.closest('.k-choice, .k-tabs');
  if (!group) return;
  const tabs = group.matches('.k-tabs'), items = all(group, tabs ? '.k-tab' : '.k-chip').filter(free), at = items.indexOf(item);
  const next = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
  const to = { ArrowRight: at + next, ArrowLeft: at - next, Home: 0, End: items.length - 1, ...tabs ? {} : { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const goal = items[(to + items.length) % items.length];
  goal.focus();
  if (!group.hasAttribute('data-k-many')) pick(goal);
}

function onRecords(records) {
  const roots = new Set(), added = [];
  for (const r of records) {
    const at = r.target.nodeType === 1 ? r.target : r.target.parentElement, up = at?.closest(KINDS), sheet = at?.closest('.k-sheet');
    if (up) roots.add(up);
    if (sheet) roots.add(sheet);
    for (const node of r.addedNodes) if (node.nodeType === 1) { roots.add(node); added.push(node); }
  }
  // a panel can come after its tabs
  if (added.length) for (const tab of all(document, '.k-tab[aria-controls]')) {
    const panel = byId(tab.getAttribute('aria-controls')), bar = tab.closest('.k-tabs');
    if (panel && bar && added.some(node => node.contains(panel))) roots.add(bar);
  }
  for (const root of roots) if (root.isConnected) sync(root);
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', e => { scrimDown = !!onScrim(e); });
  document.addEventListener('input', e => { const slider = e.target.closest?.('.k-slider'); if (slider) sync(slider); });
  document.addEventListener('reset', e => { setTimeout(() => sync(e.target)); });
  // the browser gives the focus back to the opener; when the app drew the opener again, that one is gone
  document.addEventListener('close', e => {
    const sheet = e.target, now = document.activeElement;
    // while it slides out, a closed sheet can still hold the focus
    if (sheet.matches?.('.k-sheet') && (now === document.body || sheet.contains(now))) document.querySelector(`[data-k-open="${CSS.escape(sheet.id)}"]`)?.focus();
  }, true);
  sync();
  new MutationObserver(onRecords).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
}
