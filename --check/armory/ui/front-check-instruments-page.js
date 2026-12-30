// The browser half of front-check-instruments.mjs: what a hand and the keys do on one instrument, and where all of it is.
const { check } = window, { root, holder: cell, host, library, box, nameOf, all } = check, part = cell.querySelector('[data-part]'), kind = part.dataset.part, form = cell.dataset.cell;
const lib = library[`instruments/${kind}`], start = JSON.parse(document.getElementById('data').textContent).played.draws;
if (start) { const { look } = await import(start); if (lib.wear && look) lib.wear(part, look); }
if (kind === 'handpan') part.dataset.ring = '0.3'; // a hit shows for 1.4 s: the check waits for many

// what a hand goes to, and what has its place from the part
const TARGET = { handpan: 'field', 'touch-pad': 'surface', dial: 'surface', 'step-grid': 'step', 'queued-switch': 'switch' }[kind], targets = TARGET ? all(`[data-el="${TARGET}"]`) : [];
const PLACED = '[data-el="field"], [data-el="surface"], [data-el="lane"], [data-el="step"], [data-el="switch"], [data-el="row"], [data-el="channel"], [data-el="meter"], [data-thumb], [data-lamp]';
// of a word only its corner counts, for its letters are of the look
const NAMED = '[data-el="tuning"], [data-el="x-label"], [data-el="y-label"], [data-el="label"], [data-el="value"], [data-el="unit"], [data-el="row"] > [data-el="name"]';
const next = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));
const send = (el, type, id, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 71, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const share = (el, x, y) => { const r = el.getBoundingClientRect(); return [r.x + r.width * x, r.y + r.height * y]; };

/** The part alone in a tile of the same size: the layout of the library, no look, and no wrapper of a look. */
function modelOf(dir) {
  const host2 = host.cloneNode(false), root2 = host2.attachShadow({ mode: 'open' });
  host2.removeAttribute('id'); host2.dir = dir;
  Object.assign(host2.style, { position: 'absolute', left: `${host.offsetLeft}px`, top: `${host.offsetTop}px`, visibility: 'hidden' });
  root2.adoptedStyleSheets = check.bare.sheets;
  root2.innerHTML = `<div style="display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 100%"><div data-cell="${form}">${check.bare.html}</div></div>`;
  document.body.append(host2);
  const stop = check.bare.mount(root2);
  return { host: host2, root: root2, end() { stop?.(); host2.remove(); } };
}
/** Where each thing is, with the look and without it. What is farther away than `limit` % of the tile, or has another size. */
check.playPlaces = async (dir, limit) => {
  host.dir = dir;
  const model = modelOf(dir), at = (el, of) => { const r = el.getBoundingClientRect(), c = of.getBoundingClientRect(); return [r.x - c.x, (el.dataset.el === 'x-label' ? r.bottom : r.y) - c.y, r.width, r.height]; };
  await next(); await next();
  // the same thing in both: its name, and which one of that name
  const nth = (el, name) => [...model.root.querySelectorAll(name)].indexOf(el), list = [];
  const pair = (selector, sized) => { for (const el of model.root.querySelectorAll(selector)) {
    if (!sized && el.closest('[data-el="words"]')) continue;
    const thing = el.closest('[data-el]'), name = `[data-el="${thing.dataset.el}"]`, own = all(name)[nth(thing, name)];
    // a box for a drawing has no name: it is found in its thing, and the one of the look is the last
    const box = el === thing ? own : own && [...own.querySelectorAll('thumb' in el.dataset ? '[data-thumb]' : '[data-lamp]')].at(-1);
    if (box) list.push([box, sized, at(box, host), at(el, model.host)]);
  } };
  pair(PLACED, true); pair(NAMED, false);
  model.end();
  const w = host.clientWidth, h = host.clientHeight, out = [];
  for (const [el, sized, mine, real] of list) {
    const off = [0, 1, 2, 3].map(n => mine[n] - real[n]), n = [0, 1, ...sized ? [2, 3] : []].find(n => Math.abs(off[n]) > Math.max(8, limit * (n % 2 ? h : w) / 100)); // a line round the tile is no other place
    const name = `${nameOf(el)}${targets.length > 1 && targets.includes(el) ? ` ${targets.indexOf(el) + 1}` : ''}`;
    if (n !== undefined) out.push({ name: nameOf(el), box: box(el), reason: n < 2 ? `${name} is ${Math.round(Math.abs(mine[n] - real[n]))} px ${[['left of', 'right of'], ['over', 'under']][n][+(off[n] > 0)]} its place` : `${name} is ${Math.round(mine[n])} px ${['wide', 'high'][n - 2]}, not ${Math.round(real[n])}` });
    else if (kind === 'handpan' && el.dataset.el === 'field' && !/^(?:50%|9999px)/.test(getComputedStyle(el).borderTopLeftRadius) && parseFloat(getComputedStyle(el).borderTopLeftRadius) < mine[2] / 2 - 1) out.push({ name: nameOf(el), box: box(el), reason: `${name} is not round` });
  }
  if (dir === 'rtl') host.removeAttribute('dir');
  return out;
};
/** A finger that comes down on a target gets the target, near its edge too. A step of 44 px is the least of the part itself. */
check.playHits = () => targets.flatMap((el, i) => {
  el.scrollIntoView({ block: 'nearest' });
  const r = el.getBoundingClientRect(), round = kind === 'handpan', points = round ? [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8]] : [[.5, .5], [.06, .06], [.94, .06], [.06, .94], [.94, .94]];
  const cover = points.map(p => root.elementFromPoint(...share(el, ...p))).find(at => !at || !(at === el || el.contains(at)));
  return cover !== undefined ? [{ name: nameOf(el), box: box(el), reason: `${nameOf(el)} ${i + 1}: ${cover ? nameOf(cover) || cover.localName : 'something'} lies over it and takes the finger` }] : [];
}).slice(0, 2);

