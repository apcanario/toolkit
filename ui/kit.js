// toolkit ui kit 1: roles, keys and state for markup that the app writes. No child is made, moved or removed; no canvas.
// All listeners are on the document, so markup that comes later works too. Each change of value sends a `k-change` event
// from the component, before the state changes: preventDefault() leaves the state to the app.
const KINDS = '.k-choice, .k-tabs, .k-pager, .k-slider, .k-sheet, [data-k-open]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'data-k-at', 'data-k-count'];

const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
let ids = 0;
const idOf = el => { while (!el.id) { const id = `k-${++ids}`; if (!document.getElementById(id)) el.id = id; } return el.id; };
const all = (el, selector) => [...el.querySelectorAll(selector)];
const is = (el, name) => el.getAttribute(name) === 'true';
const send = (el, detail) => el.dispatchEvent(new CustomEvent('k-change', { bubbles: true, cancelable: true, detail }));
const valueOf = item => item.value || item.dataset.kValue || item.id || item.textContent.trim();
// the characters of the text that is there change; no node does
const write = (out, text) => {
  const node = [...out?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
// one tab stop per group
const rove = (items, on) => {
  const stop = on && !on.disabled ? on : items.find(i => !i.disabled);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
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
    const tabs = all(el, '.k-tab'), on = tabs.find(t => is(t, 'aria-selected')) ?? tabs.find(t => !t.disabled);
    give(el, 'role', 'tablist');
    const panels = new Map();
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, 'aria-selected', tab === on);
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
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
    const at = +el.dataset.kAt || 1, count = +el.dataset.kCount || Infinity;
    give(el, 'role', 'group');
    for (const button of all(el, '[data-k-step]')) {
      const to = at + +button.dataset.kStep;
      set(button, 'aria-disabled', to < 1 || to > count);
    }
    if (el.dataset.kText) write(el.querySelector('output'), el.dataset.kText.replace('{at}', at).replace('{count}', count));
  },
  'k-slider'(el) {
    const range = el.querySelector('input'), out = el.querySelector('output');
    if (!range) return;
    const min = +(range.min || 0), max = +(range.max || 100);
    range.style.setProperty('--_at', max > min ? (range.value - min) / (max - min) : 0);
    if (!out) return;
    if (el.dataset.kText) write(out, el.dataset.kText.replace('{value}', range.value));
    give(out, 'aria-live', 'off');
    set(range, 'aria-valuetext', out.textContent.trim());
  },
  'k-sheet'(el) {
    const head = el.querySelector('h1, h2, h3');
    if (head && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(head));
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
  const tabs = group.matches('.k-tabs'), many = !tabs && group.hasAttribute('data-k-many');
  const state = tabs ? 'aria-selected' : many ? 'aria-pressed' : 'aria-checked', on = many ? !is(item, state) : true;
  if (!many && is(item, state)) return;
  if (!send(group, { value: valueOf(item), on, item })) return;
  if (many) set(item, state, on);
  else for (const other of all(group, tabs ? '.k-tab' : '.k-chip')) set(other, state, other === item);
  sync(group);
}

const outside = (e, sheet) => {
  const r = sheet.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const onScrim = e => e.target.matches?.('.k-sheet:modal') && outside(e, e.target);
let scrimDown = false;

function onClick(e) {
  if (onScrim(e) && scrimDown) return e.target.close();
  const el = e.target.closest?.('.k-chip, .k-tab, [data-k-step], [data-k-open], [data-k-close]');
  if (!el) return;
  if (el.matches('.k-chip, .k-tab')) return pick(el);
  if (el.dataset.kOpen) { const sheet = document.getElementById(el.dataset.kOpen); if (sheet && !sheet.open) sheet.showModal(); }
  if (el.hasAttribute('data-k-close')) el.closest('dialog')?.close(el.value);
  const pager = el.dataset.kStep && el.closest('.k-pager');
  if (!pager || is(el, 'aria-disabled')) return;
  const at = (+pager.dataset.kAt || 1) + +el.dataset.kStep;
  if (send(pager, { at })) { pager.dataset.kAt = at; sync(pager); }
}

const FOCUS = 'a[href], button, input, select, textarea, summary, [tabindex]';
function onKey(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Tab') {
    const sheet = e.target.closest?.('.k-sheet:modal');
    if (!sheet) return;
    const stops = all(sheet, FOCUS).filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length);
    const edge = e.shiftKey ? stops[0] : stops.at(-1);
    if (!stops.length || e.target === edge || (e.shiftKey && e.target === sheet)) {
      e.preventDefault();
      (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
    }
    return;
  }
  const item = e.target.closest?.('.k-chip, .k-tab'), group = item?.closest('.k-choice, .k-tabs');
  if (!group) return;
  const tabs = group.matches('.k-tabs'), items = all(group, tabs ? '.k-tab' : '.k-chip').filter(i => !i.disabled), at = items.indexOf(item);
  const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1, ...tabs ? {} : { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const next = items[(to + items.length) % items.length];
  next.focus();
  if (!group.hasAttribute('data-k-many')) pick(next);
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', e => { scrimDown = !!onScrim(e); });
  document.addEventListener('input', e => { const slider = e.target.closest?.('.k-slider'); if (slider) sync(slider); });
  sync();
  new MutationObserver(records => {
    const roots = new Set();
    for (const r of records) {
      const up = r.target.closest?.(KINDS);
      if (up && (r.type === 'attributes' || !up.matches('.k-sheet'))) roots.add(up);
      for (const node of r.addedNodes) if (node.nodeType === 1) roots.add(node);
    }
    for (const root of roots) if (root.isConnected) sync(root);
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: STATE });
}
