// The browser half of front-check.mjs: it dresses one part in one look, puts it in a state, and says where the words, the controls and the boxes are.
// It judges geometry and styles here; paint is judged from pixels in front-check.mjs.
import { mount } from '/lib/core.js';

const { part, bare, markup, front, lib, frame, modules, start } = JSON.parse(document.getElementById('data').textContent);
for (const name of modules) await import(`/lib/${name}.js`);

const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const EVERY = '*, *::before, *::after, *::backdrop';
const RANGE = [':-webkit-slider-thumb', ':-webkit-slider-runnable-track', ':placeholder', ':details-content'];
const each = rule => [EVERY, ...RANGE.map(p => `*:${p}`)].map(s => `${s} { ${rule} }`).join('\n');
const LOOK = [lib, frame, front].map(sheetOf);
const STILL = sheetOf(each('transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; caret-color: transparent !important;') + ':host { transition: none !important; }');
const PLAIN = 'text-shadow: none !important;', WORDS = `*, *::before, *::after, *::placeholder`;
const VIEW = {
  look: null,
  // the words are gone: what is behind them
  bare: sheetOf(`${WORDS} { ${PLAIN} -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } *::placeholder { color: transparent !important; }`),
  // a bar in the colour of the words, with each opacity that is on them: what the ink of the words is at each point
  bars: sheetOf(`${WORDS} { ${PLAIN} } * { text-decoration: line-through solid currentcolor 1em !important; text-decoration-skip-ink: none !important; } *::placeholder { text-decoration: line-through solid currentcolor 1em !important; }`),
  // words that are cut out of a background: the same place with no background
  uncut: sheetOf(`${WORDS} { ${PLAIN} } [data-cut-words] { background: none !important; -webkit-text-fill-color: transparent !important; }`),
};

const host = document.getElementById('host'), root = host.shadowRoot, cell = root.querySelector('[data-cell]');
let still = true, view = 'look';
const dressed = () => { root.adoptedStyleSheets = [...LOOK, still && STILL, VIEW[view]].filter(Boolean); };

// as the switchboard does it: each live element goes to its place and takes the classes of the place
cell.innerHTML = bare;
const live = {};
for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
const stamp = document.createElement('template');
stamp.innerHTML = markup;
const used = {}, places = [...stamp.content.querySelectorAll('[data-el]')];
cell.append(stamp.content);
for (const place of places) {
  const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
  el.className = place.className;
  if (!el.matches('dialog, [popover], [data-part="toast"]')) place.parentNode.insertBefore(el, place);
  el.append(...place.childNodes);
  place.remove();
}
for (const el of cell.querySelectorAll('[data-part="toast"]')) el.dataset.time = '0';
dressed();
mount(root);

const box = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const seen = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
const nameOf = el => { const e = el.closest?.('[data-el]') ?? el, inner = e === el ? '' : ' '; return (e.dataset?.el ?? '') + inner + (el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : ''); };
const CONTROL = 'button, a[href], input, select, textarea, summary';
const all = selector => [...cell.querySelectorAll(selector)];
// a sheet or a note that is open lies over the rest: what is under it is looked at while it is closed
const over = () => cell.querySelector('dialog[open], :popover-open') ?? cell;
const up = el => { const list = []; for (let e = el; e && e !== cell; e = e.parentElement) list.push(e); return list; };