const running = () => root.getAnimations().filter(a => a.playState === 'running');
/** Waits until nothing goes. Gives back what still does when the time is over. */
check.playRest = async limit => {
  for (const from = performance.now(); ;) {
    const n = check.asked();
    await new Promise(done => setTimeout(done, 70));
    const goes = running(), frames = check.asked() !== n;
    if (!goes.length && !frames && !part.querySelector('[data-hit]')) return null;
    if (performance.now() - from > limit) return goes.length ? `an animation of ${nameOf(goes[0].effect.target)}` : frames ? 'the drawing of its script' : 'a hit';
  }
};
check.playPut = (selector, i, name, value) => { const el = selector === '[data-part]' ? part : all(selector)[i]; if (value === null) el.removeAttribute(name); else el.setAttribute(name, value); return { name: nameOf(el), box: box(el) }; };

// ---- two states that a person must tell from each other
const KEEP = [];
const set = (el, name, value) => { KEEP.push([el, name, el.getAttribute(name)]); if (value === null) el.removeAttribute(name); else el.setAttribute(name, value); };
const step = (on, now) => () => { const s = targets[5]; set(s, 'aria-pressed', on); set(s, 'data-now', now ? '' : null); return s; };
const queued = (on, waits) => () => { const c = all('[data-el="channel"]')[0]; set(c.querySelector('[data-el="switch"]'), 'aria-checked', on); set(c, 'data-waiting', waits); set(c.querySelector('[data-el="words"]'), 'style', 'visibility: hidden'); return c; };
// the library writes the mark of a beat, so the same step is told of another beat. The number is of the app, and it says it too
const beat = steps => async () => { const s = targets[4], word = [...s.childNodes].find(n => n.nodeType === 3 && n.data.trim()) ?? beat.word; beat.word = word; set(s, 'aria-pressed', false); if (steps) set(part, 'data-beat', steps); if (word) { beat.text ??= word.data; word.data = steps ? '' : beat.text; } await new Promise(done => setTimeout(done, 40)); return s; };
const SHOW = {
  'step-grid': { off: step(false), on: step(true), 'off, now': step(false, true), 'on, now': step(true, true), 'first of a beat': beat(null), 'inside a beat': beat('8') },
  'queued-switch': { off: queued(false, null), on: queued(true, null), 'waits for on': queued(false, 'on'), 'waits for off': queued(true, 'off') },
}[kind] ?? {};
check.playPairs = () => kind === 'step-grid' ? [['off', 'on', 'on and off'], ['off', 'off, now', 'the step that plays now, when it is off'], ['on', 'on, now', 'the step that plays now, when it is on'], ['inside a beat', 'first of a beat', 'the first step of a beat']]
  : kind === 'queued-switch' ? [['off', 'on', 'on and off'], ['off', 'waits for on', 'off, and off but waiting'], ['on', 'waits for off', 'on, and on but waiting'], ['waits for on', 'waits for off', 'waiting for on, and for off']] : [];
