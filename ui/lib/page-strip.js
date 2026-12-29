// Page strip: the pages of a document, small, in a grid. A person ticks them, moves them, turns them and deletes them, and can take each of these back.
// What is ticked goes together. The mouse drags a page anywhere on it, a finger by its grip, so a finger on a page scrolls. All that a drag does has a button, a place to type and a key too, and each move is said.
// The order is that of the markup, a turn is data-turned, a deleted page is hidden until the app takes it out. The rule: parts/page-strip.json.
import { all, define, isControlled, isOff, named, partOf, send, set } from './core.js';
import { wordsFor } from './plural.js';
import { noThrow } from './strokes.js';

const PART = 'page-strip', PAGE = '[data-el="page"]', GRIP = '[data-el="grip"]', STILL = 4, EDGE = 48, PACE = 12; // px: a press may tremble; so near an edge the page scrolls; so far in a frame
const pagesOf = el => all(el, PAGE).filter(page => !page.hidden), pageOf = node => node.closest?.(PAGE), valueOf = page => page.dataset.value ?? page.id;
const tickOf = page => named(page, 'tick'), isFree = page => !!tickOf(page) && !tickOf(page).disabled, turnedOf = page => (((Number(page.dataset.turned) || 0) % 360) + 360) % 360;
/** Of each part: undo: the states to go back to; said: the last words, until a tick changes; count: how many were ticked then; stop: the value of the page that the Tab key comes to, and its place; last: of the last press; shift: held at it; known: the values that it has; goal: the page that has the focus when an app has drawn it. */
const worlds = new WeakMap(), worldOf = el => worlds.get(el) ?? worlds.set(el, { undo: [], said: null, count: 0, stop: null, at: 0, last: null, shift: false, known: '' }).get(el);
/** The pages in the hand: { id, el, page, x, y: where it came down, now: { x, y }, on: they move, values, boxes, at: where they go, frame, box }. One hand in the whole page. */
let drag = null, skip = false, over = null; // the click that ends a drag is no press; the pointer whose drag is over, and that is still down
let holder = null; // { el, id, value }: the page with the focus, for an app that draws it again

/** What is ticked, by value, in the order of the pages. */
export const ticked = el => pagesOf(el).filter(page => isFree(page) && tickOf(page).checked).map(valueOf);
/** Tick these and no others. In code: no event. */
export function tick(el, values = []) { const on = new Set(values); for (const page of pagesOf(el)) tickOf(page).checked = on.has(valueOf(page)); draw(el); }
/** The pages as they stand: { order, turned }, turned: value -> 90, 180 or 270, for those that are turned. The app writes its document from this. */
export const pagesNow = el => told(stateOf(el));

// ---- the state: the order of all, the deleted ones too, what is gone and what is turned
const stateOf = el => { const pages = all(el, PAGE); return { order: pages.map(valueOf), gone: new Set(pages.filter(page => page.hidden).map(valueOf)), turned: new Map(pages.map(page => [valueOf(page), turnedOf(page)])) }; };
const told = ({ order, gone, turned }) => { const there = order.filter(value => !gone.has(value)); return { order: there, turned: Object.fromEntries(there.filter(value => turned.get(value)).map(value => [value, turned.get(value)])) }; };
const same = (a, b) => JSON.stringify([told(a), a.order]) === JSON.stringify([told(b), b.order]);
/** moving: those that go elsewhere. Only they are taken out of the page and put in again. */
function write(el, next, moving) {
  const pages = new Map(all(el, PAGE).map(page => [valueOf(page), page])), hot = el.getRootNode().activeElement;
  let at = named(el, 'list').firstElementChild;
  const past = () => { while (at && (!at.matches(PAGE) || moving.has(valueOf(at)))) at = at.nextElementSibling; };
  for (const value of next.order) {
    const page = pages.get(value);
    if (!page) continue;
    past();
    if (page === at) at = at.nextElementSibling; else if (at) at.before(page); else named(el, 'list').append(page);
    const gone = next.gone.has(value);
    if (page.hidden !== gone) { page.hidden = gone; if (gone && tickOf(page)) tickOf(page).checked = false; }
    turnTo(page, next.turned.get(value) ?? 0);
  }
  worldOf(el).known = knownOf(el);
  if (hot && hot !== el.getRootNode().activeElement && hot.isConnected && !pageOf(hot)?.hidden) hot.focus({ preventScroll: true });
}
/** It goes on in the way that it was turned: from 270 to 0 it does not spin back. */
function turnTo(page, to) {
  if (turnedOf(page) === to) return;
  const picture = named(page, 'picture'), from = picture?.style.rotate ? parseFloat(picture.style.rotate) : turnedOf(page);
  if (to) set(page, 'data-turned', to); else page.removeAttribute('data-turned');
  if (picture) picture.style.rotate = `${from + (((to - from) % 360) + 540) % 360 - 180}deg`;
}
const knownOf = el => all(el, PAGE).map(valueOf).sort().join('\n');

