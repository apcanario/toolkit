// QR code: what a link or a text says, as a code that the camera of a phone reads. The code is made here, in the page: no request, and nobody else sees the text.
// Written from the tables and rules of ISO/IEC 18004 (model 2, bytes). All 20 sizes, four levels and eight masks were compared with another encoder, segno, and three decoders read the drawn component: docs/plans/ar-18/read-42.py. The rule: parts/qr-code.json.
//   import './qr-code.js'; import { mount } from './core.js'; mount(document);
import { define, isControlled, isOff, named, partOf, redrawn, send, set } from './core.js';

const PART = 'qr-code', QUIET = 4; // the free ground round it, in squares: a camera needs it
// for each size from 1 to 20: how many bytes repair a block, and how many blocks there are. More than 20 is too fine for a phone in front of a screen
const REPAIR = {
  L: [[7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28], [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8]],
  M: [[10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16]],
  Q: [[13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30], [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20]],
  H: [[17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28], [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25]],
}, LEVELS = ['L', 'M', 'Q', 'H'], SIGN = { L: 1, M: 0, Q: 3, H: 2 }, LARGEST = 20;
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2]; // 0: the square turns

/** The rows and columns that hold the middle of a small square. */
const middles = v => { if (v === 1) return []; const many = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (many * 2 - 2)) * 2; return [6, ...Array.from({ length: many - 1 }, (_, i) => v * 4 + 10 - step * (many - 2 - i))]; };
const bytesIn = v => { const m = middles(v).length; return Math.floor(((16 * v + 128) * v + 64 - (m && (25 * m - 10) * m - 55) - (v > 6 ? 36 : 0)) / 8); };
const roomIn = (v, level) => bytesIn(v) - REPAIR[level][0][v - 1] * REPAIR[level][1][v - 1];

// counting in a field of 256, for the bytes that repair
const POWER = new Uint8Array(255), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++, x = x << 1 ^ (x > 127 ? 0x11d : 0)) { POWER[i] = x; LOG[x] = i; }
const times = (a, b) => a && b ? POWER[(LOG[a] + LOG[b]) % 255] : 0;
function repairOf(bytes, many) {
  let by = [1];
  for (let i = 0; i < many; i++) by = [...by, 0].map((n, at) => n ^ times(by[at - 1] ?? 0, POWER[i]));
  const rest = [...bytes, ...Array(many).fill(0)];
  for (let i = 0; i < bytes.length; i++) { const first = rest[i]; by.forEach((n, at) => { rest[i + at] ^= times(n, first); }); }
  return rest.slice(bytes.length);
}
/** A number with the bits that protect it. */
const guarded = (value, by, bits) => { let rest = value << bits; for (let i = 31 - Math.clz32(rest); i >= bits; i--) if (rest >> i & 1) rest ^= by << i - bits; return value << bits | rest; };

/** All bytes of a code: the text, what fills it up, and what repairs it, mixed as the camera wants them. */
function bytesOf(text, v, level) {
  const bits = [0, 1, 0, 0], room = roomIn(v, level), add = (n, many) => { for (let i = many - 1; i >= 0; i--) bits.push(n >> i & 1); };
  add(text.length, v < 10 ? 8 : 16);
  for (const byte of text) add(byte, 8);
  add(0, Math.min(4, room * 8 - bits.length)); add(0, -bits.length & 7);
  const data = Array.from({ length: room }, (_, i) => i * 8 < bits.length ? parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2) : (i - bits.length / 8) % 2 ? 0x11 : 0xec);
  const [many, blocks] = REPAIR[level].map(list => list[v - 1]), short = Math.floor(room / blocks), parts = [];
  for (let i = 0, at = 0; i < blocks; i++) { const end = at + short + (i >= blocks - room % blocks ? 1 : 0); parts.push(data.slice(at, end)); at = end; }
  const mixed = lists => Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, i) => lists.map(l => l[i]).filter(n => n !== undefined)).flat();
  return [...mixed(parts), ...mixed(parts.map(p => repairOf(p, many)))];
}

/** How hard a pattern is to read, as the standard counts it: long runs, blocks of one colour, what looks like a corner, and too much of one colour. */
function costOf(rows) {
  const size = rows.length, lines = [...rows, ...rows.map((_, x) => rows.map(row => row[x]))].map(line => line.join(''));
  let cost = 0, dark = 0;
  for (const line of lines) { for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) cost += run.length - 2; cost += [...line.matchAll(/(?=10111010000|00001011101)/g)].length * 40; }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const n = rows[y][x]; dark += n; if (y && x && n === rows[y - 1][x] && n === rows[y][x - 1] && n === rows[y - 1][x - 1]) cost += 3; }
  return cost + Math.floor(Math.abs(dark * 20 / size ** 2 - 10)) * 10;
}

