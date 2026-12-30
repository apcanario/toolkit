// The browser half of front-check.mjs: it dresses one part in one look, puts it in a state, and says where the words, the controls and the boxes are.
// It judges geometry and styles here; paint is judged from pixels in front-check.mjs.
import { mount, sync } from '/lib/core.js';

const { part, bare, markup, front, lib, frame, modules, start, draws, played, seed, unseen, own: OWN_FILE } = JSON.parse(document.getElementById('data').textContent);
// each frame that a drawing asks for is counted: at rest there are none
let asked = 0;
{ const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { asked++; return raf(f); }; }
const library = {};
for (const name of modules) library[name] = await import(`/lib/${name}.js`);
const refit = part === 'fit' ? (await import('/lib/fit.js')).fitAll : () => {};

const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const EVERY = '*, *::before, *::after, *::backdrop';
const RANGE = [':-webkit-slider-thumb', ':-webkit-slider-runnable-track', ':placeholder', ':details-content'];
const each = rule => [EVERY, ...RANGE.map(p => `*:${p}`)].map(s => `${s} { ${rule} }`).join('\n');
const LOOK = played ? [lib, frame, front].map(sheetOf) : []; // of a part they stand in the page, in this order: OWN
// an instrument: the layout of the library comes first, as on the switchboard
if (played) LOOK.unshift(sheetOf(played.lib)), LOOK.push(sheetOf(played.css));
const STILL = sheetOf(each('transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; caret-color: transparent !important;') + ':host { transition: none !important; }');
const PLAIN = 'text-shadow: none !important;', WORDS = `*, *::before, *::after, *::placeholder`;
const BAR = 'text-decoration: line-through solid currentcolor 1em !important; text-decoration-skip-ink: none !important;';
const VIEW = {
  look: null,
  // the words are gone: what is behind them
  bare: sheetOf(`${WORDS} { ${PLAIN} -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } *::placeholder { color: transparent !important; } [data-part="signature"] svg text { fill: transparent !important; }`),
  // a bar in the colour of the words, with each opacity that is on them: what the ink of the words is at each point
  // only on the element that holds the words: the bar of a parent would lie under that of its child, and a child that one can see through would look strong. "inner": words in an element that has words itself
  bars: sheetOf(`${WORDS} { ${PLAIN} text-decoration: none !important; } [data-words="outer"] { ${BAR} } input::placeholder, textarea::placeholder { ${BAR} }`),
  inner: sheetOf(`${WORDS} { ${PLAIN} text-decoration: none !important; } [data-words="inner"] { ${BAR} }`),
  // words that are cut out of a background: the same place with no background
  uncut: sheetOf(`${WORDS} { ${PLAIN} } [data-cut-words] { background: none !important; -webkit-text-fill-color: transparent !important; }`),
};

const host = document.getElementById('host'), root = host.shadowRoot, cell = root.querySelector('[data-cell]'), OWN = root.querySelectorAll('style');
let still = true, view = 'look';
const dressed = () => { root.adoptedStyleSheets = [...LOOK, still && STILL, VIEW[view]].filter(Boolean); };

// as the switchboard does it: each live element goes to its place and takes the classes of the place
cell.innerHTML = bare;
const live = {};
for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
const stamp = document.createElement('template');
stamp.innerHTML = markup;
// the markup of an instrument has the place of a field, a lane, a step or a row one time; the part has many (spread() of gallery/board.js)
if (played) {
  for (const at of ['field', 'lane', 'finger', 'step', 'row', 'channel'].map(name => `[data-el="${name}"]:not([data-centre])`)) {
    const one = stamp.content.querySelector(at), many = (at.includes('"step"') && cell.querySelector('[data-el="row"]') || cell).querySelectorAll(at).length;
    if (stamp.content.querySelectorAll(at).length > 1) continue; // the one markup of the base has them all
    for (let i = 1; one && i < many; i++) one.after(one.cloneNode(true));
    if (!many) one?.remove();
  }
  for (const el of stamp.content.querySelectorAll('[data-el]')) if (!live[el.dataset.el]) el.removeAttribute('data-el');
}
const used = {}, places = [...stamp.content.querySelectorAll('[data-el]')];
cell.append(stamp.content);
for (const place of places) {
  const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
  el.className = place.className;
  if (!el.matches('dialog, [popover], [data-part="toast"]') || el.matches('[popover] [popover]')) place.parentNode.insertBefore(el, place);
  el.append(...place.childNodes);
  place.remove();
}
for (const el of cell.querySelectorAll('[data-part="toast"]')) el.dataset.time = '0';
dressed();
mount(root);
if (['compare', 'stage', 'handles'].includes(part)) { cell.querySelector('[data-el="more"]').click(); cell.querySelector('[data-el="more"]').click(); } // nearer, so that all of its buttons are there and none is at an end
if (part === 'handles') { const one = cell.querySelector('[data-el="box"]'); one.setAttribute('data-x', 190); one.setAttribute('data-y', 380); sync(cell); } // and the box with all its handles in view there: else the focus moves the work, and that is no mark
if (part === 'undo') { const el = cell.querySelector('[data-part="undo"]'), nothing = () => {}; for (const words of ['Move the title', 'Add a chair', 'Call it Kitchen']) library.undo.did(el, { words, back: nothing, forward: nothing }); library.undo.back(el); } // one went back: both buttons can be pressed, and the line says it

if (part === 'page-strip') cell.querySelector('[data-part="page-strip"]').setAttribute('data-controlled', ''); // the check writes the states, and the library would write what is true

const box = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
// the link to the content is a point in the bar until it has the focus: nobody sees it, and top-bar.css hides it, not the look
const PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Cpath fill='%23f2c14e' d='M0 0h480v320H0z'/%3E%3Cpath fill='%23101014' d='M0 230h480v90H0z'/%3E%3Cpath fill='%23d8433f' d='M232 48v150H112z'/%3E%3Cpath fill='%23fff' d='M248 80v118h96z'/%3E%3Cpath fill='%23101014' d='M104 210h272l-40 40H144z'/%3E%3C/svg%3E";
const UNSEEN = '[data-part="file-preview"][data-is="picture"] [data-el="kind"], [data-el="skip"]:not(:focus), [data-part="tag-field"] > [data-el="count"], [data-part="tag-field"] > [data-el="told"], [data-part="upload"] [data-el="of"], [data-part="upload"]:has([data-el="area"] > [data-el="rows"]) > [data-part="progress"] > [data-el="label"], [data-part="upload"] [data-el="area"]:has(> [data-el="rows"]:not([hidden])) > [data-el="call"], [data-part="move-by-hand"] > [data-el="told"], [data-part="plan"] > [data-el="told"], [data-part="signature"] > [data-el="told"], [data-part="signature"]:not([data-way="type"]) [data-el="name"], [data-part="signature"][data-way="type"] [data-el="hint"], [data-part="count"] > [data-el="words"], [data-el="mark"]:has(> [data-part="count"]) > [data-el="name"], [data-part="person"][data-alone] [data-el="text"], [data-part="large-picture"] [data-el="told"], [data-part="stars"] [data-el="words"], [data-part="picture-row"] > [data-el="told"], [data-part="at-name"] > [data-el="told"], [data-part="text-editor"] > [data-el="input"], [data-part="floating-button"][data-small] [data-el="words"], [data-part="several-notes"] > [data-el="told"], [data-part="grey-forms"] > [data-el="said"] > :is([data-el="start"], [data-el="done"]), [data-part="used-space"][data-small] > :is([data-el="label"], [data-el="said"]), [data-part="used-space"][data-small] > [data-el="said"] > *' + unseen.map(s => `, ${s}`).join(''), seen = el => !el.closest(UNSEEN) && el.checkVisibility({ opacityProperty: true, checkOpacity: true, visibilityProperty: true, checkVisibilityCSS: true, contentVisibilityAuto: true }) && getComputedStyle(el).visibility !== 'hidden'; // two names for one question: WebKit knows the older one
const nameOf = el => { const e = el.closest?.('[data-el]') ?? el, inner = e === el ? '' : ' '; return (e.dataset?.el ?? '') + inner + (el.getAttribute('class') ? '.' + el.getAttribute('class').trim().split(/\s+/).join('.') : ''); };
const CONTROL = 'button, a[href], input, select, textarea, summary, [role="option"], [data-part="tree"] [data-el="line"], [data-part="tree"] [aria-expanded] > [data-el="turn"], [role="separator"][tabindex], [data-part="table-in-levels"] [aria-expanded] > [data-el="name"]';
const all = selector => [...cell.querySelectorAll(selector)];
// a sheet or a note that is open lies over the rest: what is under it is looked at while it is closed
const over = () => cell.querySelector('dialog[open], :popover-open, [data-part="drawer"][data-open], [data-part="reader"] [data-el="menu"][open]') ?? cell;
const up = el => { const list = []; for (let e = el; e && e !== cell; e = e.parentElement) list.push(e); return list; };
/** It is in a row of pictures, wholly beside what is in view: one goes there. An item of which a piece is in view is not aside, so one that is cut is found. */
const aside = el => { const item = el.closest('[data-part="picture-row"] [data-el="item"]'); if (!item) return false; const a = item.getBoundingClientRect(), b = item.parentElement.getBoundingClientRect(); return Math.min(a.right, b.right) - Math.max(a.left, b.left) <= 5; }; // 5: the row has 4 px more at its sides, for the mark of the focus
/** What can cut an element: all round it up to an open popover, which lies over the page. What holds that one in the markup does not cut it. */
const cutters = el => { const list = up(el), top = list.findIndex(e => e.matches(':popover-open, dialog:modal')); // what lies over the page is cut by nothing round it
  return top < 0 ? list : list.slice(0, top + 1); };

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
/** The letters of a line that stands, turned to the right: what is the top of a line that lies is its right side. */
const standing = (el, s, r, text) => { const { y, h } = letters(el, s, { y: 0, h: r.w }, text); return { x: r.x + r.w - y - h, w: h }; };
/** The words of an input have no box. A canvas does not know digits of one width, so the browser sets the same words in a line that nobody sees. */
const probe = document.createElement('span');
function widthOf(s, text) {
  probe.style.cssText = `all: initial; position: absolute; visibility: hidden; white-space: pre; ${['fontStyle', 'fontWeight', 'fontSize', 'fontFamily', 'fontStretch', 'fontVariantNumeric', 'fontFeatureSettings', 'letterSpacing', 'textTransform'].map(n => `${n.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}: ${s[n]} !important`).join('; ')}`;
  probe.textContent = text;
  if (!probe.isConnected) root.append(probe);
  return probe.getBoundingClientRect().width;
}
/** What stands in the first line of a text area. */
const firstLine = (el, text, room, s) => { if (el.localName !== 'textarea') return text; let line = ''; for (const word of text.split(' ')) { if (line && widthOf(s, `${line} ${word}`) > room) break; line += `${line && ' '}${word}`; } return line; };
// what scrolls in its own box: a table, a drawing, the text beside its list, the page of a reader
const TABLES = ['table', 'work-table', 'pick-rows', 'open-rows', 'own-columns', 'cells-to-edit', 'huge-table', 'table-in-levels'], MANY = ['pick-rows', 'act-on-many'].includes(part), SCROLLS = [...TABLES, 'commands', 'wide', 'contents', 'reader'];
/** The rectangles of the words of `from`, each cut by what clips it. */
function words(from = cell) {
  // the link to the content lies over the start of the bar while it has the focus: what is under it is covered
  const skip = part === 'top-bar' && from.querySelector('[data-el="skip"]:focus'), lid = skip && box(skip), under = r => lid && r.x < lid.x + lid.w && r.x + r.w > lid.x && r.y < lid.y + lid.h && r.y + r.h > lid.y;
  const out = [], walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT);
  const add = (el, rects, text, s = getComputedStyle(el)) => {
    const size = parseFloat(s.fontSize);
    const clip = cutters(el).filter(e => !el.matches('input') || e !== el).filter(e => getComputedStyle(e).overflowX !== 'visible' || getComputedStyle(e).overflowY !== 'visible').map(box);
    // the buttons of the rows stay at the end, and the words of the other cells go under them
    const stays = part === 'work-table' && el.closest('table') && !el.closest('caption, [data-act]') && box(cell.querySelector('thead [data-act]'));
    // long words end in three dots, and after them is the room of the cell: no ink of a word is there
    const long = TABLES.includes(part) && el.closest('[data-long]'); if (long && long.scrollWidth > long.clientWidth) { const c = box(long), off = parseFloat(getComputedStyle(long).paddingInlineEnd) + 2 * size; clip.push({ x: s.direction === 'rtl' ? c.x + off : c.x, y: -1e5, w: c.w - off, h: 2e5 }); }
    const short = part === 'cut-words' && el.closest('[data-part="cut-words"]:not([data-open]) :is([data-el="start"], [data-el="words"]:not(:has(> [data-el="start"])))'); if (short) { const c = box(short), off = 2 * size; clip.push({ x: s.direction === 'rtl' ? c.x + off : c.x, y: -1e5, w: c.w - off, h: 2e5 }); } // the three dots of the last line, too
    if (stays) clip.push(getComputedStyle(el).direction === 'rtl' ? { x: stays.x + stays.w, y: -1e5, w: 1e5, h: 2e5 } : { x: stays.x - 1e5, y: -1e5, w: 1e5, h: 2e5 });
    for (const r of rects) {
      if (lid && el !== skip && under(r)) continue;
      let [l, t, right, b] = [r.x, r.y, r.x + r.w, r.y + r.h];
      for (const c of clip) { l = Math.max(l, c.x); t = Math.max(t, c.y); right = Math.min(right, c.x + c.w); b = Math.min(b, c.y + c.h); }
      const ink = letters(el, s, r, text), cut = /text/.test(s.backgroundClip);
      const deep = part === 'reader' ? [Math.min(b, ink.y + ink.h) - Math.max(t, ink.y), ink.h] : [b - t, r.h]; // the box of a line that is cut on purpose is lower than its face, and its letters are whole
      if (SCROLLS.includes(part) && (deep[0] < deep[1] * .8 || right - l < r.w * .8)) continue; // it is half under the edge of the box, which scrolls
      if (part === 'cut-words' && b - t < r.h * .5 && el.closest('[data-part="cut-words"]:not([data-open]) [data-el="words"]')) continue; // a line that is cut away on purpose
      if (cut) put(el, 'data-cut-words', '');
      const inner = !!el.parentElement?.closest('[data-words]') && cell.contains(el.parentElement.closest('[data-words]'));
      put(el, 'data-words', inner ? 'inner' : 'outer');
      out.push({ text, name: nameOf(el), ink: s.writingMode.startsWith('vertical') ? { ...standing(el, s, r, text), y: t, h: Math.max(0, b - t) } : { ...ink, x: l, w: Math.max(0, right - l - (right === r.x + r.w && parseFloat(s.letterSpacing) > 0 ? parseFloat(s.letterSpacing) : 0)) } /* the space after the last letter has no ink */, size, large: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), full: r, inner, on: ['[data-now]', '[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"], [aria-current="true"]'].map((s, i) => el.closest(s) && ['now', 'on'][i]).filter(Boolean).join(', '), rect: { x: l, y: t, w: right - l, h: b - t }, off: !!el.closest(':disabled, [aria-disabled="true"]') || !!el.closest('label')?.control?.disabled, el, cut, dots: ['date', 'time', 'password'].includes(el.type), date: ['date', 'time'].includes(el.type) });
    }
  };
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    // the words of an option are in the list of the browser; what is chosen is read below
    if (!n.data.trim() || !seen(n.parentElement) || n.parentElement.closest('select')) continue;
    if (n.parentElement.matches('td:has(> [data-field])')) continue; // the field lies over them: showsThrough() asks if its ground is whole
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
    const room = r.w - pad('Left') - pad('Right'), wide = Math.min(room, ['date', 'time'].includes(el.type) ? widthOf(s, text) * .8 : widthOf(s, firstLine(el, text, room, s))), free = room - wide;
    const rtl = inner.direction === 'rtl', at = { center: free / 2, right: free, end: rtl ? 0 : free, start: rtl ? free : 0 }[s.textAlign] ?? 0, high = parseFloat(s.fontSize) * 1.2, mid = r.y + pad('Top') + (el.localName === 'textarea' ? parseFloat(s.lineHeight) : r.h - pad('Top') - pad('Bottom')) / 2; // a text area begins at its top
    add(el, [{ x: r.x + pad('Left') + at, y: mid - high / 2, w: wide, h: high }], text, s);
  }
  return out;
}
const plain = ({ el, ...rest }) => rest;

