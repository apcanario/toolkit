// Data sphere: points of a few groups on a ball that a hand turns. A tap brings a point to the front and its links grow out of it; a tap on a free place gives all back.
// The library has the places, the hand, the flight, the names, the list for the keys and a screen reader, and the groups. A look draws the ball on the canvas (wear()): it gets each point in its place, from the back to the front.
// The words come from the app: fill(part, { words }), with WORDS as the English ones. It knows nothing of what a point is.
// How it plays comes from an app of the same person that is not public: the ball that runs on, the flight, the links that grow, the two rings. New here: the list, the arrows, the mark, the groups as buttons, a wheel that needs the focus.
//   import { fill, wear, select } from './instruments/sphere.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { points: [{ id, name, group, size, named }], links: [[a, b, weight, word]], groups: [{ id, name, role }], words });
//   data-arcs on the part: each link with a word is an arc over the ball, quiet until its point is chosen or pointed at. scale: 'log' and a state: 'ring' of a point: fill() below.
//   part.addEventListener('partchange', e => { const { phase, id, point } = e.detail; … });   select(part, id), focus(part, id), groups(part, ids): the app itself
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } from '../core.js';
import { noThrow } from '../strokes.js';
import { drawnBy, hears, inksOf } from '../draw/ink.js';
import { plain } from '../draw/sphere-ink.js';
import { drawings, still } from './frames.js';

const PART = 'sphere', TAU = Math.PI * 2, GOLD = 2.39996;
const SLOP = 7, REACH = 22, HELD = 80; // px that a tap may move; px round a point that take a tap; ms after which a finger that rests throws nothing
const NAMES = 8, NEAR = 9, LINKS = 90, STEPS = 14; // names at rest, and beside a chosen point; its links that are drawn; the pieces of one link
const FLIGHT = 2200, HOP = 700, GROW = 1300, AFTER = 22, RING = 3600, SHOW = 3400; // ms: to a chosen point, to one of the arrows, a link, from link to link, a ring, the first show
const ARC = 1100, PIECES = 16, LIFT = 0.14, ARCS = [400, 200, 120, 60], BESIDE = 6, FIRST = 3, SLOWLY = 80; // ms that an arc grows, its pieces, how high its middle is; how many quiet ones are drawn; names beside a point with arcs; the arcs that have their names and words before all others; ms from picture to picture of a ball in a corner
const LOW = 0.6, HIGH = 3.4, FRONT = [0, 0.06, 1], BINS = 64;
/** The English words, in one place. {name}, {group}, {links}, {word} and {n} are filled in; `links` has one form for each plural of the language. `states`: what a ring, dashed or hole says, when points have a state. */
export const WORDS = { lang: 'en', point: '{name}, {group}, {links}', link: '{name}, {group}, {word}', note: '{group}, {links}', states: {}, links: { one: '1 link', other: '{n} links' }, linked: 'Linked to {name}', groups: 'Groups' };

const worlds = new WeakMap(), hands = new Map(); // part -> its world; pointerId -> { part, x, y, … }
let tapped = false, ids = 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');

// ---- turning: unit quaternions, x y z w ----
const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
const axis = (x, y, z, by) => { const s = Math.sin(by / 2); return [x * s, y * s, z * s, Math.cos(by / 2)]; };
function slerp(a, b, t) {
  let d = a.reduce((n, v, i) => n + v * b[i], 0);
  if (d < 0) { b = b.map(v => -v); d = -d; }
  if (d > 0.9995) return norm(a.map((v, i) => v + (b[i] - v) * t));
  const w = Math.acos(d), p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w);
  return a.map((v, i) => v * p + b[i] * q);
}
function matrix(w) { // of the ball as it lies now: m · point = where it is on the screen, z to the eye
  const [x, y, z, s] = w.q, m = w.ball.m;
  m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - z * s); m[2] = 2 * (x * z + y * s);
  m[3] = 2 * (x * y + z * s); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - x * s);
  m[6] = 2 * (x * z - y * s); m[7] = 2 * (y * z + x * s); m[8] = 1 - 2 * (x * x + y * y);
}
/** The turn that brings a point of the ball to the front. */
function facing(w, i) {
  matrix(w); // a choice can come before the first frame
  const { m } = w.ball, [a, b, c] = [0, 1, 2].map(k => w.at[3 * i + k]), from = [0, 3, 6].map(k => m[k] * a + m[k + 1] * b + m[k + 2] * c), to = norm(FRONT);
  const turn = [from[1] * to[2] - from[2] * to[1], from[2] * to[0] - from[0] * to[2], from[0] * to[1] - from[1] * to[0], 1 + from[0] * to[0] + from[1] * to[1] + from[2] * to[2]];
  return norm(times(turn[3] < 1e-4 ? [0, 1, 0, 0] : norm(turn), w.q));
}

// ---- places: worked out from the names of the points, so the same data is the same ball each time, and one point more moves no other far ----
function chance(text) { // numbers from a text
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function lay(w) {
  const G = w.groups.length, count = new Float32Array(G);
  for (const g of w.group) count[g]++;
  const most = Math.max(1, ...count);
  for (let i = 0; i < w.n; i++) {
    const g = w.group[i], y = 1 - 2 * (g + 0.5) / G, r = Math.sqrt(1 - y * y), rnd = chance(String(w.points[i].id)), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());
    const far = (0.15 + 0.34 * Math.sqrt(count[g] / most)) / (1 + w.degree[i] / 110);
    w.at.set(norm([Math.cos(g * GOLD) * r + gauss() * far, y + gauss() * far, Math.sin(g * GOLD) * r + gauss() * far]), 3 * i);
    w.late[i] = rnd();
  }
}

/** A link as an arc over the ball: 16 pieces of the great circle from one place to the other, highest in the middle. */
function arcOf(w, i, j) {
  const [ax, ay, az] = w.at.subarray(3 * i, 3 * i + 3), [bx, by, bz] = w.at.subarray(3 * j, 3 * j + 3), a = Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1)), s = Math.sin(a), line = new Float32Array(3 * PIECES + 3);
  for (let k = 0; k <= PIECES; k++) { const t = k / PIECES, p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * a) / s, q = s < 1e-4 ? t : Math.sin(t * a) / s, l = 1 + LIFT * Math.sin(Math.PI * t) * Math.min(1, a); line.set([(ax * p + bx * q) * l, (ay * p + by * q) * l, (az * p + bz * q) * l], 3 * k); }
  return line;
}

// ---- data ----
const STATES = ['full', 'ring', 'dashed', 'hole'];
/** The points, their links and their groups. The same call again with other data: what is chosen stays, when it is still there.
    scale: 'log': the size of a named point is an amount, and ten times as much is always the same step. A named point can have a state: full, ring, dashed or hole. */
export function fill(part, { points, links = [], groups: list = [], words = {}, scale = '' }) {
  const was = worlds.get(part), n = points.length, index = new Map(points.map((p, i) => [p.id, i])), groups = list.map(g => ({ ...g }));
  for (const { group } of points) if (!groups.some(g => g.id === group)) groups.push({ id: group, name: String(group) });
  const F = k => new Float32Array(n * k), w = {
    part, points, n, index, groups, words: { ...WORDS, ...words }, at: F(3), size: F(1), state: new Uint8Array(n), late: F(1), degree: F(1), wide: F(1), high: 16, near: new Uint8Array(n), group: Uint8Array.from(points, p => groups.findIndex(g => g.id === p.group)),
    ties: points.map(() => []), off: new Set(groups.flatMap((g, i) => was?.groups[[...was.off].find(o => was.groups[o].id === g.id)] ? [i] : [])),
    q: was?.q ?? norm([0.12, -0.3, 0, 1]), v: [0, 0], zoom: was?.zoom ?? 1, goal: was?.goal ?? 1, back: 1, flight: null, chosen: -1, active: -1, since: 0, dim: 0, opened: was?.opened ?? null, last: 0, W: 0, H: 0, rest: was?.rest ?? false, inView: seen.get(part) ?? false, most: was?.most ?? true, slow: 0, cost: 0, frames: 0, tied: [], tags: new Map(), gone: new Map(), ends: new Map(), leapt: false, open: null, sides: new Map(), shown: [], arcs: [], over: -1, tip: null, plates: new Map(), wides: new Map(), spot: spots.get(part) ?? null,
  };
  // two points have one link, as strong as the strongest that they were given, with the words of all: one place in the list, one arc, one plate
  const pairs = new Map();
  for (const [a, b, weight = 1, word = ''] of links) {
    const i = index.get(a), j = index.get(b), key = Math.min(i, j) * n + Math.max(i, j), had = pairs.get(key);
    if (i === undefined || j === undefined || i === j) continue;
    if (!had) pairs.set(key, { i, j, weight, words: word ? [word] : [] });
    else { if (word && !had.words.includes(word)) had.words[weight > had.weight ? 'unshift' : 'push'](word); had.weight = Math.max(had.weight, weight); }
  }
  const linked = [...pairs.values()].map(p => ({ ...p, word: p.words.join(', ') }));
  for (const { i, j, weight, word } of linked) { w.ties[i].push({ to: j, weight, word }); w.ties[j].push({ to: i, weight, word }); }
  for (const [i, t] of w.ties.entries()) { t.sort((a, b) => b.weight - a.weight || a.to - b.to); w.degree[i] = t.length; }
  const amounts = points.flatMap(p => p.named && p.size > 0 ? [Math.log(p.size)] : []), least = amounts.reduce((a, b) => Math.min(a, b), Infinity), most = amounts.reduce((a, b) => Math.max(a, b), -Infinity);
  const large = (p, i) => scale === 'log' ? 1.5 + 4.5 * (p.size > 0 ? most > least ? (Math.log(p.size) - least) / (most - least) : 0.5 : 0) : Math.min(6, 1.15 + Math.sqrt(p.size ?? w.degree[i]) * 0.4);
  // a form needs room: a point with a state is never the smallest
  points.forEach((p, i) => { const state = p.named ? Math.max(0, STATES.indexOf(p.state)) : 0; w.state[i] = state; w.size[i] = p.named ? Math.max(large(p, i), state && 4) : 0.95; });
  w.named = points.flatMap((p, i) => p.named ? [i] : []).sort((a, b) => w.size[b] - w.size[a] || w.degree[b] - w.degree[a] || a - b);
  w.ball = ball(w);
  worlds.set(part, w);
  lay(w);
  w.arched = part.hasAttribute('data-arcs');
  if (w.arched) w.arcs = linked.filter(l => l.word).sort((a, b) => b.weight - a.weight).slice(0, ARCS[0]).map(({ i, j, weight }) => ({ i, j, weight, line: arcOf(w, i, j), lit: false }));
  part.removeAttribute('data-over');
  dressed(w, was);
  eyes.observe(part);
  if (!lookOf(part)) dress(part, OPEN);
  const again = i => i >= 0 ? index.get(was.points[i].id) : undefined, kept = again(was?.chosen), at = again(was?.active);
  if (was?.chosen >= 0) { w.title = was.title; w.note = was.note; w.back = was.back; w.chosen = 0; if (kept === undefined) unchoose(w); }
  // a flight goes on to where it went, and the arcs that have grown out stay
  if (kept !== undefined) { choose(w, kept, !!was.flight && at === kept); w.since = was.since; } else listed(w);
  if (at !== undefined && at !== kept && w.list?.includes(at)) { w.active = at; here(w); if (was.flight) flyTo(w, at, HOP); }
  paint(part);
}
/** The buttons of the groups, one for each. */
function dressed(w, was) {
  const { part } = w, box = named(part, 'groups');
  if (was) named(part, 'names').replaceChildren();
  if (box) {
    give(box, 'role', 'group'); set(box, 'aria-label', w.words.groups);
    box.replaceChildren(...w.groups.map((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.group = g.id; b.dataset.role = w.ball.role(i); b.setAttribute('aria-pressed', !w.off.has(i)); b.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: g.name })); return b; }));
  }
}

