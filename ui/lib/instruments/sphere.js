// Data sphere: points of a few groups on a ball that a hand turns. A tap brings a point to the front and its links grow out of it; a tap on a free place gives all back.
// The library has the places, the hand, the flight, the names, the list for the keys and a screen reader, and the groups. A look draws the ball on the canvas (wear()): it gets each point in its place, from the back to the front.
// The words come from the app: fill(part, { words }), with WORDS as the English ones. It knows nothing of what a point is.
// How it plays comes from an app of the same person that is not public: the ball that runs on, the flight, the links that grow, the two rings. New here: the list, the arrows, the mark, the groups as buttons, a wheel that needs the focus.
//   import { fill, wear, select } from './instruments/sphere.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { points: [{ id, name, group, size, named }], links: [[a, b, weight, word]], groups: [{ id, name, role }], words });
//   part.addEventListener('partchange', e => { const { phase, id, point } = e.detail; … });   select(part, id), focus(part, id), groups(part, ids): the app itself
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } from '../core.js';
import { drawings, still } from './frames.js';

const PART = 'sphere', TAU = Math.PI * 2, GOLD = 2.39996;
const SLOP = 7, REACH = 22, HELD = 80; // px that a tap may move; px round a point that take a tap; ms after which a finger that rests throws nothing
const NAMES = 8, NEAR = 9, LINKS = 90, STEPS = 14; // names at rest, and beside a chosen point; its links that are drawn; the pieces of one link
const FLIGHT = 2200, HOP = 700, GROW = 1300, AFTER = 22, RING = 3600, SHOW = 3400; // ms: to a chosen point, to one of the arrows, a link, from link to link, a ring, the first show
const LOW = 0.6, HIGH = 3.4, FRONT = [0, 0.06, 1], BINS = 64;
/** The English words, in one place. {name}, {group}, {links}, {word} and {n} are filled in; `links` has one form for each plural of the language. */
export const WORDS = { lang: 'en', point: '{name}, {group}, {links}', link: '{name}, {group}, {word}', note: '{group}, {links}', links: { one: '1 link', other: '{n} links' }, linked: 'Linked to {name}', groups: 'Groups' };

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

// ---- data ----
/** The points, their links and their groups. The same call again with other data: what is chosen stays, when it is still there. */
export function fill(part, { points, links = [], groups: list = [], words = {} }) {
  const was = worlds.get(part), n = points.length, index = new Map(points.map((p, i) => [p.id, i])), groups = list.map(g => ({ ...g }));
  for (const { group } of points) if (!groups.some(g => g.id === group)) groups.push({ id: group, name: String(group) });
  const F = k => new Float32Array(n * k), w = {
    part, points, n, index, groups, words: { ...WORDS, ...words }, at: F(3), size: F(1), late: F(1), degree: F(1), wide: F(1), high: 16, near: new Uint8Array(n), group: Uint8Array.from(points, p => groups.findIndex(g => g.id === p.group)),
    ties: points.map(() => []), off: new Set(groups.flatMap((g, i) => was?.groups[[...was.off].find(o => was.groups[o].id === g.id)] ? [i] : [])),
    q: was?.q ?? norm([0.12, -0.3, 0, 1]), v: [0, 0], zoom: was?.zoom ?? 1, goal: was?.goal ?? 1, back: 1, flight: null, chosen: -1, active: -1, since: 0, dim: 0, opened: was?.opened ?? null, last: 0, W: 0, H: 0, rest: was?.rest ?? false, inView: seen.get(part) ?? false, asked: 0, slow: 0, cost: 0, frames: 0, tied: [], tags: new Map(), sides: new Map(), shown: [],
  };
  for (const [a, b, weight = 1, word = ''] of links) { const i = index.get(a), j = index.get(b); if (i === undefined || j === undefined || i === j) continue; w.ties[i].push({ to: j, weight, word }); w.ties[j].push({ to: i, weight, word }); }
  for (const [i, t] of w.ties.entries()) { t.sort((a, b) => b.weight - a.weight || a.to - b.to); w.degree[i] = t.length; }
  points.forEach((p, i) => { w.size[i] = p.named ? Math.min(6, 1.15 + Math.sqrt(p.size ?? w.degree[i]) * 0.4) : 0.95; });
  w.named = points.flatMap((p, i) => p.named ? [i] : []).sort((a, b) => w.size[b] - w.size[a] || w.degree[b] - w.degree[a] || a - b);
  w.ball = ball(w);
  worlds.set(part, w);
  lay(w);
  dressed(w, was);
  eyes.observe(part);
  if (!lookOf(part)) dress(part, {});
  const kept = was && was.chosen >= 0 ? index.get(was.points[was.chosen].id) : undefined;
  if (was?.chosen >= 0) { w.title = was.title; w.note = was.note; w.back = was.back; w.chosen = 0; if (kept === undefined) unchoose(w); }
  if (kept !== undefined) choose(w, kept, false); else listed(w);
  paint(part);
}
/** The buttons of the groups, one for each. */
function dressed(w, was) {
  const { part } = w, box = named(part, 'groups');
  if (was) named(part, 'names').replaceChildren();
  if (box) {
    give(box, 'role', 'group'); set(box, 'aria-label', w.words.groups);
    box.replaceChildren(...w.groups.map((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.group = g.id; b.dataset.role = g.role ?? i + 1; b.setAttribute('aria-pressed', !w.off.has(i)); b.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: g.name })); return b; }));
  }
}