const pen = document.createElement('canvas').getContext('2d');
// a canvas knows the width of a face by these names only: a look with a width between two of them is measured with the nearest
const STRETCH = [[50, 'ultra-condensed'], [62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded'], [200, 'ultra-expanded']];
/** From the top of the letters to their foot. The box of a line can be half as high again. */
function letters(el, s, r, text) {
  pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  pen.fontStretch = STRETCH.reduce((a, b) => Math.abs(b[0] - parseFloat(s.fontStretch)) < Math.abs(a[0] - parseFloat(s.fontStretch)) ? b : a)[1];
  pen.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
  const m = pen.measureText(s.textTransform === 'uppercase' ? text.toUpperCase() : text), base = r.y + (r.h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
  return { y: base - m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent };
}
/** What stands in the first line of a text area. */
const firstLine = (el, text, room) => { if (el.localName !== 'textarea') return text; let line = ''; for (const word of text.split(' ')) { if (line && pen.measureText(`${line} ${word}`).width > room) break; line += `${line && ' '}${word}`; } return line; };
/** The rectangles of the words of `from`, each cut by what clips it. */
function words(from = cell) {
  const out = [], walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT);
  const add = (el, rects, text, s = getComputedStyle(el)) => {
    const size = parseFloat(s.fontSize);
    const clip = [...up(el)].filter(e => !el.matches('input') || e !== el).filter(e => getComputedStyle(e).overflowX !== 'visible' || getComputedStyle(e).overflowY !== 'visible').map(box);
    for (const r of rects) {
      let [l, t, right, b] = [r.x, r.y, r.x + r.w, r.y + r.h];
      for (const c of clip) { l = Math.max(l, c.x); t = Math.max(t, c.y); right = Math.min(right, c.x + c.w); b = Math.min(b, c.y + c.h); }
      const ink = letters(el, s, r, text), cut = /text/.test(s.backgroundClip);
      if (part === 'table' && (b - t < r.h * .8 || right - l < r.w * .8)) continue; // it is half under the edge of the box, which scrolls
      if (cut) put(el, 'data-cut-words', '');
      out.push({ text, name: nameOf(el), ink: { ...ink, x: l, w: Math.max(0, right - l - (right === r.x + r.w && parseFloat(s.letterSpacing) > 0 ? parseFloat(s.letterSpacing) : 0)) } /* the space after the last letter has no ink */, size, large: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), full: r, rect: { x: l, y: t, w: right - l, h: b - t }, off: !!el.closest(':disabled, [aria-disabled="true"]') || !!el.closest('label')?.control?.disabled, el, cut, dots: ['date', 'password'].includes(el.type), date: el.type === 'date' });
    }
  };
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    // the words of an option are in the list of the browser; what is chosen is read below
    if (!n.data.trim() || !seen(n.parentElement) || n.parentElement.closest('select')) continue;
    const range = document.createRange();
    // the space between the last word and a link is not a word: a focus frame may stand in it
    range.setStart(n, n.data.search(/\S/)); range.setEnd(n, n.data.trimEnd().length);
    add(n.parentElement, [...range.getClientRects()].filter(r => r.width > 1).map(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })), n.data.trim());
  }
  const ENTRY = 'input:not([type="range"], [type="checkbox"], [type="radio"]), textarea, select';
  for (const el of [...from.matches(ENTRY) ? [from] : [], ...from.querySelectorAll(ENTRY)]) {
    const text = el.localName === 'select' ? el.selectedOptions[0]?.text : el.type === 'password' && el.value ? '•'.repeat(el.value.length) : el.value || el.placeholder;
    if (!text || !seen(el)) continue;
    // a placeholder can have a face of its own
    const s = getComputedStyle(el, el.value ? null : '::placeholder'), r = box(el), inner = getComputedStyle(el), pad = side => parseFloat(inner[`padding${side}`]) + parseFloat(inner[`border${side}Width`]);
    pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  pen.fontStretch = STRETCH.reduce((a, b) => Math.abs(b[0] - parseFloat(s.fontStretch)) < Math.abs(a[0] - parseFloat(s.fontStretch)) ? b : a)[1];
  pen.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    const room = r.w - pad('Left') - pad('Right'), wide = Math.min(room, el.type === 'date' ? pen.measureText(text).width * .8 : pen.measureText(firstLine(el, text, room)).width), free = room - wide;
    const at = { center: free / 2, right: free, end: free }[s.textAlign] ?? 0, high = parseFloat(s.fontSize) * 1.2, mid = r.y + pad('Top') + (el.localName === 'textarea' ? parseFloat(s.lineHeight) : r.h - pad('Top') - pad('Bottom')) / 2; // a text area begins at its top
    add(el, [{ x: r.x + pad('Left') + at, y: mid - high / 2, w: wide, h: high }], text, s);
  }
  return out;
}
const plain = ({ el, ...rest }) => rest;