// ---- the states -----------------------------------------------------------------------------------------------------------------
const PICKS = ['combobox', 'multiselect'].includes(part); // a field with a list to pick from
const FOLDS = ['top-bar', 'breadcrumbs', 'page-head', 'form-steps'].includes(part); // a row whose links fold into a box
const PRESS = ['hover', 'focus', 'pressed'], BUTTON = [...PRESS, 'disabled', 'busy', 'on'], PLAIN_BUTTON = 'a button with no name';
const TAKES = {
  button: { button: BUTTON }, choice: { item: [...PRESS, 'chosen', 'disabled'] }, switch: { switch: [...PRESS, 'on', 'disabled'] },
  slider: { input: ['focus', 'dragging', 'disabled', 'minimum', 'maximum'] }, tabs: { tab: [...PRESS, 'chosen', 'disabled'] },
  disclosure: { summary: [...PRESS, 'open'] }, pager: { step: [...PRESS, 'at an end'] },
  field: { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'] }, row: { row: ['current'] }, card: {},
  'slider-ticks': { input: ['focus', 'held', 'disabled', 'minimum', 'maximum'] }, 'tick-row': { 'tick-row': [...PRESS, 'done', 'disabled'] },
  'edit-list': { name: ['focus'], up: [...PRESS, 'first'], down: [...PRESS, 'last'], remove: [...PRESS, 'disabled'], field: ['focus'], add: [...PRESS, 'disabled'] },
  tiles: { tile: [...PRESS, 'open', 'disabled'] }, gallery: { item: [...PRESS, 'chosen', 'disabled'], full: ['focus'] },
  'grouped-list': { more: PRESS, [PLAIN_BUTTON]: PRESS }, 'long-press': { held: [...PRESS, 'disabled'] }, fit: { words: PRESS }, 'hidden-controls': { 'hidden-controls': ['hidden'], [PLAIN_BUTTON]: PRESS },
  'small-question': { keep: [...PRESS], act: [...PRESS] }, 'open-rows': { turn: [...PRESS, 'open', 'disabled'], every: PRESS, head: [...PRESS, 'sorted up', 'sorted down'], again: PRESS },
  'own-columns': { open: [...PRESS, 'open'], head: [...PRESS, 'sorted up', 'sorted down'], bar: ['hover', 'pressed'], shown: [...PRESS, 'on', 'stays'], sign: [...PRESS, 'off'], reset: [...PRESS, 'off'] }, 'huge-table': { head: [...PRESS, 'sorted up', 'sorted down'] }, 'list-to-select': { item: [...PRESS, 'chosen', 'off'] }, 'move-by-hand': { handle: [...PRESS, 'off'], up: [...PRESS, 'first'], down: [...PRESS, 'last'] }, count: { thing: PRESS }, person: { rest: PRESS }, 'cut-words': { all: PRESS }, 'several-notes': { action: PRESS, close: PRESS, rest: PRESS }, 'grey-forms': {}, 'message-to-close': { action: [...PRESS, 'busy'], shut: PRESS }, 'app-message': { action: [...PRESS, 'busy'], shut: PRESS }, 'button-group': { button: [...PRESS, 'disabled', 'busy'] }, commands: { opener: PRESS, input: ['focus'], close: PRESS, option: [...PRESS, 'marked', 'off'] }, tour: { opener: PRESS, back: [...PRESS, 'at an end'], forward: PRESS, close: PRESS }, 'time-field': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], opener: [...PRESS, 'open', 'disabled'], option: [...PRESS, 'chosen', 'off'] }, 'pick-in-levels': { opener: [...PRESS, 'open', 'empty', 'not valid', 'disabled'], option: [...PRESS, 'branch open', 'chosen', 'holds the chosen', 'off'], back: PRESS }, 'product-menu': { opener: [...PRESS, 'open'], link: [...PRESS, 'current'], more: PRESS }, 'error-page': { title: ['focus'], action: [...PRESS, 'busy'], offer: PRESS }, 'used-space': { offer: PRESS }, 'cells-to-edit': { head: [...PRESS, 'sorted up', 'sorted down'], cell: ['hover', 'focus'], entry: ['focus'] },
  'table-in-levels': { row: ['hover', 'focus', 'on its way', 'failed'], name: ['hover', 'pressed', 'open'] }, 'filter-rules': { what: ['hover', 'focus'], test: ['hover', 'focus'], value: ['hover', 'focus'], remove: PRESS, more: PRESS, other: PRESS, first: PRESS },
  // step AR-18.17
  month: { before: [...PRESS, 'off'], after: [...PRESS, 'off'], day: [...PRESS, 'picked', 'today', 'not free', 'off'] }, date: { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], opener: [...PRESS, 'open', 'disabled'], before: [...PRESS, 'off'], after: [...PRESS, 'off'], day: [...PRESS, 'picked', 'today', 'not free', 'off'] },
  'any-colour': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], opener: [...PRESS, 'open', 'disabled'], area: PRESS, hue: PRESS, option: [...PRESS, 'chosen'] }, stars: { box: [...PRESS, 'chosen', 'disabled'], clear: PRESS, votes: PRESS },
  'text-editor': { tool: [...PRESS, 'on', 'off'], more: [...PRESS, 'menu open'], area: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], address: ['hover', 'focus'] },
  'at-name': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], option: ['hover', 'pressed', 'marked', 'off'] }, doors: { name: PRESS }, compare: { 'first-name': [...PRESS, 'on'], 'second-name': [...PRESS, 'on'], line: ['focus', 'held', 'disabled'], less: [...PRESS, 'at an end'], more: [...PRESS, 'at an end'], left: [...PRESS, 'at an end'], up: [...PRESS, 'at an end'], down: [...PRESS, 'at an end'], right: [...PRESS, 'at an end'] }, stage: { view: ['focus'], ...Object.fromEntries(['less', 'more', 'whole', 'wide', 'left', 'up', 'down', 'right'].map(name => [name, [...PRESS, 'at an end']])) }, handles: { box: ['focus'], input: ['hover', 'focus'] }, undo: { back: [...PRESS, 'at an end', 'busy'], forward: [...PRESS, 'at an end', 'busy'] }, 'page-strip': { tick: [...PRESS, 'on'], every: [...PRESS, 'on'], place: ['hover', 'focus'], undo: [...PRESS, 'off'], ...Object.fromEntries(['earlier', 'later', 'left', 'right', 'delete', 'go'].map(name => [name, [...PRESS, 'off']])) }, signature: { way: [...PRESS, 'chosen'], input: ['hover', 'focus'], clear: [...PRESS, 'off'] }, 'picture-row': { all: PRESS, link: PRESS, before: [...PRESS, 'at an end'], after: [...PRESS, 'at an end'] }, chart: { hand: ['focus'], summary: [...PRESS, 'open'] }, plan: { bar: PRESS, earlier: [...PRESS, 'off'], later: [...PRESS, 'off'], shorter: [...PRESS, 'off'], longer: [...PRESS, 'off'], summary: [...PRESS, 'open'] }, 'foot-bar': { link: [...PRESS, 'current'] },
  comments: { answer: PRESS, change: PRESS, remove: PRESS, field: ['hover', 'focus'], send: PRESS, cancel: PRESS }, 'large-picture': { enlarge: PRESS, close: PRESS, before: [...PRESS, 'at an end'], after: [...PRESS, 'at an end'], less: [...PRESS, 'at an end'], more: [...PRESS, 'at an end'], turn: PRESS },
  'floating-button': { button: [...PRESS, 'open'], item: PRESS }, 'two-lists': { search: ['hover', 'focus'], item: [...PRESS, 'ticked', 'off'], add: [...PRESS, 'off'], take: [...PRESS, 'off'], up: [...PRESS, 'off'], down: [...PRESS, 'off'] },
  'machine-mark': { opener: [...PRESS, 'open'], link: PRESS }, 'old-notes': { opener: [...PRESS, 'open'], list: ['focus'], go: PRESS, settings: PRESS },
  tree: { line: [...PRESS, 'chosen', 'off', 'open', 'holds the chosen', 'on its way'], turn: ['hover', 'pressed'] }, 'two-panes': { bar: [...PRESS, 'off'] }, 'large-number': { 'large-number': PRESS }, history: { event: ['focus'] },
  'page-head': { title: ['focus'], link: PRESS, main: [...PRESS, 'disabled', 'busy'], action: [...PRESS, 'disabled', 'busy'], open: [...PRESS, 'open'] }, 'form-steps': { go: [...PRESS, 'off'], open: [...PRESS, 'open'], title: ['focus'], input: ['hover', 'focus'] },
  drawer: { close: PRESS, head: [...PRESS, 'folded'], link: [...PRESS, 'current'], opener: PRESS }, reader: { summary: PRESS, link: [...PRESS, 'current'], head: ['focus'], whole: [...PRESS, 'on'] }, contents: { link: [...PRESS, 'current'], pane: ['focus'] }, continue: { link: PRESS, start: PRESS }, wide: { wide: ['focus'] }, copy: { button: [...PRESS, 'copied', 'refused'] }, menu: { item: [...PRESS, 'off', 'on', 'level below open'] }, popover: {}, tooltip: {}, toolbar: { tool: [...BUTTON, 'off'], more: [...PRESS, 'menu open'] }, form: { errors: ['focus'], to: [...PRESS, 'repaired'], input: ['hover', 'focus'] }, tag: { remove: [...PRESS, 'disabled'] }, progress: {}, waiting: {}, 'nothing-here': {}, 'help-button': { opener: [...PRESS, 'open'], link: PRESS, input: ['hover', 'focus'] }, 'split-button': { main: [...PRESS, 'disabled', 'busy'], more: [...PRESS, 'menu open', 'disabled'], item: PRESS }, state: {}, 'right-click': { opener: [...PRESS, 'menu open'] }, 'field-extras': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled'], show: [...PRESS, 'shown'] }, 'number-field': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled', 'read only'], less: ['hover', 'pressed', 'at an end'], more: ['hover', 'pressed', 'at an end'] }, 'switch-field': { input: [...PRESS, 'on', 'not valid', 'disabled'] }, 'tag-field': { input: ['hover', 'focus', 'not valid', 'disabled'], remove: [...PRESS, 'disabled'], open: ['hover', 'pressed'] }, 'date-range': { input: ['hover', 'focus', 'empty', 'not valid', 'disabled'], opener: [...PRESS, 'open', 'disabled'], before: [...PRESS, 'off'], after: [...PRESS, 'off'], day: [...PRESS, 'first day', 'last day', 'one day', 'in between', 'today', 'off'] }, 'range-slider': { track: ['hover'], low: ['focus', 'held', 'disabled', 'minimum'], high: ['focus', 'held', 'disabled', 'maximum'] }, 'edit-in-place': { show: [...PRESS, 'disabled'], input: ['hover', 'focus', 'not valid'], save: PRESS, cancel: PRESS }, upload: { input: [...PRESS, 'dragging over', 'not valid', 'disabled'], again: PRESS, save: PRESS, 'save-all': PRESS, remove: [...PRESS, 'off'] }, 'file-preview': { name: PRESS }, 'work-table': { table: ['focus'], head: [...PRESS, 'sorted up', 'sorted down'], act: [...PRESS, 'menu open'], again: PRESS, whole: [...PRESS, 'on'], none: ['focus'] }, 'record-facts': {}, 'table-bar': { input: ['hover', 'focus'], clear: PRESS, tool: BUTTON, more: [...PRESS, 'menu open'], count: ['focus'], remove: PRESS, 'all-off': PRESS }, 'act-on-many': { said: ['focus'], clear: PRESS, every: PRESS, tool: [...PRESS, 'off'], more: [...PRESS, 'menu open'] }, 'pick-rows': { table: ['focus'], head: [...PRESS, 'sorted up', 'sorted down'], tick: [...PRESS, 'on', 'disabled'], lead: [...PRESS, 'on', 'some of them'], whole: [...PRESS, 'on'] }, combobox: { input: ['hover', 'focus', 'empty', 'not valid', 'disabled'], open: ['hover', 'pressed'], option: ['hover', 'pressed', 'marked', 'chosen', 'off'] }, multiselect: { input: ['hover', 'focus', 'not valid', 'disabled'], open: ['hover', 'pressed'], option: ['hover', 'pressed', 'marked', 'chosen', 'off'], all: [...PRESS, 'off'], clear: [...PRESS, 'off'] }, 'top-bar': { skip: ['focus'], name: PRESS, open: [...PRESS, 'open'], link: [...PRESS, 'current'], tool: PRESS, input: ['hover', 'focus'] }, 'side-nav': { rail: PRESS, close: PRESS, head: [...PRESS, 'current', 'group open'], link: [...PRESS, 'current'] }, breadcrumbs: { link: PRESS, open: [...PRESS, 'open'] }, 'many-tabs': { tab: [...PRESS, 'chosen', 'disabled'], more: [...PRESS, 'menu open'], item: PRESS }, pagination: { step: [...PRESS, 'at an end'], page: [...PRESS, 'current'], input: ['hover', 'focus'], take: PRESS, size: ['hover', 'focus'] }, theme: { theme: PRESS }, questions: { summary: [...PRESS, 'open'] },
  bands: { field: ['focus', 'hit', 'down', 'off'] }, 'breath-ring': { ring: ['runs', 'focus', 'pressed'] }, halo: { 'breath-ring': ['phase'] }, sheet: {}, dialog: { close: PRESS, input: ['focus'] }, 'side-panel': { opener: [...PRESS, 'open'], close: PRESS, heading: ['focus'] }, toast: {},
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
  if (el.dataset.el === 'whole' && part === 'reader') put(el.closest('[data-part="reader"]'), 'data-whole', on ? '' : null); // the reader writes the state of the button
  const state = stateOf(el), group = el.closest('[data-part="choice"]:not([data-many]), [data-part="tabs"]');
  if (group) { const items = [...group.querySelectorAll(`[${state}]`)], other = items.find(i => i !== el && !i.disabled); for (const i of items) put(i, state, i === (on ? el : other)); } else if (has(el, state)) put(el, state, on);
};
const value = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
const APPLY = {
  rest() {}, hover() {}, pressed() {}, dragging() {},
  focus: el => { if (part === 'table-bar' && el.dataset.el === 'count') put(el, 'tabindex', -1); if (el.matches('td')) put(el, 'tabindex', 0); el.focus(); }, // the library gives it the focus of what went
  disabled: el => { (part === 'stars' ? el.closest('fieldset') : el).disabled = true; }, busy: el => { if (part === 'undo') put(el.parentElement, 'data-controlled', ''); put(el, 'aria-busy', true); }, 'at an end': el => put(el, 'aria-disabled', true),
  on: el => { if (part === 'compare') lineAt(el, el.dataset.el === 'first-name' ? 100 : 0); else turn(el, true); }, chosen: el => { if (['tree', 'list-to-select'].includes(part)) { for (const o of all('[aria-selected]')) put(o, 'aria-selected', o === el); } else if (PICKS) picks(el.dataset.value); else if (part === 'time-field') times(el.value); else if (part === 'pick-in-levels') levelsTo(el.value); else if (part === 'any-colour') colour(el.value); else turn(el, true); if (part === 'stars') sync(el.closest('fieldset')); }, marked: el => put(el, 'data-now', ''), current: el => { for (const o of all('[aria-current]')) put(o, 'aria-current', null); put(part === 'side-nav' && el.dataset.el === 'head' ? el.parentElement.querySelector('[data-el="link"]') : el, 'aria-current', true); }, 'group open': el => put(el, 'aria-expanded', true), open: el => { if (part === 'table-in-levels') el = el.parentElement; if (['tree', 'table-in-levels'].includes(part) || el.dataset.el === 'tile' || FOLDS || ['side-panel', 'help-button', 'date-range', 'date', 'time-field', 'pick-in-levels', 'product-menu', 'machine-mark', 'old-notes', 'any-colour', 'open-rows', 'own-columns', 'floating-button'].includes(part)) put(el, 'aria-expanded', true); else el.parentElement.open = true; },
  'nothing chosen': el => { el.value = ''; }, 'nothing chosen, not valid': el => { el.value = ''; put(el, 'aria-invalid', true); }, visited: el => put(el, 'data-visited', ''), shown: el => put(el, 'aria-pressed', true), 'some of them': el => { el.checked = false; el.indeterminate = true; },
  'sorted up': el => put(el.closest('th'), 'aria-sort', 'ascending'), 'sorted down': el => put(el.closest('th'), 'aria-sort', 'descending'),
  'branch open': el => put(el, 'aria-expanded', true),
  'holds the chosen': el => { if (part === 'pick-in-levels') return put(el, 'data-holds', ''); APPLY.chosen(el.nextElementSibling.querySelector('[data-el="line"]')); }, 'on its way': el => put(el, 'aria-busy', true), failed: el => put(el, 'data-failed', ''),
  stays: el => { put(el.closest('[data-part="own-columns"]'), 'data-controlled', ''); el.disabled = true; }, // the column that a person cannot take away: the library reads it from the head
  ticked: el => put(el, 'aria-selected', true),
  minimum: el => value(el, el.min), maximum: el => value(el, el.max),
  empty: el => { if (part === 'pick-in-levels') return levelsTo(''); el.placeholder = el.value; el.value = ''; }, 'read only': el => { el.readOnly = true; },
  held: el => put(el.closest('[data-part]'), 'data-held', part === 'range-slider' ? el.dataset.el : ''), done: el => turn(el, true), first: el => put(el, 'aria-disabled', true), last: el => put(el, 'aria-disabled', true), hidden: el => put(el, 'data-hidden', ''),
  folded: el => put(el, 'aria-expanded', false), copied: el => told(el, 'copied', 'Copied'), refused: el => told(el, 'refused', 'Selected: copy it by hand'),
  'dragging over': el => put(el.closest('[data-el="area"]'), 'data-over', ''),
  hit: el => put(el, 'data-hit', 'hand'), down: el => put(el, 'data-down', ''), off: el => { if (part === 'form-steps') { put(el.closest('[data-part="form-steps"]'), 'data-controlled', ''); el.disabled = true; } else if (['menu', 'toolbar', 'act-on-many', 'date-range', 'month', 'date', 'time-field', 'commands','pick-in-levels', 'upload', 'tree', 'two-panes', 'own-columns', 'list-to-select', 'move-by-hand', 'plan', 'two-lists', 'at-name', 'page-strip', 'signature'].includes(part) || PICKS) put(el, 'aria-disabled', true); else el.disabled = true; }, 'level below open': el => put(el, 'aria-expanded', true), 'menu open': el => put(el, 'aria-expanded', true), repaired: el => put(el.parentElement, 'data-mended', ''), runs: el => el.style.setProperty('--at', 1), phase: el => put(el, 'data-phase', 'in'),
  'first day': el => days(el.value, '9999-12-31'), 'last day': el => days('0001-01-01', el.value), 'one day': el => days(el.value, el.value), 'in between': () => days('0001-01-01', '9999-12-31'), today: el => put(el, 'aria-current', 'date'), picked: el => oneDay(el.value), 'not free': el => oneDay('', el.value),
  // the library writes aria-invalid from the error; an input of the form tile that has none is marked here
  'not valid': el => { const error = errorOf(el); if (error) error.hidden = false; else put(el, 'aria-invalid', true); },
};
/** The states of the text editor that its textarea has, and those of a tool: the library would write them again from the text. */
const WRITES = part === 'text-editor' && { disabled: el => { inputOfText(el).disabled = true; }, 'read only': el => { inputOfText(el).readOnly = true; }, empty: el => { inputOfText(el).value = ''; sync(el.closest('[data-part="text-editor"]')); }, on: el => { put(el.closest('[data-part="text-editor"]'), 'data-controlled', ''); put(el, 'aria-pressed', true); }, off: el => { put(el.closest('[data-part="text-editor"]'), 'data-controlled', ''); put(el, 'aria-disabled', true); } };
const inputOfText = el => el.closest('[data-part="text-editor"]').querySelector('[data-el="input"]');
// with the focus the bar says what is so there, and that would count as the mark of the focus
if (part === 'text-editor') cell.addEventListener('focusin', e => e.stopPropagation());
// the button of the copy part: its state and its words
const own = new Map(), told = (el, state, words) => { own.set(el, own.get(el) ?? el.lastChild.data); put(el, 'data-state', state); const text = [...el.childNodes].find(n => n.nodeType === 3); if (text) text.data = words ?? own.get(el); };
/** The two days that are picked: the library draws them. */
const days = (...two) => { cell.querySelectorAll('[type="date"]').forEach((el, i) => { el.value = two[i]; }); sync(cell.querySelector('[data-part="date-range"]')); };
/** The day that is picked, and those that are not free: the library draws them. */
const oneDay = (value, off) => { const el = cell.querySelector('[data-part="month"]'); el.dataset.was ??= el.dataset.off; el.dataset.off = off ?? el.dataset.was; cell.querySelector('[data-el="input"]').value = value; sync(cell.querySelector(`[data-part="${part}"]`)); };
/** The colour of the field: the library draws it. */
const colour = value => { const el = cell.querySelector('[data-part="any-colour"]'); el.querySelector('[data-el="input"]').value = value; sync(el); };
/** The time of the field: the library says which one of the box it is. */
const times = value => { const el = cell.querySelector('[data-part="time-field"]'); el.querySelector('[data-el="input"]').value = value; sync(el); };
/** The value of the levels: the library says the way to it. */
const levelsTo = value => { const el = cell.querySelector('[data-part="pick-in-levels"]'); el.querySelector('[data-el="input"]').value = value; sync(el); };
/** The answer that is picked, by its value: the library says the rest. */
const picks = value => { const el = cell.querySelector(`[data-part="${part}"]`); el.querySelector('[data-el="value"]').value = value; sync(el); };
/** Where the line of a comparison stands: the library says the rest. */
const lineAt = (el, value) => { const one = el.closest('[data-part="compare"]'); one.querySelector('[data-el="line"]').value = value; sync(one); };
const errorOf = el => el.closest('[data-part="field"], [data-part="combobox"], [data-part="multiselect"], [data-part="switch-field"]')?.querySelector('[data-el="error"]');
// of the two values one is open and one is not, and each stays so when the focus goes
if (part === 'edit-in-place') root.addEventListener('partchange', e => { if ('open' in e.detail) e.preventDefault(); });
const LISTS = ['drawer', 'reader'].includes(part), FORM = ['text-field', 'typed-fields', 'fixed-fields'].includes(part), was = new Map(); // in the group "Form" a field is shown in its state, and goes back to it
/** A cell calls the focus back when the browser takes it, and not when a person goes on: so the focus goes on first. */
const letGo = () => { cell.querySelector('[data-el="table"]').focus(); root.activeElement.blur(); };
const clear = el => {
  if (part === 'cells-to-edit') letGo();
  if (root.activeElement) root.activeElement.blur();
  if (part === 'tree') { const line = el.closest('[data-el="line"]'); for (const name of ['aria-disabled', 'aria-busy']) put(line, name, null); for (const o of all('[aria-selected]')) put(o, 'aria-selected', false); if (has(line, 'aria-expanded')) put(line, 'aria-expanded', BRANCHES.has(line)); sync(cell.querySelector('[data-part="tree"]')); return; }
  if (part === 'table-in-levels') { const row = el.closest('[data-el="row"]'); for (const name of ['aria-busy', 'data-failed']) put(row, name, null); if (has(row, 'aria-expanded')) put(row, 'aria-expanded', BRANCHES.has(row)); sync(cell.querySelector('[data-part="table-in-levels"]')); return; }
  if (part === 'two-lists') { if (el.dataset.el !== 'search') { put(el, 'aria-disabled', el.localName === 'button' ? false : null); if (el.localName === 'li') put(el, 'aria-selected', false); } return; }
  if (part === 'floating-button') { if (el.dataset.el === 'button') put(el, 'aria-expanded', false); return; }
  if (['month', 'date'].includes(part)) { const input = cell.querySelector('[data-el="input"]'); if (el === input) { el.placeholder = ''; el.disabled = el.readOnly = false; errorOf(el)?.setAttribute('hidden', ''); } if (el.dataset.el === 'opener') { el.disabled = false; put(el, 'aria-expanded', false); } oneDay(input.defaultValue); return; }
  if (part === 'any-colour') { const input = cell.querySelector('[data-el="input"]'); if (el === input) { el.placeholder = ''; el.disabled = el.readOnly = false; errorOf(el)?.setAttribute('hidden', ''); } if (el.dataset.el === 'opener') { el.disabled = false; put(el, 'aria-expanded', false); } colour(input.defaultValue); return; }
  if (part === 'text-editor') { if (el.localName === 'button') el.disabled = false; put(el, 'aria-busy', null); if (el.closest('[data-el="box"]')) return; put(cell.querySelector('[data-part="text-editor"]'), 'data-controlled', null); const input = cell.querySelector('[data-el="input"]'); input.disabled = input.readOnly = false; errorOf(input).hidden = true; if (input.value !== input.defaultValue) input.value = input.defaultValue; put(el, 'aria-pressed', has(el, 'aria-pressed') ? false : null); if (el.dataset.el === 'tool') put(el, 'aria-disabled', null); if (el.dataset.el === 'more') put(el, 'aria-expanded', false); sync(cell.querySelector('[data-part="text-editor"]')); return; }
  if (part === 'at-name') { if (el.dataset.el === 'option') { put(el, 'data-now', null); if (!OFF.has(el)) put(el, 'aria-disabled', null); } else { el.value = el.defaultValue; el.placeholder = ''; el.disabled = el.readOnly = false; errorOf(el).hidden = true; } return; }
  if (part === 'foot-bar') { all('[data-el="link"]').forEach((o, i) => put(o, 'aria-current', i ? null : 'page')); return; }
  if (part === 'stars') { const set = cell.querySelector('fieldset'); set.disabled = false; for (const o of set.querySelectorAll('input')) o.checked = o.defaultChecked; sync(set); return; }
  if (['filter-rules', 'comments'].includes(part)) return; // the fields keep what is in them
  if (part === 'list-to-select') { put(el, 'aria-disabled', null); for (const o of all('[aria-selected]')) put(o, 'aria-selected', false); sync(cell.querySelector('[data-part="list-to-select"]')); return; }
  if (part === 'move-by-hand') { put(el, 'aria-disabled', null); return; }
  if (part === 'plan' && el.hasAttribute('aria-disabled')) { put(el, 'aria-disabled', false); return; }
  if (part === 'open-rows' && el.matches('tbody [data-tick] button')) { el.disabled = false; put(el, 'aria-expanded', OPENED.has(el)); return; }
  if (part === 'own-columns') { put(el, 'aria-disabled', null); put(el.closest('[data-part="own-columns"]'), 'data-controlled', null); if (el.dataset.el === 'open') put(el, 'aria-expanded', false); }
  if (part === 'two-panes') { put(el, 'aria-disabled', null); sync(cell.querySelector('[data-part="two-panes"]')); return; }
  if (FORM) { el.value = el.defaultValue; for (const [name, value] of was.get(el) ?? []) put(el, name, value); return; }
  if ('disabled' in el) el.disabled = false;
  if (el.matches(TICK)) turn(el, false);
  if (el.localName === 'select' && part !== 'pagination') { el.value = [...el.options].find(o => o.defaultSelected).value; cell.querySelector('[data-el="error"]').hidden = true; }
  if (el.type === 'search') { el.value = el.defaultValue; el.placeholder = ''; }
  if (el.dataset.el === 'link') put(el, 'data-visited', null);
  if (el.matches('th button')) put(el.closest('th'), 'aria-sort', null);
  put(el, 'aria-busy', null);
  if (part === 'copy') told(el, null);
  if (part === 'drawer' && el.dataset.el === 'head') put(el, 'aria-expanded', true);
  if (el.dataset.el === 'row' || part === 'contents' || LISTS && el.closest('[data-part="contents"], [data-part="drawer"]') && el.dataset.el === 'link') for (const o of all('[aria-current]')) put(o, 'aria-current', null);
  if (['step', 'up', 'down'].includes(el.dataset.el)) put(el, 'aria-disabled', false);
  for (const name of ['data-hidden', 'data-hit', 'data-down', 'data-phase']) put(el, name, null);
  if (el.closest('[data-part]')) put(el.closest('[data-part]'), 'data-held', null);
  if (el.dataset.el === 'ring') el.style.removeProperty('--at');
  if (part === 'menu' && el.dataset.el === 'item') { put(el, 'aria-disabled', null); if (has(el, 'popovertarget')) put(el, 'aria-expanded', false); }
  if (part === 'toolbar' || part === 'act-on-many' && el.localName === 'button') { put(el, 'aria-disabled', null); if (el.dataset.el === 'more') put(el, 'aria-expanded', false); }
  if (part === 'commands' && el.dataset.el === 'option') { put(el, 'data-now', null); if (!OFF.has(el)) put(el, 'aria-disabled', null); return; }
  if (['page-strip', 'signature'].includes(part)) { if (el.dataset.el === 'every') put(el, 'aria-pressed', false); else if (el.localName === 'button') put(el, 'aria-disabled', false); else if (el.matches(TICK)) turn(el, false); return; }
  if (part === 'stage' || part === 'handles') { if (el.localName === 'button') put(el, 'aria-disabled', false); return; }
  if (part === 'undo') { put(el.parentElement, 'data-controlled', null); put(el, 'aria-busy', null); sync(cell.querySelector('[data-part="undo"]')); return; }
  if (part === 'compare') { if (el.localName === 'button') { if (!el.dataset.el.endsWith('name')) put(el, 'aria-disabled', false); lineAt(el, 50); } else el.disabled = false; put(cell.querySelector('[data-part="compare"]'), 'data-held', null); return; }
  if (part === 'picture-row') { if (el.localName === 'button') put(el, 'aria-disabled', false); return; }
  if (part === 'tour' && el.dataset.el === 'back') { put(el, 'aria-disabled', false); return; }
  if (PICKS && el.dataset.el === 'option') { put(el, 'data-now', null); if (!OFF.has(el)) put(el, 'aria-disabled', null); picks(cell.querySelector('[data-el="value"]').defaultValue); }
  if (PICKS && ['all', 'clear'].includes(el.dataset.el)) put(el, 'aria-disabled', false);
  if (['many-tabs', 'table-bar', 'split-button'].includes(part) && el.dataset.el === 'more' || ['side-panel', 'help-button', 'machine-mark', 'old-notes', 'any-colour'].includes(part) && el.dataset.el === 'opener') put(el, 'aria-expanded', false);
  if (part === 'work-table' && el.matches('td[data-act] button') || part === 'right-click' && el.dataset.el === 'opener') put(el, 'aria-expanded', false);
  if (part === 'field-extras' && el.type === 'password') { el.value = el.defaultValue; el.placeholder = ''; }
  if (part === 'number-field') { if (el.type === 'number') { el.value = el.defaultValue; el.placeholder = ''; el.readOnly = false; errorOf(el)?.setAttribute('hidden', ''); } sync(cell.querySelector('[data-part="number-field"]')); }
  if (part === 'switch-field') { el.checked = false; errorOf(el)?.setAttribute('hidden', ''); }
  if (part === 'date-range') { if (el.type === 'date') { el.value = el.defaultValue; el.placeholder = ''; errorOf(el)?.setAttribute('hidden', ''); } if (el.dataset.el === 'opener') put(el, 'aria-expanded', false); days(...all('[type="date"]').map(one => one.defaultValue)); }
  if (part === 'time-field') { const input = cell.querySelector('[data-el="input"]'); if (el === input) { el.placeholder = ''; el.readOnly = false; errorOf(el)?.setAttribute('hidden', ''); } if (el.dataset.el === 'opener') put(el, 'aria-expanded', false); if (el.dataset.el === 'option' && !OFF.has(el)) put(el, 'aria-disabled', null); times(input.defaultValue); return; }
  if (part === 'pick-in-levels') { const input = cell.querySelector('[data-el="input"]'); errorOf(el).hidden = true; if (el.dataset.el === 'opener') put(el, 'aria-expanded', false); if (el.dataset.el === 'option' && !OFF.has(el)) put(el, 'aria-disabled', null); levelsTo(input.defaultValue); return; }
  if (part === 'product-menu') { if (el.dataset.el === 'opener') put(el, 'aria-expanded', false); if (el.dataset.el === 'link') for (const o of all('[aria-current]')) put(o, 'aria-current', null); return; }
  if (part === 'upload') { put(el.closest('[data-el="area"]') ?? el, 'data-over', null); if (el.type === 'file') errorOf(el).hidden = true; else put(el, 'aria-disabled', false); }
  if (part === 'form-steps') put(el.closest('[data-part="form-steps"]'), 'data-controlled', null); // the library draws the steps again
  if (part === 'pagination') { put(el, 'aria-disabled', null); sync(cell.querySelector('[data-part="pagination"]')); }
  if (FOLDS && el.dataset.el === 'open' || part === 'side-nav' && el.dataset.el === 'head') put(el, 'aria-expanded', false);
  if (part === 'top-bar' && el.dataset.el === 'link' || part === 'side-nav') for (const o of all('[aria-current]')) put(o, 'aria-current', null);
  if (part === 'form' && el.dataset.el === 'to') put(el.parentElement, 'data-mended', null);
  if (el.dataset.el === 'tile') put(el, 'aria-expanded', false);
  if (el.dataset.el === 'summary' && part !== 'reader') { for (const d of all('details')) d.open = false; }
  if (el.dataset.el === 'item' || el.dataset.el === 'tab' || el.dataset.el === 'switch' || has(el, 'aria-pressed')) turn(el, false);
  if (el.type === 'range') value(el, el.defaultValue);
  if (el.type === 'text') { el.value = el.defaultValue; el.placeholder = ''; el.readOnly = false; const error = errorOf(el); if (error) error.hidden = true; }
};

