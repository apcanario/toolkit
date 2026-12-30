// Two data spheres in one place: one is large, the other is a small ball in a corner. A tap on the small one changes the two: they pass each other, and the names of the one that comes are there at the end.
// Both are the part `sphere` with nothing taken away: each keeps its turn, its nearness and its choice. This file has the pace of the way and the button that says where it goes. It tells each sphere where it is with the event `sphereplace`; the sphere draws itself there.
//   import * as sphere from './instruments/sphere.js'; import { to } from './instruments/sphere-swap.js'; import { mount } from './core.js'; mount(document);
//   sphere.fill(garden, …); sphere.fill(kitchen, …);      each of the two as if it were alone
//   part.addEventListener('partchange', e => { if (e.detail.phase === 'swap') … });      to(part, 'kitchen'): the app itself, with no event
import { all, define, isOff, named, partOf, send, set, within, write } from '../core.js';
import { still } from './frames.js';

const PART = 'sphere-swap', LONG = 1800, STALL = 100; // ms: the whole way; the longest step of one picture, so that a page that stood still does not jump
const PHONE = 600, SMALL = 26, WIDE = 46, EDGE = 12, LABEL = 24; // px: a box narrower than this has the first radius; the way to the edge; the line of the name under the ball
const ways = new WeakMap(); // part -> { at: the one that is large or on its way to be, p: 0 the first is large, 1 the second, room, raf, last }
const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const balls = part => all(part, '[data-part="sphere"]').slice(0, 2), nameOf = ball => ball.getAttribute('aria-label') ?? '', valueOf = (ball, i) => ball.dataset.value ?? String(i);

/** Where the corner is, for each of the two stages: asked one time for each size. */
function measure(part) {
  const box = part.getBoundingClientRect(), stages = balls(part).map(b => named(b, 'stage')?.getBoundingClientRect());
  if (stages.length < 2 || !stages.every(s => s?.width && s.height)) return null;
  const r = box.width < PHONE ? SMALL : WIDE, size = Math.max(44, 2 * r + 8), X = box.width - EDGE - size / 2, Y = Math.min(...stages.map(s => s.bottom)) - box.top - LABEL - 4 - size / 2;
  for (const [name, value] of [['x', X], ['y', Y], ['size', size]]) part.style.setProperty(`--swap-${name}`, `${value}px`);
  return stages.map(s => { const left = s.left - box.left, top = s.top - box.top; return { x: X - left - s.width / 2, y: Y - top - s.height / 2, r, keep: { x: X - size / 2 - 4 - left, y: Y - size / 2 - 4 - top, wide: size + 8, tall: size + LABEL + 8 } }; });
}
function draw(part, way) {
  const { room, p } = way, on = p !== way.at, first = ease(p); // how far the first one is on its way to the corner
  balls(part).forEach((ball, i) => {
    ball.dispatchEvent(new CustomEvent('sphereplace', { bubbles: true, detail: { ...room[i], q: i ? 1 - first : first, near: !i, moving: on } }));
    ball.toggleAttribute('data-front', i ? p < 0.5 : p >= 0.5);
    // the ball in the corner is a picture on a button: nothing in it can be touched or read
    ball.toggleAttribute('inert', on || i !== way.at);
  });
  part.toggleAttribute('data-moving', on);
  set(part, 'data-laid', '');
  // a way that was cut off, for the part went out of the page, goes on when it is there again
  if (on) way.raf ||= requestAnimationFrame(t => tick(part, t));
}
function tick(part, now) {
  const way = ways.get(part);
  way.raf = 0;
  if (!part.isConnected || !way.room) return void (way.last = 0);
  const gone = way.last ? Math.min(STALL, now - way.last) : 0;
  way.last = now;
  way.p = clamp(way.p + (way.at ? 1 : -1) * gone / LONG, 0, 1);
  draw(part, way);
  if (way.p === way.at) { way.last = 0; write(named(part, 'said'), nameOf(balls(part)[way.at])); }
}
/** The name of the other one, on the button. */
function label(part) {
  const way = ways.get(part), button = named(part, 'swap'), other = balls(part)[1 - way.at];
  if (!button || !other) return;
  set(button, 'aria-label', (part.dataset.text ?? 'Go to {name}').replace('{name}', nameOf(other)));
  write(named(part, 'to'), nameOf(other));
}
// the stage too: a row of groups that comes later makes it lower. The balls get their places in the next frame: in the call itself WebKit says "ResizeObserver loop" as an error of the page (as in facets.js)
const sizes = globalThis.ResizeObserver && new ResizeObserver(list => requestAnimationFrame(() => { for (const part of new Set(list.map(({ target }) => target.closest(`[data-part="${PART}"]`)))) { const way = ways.get(part); if (!way) continue; way.room = measure(part) ?? way.room; if (way.room) draw(part, way); } }));
/** The first time that a part is seen: which one is large. */
function begin(part) {
  const two = balls(part);
  if (two.length < 2 || ways.has(part)) return ways.get(part);
  const at = Math.max(0, two.findIndex((b, i) => valueOf(b, i) === part.dataset.at)), way = { at, p: at, room: null, raf: 0, last: 0, told: false };
  ways.set(part, way);
  two[1 - at].inert = true;
  for (const el of [part, ...two.map(b => named(b, 'stage'))]) if (el) sizes.observe(el);
  label(part);
  write(named(part, 'said'), nameOf(two[at])); // so that the first change is one for a screen reader too
  return way;
}
/** large() and to() may come before mount(), when a sphere cannot hear yet where it is: it is told one time more. */
function tell(part) { const way = begin(part); if (!way || way.told) return way; way.told = true; if (way.room) draw(part, way); return way; }
/** This one gets large, by its data-value or its place (0, 1). Also in the middle of a way: then the two turn round where they are. No event. */
export function to(part, value) {
  const way = begin(part), two = balls(part), at = two.findIndex((b, i) => valueOf(b, i) === String(value));
  if (!way || at < 0) throw new Error(way ? `sphere-swap: no sphere ${value}` : 'sphere-swap: it needs two spheres');
  if (at === way.at) return;
  // the focus does not stay in what gets small
  const root = part.getRootNode(), held = two[way.at].contains(root.activeElement);
  way.at = at;
  set(part, 'data-at', valueOf(two[at], at));
  label(part);
  if (held) named(part, 'swap')?.focus({ preventScroll: true });
  if (still(part) || !way.room) { way.p = at; cancelAnimationFrame(way.raf); way.raf = 0; if (way.room) { draw(part, way); write(named(part, 'said'), nameOf(two[at])); } } else way.raf ||= requestAnimationFrame(t => tick(part, t));
}
/** Which one is large, or on its way to be: its data-value, or its place. */
export const large = part => { const { at } = begin(part); return valueOf(balls(part)[at], at); };

define(PART, {
  sync(part) { if (tell(part)) label(part); },
  // where the app draws the state itself (data-controlled) there is no sync, and the two have their places all the same
  opens(el) { for (const part of within(el, `[data-part="${PART}"]`)) tell(part); },
  on: {
    click(e) {
      const part = partOf(e, PART), button = part && e.target.closest('[data-el="swap"]'), way = button && begin(part);
      if (!way || isOff(button)) return;
      const other = 1 - way.at, value = valueOf(balls(part)[other], other);
      if (send(part, { phase: 'swap', to: value, by: e.detail ? 'hand' : 'key' })) to(part, value);
    },
  },
});
