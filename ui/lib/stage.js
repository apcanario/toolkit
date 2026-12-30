// Stage: the place where the work lies: a page of a PDF, a slide, a picture, a poster. A person moves it and comes nearer, with one finger and with two, by mouse, by key and by single presses.
// How it comes nearer is zoom.js, the same as in large-picture and in compare. The library measures the work and lays all of it into the place; it draws nothing of it.
// One finger moves the work as long as there is more of it on that side. Where there is none, and where all of it is in view, the finger is the page's, which scrolls. A wheel does the same. The rule: parts/stage.json.
import { all, define, give, isOff, partOf, send, set } from './core.js';
import { fresh, hands, lay, STEPS, stepOf, STILL, twice, TWICE, zoomed } from './zoom.js';

const PART = 'stage', REST = 180; // ms with no change until the app hears of it, and until a turn of the wheel is a new one
const views = new WeakMap(); // part -> its view (zoom.js), wide, high: the work at 1, fit: how large it is there against its own size; full: it stays as wide as the place; want: a place that waits for the size of the work; told: what the app knows; edge: px that stay free round the work, for what lies over it
const viewOf = el => views.get(el) ?? views.set(el, { ...fresh(), wide: 0, high: 0, fit: 1, farX: 0, farY: 0, full: false, want: null, told: '', edge: 0, wait: 0, nears: 0 }).get(el);
const inIt = (el, name) => el.querySelector(`:scope > [data-el="${name}"]`), inFoot = (el, name) => el.querySelector(`:scope > [data-el="foot"] [data-el="${name}"]`); // the work can have parts of its own, with the same names
const room = el => inIt(el, 'view'), workOf = el => room(el)?.querySelector(':scope > [data-el="work"]');
const widest = (v, view) => Math.min(STEPS.at(-1), Math.max(1, (view.clientWidth - 2 * v.edge) / v.wide)); // the size at which it is as wide as the place

/** Where one is: zoom, 1 is all of it; x and y, 0 to 1, the point of the work that is in the middle of the place; scale: how large it is against its own size, for an app that draws it sharper. */
export function placeOf(el) { const v = viewOf(el); return { zoom: v.zoom, x: v.wide ? .5 - v.x / (v.wide * v.zoom) : .5, y: v.high ? .5 - v.y / (v.high * v.zoom) : .5, scale: v.fit * v.zoom }; }
/** The app puts it there, as placeOf() says it. With nothing all of it is in view. No event comes. */
export function place(el, { zoom = 1, x = .5, y = .5 } = {}) { const v = viewOf(el); v.want = { zoom, x, y }; v.full = false; glide(el, false); draw(el); if (v.want) requestAnimationFrame(() => { if (v.want) draw(el); }); } // not seen now: it can be there again before its size has changed for the browser

const overs = new WeakMap(); // part -> what lies over the work, and does not grow with it: its element -> { edge, lays, takes }
/** Something that lies over the work, in the place itself: a box with handles. one: its element, in the part.
 *  edge(): px that must stay free round the work, so that a handle at its edge is whole; lays(work, view): the work has another size or place, or it glides; takes(e): is this press for it? Then { to(e), end(e), back() }: the hand moves, goes up, and was taken away, as by a second finger. end() says if the press was for it alone; else it can be the first of two taps. */
export function over(el, one, does) {
  const all = overs.get(el) ?? overs.set(el, new Map()).get(el);
  if (all.has(one)) return;
  all.set(one, does);
  glide(el, false); draw(el); quiet(el);
}
const lying = el => { const all = overs.get(el); for (const one of all?.keys() ?? []) if (!el.contains(one)) all.delete(one); return [...all?.values() ?? []]; };