// ---- what is said
/** The words of the app, at the line that one sees and hears. */
function say(el, key, count, more = {}) {
  const line = named(el, 'said'), total = pagesOf(el).length;
  let text = line && wordsFor(line, count, key);
  if (text === undefined || !line) return;
  for (const [name, value] of Object.entries({ total, ...more })) text = text.replaceAll(`{${name}}`, value.toLocaleString(el.closest('[lang]')?.lang || document.documentElement.lang || undefined));
  if (line.textContent === text) text += '\u00a0'; // the same again: only words that change are heard
  worldOf(el).said = text;
  line.textContent = text;
}

// ---- how it looks
function draw(el) {
  const w = worldOf(el), pages = pagesOf(el), ticks = pages.filter(page => isFree(page) && tickOf(page).checked), total = pages.length, line = named(el, 'said');
  pages.forEach((page, i) => {
    const number = named(page, 'number'), name = el.dataset.name?.replace('{at}', i + 1);
    if (number && number.textContent !== String(i + 1)) number.textContent = i + 1;
    if (name) set(tickOf(page), 'aria-label', name);
  });
  // one stop of the Tab key for all pages. A page that went gives it to the one in its place
  const free = pages.filter(isFree), stop = free.find(page => valueOf(page) === w.stop) ?? free.find(page => pages.indexOf(page) >= w.at) ?? free.at(-1);
  if (stop) { w.stop = valueOf(stop); w.at = pages.indexOf(stop); }
  for (const page of pages) set(tickOf(page), 'tabindex', page === stop ? 0 : -1);
  if (w.count !== ticks.length) { w.count = ticks.length; w.said = null; }
  const words = line && (w.said ?? (ticks.length ? wordsFor(line, ticks.length, 'ticked') : wordsFor(line, total, 'total'))?.replaceAll('{total}', total));
  if (words !== undefined && line && line.textContent !== words) line.textContent = words;
  const first = pages.indexOf(ticks[0]), whole = ticks.length && pages.indexOf(ticks.at(-1)) - first === ticks.length - 1; // they stand together
  const off = { earlier: !ticks.length || whole && first === 0, later: !ticks.length || whole && first + ticks.length === total, left: !ticks.length, right: !ticks.length, delete: !ticks.length, go: !ticks.length, every: !free.length, ...!isControlled(el) && { undo: !w.undo.length } };
  for (const [name, is] of Object.entries(off)) { const button = toolOf(el, name); if (button) set(button, 'aria-disabled', is); }
  const every = toolOf(el, 'every'), none = named(el, 'none');
  if (every) set(every, 'aria-pressed', free.length > 0 && free.every(page => tickOf(page).checked));
  if (none && none.hidden !== total > 0) none.hidden = total > 0;
}
const toolOf = (el, name) => el.querySelector(`[data-el="bar"] [data-el="${name}"]`);

