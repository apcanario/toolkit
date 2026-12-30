// Pixels for front-check.mjs: a PNG of the browser to RGBA, and what a person can see in it.
import { inflateSync } from 'node:zlib';

/** An 8-bit RGB or RGBA PNG with no interlace, which is what the browser writes. */
export function decode(png) {
  let at = 8, w = 0, h = 0, n = 0;
  const parts = [];
  while (at < png.length) {
    const size = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), data = png.subarray(at + 8, at + 8 + size);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); n = { 2: 3, 6: 4 }[data[9]]; if (data[8] !== 8 || !n || data[12]) throw new Error('a PNG that this file does not read'); }
    if (type === 'IDAT') parts.push(data);
    at += size + 12;
  }
  const raw = inflateSync(Buffer.concat(parts)), line = w * n, px = new Uint8Array(line * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (line + 1)], from = y * (line + 1) + 1, to = y * line;
    // one loop for each filter: a picture has a million of these, and most lines have the first two
    if (filter === 0 || filter === 2 && !y) px.set(raw.subarray(from, from + line), to);
    else if (filter === 1) { px.set(raw.subarray(from, from + n), to); for (let i = n; i < line; i++) px[to + i] = raw[from + i] + px[to + i - n]; }
    else if (filter === 2) for (let i = 0; i < line; i++) px[to + i] = raw[from + i] + px[to + i - line];
    else for (let i = 0; i < line; i++) {
      const a = i >= n ? px[to + i - n] : 0, b = y ? px[to + i - line] : 0, c = i >= n && y ? px[to + i - line - n] : 0;
      let add = 0;
      if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[to + i] = raw[from + i] + add;
    }
  }
  return { w, h, n, px };
}
/** A piece of a picture, as if the browser had taken it alone. */
export function cut({ w: wide, h: high, n, px }, x, y, w, h) {
  if (!x && !y && w === wide && h === high) return { w, h, n, px };
  const out = new Uint8Array(w * h * n);
  for (let i = 0; i < h; i++) out.set(px.subarray(((y + i) * wide + x) * n, ((y + i) * wide + x + w) * n), i * w * n);
  return { w, h, n, px: out };
}

const LINEAR = Float64Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
export const light = ([r, g, b]) => 0.2126 * LINEAR[r] + 0.7152 * LINEAR[g] + 0.0722 * LINEAR[b];
export const ratio = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const at = ({ w, n, px }, x, y) => { const i = (y * w + x) * n; return [px[i], px[i + 1], px[i + 2]]; };

// a rectangle in the picture, whole pixels, cut at its edge
const span = (img, r, inset = 0) => ({ x0: Math.max(0, Math.round(r.x + inset)), y0: Math.max(0, Math.round(r.y + inset)), x1: Math.min(img.w, Math.round(r.x + r.w - inset)), y1: Math.min(img.h, Math.round(r.y + r.h - inset)) });
const inside = (r, x, y) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h;