// ---- the list: the named points, or the chosen one and its links. It is what the ball shows, for the keys and a screen reader ----
const linksOf = (w, i) => said(w.words.links[(w.plural ??= new Intl.PluralRules(w.words.lang)).select(w.degree[i])] ?? w.words.links.other, { n: w.degree[i] });
const wordsOf = (w, i) => ({ name: w.points[i].name, group: w.groups[w.group[i]].name, links: linksOf(w, i) });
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
  list.replaceChildren(...w.list.map(i => { const by = { ...wordsOf(w, i), word: word.get(i) }; return option(i, said(by.word ? words.link : words.point, by)); }));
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
  write(named(w.part, 'title'), w.points[i].name); write(named(w.part, 'note'), said(w.words.note, wordsOf(w, i)));
  if (fly) { flyTo(w, i, FLIGHT); w.goal = w.W < 600 ? clamp(w.goal, 1, 1.15) : Math.max(w.goal, 1.25); }
  listed(w); paint(w.part);
}
function unchoose(w) {
  write(named(w.part, 'title'), w.title); write(named(w.part, 'note'), w.note);
  w.chosen = -1; tied(w); w.goal = w.back; w.part.removeAttribute('data-chosen');
  listed(w); paint(w.part);
}
const ask = (w, i, by) => { if (i === w.chosen) return back(w, by); if (send(w.part, { phase: 'choose', id: w.points[i].id, point: w.points[i], by })) choose(w, i); };
const back = (w, by) => { if (w.chosen >= 0 && send(w.part, { phase: 'back', id: null, point: w.points[w.chosen], by })) unchoose(w); };
/** The arrows go to a point: it comes to the front, and nothing is chosen. */
function go(w, i, long = HOP) { w.active = i; here(w); if (i >= 0) flyTo(w, i, long); paint(w.part); }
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
    g: null, W: 0, H: 0, k: 1, R: 0, zoom: 1, dim: 0, born: 1, slow: 0, still: false, held: false, m: new Float32Array(9), n, x: F(), y: F(), z: F(), r: F(), alpha: F(), group: w.group, groups: w.groups, near: w.near, order: new Uint32Array(n), count: 0, first: 0, chosen: -1, active: -1, links: [], rings: [], sheets: {}, named: Uint8Array.from(w.points, p => +!!p.named), v,
    /** The colours of the look: a custom property as it is on the canvas; the number of the colour of a group, and that colour (--r1 and on); a colour as three numbers. */
    ink: name => o.inks[name] ??= o.style.getPropertyValue(name).trim(), role: g => w.groups[g].role ?? g + 1, hue: g => o.ink(`--r${o.role(g)}`), rgb: name => parts(o.ink(name)), word: colour => { const [a, b, c] = parts(colour); return c << 16 | b << 8 | a; }, map: (...a) => map(w, ...a), make: (id, work) => make(w, id, work),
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
const SIGNS = [[], [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]], [[0, -1.1], [1.1, 0.8], [-1.1, 0.8]], [[0, -1.25], [1.25, 0], [0, 1.25], [-1.25, 0]], [[-0.4, -1.2], [0.4, -1.2], [0.4, -0.4], [1.2, -0.4], [1.2, 0.4], [0.4, 0.4], [0.4, 1.2], [-0.4, 1.2], [-0.4, 0.4], [-1.2, 0.4], [-1.2, -0.4], [-0.4, -0.4]], [[0.55, -0.95], [1.1, 0], [0.55, 0.95], [-0.55, 0.95], [-1.1, 0], [-0.55, -0.95]]];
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
function step(w, now, dt, calm) {
  const held = [...hands.values()].filter(h => h.part === w.part).length;
  if (w.flight) {
    w.flight.at ??= now;
    const t = calm ? 1 : clamp((now - w.flight.at) / w.flight.long, 0, 1);
    w.q = slerp(w.flight.from, w.flight.to, ease(t));
    if (t === 1) w.flight = null;
  } else if (!held && Math.hypot(...w.v) > 2e-5 && !calm) {
    w.q = norm(times(times(axis(0, 1, 0, w.v[0] * dt * 60), axis(1, 0, 0, w.v[1] * dt * 60)), w.q));
    w.v = w.v.map(v => v * 0.955 ** (dt * 60));
  } else if (!held) w.v = [0, 0];
  // it turns by itself: not under a hand, not while the arrows are on it, not after a tap that said so
  w.turns = !calm && !w.rest && !held && !w.part.hasAttribute('data-focus') && w.part.dataset.turn !== 'off';
  if (w.turns && !w.flight) w.q = norm(times(axis(0, 1, 0, (w.chosen < 0 ? 0.05 : 0.012) * dt), w.q));
  w.zoom = calm || Math.abs(w.goal - w.zoom) < 0.002 ? w.goal : w.zoom + (w.goal - w.zoom) * (1 - Math.exp(-dt * 3.2));
  const dim = +(w.chosen >= 0);
  w.dim = calm || Math.abs(dim - w.dim) < 0.01 ? dim : w.dim + (dim - w.dim) * (1 - Math.exp(-dt * 5));
  return { held, moves: !!w.flight || Math.hypot(...w.v) > 2e-5 || w.turns || w.zoom !== w.goal || w.dim !== dim };
}
function project(w, now, calm) {
  const { ball: b, n, at, size, late, group, off } = w, { m, x, y, z, r, alpha, near, named } = b, { R } = b, scale = Math.sqrt(w.zoom), shown = calm ? 1 : (now - w.opened) / SHOW, opening = shown < 1, dim = 1 - 0.86 * w.dim;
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
  return opening;
}
function tie(w, now, calm) {
  const { ball: b } = w, c = w.chosen;
  b.links.length = 0; b.rings.length = 0;
  if (c < 0) return;
  w.since ??= now;
  const age = calm ? Infinity : now - w.since, place = i => [...b.turn(w.at[3 * i], w.at[3 * i + 1], w.at[3 * i + 2])], from = place(c);
  w.tied.slice(0, [LINKS, 60, 40, 28][w.slow]).forEach((t, j) => { const grown = out(clamp((age - j * AFTER) / GROW, 0, 1)); if (grown > 0) b.links.push({ i: t.to, weight: t.weight, group: w.group[t.to], grown, from, to: place(t.to) }); });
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
  for (const t of tags) t.remove();
}
function name(w) {
  const { ball: b, part } = w, box = named(part, 'names'), { W, H } = b, must = new Set([w.chosen, part.hasAttribute('data-focus') ? w.active : -1]);
  if (!box) return;
  for (const i of must) if (i < 0 || b.z[i] < -0.05) must.delete(i);
  const list = [...must], most = w.chosen < 0 ? NAMES : NEAR + 1;
  if (b.born === 1) for (const i of w.chosen < 0 ? w.named : w.firsts) { if (list.length >= most + 14) break; if (isIn(w, i) && b.z[i] > (w.chosen < 0 ? 0.3 : 0.05) && !must.has(i)) list.push(i); }
  measure(w, list);
  const placed = [], high = w.high;
  for (const i of list) {
    if (placed.length >= most && !must.has(i)) break;
    const X = W / 2 + b.x[i], Y = H / 2 + b.y[i], r = b.r[i] + (i === w.chosen ? 15 : 6), own = i === w.chosen && w.large, wide = own ? own.wide : w.wide[i], tall = own ? own.high : high, sides = [X + r, X - r - wide];
    if (w.sides.get(i) === 1) sides.reverse();
    let to = sides.find(x => x >= 4 && x + wide <= W - 4), y = Y - tall / 2;
    if (must.has(i)) { to ??= clamp(sides[0], 4, W - 4 - wide); y = clamp(y, 2, H - tall - 2); } else if (y < 2 || y > H - tall - 2) to = undefined;
    if (to === undefined || placed.some(p => to < p.x + p.wide + 6 && to + wide + 6 > p.x && y < p.y + Math.max(15, p.tall) && p.y < y + Math.max(15, tall))) continue;
    w.sides.set(i, +(to < X));
    placed.push({ i, x: to, y, wide, tall });
  }
  for (const [i, tag] of w.tags) if (!placed.some(p => p.i === i)) { tag.remove(); w.tags.delete(i); }
  for (const { i, x, y } of placed) {
    let tag = w.tags.get(i);
    if (!tag) { tag = document.createElement('span'); tag.textContent = w.points[i].name; tag.dataset.id = i; tag.dataset.role = b.role(w.group[i]); w.tags.set(i, tag); box.append(tag); }
    tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    tag.toggleAttribute('data-chosen', i === w.chosen);
  }
  const mark = named(part, 'mark'), on = part.hasAttribute('data-focus') && w.active >= 0;
  if (mark) { mark.toggleAttribute('data-on', on); if (on) mark.style.transform = `translate(${(W / 2 + b.x[w.active]).toFixed(1)}px,${(H / 2 + b.y[w.active]).toFixed(1)}px)`; }
}
/** Less is drawn when frames come late, and all of it again when there is time or the ball is at rest. */
function pace(w, gap, cost) {
  if (!gap || gap > 200) return;
  w.cost += (Math.max(cost, gap > 24 ? gap * 0.7 : 0) - w.cost) * 0.12;
  if (++w.frames < 14) return;
  if (w.cost > 13 && w.slow < 3) { w.slow++; w.frames = 0; w.cost = 9; } else if (w.cost < 4.5 && w.slow && w.frames > 240) { w.slow--; w.frames = 0; w.cost = 9; }
}
const { paint, wear: dress, lookOf } = drawings((part, on, now) => {
  const w = worlds.get(part), stage = named(part, 'stage'), canvas = named(part, 'ball');
  if (!w || !stage || !canvas) return false;
  // out of view it is not even asked for its size: a page that leaves such a tile out would keep half of the old styles in it
  // With less motion the ball is one still picture. It does not wait for the observer: it is drawn when it has its data, its look and its size, in view or not, but not in a tile that the page leaves out
  const calm = still(part), W = (w.inView || (calm && part.checkVisibility?.({ contentVisibilityAuto: true }))) && stage.clientWidth, H = W && stage.clientHeight;
  // Safari can say late that a tile came into view: when nothing moves on the page it makes no frame, and the answer waits for one. So it is asked again, for a second
  if (!W || !H) { w.last = 0; if (++w.asked < 60) return true; w.asked = 0; return false; }
  w.asked = 0;
  const begun = performance.now(), gap = w.last ? now - w.last : 0, b = w.ball;
  w.opened ??= calm ? now - SHOW : now;
  const { moves, held } = step(w, now, Math.min(gap, 50) / 1000, calm);
  w.last = now; w.W = W;
  const R0 = Math.min(W * 0.4, H * 0.43, 330), beat = w.turns ? 1 + 0.012 * Math.sin(now * 0.0007) : 1;
  if (w.grip !== R0) { w.grip = R0; part.style.setProperty('--sphere-grip', `${Math.round(R0 * 2.2)}px`); }
  Object.assign(b, { W, H, k: Math.min([2, 1.5, 1.25, 1][w.fresh ? 3 : w.slow], devicePixelRatio || 1), R: R0 * w.zoom * beat, R0, zoom: w.zoom, dim: w.dim, chosen: w.chosen, active: w.active, still: calm, held: held > 0, slow: w.slow });
  matrix(w);
  const opening = project(w, now, calm);
  tie(w, now, calm);
  const px = Math.round(W * b.k), py = Math.round(H * b.k);
  if (canvas.width !== px) canvas.width = px;
  if (canvas.height !== py) canvas.height = py;
  const g = b.g ??= canvas.getContext('2d');
  b.style ??= getComputedStyle(canvas); b.inks = {};
  g.setTransform(b.k, 0, 0, b.k, px / 2, py / 2); g.clearRect(-W, -H, 2 * W, 2 * H); g.globalAlpha = 1;
  // the first frame of a look is a quick one, for a change of look waits for it: less is drawn, and the names come in the next one
  const quick = w.fresh; b.slow = quick ? 3 : w.slow; w.fresh = w.building = false;
  const more = on.look.frame?.(part, b, calm, now);
  if (!quick) name(w);
  pace(w, gap, performance.now() - begun);
  const goes = moves || opening || more || w.building || quick || (!calm && w.chosen >= 0);
  if (!goes) { w.last = 0; if (w.slow && !held) { w.slow = 0; w.frames = 0; return true; } }
  return goes;
});
/** Put the drawing of a look on a part: { frame(part, ball, still, now) }. Gives back off(). */
export function wear(part, look) {
  const w = worlds.get(part), fresh = () => { if (w) { w.wide.fill(0); w.large = null; w.fresh = true; w.tags.clear(); named(part, 'names')?.replaceChildren(); paint(part); } };
  fresh();
  // a face can still be on its way: then the names are measured again. The question alone makes the browser work out the page, so it waits until the change is over
  setTimeout(() => { const { fonts } = part.ownerDocument; if (part.isConnected && fonts?.status === 'loading') fonts.ready.then(fresh); }, 200);
  return dress(part, look);
}