// ---- the states -----------------------------------------------------------------------------------------------------------------
const PRESS = ['hover', 'focus', 'pressed'], BUTTON = [...PRESS, 'disabled', 'busy', 'on'];
const TAKES = {
  button: { button: BUTTON }, choice: { item: [...PRESS, 'chosen', 'disabled'] }, switch: { switch: [...PRESS, 'on', 'disabled'] },
  slider: { input: ['focus', 'dragging', 'disabled', 'minimum', 'maximum'] }, tabs: { tab: [...PRESS, 'chosen', 'disabled'] },
  disclosure: { summary: [...PRESS, 'open'] }, pager: { step: [...PRESS, 'at an end'] },
  field: { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'] }, row: { row: ['current'] }, card: {}, sheet: {}, toast: {},
  select: { input: ['hover', 'focus', 'nothing chosen', 'not valid', 'nothing chosen, not valid', 'disabled'] }, checkbox: { box: [...PRESS, 'on', 'some of them', 'disabled'] }, radio: { box: [...PRESS, 'chosen', 'disabled'] },
  link: { link: [...PRESS, 'visited'] }, danger: {}, search: { input: ['hover', 'focus', 'empty', 'disabled'], clear: PRESS }, alert: {}, table: { table: ['focus'], head: [...PRESS, 'sorted up', 'sorted down'] },
  'text-field': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'] }, 'typed-fields': { input: ['hover', 'focus'] }, 'fixed-fields': { input: ['focus'] },
};
const TICK = '[type="checkbox"], [type="radio"]';
const has = (el, name) => el.hasAttribute(name);
const put = (el, name, value) => value === null ? el.removeAttribute(name) : el.setAttribute(name, value);
const stateOf = el => el.dataset.el === 'tab' ? 'aria-selected' : el.dataset.el === 'item' ? (el.closest('[data-many]') ? 'aria-pressed' : 'aria-checked') : el.dataset.el === 'switch' ? 'aria-checked' : 'aria-pressed';
// one of many: the others go off
const turn = (el, on) => {
  if (el.matches(TICK)) { for (const o of el.type === 'radio' ? all('[type="radio"]') : [el]) { o.checked = o === el ? on : false; o.indeterminate = false; } return; }
  const state = stateOf(el), group = el.closest('[data-part="choice"]:not([data-many]), [data-part="tabs"]');
  if (group) { const items = [...group.querySelectorAll(`[${state}]`)], other = items.find(i => i !== el && !i.disabled); for (const i of items) put(i, state, i === (on ? el : other)); } else if (has(el, state)) put(el, state, on);
};
const value = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
const APPLY = {
  rest() {}, hover() {}, pressed() {}, dragging() {},
  focus: el => el.focus(),
  disabled: el => { el.disabled = true; }, busy: el => put(el, 'aria-busy', true), 'at an end': el => put(el, 'aria-disabled', true),
  on: el => turn(el, true), chosen: el => turn(el, true), current: el => { for (const o of all('[aria-current]')) put(o, 'aria-current', null); put(el, 'aria-current', true); }, open: el => { el.parentElement.open = true; },
  'nothing chosen': el => { el.value = ''; }, 'nothing chosen, not valid': el => { el.value = ''; put(el, 'aria-invalid', true); }, visited: el => put(el, 'data-visited', ''), 'some of them': el => { el.checked = false; el.indeterminate = true; },
  'sorted up': el => put(el.closest('th'), 'aria-sort', 'ascending'), 'sorted down': el => put(el.closest('th'), 'aria-sort', 'descending'),
  minimum: el => value(el, el.min), maximum: el => value(el, el.max),
  empty: el => { el.placeholder = el.value; el.value = ''; }, 'read only': el => { el.readOnly = true; },
  // the library writes aria-invalid from the error; an input of the form tile that has none is marked here
  'not valid': el => { const error = errorOf(el); if (error) error.hidden = false; else put(el, 'aria-invalid', true); },
};
const errorOf = el => el.closest('[data-part="field"]')?.querySelector('[data-el="error"]');
const FORM = /-(?:field|fields)$/.test(part), was = new Map(); // in the group "Form" a field is shown in its state, and goes back to it
const clear = el => {
  if (root.activeElement) root.activeElement.blur();
  if (FORM) { el.value = el.defaultValue; for (const [name, value] of was.get(el) ?? []) put(el, name, value); return; }
  if ('disabled' in el) el.disabled = false;
  if (el.matches(TICK)) turn(el, false);
  if (el.localName === 'select') { el.value = [...el.options].find(o => o.defaultSelected).value; cell.querySelector('[data-el="error"]').hidden = true; }
  if (el.type === 'search') { el.value = el.defaultValue; el.placeholder = ''; }
  if (el.dataset.el === 'link') put(el, 'data-visited', null);
  if (el.matches('th button')) put(el.closest('th'), 'aria-sort', null);
  put(el, 'aria-busy', null);
  if (el.dataset.el === 'row') for (const o of all('[aria-current]')) put(o, 'aria-current', null);
  if (el.dataset.el === 'step') put(el, 'aria-disabled', false);
  if (el.dataset.el === 'summary') { for (const d of all('details')) d.open = false; }
  if (el.dataset.el === 'item' || el.dataset.el === 'tab' || el.dataset.el === 'switch' || has(el, 'aria-pressed')) turn(el, false);
  if (el.type === 'range') value(el, el.defaultValue);
  if (el.type === 'text') { el.value = el.defaultValue; el.placeholder = ''; el.readOnly = false; const error = errorOf(el); if (error) error.hidden = true; }
};

let targets = [];
/** The controls and rows that are drawn in different ways: one of each kind, with the states that it takes. */
function find() {
  const kinds = new Map();
  for (const el of over().querySelectorAll('[data-el], th button')) {
    const own = TAKES[part]?.[el.dataset.el ?? 'head'], button = part !== 'button' && el.dataset.part === 'button', text = part === 'sheet' && el.localName === 'input';
    let states = own ?? (button ? BUTTON : text ? ['focus'] : null);
    if (!states || !el.getClientRects().length) continue;
    if (FORM && el.ariaInvalid === 'true') states = ['focus'];
    // only an app that sets aria-pressed has a button that is on
    if (!own || part === 'button') states = states.filter(s => s !== 'on' || has(el, 'aria-pressed'));
    const kind = [el.closest('[data-part]')?.className, el.className, el.dataset.el, has(el, 'data-all'), has(el.closest('th') ?? el, 'data-number'), FORM && ['date', 'password'].includes(el.type) ? el.type : '', FORM && el.ariaInvalid === 'true' ? 'wrong' : '', el.textContent.trim() ? 'words' : '', ...[...el.children].map(c => c.className)].join('|');
    const old = kinds.get(kind);
    if (!old || states.length > old.states.length) kinds.set(kind, { el, states });
  }
  targets = [...kinds.values()];
  if (FORM) for (const { el } of targets) was.set(el, ['disabled', 'readonly', 'aria-invalid', 'placeholder'].map(name => [name, el.getAttribute(name)]));
  return targets.map(({ el, states }, id) => ({ id, states, name: nameOf(el), disabled: !!el.disabled, ...about(el) }));
}
const about = el => {
  const text = words(el).filter(w => !el.matches('input') || w.el === el);
  return { box: box(el), text: text.map(plain), icon: !text.length && el.matches('button, a'), mark: el.matches('[data-el="switch"], summary, [type="range"]') || (el.matches(TICK) && (el.checked || el.indeterminate)), entry: el.matches('input:not([type="range"]), textarea, select') };
};

/** What the browser moves now, but for what only fades or takes a colour. */
const PAINT = /^(?:opacity|visibility|display|overlay|content-?visibility|fill|stroke|filter|(?:-webkit-)?backdrop-?filter|box-?shadow|text-?shadow|.*color|(?:fill|stroke|flood|stop)-?opacity)$/i;
const isPaint = (name, value) => PAINT.test(name) || (name.startsWith('--') && (CSS.supports('color', value) || !/\d(?:px|%|deg|turn|r?em)?\s*$/.test(value)));
function moving() {
  const found = [];
  for (const a of new Set([...document.getAnimations(), ...root.getAnimations()])) {
    const time = a.effect?.getComputedTiming(), el = a.effect?.target;
    if (!time || !el || time.activeDuration <= 20) continue;
    for (const frame of a.effect.getKeyframes()) for (const [name, v] of Object.entries(frame)) {
      if (['offset', 'computedOffset', 'easing', 'composite'].includes(name) || isPaint(name, String(v))) continue;
      found.push({ name: nameOf(el) + (a.effect.pseudoElement ?? ''), property: name.replace(/^(?!--)[a-zA-Z]+$/, n => n.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)), ms: Math.round(time.duration) });
    }
  }
  return found;
}