/** How many pixels of `r` have another colour in the two pictures: more than 8 of 255 in one channel. */
export function changed(a, b, r, steps = 8) {
  const { x0, y0, x1, y1 } = span(a, r);
  let count = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = at(a, x, y), q = at(b, x, y); if (Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) > steps) count++; }
  return count;
}
/** How many pixels differ with no colour: the light of the two is 40 of 255 apart. */
export function greyed(a, b) {
  let count = 0;
  const grey = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b, w = Math.min(a.w, b.w), h = Math.min(a.h, b.h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.abs(grey(at(a, x, y)) - grey(at(b, x, y))) > 40) count++;
  return count;
}
/** Which way a small drawing points beside another picture of it: 'mirrored', 'same', or null when it looks the same from both sides. A pixel or two to the side do not count. */
export function turned(a, b) {
  const w = Math.min(a.w, b.w), h = Math.min(a.h, b.h), least = to => Math.min(...[-2, -1, 0, 1, 2].map(by => {
    let count = 0;
    for (let y = 0; y < h; y++) for (let x = 3; x < w - 3; x++) { const p = at(a, x, y), q = at(b, to(x) + by, y); if (Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) > 60) count++; }
    return count;
  }));
  const same = least(x => x), mirrored = least(x => b.w - 1 - x);
  return Math.abs(same - mirrored) < 6 ? null : same < mirrored ? 'same' : 'mirrored';
}
/** The contrast that `area` pixels of the change have or pass: a mark that came. */
export function change(a, b, r, area) {
  const { x0, y0, x1, y1 } = span(a, r), found = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) found.push(ratio(at(a, x, y), at(b, x, y)));
  return found.sort((p, q) => q - p)[area - 1] ?? 1;
}
/** Words: `bars` has the ink of the words as a bar in the middle of the line, `bare` has what is behind. The worst tenth of the points counts. Null: no pixel. */
export function ink(bars, bare, r) {
  const { x0, y0, x1, y1 } = span(bars, { x: r.x + 1, w: r.w - 2, y: r.y + r.h * .4, h: Math.max(1, r.h * .2) }), found = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) found.push(ratio(at(bars, x, y), at(bare, x, y)));
  return found.length ? found.sort((p, q) => p - q)[Math.floor(found.length / 10)] : null;
}
/** Words that are cut out of a background, `without` is the place with none: along the line, the strongest twentieth of each piece of one em; the worst piece counts. */
export function cutInk(img, without, r, em) {
  const { x0, y0, x1, y1 } = span(img, r), pieces = Math.max(1, Math.floor((x1 - x0) / em)), wide = (x1 - x0) / pieces, found = [];
  for (let n = 0; n < pieces; n++) found.push(change(img, without, { x: x0 + n * wide, y: y0, w: wide, h: y1 - y0 }, Math.max(1, Math.round(wide * (y1 - y0) / 20))));
  return Math.min(...found);
}
/** A drawing in `r`, not under `words`: the contrast that `area` pixels have against the colour that is there most. */
export function mark(img, r, words, area, inset = 0) {
  const { x0, y0, x1, y1 } = span(img, r, inset), bins = new Map(), list = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (words.some(w => inside(w, x, y))) continue;
    const c = at(img, x, y), key = (c[0] >> 4) << 8 | (c[1] >> 4) << 4 | c[2] >> 4, bin = bins.get(key) ?? [0, c];
    bin[0]++; bins.set(key, bin); list.push(c);
  }
  const most = [...bins.values()].sort((a, b) => b[0] - a[0])[0];
  return most ? list.map(c => ratio(c, most[1])).sort((a, b) => b - a)[area - 1] ?? 1 : 1;
}
/** The edge of a box: along the middle of each side, the largest contrast between the point outside and the first pixels inside. The best side counts: a field with one line at its foot has an edge. */
export function edge(img, r) {
  const { x0, y0, x1, y1 } = span(img, r), sides = [];
  const get = (x, y) => at(img, Math.min(img.w - 1, Math.max(0, x)), Math.min(img.h - 1, Math.max(0, y)));
  for (const [n, point] of [[x1 - x0, (i, d) => [x0 + i, y0 + d]], [x1 - x0, (i, d) => [x0 + i, y1 - 1 - d]], [y1 - y0, (i, d) => [x0 + d, y0 + i]], [y1 - y0, (i, d) => [x1 - 1 - d, y0 + i]]]) {
    const found = [];
    for (let i = Math.round(n * .2); i < n * .8; i++) {
      const line = [-3, -1, 0, 1, 2, 3, 4, 5].map(d => get(...point(i, d)));
      // each step is measured against what is outside, and an edge line against what is inside too
      found.push(Math.max(...line.map(c => ratio(c, line[0])), ...line.slice(1, 6).map(c => ratio(c, line.at(-1)))));
    }
    sides.push(found.sort((a, b) => a - b)[found.length >> 1] ?? 1);
  }
  return Math.max(...sides);
}
/** The focus paints a line in the letters of a word: `img` and `was` are the page with no words, with the focus and without it. How many pixels of `r` stand out from what is 5 px beside them in `r`, and did not before.
    A ground that comes behind the whole word, also one with a slow gradient, has no line in it: 0. */
export function crossed(img, was, r) {
  const { x0, y0, x1, y1 } = span(img, r);
  const line = (of, x, y) => [[5, 0], [-5, 0], [0, 5], [0, -5]].some(([a, b]) => x + a >= x0 && x + a < x1 && y + b >= y0 && y + b < y1 && ratio(at(of, x, y), at(of, x + a, y + b)) >= 1.5);
  let count = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (line(img, x, y) && !line(was, x, y)) count++;
  return count;
}

/** What a drawing paints in `r`: the pixels that are other ones without it, and the box of all but the last hundredth at each side, which is only the round of an edge far away. `faint`: a person sees it as the ground. */
export function drawnAt(img, without, r) {
  const own = [], { w, h, n, px } = img, cols = new Uint32Array(w), rows = new Uint32Array(h), { x0, y0, x1, y1 } = span(img, r);
  let clear = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * w + x) * n;
    if (!differs(px, without.px, i, 8)) continue;
    own.push(i); cols[x]++; rows[y]++;
    if (ratio([px[i], px[i + 1], px[i + 2]], [without.px[i], without.px[i + 1], without.px[i + 2]]) >= SEEN || differs(px, without.px, i, HUE)) clear++;
  }
  const ends = list => { const few = own.length / 100; let a = 0, b = list.length - 1; for (let sum = list[a]; sum <= few; sum += list[++a]); for (let sum = list[b]; sum <= few; sum += list[--b]); return [a, b - a + 1]; };
  if (!own.length) return { own, box: null };
  const [x, wide] = ends(cols), [y, high] = ends(rows);
  return { own, box: { x, y, w: wide, h: high }, faint: clear < own.length / 10 };
}
const SEEN = 1.25, HUE = 72; // a purple on a blue that is as light is seen too
const differs = (a, b, i, by) => Math.abs(a[i] - b[i]) > by || Math.abs(a[i + 1] - b[i + 1]) > by || Math.abs(a[i + 2] - b[i + 2]) > by;
/** The share of these pixels that another picture has in another colour. */
export const share = (own, img, now) => { let n = 0; for (const i of own) if (differs(img.px, now.px, i, 8)) n++; return n / own.length; };