/** Moves the work so far that this thing over it is in view: by key it can go where nobody sees it. */
export function show(el, one) {
  draw(el); // the browser may have scrolled the place to it
  const v = viewOf(el), p = room(el).getBoundingClientRect(), r = one.getBoundingClientRect();
  const by = (from, to, low, high) => from < low ? Math.max(0, Math.min(low - from, high - to)) : to > high ? Math.min(0, Math.max(high - to, low - from)) : 0;
  const x = by(r.left, r.right, p.left + v.edge, p.right - v.edge), y = by(r.top, r.bottom, p.top + v.edge, p.bottom - v.edge);
  if (x || y) move(el, x, y);
}

const now = el => { const { x, y, scale } = placeOf(el); return [x, y, scale].map(n => n.toFixed(4)).join(); };
const quiet = el => { const v = viewOf(el); clearTimeout(v.wait); v.told = now(el); };
/** The app hears of it when it has come to rest, and not on the way. */
function soon(el) {
  const v = viewOf(el);
  clearTimeout(v.wait);
  v.wait = setTimeout(() => { if (el.isConnected && now(el) !== v.told) { v.told = now(el); send(el, placeOf(el)); } }, REST);
}

/** The work at its size and in its place, and what the buttons can still do. */
function draw(el) {
  const v = viewOf(el), view = room(el), work = workOf(el), thing = work?.firstElementChild;
  if (!thing) return;
  const first = !view.hasAttribute('data-laid');
  if (first) view.setAttribute('data-laid', ''); // before it is measured: until then the work lies in a box that scrolls
  const wide = work.offsetWidth, high = work.offsetHeight, lie = lying(el), edge = Math.min(view.clientWidth / 4, view.clientHeight / 4, Math.max(0, ...lie.map(one => one.edge()))), W = view.clientWidth - 2 * edge, H = view.clientHeight - 2 * edge;
  if (!wide || !high || !W || !H) return; // on its way, or not seen
  // the browser scrolls the place too: to a link that gets the focus, or to a #name. That is a way over the work as each other one
  const { scrollLeft, scrollTop } = view;
  if (scrollLeft || scrollTop) { view.scrollTo({ left: 0, top: 0, behavior: 'instant' }); if (!first) { v.x -= scrollLeft; v.y -= scrollTop; } }
  const fit = Math.min(W / wide, H / high), was = v.wide;
  // another room, or another work: what was in the middle stays there
  if (was) { v.x *= wide * fit / was; v.y *= high * fit / v.high; }
  Object.assign(v, { wide: wide * fit, high: high * fit, fit, edge });
  if (v.full) zoomed(v, widest(v, view));
  const put = !!v.want;
  if (put) { const { zoom, x, y } = v.want; v.want = null; Object.assign(v, fresh()); zoomed(v, zoom); v.x = (.5 - x) * v.wide * v.zoom; v.y = (.5 - y) * v.high * v.zoom; }
  const { farX, farY } = Object.assign(v, lay(v, view, v.wide, v.high, [], edge));
  // on the two elements themselves, and by no name: a name goes down to each word of a page, for each step of a finger
  work.style.translate = `${v.x}px ${v.y}px`;
  const size = String(fit * v.zoom);
  if (thing.style.scale !== size) thing.style.scale = size;
  if (!thing.hasAttribute('data-nears')) buttons(el, v, view); // while a hand comes nearer its words wait: a line that is set anew in each frame is slow, and a screen reader would hear each step
  const seen = inIt(el, 'seen');
  if (seen) {
    seen.toggleAttribute('data-across', farX > .5); seen.toggleAttribute('data-down', farY > .5);
    for (const [name, value] of [['--seen-wide', Math.min(1, W / (v.wide * v.zoom))], ['--seen-high', Math.min(1, H / (v.high * v.zoom))], ['--seen-left', (farX - v.x) / (v.wide * v.zoom)], ['--seen-top', (farY - v.y) / (v.high * v.zoom)]]) seen.style.setProperty(name, value);
  }
  for (const one of lie) one.lays(work, view);
  if (first || !was || put) quiet(el); else if (now(el) !== v.told) soon(el);
}
function buttons(el, v, view) {
  const { farX, farY } = v, size = inFoot(el, 'size'), text = (size?.dataset.text ?? '{n} %').replace('{n}', Math.round(v.zoom * 100));
  if (size && size.textContent !== text) size.textContent = text;
  for (const [name, off] of [['less', v.zoom <= 1], ['more', v.zoom >= STEPS.at(-1)], ['whole', v.zoom <= 1], ['wide', Math.abs(v.zoom - widest(v, view)) < .005], ['left', v.x >= farX - .5], ['right', v.x <= .5 - farX], ['up', v.y >= farY - .5], ['down', v.y <= .5 - farY]]) { const button = inFoot(el, name); if (button) set(button, 'aria-disabled', off); }
}