// ---- what one does
/** These pages at the places that they had in `was`, among the others as they stand now. */
function placed(order, values, was) {
  const own = new Set(values), out = order.filter(value => !own.has(value));
  for (const value of was.filter(value => own.has(value) && order.includes(value))) {
    const before = was.slice(0, was.indexOf(value)).findLast(other => out.includes(other));
    out.splice(before === undefined ? 0 : out.indexOf(before) + 1, 0, value);
  }
  return out;
}
/** The state with one step taken back, and nothing else: what was done since then stays. again: the step comes back, for the way back was refused. */
function without(now, { what, values, was, by = 0 }, again = false) {
  const gone = new Set(now.gone), turned = new Map(now.turned);
  if (what === 'delete') for (const value of values) if (again) gone.add(value); else gone.delete(value);
  if (what === 'turn') for (const value of values) turned.set(value, ((turned.get(value) ?? 0) + (again ? by : -by) + 360) % 360);
  return { order: what === 'move' ? placed(now.order, values, was) : now.order, gone, turned };
}
/** The app is asked, then it is so. One that cannot keep it gives a promise that fails, or false, in detail.until: then this step is taken back, and those after it stay. */
function change(el, what, next, values, words, more = {}) {
  const was = stateOf(el);
  if (same(was, next)) return false;
  const detail = { what, values, ...more, ...told(next) }, { id } = el, root = el.getRootNode(), moving = new Set(values), { goal } = worldOf(el), ticks = ticked(el).filter(value => moving.has(value));
  const go = send(el, detail);
  if (isControlled(el)) { // the app draws it, in its answer or by the end of its write: then it is said, when it is so, and the page has the focus again
    const look = () => setTimeout(() => {
      const here = el.isConnected ? el : id && root.getElementById(id);
      if (!here) return;
      draw(here);
      if (JSON.stringify(pagesNow(here)) === JSON.stringify(told(next))) words(here); else say(here, 'failed', values.length);
      const page = goal && (!root.activeElement || root.activeElement === document.body) && pagesOf(here).find(one => valueOf(one) === goal);
      if (page) focusOn(here, page);
    });
    Promise.resolve(detail.until).then(look, look);
    return true;
  }
  if (!go) return false;
  const w = worldOf(el), back = what === 'undo' ? w.undo.pop() : null, one = back ?? { what, values, was: was.order, by: more.by, ticks };
  const tickAgain = () => { if (one.what === 'delete') for (const page of pagesOf(el)) if (one.ticks.includes(valueOf(page))) tickOf(page).checked = true; };
  one.undone = !!back;
  write(el, next, moving);
  if (back) tickAgain(); else w.undo.push(one);
  draw(el); words(el);
  if (detail.until) {
    const refuse = () => {
      if (!el.isConnected || one.undone !== !!back) return; // it was taken back in the meantime, or done again
      if (back) { write(el, without(stateOf(el), { ...one, was: was.order }, true), moving); one.undone = false; w.undo.push(one); }
      else {
        // a page that was moved again since then stays there, and each later step forgets the place that was refused
        const at = w.undo.indexOf(one), later = new Set();
        if (what === 'move' && at >= 0) for (const step of w.undo.slice(at + 1)) if (step.what === 'move') { step.was = placed(step.was, values.filter(value => !later.has(value)), one.was); for (const value of step.values) if (moving.has(value)) later.add(value); }
        write(el, without(stateOf(el), { ...one, values: values.filter(value => !later.has(value)) }), moving);
        w.undo = w.undo.filter(other => other !== one); tickAgain();
      }
      draw(el); say(el, 'failed', values.length);
    };
    Promise.resolve(detail.until).then(kept => { if (kept === false) refuse(); }, refuse);
  }
  return true;
}
/** at: how many of the others stand before them. What goes together comes together. */
function moveTo(el, values, at) {
  const { order, ...rest } = stateOf(el), moving = new Set(values), pages = pagesOf(el).map(valueOf), others = pages.filter(value => !moving.has(value)), to = Math.max(0, Math.min(at, others.length)), from = pages.indexOf(values[0]) + 1;
  const left = order.filter(value => !moving.has(value)), cut = to < others.length ? left.indexOf(others[to]) : left.indexOf(others.at(-1)) + 1;
  return change(el, 'move', { ...rest, order: [...left.slice(0, cut), ...values, ...left.slice(cut)] }, values, now => say(now, 'moved', values.length, { from, at: to + 1, end: to + values.length }), { at: to });
}
/** One place on, or as many as `by` says: before the first of them, or after the last. */
function step(el, values, by) {
  const pages = pagesOf(el).map(valueOf), moving = new Set(values), first = pages.indexOf(values[0]), last = pages.indexOf(values.at(-1)), before = i => pages.slice(0, Math.max(0, i)).filter(value => !moving.has(value)).length;
  return moveTo(el, values, by < 0 ? before(first + by) : before(last + 1 + by));
}
function turn(el, values, by) {
  const now = stateOf(el), turned = new Map(now.turned), at = pagesOf(el).map(valueOf).indexOf(values[0]) + 1;
  for (const value of values) turned.set(value, (turned.get(value) + by + 360) % 360);
  return change(el, 'turn', { ...now, turned }, values, one => say(one, by < 0 ? 'left' : 'right', values.length, { at }), { by });
}
function remove(el, values) {
  const now = stateOf(el), from = pagesOf(el).map(valueOf).indexOf(values[0]) + 1;
  return change(el, 'delete', { ...now, gone: new Set([...now.gone, ...values]) }, values, one => say(one, 'deleted', values.length, { from }));
}
function undo(el) {
  if (isControlled(el)) return void send(el, { what: 'undo' });
  const one = worldOf(el).undo.at(-1);
  if (one) change(el, 'undo', without(stateOf(el), one), one.values, now => say(now, 'undone', one.values.length), { of: one.what });
}
/** Ticked or not: the app is asked first, so the ticks go back and then on. */
function pick(el, pages, on) {
  const list = pages.filter(page => tickOf(page).checked !== on && !tickOf(page).disabled);
  const detail = { what: 'tick', on, values: list.map(valueOf) };
  if (list.length && send(el, detail)) {
    for (const page of list) tickOf(page).checked = on;
    const back = () => { for (const page of list) if (page.isConnected && !page.hidden) tickOf(page).checked = !on; draw(el); say(el, 'failed', list.length); };
    if (detail.until) Promise.resolve(detail.until).then(kept => { if (kept === false) back(); }, back);
  }
  draw(el);
}
/** A page that is ticked brings all that are; one that is not goes alone. */
const withIt = (el, page) => isFree(page) && tickOf(page).checked ? ticked(el) : [valueOf(page)];
function focusOn(el, page) { if (!page) return; const w = worldOf(el); w.stop = valueOf(page); w.at = pagesOf(el).indexOf(page); draw(el); tickOf(page).focus({ preventScroll: true }); page.scrollIntoView({ block: 'nearest' }); }