// ---- boxes ------------------------------------------------------------------------------------------------------------------------
const STYLES = ['display', 'width', 'height', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopStyle', 'borderBottomStyle',
  'borderTopLeftRadius', 'borderBottomRightRadius', 'boxShadow', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'rowGap', 'columnGap'];
// the shape of a shadow, not its colour: a look in other colours is the same look
const shape = (name, v) => name === 'boxShadow' ? v.replace(/(?:rgba?|color|oklch|oklab|lab|lch)\([^)]*\)/g, '') : name === 'fontFamily' ? v.replace(/"[^"/]*\//g, '"') : v;
const styles = () => Object.fromEntries(all('[data-el]').map((el, i) => { const s = getComputedStyle(el); return [`${i} ${el.dataset.el}`, STYLES.map(n => shape(n, s[n]))]; }));

const EDGE = 1.5; // half a pixel of layout and the round of a glyph
function fits(limit, where) {
  const out = [], bad = (el, reason) => out.push({ name: nameOf(el), reason });
  const past = (a, b) => Math.max(b.x - a.x, b.y - a.y, a.x + a.w - b.x - b.w, a.y + a.h - b.y - b.h);
  const list = words(where);
  for (const w of list) {
    if (w.el.matches('select')) { if (w.full.w > w.el.clientWidth - 40) bad(w.el, `"${w.text}" is wider than its place`); continue; }
    if (part === 'table' && w.el.closest('table')) { if (w.rect.w > 2 && !w.el.closest('caption') && w.el.scrollWidth > w.el.clientWidth + 1) bad(w.el, `"${w.text}" is wider than its column`); continue; } // the box of a table scrolls
    if (w.el.matches('input')) { if (w.el.scrollWidth > w.el.clientWidth + 1) bad(w.el, `"${w.text}" is wider than its field`); continue; }
    const scrolls = up(w.el).find(e => /auto|scroll/.test(getComputedStyle(e).overflowY)), home = w.el.closest(CONTROL);
    const cut = up(w.el).filter(e => !/visible|auto|scroll/.test(getComputedStyle(e).overflowX)).map(box);
    const over = Math.max(...cut.map(c => past({ ...w.full, ...w.ink, x: w.full.x, w: w.full.w }, c)), !scrolls || limit !== cell ? 0 : past(w.full, box(scrolls)), home ? Math.max(box(home).x - w.full.x, w.full.x + w.full.w - box(home).x - box(home).w) : 0);
    if (over > EDGE) bad(w.el, `"${w.text}" is cut or goes ${Math.round(over)} px out of its box`);
  }
  // a sign in an input stands beside its words
  if (['select', 'search'].includes(part)) for (const w of list.filter(w => w.el.matches('select, input'))) for (const sign of w.el.parentElement.children) {
    const s = box(sign), long = Math.max(w.full.w, w.el.localName === 'input' ? w.el.clientWidth - parseFloat(getComputedStyle(w.el).paddingLeft) - parseFloat(getComputedStyle(w.el).paddingRight) : 0);
    if (sign !== w.el && seen(sign) && s.w && Math.min(s.x + s.w, w.full.x + long) - Math.max(s.x, w.full.x) > EDGE) bad(w.el, `a sign lies on the place of "${w.text}"`);
  }
  const gone = [];
  for (const el of where.querySelectorAll('[data-el]')) {
    if (gone.some(g => g.contains(el)) || !el.getClientRects().length || !seen(el) || el.matches('dialog, [popover], [data-part="toast"]') || el.closest('dialog, [popover]') !== (where === cell ? null : where) || (part === 'table' && el.localName === 'table')) continue;
    const scrolls = up(el).find(e => /auto|scroll/.test(getComputedStyle(e).overflowY)), room = box(limit), a = box(el);
    if (scrolls && limit !== cell) { a.y = room.y; a.h = 0; }
    if (past(a, room) > EDGE) gone.push(el), bad(el, `goes ${Math.round(past(a, room))} px out of ${limit === cell ? 'its tile' : 'the sheet'}`);
  }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.el === b.el && a.text === b.text) continue;
    const lap = (p, s) => Math.min(a.ink[p] + a.ink[s], b.ink[p] + b.ink[s]) - Math.max(a.ink[p], b.ink[p]);
    if (lap('x', 'w') > EDGE && lap('y', 'h') > EDGE) bad(a.el, `"${a.text}" and "${b.text}" lie on each other`);
  }
  return out;
}
/** A control that is smaller than 44 px can have a larger place to tap, drawn by a pseudo element or a label. */
function hits() {
  const out = [];
  for (const el of over().querySelectorAll(CONTROL)) {
    // a link in a text has the height of its line
    if (!el.getClientRects().length || !seen(el) || (el.localName === 'a' && getComputedStyle(el).display === 'inline')) continue;
    el.scrollIntoView({ block: 'nearest' });
    // the words of a checkbox are its place too
    const label = el.closest('label'), r = box(label?.control === el ? label : el), half = 21.5, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const own = (x, y) => { const at = root.elementFromPoint(x, y); return !!at && (el.contains(at) || at.closest('label')?.control === el); };
    const w = r.w >= 43.5 || (own(cx - half, cy) && own(cx + half, cy)), h = r.h >= 43.5 || (own(cx, cy - half) && own(cx, cy + half));
    if (!w || !h) out.push({ name: nameOf(el), reason: `${Math.round(r.w)} by ${Math.round(r.h)} px, not 44 by 44` });
  }
  for (const el of all('[data-part="table"]')) el.scrollTo(0, 0);
  return out;
}