/** Nearer or further away. x, y: the point that stays where it is, from the middle of the place. glides: a step of a button or a key, and not of a hand. */
function zoomTo(el, zoom, { x, y, glides = true } = {}) { const v = viewOf(el); v.full = false; if (zoomed(v, zoom, x, y)) { glide(el, glides); draw(el); } }
function move(el, x, y, glides = false) { const v = viewOf(el); v.x += x; v.y += y; glide(el, glides); draw(el); }
/** While a hand comes nearer, the graphics chip makes the work larger, as it was painted last. When the hand is at rest it is painted anew, sharp. */
function nears(el) {
  const v = viewOf(el), thing = workOf(el)?.firstElementChild;
  if (!thing) return;
  thing.setAttribute('data-nears', '');
  clearTimeout(v.nears);
  v.nears = setTimeout(() => { thing.removeAttribute('data-nears'); draw(el); }, REST);
}
/** A step that glides, or one of a hand, which does not. It stands on the two that move: a rule for all that is in the place would ask each word of a page. */
function glide(el, on) { const work = workOf(el); for (const one of [work, work?.firstElementChild]) one?.toggleAttribute('data-glides', on); }
/** Is there more of the work, for a hand that goes this way? The longer of the two ways counts. */
function goes(el, x, y) { const v = viewOf(el), [at, far, by] = Math.abs(x) > Math.abs(y) ? [v.x, v.farX, x] : [v.y, v.farY, y]; return by > 0 ? at < far - .5 : by < 0 && at > .5 - far; }
/** As wide as the place. From all of it one comes to the top, where a page begins. */
function wide(el) {
  const v = viewOf(el), view = room(el), top = v.zoom <= 1;
  if (!v.wide) return;
  zoomed(v, widest(v, view));
  v.full = true;
  move(el, 0, top ? v.high * v.zoom : 0, true);
}