const OPENED = new Set(all('[data-part="open-rows"] tbody [data-tick] [aria-expanded="true"]'));
const WAYS = { up: 'up', down: 'down', same: 'the same' }, marksOf = () => all('[data-el="event"]').map(el => [el.querySelector('[data-el="line"]'), { work: 'still going on', fault: 'went wrong' }[el.dataset.kind] ?? 'rest']).filter(([, kind], i, list) => list.findIndex(o => o[1] === kind) === i);
const BRANCHES = new Set(all(':is([data-part="tree"], [data-part="table-in-levels"]) [aria-expanded="true"]')); // open in the markup
const OFF = new Set(all('[data-el="option"][aria-disabled="true"]')); // the app wrote it
/** The messages that one sees, each with the place where its sign stands: in the middle of what is before its words, as high as their first line. */
const signOf = () => all('[data-el="message"]').filter(seen).map(el => { const b = box(el), body = box(el.querySelector('[data-el="body"]')), words = document.createRange(), right = getComputedStyle(el).direction === 'rtl'; words.selectNodeContents(el.querySelector('[data-el="title"]')); const line = words.getClientRects()[0], from = right ? body.x + body.w : b.x, to = right ? b.x + b.w : body.x, w = Math.min(line.height, to - from); return { kind: { info: 'information' }[el.dataset.kind] ?? el.dataset.kind, box: { x: (from + to - w) / 2, y: line.y, w, h: line.height } }; });
let targets = [];
/** All of it, with nothing over it. */
const inSight = el => { const r = el.getBoundingClientRect(); return [[r.left + 2, r.top + 2], [r.right - 2, r.bottom - 2]].every(([x, y]) => el.contains(root.elementFromPoint(x, y))); };
/** The controls and rows that are drawn in different ways: one of each kind, with the states that it takes. */
function find() {
  const kinds = new Map();
  for (const el of over().querySelectorAll('[data-el], button:not([data-el]), [data-tick] input, [data-line] input, [data-bar], [data-part="cells-to-edit"] tbody td:not([aria-readonly], :has(> [data-field])), td [data-field] > *')) {
    const own = (OWN_FILE?.takes ?? TAKES[part])?.[el.dataset.el ?? (el.matches('[data-bar]') ? 'bar' : el.matches('td [data-field] > *') ? 'entry' : el.matches('td:not([data-tick], [data-act])') ? 'cell' : el.matches('[data-line] input') ? 'shown' : el.matches('[data-line] button') ? 'sign' : el.matches('[data-tick] input') ? el.closest('thead') ? 'lead' : 'tick' : el.matches('th button') ? 'head' : el.matches('td[data-act] button') ? 'act' : el.matches('tbody [data-tick] button') ? 'turn' : el.matches('thead [data-tick] button') ? 'every' : el.matches('[data-again]') ? 'again' : PLAIN_BUTTON)], button = part !== 'button' && el.dataset.part === 'button', text = part === 'sheet' && el.localName === 'input';
    let states = own ?? (button ? BUTTON : text ? ['focus'] : null);
    // the tools of the line for many: act-on-many has each of them in each state. Here one sees if the mark of the focus is clear of what stands beside it, and beside it stands the first one
    if (part === 'pick-rows' && button && el.closest('[data-part="act-on-many"]')) { if (el !== [...el.parentElement.children].find(one => one.getClientRects().length)) continue; states = ['focus']; }
    if (!states || !el.getClientRects().length || LISTS && !seen(el)) continue; // a closed drawer and a closed list have a place, and nobody sees them
    if (part === 'handles' && el.localName === 'button') continue; // those under the work and beside the numbers are looked at in each state in the tiles of `stage` and `number-field`: here their size, their room and their words
    if (MANY && el.dataset.el === 'said') { if (!el.closest('[data-bare][data-part="act-on-many"]')) continue; put(el, 'tabindex', -1); } // the words take the focus with none ticked
    if (part === 'stars' && el.type === 'radio' && !el.checked && el.value < cell.querySelector(':checked').value) continue; // it is full, as the chosen one: the first empty one shows what a press does
    if (part === 'plan' && cell.querySelector('[data-held]') && !el.closest('[data-el="tools"]') && !el.hasAttribute('data-held')) continue; // with one in the hand: that one and its buttons. The others were looked at before, as they are
    if (part === 'signature' && !seen(el)) continue; // the field is there with the other way
    if (part === 'move-by-hand' && !seen(el)) continue; // the two buttons keep their place, and are there in the row that is in the hand
    if (part === 'picture-row' && el.dataset.el === 'link' && !inSight(el)) continue; // the ones in view show it, and there is no picture of one that is not
    if (part === 'large-number' && !el.matches('a')) continue; // one that is no link takes no press
    if (part === 'history' && el.dataset.el === 'event') put(el, 'tabindex', -1); // the first one that came takes the focus
    if (part === 'date-range' && el.matches('[data-el="day"][hidden]')) continue; // the place of a day of another month: nobody sees it
    if (TABLES.slice(1).includes(part) && part !== 'table-in-levels' && el.closest('table') && (el.closest('[data-bare]') || !inSight(el))) continue; // with no rows the heads are as with rows; it is under the buttons that stay, or out of the box: in a wide place it is looked at
    if (part === 'own-columns' && el.disabled) continue; // the names stay, and the library keeps it so: another line shows it
    if (LISTS && !el.closest('[data-part="contents"], [data-part="drawer"]')) states = states.filter(s => s !== 'current');
    if (part === 'open-rows' && OPENED.has(el)) states = states.filter(s => s !== 'open');
    if (part === 'table-in-levels') { const open = el.closest('[data-el="row"]').getAttribute('aria-expanded'); if (el.dataset.el === 'name' && !open) continue; if (open !== 'false') states = states.filter(s => !['open', 'on its way', 'failed'].includes(s)); }
    if (part === 'tree') { const open = el.closest('[data-el="line"]').getAttribute('aria-expanded'); if (el.dataset.el === 'turn' && !open) continue; if (open !== 'false') states = states.filter(s => !['open', 'holds the chosen', 'on its way'].includes(s)); }
    if (part === 'pick-in-levels' && el.dataset.el === 'option') states = states.filter(s => has(el, 'aria-expanded') ? s !== 'chosen' && (s !== 'branch open' || el.ariaExpanded === 'false') && (s !== 'holds the chosen' || !has(el, 'data-holds')) : !['branch open', 'holds the chosen'].includes(s) && (s !== 'chosen' || el.ariaSelected === 'false'));
    if (part === 'any-colour' && el.dataset.el === 'option' && el.ariaChecked === 'true' || part === 'stars' && el.checked) states = states.filter(s => s !== 'chosen');
    if (part === 'doors' && el.ariaExpanded === 'true') states = ['focus']; // one is always open: a press on it does nothing, so it does not look as if it did
    if (part === 'plan' && el.hasAttribute('data-held')) states = ['focus']; // it is filled already, and a hand over it changes nothing: its cursor says that it can be dragged
    if (part === 'foot-bar' && el.ariaCurrent) states = states.filter(s => s !== 'current');
    if (part === 'menu' && own) states = states.filter(s => s !== 'on' || has(el, 'aria-checked')).filter(s => s !== 'level below open' || has(el, 'popovertarget'));
    if (FORM && el.ariaInvalid === 'true') states = ['focus'];
    // only an app that sets aria-pressed has a button that is on
    if (!own || ['button', 'toolbar', 'table-bar'].includes(part)) states = states.filter(s => s !== 'on' || has(el, 'aria-pressed'));
    const kind = [el.closest('[data-part]')?.className, part === 'move-by-hand' && !!el.closest('[data-held]'), el.className, el.dataset.el, has(el, 'data-all'), part === 'menu' && [has(el, 'aria-checked'), has(el, 'popovertarget')], part === 'pick-in-levels' && has(el, 'aria-expanded'), part === 'any-colour' && el.ariaChecked, part === 'stars' && el.checked, part === 'foot-bar' && el.ariaCurrent, part === 'table-in-levels' && el.closest('[data-el="row"]')?.ariaExpanded, has(el.closest('th') ?? el, 'data-number'), FORM && ['date', 'password'].includes(el.type) ? el.type : '', FORM && el.ariaInvalid === 'true' ? 'wrong' : '', part === 'own-columns' ? el.localName + (el.matches('[data-line] button') ? el.value : '') : '', el.textContent.trim() ? 'words' : '', ...[...el.children].map(c => c.className)].join('|');
    const old = kinds.get(kind), ends = part === 'edit-list' && el.getAttribute('aria-disabled') === 'true'; // the first row has its button off: the one of the next row shows it at rest
    if (!ends && (!old || states.length > old.states.length)) kinds.set(kind, { el, states });
  }
  targets = [...kinds.values()];
  if (FORM) for (const { el } of targets) was.set(el, ['disabled', 'readonly', 'aria-invalid', 'placeholder'].map(name => [name, el.getAttribute(name)]));
  return targets.map(({ el, states }, id) => ({ id, states, name: nameOf(el), disabled: !!el.disabled, ...about(el) }));
}
/** The box that a look draws in the place of a tick, when the place is larger than the box: its edge is the one that a person must see. */
const drawnBox = el => { const s = getComputedStyle(el, '::before'), r = box(el), [x, y, w, h] = ['left', 'top', 'width', 'height'].map(n => parseFloat(s[n])); return s.content !== 'none' && [x, y, w, h].every(Number.isFinite) && w < r.w ? { x: r.x + x, y: r.y + y, w, h } : null; };
const about = el => {
  const text = words(el).filter(w => !el.matches('input') || w.el === el);
  return { box: box(el), text: text.map(plain), icon: !text.length && el.matches('button, a') && !el.matches(UNSEEN), mark: el.matches('[data-el="switch"], summary, [type="range"]') || (el.matches(TICK) && (el.checked || el.indeterminate || part === 'stars')), entry: part !== 'stars' && el.matches('input:not([type="range"]), textarea, select'), edge: ['own-columns', 'page-strip', 'pick-rows'].includes(part) && el.matches(TICK) ? drawnBox(el) : null };
};