const go = el => { const place = toolOf(el, 'place'), n = place?.valueAsNumber; if (n >= 1) { moveTo(el, ticked(el), Math.round(n) - 1); place.value = ''; } else place?.focus(); };
const TOOLS = {
  earlier: el => step(el, ticked(el), -1), later: el => step(el, ticked(el), 1), left: el => turn(el, ticked(el), -90), right: el => turn(el, ticked(el), 90),
  delete: el => remove(el, ticked(el)), undo, go, every: el => { const pages = pagesOf(el).filter(isFree); pick(el, pages, !pages.every(page => tickOf(page).checked)); },
};

// ---- the drag
const scrollerOf = el => { for (let up = el; up; up = up.parentElement ?? up.getRootNode().host) if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up.scrollHeight > up.clientHeight && up !== document.body && up !== document.documentElement) return up; return document.scrollingElement; };
function lift() {
  const { el, page } = drag, values = withIt(el, page), list = named(el, 'list'), { left, top } = list.getBoundingClientRect(), moving = new Set(values), pages = pagesOf(el);
  // where all of them stand, read one time: nothing moves until they are put down but the page in the hand
  const boxes = pages.map(one => { const r = one.getBoundingClientRect(); return { page: one, x: r.left - left, y: r.top - top, w: r.width, h: r.height }; });
  Object.assign(drag, { on: true, values, list, boxes, left, top, wide: list.clientWidth, rtl: getComputedStyle(list).direction === 'rtl', box: scrollerOf(el) });
  tickOf(page).focus({ preventScroll: true }); // so that Escape is heard
  for (const one of pages) if (moving.has(valueOf(one))) one.setAttribute('data-held', one === page ? 'lead' : '');
  if (values.length > 1) page.setAttribute('data-many', values.length);
  drag.frame = requestAnimationFrame(run);
}
/** The page is under the pointer, and a line says between which two they go. */
function follow() {
  const { page, now, x, y, boxes, list, rtl, values } = drag, r = list.getBoundingClientRect(), at = { x: now.x - r.left, y: now.y - r.top };
  // the row under the pointer, or the nearest one; and in it the first page whose middle is not passed
  const far = b => Math.max(b.y - at.y, at.y - b.y - b.h, 0), least = Math.min(...boxes.map(far)), row = boxes.filter(b => far(b) === least), passed = b => rtl ? at.x < b.x + b.w / 2 : at.x > b.x + b.w / 2;
  const next = row.find(b => !passed(b)), index = boxes.indexOf(next ?? row.at(-1)) + (next ? 0 : 1), mark = next ?? row.at(-1), side = next ? 'before' : 'after';
  const moving = new Set(values), before = boxes.slice(0, index).filter(b => !moving.has(valueOf(b.page))).length, order = boxes.map(b => valueOf(b.page)), others = order.filter(value => !moving.has(value));
  drag.at = [...others.slice(0, before), ...values, ...others.slice(before)].join('\n') === order.join('\n') ? null : before; // they stand there already
  if (drag.mark && (drag.mark !== mark.page || drag.at === null)) drag.mark.removeAttribute('data-drop');
  drag.mark = drag.at === null ? null : mark.page;
  if (drag.mark && drag.mark.dataset.drop !== side) drag.mark.setAttribute('data-drop', side);
  page.style.translate = `${Math.round(now.x - x + drag.left - r.left)}px ${Math.round(now.y - y + drag.top - r.top)}px`;
}
/** Near an edge of what scrolls it goes on, as long as there is more of the pages. The bar over them stays in view, so the edge is under it. */
function run() {
  if (!drag?.on) return;
  const { box, now, el, list } = drag, whole = box === document.scrollingElement, b = whole ? { top: 0, bottom: innerHeight } : box.getBoundingClientRect(), r = list.getBoundingClientRect(), bar = named(el, 'bar')?.getBoundingClientRect();
  const top = Math.max(0, b.top, bar && bar.top <= Math.max(0, b.top) + EDGE ? bar.bottom : 0), bottom = Math.min(innerHeight, b.bottom), by = now.y < top + EDGE && r.top < top ? -1 : now.y > bottom - EDGE && r.bottom > bottom ? 1 : 0;
  if (by) box.scrollTop += by * PACE;
  if (list.clientWidth !== drag.wide) return end(false); // the window changed: they stand elsewhere now
  if (box.scrollTop !== drag.was) { drag.was = box.scrollTop; follow(); } // a wheel scrolls too
  drag.frame = requestAnimationFrame(run);
}
function end(keep) {
  const held = drag;
  drag = null;
  if (!held?.on) return;
  cancelAnimationFrame(held.frame);
  over = held.id;
  const { el, page, values, at } = held;
  for (const one of held.boxes) for (const name of ['data-held', 'data-many', 'data-drop']) one.page.removeAttribute(name);
  page.style.removeProperty('translate');
  if (!el.isConnected || !page.isConnected) return;
  if (!keep || at === null || !moveTo(el, values, at)) say(el, 'back', values.length); // the app said no, or they are where they were
}
function up(e, keep) {
  if (drag?.id === e.pointerId) end(keep);
  if (over === e.pointerId) { over = null; skip = true; setTimeout(() => { skip = false; }); }
}