let scrolled = -Infinity; // when the page moved last
const heard = new WeakSet(), sizes = globalThis.ResizeObserver && new ResizeObserver(list => { for (const el of new Set(list.map(({ target }) => target.closest(`[data-part="${PART}"]`)))) if (el) { glide(el, false); draw(el); } });
function listen(el, view) {
  if (heard.has(view)) return;
  if (scrolled < 0) { scrolled = 0; addEventListener('scroll', e => { if (e.target === document) scrolled = e.timeStamp; }, { capture: true, passive: true }); }
  heard.add(view);
  sizes.observe(view);
  view.addEventListener('scroll', () => { if (view.scrollTop || view.scrollLeft) { glide(el, false); draw(el); } }, { passive: true });
  let taken = null, mine = null, came = null; // whose the finger is: true, the work's; false, the page's; null, nobody knows yet. Where it came down. taken: what lies over the work has it
  // it is said with the first move, or the browser asks no more. What is held back here scrolls no page and is no throw
  view.addEventListener('touchstart', e => { if (e.targetTouches.length === 1) { mine = taken ? true : null; came = e.targetTouches[0]; } }, { passive: true });
  view.addEventListener('touchmove', e => {
    const [one] = e.targetTouches; // a finger that rests beside the place is none of ours
    if (e.targetTouches.length > 1) mine = true; else mine ??= !!came && goes(el, one.clientX - came.clientX, one.clientY - came.clientY);
    if (mine && e.cancelable) e.preventDefault();
  }, { passive: false });
  let turned = -Infinity, own = false; // the last turn of the wheel, and if it is the work's
  const second = twice(), free = () => { taken?.back(); taken = null; }; // a second finger: both are for the work now
  hands(view, {
    // with Ctrl, and two fingers on a touch pad, it comes nearer. Alone the wheel moves the work while there is more of it, and one that began on the page stays the page's
    wheel(e) {
      if (e.ctrlKey || e.metaKey) return true;
      const by = e.deltaMode ? -30 : -1, x = e.deltaX * by, y = e.deltaY * by;
      if (e.timeStamp - turned > REST) own = e.timeStamp - scrolled > REST && goes(el, x, y);
      turned = e.timeStamp;
      if (own) { e.preventDefault(); move(el, x, y); }
      return false;
    },
    to(by, x, y) { free(); nears(el); zoomTo(el, viewOf(el).zoom * by, { x, y, glides: false }); },
    by: (x, y) => move(el, x, y),
    down: e => { taken = null; for (const one of lying(el)) taken ??= one.takes(e); if (!taken && view.hasAttribute('data-moves')) view.setAttribute('data-held', ''); },
    one(e, at, was) { if (taken) taken.to(e); else if (e.pointerType === 'mouse' || mine) move(el, at.x - was.x, at.y - was.y); },
    up(e, at, from) { const moved = taken?.end(e); taken = null; if (moved || Math.hypot(at.x - from.x, at.y - from.y) >= STILL) second(); else if (second(at, e.timeStamp)) zoomTo(el, viewOf(el).zoom > 1 ? 1 : TWICE, at); },
    gone: () => { free(); view.removeAttribute('data-held'); },
  });
}

const by = (x, y) => el => { const view = room(el); move(el, x * view.clientWidth, y * view.clientHeight, true); }, END = 1e6;
const ACTS = { less: el => zoomTo(el, stepOf(viewOf(el).zoom, false)), more: el => zoomTo(el, stepOf(viewOf(el).zoom, true)), whole: el => zoomTo(el, 1), wide, left: by(.25, 0), right: by(-.25, 0), up: by(0, .25), down: by(0, -.25) };
const KEYS = { '+': ACTS.more, '=': ACTS.more, '-': ACTS.less, 0: ACTS.whole, w: wide, W: wide };
/** The keys that move it: where it goes no further they are the page's. key -> the way of the work, and what does it. */
const WAYS = { ArrowLeft: [1, 0, ACTS.left], ArrowRight: [-1, 0, ACTS.right], ArrowUp: [0, 1, ACTS.up], ArrowDown: [0, -1, ACTS.down], PageUp: [0, 1, by(0, .9)], PageDown: [0, -1, by(0, -.9)], Home: [0, 1, by(0, END)], End: [0, -1, by(0, -END)] };

define(PART, {
  opens(root) {
    for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) {
      const view = room(el), work = workOf(el);
      if (!view || !work) continue;
      listen(el, view);
      sizes.observe(work); // a picture that comes, or another page
    }
  },
  sync(el) { const view = room(el); if (view) { give(view, 'role', 'group'); give(view, 'tabindex', '0'); draw(el); } },
  gone(el) { clearTimeout(viewOf(el).wait); },
  on: {
    click(e) { const el = partOf(e, PART), button = el && e.target.closest('button'); if (button && !e.defaultPrevented && !isOff(button) && inFoot(el, button.dataset.el) === button) ACTS[button.dataset.el]?.(el); },
    // only while the focus is in it: www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts
    keydown(e) {
      const el = partOf(e, PART), way = WAYS[e.key];
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !(e.target === room(el) || e.target.closest('button') || !way && overs.get(el)?.has(e.target))) return; // on what lies over the work the arrows are its own
      const does = way ? goes(el, way[0], way[1]) && way[2] : KEYS[e.key];
      if (does) { e.preventDefault(); does(el); }
    },
  },
});