window.check = {
  find, styles, moving, hits,
  el: id => targets[id].el,
  up: (id, n) => up(targets[id].el)[n] ?? null,
  depth: id => up(targets[id].el).length,
  // the library answers a change in a task of its own: aria-invalid comes after the error shows
  apply: async (id, state) => { APPLY[state](targets[id].el); await new Promise(done => setTimeout(done)); return about(targets[id].el); },
  about: id => about(targets[id].el),
  clear: id => clear(targets[id].el),
  // the places of all other targets, for a press that moves them
  others: id => { const own = targets[id].el; return [...over().querySelectorAll(CONTROL)].filter(el => el !== own && !own.contains(el)).map(el => ({ shown: !!el.getClientRects().length && seen(el), name: nameOf(el), text: el.textContent.trim(), box: box(el) })); },
  view: name => { view = name; dressed(); },
  still: on => { still = on; dressed(); },
  words: () => words(over()).map(plain),
  bareStyles: () => { root.adoptedStyleSheets = [LOOK[0], LOOK[1]]; const s = styles(); dressed(); return s; },
  size: (w, h) => { Object.assign(host.style, { width: `${w}px`, height: `${h}px` }); },
  fits: () => fits(cell, cell),
  cell: () => box(cell),
  hiddenShown: () => all('[hidden], [data-el="note"]:not(:popover-open), dialog:not([open])').filter(el => el.getClientRects().length).map(nameOf),
  // the opened thing of a sheet or a toast
  open: () => { all('[data-opens], [data-toasts]')[0].click(); root.activeElement?.blur(); },
  layer: () => { const el = cell.querySelector(part === 'sheet' ? 'dialog' : '[data-el="note"]'); return { name: nameOf(el), box: box(el), shown: !!el.getClientRects().length && seen(el) }; },
  layerFits: () => { const el = cell.querySelector(part === 'sheet' ? 'dialog' : '[data-el="note"]'); return fits(el, el); },
  marks: () => all(TICK).map(el => ({ ...box(el), name: nameOf(el) })),
  leader: state => { const el = cell.querySelector('[data-all]'); el.checked = state === 'on'; el.indeterminate = state === 'some'; return box(el); },
  kinds: () => all('[data-kind]').map(el => { const sign = [...el.children].find(c => !has(c, 'data-el') && c.getClientRects().length); return { kind: el.dataset.kind, sign: sign ? box(sign) : null }; }),
  links: () => {
    const inText = all('[data-el="text"] a'), sheet = front.replace(/\s+/g, ' '), out = [];
    if (inText.some(a => !/underline/.test(getComputedStyle(a).textDecorationLine) && getComputedStyle(a).borderBottomWidth === '0px')) out.push('a link in a text has no line under it: colour alone does not say it');
    if (!/:visited/.test(sheet)) out.push('no rule for :visited');
    const out_ = cell.querySelector('[rel~="external"]'), s = getComputedStyle(out_, '::after'), own = getComputedStyle(cell.querySelector('a:not([rel])'), '::after');
    if (s.content === own.content && ![...out_.children].length) out.push('one that leaves the site has no sign');
    return out;
  },
  danger: () => {
    const act = cell.querySelector('[data-el="act"]'), keep = cell.querySelector('[data-el="keep"]'), out = [], a = box(act), k = box(keep), s = getComputedStyle(act), t = getComputedStyle(keep);
    const form = c => [c.borderTopWidth, c.borderRightWidth, c.borderTopStyle, c.borderTopLeftRadius, shape('boxShadow', c.boxShadow)].join();
    if (form(s) === form(t)) out.push({ rule: 'state', reason: 'the act has the form of the way back: only its words and its colour are others' });
    const right = a.x - k.x - k.w, under = a.y - k.y - k.h;
    if (Math.max(right, under) < 12) out.push({ rule: 'fit', reason: `the act stands ${Math.round(Math.max(right, under))} px from the way back, not 12 or more after it` });
    return out;
  },
  columns: () => all('[data-number]').filter(c => { const w = document.createRange(); w.selectNodeContents(c); const r = w.getBoundingClientRect(), b = box(c); return b.x + b.w - r.right > 24; }).slice(0, 1).map(c => `"${c.textContent}" is a number and does not stand at the right of its column`),
  scroll: (x, y) => { const el = cell.querySelector('[data-part="table"]'), head = el.querySelector('thead').getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop; el.scrollTop = y ? head + y : 0; el.scrollLeft = x; },
  scroller: on => { const el = cell.querySelector('[data-part="table"]'); if (on) el.focus({ focusVisible: true }); else root.activeElement?.blur(); return box(el); },
  stays: what => { const b = box(cell.querySelector('[data-part="table"]')), r = box(cell.querySelector(what === 'head' ? 'thead th:nth-child(2)' : 'tbody tr:nth-child(2) > :first-child')); const x = Math.max(r.x, b.x), y = Math.max(r.y, b.y), w = Math.min(r.x + r.w, b.x + b.w) - x, h = Math.min(r.y + r.h, b.y + b.h) - y; return w > 8 && h > 8 ? { x, y, w, h } : null; },
  foot: px => host.style.setProperty('--foot', `${px}px`),
  // more content than the screen holds: something in the sheet scrolls, the end can be reached and so can the close control
  scrolls: () => {
    const sheet = cell.querySelector('dialog'), body = sheet.querySelector('[data-el="body"]'), last = [...body.querySelectorAll('[data-el]')].at(-1), close = sheet.querySelector('[data-el="close"]'), long = document.createElement('p');
    long.style.cssText = 'height: 1200px; flex: none; margin: 0;';
    body.prepend(long);
    const r = box(sheet), inside = el => { const b = box(el); return b.y >= -1 && b.y + b.h <= innerHeight + 1 && b.y >= r.y - 1 && b.y + b.h <= r.y + r.h + 1; }, faults = [];
    if (r.y < -1 || r.y + r.h > innerHeight + 1) faults.push('a long sheet is higher than the screen');
    last.scrollIntoView();
    if (!inside(last)) faults.push('the end of a long body cannot be reached: nothing scrolls');
    close.scrollIntoView();
    if (!inside(close)) faults.push('the close control of a long sheet cannot be reached');
    long.remove();
    return faults;
  },
  errorMoves: () => { const input = cell.querySelector('[data-el="input"]'), error = cell.querySelector('[data-el="error"]'), was = box(input); error.hidden = false; const now = box(input), f = fits(cell, cell); error.hidden = true; return { px: Math.max(Math.abs(was.y - now.y), Math.abs(was.x - now.x)), fits: f }; },
  openEach: () => all('details').flatMap(d => { d.open = true; return fits(cell, cell); }),
  range: () => { const el = cell.querySelector('[type="range"]'); value(el, el.max); const f = fits(cell, cell); value(el, el.defaultValue); return f; },
};

// ---- front.js: it draws, and writes no state -------------------------------------------------------------------------------------------
window.front = { wrote: [], stop: null };
if (start) {
  const STATE = /^(?:aria-.+|role|tabindex|hidden|open|disabled|value|checked|selected|data-(?:at|count|mode|el|part|value|many|controlled))$/;
  const log = new MutationObserver(list => { for (const r of list) if (STATE.test(r.attributeName)) window.front.wrote.push(`${r.attributeName} on ${nameOf(r.target)}`); });
  await new Promise(done => setTimeout(done));
  log.observe(root, { subtree: true, attributes: true });
  const at = root.activeElement, code = await import(start);
  if (typeof code.start !== 'function') window.front.wrote.push('no start(root) is exported');
  else { window.front.stop = code.start(root); if (typeof window.front.stop !== 'function') window.front.wrote.push('start(root) gives back no stop()'); }
  await new Promise(done => setTimeout(done, 120));
  if (root.activeElement !== at) window.front.wrote.push('the focus');
  log.disconnect();
}
await Promise.allSettled([...document.fonts].map(f => f.load()));
window.ready = true;