/** How many stand in a row. */
const across = pages => { const top = pages[0]?.offsetTop, i = pages.findIndex(page => page.offsetTop !== top); return i < 0 ? Math.max(1, pages.length) : i; };
/** Where a key goes from here, as a number of pages. */
function wayOf(el, key, at, pages) {
  const ahead = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
  return { ArrowRight: ahead, ArrowLeft: -ahead, ArrowDown: () => across(pages), ArrowUp: () => -across(pages), Home: -at, End: pages.length - 1 - at }[key];
}

define(PART, {
  strokes(el) { noThrow(el, GRIP); },
  sync(el, root) {
    const w = worldOf(el), known = knownOf(el);
    if (w.known !== known) { w.known = known; w.undo = []; } // other pages: what was before is not theirs
    if (drag?.on && drag.el === el && drag.boxes.some(b => !b.page.isConnected)) end(false);
    draw(el);
    // the app drew the page with the focus again: the same one has it, or the one in its place
    if (holder && (holder.el === el || holder.id && holder.id === el.id) && (!root.activeElement || root.activeElement === document.body)) { const pages = pagesOf(el), page = pages.find(one => valueOf(one) === holder.value) ?? pages[Math.min(w.at, pages.length - 1)]; if (page) tickOf(page).focus({ preventScroll: true }); }
  },
  gone(el) { if (drag?.el === el) end(false); },
  on: {
    click(e) {
      const el = partOf(e, PART);
      if (!el) return;
      if (skip && pageOf(e.target)) return e.preventDefault();
      const button = e.target.closest('[data-el="bar"] button');
      if (button) { if (!e.defaultPrevented && !isOff(button)) TOOLS[button.dataset.el]?.(el); return; }
      if (e.target.matches('[data-el="tick"]')) { const w = worldOf(el); w.shift ||= e.shiftKey; } else if (pageOf(e.target)) worldOf(el).shift = e.shiftKey; // a press on the label comes to the tick as a click with no Shift
    },
    change(e) {
      const el = partOf(e, PART), page = el && e.target.matches('[data-el="tick"]') && pageOf(e.target);
      if (!page) return;
      const w = worldOf(el), pages = pagesOf(el), on = e.target.checked, from = w.shift ? pages.findIndex(one => valueOf(one) === w.last) : -1, at = pages.indexOf(page);
      e.target.checked = !on; w.shift = false; w.last = valueOf(page);
      pick(el, from < 0 ? [page] : pages.slice(Math.min(from, at), Math.max(from, at) + 1), on);
    },
    focusin(e) {
      const el = partOf(e, PART), page = el && e.target.matches('[data-el="tick"]') && pageOf(e.target);
      holder = page ? { el, id: el.id, value: valueOf(page) } : null;
      if (!page || isControlled(el) || worldOf(el).stop === valueOf(page)) return;
      const w = worldOf(el); w.stop = valueOf(page); w.at = pagesOf(el).indexOf(page); draw(el);
    },
    focusout(e, root) { if (partOf(e, PART) && !e.relatedTarget) setTimeout(() => { if (holder && (!root.activeElement || root.activeElement === document.body)) holder = null; }); }, // a person went on; what the app drew again was asked before this
    keydown(e) {
      const el = partOf(e, PART), { key } = e;
      if (drag?.on && key === 'Escape') { e.preventDefault(); return end(false); }
      if (!el || e.defaultPrevented || e.isComposing || drag?.on) return;
      if (e.target.matches('[data-el="place"]')) { if (key === 'Enter') { e.preventDefault(); if (!isOff(toolOf(el, 'go') ?? e.target)) go(el); } return; } // it sends no form
      const mod = e.ctrlKey || e.metaKey, tick = e.target.matches('[data-el="tick"]') && e.target, page = tick && pageOf(tick);
      if (mod && !e.shiftKey && !e.altKey && key.toLowerCase() === 'z') { if (worldOf(el).undo.length || isControlled(el)) { e.preventDefault(); undo(el); } return; }
      if (!page) return;
      const pages = pagesOf(el), at = pages.indexOf(page);
      if (key === ' ') { worldOf(el).shift = e.shiftKey; return; }
      if (mod) { if (!e.shiftKey && !e.altKey && key.toLowerCase() === 'a') { e.preventDefault(); pick(el, pages, true); } return; }
      if (key === 'Escape') { if (pages.some(one => tickOf(one).checked)) { e.preventDefault(); pick(el, pages, false); } return; } // with none ticked it is that of the dialog round it
      if (!e.altKey && key.toLowerCase() === 'r') { e.preventDefault(); return void turn(el, withIt(el, page), e.shiftKey ? -90 : 90); } // and not by the letter: Caps Lock
      if (!e.altKey && (key === 'Delete' || key === 'Backspace')) {
        e.preventDefault();
        if (e.repeat) return; // a key that is held deletes one time
        const values = withIt(el, page), rest = pages.slice(at).find(one => isFree(one) && !values.includes(valueOf(one))) ?? pages.findLast(one => isFree(one) && !values.includes(valueOf(one)));
        worldOf(el).goal = rest && valueOf(rest);
        const done = remove(el, values);
        worldOf(el).goal = null;
        if (done && !isControlled(el)) if (rest) focusOn(el, rest); else (toolOf(el, 'undo') ?? named(el, 'none'))?.focus();
        return;
      }
      let by = wayOf(el, key, at, pages);
      if (by === undefined) return;
      e.preventDefault();
      if (typeof by === 'function') by = by();
      if (e.altKey) { // the page goes, and what is ticked with it
        const values = withIt(el, page);
        worldOf(el).goal = valueOf(page);
        if (key === 'Home') moveTo(el, values, 0); else if (key === 'End') moveTo(el, values, pages.length); else step(el, values, by);
        worldOf(el).goal = null;
        if (!isControlled(el)) focusOn(el, page);
        return;
      }
      let to = at + by;
      const on = { Home: 1, End: -1 }[key] ?? Math.sign(by);
      while (pages[to] && !isFree(pages[to])) to += on; // one that nobody can tick now has no focus
      const goal = pages[to];
      if (!goal) return;
      focusOn(el, goal);
      if (e.shiftKey && Math.abs(by)) { worldOf(el).last = valueOf(goal); pick(el, pages.slice(Math.min(at, to), Math.max(at, to) + 1), true); }
    },
    dragstart(e) { if (partOf(e, PART) && pageOf(e.target)) e.preventDefault(); }, // the browser would take the picture
    pointerdown(e) {
      const el = partOf(e, PART), page = el && pageOf(e.target);
      if (!page || !isFree(page) || e.button || !e.isPrimary || drag?.on || e.pointerType !== 'mouse' && !e.target.closest(GRIP)) return;
      drag = { id: e.pointerId, el, page, x: e.clientX, y: e.clientY, now: { x: e.clientX, y: e.clientY }, on: false };
    },
    pointermove(e) {
      if (drag?.id !== e.pointerId) return;
      drag.now = { x: e.clientX, y: e.clientY };
      if (!drag.on) {
        if (!e.buttons || !drag.page.isConnected) { drag = null; return; } // it was let go where nobody here could hear it
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) <= STILL) return;
        try { drag.page.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
        lift();
      }
      follow();
    },
    pointerup: e => up(e, true),
    pointercancel: e => up(e, false), // the browser took the finger away: as if nobody had moved them
  },
});