/** What the browser moves now, but for what only fades or takes a colour. */
const PAINT = /^(?:opacity|visibility|display|overlay|content-?visibility|fill|stroke|filter|(?:-webkit-)?backdrop-?filter|box-?shadow|text-?shadow|.*color|(?:fill|stroke|flood|stop)-?opacity)$/i;
const isPaint = (name, value) => PAINT.test(name) || (name.startsWith('--') && (CSS.supports('color', value) || !/\d(?:px|%|deg|turn|r?em)?\s*$/.test(value)));
function moving() {
  const found = [];
  for (const a of new Set([...document.getAnimations(), ...root.getAnimations()])) {
    const time = a.effect?.getComputedTiming(), el = a.effect?.target;
    if (!time || !el || time.activeDuration <= 20) continue;
    const frames = a.effect.getKeyframes();
    for (const frame of frames) for (const [name, v] of Object.entries(frame)) {
      if (frames.length > 1 && frames.every(f => String(f[name]) === String(v))) continue; // it has a time and goes nowhere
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
// the place of a sign that the look paints over the input in ::before or ::after of the part: in the row of the input, at the side that justify-self says
function painted(input, pseudo) {
  const s = getComputedStyle(input.parentElement, pseudo), i = box(input), w = parseFloat(s.width), rtl = s.direction === 'rtl', atEnd = /end$/.test(s.justifySelf);
  return { w, h: parseFloat(s.height), y: i.y + (i.h - parseFloat(s.height)) / 2, x: atEnd !== rtl ? i.x + i.w - w - parseFloat(s.marginRight) : i.x + parseFloat(s.marginLeft) };
}
/** Words that nobody sees, in a box of one pixel: a line that a screen reader says. */
const forEars = el => { const s = getComputedStyle(el); return s.position === 'absolute' && s.overflowX === 'hidden' && el.offsetWidth <= 1 && el.offsetHeight <= 1; };
function fits(limit, where) {
  const out = [], bad = (el, reason) => out.push({ name: nameOf(el), reason, box: box(el) });
  const inPane = el => ['wide', 'contents', 'reader'].includes(part) && el.closest('[data-el="wide"], [data-el="pane"], [data-part="reader"]');
  const past = (a, b) => Math.max(b.x - a.x, b.y - a.y, a.x + a.w - b.x - b.w, a.y + a.h - b.y - b.h);
  const list = words(where).filter(w => part !== 'cut-words' || !w.el.closest('[data-part="cut-words"]:not([data-open]) [data-el="words"]')).filter(w => !aside(w.el)) /* it is cut on purpose: opened, it is asked */.filter(w => !forEars(w.el)); // for a screen reader alone
  for (const w of list) {
    if (w.el.matches('select')) { if (w.full.w > w.el.clientWidth - 40) bad(w.el, `"${w.text}" is wider than its place`); continue; }
    if (TABLES.includes(part) && w.el.closest('table')) { if (w.rect.w > 2 && !w.el.closest('caption') && (!w.el.closest('[data-long]') || w.el.closest('[data-whole]')) && w.el.scrollWidth > w.el.clientWidth + 1) bad(w.el, `"${w.text}" is wider than its column`); continue; } // the box of a table scrolls
    if (w.el.matches('input')) { if (w.el.scrollWidth > w.el.clientWidth + 1) bad(w.el, `"${w.text}" is wider than its field`); continue; }
    const scrolls = !inPane(w.el) && cutters(w.el).find(e => /auto|scroll/.test(getComputedStyle(e).overflowY)), home = w.el.closest(CONTROL);
    const cut = cutters(w.el).filter(e => !/visible|auto|scroll/.test(getComputedStyle(e).overflowX)).map(box);
    const over = Math.max(...cut.map(c => past({ ...w.full, ...w.ink, x: w.full.x, w: w.full.w }, c)), !scrolls || limit !== cell ? 0 : past(w.full, box(scrolls)), home ? Math.max(box(home).x - w.full.x, w.full.x + w.full.w - box(home).x - box(home).w) : 0);
    if (over > EDGE) bad(w.el, `"${w.text}" is cut or goes ${Math.round(over)} px out of its box`);
  }
  // a sign in an input stands beside its words
  if (['select', 'search'].includes(part)) for (const w of list.filter(w => w.el.matches('select, input'))) for (const sign of [...w.el.parentElement.children, '::before', '::after'].filter(s => typeof s !== 'string' || getComputedStyle(w.el.parentElement, s).content !== 'none')) {
    const s = typeof sign === 'string' ? painted(w.el, sign) : box(sign), i = box(w.el), long = Math.max(w.full.w, w.el.localName === 'input' ? w.el.clientWidth - parseFloat(getComputedStyle(w.el).paddingLeft) - parseFloat(getComputedStyle(w.el).paddingRight) : 0);
    const from = getComputedStyle(w.el).direction === 'rtl' ? w.full.x + w.full.w - long : w.full.x; // the words grow away from the side where they begin
    if (sign !== w.el && (typeof sign === 'string' || seen(sign)) && s.w && s.y < i.y + i.h - EDGE && s.y + s.h > i.y + EDGE && Math.min(s.x + s.w, from + long) - Math.max(s.x, from) > EDGE) bad(w.el, `a sign lies on the place of "${w.text}"`);
  }
  const gone = [];
  for (const el of where.querySelectorAll('[data-el]')) {
    if (gone.some(g => g.contains(el)) || aside(el) || !el.getClientRects().length || !seen(el) || el.matches('dialog, [popover], [data-part="toast"]') || el.closest('dialog, [popover]') !== (where === cell ? null : where) || (TABLES.includes(part) && el.closest('table')) || (inPane(el) && el !== inPane(el))) continue;
    const scrolls = up(el).find(e => /auto|scroll/.test(getComputedStyle(e).overflowY)), room = box(limit), a = box(el);
    if (scrolls && limit !== cell) { a.y = room.y; a.h = 0; }
    if (part === 'large-picture' && el.dataset.el === 'picture' || part === 'stage' && el.dataset.el === 'work' || part === 'handles' && el.closest('[data-el="view"] > *')) continue; // nearer it is larger than its place, which cuts it on purpose: one moves it
    if (past(a, room) > EDGE) gone.push(el), bad(el, `goes ${Math.round(past(a, room))} px out of ${limit === cell ? 'its tile' : 'the sheet'}`);
  }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.el === b.el && a.text === b.text) continue;
    if (part === 'cells-to-edit' && !a.el.closest('[data-el="error"]') !== !b.el.closest('[data-el="error"]')) continue; // what is wrong hangs over the page
    const lap = (p, s) => Math.min(a.ink[p] + a.ink[s], b.ink[p] + b.ink[s]) - Math.max(a.ink[p], b.ink[p]);
    if (lap('x', 'w') > EDGE && lap('y', 'h') > EDGE) bad(a.el, `"${a.text}" and "${b.text}" lie on each other`);
  }
  return out;
}
/** The least size of a target: 44 px for a finger; in the dense size 24, for a mouse (WCAG 2.2, 2.5.8). */
const leastOf = () => host.dataset.size === 'dense' ? 24 : 44; // the check sets it, and no markup of a look
/** What a control has as its place: the words of a checkbox are its place too. */
const placeOf = el => { const label = el.closest('label'); return box(label?.control === el ? label : el); };
/** A control that is smaller than its least size can have a larger place to tap, drawn by a pseudo element or a label. */
function hits() {
  const out = [];
  for (const el of over().querySelectorAll(CONTROL)) {
    // a link in a text has the height of its line
    if (!el.getClientRects().length || !seen(el) || (el.localName === 'a' && getComputedStyle(el).display === 'inline')) continue;
    el.scrollIntoView({ block: 'nearest' });
    const least = leastOf(el), r = placeOf(el), half = least / 2 - .5, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const own = (x, y) => { const at = root.elementFromPoint(x, y); return !!at && (el.contains(at) || at.closest('label')?.control === el); };
    const w = r.w >= least - .5 || (own(cx - half, cy) && own(cx + half, cy)), h = r.h >= least - .5 || (own(cx, cy - half) && own(cx, cy + half));
    if (!w || !h) out.push({ name: nameOf(el), reason: `${Math.round(r.w)} by ${Math.round(r.h)} px, not ${least} by ${least}`, box: box(el) });
  }
  for (const el of all('[data-part="table"], [data-part="picture-row"] > [data-el="list"]')) el.scrollTo(0, 0);
  return out;
}

// ---- the pictures ------------------------------------------------------------------------------------------------------------------
// what a look draws beside the elements of the library: an i or an svg that holds none of them, and a file in a background
const GONE = sheetOf('[data-gone="all"], [data-gone="all"] *, [data-gone="all"]::before, [data-gone="all"]::after, [data-gone="all"] *::before, [data-gone="all"] *::after { visibility: hidden !important; }\n[data-gone="ground"], [data-gone="::before"]::before, [data-gone="::after"]::after { background-image: none !important; }');
const ROUND = el => /^(?:circle|ellipse)$/.test(el.localName) || parseFloat(getComputedStyle(el).borderTopLeftRadius) >= (getComputedStyle(el).borderTopLeftRadius.endsWith('%') ? 50 : el.getBoundingClientRect().width / 2);
const PAINTED = el => { const s = getComputedStyle(el); return el instanceof SVGElement ? s.fill !== 'none' && +s.fillOpacity > 0 : s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none'; };
const RAISED = shadow => /\) (?:-?[\d.]+px ){2}(?!0px)/.test(shadow); // one that is soft: a hard one is a line
const RIMMED = el => { const s = getComputedStyle(el); return el instanceof SVGElement ? s.stroke !== 'none' : s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 || ['Top', 'Right', 'Bottom', 'Left'].every(k => s[`border${k}Style`] !== 'none' && parseFloat(s[`border${k}Width`]) > 0); };
// a key: raised, or with an edge all round. A thin ring with nothing in it is no key
const KEYED = el => el instanceof SVGElement ? el.localName === 'rect' && PAINTED(el) && RIMMED(el) : RAISED(getComputedStyle(el).boxShadow) || RIMMED(el) && (PAINTED(el) || !ROUND(el));
let drawn = [];
function drawings() {
  drawn = [];
  const home = el => el.closest(CONTROL), add = (el, how) => { if (el.getClientRects().length && seen(el)) drawn.push({ el, how }); };
  if (over() !== cell && /url\(/.test(getComputedStyle(over()).backgroundImage)) add(over(), 'ground');
  const walk = from => {
    for (const el of from.children) {
      if (el.matches('dialog, [popover]') && el !== over()) continue;
      if (el.matches('select, table')) continue; // the options and the rows are the app's: no look draws a picture there
      if (!el.dataset.el && !el.querySelector('[data-el]')) { add(el, 'all'); continue; }
      if (/url\(/.test(getComputedStyle(el).backgroundImage)) add(el, 'ground');
      for (const p of ['::before', '::after']) if (/url\(/.test(getComputedStyle(el, p).backgroundImage)) add(el, p);
      walk(el);
    }
  };
  walk(over());
  return drawn.map(({ el, how }, id) => ({ id, name: nameOfDrawing(el), control: home(el) && nameOf(home(el)), kind: home(el)?.dataset.el ?? null, reach: reachOf(el), home: home(el) && box(home(el)) }));
}
const nameOfDrawing = el => el.getAttribute('class')?.trim().replace(/\s+/g, '.') || (el.dataset?.el ?? el.localName);
/** As far as a drawing goes: its box and those of all that is in it. What changes farther away is the round of a blur, not the drawing. */
const reachOf = el => { const all = [el, ...el.querySelectorAll('*')].map(box).filter(r => r.w || r.h), x = Math.min(...all.map(r => r.x)), y = Math.min(...all.map(r => r.y)); return { x, y, w: Math.max(...all.map(r => r.x + r.w)) - x, h: Math.max(...all.map(r => r.y + r.h)) - y }; };
/** What asks for a finger, and is no control, in all drawings beside the controls: [the name, why]. */
function touches() {
  drawings();
  const out = [], from = drawn.filter(d => d.how === 'all' && !d.el.closest(CONTROL)).map(d => d.el), parts = from.flatMap(el => [el, ...el.querySelectorAll('*')]).filter(el => seen(el)), size = el => el.getBoundingClientRect(), controls = [...over().querySelectorAll(CONTROL)].filter(seen).map(size);
  // the plate under the chosen tab and the thumb of a slider are drawn beside the control that they belong to
  const own = r => controls.some(c => Math.min(c.right, r.right) - Math.max(c.x, r.x) > r.width / 2 && Math.min(c.bottom, r.bottom) - Math.max(c.y, r.y) > r.height / 2);
  const free = parts.map(el => ({ el, r: size(el) })).filter(({ r }) => r.width && !own(r));
  for (const { el, r } of free) if (r.width > 24 && r.height > 24 && r.width <= 96 && r.height <= 96 && KEYED(el)) out.push([nameOfDrawing(el), 'a box with an edge of its own, as a key has', box(el)]);
  const discs = free.filter(({ el, r }) => Math.abs(r.width - r.height) < 2 && ROUND(el) && (PAINTED(el) || RIMMED(el)));
  if (over().querySelector('[type="range"]')) for (const { el, r } of discs) if (r.width >= 40 && r.width <= 96) out.push([nameOfDrawing(el), 'a knob beside the slider', box(el)]);
  // a disc in each row of a list is the mark of that row
  const full = discs.filter(({ el, r }) => PAINTED(el) && !el.closest('[data-el="row"]') && r.width > 24.5 && r.width <= 96), row = full.filter(a => full.filter(b => Math.abs(b.r.width - a.r.width) < 2).length >= 3);
  if (row.length) out.push([nameOfDrawing(from.find(el => el === row[0].el || el.contains(row[0].el))), `${row.length} equal discs, as fields to hit`, box(row[0].el)]);
  return [...new Map(out.map(o => [o.slice(0, 2).join(), o])).values()];
}
/** What a part can say: each value and each state that a tap or the app gives it, and the way back. Not the hover, the focus and the press. */
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-current', 'hidden', 'open'];
function readings() {
  const tap = sel => [...over().querySelectorAll(sel)].filter(el => !el.disabled), kept = () => all('*').flatMap(el => STATE.map(name => [el, name, el.getAttribute(name)]));
  const list = [];
  const say = (go, back) => list.push({ go: () => { const was = kept(); go(); return () => { back?.(); for (const [el, name, v] of was) if (el.getAttribute(name) !== v) put(el, name, v); }; } });
  for (const el of all('[type="range"]')) for (const v of [el.min, el.max]) { const old = el.value; say(() => value(el, v), () => value(el, old)); }
  for (const el of tap('[data-el="item"], [data-el="tab"], [data-el="switch"], [data-el="button"][aria-pressed], summary')) say(() => el.click());
  const steps = tap('[data-el="step"]');
  if (steps.length) steps.forEach((el, i) => say(() => el.click(), () => steps[1 - i].click()));
  for (const el of all('[data-el="row"]')) say(() => APPLY.current(el));
  for (const el of all('[data-el="error"]')) say(() => { el.hidden = false; });
  for (const el of all('[data-toasts]')) if (over() === cell) say(() => el.click(), () => cell.querySelector(':popover-open')?.hidePopover());
  return list;
}
let said = [], back = null;

// ---- the order --------------------------------------------------------------------------------------------------------------------------
/** `names`: the elements that have an order, `way`: the first words of the contract. A choice with its items is one group; buttons that are a part each are the group of the tile. */
function order(names, way, flat) {
  const out = [], groups = new Map(), called = el => `"${el.textContent.trim() || el.ariaLabel || el.dataset.el}"`;
  for (const el of over().querySelectorAll(names.map(n => `[data-el="${n}"]`).join())) {
    if (!el.getClientRects().length || !seen(el)) continue;
    const part = el.closest('[data-part]'), group = part && part !== el ? part.closest('[data-part="toast"]') ?? part : cell;
    groups.set(group, [...groups.get(group) ?? [], el]);
  }
  const mid = el => { const r = box(el); return { ...r, cx: r.x + r.w / 2, cy: r.y + r.h / 2 }; };
  for (const list of groups.values()) list.forEach((el, i) => {
    if (!i) return;
    // as one reads: the first one before all others. Left to right: each one after the one before it, also on an arc or up a slope
    const first = way === 'as one reads' ? list[0] : list[i - 1], a = mid(first), b = mid(el), beside = (p, q) => Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > Math.min(p.h, q.h) * .4, line = beside(a, b);
    const right = b.cx > a.cx + 8 && (line || !flat), under = !line && b.cy > a.cy;
    // the next line of a long row: the one before it is not alone in its line
    const next = !flat && way === 'left to right' && under && list.slice(0, i - 1).some(o => beside(mid(o), a));
    if (way === 'as one reads' ? line ? right || a.x >= b.x && a.x + a.w <= b.x + b.w : under : right || next) return; // or its name stands in it
    out.push({ name: nameOf(el), box: box(el), reason: `${called(el)} stands ${line ? 'left of' : under ? 'under' : 'over'} ${called(first)}: the contract says ${way}` });
  });
  return out;
}

// ---- the other way of reading, and longer words --------------------------------------------------------------------------------------------
const HANGS = ['menu', 'popover', 'tooltip', 'combobox', 'multiselect', 'top-bar', 'side-nav', 'breadcrumbs', 'page-head', 'form-steps', 'many-tabs', 'help-button', 'split-button', 'date-range', 'date', 'small-question', 'own-columns', 'time-field', 'tour', 'pick-in-levels', 'product-menu', 'machine-mark', 'old-notes', 'any-colour', 'at-name', 'text-editor', 'floating-button', ...OWN_FILE?.is.includes('hangs') ? [part] : []], FITS = OWN_FILE?.is.includes('fits') || ['toolbar', 'doors', 'chart', 'plan', 'text-editor', 'button-group', 'tour', 'many-tabs', 'pagination', 'work-table', 'pick-rows', 'act-on-many', 'table-bar', 'open-rows', 'own-columns', 'cells-to-edit', 'huge-table', 'wide'].includes(part) || FOLDS, openerOf = top => part === 'tour' ? root.getElementById(top.querySelector('[data-el="step"]:not([hidden])').dataset.about) : part === 'text-editor' ? top /* it is as wide as a phone, and hangs on words: it has no side */ : PICKS || part === 'at-name' ? cell.querySelector('[data-el="input"]') : all('[data-el="opener"], [data-el="open"], [data-el="more"], [data-part="floating-button"] > [data-el="button"], [data-part="side-nav"] [data-el="head"]').find(el => [el.getAttribute('popovertarget'), el.getAttribute('aria-labelledby'), el.getAttribute('aria-describedby')].includes(top.id));
const BORN = 120, born = performance.now(); // ms: a region that came just now gets its first line after 100 (said.js), and the check can be here before that
/** Two frames: a box that hangs has its place again, and a row has put away what does not fit. On a page that is new it waits for the first line of a region too. */
const settled = async () => { await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done)))); const early = born + BORN - performance.now(); if (early > 0) await new Promise(done => setTimeout(done, early)); };
/** On which side of the middle each word and each control stands, from -1 to 1, and how far in px. In the order of the page, so two lists can be compared. */
function sides() {
  const top = over(), at = [];
  const from = top === cell ? box(cell) : box(top), say = (name, r, frame = from) => at.push({ name, off: r.x + r.w / 2 - frame.x - frame.w / 2, box: r });
  // a box that hangs begins where its button begins, wherever that is in the window
  if (HANGS.includes(part) && top !== cell) say(nameOf(top), box(top), box(openerOf(top)));
  else if (top !== cell && part !== 'reader') say(nameOf(top), box(top), top.matches('dialog:not(:modal)') ? box(cell) : { x: 0, w: innerWidth }); // a panel beside the page stands in the tile; the list of a reader stands in its bar, over the whole width
  // the digits of a native date stand where the browser puts them in the language of the person.
  // one box for the first line of each text: in the other direction a full stop gets a box of its own
  const lines = new Map(), inline = el => getComputedStyle(el).display === 'inline' && !!el.textContent.trim(), inText = el => [...el.children].some(inline) || inline(el) && [...el.parentElement.childNodes].some(n => n.nodeType === 3 && n.data.trim()); // a sentence with a link in it: each stands where the sentence puts it
  for (const { el, text, full: r } of words(top).filter(w => !w.date && w.rect.w > 2 && w.rect.h > 2 && !inText(w.el) && !w.el.closest('[data-el="drawing"], [data-part="code-block"] [data-el="box"]'))) { // not what a closed box cuts away; code runs from left to right in each language
    const k = lines.get(el)?.find(l => l.text === text); if (!k) lines.set(el, [...lines.get(el) ?? [], { text, r: { ...r } }]); else if (Math.abs(k.r.y - r.y) < 3) { const right = Math.max(k.r.x + k.r.w, r.x + r.w); k.r.x = Math.min(k.r.x, r.x); k.r.w = right - k.r.x; } }
  for (const list of lines.values()) for (const { text, r } of list) say(`"${text}"`, r);
  // a drawing in a control says what the control does. One beside it is a picture, and a picture may stay where it is
  for (const el of top.querySelectorAll('button, summary, a, :is(button, summary, a) :is(i, svg, img)')) if (seen(el) && el.getClientRects().length && !el.textContent.trim() && !el.parentElement.closest('svg, [data-part="compare"] [data-el="moves"], [data-part="stage"] [data-el="moves"], [data-part="handles"] [data-el="box"]')) say(nameOf(el), box(el)); // left is left for each reader: the four ways over a picture do not turn
  return at;
}
let before = null;
/** The part from right to left, and back. What stays at its side does not turn; what is cut now and was not before does not fit. */
async function around(on) {
  const fit = () => over() === cell ? fits(cell, cell) : fits(over(), over());
  if (!on) { host.removeAttribute('dir'); if (part === 'chart') sync(cell); await new Promise(done => setTimeout(done)); return null; }
  before = { sides: sides(), fits: new Set(fit().map(f => f.reason.replace(/\d+/g, '#'))) };
  host.dir = 'rtl'; if (part === 'chart') sync(cell); // no script hears of `dir`, and its contract says so
  dispatchEvent(new Event('resize')); // a box that hangs on a button looks where that is now
  await (FITS ? settled() : new Promise(done => setTimeout(done)));
  // each word with itself: a table that scrolls can have other words in view now, and then the same place in the two lists is another word
  const nth = list => { const n = {}; return list.map(s => `${s.name}|${n[s.name] = (n[s.name] ?? 0) + 1}`); }, old = new Map(nth(before.sides).map((key, i) => [key, before.sides[i]]));
  const now = sides(), keys = nth(now), stays = now.filter((s, i) => { const was = old.get(keys[i]); return was && Math.abs(was.off) > 8 && Math.sign(s.off) === Math.sign(was.off) && Math.abs(s.off - was.off) < Math.abs(s.off + was.off); });
  return { stays: stays.map(s => ({ name: s.name, box: s.box, side: s.off < 0 ? 'left' : 'right' })), fits: fit().filter(f => !before.fits.has(f.reason.replace(/\d+/g, '#'))) };
}
/** Words of the part that nobody sees while the part is there: a look moves words, and takes none away. */
const gone = () => all('[data-el]').filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !el.closest('[hidden], [data-away], dialog:not([open]), [popover]:not(:popover-open), details:not([open]) > :not(summary), [data-part="tree"] [aria-expanded="false"] ~ [data-el="group"], [data-part="drawer"]:not([data-open]), [data-part="reader"] [data-el="step"]:not([data-on]), [data-part="reader"]:not([data-end]) [data-el="end"], [data-part="side-nav"] [data-el="head"][aria-expanded="false"] ~ [data-el="body"], [data-part="side-nav"]:not([popover]) :is([data-el="close"], [data-el="title"])') && !el.matches(UNSEEN) && !aside(el) && !el.closest('[data-part="person"][data-alone] [data-el="text"]') && !el.matches('[data-part="person"][data-is="picture"] [data-el="letters"]') && !words(el).some(w => w.el === el && w.rect.w > 2 && w.rect.h > 2)).map(el => ({ name: nameOf(el), text: el.textContent.trim().slice(0, 40), box: box(el) }));
/** Selectors that this browser does not know: it drops the whole rule and says nothing. A prefix of another browser is no mistake. */
function dropped(css) {
  const out = [], text = css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/@(?:font-face|property)[^{]*\{[^{}]*\}/g, m => m.replace(/[^\n]/g, ' ')).replace(/@(?:-webkit-)?keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, m => m.replace(/[^\n]/g, ' '));
  for (const m of text.matchAll(/([^{};]+)\{/g)) {
    const list = m[1].trim(), parts = []; let deep = 0, from = 0;
    if (!list || list.startsWith('@') || list.startsWith('&')) continue;
    for (let i = 0; i <= list.length; i++) { if ('([' .includes(list[i] ?? ' ')) deep++; else if (')]'.includes(list[i] ?? ' ')) deep--; else if ((list[i] === ',' || i === list.length) && !deep) { parts.push(list.slice(from, i).trim()); from = i + 1; } }
    const bad = parts.find(s => !/::?-[a-z]+-/.test(s) && !CSS.supports(`selector(${s})`));
    if (bad !== undefined) out.push({ line: text.slice(0, m.index + m[0].length - m[0].trimStart().length).split('\n').length, bad });
  }
  return out;
}
/** The typeface that is really there: the first name of the stack that the page brings or this machine has. Null: none of them, only a general one. */
function face() {
  const el = [...cell.querySelectorAll('*')].find(e => words(e).length) ?? cell, names = getComputedStyle(el).fontFamily.split(',').map(n => n.trim().replace(/^["']|["']$/g, '')), wide = font => { pen.font = `40px ${font}`; return pen.measureText('Slow water, 24 mm @ Ilg').width; };
  const there = n => [...document.fonts].some(f => f.family.replace(/["']/g, '') === n && f.status === 'loaded') || ['serif', 'monospace'].every(g => wide(`"${n}", ${g}`) !== wide(g));
  const own = names.filter(n => !/^(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[\w-]+|-apple-system|BlinkMacSystemFont)$/.test(n));
  return { asked: own, found: own.find(there) ?? null };
}
const kept = new Map();
/** The name of the current page at the button of the pages, or the last steps of the way back up, are cut with three dots when all is folded and there is still no room. Only the longer words may come to it. */
const atLast = f => FOLDS && kept.size > 0 && all('[data-el="now"], [data-el="path"] > [data-el="step"] > :is([data-el="here"], [data-el="link"])').some(el => f.reason.startsWith(`"${el.textContent.trim()}" is cut`) && getComputedStyle(el).textOverflow === 'ellipsis' && (part === 'top-bar' || box(el).w >= 2 * parseFloat(getComputedStyle(el).fontSize)));
/** Fitted words that are at their smallest size are cut with three dots: the contract of `fit` calls that a state (cut). Only the longer words may come to it. */
const atFloor = f => part === 'fit' && kept.size > 0 && all('[data-el="words"]').some(el => f.reason.startsWith(`"${el.textContent.trim()}" is cut`) && parseFloat(getComputedStyle(el).fontSize) <= (+el.dataset.fit || 12) && getComputedStyle(el).textOverflow === 'ellipsis');
/** A name in a huge table is cut with three dots when it asks for more than half of the box: its contract says so, for all rows are of one height. Only the longer words may come to it. */
const atHalf = f => part === 'huge-table' && kept.size > 0 && all('tbody th').some(el => f.reason.startsWith(`"${el.textContent.trim()}" is wider than its column`) && getComputedStyle(el).textOverflow === 'ellipsis' && box(el).w >= .45 * cell.querySelector('[data-el="table"]').clientWidth);
/** Each word 40 % longer, as other languages have it; a number stays. */
async function longer(on) {
  const longs = part === 'huge-table' ? all('[data-longest]') : []; // what the app says of the longest one gets longer too
  if (!on) { for (const [n, text] of kept) n.data = text; kept.clear(); for (const el of longs) put(el, 'data-longest', el.dataset.was); refit(root); if (FITS) await settled(); return []; }
  const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT), more = text => text.replace(/\p{L}{2,}/gu, w => w + (w + w).slice(1, 1 + Math.ceil(w.length * .4)).toLowerCase());
  for (const el of longs) { el.dataset.was = el.dataset.longest; el.dataset.longest = more(el.dataset.longest); }
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/\p{L}{2}/u.test(n.data) && !n.parentElement.matches('[data-part="text-editor"] > textarea')) { kept.set(n, n.data); n.data = more(n.data); }
  refit(root); if (FITS) await settled();
  return over() === cell ? fits(cell, cell).filter(f => !atFloor(f) && !atLast(f) && !atHalf(f)) : fits(over(), over());
}
/** A slider at its least, or a quarter up: the pictures say from which side it fills. */
const wrongFill = part => { const el = cell.querySelector('[type="range"]'); value(el, +el.min + (el.max - el.min) * part); return box(cell); };

const layerOf = () => cell.querySelector({ sheet: 'dialog', dialog: 'dialog[open]', toast: '[data-el="note"]', 'several-notes': '[data-el="box"]', drawer: '[data-part="drawer"]', reader: '[data-el="menu"]', combobox: '[data-el="box"]', multiselect: '[data-el="box"]', 'top-bar': '[data-el="fold"]', breadcrumbs: '[data-el="fold"]', 'page-head': '[data-el="fold"]', 'form-steps': '[data-el="fold"]', 'side-nav': '[data-el="body"]', 'many-tabs': '[data-part="menu"]', 'help-button': '[data-el="box"]', 'date-range': '[data-el="box"]', date: '[data-el="box"]', 'time-field': '[data-el="box"]', 'pick-in-levels': '[data-el="box"]', 'product-menu': '[data-el="box"]', 'machine-mark': '[data-el="box"]', 'old-notes': '[data-el="box"]', 'any-colour': '[data-el="box"]', 'at-name': '[data-el="box"]', 'text-editor': '[data-el="box"]', 'own-columns': '[data-el="box"]', 'split-button': '[data-part="menu"]', 'floating-button': '[data-part="menu"]', 'large-picture': '[data-el="view"]' }[part] ?? OWN_FILE?.opens ?? `[data-part="${part}"]`);
const check = window.check = {
  signs: () => ['sun', 'moon'].map(n => { const el = cell.querySelector(`[data-el="${n}"]`); return !!el.getClientRects().length && seen(el); }), more: sides => { const el = cell.querySelector('[data-el="wide"]'); put(el, 'data-more', sides); },
  order, drawings, touches,
  without: id => { if (!LOOK.includes(GONE)) { LOOK.push(GONE); dressed(); } for (const { el } of drawn) if (el.dataset?.gone || el.hasAttribute('data-gone')) el.removeAttribute('data-gone'); if (id !== null) drawn[id].el.setAttribute('data-gone', drawn[id].how); },
  readings: () => { said = readings(); return said.length; },
  reading: async id => { if (id === null) { back?.(); back = null; } else back = said[id].go(); root.activeElement?.blur(); await new Promise(done => setTimeout(done)); },
  find, styles, moving, hits, names: () => STYLES,
  el: id => targets[id].el,
  up: id => up(targets[id].el).reverse(),
  // the library answers a change in a task of its own: aria-invalid comes after the error shows
  apply: async (id, state) => { (part === 'text-editor' && !targets[id].el.closest('[data-el="box"]') && WRITES[state] || APPLY[state])(targets[id].el); await new Promise(done => setTimeout(done)); return about(targets[id].el); },
  about: id => about(targets[id].el),
  clear: id => clear(targets[id].el),
  // the places of all other targets, for a press that moves them
  others: id => { const own = targets[id].el; return [...over().querySelectorAll(CONTROL)].filter(el => el !== own && !own.contains(el)).map(el => ({ shown: !!el.getClientRects().length && seen(el), name: nameOf(el), text: el.textContent.trim(), box: box(el) })); },
  view: name => { view = name; dressed(); },
  still: on => { still = on; dressed(); },
  words: () => words(over()).map(plain),
  bareStyles: () => { root.adoptedStyleSheets = played ? LOOK.slice(0, 2) : []; if (OWN[2]) OWN[2].disabled = true; const s = styles(); if (OWN[2]) OWN[2].disabled = false; dressed(); return s; },
  size: (w, h) => { Object.assign(host.style, { width: `${w}px`, height: `${h}px` }); refit(root); if (HANGS.includes(part)) dispatchEvent(new Event('resize')); return FITS ? settled() : null; }, // the tile moves the button, and no window does
  fits: () => fits(cell, cell),
  cell: () => box(cell),
  hiddenShown: () => all('[hidden], [popover]:not(:popover-open), dialog:not([open])').filter(el => el.getClientRects().length).map(el => ({ name: nameOf(el), box: box(el) })),
  // the opened thing of a sheet or a toast
  open: async () => {
    // its list closes when the focus goes, and a picture wants no mark of the focus: the library does not hear of it here
    if (PICKS || part === 'at-name') cell.addEventListener('focusout', e => e.stopPropagation());
    if (part === 'side-nav') await check.rail();
    if (part === 'text-editor') { const a = cell.querySelector('[data-el="area"] a'); cell.querySelector('[data-el="area"]').focus(); (root.getSelection?.() ?? getSelection()).setBaseAndExtent(a.firstChild, 0, a.firstChild, 1); cell.querySelector('[data-el="tool"][value="link"]').click(); cell.querySelector('[data-el="address"]').setSelectionRange(0, 0); root.activeElement?.blur(); return settled(); }
    // with the focus on a line the library brings its tick in line with the table, and that would count as the mark of the focus
    if (part === 'own-columns') cell.addEventListener('focusin', e => e.stopPropagation());
    if (part === 'several-notes') for (let i = 0; i < 4; i++) all('[data-notes]')[0].click(); // one more than stand there, so one is folded
    else if (part === 'at-name') { cell.querySelector('[data-el="told"]').remove(); await check.none(false); put(cell.querySelector('[data-now]'), 'data-now', null); } // what is heard comes later and would mark the first name again: a state is looked at on one that is not marked
    else if (part === 'tooltip') library.tooltip.show(layerOf(), all('[data-el="opener"]')[0]); else all('[data-opens], [data-el="enlarge"], [data-el="open"]:not([data-away]), [data-toasts], [data-drawer], [data-el="menu"] > summary, [popovertarget]:not([popover] *)')[0].click();
    // the first command is marked, and Back is off at the first step: a state is looked at on one that is not, and on a step where it can be pressed
    if (part === 'commands') put(cell.querySelector('[data-now]'), 'data-now', null);
    if (part === 'tour') cell.querySelector('[data-el="forward"]').click();
    // the second one, a step nearer: there each of the four buttons can be pressed, and the map is seen
    if (part === 'large-picture') { cell.querySelector('[data-el="after"]').click(); await new Promise(done => setTimeout(done, 80)); cell.querySelector('[data-el="more"]').click(); await settled(); }
    root.activeElement?.blur();
    // the box gets its place before the next picture
    if (HANGS.includes(part)) await settled();
  },
  dense: async on => { put(host, 'data-size', on ? 'dense' : null); refit(root); if (HANGS.includes(part) || FITS) await settled(); }, heights: () => [...over().querySelectorAll(CONTROL)].filter(el => el.getClientRects().length && seen(el)).map(el => el.ariaOrientation === 'vertical' && el.getAttribute('role') === 'separator' ? placeOf(el).w : placeOf(el).h), // a bar between two panes is as high as they are
  sent: async () => { all('[data-el="send"]')[0].click(); root.activeElement?.blur(); await new Promise(done => setTimeout(done)); },
  // the ends of a wait. Its first words come after a second: here they are there at once
  end: async is => { for (const el of all(`[data-part="${part}"]`)) { if (part === 'waiting') el.dataset.after = 0; el.dataset.is = is; } await settled(); },
  /** The first bar, at a quarter, in one of its states; "unknown": with no value. */
  barOf: async is => { const el = all('[data-part="progress"]')[0], bar = el.querySelector('[data-el="bar"]'); if (is === 'unknown') bar.removeAttribute('value'); else bar.value = bar.max / 4; el.dataset.is = is === 'unknown' ? 'work' : is; await settled(); const { x, y, w, h } = box(bar), at = { x: Math.floor(x), y: Math.floor(y), width: Math.ceil(w), height: Math.ceil(h) }; return at; },
  // the two lines of a list to pick from: on their way, and none found
  line: name => cell.querySelector(`[data-el="${name}"]`).textContent.trim(), wait: async on => { put(cell.querySelector('[data-el="list"]'), 'aria-busy', on ? true : null); await settled(); }, none: async on => { const input = cell.querySelector('[data-el="input"]'); if (part === 'at-name') value(input, `${input.defaultValue}@${on ? 'zz' : ''}`); else value(input, on ? 'zz' : input.defaultValue); await settled(); },
  // the menu at the side: as a rail, and over the page. The words of a row would open as its tooltip with the focus, and count as its mark
  rail: async () => { cell.addEventListener('focusin', e => e.stopPropagation()); put(cell.querySelector('[data-part="side-nav"]'), 'data-rail', ''); await settled(); },
  across: async () => { const nav = cell.querySelector('[data-part="side-nav"]'); put(nav, 'data-side', 'not all'); sync(nav); nav.showPopover(); await settled(); root.activeElement?.blur(); return box(nav); }, overFits: () => fits(over(), over()), bothFit: () => [...fits(over(), over()), ...fits(cell, cell)],
  // the panel beside the page: a media query that is always true, in the tile. The question: the second of the two dialogs
  beside: async () => { const el = layerOf(); el.dataset.side = 'all'; all('[data-opens]')[0].click(); await settled(); root.activeElement?.blur(); return seen(el) && !el.matches(':modal'); },
  question: async () => { all('[data-opens]')[1].click(); await settled(); root.activeElement?.blur(); return over().matches('[role="alertdialog"]:modal'); },
  folded: () => !!cell.querySelector('[data-el="fold"][popover], [data-part="many-tabs"] [data-away][data-el="tab"]') || part === 'pagination' && all('[data-el="page"]:not([hidden])').length < 5 || part === 'work-table' && !cell.querySelector('[data-two]') || (MANY || part === 'table-bar') && !!cell.querySelector('[data-el="tool"][data-away]'),
  /** The line for many with so many ticked. Gives back its words. */
  many: async count => { const line = cell.querySelector('[data-part="act-on-many"]'), rows = cell.querySelector('[data-part="pick-rows"]'); root.activeElement?.blur(); if (rows) { put(rows, 'data-total', 9999); rows.querySelector('[data-el="value"]').value = [...count ? all('tbody [data-tick] input').map(e => e.value) : [], ...Array.from({ length: Math.max(0, count - 5) }, (_, i) => `x${i}`)].join('\n'); sync(rows); } else { put(line, 'data-count', count); put(line, 'data-offer', count ? '' : null); sync(line); } await settled(); return line.querySelector('[data-el="said"]').textContent.trim(); },
  lineHigh: () => box(cell.querySelector('[data-part="act-on-many"]')).h,
  /** The work table in a state, with its rows or with none. Gives back the words that must say it. */
  tableIs: async (state, bare) => { const el = cell.querySelector('[data-part="work-table"]'), rows = el.querySelector('tbody'), is = { 'on its way': 'work', failed: 'failed' }[state]; root.activeElement?.blur(); if (bare) rows.replaceChildren(); el.querySelector('[data-el="waiting"]').dataset.after = 0; put(el, 'data-is', is ?? null); put(el.querySelector('[data-el="whole"]'), 'aria-pressed', state === 'whole words'); await settled(); if (state === 'nothing here') put(el.querySelector('[data-el="none"]'), 'tabindex', -1); return { work: el.querySelector('[data-el="start"]'), failed: el.querySelector('[data-el="failed"]'), none: el.querySelector('[data-el="title"]') }[is ?? (state === 'nothing here' ? 'none' : '')]?.textContent.trim(); },
  /** The second row, open, and what is below it in a state. Gives back the words that must say it. */
  lateRow: async state => { const turn = all('[data-part="open-rows"] tbody [data-tick] button')[1], more = turn.closest('tr').nextElementSibling; put(turn, 'aria-expanded', true); if (!more.querySelector('[data-again]')) more.querySelector('[data-body]').insertAdjacentHTML('beforebegin', '<div data-part="waiting" data-el="waiting" data-after="0"><span data-el="sign" aria-hidden="true" hidden></span><p data-el="said" role="status"><span data-el="start" hidden>The order is on its way</span><span data-el="done" hidden>The order is there</span><span data-el="failed" hidden>The order did not come</span></p></div><button type="button" data-again hidden>Load it again</button>'); more.dataset.is = { 'on its way': 'work', failed: 'failed' }[state]; sync(cell.querySelector('[data-part="open-rows"]')); await new Promise(done => setTimeout(done, 150)); await settled(); return more.querySelector(`[data-el="${state === 'failed' ? 'failed' : 'start'}"]`).textContent.trim(); },
  /** The second row in the hand, as the library writes it. Gives back its place; `false`: that alone. */
  inHand: (on = true) => { const row = all('[data-el="row"]')[1]; if (!on) return box(row); put(row, 'data-held', ''); put(row.querySelector('[data-el="handle"]'), 'aria-pressed', true); return box(row); },
  /** Where the quiet count and the point stand; and all of them as new ones, or at 0. */
  counts: () => ({ quiet: box(cell.querySelector('[data-part="count"][data-quiet]')), point: box(all('[data-part="count"]').find(el => !el.querySelector('[data-el="number"]'))) }),
  countsAre: async state => { for (const el of all('[data-part="count"]')) { put(el, 'data-quiet', null); if (state === 'none') el.dataset.count = 0; } await settled(); },
  /** Where the face of nobody stands; and the same one as if it were somebody. */
  nobody: () => box(cell.querySelector('[data-nobody] [data-el="face"]')), somebody: () => { put(cell.querySelector('[data-nobody]'), 'data-nobody', null); },
  /** Each picture did not come; and each one that has its name beside it is large. */
  /** Any colour with this code in the field. Gives back where the button is. */
  colourIs: async code => { colour(code); await settled(); return box(cell.querySelector('[data-el="opener"]')); },
  /** The stars with none given, or a score that nobody gave. Gives back the words that must say it, and the box of the part. */
  starsAre: async state => { const el = all('[data-part="stars"]')[state === 'empty' ? 0 : 1]; if (state === 'empty') for (const o of el.querySelectorAll('input')) o.checked = false; else { put(el, 'data-at', null); el.querySelector('[data-el="score"]').textContent = 'No opinions yet'; } sync(el); root.activeElement?.blur(); await settled(); return { line: state === 'empty' ? el.querySelector('[data-el="says"]').textContent.trim() : 'No opinions yet', box: box(el) }; },
  /** Where the full stars were: the first four of the row, or those of the score. */
  firstStars: state => { const r = box(cell.querySelector(state === 'empty' ? '[data-el="row"]' : '[data-el="score"]')), rtl = getComputedStyle(cell).direction === 'rtl', w = state === 'empty' ? r.w * .8 : 76; return { ...r, x: rtl ? r.x + r.w - w : r.x, w }; },
  /** Comments in a state. Gives back the words that must say it. */
  commentsAre: async state => {
    const el = cell.querySelector('[data-part="comments"]'), own = el.querySelector('[data-value="c2"]'), write = [...el.children].at(-3), is = (one, value) => put(one, 'data-is', value), of = (one, name) => one.querySelector(`[data-el="${name}"]`);
    const lines = { none: () => { of(el, 'list').replaceChildren(); return of(el, 'none'); }, answering: () => { of(own, 'answer').click(); return of(own, 'label'); }, changing: () => { of(own, 'change').click(); return of(own, 'label'); }, 'on its way': () => { is(write, 'work'); return of(write, 'start'); }, failed: () => { is(write, 'failed'); return of(write, 'failed'); }, going: () => { is(own, 'work'); return of(own, 'start'); }, 'not gone': () => { is(own, 'failed'); return of(own, 'failed'); }, gone: () => { put(own, 'data-gone', ''); of(own, 'acts').hidden = true; of(own, 'words').textContent = el.dataset.gone; return of(own, 'words'); }, new: () => { put(own, 'data-new', ''); return of(own, 'words'); } };
    const line = lines[state](); sync(el); root.activeElement?.blur(); await new Promise(done => setTimeout(done, 450)); await settled(); return line.textContent.trim();
  },
  /** The four files of the tile, all in one state: the sheet of the first one. words: false: with no word under it, for these are never the same. The library is told to keep off, or it writes what is true. */
  filesAre: async (state, words = true) => { const parts = all('[data-part="file-preview"]'); for (const el of parts) { put(el, 'data-controlled', ''); put(el, 'data-is', state); for (const name of ['none', 'broken']) el.querySelector(`[data-el="${name}"]`).hidden = !words || name !== state; } await settled(); return box(parts[0].querySelector('[data-el="kind"]')); },
  /** The plan: 'sorts' gives four pieces of work the same days, and the place of each bar, one for each way that it can stand; 'bare' takes the bars away; the others are its states. */
  planIs: async state => {
    const el = cell.querySelector('[data-part="plan"]'), one = name => el.querySelector(`[data-el="${name}"]`), items = [...el.querySelectorAll('[data-el="item"]')], bars = () => [...el.querySelectorAll('[data-el="bar"]')];
    const place = bar => { const way = bar.querySelector('[data-el="way"]').getBoundingClientRect(), r = bar.getBoundingClientRect(), from = +bar.querySelector('[data-el="way"]').style.getPropertyValue('--from'), to = +bar.querySelector('[data-el="way"]').style.getPropertyValue('--to'); return { x: Math.round(way.x + from * way.width) - 9, y: Math.round(way.y) - 2, w: Math.round((to - from) * way.width) + 18, h: Math.round(Math.min(r.bottom, way.bottom) - way.y) + 2 }; };
    if (state === 'sorts') {
      items.slice(4).forEach(li => li.remove());
      items.slice(0, 4).forEach((li, i) => { li.dataset.from = '2026-01-14'; if (i === 3) delete li.dataset.to; else li.dataset.to = '2026-01-15'; put(li, 'data-fixed', null); put(li, 'data-is', ['done', 'late', null, null][i]); });
      sync(el); await settled(); const all = bars().map(place); return all.map(b => ({ ...b, x: all[0].x, w: all[0].w }));
    }
    if (state === 'bare') { for (const bar of bars()) bar.querySelector('[data-el="way"]').style.visibility = 'hidden'; await settled(); return true; }
    if (state === 'row') return box(bars()[2]);
    if (state === 'held') { bars()[2].click(); for (const name of ['focusin', 'focusout', 'click']) cell.addEventListener(name, e => e.stopPropagation()); root.activeElement?.blur(); }
    if (state === 'no work') items.forEach(li => li.remove());
    if (state === 'open') one('facts').open = true;
    await settled();
    return { held: [one('when').textContent, one('put').textContent], open: [items[0].querySelector('[data-el="days"]').textContent, bars().find(b => b.hasAttribute('data-fixed'))?.querySelector('[data-el="word"]').textContent], 'no work': [one('none').textContent] }[state];
  },
  /** An upload with "Save" in the row of a picked file and "Save all" under the rows; or with one file that fills the place, and its progress under it. on: another file is over the place. */
  uploadIs: async (state, on) => {
    const el = cell.querySelector('[data-part="upload"]'), of = name => el.querySelector(`[data-el="${name}"]`), rows = of('rows'), row = of('row'), way = row.querySelector('[data-part="progress"]');
    if (on !== undefined) { put(of('area'), 'data-over', on ? '' : null); await settled(); return; }
    put(el, 'data-controlled', '');
    if (state === 'saves') {
      put(way, 'data-is', null); for (const name of ['bar', 'said']) way.querySelector(`[data-el="${name}"]`).hidden = true; way.querySelector('[data-el="value"]').textContent = '';
      row.querySelector('[data-el="again"]').insertAdjacentHTML('beforebegin', '<button type="button" data-el="save" aria-label="Save may.pdf">Save</button>');
      rows.insertAdjacentHTML('afterend', '<button type="button" data-part="button" data-el="save-all" data-kind="main">Save all</button>');
    } else {
      for (const other of [...rows.children].slice(1)) other.remove();
      of('area').append(rows); el.append(way); row.querySelector('[data-el="size"]').remove();
      row.insertAdjacentHTML('afterbegin', `<div data-part="file-preview" data-el="preview"><div data-el="text"><span data-el="name">harbour.jpg</span><span data-el="size">2.4 MB</span></div><div data-el="view"><span data-el="kind" aria-hidden="true">JPG</span><img data-el="picture" alt="" src="${PICTURE}"><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>`);
      await row.querySelector('img').decode(); sync(row.querySelector('[data-part="file-preview"]'));
    }
    await settled();
    // the air round what fills the place, at its three free sides
    const r = box(of('area')), v = state === 'fills' ? box(of('view')) : r; return { place: r, air: [v.x - r.x, v.y - r.y, r.x + r.w - v.x - v.w] };
  },
  /** Where the map of the large picture is; false: the piece in it goes. */
  /** The chart with four lines, or with bars or points of four kinds: the places of their signs over the plot. Or in one state: the words that must say it. */
  chartIs: async state => {
    const el = cell.querySelector('[data-part="chart"]'), one = name => el.querySelector(`[data-el="${name}"]`), rows = [...one('table').rows];
    if (state === 'four bars' || state === 'four points') el.dataset.kind = state.slice(5);
    if (state === 'points along a scale') { el.dataset.kind = 'points'; rows[0].cells[1].dataset.kind = 'along'; }
    if (state === 'rows with no place') { el.dataset.kind = 'points'; rows[0].cells[1].dataset.kind = 'along'; rows[2].cells[1].textContent = ''; const lost = one('from').cloneNode(); lost.dataset.el = 'lost'; lost.dataset.text = '. Not drawn: {n}'; one('from').after(lost); }
    if (state === 'four lines') for (const n of [3, 4]) for (const row of rows) { const last = row.cells[2].cloneNode(true); last.textContent = row.parentElement.localName === 'thead' ? `Line ${n}` : 100 * n; row.append(last); }
    if (state === 'scale not from 0') for (const row of rows) for (const td of row.querySelectorAll('td')) td.textContent = 1000 + (Number(td.textContent) || 0) / 10;
    if (state === 'open') { rows.slice(4).forEach(row => row.remove()); one('numbers').open = true; }
    if (state === 'no numbers') rows.slice(1).forEach(row => row.remove());
    if (state === 'on its way' || state === 'failed') { el.dataset.is = state === 'failed' ? 'failed' : 'work'; await new Promise(done => setTimeout(done, 600)); }
    if (state.includes('bars') || state.includes('points') || state === 'rows with no place') sync(cell); await settled(); if (state.startsWith('four')) return [...one('key').querySelectorAll('svg')].map(box);
    return { 'scale not from 0': one('from').textContent, 'on its way': one('start').textContent, failed: one('failed').textContent, 'no numbers': one('none').textContent, 'points along a scale': one('along')?.textContent, 'rows with no place': one('lost')?.textContent, open: 'The numbers as a table' }[state];
  },
  /** Of a comparison: a piece of the line in the middle, from this part of the height on, and the same place with no line. */
  compareLine: async (from, on) => { const el = cell.querySelector('[data-part="compare"]'), stage = el.querySelector('[data-el="stage"]'); if (on) stage.style.removeProperty('--compare-line'); else stage.style.setProperty('--compare-line', '0px'); await settled(); const r = box(stage); return { x: Math.round(r.x + r.w / 2) - 4, y: Math.round(r.y + r.h * from), w: 8, h: Math.round(r.h * .1) }; },
  chartPlot: async () => { await settled(); return box(cell.querySelector('[data-part="chart"] [data-el="plot"]')); },
  chartLine: async (i, on) => { cell.querySelectorAll('[data-part="chart"] [data-el="key"] svg')[i].style.visibility = on ? '' : 'hidden'; await settled(); return true; },
  /** The foot of the plot, without its words; `broken`: as one that is not 0. */
  chartFoot: async broken => { await settled(); const foot = [...cell.querySelectorAll('[data-part="chart"] [data-el="base"]')].at(0), r = foot.getBoundingClientRect(); if (broken) foot.setAttribute('data-broken', ''); await settled(); return { x: Math.round(r.x), y: Math.round(r.y) - 3, w: Math.round(r.width), h: 6 }; },
  /** Of a box with handles: put straight on a work that is all dark or all light, and what is measured there: its line, a corner or the disc that turns it; with none of it when not `on`. */
  handlesAt: async (what, ground, on) => { cell.querySelector('[data-el="work"] > *').style.filter = `brightness(0)${ground === 'light' ? ' invert(1)' : ''}`; const one = cell.querySelector('[data-part="handles"] [data-el="box"]'), grips = one.querySelector('[data-el="grips"]'); cell.querySelector('[data-el="whole"]').click(); await settled(); put(one, 'data-x', 170); put(one, 'data-y', 300); put(one, 'data-wide', 260); put(one, 'data-high', 240); put(one, 'data-turn', 0); one.querySelector('[data-el="thing"]').style.visibility = 'hidden'; grips.style.visibility = what === 'line' ? 'hidden' : ''; one.toggleAttribute('data-no-line', what !== 'line'); if (!root.querySelector('#no-line')) root.append(Object.assign(document.createElement('style'), { id: 'no-line', textContent: '[data-no-line]::after { visibility: hidden !important; }' })); one.style.setProperty('visibility', on ? '' : 'hidden', 'important'); sync(cell); await settled(); const b = box(one), g = box(grips.querySelector(what === 'turn' ? '[data-el="turn"]' : '[data-way="top left"]')); return what === 'line' ? { x: Math.round(b.x) - 4, y: Math.round(b.y + b.h * .1), w: 8, h: Math.round(b.h * .8) } : { x: g.x + g.w / 2 - 9, y: g.y + g.h / 2 - 9, w: 18, h: 18 }; },
  /** The first page of a strip: ticked, or in the hand; between: the line before the second page, which goes alone. */
  stripIs: async state => {
    const pages = all('[data-el="page"]'), [first, second] = pages, strip = cell.querySelector('[data-part="page-strip"]'); first.querySelector('input').checked = state === 'on'; put(first, 'data-held', state === 'held' ? 'lead' : null); put(first, 'data-many', state === 'held' ? 2 : null); put(second, 'data-drop', state === 'between' ? 'before' : null); await settled();
    if (state !== 'between') return box(first);
    const r = box(second), s = getComputedStyle(second, '::before'), wide = parseFloat(s.width), gap = parseFloat(getComputedStyle(strip.querySelector('[data-el="list"]')).columnGap), rtl = getComputedStyle(strip).direction === 'rtl'; return { x: (rtl ? r.x + r.w + gap / 2 : r.x - gap / 2) - wide / 2, y: r.y + r.h / 4, w: wide, h: r.h / 2 };
  },
  /** A signature that is typed. */
  typed: async () => { const el = cell.querySelector('[data-part="signature"]'); el.querySelector('[value="type"]').checked = true; el.querySelector('[data-el="input"]').value = 'Pedro'; sync(el); await settled(); },
  /** Of a stage: one of the two lines that say which piece one sees, and the same place with none. */
  stageLine: (which, on) => { const seen = cell.querySelector('[data-part="stage"] > [data-el="seen"]'), r = box(seen), s = getComputedStyle(seen, which === 'down' ? '::before' : '::after'), at = n => +seen.style.getPropertyValue(`--seen-${n}`), wide = parseFloat(s.width), high = parseFloat(s.height); seen.toggleAttribute(`data-${which}`, on); return which === 'down' ? { x: r.x + r.w - 1 - parseFloat(s.right) - wide, y: r.y + 1 + parseFloat(s.top) + high * (at('top') + at('high') / 4), w: wide, h: high * at('high') / 2 } : { x: r.x + 1 + parseFloat(s.left) + wide * (at('left') + at('wide') / 4), y: r.y + r.h - 1 - parseFloat(s.bottom) - high, w: wide * at('wide') / 2, h: high }; },
  rowLine: (on = true) => { const line = cell.querySelector('[data-part="picture-row"] [data-el="line"]'); if (!on) line.parentElement.parentElement.style.setProperty('--row-part', 0); return box(line); },
  mapIs: (on = true) => { const map = cell.querySelector('[data-el="map"]'); if (!on) map.firstElementChild.remove(); return box(map); },
  /** The large picture in a state. Gives back the words that must say it. */
  pictureIs: async state => {
    const el = cell.querySelector('[data-part="large-picture"]'), of = name => el.querySelector(`[data-el="${name}"]`);
    if (state === 'turned') { while (of('less').ariaDisabled !== 'true') of('less').click(); of('turn').click(); } else put(el, 'data-is', state === 'failed' ? 'failed' : 'work');
    sync(el); await new Promise(done => setTimeout(done, 450)); await settled(); return of(state === 'turned' ? 'size' : state === 'failed' ? 'failed' : 'start').textContent.trim();
  },
  /** The text editor after a paste with a picture, or with a wrong address in its box. Gives back the words that must say it. */
  editorIs: async state => { const el = cell.querySelector('[data-part="text-editor"]'); if (state === 'refused') { if (!el.querySelector('[data-el="box"]:popover-open')) await check.open(); el.querySelector('[data-el="address"]').value = 'mill'; el.querySelector('[data-el="put"]').click(); } else { const data = new DataTransfer(); data.setData('text/html', 'oven<img src="data:,">'); el.querySelector('[data-el="area"]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); } root.activeElement?.blur(); await settled(); return el.querySelector(`[data-el="${state === 'refused' ? 'refused' : 'lost'}"]`).textContent.trim(); },
  /** Filter rules in a state: none is there, or a test that asks for no value. Gives back what must be seen then. */
  rulesAre: async state => { const el = cell.querySelector('[data-part="filter-rules"]'); if (state === 'no rule') library['filter-rules'].fill(el, []); else { const alone = el.querySelector('[data-alone]'), rule = alone.closest('[data-el="rule"]'); alone.parentElement.value = alone.value; sync(el); if (seen(rule.querySelector('[data-el="value"]'))) return ''; } await settled(); return state === 'no rule' ? el.querySelector('[data-el="first"]').textContent.trim() : el.querySelector('[data-el="sentence"]').textContent.trim(); },
  facesAre: async state => { for (const el of all('[data-part="person"]')) { put(el, 'data-is', 'letters'); if (state === 'large' && !has(el, 'data-alone')) put(el, 'data-large', ''); } await settled(); },
  /** What is wrong with the words that are cut: more lines than were asked for, or no button that one sees. */
  cutsRight: () => all('[data-part="cut-words"]').flatMap(el => { const words = el.querySelector('[data-el="start"]') ?? el.querySelector('[data-el="words"]'), s = getComputedStyle(words), line = parseFloat(s.lineHeight), lines = (words.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / line, asked = +el.dataset.lines; return [...Math.abs(lines - asked) > .3 ? [`${Math.round(lines * 10) / 10} lines stand, and ${asked} were asked for`] : [], ...seen(el.querySelector('[data-el="all"]')) ? [] : ['it is cut, and no button shows the rest']]; }),
  /** The places of the newest note and of the one under it: they say the same. And all of them open. */
  twoNotes: () => all('[data-el="note"]:not([hidden], [data-folded])').slice(0, 2).map(box), allNotes: async () => { all('[data-el="rest"]')[0].click(); root.activeElement?.blur(); await settled(); return all('[data-el="note"]:not([hidden], [data-folded])').length; },
  /** Where each grey block and each grey line stands; and with none of them. */
  greys: () => all('[data-el="block"], [data-el="line"]').map(el => ({ name: nameOf(el), box: box(el) })), greyless: async () => { for (const el of all('[data-el="block"], [data-el="line"]')) el.style.visibility = 'hidden'; await settled(); },
  openWords: async () => { for (const el of all('[data-part="cut-words"]')) put(el, 'data-open', ''); sync(cell); await settled(); },
  /** The third row with no words, on its way or not. Gives back its place, and how high the one before it is, and it. */
  rowWaits: (on = true) => { const [, before, row] = all('tbody tr'); for (const td of row.cells) td.replaceChildren(); put(row, 'aria-busy', on ? 'true' : null); return { box: box(row), high: [before, row].map(one => one.getBoundingClientRect().height) }; },
  /** The price of the second row, open or after a save. Gives back the words that must say it, and the cell. */
  cellIs: async state => {
    const el = cell.querySelector('[data-part="cells-to-edit"]'), at = all('tbody tr')[1].cells[2];
    if (['saving', 'failed', 'saved'].includes(state)) el.addEventListener('partchange', e => { if ('value' in e.detail) e.detail.until = state === 'saving' ? new Promise(() => {}) : Promise.resolve(state === 'saved'); });
    // a field that is left is saved: the library does not hear of it here, so it stays open for its picture
    cell.addEventListener('focusout', e => { if (e.target.closest('[data-field]')) e.stopPropagation(); });
    at.click(); const input = at.querySelector('input');
    if (state !== 'editing') { value(input, state === 'not valid' ? 'cheap' : '7.20'); input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); }
    letGo();
    await new Promise(done => setTimeout(done, state === 'saving' ? 450 : 50)); await settled();
    return { words: { 'not valid': () => input.dataset.wrong, saving: () => el.querySelector('[data-el="start"]').textContent, saved: () => el.querySelector('[data-el="done"]').textContent, failed: () => el.querySelector('[data-el="failed"]').textContent }[state]?.().trim(), box: box(at) };
  },
  /** The same with a mark taken away: the part is as an app draws it now, so the library does not bring it back. */
  unmarked: name => { if (part !== 'comments') put(cell.querySelector('[data-part="cells-to-edit"]'), 'data-controlled', ''); for (const el of all(`[${name}]`)) put(el, name, null); },
  /** Is the ground of the field, or of what holds it, one that one sees through? */
  showsThrough: () => { const field = cell.querySelector('td [data-field]'); return [field, field.firstElementChild].every(el => /^(?:transparent|rgba\(.*, 0(?:\.\d+)?\))$/.test(getComputedStyle(el).backgroundColor)); },
  /** The small question while the app does it, and after a bad end; "": as it opens. Its line comes after 0.4 s. */
  outcome: async state => { const el = layerOf(); put(el, 'data-is', { 'on its way': 'work', failed: 'failed' }[state] ?? null); for (const b of all('[data-el="keep"], [data-el="act"]')) put(b, 'aria-disabled', state === 'on its way' ? true : null); await new Promise(done => setTimeout(done, 450)); await settled(); return state && el.querySelector(`[data-el="${state === 'failed' ? 'failed' : 'start'}"]`).textContent.trim(); },
  /** The states whose words break inside a word where a column gives them the least place: that is the width of their longest word. */
  broken: () => all('[data-part="state"]').filter(el => { const was = el.style.cssText, words = document.createRange(); el.style.width = 'min-content'; words.selectNodeContents(el); const lines = new Set([...words.getClientRects()].map(r => Math.round(r.y))).size; el.style.cssText = was; return lines > el.textContent.trim().split(/\s+/).length; }).map(el => el.textContent.trim()),
  /** The kinds of a state, each with the place beside its first line where the sign stands. */
  states: () => part.includes('message') ? signOf() : part === 'error-page' ? all('[data-el="error-page"]').map(el => { const b = box(el), title = box(el.querySelector('[data-el="title"]')); return { kind: { missing: 'not found', closed: 'no right' }[el.dataset.kind] ?? el.dataset.kind, box: { x: b.x, y: b.y, w: b.w, h: title.y - b.y } }; }) : (part === 'used-space' ? all('[data-part="used-space"]:not([data-small]) [data-el="said"] > :not([hidden])').map(el => [el, { near: 'nearly full', over: 'over the limit' }[el.dataset.el] ?? el.dataset.el]) : part === 'history' ? marksOf() : part === 'large-number' ? all('[data-el="trend"]').map(el => [el, `${WAYS[el.dataset.way]}${has(el, 'data-bad') ? ' and bad' : ''}`]) : all('[data-part="state"]').map(el => [el, { info: 'information', work: 'at work' }[el.dataset.kind] ?? el.dataset.kind ?? 'neutral'])).map(([el, kind]) => { const words = document.createRange(); words.selectNodeContents(el); const line = words.getClientRects()[0], b = el.getBoundingClientRect(), right = getComputedStyle(el).direction === 'rtl', from = part === 'history' ? el.closest('[data-el="event"]').querySelector('[data-el="when"]').getBoundingClientRect() : null; return { kind, box: { x: right ? line.right : from?.right ?? b.x, y: line.y, w: right ? (from?.left ?? b.right) - line.right : line.x - (from?.right ?? b.x), h: line.height } }; }),
  /** One message of the strip over the app, by its kind: the others are not so. Gives back the place of its sign. */
  oneMessage: async kind => { for (const el of all('[data-el="message"]')) put(el, 'data-is', el.dataset.kind === kind ? 'on' : 'off'); sync(cell); await settled(); return signOf(); },
  /** The error page as one of its three kinds: the place of its sign. And a used space over its limit: the place of the sign of its line. */
  pageIs: async kind => { put(cell.querySelector('[data-part="error-page"]'), 'data-kind', kind); await settled(); return check.states(); },
  tooMuch: async () => { const el = all('[data-el="full"]:not([hidden])')[0].closest('[data-part="used-space"]'); put(el.querySelector('[data-el="bar"]'), 'value', 99); sync(el); await settled(); return check.states().filter(s => s.kind === 'over the limit'); },
  /** The error page whose second try was in vain. Gives back the words that must say it. */
  vainPage: async () => { const again = cell.querySelector('[data-el="again"]'); again.hidden = false; again.parentElement.querySelector('[data-el="text"]').hidden = true; await settled(); return again.textContent.trim(); },
  /** One used space, always at 95 of 100 so that its number says nothing, as one of the five. Gives back its place without its words, and its line. */
  spaceIs: async (state, small) => { const el = all('[data-part="used-space"]').find(one => has(one, 'data-small') === small), bar = el.querySelector('[data-el="bar"]'), line = { 'nearly full': 'near', full: 'full', 'over the limit': 'over' }[state]; el.querySelector('[data-el="value"]').textContent = '9 of 9'; put(bar, 'max', 100); put(bar, 'high', state === 'nearly full' ? 80 : 99); put(bar, 'value', state === 'not known' ? null : { full: 100, 'over the limit': 120 }[state] ?? 95); sync(el); await settled(); const b = box(el), a = box(bar); return { box: small ? b : { x: b.x, y: a.y, w: b.w, h: a.h }, words: line && el.querySelector(`[data-el="${line}"]`).textContent.trim() }; },
  /** Its bar with so much of it full, while all is good: 1 is nearly all. */
  spaceBar: async (much, small) => { const el = all('[data-part="used-space"]').find(one => has(one, 'data-small') === small), bar = el.querySelector('[data-el="bar"]'); put(bar, 'max', 100); put(bar, 'high', null); put(bar, 'value', 99 * much); sync(el); await settled(); return box(bar); },
  /** The first message, whose try did not work; and no message at all. */
  inVain: async () => { const [text, again] = ['text', 'again'].map(name => cell.querySelector(`[data-el="${name}"]`)); text.hidden = true; again.hidden = false; await settled(); return again.textContent.trim(); },
  /** The list of commands, open, with something typed: "counted", "none found", or on its way. Gives back the words that must say it. */
  commandsAre: async state => { const el = cell.querySelector('[data-part="commands"]'), typed = { 'none found': 'zz', counted: 'new' }[state] ?? ''; if (!el.open) await check.open(); put(el.querySelector('[data-el="list"]'), 'aria-busy', state === 'waits' ? true : null); value(el.querySelector('[data-el="input"]'), typed); await new Promise(done => setTimeout(done, 500)); await settled(); return el.querySelector(`[data-el="${{ waits: 'wait', 'none found': 'none', counted: 'found' }[state]}"]`).textContent.trim(); },
  /** Where the first command is; and the mark goes to the first. */
  firstCommand: () => box([...over().querySelectorAll('[data-el="option"]')].find(el => el.getClientRects().length)), markNext: async () => { cell.querySelector('[data-part="commands"] [data-el="input"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); await settled(); },
  closeTour: async () => { cell.querySelector('[data-part="tour"]').close(); await new Promise(done => setTimeout(done, 50)); await settled(); root.activeElement?.blur(); },
  /** The tour at a step, from 2. Gives back where the thing of the step is, or null for a step about nothing. */
  tourAt: async n => { const el = cell.querySelector('[data-part="tour"]'); if (el.open) el.close(); await check.open(); for (let i = 2; i < n; i++) el.querySelector('[data-el="forward"]').click(); root.activeElement?.blur(); await settled(); const step = el.querySelector('[data-el="step"]:not([hidden])'), thing = step.dataset.about && root.getElementById(step.dataset.about); return thing ? box(thing) : null; },
  /** The main button of the first group is busy: the ones that wait for it. */
  waits: async () => { const group = cell.querySelector('[data-part="button-group"]'); put(group.querySelector('[data-el="button"]'), 'aria-busy', true); sync(group); await settled(); return [...group.querySelectorAll('[data-waits]')].map(box); },
  /** The open levels in a state: side by side in the small window of the check, one alone, or the last one with nothing in it. Gives back the words that must say it. */
  levelsAre: async state => { const list = cell.querySelector('[data-el="list"]'), last = all('[data-el="level"]:not([hidden])').at(-1); if (state === 'one level' || state === 'side by side') list.style.setProperty('--level-wide', state === 'one level' ? 2000 : 120); else { for (const option of last.querySelectorAll('[data-el="option"]')) option.remove(); put(last, 'aria-busy', state === 'on its way'); } sync(cell.querySelector('[data-part="pick-in-levels"]')); dispatchEvent(new Event('resize')); await settled(); return cell.querySelector(`[data-el="${{ 'one level': 'up', 'on its way': 'wait' }[state] ?? 'fault'}"]`).textContent.trim(); },
  /** A QR code: how light its squares and their ground are, 0 to 1; and in a state. Gives back the words that must be seen then. */
  /** Two lists in a state. Gives back the words that must be seen then. */
  twoListsAre: async state => {
    const el = cell.querySelector('[data-part="two-lists"]'), of = (side, name) => el.querySelector(`[data-el="${side}"] [data-el="${name}"]`), line = { 'nothing in it': 'none', 'none found': 'nothing' }[state];
    if (state === 'nothing in it') of('to', 'list').replaceChildren(); else if (state === 'none found') value(of('to', 'search'), 'xyz'); else for (const item of of('to', 'list').children) put(item, 'data-new', item.matches(':nth-child(2)') ? '' : null);
    sync(el); root.activeElement?.blur(); await settled(); return (line ? of('to', line) : of('to', 'name')).textContent.trim();
  }, newInList: () => box(cell.querySelector('[data-el="to"] [data-new]')), notNew: () => put(cell.querySelector('[data-new]'), 'data-new', null),
  /** A floating button whose words went, and back. */
  smallIs: async on => { put(cell.querySelector('[data-part="floating-button"]'), 'data-small', on ? '' : null); await settled(); return box(cell.querySelector('[data-el="button"]')); },
  /** All products: the button for them goes. Gives back the first one that came. */
  /** The old notes with one that was seen in the place of the first new one, or with none at all. Gives back the words that must be there then. */
  oldNotesAre: async state => { const el = cell.querySelector('[data-part="old-notes"]'), notes = all('[data-el="note"]'); if (state === 'seen') put(notes[0], 'data-new', null); else for (const note of notes) note.remove(); sync(el); root.activeElement?.blur(); await settled(); return (state === 'seen' ? notes[0].querySelector('[data-el="text"]') : el.querySelector('[data-el="none"]')).textContent.trim(); }, firstOldNote: () => box(cell.querySelector('[data-el="note"]')),
  allProducts: async () => { cell.querySelector('[data-el="more"]').click(); root.activeElement?.blur(); await settled(); return cell.querySelector('[data-el="rest"] [data-el="name"]').textContent.trim(); },
  noMessage: async () => { for (const el of all('[data-el="message"]')) { el.hidden = true; put(el, 'data-is', 'off'); } await settled(); },
  /** A trend that is down and bad: the tile has the four others, so it is drawn in the place of one that is up. */
  fifth: async (on = true) => { const el = cell.querySelector('[data-el="trend"]'); put(el, 'data-way', on ? 'down' : 'up'); put(el, 'data-bad', on ? '' : null); await settled(); return on ? check.states().filter(s => s.kind === 'down and bad') : []; },
  layer: () => { const el = layerOf(); return { name: nameOf(el), box: box(el), shown: !!el.getClientRects().length && seen(el) }; },
  layerFits: () => { const el = layerOf(); return fits(el, el); },
  marks: () => all(TICK).map(el => ({ ...box(el), name: nameOf(el) })),
  leader: state => { const el = cell.querySelector('[data-all]'); el.checked = state === 'on'; el.indeterminate = state === 'some'; return box(el); },
  kinds: () => all('[data-kind]').map(el => {
    const sign = [...el.children].find(c => !has(c, 'data-el') && c.getClientRects().length); if (sign) return { kind: el.dataset.kind, sign: box(sign) };
    // the base draws it in ::before, which has no box to ask for: it stands in the box of the alert, inside its line
    const s = getComputedStyle(el, '::before'), r = el.getBoundingClientRect(), [w, h] = [parseFloat(s.width), parseFloat(s.height)]; if (s.content === 'none' || s.display === 'none' || s.position !== 'absolute' || !(w > 4 && h > 4)) return { kind: el.dataset.kind, sign: null };
    return { kind: el.dataset.kind, sign: { x: r.x + el.clientLeft + parseFloat(s.left), y: r.y + el.clientTop + parseFloat(s.top), w, h } };
  }),
  links: () => {
    const inText = all('[data-el="text"] a'), sheet = (front ?? OWN[2].textContent).replace(/\s+/g, ' '), out = [];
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
  stays: what => { const b = box(cell.querySelector('[data-part="table"]')), r = box(cell.querySelector({ 'the head': 'thead th:nth-child(2)', 'the first column': 'tbody tr:nth-child(2) > :first-child', 'the names beside the ticks': 'tbody tr:nth-child(2) > [data-tick] + *', 'the button of a row': 'tbody tr:nth-child(2) > [data-act]' }[what])); const x = Math.max(r.x, b.x), y = Math.max(r.y, b.y), w = Math.min(r.x + r.w, b.x + b.w) - x, h = Math.min(r.y + r.h, b.y + b.h) - y; return w > 8 && h > 8 ? { x, y, w, h } : null; },
  foot: px => host.style.setProperty('--foot', `${px}px`),
  // more content than the screen holds: something in the sheet scrolls, the end can be reached and so can the close control
  scrolls: () => {
    if (part === 'large-picture') return []; // the picture is moved, and nothing in it scrolls
    const sheet = layerOf(), body = sheet.querySelector({ commands: '[data-el="list"]', tour: '[data-el="steps"] > :not([hidden])' }[part] ?? '[data-el="body"]'), last = [...body.querySelectorAll('[data-el]')].at(-1), close = sheet.querySelector('[data-el="close"]'), long = document.createElement('p');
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
  // a drawer that stands in the page: a media query that is always true, in the tile
  aside: async () => { const el = layerOf(); put(el, 'data-open', null); el.dataset.side = 'all'; sync(el); el.previousElementSibling?.previousElementSibling?.setAttribute('hidden', ''); await new Promise(done => setTimeout(done)); return el.ariaHidden === 'false' && seen(el); },
  errorMoves: () => { const input = cell.querySelector('[data-el="input"]'), error = cell.querySelector('[data-el="error"]'), was = box(input); error.hidden = false; const now = box(input), f = fits(cell, cell); return { px: Math.max(Math.abs(was.y - now.y), Math.abs(was.x - now.x)), fits: f }; },
  openEach: () => all('details').flatMap(d => { d.open = true; return fits(cell, cell); }),
  // with two thumbs the finger takes the nearer one, so both are counted
  thumb: end => { const list = all('[type="range"]'); if (end) for (const el of list) { value(el, el.defaultValue); el.blur(); } return { ...box(list[0]), at: list.reduce((sum, el) => sum + el.valueAsNumber, 0) }; },
  openGroups: () => { const groups = all('[data-el="group"]'), turn = on => { for (const g of groups) { put(g, 'data-open', on ? '' : null); for (const r of g.querySelectorAll('[data-el="row"]')) { r.dataset.was ??= String(r.hidden); r.hidden = !on && r.dataset.was === 'true'; } const more = g.querySelector('[data-el="more"]'); more.dataset.was ??= String(more.hidden); more.hidden = on || more.dataset.was === 'true'; } }; turn(true); const f = fits(cell, cell); turn(false); return f; },
  range: () => { const el = cell.querySelector('[type="range"]'); value(el, el.max); return fits(cell, cell); },
  // back to how the part comes
  plain: () => { for (const el of all('[type="range"]')) value(el, el.defaultValue); const error = cell.querySelector('[data-el="error"]'); if (error) error.hidden = true; },
  face, dropped, gone, turn: around, longer, wrongFill, steps: () => all('[data-el="step"]').map(box),
  // bare: an instrument with the layout of the library, and no look
  library, live, box, nameOf, all, bare: { html: bare, sheets: [...LOOK.slice(0, 3), STILL], mount }, root, holder: cell, host, asked: () => asked,
};

/** What the check asks of this component alone: ui/each/<name>.page.js gives more names for tab.do. */
if (OWN_FILE?.page) { const more = (await import(OWN_FILE.page)).default({ part, cell, root, host, put, box, all, seen, nameOf, settled, sync, value }), twice = Object.keys(more).filter(n => n in check); if (twice.length) throw new Error(`${OWN_FILE.page} has a name that the check has: ${twice.join(', ')}`); Object.assign(check, more); }

// ---- front.js: it draws, and writes no state -------------------------------------------------------------------------------------------
window.front = { wrote: [], stop: null };
if (start) {
  root.host.dataset.seed = seed; // a look that throws by chance: the same picture in each run, and another one with --seed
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
if (played) await import('/instruments.js');
// what draw.js of the look draws in the place for art stands there before the first picture
if (!['', 'none'].includes(getComputedStyle(cell.querySelector('[data-place]') ?? cell).getPropertyValue('--a-art').trim())) { await import('/lib/art.js'); if (draws) await import('/front/draw.js').catch(() => {}); await new Promise(done => setTimeout(done)); }
await Promise.allSettled([...document.fonts].map(f => f.load()));
window.ready = true;