check.playShow = async state => { for (const [el, name, value] of KEEP.splice(0).reverse()) if (value === null) el.removeAttribute(name); else el.setAttribute(name, value); if (!state) return null; const el = await SHOW[state](); await next(); return { ...box(el), name: nameOf(el) }; };
/** A value, as the library writes it for the drawing. */
check.playValue = at => {
  // the input too: a part that a look draws on with a script writes --at again from it
  if (kind === 'dial') { const to = at ?? check.was ?? 0, input = part.querySelector('[data-el="input"]'), low = +(input?.min || 0), high = +(input?.max || 100); if (at !== null) check.was ??= part.style.getPropertyValue('--at'); if (input) input.value = low + to * (high - low); part.style.setProperty('--at', to); return true; }
  if (kind !== 'touch-pad' || form === 'harmony-pad') return false;
  check.was ??= ['--x', '--y'].map(n => +part.style.getPropertyValue(n));
  lib.place(part, at ?? check.was[0], at ?? check.was[1]);
  return true;
};

// ---- the keys: a part with a range says it itself (data-focus), for a tap gives the keys too and shows no mark
check.playAxes = () => kind === 'touch-pad' ? ['x', 'y'] : ['one'];
check.playFocus = axis => {
  const name = kind === 'dial' && form === 'number-drag' ? 'data-typing' : 'data-focus';
  if (['touch-pad', 'dial'].includes(kind)) { if (axis) part.setAttribute(name, axis === 'one' ? '' : axis); else part.removeAttribute(name); return { name: nameOf(part), box: box(part) }; }
  const el = targets[1] ?? targets[0];
  if (axis) el.focus({ focusVisible: true }); else root.activeElement?.blur();
  return el && { name: nameOf(el), box: box(el) };
};

// ---- the hand
let down = [];
const FINGERS = [.14, .38, .62, .86];
check.playDown = async many => {
  if (kind === 'handpan') { const list = (many ? [0, 1, 4, 5, 8] : [3]).map(i => targets[i]).filter(Boolean); down = list.map((el, i) => [el, 71 + i]); for (const [el, id] of down) send(el, 'pointerdown', id, ...share(el, .5, .5)); return list.map(el => ({ ...box(el), name: nameOf(el) })); }
  if (kind === 'touch-pad') { const s = targets[0], fingers = Math.max(1, all('[data-el="finger"]').length); down = FINGERS.slice(0, many ? fingers : 1).map((x, i) => [s, 71 + i]); for (const [i, [el, id]] of down.entries()) { send(el, 'pointerdown', id, ...share(s, FINGERS[i], .3)); send(el, 'pointermove', id, ...share(s, FINGERS[i], .4)); } return [{ ...box(s), name: nameOf(s) }]; }
  // a finger on a step, a dial or a switch would change its value: here only the mark of the finger is looked at
  const list = kind === 'dial' ? [part] : (many ? [1, 4, 10, 13, 20] : [1]).map(i => targets[i]).filter(Boolean);
  if (kind === 'queued-switch') { down = [[targets[0], 71]]; targets[0].setAttribute('aria-checked', targets[0].getAttribute('aria-checked') !== 'true'); return [{ ...box(targets[0]), name: nameOf(targets[0]) }]; }
  for (const el of list) el.setAttribute('data-down', '');
  down = list.map(el => [el, 0]);
  return list.map(el => ({ ...box(el), name: nameOf(el) }));
};
check.playUp = async () => { for (const [el, id] of down.splice(0)) if (kind === 'queued-switch') el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true'); else if (id) send(el, 'pointerup', id, ...share(el, .5, .5)); else el.removeAttribute('data-down'); await next(); };
/** Fingers come, slide and go for half a second. No box of a target, or of a name in it, is another one in any frame. */
check.playMoves = async () => {
  const list = [...new Set([...targets, ...all('[data-el="lane"], [data-el="note"]')])], at = () => list.map(el => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }), rest = at(), out = new Map();
  await check.playDown(true);
  for (const from = performance.now(); performance.now() - from < 500;) {
    if (kind === 'touch-pad') for (const [i, [el, id]] of down.entries()) send(el, 'pointermove', id, ...share(el, FINGERS[i], .4 + .3 * Math.sin((performance.now() - from) / 90)));
    await new Promise(requestAnimationFrame);
    at().forEach((r, i) => { const n = r.findIndex((v, k) => Math.abs(v - rest[i][k]) > .6); if (n >= 0 && !out.has(i)) out.set(i, { name: nameOf(list[i]), box: box(list[i]), reason: `${nameOf(list[i])} ${n < 2 ? `goes ${Math.round(Math.abs(r[n] - rest[i][n]) * 10) / 10} px away` : `is ${Math.round(r[n] * 10) / 10} px ${['wide', 'high'][n - 2]}, not ${Math.round(rest[i][n] * 10) / 10}`}` }); });
  }
  return [...out.values()];
};