// ---- a hand ----
// is a part in view: asked from its first data on, and kept, for the answer can come before the data does
const seen = new WeakMap(), eyes = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) { const w = worlds.get(target); seen.set(target, isIntersecting); if (w) { w.inView = isIntersecting; if (isIntersecting) paint(target); } } });
const heard = new WeakSet(), offPart = part => isOff(part) || !worlds.has(part);
const others = h => [...hands.values()].filter(o => o.part === h.part && o !== h);
/** The point under a finger: the nearest one in front whose round takes the place, 44 px across or more. */
function under(w, e) {
  const box = named(w.part, 'stage').getBoundingClientRect(), { ball: b } = w, X = e.clientX - box.left - box.width / 2, Y = e.clientY - box.top - box.height / 2;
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
function touch(w, e) {
  const i = under(w, e);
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
  sync(part) {
    const stage = named(part, 'stage'), list = named(part, 'list');
    if (!stage || !list) return;
    give(part, 'role', 'group');
    for (const n of ['title', 'note']) if (named(part, n)) give(named(part, n), 'aria-live', 'polite');
    if (heard.has(part)) return;
    heard.add(part);
    stage.addEventListener('wheel', wheel, { passive: false });
    // small data can stand in the markup
    const data = named(part, 'data');
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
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
      if (!h) return;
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
    pointerup: e => lift(e),
    pointercancel: e => lift(e, false),
    lostpointercapture: e => lift(e, false),
    // a tap gives the ball the keys, and no mark of the focus
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'stage')?.contains(e.target)) return;
      e.preventDefault();
      part.removeAttribute('data-focus');
      tapped = true; named(part, 'list').focus({ preventScroll: true }); tapped = false;
    },
    click(e) {
      const part = partOf(e, PART), w = worlds.get(part), group = e.target.closest?.('button[data-group]'), option = e.target.closest?.('[role="option"]');
      if (!w || isOff(part)) return;
      if (group && part.contains(group)) {
        const g = w.groups.findIndex(g => String(g.id) === group.dataset.group), on = w.off.has(g);
        if (g >= 0 && send(part, { phase: 'group', group: w.groups[g].id, on, by: 'hand' })) groups(part, w.groups.flatMap((o, i) => (i === g ? on : !w.off.has(i)) ? [o.id] : []));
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
    focusin(e) { const part = partOf(e, PART), w = worlds.get(part); if (!w || e.target !== named(part, 'list') || tapped) return; set(part, 'data-focus', ''); if (w.active < 0 && w.list?.length) go(w, w.list[0]); else paint(part); },
    focusout(e) { const part = partOf(e, PART); if (part && e.target === named(part, 'list')) { part.removeAttribute('data-focus'); paint(part); } },
  },
});