/** The code of a text: `rows` of 0 and 1, 1 is dark. null: the text is too long. least: how much of it may be lost at least, L 7 %, M 15 %, Q 25 %, H 30 %; it gets more where that makes it no larger. mask: 0 to 7, for a test. */
export function codeOf(text, least = 'M', mask) {
  const bytes = new TextEncoder().encode(text), fits = (v, l) => 4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= roomIn(v, l) * 8;
  if (!LEVELS.includes(least)) least = 'M';
  let v = 1; while (v <= LARGEST && !fits(v, least)) v++;
  if (v > LARGEST) return null;
  const level = LEVELS.findLast(l => LEVELS.indexOf(l) >= LEVELS.indexOf(least) && fits(v, l)), size = v * 4 + 17;
  const rows = Array.from({ length: size }, () => Array(size).fill(0)), taken = rows.map(row => row.map(() => false));
  const put = (x, y, dark) => { if (rows[y]?.[x] !== undefined) { rows[y][x] = dark ? 1 : 0; taken[y][x] = true; } };
  const square = (cx, cy, out, light) => { for (let y = -out; y <= out; y++) for (let x = -out; x <= out; x++) put(cx + x, cy + y, !light.includes(Math.max(Math.abs(x), Math.abs(y)))); };
  for (let i = 0; i < size; i++) { put(6, i, i % 2 === 0); put(i, 6, i % 2 === 0); }
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) square(x, y, 4, [2, 4]);
  const mid = middles(v), last = mid.at(-1);
  for (const x of mid) for (const y of mid) if (!(x === 6 && y === 6 || x === 6 && y === last || x === last && y === 6)) square(x, y, 2, [1]);
  // which level and which mask it has, two times; and its size, from 7 on
  const sign = m => { const word = guarded(SIGN[level] << 3 | m, 0x537, 10) ^ 0x5412; for (let i = 0; i < 15; i++) { const dark = word >> i & 1; if (i < 8) { put(8, i < 6 ? i : i + 1, dark); put(size - 1 - i, 8, dark); } else { put(i === 8 ? 7 : 14 - i, 8, dark); put(8, size - 15 + i, dark); } } put(8, size - 8, true); };
  sign(0);
  if (v > 6) { const word = guarded(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, b = Math.floor(i / 3); put(a, b, word >> i & 1); put(b, a, word >> i & 1); } }
  // the bytes, from the right, two columns at a time, up and down in turn
  const all = bytesOf(bytes, v, level), free = [];
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) { if (right === 6) right = 5; for (let i = 0; i < size; i++) for (const x of [right, right - 1]) { const y = up ? size - 1 - i : i; if (!taken[y][x]) free.push([x, y]); } }
  free.forEach(([x, y], i) => { rows[y][x] = all[i >> 3] >> 7 - (i & 7) & 1; });
  const turned = m => { for (const [x, y] of free) if (!MASKS[m](x, y)) rows[y][x] ^= 1; };
  const cost = m => { turned(m); sign(m); const is = costOf(rows); turned(m); return is; };
  const best = mask ?? MASKS.map((_, m) => [cost(m), m]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][1];
  turned(best); sign(best);
  return { rows, version: v, level, mask: best };
}
/** The same as one path of an svg, a square of the code is 1; `box`: its viewBox, with the free ground round it; `count`: how many squares it is wide with that. */
export function pathOf({ rows }) {
  const count = rows.length + 2 * QUIET;
  return { d: rows.map((row, y) => [...row.join('').matchAll(/1+/g)].map(run => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join('')).join(''), box: `${-QUIET} ${-QUIET} ${count} ${count}`, count };
}

const LINES = ['waits', 'old', 'read', 'long'], made = new WeakMap(), watched = new WeakMap();
/** The code of this part, made again only for another text. */
function drawingOf(el, text) {
  const key = `${el.dataset.level ?? ''} ${text}`, was = made.get(el);
  if (was?.key === key) return was.path;
  const code = codeOf(text, el.dataset.level), path = code && pathOf(code);
  made.set(el, { key, path });
  return path;
}
/** An app that changes the address or the level alone gets another code too: core.js does not look at these two. */
function watch(el) {
  if (watched.has(el)) return;
  const seen = new MutationObserver(() => { if (el.isConnected && !isControlled(el)) sync(el); });
  seen.observe(el, { subtree: true, attributeFilter: ['href', 'data-level'] }); watched.set(el, seen);
}
/** What has the focus when the button or the link is away: what took its place, or the part itself. */
function stop(el) {
  const to = ['again', 'link'].map(name => named(el, name)).find(e => e && !e.hidden) ?? el;
  if (to === el) set(el, 'tabindex', -1);
  return to;
}
function sync(el) {
  const [place, code, dots, link, more, again] = ['place', 'code', 'dots', 'link', 'more', 'again'].map(name => named(el, name));
  watch(el);
  const text = el.dataset.text ?? link?.href ?? '', app = LINES.includes(el.dataset.is) ? el.dataset.is : text ? '' : 'waits', path = !app && drawingOf(el, text), is = app || (path ? '' : 'long');
  const at = el.getRootNode().activeElement, hide = (e, off) => e?.toggleAttribute('hidden', off), shut = ['waits', 'old', 'read'].includes(is);
  if (path) { set(code, 'viewBox', path.box); set(dots, 'd', path.d); if (el.style.getPropertyValue('--qr-count') !== String(path.count)) el.style.setProperty('--qr-count', path.count); }
  else dots.removeAttribute('d'); // one that holds no longer is not in the page either
  hide(code, !path); hide(place, false); hide(again, is !== 'old'); hide(link, shut); hide(more, shut);
  for (const line of LINES) hide(named(el, line), line !== is);
  if (at && (at === el || (at === link || at === again) && at.hidden)) { const to = stop(el); if (to !== at) to.focus(); }
}
define(PART, {
  sync,
  gone(el) { watched.get(el)?.disconnect(); watched.delete(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), again = el && e.target.closest('[data-el="again"]');
      if (!again || isOff(again)) return;
      const focused = again === root.activeElement, id = el.id, go = send(el, { again: true }), now = el.isConnected ? el : id ? root.getElementById(id) : null;
      if (go && now?.dataset.is === 'old') set(now, 'data-is', 'waits'); // an app that answered in its listener has taken "old" away
      if (!redrawn(el, again, id, root, focused, stop) && go) sync(el);
    },
    // it takes the focus only in the place of something else, and not from a press on its words later. When another window comes, the browser says focusout too, and the part has it still
    focusout(e, root) { if (e.target.dataset?.part === PART && root.activeElement !== e.target && e.target.getAttribute('tabindex') === '-1') e.target.removeAttribute('tabindex'); },
  },
});