// ---- the list: the named points, or the chosen one and its links. It is what the ball shows, for the keys and a screen reader ----
const linksOf = (w, i) => said(w.words.links[(w.plural ??= new Intl.PluralRules(w.words.lang)).select(w.degree[i])] ?? w.words.links.other, { n: w.degree[i] });
const wordsOf = (w, i) => ({ name: w.points[i].name, group: w.groups[w.group[i]].name, links: linksOf(w, i) }), withState = (w, i, text) => { const state = w.words.states?.[STATES[w.state[i]]]; return state ? `${text}, ${state}` : text; };
const isIn = (w, i) => !w.off.has(w.group[i]);
/** The links of the chosen point that are drawn, the strongest first, and what they leave bright. */
function tied(w) { w.near.fill(0); w.tied = w.chosen < 0 ? [] : w.ties[w.chosen].filter(t => isIn(w, t.to)).slice(0, LINKS); if (w.chosen >= 0) w.near[w.chosen] = 1; for (const t of w.tied) w.near[t.to] = 1; const to = w.tied.map(t => t.to); w.firsts = [...to.filter(i => w.ball.named[i]), ...to.filter(i => !w.ball.named[i])]; }
function listed(w) {
  const list = named(w.part, 'list'), { words } = w;
  if (!list) return;
  const option = (i, text) => { const li = document.createElement('li'); li.id = `${w.key ??= `sphere-${++ids}`}-${i}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === w.chosen); li.dataset.id = i; li.textContent = text; return li; };
  give(list, 'role', 'listbox'); give(list, 'tabindex', 0);
  set(list, 'aria-label', w.chosen < 0 ? w.part.getAttribute('aria-label') ?? '' : said(words.linked, wordsOf(w, w.chosen)));
  w.list = w.chosen < 0 ? w.named.filter(i => isIn(w, i)) : [w.chosen, ...w.tied.map(t => t.to)];
  const word = new Map(w.chosen < 0 ? [] : w.tied.map(t => [t.to, t.word]));
  list.replaceChildren(...w.list.map(i => { const by = { ...wordsOf(w, i), word: word.get(i) }; return option(i, withState(w, i, said(by.word ? words.link : words.point, by))); }));
  if (!w.list.includes(w.active)) w.active = w.chosen;
  here(w);
}
/** The option that the arrows are at. */
function here(w) {
  const list = named(w.part, 'list'), at = w.list.indexOf(w.active);
  if (at < 0) list.removeAttribute('aria-activedescendant'); else { set(list, 'aria-activedescendant', list.children[at].id); list.scrollTop = at * 20; }
}

// ---- what is chosen ----
const flyTo = (w, i, long) => { w.v = [0, 0]; w.flight = { from: w.q, to: facing(w, i), long, at: null }; };
function choose(w, i, fly = true) {
  if (w.chosen < 0) { w.back = w.goal; w.title = named(w.part, 'title')?.textContent; w.note = named(w.part, 'note')?.textContent; }
  w.chosen = w.active = i; w.since = null; tied(w);
  set(w.part, 'data-chosen', w.points[i].id);
  write(named(w.part, 'title'), w.points[i].name); write(named(w.part, 'note'), withState(w, i, said(w.words.note, wordsOf(w, i))));
  if (fly) { flyTo(w, i, FLIGHT); w.goal = w.W < 600 ? clamp(w.goal, 1, 1.15) : Math.max(w.goal, 1.25); }
  listed(w); paint(w.part);
}
function unchoose(w) {
  write(named(w.part, 'title'), w.title); write(named(w.part, 'note'), w.note);
  w.chosen = -1; tied(w); w.goal = w.back; w.part.removeAttribute('data-chosen');
  listed(w); paint(w.part);
}
// the app may call fill() while it hears: then what was asked for is done on the new data
const ask = (w, i, by) => {
  if (i === w.chosen) return back(w, by);
  const point = w.points[i];
  if (!send(w.part, { phase: 'choose', id: point.id, point, by })) return;
  const now = worlds.get(w.part), at = now.index.get(point.id);
  if (at !== undefined) choose(now, at);
};
const back = (w, by) => { if (w.chosen < 0 || !send(w.part, { phase: 'back', id: null, point: w.points[w.chosen], by })) return; const now = worlds.get(w.part); if (now.chosen >= 0) unchoose(now); };
/** The arrows go to a point: it comes to the front, and nothing is chosen. */
function go(w, i, long = HOP) { hover(w.part, -1); w.active = i; here(w); if (i >= 0) flyTo(w, i, long); paint(w.part); }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('sphere: fill() comes first'); return w; };
const of = (w, id) => { const i = w.index.get(id); if (i === undefined) throw new Error(`sphere: no point ${id}`); return i; };
/** Chosen by the app itself, with no event. select(part, null): all go back. */
export function select(part, id) { const w = worldOf(part); if (id === null) { if (w.chosen >= 0) unchoose(w); return; } const i = of(w, id); if (w.off.delete(w.group[i])) pressed(w); choose(w, i); }
/** A point comes to the front, and is not chosen. */
export function focus(part, id) { const w = worldOf(part); go(w, of(w, id), FLIGHT); }
const pressed = w => all(named(w.part, 'groups') ?? w.part, 'button[data-group]').forEach((b, i) => set(b, 'aria-pressed', !w.off.has(i)));
/** Only these groups are seen; null: all. No event. */
export function groups(part, ids) {
  const w = worldOf(part), on = ids && new Set(ids);
  w.off = new Set(w.groups.flatMap((g, i) => on && !on.has(g.id) ? [i] : []));
  pressed(w);
  if (w.chosen >= 0 && !isIn(w, w.chosen)) unchoose(w); else tied(w);
  listed(w); paint(part);
}
/** What is chosen now: the id, or null. */
export const chosen = part => { const w = worldOf(part); return w.chosen < 0 ? null : w.points[w.chosen].id; };

// ---- what a look gets: the ball of this moment. x, y, r, alpha, z, group of each point; order: from the back to the front, `first` is the first one in front ----
function ball(w) {
  const { n } = w, F = () => new Float32Array(n), v = new Float32Array(3), o = {
    g: null, W: 0, H: 0, k: 1, R: 0, zoom: 1, dim: 0, born: 1, slow: 0, still: false, held: false, m: new Float32Array(9), n, x: F(), y: F(), z: F(), r: F(), alpha: F(), group: w.group, groups: w.groups, near: w.near, state: w.state, cx: 0, cy: 0, small: 0, hush: 1, order: new Uint32Array(n), count: 0, first: 0, chosen: -1, active: -1, links: [], rings: [], sheets: {}, named: Uint8Array.from(w.points, p => +!!p.named), v,
    /** The colours of the look: a custom property as it is on the canvas; the number of the colour of a group, and that colour (--r1 and on); a colour as three numbers. */
    ink: name => o.inks[name] ??= o.style.getPropertyValue(name).trim(), role: g => w.groups[g].role ?? g % 6 + 1, hue: g => o.ink(`--r${o.role(g)}`), rgb: name => parts(o.ink(name)), word: colour => { const [a, b, c] = parts(colour); return c << 16 | b << 8 | a; }, map: (...a) => map(w, ...a), make: (id, work) => make(w, id, work),
    /** Where a point lies on the ball: x, y, z of the ball itself, that never change. */
    placeOf: i => w.at.subarray(3 * i, 3 * i + 3),
    /** Is a point one that the choice leaves bright: the chosen one, one of its links, or any when nothing is chosen. */
    bright: i => w.chosen < 0 || w.near[i] === 1,
    /** A place of the ball, as it lies now: gives v, in parts of the radius. */
    turn(x, y, z) { const { m } = o; v[0] = m[0] * x + m[1] * y + m[2] * z; v[1] = m[3] * x + m[4] * y + m[5] * z; v[2] = m[6] * x + m[7] * y + m[8] * z; return v; },
    /** The points as paths, many in one: shape(g, x, y, r, i) adds one, paint(g, group, alpha, front) fills what came together. pick(i): which ones. */
    dots(g, { shape = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }, paint, pick = null, back: behind = true, front = true }) {
      const { order, count, first, x, y, r, alpha, group } = o, G = w.groups.length;
      for (const side of [0, 1]) {
        if (side ? !front : !behind) continue;
        const from = side ? first : 0, to = side ? count : first;
        for (let b = 0; b < G * 5; b++) bins[b] = 0;
        for (let j = from; j < to; j++) { const i = order[j]; if (pick && !pick(i)) continue; const at = group[i] * 5 + Math.min(4, alpha[i] * 5 | 0); if (r[i] > 0.05) bin(at).push(i), bins[at] = 1; }
        for (let level = 0; level < 5; level++) for (let q = 0; q < G; q++) { const at = q * 5 + level; if (!bins[at]) continue; const list = lists[at]; g.beginPath(); for (let j = 0; j < list.length; j++) { const i = list[j]; shape(g, x[i], y[i], r[i], i); } list.length = 0; paint(g, q, (level + 0.6) / 5, side === 1); }
      }
    },
    /** Thousands of small dots at the cost of a few: they are written into one picture, and that is drawn. fill(put, block): put(x, y, r, ink, a) writes a soft dot, block(x, y, cell, ink) a whole one on its grid. ink: ball.word(colour). */
    write(g, name, fill) {
      const { k, R, W, H } = o, half = Math.ceil(Math.min(R + 8, W / 2) * k), tall = Math.ceil(Math.min(R + 8, H / 2) * k), s = sheet(o.sheets[name] ??= {}, 2 * half, 2 * tall), { d, wide, high } = s;
      d.fill(0);
      fill((x, y, r, ink, a) => {
        const X = x * k + half, Y = y * k + tall, px = X | 0, py = Y | 0, size = Math.min(48, Math.max(2, r * k * 4 | 0)), edge = (size >> 2) + 3;
        if (px < edge || py < edge || px >= wide - edge || py >= high - edge) return;
        const dot = stamp(size, (X - px) * 4 | 0, (Y - py) * 4 | 0), at = py * wide + px;
        for (let q = 0; q < dot.length; q += 3) { const v = dot[q + 2] * a | 0, to = at + dot[q + 1] * wide + dot[q]; if (v > d[to] >>> 24) d[to] = (v << 24 | ink) >>> 0; }
      }, (x, y, cell, ink) => {
        const one = Math.max(1, Math.round(cell * k)), left = Math.round(Math.round(x / cell - 0.5) * cell * k) + half, top = Math.round(Math.round(y / cell - 0.5) * cell * k) + tall, v = (255 << 24 | ink) >>> 0;
        if (left >= 0 && top >= 0 && left + one <= wide && top + one <= high) for (let q = 0; q < one; q++) d.fill(v, (top + q) * wide + left, (top + q) * wide + left + one);
      });
      s.g.putImageData(s.i, 0, 0);
      g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(s.c, -half / k, -tall / k, wide / k, high / k); g.imageSmoothingEnabled = true;
    },
    /** The small points, those with no name. colour(group, front): its text; size: how large, against r; alpha(a, i): how strong; sides: 'front', 'back' or 'both'; cell: whole dots of so many px. */
    dust(g, { colour, size = 1, alpha: strong = a => a, sides = 'front', cell = 0 }) {
      const { order, count, first, x, y, r, alpha, group, named: big } = o, inks = [false, true].map(front => w.groups.map((_, q) => o.word(colour(q, front))));
      o.write(g, `dust ${sides}`, (put, block) => {
        for (let j = sides === 'front' ? first : 0, to = sides === 'back' ? first : count; j < to; j++) {
          const i = order[j]; if (big[i]) continue;
          const a = strong(alpha[i], i); if (a < 0.02) continue;
          const ink = inks[+(j >= first)][group[i]];
          if (cell) block(x[i], y[i], cell, ink); else put(x[i], y[i], r[i] * size, ink, Math.min(1, a));
        }
      });
    },
    /** The state of a point as its form, a path that is filled: the whole form, a ring, a dashed ring, or the form with a hole. kind: 0 a disc, 1 to 5 the forms of sign(). */
    form(g, i, x, y, r, kind = 0, state = w.state[i]) {
      const line = EDGES[kind], put = (k, q, first) => { const [a, b] = line[(k + 24) % 24]; g[first ? 'moveTo' : 'lineTo'](x + a * r * q, y + b * r * q); }, inner = state === 3 ? Math.max(0.38, Math.min(0.5, 1.6 / r)) : Math.max(0.3, 1 - Math.max(1.6, r * 0.32) / r);
      if (!state && !kind) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); return; }
      if (state === 2) { for (let d = 0; d < 24; d += 6) { for (let k = -2; k <= 2; k++) put(d + k, 1, k === -2); for (let k = 2; k >= -2; k--) put(d + k, inner); g.closePath(); } return; }
      for (let k = 0; k < 24; k++) put(k, 1, !k); g.closePath();
      if (state) { for (let k = 24; k > 0; k--) put(k, inner, k === 24); g.closePath(); }
    },
    /** The number of the form of a point's group, for form(). */
    kindOf: i => (o.role(w.group[i]) - 1) % 6,
    /** The quiet arcs as one path: each link with a word whose ends are neither chosen nor pointed at. front: the parts of them before the ball, or behind it. Draw what is behind weaker, and both times b.hush. A ball in a corner has none. */
    quiet(g, front) { let left = ARCS[o.slow]; if (o.small > 0.5) return; for (const a of w.arcs) { if (a.lit || !isIn(w, a.i) || !isIn(w, a.j)) continue; o.line(g, a.line, front); if (!--left) break; } },
    /** The sign of a group, as a path: a disc, a square, a triangle, a diamond, a cross, a hexagon. For a look with few colours; sphere.css has the same six as --sign. */
    sign(g, group, x, y, r) {
      const kind = (o.role(group) - 1) % 6;
      if (!kind) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); return; }
      SIGNS[kind].forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); g.closePath();
    },
    /** A disc that lies on the skin of the ball: narrow near the edge. */
    disc(g, i, r = o.r[i]) { const x = o.x[i], y = o.y[i], a = Math.atan2(y, x), l = Math.max(0.2, Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (o.R * o.R)))); g.moveTo(x + Math.cos(a) * r * l, y + Math.sin(a) * r * l); g.ellipse(x, y, r * l, r, a, 0, TAU); },
    /** A line on the ball, x y z x y z …, as a path: the parts of it in front, or behind. lift: how far from the middle, 1 is on the ball. */
    line(g, line, front, lift = 1) {
      const { m, R } = o; let on = false, X = 0, Y = 0, Z = 0;
      for (let j = 0; j < line.length; j += 3) {
        const a = line[j], b = line[j + 1], c = line[j + 2], x = (m[0] * a + m[1] * b + m[2] * c) * lift, y = (m[3] * a + m[4] * b + m[5] * c) * lift, z = m[6] * a + m[7] * b + m[8] * c, here = z >= 0 === front;
        if (j && here !== on) { const t = Z / (Z - z), p = (X + (x - X) * t) * R, q = -(Y + (y - Y) * t) * R; if (here) g.moveTo(p, q); else g.lineTo(p, q); }
        if (here) { if (!j) g.moveTo(x * R, -y * R); else g.lineTo(x * R, -y * R); }
        on = here; X = x; Y = y; Z = z;
      }
    },
    /** A link as a path: a bow over the ball from the chosen point, as far as it has grown. It comes down to the ball at the edge, so that a link to the far side ends there and not in the air. front: the part that the ball does not hide. */
    bow(g, link, front) {
      if (link.line) return o.line(g, link.grown < 1 ? piece(link.line, link.grown) : link.line, front);
      const { R } = o, [ax, ay, az] = link.from, [bx, by, bz] = link.to, d = clamp(ax * bx + ay * by + az * bz, -1, 1), a = Math.acos(d), s = Math.sin(a) || 1, high = 0.05 + 0.17 * a / Math.PI, steps = Math.max(3, Math.ceil(STEPS * Math.min(1, a / 1.6 + 0.2)));
      let on = false;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps * link.grown, p = Math.sin((1 - t) * a) / s, q = Math.sin(t * a) / s, z = az * p + bz * q, l = 1 + high * Math.sin(Math.PI * t) * Math.min(1, Math.max(0, z * 2.5)), X = (ax * p + bx * q) * l, Y = (ay * p + by * q) * l, o1 = Math.max(1, Math.hypot(X, Y)), x = X / o1, y = Y / o1, here = z >= 0 === front;
        if (here) g[on ? 'lineTo' : 'moveTo'](x * R, -y * R); on = here;
      }
    },
    /** The ball as a thing with a skin: shade(X, Y, Z, x, y, z) says the colour (0xAABBGGRR) of the place X Y Z of the ball that stands at x y z before the eye. cell: px of one dot; smooth: the dots melt. */
    skin(shade, { cell = 2, smooth = true, round = smooth, slowest = 2 } = {}) {
      const { g, R, m } = o, step = smooth ? cell * [1, 1.35, 1.8][Math.min(slowest, o.slow)] : cell, half = Math.min(Math.ceil(R / step), Math.ceil(o.W / 2 / step) + 1), tall = Math.min(Math.ceil(R / step), Math.ceil(o.H / 2 / step) + 1), wide = 2 * half, high = 2 * tall, s = sheet(o.sheet ??= {}, wide, high);
      const { d } = s, [a, b, c, e, f, h, p, q, r] = m;
      for (let j = 0, at = 0; j < high; j++) {
        const y = -(j + 0.5 - tall) * step / R;
        for (let i = 0; i < wide; i++, at++) {
          let x = (i + 0.5 - half) * step / R, Y = y, l = x * x + y * y, z = 0;
          if (l > 1) { if (!round || l > 1 + 5 * step / R) { d[at] = 0; continue; } l = Math.sqrt(l); x /= l; Y /= l; } else z = Math.sqrt(1 - l);
          d[at] = shade(a * x + e * Y + p * z, b * x + f * Y + q * z, c * x + h * Y + r * z, x, Y, z);
        }
      }
      s.g.putImageData(s.i, 0, 0);
      g.save();
      if (round) { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); }
      g.imageSmoothingEnabled = smooth;
      g.drawImage(s.c, -half * step, -tall * step, wide * step, high * step);
      g.restore();
    },
  };
  return o;
}
/** A picture that is written dot by dot. It lives beside the screen, so that writing it is cheap. */
function sheet(s, wide, high) {
  if (s.wide !== wide || s.high !== high) { s.c ??= document.createElement('canvas'); s.c.width = s.wide = wide; s.c.height = s.high = high; s.g ??= s.c.getContext('2d', { willReadFrequently: true }); s.i = s.g.createImageData(wide, high); s.d = new Uint32Array(s.i.data.buffer); }
  return s;
}
const stamps = new Map();
/** A soft dot as steps from its place: dx, dy, how much of 255. size and where in its dot it stands: quarters. */
function stamp(size, fx, fy) {
  const key = size * 16 + fx * 4 + fy;
  let own = stamps.get(key);
  if (!own) { const l = size / 4, X = fx / 4 + 0.125, Y = fy / 4 + 0.125, n = Math.ceil(l + 1), list = []; for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const near = Math.min(1, l + 0.5 - Math.hypot(x + 0.5 - X, y + 0.5 - Y)); if (near > 0.02) list.push(x, y, Math.round(near * 255)); } stamps.set(key, own = Int16Array.from(list)); }
  return own;
}
/** The first piece of a line: as far as it has grown. */
function piece(line, grown) { const far = grown * (line.length / 3 - 1), whole = Math.floor(far), t = far - whole, some = Float32Array.from(line.subarray(0, 3 * whole + 6)); for (let k = 0; k < 3; k++) some[3 * whole + 3 + k] = line[3 * whole + k] + (line[3 * whole + 3 + k] - line[3 * whole + k]) * t; return some; }
const SIGNS = [[], [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]], [[0, -1.1], [1.1, 0.8], [-1.1, 0.8]], [[0, -1.25], [1.25, 0], [0, 1.25], [-1.25, 0]], [[-0.4, -1.2], [0.4, -1.2], [0.4, -0.4], [1.2, -0.4], [1.2, 0.4], [0.4, 0.4], [0.4, 1.2], [-0.4, 1.2], [-0.4, 0.4], [-1.2, 0.4], [-1.2, -0.4], [-0.4, -0.4]], [[0.55, -0.95], [1.1, 0], [0.55, 0.95], [-0.55, 0.95], [-1.1, 0], [-0.55, -0.95]]];
// the forms as 24 places on their edge, from corner to corner: so each can be a ring, and a dashed one
const EDGES = SIGNS.map(form => form.length ? form.flatMap(([a, b], j) => { const [c, d] = form[(j + 1) % form.length], n = 24 / form.length; return Array.from({ length: n }, (_, k) => [a + (c - a) * k / n, b + (d - b) * k / n]); }) : Array.from({ length: 24 }, (_, k) => [Math.cos(k / 24 * TAU), Math.sin(k / 24 * TAU)]));
const read = new Map();
/** A colour as red, green and blue, 0 to 255. */
function parts(text) {
  if (!read.has(text)) { const g = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); g.fillStyle = text; g.fillRect(0, 0, 1, 1); read.set(text, [...g.getImageData(0, 0, 1, 1).data].slice(0, 3)); }
  return read.get(text);
}
const bins = new Uint8Array(1280), lists = [], bin = at => lists[at] ??= [];
/** What a look works out one time: a generator that rests after each piece. It gets 4 ms of a frame, so that a change of look never waits for it. Its result, or undefined until then. */
const made = new Map(), PIECE = 4;
function make(w, id, work) {
  let one = made.get(id);
  if (!one) made.set(id, one = { steps: work() });
  if (one.steps) { const from = performance.now(); let next; do next = one.steps.next(); while (!next.done && performance.now() - from < PIECE); if (next.done) { one.result = next.value; one.steps = null; } else w.building = true; }
  return one.result;
}
/** A picture that lies on the ball, for skin(): value(x, y, z) for each place, size x size of them. at(x, y, z) is the number of a place in the list. A coarse one stands in until the fine one is done. */
function map(w, id, size, value, List = Float32Array) {
  return make(w, id, () => wrap(size, value, List)) ?? make(w, `${id}, coarse`, () => wrap(40, value, List)) ?? wrapped(40, value, List);
}
const wrapped = (...a) => { const steps = wrap(...a); for (;;) { const { done, value } = steps.next(); if (done) return value; } };
function* wrap(size, value, List) {
  const half = size / 2, at = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z); let u = x / l, v = y / l; if (z < 0) { const t = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); } return (((v + 1) * half | 0) > size - 1 ? size - 1 : (v + 1) * half | 0) * size + ((u + 1) * half > size - 1 ? size - 1 : (u + 1) * half | 0); };
  const list = new List(size * size);
  for (let j = 0; j < size; j++) { for (let i = 0; i < size; i++) { let u = (i + 0.5) / half - 1, v = (j + 0.5) / half - 1; const z = 1 - Math.abs(u) - Math.abs(v); if (z < 0) { const t = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); } const l = Math.hypot(u, v, z); list[j * size + i] = value(u / l, v / l, z / l); } yield; }
  return { list, at, size };
}

// ---- one frame: the ball goes on, each point gets its place, the look draws, the names stand beside their points ----
function step(w, now, gap, calm) {
  const { q } = w, dt = Math.min(gap, 50) / 1000; // after a pause it goes on from where it was
  const held = [...hands.values()].filter(h => h.part === w.part).length;
  if (w.flight) {
    w.flight.at ??= now;
    const t = calm ? 1 : clamp((now - w.flight.at) / w.flight.long, 0, 1);
    w.q = slerp(w.flight.from, w.flight.to, ease(t)); w.flight.part = t;
    if (t === 1) { w.flight = null; w.leapt = calm; }
  } else if (!held && Math.hypot(...w.v) > 2e-5 && !calm) {
    w.q = norm(times(times(axis(0, 1, 0, w.v[0] * dt * 60), axis(1, 0, 0, w.v[1] * dt * 60)), w.q));
    w.v = w.v.map(v => v * 0.955 ** (dt * 60));
  } else if (!held) w.v = [0, 0];
  // it turns by itself: not under a hand, not while the arrows are on it, not after a tap that said so
  w.turns = !calm && !w.rest && !held && w.over < 0 && !w.part.hasAttribute('data-focus') && w.part.dataset.turn !== 'off';
  if (w.turns && !w.flight) w.q = norm(times(axis(0, 1, 0, (w.chosen < 0 ? 0.05 : 0.012) * dt), w.q));
  // how fast it goes, in radians in a second of the clock, for a flight and a hand go by the clock also when frames come late: in a fast ball no new name comes
  w.pace = gap ? 2 * Math.acos(Math.min(1, Math.abs(q.reduce((n, v, i) => n + v * w.q[i], 0)))) / gap * 1000 : 0;
  w.zoom = calm || Math.abs(w.goal - w.zoom) < 0.002 ? w.goal : w.zoom + (w.goal - w.zoom) * (1 - Math.exp(-dt * 3.2));
  const dim = +(w.chosen >= 0);
  w.dim = calm || Math.abs(dim - w.dim) < 0.01 ? dim : w.dim + (dim - w.dim) * (1 - Math.exp(-dt * 5));
  return { held, moves: !!w.flight || Math.hypot(...w.v) > 2e-5 || w.turns || w.zoom !== w.goal || w.dim !== dim };
}
function project(w, now, calm) {
  const { ball: b, n, at, size, late, group, off } = w, { m, x, y, z, r, alpha, near, named } = b, { R } = b, scale = Math.sqrt(w.spot ? w.zoom + (R / b.R1 - w.zoom) * Math.min(1, w.spot.q * 2) : w.zoom), shown = calm ? 1 : (now - w.opened) / SHOW, opening = shown < 1, dim = 1 - 0.86 * w.dim;
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    const a = at[j], c = at[j + 1], d = at[j + 2], Z = m[6] * a + m[7] * c + m[8] * d, born = opening ? out(clamp((shown - late[i] * 0.55) / 0.45, 0, 1)) : 1;
    x[i] = (m[0] * a + m[1] * c + m[2] * d) * R * born; y[i] = -(m[3] * a + m[4] * c + m[5] * d) * R * born; z[i] = Z;
    // a small point at the end of a link is a little larger while one is chosen: a link goes to something
    r[i] = size[i] * (Z < 0 ? 0.6 : 0.78 + 0.42 * Z) * scale * born * (near[i] && !named[i] ? 1 + 1.1 * w.dim : 1);
    let v = Z < 0 ? 0.2 + 0.12 * (Z + 1) : 0.5 + 0.5 * Z;
    if (!near[i]) v *= dim;
    alpha[i] = off.has(group[i]) ? v * 0.06 : v;
  }
  // from the back to the front: into drawers by depth. When the time is short, the small ones at the back are left out first, then more of the small ones
  const fill = w.drawers ??= new Uint32Array(BINS + 1), few = b.slow, skip = i => few && !b.named[i] && !near[i] && (z[i] < 0 ? few > 1 || i & 1 : few > 2 && i & 1);
  const drawer = z => z < 0 ? Math.min(BINS / 2 - 1, (z + 1) * BINS / 2 | 0) : BINS / 2 + Math.min(BINS / 2 - 1, z * BINS / 2 | 0);
  fill.fill(0);
  let count = 0;
  for (let i = 0; i < n; i++) if (!skip(i)) { fill[drawer(z[i])]++; count++; }
  let sum = 0, first = 0;
  for (let d = 0; d < BINS; d++) { const c = fill[d]; if (d === BINS / 2) first = sum; fill[d] = sum; sum += c; }
  for (let i = 0; i < n; i++) if (!skip(i)) b.order[fill[drawer(z[i])]++] = i;
  b.count = count; b.first = first; b.born = clamp(shown, 0, 1);
  b.hush = clamp((shown - 0.6) / 0.4, 0, 1) * (1 - 0.6 * w.dim) * Math.max(0, 1 - 2 * b.small); // the quiet arcs come when the points are there, and step back for a choice
  return opening;
}
/** The point that a mouse or the arrows are at: its arcs are strong too. */
const pointed = w => !w.arched ? -1 : w.over >= 0 && w.over !== w.chosen && isIn(w, w.over) ? w.over : w.part.hasAttribute('data-focus') && w.active !== w.chosen ? w.active : -1;
function tie(w, now, calm) {
  const { ball: b } = w, c = w.chosen, p = pointed(w);
  b.links.length = 0; b.rings.length = 0;
  if (w.tip?.i !== p) w.tip = p < 0 ? null : { i: p, at: now };
  for (const a of w.arcs) a.lit = c >= 0 && (a.i === c || a.j === c) || p >= 0 && (a.i === p || a.j === p);
  const place = i => [...b.turn(w.at[3 * i], w.at[3 * i + 1], w.at[3 * i + 2])];
  /** The links of one point, each as far as it has grown. An arc grows from the point, all at the same time; a link with no word is a bow, one after the other. */
  const grow = (i, ties, age) => { const from = place(i); ties.forEach((t, j) => { const arc = w.arched && !!t.word, grown = out(clamp(arc ? age / ARC : (age - j * AFTER) / GROW, 0, 1)); if (grown > 0) b.links.push({ i: t.to, of: i, weight: t.weight, word: t.word, group: w.group[t.to], grown, from, to: place(t.to), line: arc ? t.line ??= arcOf(w, i, t.to) : null }); }); };
  if (p >= 0) grow(p, w.ties[p].filter(t => t.word && t.to !== c && isIn(w, t.to)).slice(0, LINKS), calm ? Infinity : now - w.tip.at);
  if (c < 0) return;
  w.since ??= now;
  const age = calm ? Infinity : now - w.since;
  grow(c, w.tied.slice(0, [LINKS, 60, 40, 28][w.slow]), age);
  for (const p of calm ? [0.35] : age < RING / 2 ? [age / RING] : [age / RING % 1, (age / RING + 0.5) % 1]) b.rings.push({ r: b.r[c] + 3 + p * 26, alpha: (1 - p) * 0.7 });
}
/** How wide a name is, asked for all new ones at once. */
function measure(w, list) {
  const fresh = list.filter(i => !w.wide[i]), box = named(w.part, 'names'), c = w.chosen;
  // the chosen one has letters of its own
  if (c >= 0 && list.includes(c) && w.large?.i !== c) { const t = Object.assign(document.createElement('span'), { textContent: w.points[c].name }); t.dataset.chosen = ''; box.append(t); w.large = { i: c, wide: t.offsetWidth || 1, high: t.offsetHeight || 16 }; t.remove(); }
  if (!fresh.length) return;
  const tags = fresh.map(i => Object.assign(document.createElement('span'), { textContent: w.points[i].name }));
  box.append(...tags);
  tags.forEach((t, j) => { w.wide[fresh[j]] = t.offsetWidth || 1; w.high = t.offsetHeight || w.high; });
  // a look can give a name no ground: then each line under it goes through its letters
  if (w.open === null) { const { backgroundColor, backgroundImage } = getComputedStyle(tags[0]); w.open = backgroundImage === 'none' && /^(transparent$|rgba\(.*, 0(\.[0-4]\d*)?\)$)/.test(backgroundColor); }
  for (const t of tags) t.remove();
}
/** A place on the way of a link, from the middle of the ball in px, as bow() draws it, or on its arc; t: 0 to 1 of what has grown. And how far in front. */
function wayOf(b, { line, from, to, grown }, t) {
  if (line) { const k = 3 * Math.min(line.length / 3 - 1, Math.round(t * grown * (line.length / 3 - 1))), [x, y, z] = b.turn(line[k], line[k + 1], line[k + 2]); return [x * b.R, -y * b.R, z]; }
  const d = clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1), a = Math.acos(d), s = Math.sin(a) || 1, at = t * grown, p = Math.sin((1 - at) * a) / s, q = Math.sin(at * a) / s, z = from[2] * p + to[2] * q, l = 1 + (0.05 + 0.17 * a / Math.PI) * Math.sin(Math.PI * at) * Math.min(1, Math.max(0, z * 2.5)), X = (from[0] * p + to[0] * q) * l, Y = (from[1] * p + to[1] * q) * l, o = Math.max(1, Math.hypot(X, Y));
  return [X / o * b.R, -Y / o * b.R, z];
}
/** Does the piece of a line from x y to X Y go through the box l t r d. */
function cuts(x, y, X, Y, l, t, r, d) {
  if (Math.max(x, X) < l || Math.min(x, X) > r || Math.max(y, Y) < t || Math.min(y, Y) > d) return false;
  const side = (p, q) => Math.sign((X - x) * (q - y) - (Y - y) * (p - x)), a = side(l, t);
  return a !== side(r, t) || a !== side(l, d) || a !== side(r, d);
}
// where a name can stand, seen from its point: to the right, to the left, over it, under it, and at the four corners
const SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.8, -0.8], [0.8, 0.8], [-0.8, -0.8], [-0.8, 0.8]], RINGS = 2, FURTHER = 13; // what must have a name can have it a little further away too: that many times round, px more each time
const FAST = 0.6, ARRIVED = 0.8; // radians in a second: from there on no new name comes, for one that comes and goes in a moment is only unrest; the part of a flight after which the name of its point comes
const REST = 500, SOON = 200; // ms that a name stays away before it comes back at another side, and the name of what is chosen: so it goes and comes, and never jumps
/** The names beside their points. A name covers no other name and no mark: a point with a name, and while one is chosen the ends of its links. It keeps its side as long as there is room. When there is none it goes,
    and the names come in the order of their importance, so it is the less important one that goes. Gives back true while a name waits to come back. */
function name(w, held) {
  const { ball: b, part, spot, last: now } = w, box = named(part, 'names'), { W, H } = w, midX = W / 2 + b.cx, midY = H / 2 + b.cy, tip = w.tip?.i ?? -1, must = new Set([w.chosen, part.hasAttribute('data-focus') ? w.active : -1, tip]);
  if (!box) return false;
  // on its way to the corner the ball has no names
  if (spot && spot.q >= SEEN) { if (box.firstChild) { box.replaceChildren(); w.tags.clear(); w.plates.clear(); } return false; }
  // a still picture has no way from one place to the next
  const rest = b.still && !held ? 0 : REST;
  if (w.leapt) { w.sides.clear(); w.gone.clear(); w.leapt = false; }
  for (const i of must) if (i < 0 || b.z[i] < -0.05) must.delete(i);
  const list = [...must], most = w.chosen < 0 ? NAMES : (w.arched ? BESIDE : NEAR) + 1;
  // one that is there goes a little later than another one comes
  if (b.born === 1) for (const i of tip >= 0 ? new Set([...w.ties[tip].filter(t => t.word).map(t => t.to), ...w.chosen < 0 ? w.named : w.firsts]) : w.chosen < 0 ? w.named : w.firsts) { if (list.length >= most + 14) break; if (isIn(w, i) && b.z[i] > (w.chosen < 0 ? 0.3 : 0.05) - (w.tags.has(i) ? 0.03 : 0) && !must.has(i)) list.push(i); }
  measure(w, list);
  // the marks that a name leaves free: X, Y and the room of each, as large as the largest look draws it. A name is nearer to its own mark than to any other, or one reads it there: `own` is how far it is from its own
  const marks = [];
  for (let i = 0; i < b.n; i++) if (b.z[i] > -0.03 && isIn(w, i) && (b.named[i] || b.near[i]) && b.r[i] > 0.05) marks.push(i, midX + b.x[i], midY + b.y[i], b.r[i] * 1.6 + 2);
  // the ends of the links stand close together, so a little less is enough there; and nobody reads a name at a mark that the choice made dim
  // how far a place is from the box of a name; as a square, for this is asked a few thousand times in a frame
  const far2 = (X, Y, x, y, wide, tall) => { const u = X < x ? x - X : X > x + wide ? X - x - wide : 0, v = Y < y ? y - Y : Y > y + tall ? Y - y - tall : 0; return u * u + v * v; };
  const clear = w.chosen < 0 ? 5 : 2, covers = (i, x, y, wide, tall, more, level = 0) => {
    const far = (X, Y) => far2(X, Y, x, y, wide, tall), own = b.z[i] > 0 ? Math.sqrt(far(midX + b.x[i], midY + b.y[i])) : 0;
    for (let k = 0; k < marks.length; k += 4) if (marks[k] !== i && (level === 0 || b.bright(marks[k])) && far(marks[k + 1], marks[k + 2]) < (level < 2 && b.bright(marks[k]) ? Math.max(marks[k + 3], own + clear) + more : marks[k + 3] + more / 2) ** 2) return true;
    return false;
  };
  // the lines that go through a name with no ground: the ring of the ball, and the links that are drawn
  const lines = [];
  if (w.open) for (const l of b.links) for (let k = 0, [u, v, z] = wayOf(b, l, 0); k < 6; k++) { const [p, q, n] = wayOf(b, l, (k + 1) / 6); if (z >= 0 || n >= 0) lines.push(midX + u, midY + v, midX + p, midY + q); [u, v, z] = [p, q, n]; }
  const crossed = (x, y, wide, tall, more) => {
    if (!w.open) return false;
    const [l, t, r, d] = [x - more, y - more, x + wide + more, y + tall + more], edge = b.R + 3, near2 = far2(midX, midY, l, t, r - l, d - t), farX = Math.max(midX - l, r - midX), farY = Math.max(midY - t, d - midY);
    if (near2 < edge * edge && farX * farX + farY * farY > (b.R - 3) ** 2) return true;
    for (let k = 0; k < lines.length; k += 4) if (cuts(lines[k], lines[k + 1], lines[k + 2], lines[k + 3], l, t, r, d)) return true;
    return false;
  };
  /** How much nearer a name stands to its own mark than to any other one, in px. */
  const plain = (i, x, y, wide, tall) => { let other = Infinity; for (let k = 0; k < marks.length; k += 4) if (marks[k] !== i) other = Math.min(other, far2(marks[k + 1], marks[k + 2], x, y, wide, tall)); return Math.sqrt(other) - Math.sqrt(far2(midX + b.x[i], midY + b.y[i], x, y, wide, tall)); };
  // the name of what is chosen stands on the side to which fewer of its arcs go: the arcs have words too
  const from = w.chosen >= 0 ? w.chosen : tip, sum = b.links.reduce((n, l) => l.of === from && l.line ? n + Math.sign(b.x[l.i] - b.x[from]) : n, 0), lean = Math.abs(sum) > 0 ? sum : 0;
  // what the app keeps free: no name goes there
  const placed = [], high = w.high, meets = (x, y, wide, tall, all = placed) => all.some(p => x < p.x + p.wide + 6 && x + wide + 6 > p.x && y < p.y + Math.max(15, p.tall) && p.y < y + Math.max(15, tall));
  if (spot?.keep) placed.push({ i: -1, ...spot.keep });
  const words = new Set(), strong = b.links.filter(l => l.line), has = i => placed.some(p => p.i === i);
  let count = 0, waits = false;
  const size = i => i === w.chosen && w.large ? [w.large.wide, w.large.high] : [w.wide[i], high];
  // the point that the arrows are at has a ring of 44 px round it
  const ringed = part.hasAttribute('data-focus') ? w.active : -1, fast = rest ? w.pace : 0;
  const at = (i, side) => { const [wide, tall] = size(i), [a, c] = SIDES[side % 8], r = Math.max(b.r[i] + (i === w.chosen ? 11 : 6), i === ringed ? 25 : 0) + (side >> 3) * FURTHER; return [midX + b.x[i] + a * r - (a ? a < 0 && wide : wide / 2), midY + b.y[i] + c * r - (c ? c < 0 && tall : tall / 2)]; };
  const inside = (x, y, wide, tall) => x >= 4 && x + wide <= W - 4 && y >= 2 && y + tall <= H - 2;
  const resting = (key, long = rest) => { const gone = w.gone.get(key); if (gone === undefined) return false; if (now - gone < long) return waits = true; w.gone.delete(key); return false; };
  // where the names of the last picture are now: a new one takes a side beside them when it can
  const old = [...w.tags.keys()].filter(i => w.sides.has(i)).map(i => { const [wide, tall] = size(i), [x, y] = at(i, w.sides.get(i)); return { i, x, y, wide, tall }; });
  /** A name beside its point, on the side where it was, or on one that is free, or not at all. */
  const beside = i => {
    const [wide, tall] = size(i), last = w.sides.get(i), was = last > 7 && !must.has(i) ? undefined : last, there = w.tags.has(i), put = (side, x, y) => { w.sides.set(i, side); placed.push({ i, x, y, wide, tall }); count++; };
    const free = (side, more, level) => { const [x, y] = at(i, side); return inside(x, y, wide, tall) && !meets(x, y, wide, tall) && !covers(i, x, y, wide, tall, more, level) && (i === w.chosen || !crossed(x, y, wide, tall, more / 2)); };
    if (there && last !== undefined) { if (was !== undefined && free(was, 0, rest && must.has(i) ? 2 : 0)) return put(was, ...at(i, was)); if (rest && !must.has(i)) return; }
    if (!there && (rest && w.flight && must.has(i) ? w.flight.part < ARRIVED : fast > FAST * (must.has(i) ? 2 : 1))) { waits = true; return; }
    if (resting(i, must.has(i) ? Math.min(rest, SOON) : rest)) return;
    const first = w.arched && i === from && lean ? +(lean > 0) : was ?? 0, sides = [first, ...Array(must.has(i) ? 8 * RINGS : 8).keys()], others = old.filter(p => p.i !== i);
    // what must be there stays as long as it covers no bright mark (above). When it comes it has more than one try: over a mark that the choice made dim, then nearer to another bright mark than to its own, but never over a bright one
    let open = [];
    for (let level = 0; level < (must.has(i) ? 3 : 1) && !open.length; level++) {
      open = sides.filter(side => free(side, 4, level));
    }
    if (!open.length && (!must.has(i) || w.flight)) return;
    // of more sides it takes the one that can be read best, but the one that the arcs leave free comes first
    if (must.has(i) && !(w.arched && open[0] === first)) { const good = new Map(open.map(side => [side, plain(i, ...at(i, side), wide, tall)])); open.sort((a, c) => good.get(c) - good.get(a)); }
    let side = open.find(side => !meets(...at(i, side), wide, tall, others)) ?? open[0];
    if (side !== undefined) { if (!rest || !there) put(side, ...at(i, side)); return; }
    // it has no room: it stays in the stage, and over no other name
    side = there && was !== undefined ? was : first;
    const [x, y] = at(i, side), X = clamp(x, 4, W - 4 - wide), Y = clamp(y, 2, H - tall - 2);
    if (!meets(X, Y, wide, tall)) put(side, X, Y);
  };
  /** An arc that goes over the edge has the name of its far end there, or it would go to nowhere. */
  const beyond = l => {
    if (l.grown < 1 || has(l.i)) return;
    let k = 0; while (k < PIECES && b.turn(l.line[3 * k + 3], l.line[3 * k + 4], l.line[3 * k + 5])[2] > 0) k++;
    const [x, y] = b.turn(l.line[3 * k], l.line[3 * k + 1], l.line[3 * k + 2]), wide = w.wide[l.i], X = midX + x * b.R, Y = midY - y * b.R, to = [X - wide / 2, X + 8, X - 8 - wide].map(v => clamp(v, 4, W - 4 - wide)), at = [Y - high / 2 - y * (high / 2 + 7), Y - high / 2].map(v => clamp(v, 2, H - high - 2)), all = to.flatMap(u => at.map(v => [u, v])), open = ([u, v], more) => !meets(u, v, wide, high) && !covers(l.i, u, v, wide, high, more), was = w.ends.get(l.i), there = was !== undefined && w.tags.has(l.i);
    if (rest && there ? !open(all[was], 0) : resting(l.i)) return;
    const clean = all.findIndex(p => open(p, 4) && !crossed(p[0], p[1], wide, high, 2)), k2 = rest && there ? was : clean >= 0 ? clean : all.findIndex(p => open(p, 4));
    if (k2 < 0) return;
    w.ends.set(l.i, k2); w.sides.delete(l.i);
    placed.push({ i: l.i, x: all[k2][0], y: all[k2][1], wide, tall: high }); count++;
  };
  measure(w, strong.map(l => l.i));
  // what must be there; then where the strongest arcs go, and their words; then the other names, the other far ends, the other words
  for (const i of must) beside(i);
  for (const l of strong.slice(0, FIRST)) if (b.z[l.i] > 0.05) { if (!has(l.i)) beside(l.i); } else beyond(l);
  if (w.arched) say(w, box, placed, meets, { covers, resting, rest }, midX, midY, words, FIRST);
  for (const i of list) { if (count >= most) break; if (!has(i)) beside(i); }
  for (const l of strong) if (b.z[l.i] <= 0.05 && count < most + 3) beyond(l);
  for (const [i, tag] of w.tags) if (!placed.some(p => p.i === i)) { tag.remove(); w.tags.delete(i); w.ends.delete(i); w.gone.set(i, now); }
  for (const { i, x, y } of placed) {
    if (i < 0) continue;
    let tag = w.tags.get(i);
    if (!tag) { tag = document.createElement('span'); tag.textContent = w.points[i].name; tag.dataset.id = i; tag.dataset.role = b.role(w.group[i]); w.tags.set(i, tag); box.append(tag); }
    tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    tag.toggleAttribute('data-chosen', i === w.chosen);
  }
  if (w.arched) { say(w, box, placed, meets, { covers, resting, rest }, midX, midY, words, w.W < 600 ? 6 : 10); for (const [key, { el }] of w.plates) if (!words.has(key)) { el.remove(); w.plates.delete(key); w.gone.set(key, now); } }
  const mark = named(part, 'mark'), on = part.hasAttribute('data-focus') && w.active >= 0;
  if (mark) { mark.toggleAttribute('data-on', on); if (on) mark.style.transform = `translate(${(midX + b.x[w.active]).toFixed(1)}px,${(midY + b.y[w.active]).toFixed(1)}px)`; }
  return waits;
}
// the pieces of an arc from its middle out: near the edge of the ball the middle is seen beside the end, so what is seen as the middle is a few pieces further in
const NEARLY = [8, 7, 9, 6, 10, 5, 11];
/** The word of each strong arc on a small plate at its middle, when the arc has come so far. Where a name, another plate or a mark is, there is none; it goes and comes back as a name does. */
function say(w, box, placed, meets, { covers, resting, rest }, midX, midY, now, most) {
  const { ball: b } = w, some = b.links.filter(l => l.line && l.grown > 0.5), fresh = [...new Set(some.map(l => l.word))].filter(t => !w.wides.has(t));
  if (fresh.length) {
    const all = fresh.map(t => { const el = Object.assign(document.createElement('span'), { textContent: t }); el.dataset.word = ''; return el; });
    box.append(...all);
    all.forEach((el, j) => w.wides.set(fresh[j], [el.offsetWidth || 1, el.offsetHeight || 16]));
    for (const el of all) el.remove();
  }
  // the two ends of its arc are free too, and what is chosen
  const free = (i, x, y, wide, tall) => { const X = midX + b.x[i], Y = midY + b.y[i], r = b.r[i] + (i === w.chosen ? 15 : 4); return b.z[i] < 0 || X + r < x || X - r > x + wide || Y + r < y || Y - r > y + tall; };
  for (const l of some) {
    if (now.size >= most) break;
    const key = `${l.of} ${l.i}`;
    if (now.has(key)) continue;
    const was = w.plates.get(key), [wide, tall] = w.wides.get(l.word);
    if (!was && resting(key)) continue;
    for (const k of was ? rest ? [was.at] : [was.at, ...NEARLY] : NEARLY) {
      const [X, Y, Z] = b.turn(l.line[3 * k], l.line[3 * k + 1], l.line[3 * k + 2]), x = midX + X * b.R - wide / 2, y = midY - Y * b.R - tall / 2;
      if (Z < 0.05 || x < 4 || y < 2 || x + wide > w.W - 4 || y + tall > w.H - 2 || meets(x, y, wide, tall) || covers(-1, x, y, wide, tall, was ? 0 : 3) || !free(l.of, x, y, wide, tall) || !free(l.i, x, y, wide, tall) || w.chosen >= 0 && !free(w.chosen, x, y, wide, tall)) continue;
      let el = was?.el;
      if (!el) { el = Object.assign(document.createElement('span'), { textContent: l.word }); el.dataset.word = ''; el.dataset.role = b.role(l.group); box.append(el); }
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      w.plates.set(key, { el, at: k }); now.add(key);
      placed.push({ i: -1, x, y, wide, tall });
      break;
    }
  }
}
/** Less is drawn when frames come late, and all of it again when there is time or the ball is at rest. */
function pace(w, gap, cost) {
  if (!gap || gap > 200) return;
  w.cost += (Math.max(cost, gap > 24 ? gap * 0.7 : 0) - w.cost) * 0.12;
  if (++w.frames < 14) return;
  if (w.cost > 13 && w.slow < 3) { w.slow++; w.frames = 0; w.cost = 9; } else if (w.cost < 4.5 && w.slow && w.frames > 240) { w.slow--; w.frames = 0; w.cost = 9; }
}
const rooms = new WeakMap(), measured = stage => { const room = { W: stage.clientWidth, H: stage.clientHeight }; if (room.W && room.H) { rooms.set(stage, room); resized.observe(stage); } return room; };
const resized = globalThis.ResizeObserver && new ResizeObserver(list => { for (const { target } of list) { const was = rooms.get(target), room = { W: target.clientWidth, H: target.clientHeight }; if (was?.W === room.W && was.H === room.H) continue; rooms.set(target, room); const part = target.closest(`[data-part="${PART}"]`); if (part) paint(part); } });
const OPEN = { frame() {} }; // nobody gave a drawing: the base is asked for one
const { paint, wear: dress, lookOf } = drawings((part, on, now) => {
  const w = worlds.get(part), stage = named(part, 'stage'), canvas = named(part, 'ball');
  if (!w || !stage || !canvas) return false;
  // out of view it is not even asked for its size: a page that leaves such a tile out would keep half of the old styles in it
  // With less motion the ball is one still picture. It does not wait for the observer: it is drawn when it has its data, its look and its size, in view or not, but not in a tile that the page leaves out
  // The size is the one that the browser told last (rooms). A ball that asks for it in its frame makes the browser lay out the page there, and each ball in view does so again after the one before has written
  const calm = still(part), seen = w.inView || (calm && part.checkVisibility?.({ contentVisibilityAuto: true })), room = seen ? rooms.get(stage) ?? measured(stage) : null, W = room?.W, H = W && room.H;
  if (!W || !H) { w.last = 0; w.drawn = false; return false; }
  // a change of look: the small ball of two, and one that is more than half out of view, come one frame after the others, so that the tap is answered sooner
  if (w.fresh && w.drawn && !w.waited && (w.spot?.q === 1 || !w.most)) { w.waited = true; return true; }
  w.waited = false;
  // nobody gave it a drawing: the base draws it, or the draw.js of the theme. That is asked with each change of look, and not in each frame
  if (on.look === OPEN && (w.fresh || w.based === undefined)) w.based = drawnBy(part, PART, plain, () => fresh(part)) ?? null;
  const look = on.look === OPEN ? w.based ?? OPEN : on.look;
  w.drawn = true; // with less motion the browser can say late that it is in view: the picture is there already
  const { spot } = w;
  // a small ball in a corner goes a hair in each frame: a few pictures in a second are enough
  if (spot?.q === 1 && !spot.moving && !w.fresh && w.last && now - w.last < SLOWLY) return true;
  // two balls on their way are drawn in each frame, and nobody reads a hair of them then
  const slow = spot?.moving ? Math.max(w.slow, 2) : w.slow;
  const begun = performance.now(), gap = w.last ? now - w.last : 0, b = w.ball;
  w.opened ??= calm ? now - SHOW : now;
  const { moves, held } = step(w, now, gap, calm);
  w.last = now; w.W = W; w.H = H;
  const R1 = Math.min(W * 0.4, H * 0.43, 330), R0 = spot ? R1 + (spot.r - R1) * spot.q : R1, [cx, cy] = spot ? wayTo(spot, W, H, R1) : [0, 0], beat = w.turns ? 1 + 0.012 * Math.sin(now * 0.0007) : 1;
  // how near a hand has brought it is gone before the ball is half on its way: there the two pass each other
  const real = spot ? R0 + R1 * (w.zoom * beat - 1) * Math.max(0, 1 - 2 * spot.q) : R0 * w.zoom * beat;
  // a ball that is far off is a large one, seen small: its lines get thin with it. A look that stands on whole dots says `whole`, and gets b.small instead
  const small = spot ? clamp((spot.q - SEEN) / (1 - SEEN), 0, 1) : 0, far = look.whole ? 1 : 1 + (FAR - 1) * small, R = real * far;
  if (w.grip !== R1) { w.grip = R1; part.style.setProperty('--sphere-grip', `${Math.round(R1 * 2.2)}px`); }
  // W and H are the room round the middle of the ball, to its farther sides
  Object.assign(b, { W: (W + 2 * Math.abs(cx)) * far, H: (H + 2 * Math.abs(cy)) * far, cx, cy, R1, small, k: Math.min([2, 1.5, 1.25, 1][w.fresh ? 3 : slow], devicePixelRatio || 1), R, R0: R0 * far, zoom: w.zoom, dim: w.dim, chosen: w.chosen, active: w.active, still: calm, held: held > 0, slow });
  matrix(w);
  const opening = project(w, now, calm);
  tie(w, now, calm);
  const px = Math.round(W * b.k), py = Math.round(H * b.k);
  if (canvas.width !== px) canvas.width = px;
  if (canvas.height !== py) canvas.height = py;
  const g = b.g ??= canvas.getContext('2d');
  b.style ??= getComputedStyle(canvas); b.inks = {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, py); g.setTransform(b.k / far, 0, 0, b.k / far, px / 2 + cx * b.k, py / 2 + cy * b.k); g.globalAlpha = 1;
  // the first frame of a look is a quick one, for a change of look waits for it: less is drawn, and the names come in the next one
  const quick = w.fresh; b.slow = quick ? 3 : slow; w.fresh = w.building = false;
  const more = look.frame?.(part, b, calm, now, () => { hears(canvas, () => fresh(part)); return inksOf(canvas); });
  const waits = !quick && name(w, held > 0);
  pace(w, gap, performance.now() - begun);
  const goes = moves || spot?.moving || opening || (w.tip && !calm && now - w.tip.at < ARC + 50) || more || w.building || quick || waits || (!calm && w.chosen >= 0);
  if (!goes) { w.last = 0; if (w.slow && !held) { w.slow = 0; w.frames = 0; return true; } }
  return goes;
});
/** Put a drawing on a part: { frame(part, ball, still, now) }. Gives back off(). With none the base draws it, or the draw.js of the theme. */
export function wear(part, look) {
  fresh(part);
  // a face can still be on its way: then the names are measured again. The question alone makes the browser work out the page, so it waits until the change is over
  setTimeout(() => { const { fonts } = part.ownerDocument; if (part.isConnected && fonts?.status === 'loading') fonts.ready.then(() => fresh(part)); }, 200);
  return dress(part, look?.frame ? look : OPEN);
}
/** All that hangs on the look is worked out again. */
function fresh(part) { const w = worlds.get(part); if (w) { w.wide.fill(0); w.large = null; w.open = null; w.fresh = true; w.tags.clear(); w.plates.clear(); w.wides.clear(); named(part, 'names')?.replaceChildren(); paint(part); } }

// ---- a place that another part gives the ball: two balls in one stage (sphere-swap.js, which says it with the event `sphereplace`) ----
const spots = new WeakMap(), SEEN = 0.4, FAR = 2.3; // the way to the corner on which the names are gone; how much larger a small ball is drawn, before it is made small
/** The ball in a corner, or on its way there: { q, x, y, r, near, keep, moving }; null: it has the stage for itself. No event.
    q: how far it is on the way, 0 to 1; x, y: the middle of the corner, from the middle of the stage; r: how large it is there; keep: { x, y, wide, tall } of the stage, where no name goes.
    near: which of two ways it takes. Two balls that change their places take one each, and stand beside each other in the middle of it. */
export function place(part, spot) {
  const w = worlds.get(part);
  if (spot) spots.set(part, spot); else spots.delete(part);
  part.style.setProperty('--sphere-in', spot ? clamp((SEEN - spot.q) / SEEN, 0, 1).toFixed(3) : 1);
  if (w) { w.spot = spot; paint(part); }
}
/** Where a ball on its way is, from the middle of the stage: a line to the corner that is bent to one side, and on all of it the ball is inside the stage. */
function wayTo({ q, x, y, r, near = true }, W, H, big) {
  const half = (big + r) / 2 + 4, tall = H > W * 0.9, [long, short, a, c] = tall ? [H, W, y, x] : [W, H, x, y], own = big + (r - big) * q + 2, s = Math.sin(Math.PI * q);
  // in the middle of the way: on the longer side one ball is where the corner is, and the other one beside it
  const first = clamp(a / 2 + half, 0, Math.max(0, long / 2 - half + 4)), goal = near ? first : Math.max(first - 2 * half, half - 4 - long / 2), wide = clamp(c / 2, 0, Math.max(0, short / 2 - half));
  const inside = (v, side) => { const free = Math.max(0, side / 2 - own); return clamp(v, -free, free); }, along = inside(a * q + (goal - a / 2) * s, long), across = inside(c * q + (wide - c / 2) * s, short);
  return tall ? [across, along] : [along, across];
}

// ---- a hand ----
// is a part in view: asked from its first data on, and kept, for the answer can come before the data does
const seen = new WeakMap(), eyes = globalThis.IntersectionObserver && new IntersectionObserver(list => { for (const { target, isIntersecting, intersectionRatio } of list) {
  const w = worlds.get(target), was = w?.inView;
  seen.set(target, isIntersecting);
  if (!w) continue;
  w.inView = isIntersecting; w.most = intersectionRatio >= 0.5;
  if (isIntersecting && !was && !(still(target) && w.drawn)) paint(target);
} }, { threshold: [0, 0.5] });
const heard = new WeakSet(), offPart = part => isOff(part) || !worlds.has(part);
const others = h => [...hands.values()].filter(o => o.part === h.part && o !== h);
/** The point under a finger: the nearest one in front whose round takes the place, 44 px across or more. */
function under(w, e) {
  const box = named(w.part, 'stage').getBoundingClientRect(), { ball: b } = w, X = e.clientX - box.left - box.width / 2 - b.cx, Y = e.clientY - box.top - box.height / 2 - b.cy;
  let best = -1, far = Infinity;
  for (let i = 0; i < w.n; i++) {
    if (b.z[i] < -0.15 || !isIn(w, i)) continue;
    // nothing is chosen: a point with a name wins over a small one that is as near
    const d = Math.hypot(b.x[i] - X, b.y[i] - Y), reach = Math.max(REACH, b.r[i] + 14 + 3 * b.named[i]), by = d - 3 * b.named[i] + (w.chosen >= 0 && !b.near[i] ? 8 : 0);
    if (d <= reach && by < far) { far = by; best = i; }
  }
  return best;
}
function lift(e, tap = true) {
  const h = hands.get(e.pointerId);
  if (!h) return;
  hands.delete(e.pointerId);
  const w = worlds.get(h.part), left = others(h);
  if (!left.length) h.part.removeAttribute('data-down');
  if (!w || !h.part.isConnected) return;
  if (h.moved || left.length || h.many) { if (e.timeStamp - h.at > HELD || left.length || h.many) w.v = [0, 0]; } else if (tap) touch(w, e);
  paint(h.part);
}
/** The ball gets the keys, and no mark of the focus. */
function keys(part) { part.removeAttribute('data-focus'); tapped = true; named(part, 'list').focus({ preventScroll: true }); tapped = false; }
/** A mouse that goes over the ball, with no button: the point under it. */
function hover(part, i) { const w = worlds.get(part); if (!w || w.over === i) return; w.over = i; part.toggleAttribute('data-over', i >= 0); paint(part); }
function touch(w, e) {
  // after a finger the browser sends a mousedown of its own, when the app may have given the focus to something else: so it is given here, before the event
  if (e.pointerType && e.pointerType !== 'mouse') { keys(w.part); w.keyed = e.timeStamp; }
  const i = under(w, e);
  hover(w.part, -1); // what is chosen flies away from under the mouse
  w.v = [0, 0];
  if (i >= 0) { if (i !== w.chosen) ask(w, i, 'hand'); } else if (w.chosen >= 0) back(w, 'hand'); else { w.rest = !w.rest; w.part.toggleAttribute('data-rest', w.rest); paint(w.part); }
}
/** The wheel brings the ball near when the ball has the focus, or with the fingers of a pad: a page that scrolls past changes nothing. */
function wheel(e) {
  const part = partOf(e, PART), w = worlds.get(part);
  if (!w || isOff(part) || !(e.ctrlKey || part.getRootNode().activeElement === named(part, 'list'))) return;
  e.preventDefault();
  w.goal = clamp(w.goal * Math.exp(-e.deltaY * (e.deltaMode ? 33 : 1) * (e.ctrlKey ? 0.008 : 0.0012)), LOW, HIGH);
  paint(part);
}

define(PART, {
  strokes(part) { noThrow(part, '[data-el="grip"]'); },
  sync(part) {
    const stage = named(part, 'stage'), list = named(part, 'list');
    if (!stage || !list) return;
    give(part, 'role', 'group');
    for (const n of ['title', 'note']) if (named(part, n)) give(named(part, n), 'aria-live', 'polite');
    if (heard.has(part)) return;
    heard.add(part);
    stage.addEventListener('wheel', wheel, { passive: false });
    stage.addEventListener('click', () => {}); // WebKit gives a click for a tap beside the round only where an element itself listens for one
    // small data can stand in the markup
    const data = named(part, 'data');
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    sphereplace(e) { const part = partOf(e, PART); if (part) place(part, e.detail); },
    pointerdown(e) {
      const part = partOf(e, PART), grip = part && named(part, 'grip');
      if (!grip || e.target !== grip || e.button || offPart(part)) return;
      const w = worlds.get(part), h = { part, x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, at: e.timeStamp, moved: false, many: false };
      hands.set(e.pointerId, h);
      w.v = [0, 0]; w.flight = null;
      const two = others(h);
      if (two.length) { h.many = true; for (const o of two) o.many = true; w.pinch = { wide: Math.hypot(two[0].x - h.x, two[0].y - h.y) || 1, goal: w.goal }; }
      set(part, 'data-down', '');
      paint(part);
      try { grip.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const h = hands.get(e.pointerId);
      if (!h) { const part = e.pointerType === 'mouse' && !e.buttons && partOf(e, PART); if (part && worlds.get(part)?.arched) hover(part, !offPart(part) && named(part, 'stage')?.contains(e.target) ? under(worlds.get(part), e) : -1); return; }
      if (!e.buttons || !h.part.isConnected || offPart(h.part)) return lift(e, false);
      const w = worlds.get(h.part), dx = e.clientX - h.x, dy = e.clientY - h.y, two = others(h);
      if (!h.moved && Math.hypot(e.clientX - h.fromX, e.clientY - h.fromY) < SLOP) return;
      const gone = Math.max(1, e.timeStamp - h.at), k = 0.0052 / Math.sqrt(w.zoom) / (two.length + 1);
      Object.assign(h, { moved: true, x: e.clientX, y: e.clientY, at: e.timeStamp });
      w.q = norm(times(times(axis(0, 1, 0, dx * k), axis(1, 0, 0, dy * k)), w.q));
      // how fast it goes on: the way of a frame, between this move and the ones before
      const f = 1000 / 60 / gone; w.v = [dx * k * f, dy * k * f].map((v, i) => clamp(v * 0.6 + w.v[i] * 0.4, -0.3, 0.3));
      if (two.length && w.pinch) w.zoom = w.goal = clamp(w.pinch.goal * Math.hypot(two[0].x - h.x, two[0].y - h.y) / w.pinch.wide, LOW, HIGH);
      paint(h.part);
    },
    pointerout(e) { const part = partOf(e, PART); if (part && worlds.get(part)?.over >= 0 && !named(part, 'stage')?.contains(e.relatedTarget)) hover(part, -1); },
    pointerup: e => lift(e),
    pointercancel: e => lift(e, false),
    lostpointercapture: e => lift(e, false),
    // a tap gives the ball the keys, and no mark of the focus
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'stage')?.contains(e.target)) return;
      e.preventDefault();
      if (!(e.timeStamp - worlds.get(part).keyed < 900)) keys(part);
    },
    click(e) {
      const part = partOf(e, PART), w = worlds.get(part), group = e.target.closest?.('button[data-group]'), option = e.target.closest?.('[role="option"]');
      if (!w || isOff(part)) return;
      if (group && part.contains(group)) {
        const g = w.groups.findIndex(g => String(g.id) === group.dataset.group), on = w.off.has(g);
        if (g >= 0 && send(part, { phase: 'group', group: w.groups[g].id, on, by: 'hand' })) { const now = worldOf(part); groups(part, now.groups.flatMap((o, i) => (o.id === w.groups[g].id ? on : !now.off.has(i)) ? [o.id] : [])); }
      } else if (option) ask(w, +option.dataset.id, 'click'); // a screen reader
      else if (e.target === named(part, 'stage')) touch(w, e); // beside the round: free, or a point that came near
    },
    keydown(e) {
      const part = partOf(e, PART), w = worlds.get(part);
      if (!w || e.target !== named(part, 'list') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const { list } = w, at = list.indexOf(w.active), to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at < 0 ? 0 : at - 1, ArrowLeft: at < 0 ? 0 : at - 1, PageDown: at + 10, PageUp: at - 10, Home: 0, End: list.length - 1 }[e.key];
      const had = part.hasAttribute('data-focus');
      set(part, 'data-focus', '');
      if (to !== undefined && list.length) { e.preventDefault(); go(w, list[clamp(to, 0, list.length - 1)]); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (w.active >= 0 && !e.repeat) ask(w, w.active, 'key'); }
      else if (e.key === 'Escape' && w.chosen >= 0) { e.preventDefault(); back(w, 'key'); }
      else if (e.key === '+' || e.key === '-') { w.goal = clamp(w.goal * (e.key === '+' ? 1.25 : 0.8), LOW, HIGH); }
      else if (e.key.length === 1) { // a letter goes to the next name that begins with it
        const next = [...list.slice(at + 1), ...list.slice(0, at + 1)].find(i => w.points[i].name.toLowerCase().startsWith(e.key.toLowerCase()));
        if (next !== undefined) go(w, next);
      }
      if (!had) paint(part);
    },
    // the focus that comes back after a mouse or a finger has no mark, and brings no point to the front
    focusin(e) { const part = partOf(e, PART), w = worlds.get(part); if (!w || e.target !== named(part, 'list') || tapped) return; if (!e.target.matches(':focus-visible')) return paint(part); set(part, 'data-focus', ''); if (w.active < 0 && w.list?.length) go(w, w.list[0]); else paint(part); },
    focusout(e) { const part = partOf(e, PART); if (part && e.target === named(part, 'list')) { part.removeAttribute('data-focus'); paint(part); } },
  },
});
