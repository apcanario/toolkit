// The posters of rstr. A sheet is cut in three, and chance draws each strip from another poster: any head stands on any middle on any foot, for all have
// one width at the two cuts. A seed deals all of it: the same seed, the same pixels.
//   start(root)                draws each [data-print] in the root, and again when its value or the seed changes. Gives back stop()
//   The seed is in `data-seed` ("0C4F-2A19", or without the line) on the host of the root, on an element round the part, or on the part. With none, start() throws one: stop.seed says which.
// It reads state and never writes it. ui/gallery/front_still.mjs puts one throw (STILL) in the markup, for a page with no script.
// From github.com/apcanario/rstr at 652497f: the palettes src/data/palettes/, the lock that keeps a part of a poster src/app/App.tsx:1135, soft to wild src/engine/energy.ts:1, a seed for each design src/engine/rng.ts:5.
import { rng, shuffle } from './random.js';
import { LETTERS } from './letters.js';

/** The seed of the throw that is in the markup. */
export const STILL = 0x0C4F2A19;
/** ground, ink, second, third */
export const INKS = {
  cobalt: ['#F2EFE8', '#161616', '#1B3FAB', '#E4002B'], signal: ['#E4002B', '#FFFFFF', '#161616', '#FFD400'], yellow: ['#F6C700', '#141414', '#E4002B', '#F7F4EE'], pine: ['#0F5B46', '#F2EFE8', '#F6C700', '#7FD1B9'],
  magenta: ['#F4EEEA', '#1A1416', '#D6006F', '#F6C700'], hazard: ['#E8FF00', '#0A0A0A', '#FF3B00', '#00B3FF'], alarm: ['#FF3B00', '#0A0A0A', '#F2F2F0', '#FFD400'], klein: ['#1F3BFF', '#F2F2F0', '#E8FF00', '#0A0A0A'],
  riot: ['#FFD6E8', '#0A0A0A', '#FF0F7B', '#00D1C1'], arcade: ['#1B1B3A', '#F3EAD8', '#FF6B35', '#39D0C0'], lagoon: ['#D9F2EE', '#102A2E', '#FF6F59', '#2B59C3'], citrus: ['#FFD23F', '#141414', '#3A36DB', '#FF4F4F'],
  kraft: ['#D9C7A3', '#1A1714', '#B92A1A', '#2B4C7E'], lilac: ['#7B2FF7', '#FFFFFF', '#FF7A59', '#19161F'], night: ['#141414', '#F7F4EE', '#F6C700', '#FF3B3B'], teal: ['#0B4650', '#F1EEE6', '#FF6B1A', '#3FB6C2'],
};
const LOUD = { cobalt: 'klein', magenta: 'citrus', night: 'signal', lagoon: 'hazard', kraft: 'yellow', arcade: 'alarm' };
const PALS = Object.keys(INKS), FAT = ['swiss', 'block', 'tall', 'wide'], THIN = ['serif', 'mono'];

// ---- The figures. A strip is 200 by 100 and more at both sides. [the ink, the second colour, more in the ink]
const HEAD = [
  ['M0 100A100 100 0 0 1 200 100Z', 'M62 100A38 38 0 0 1 138 100Z'], ['M0 100L100 0L200 100Z', 'M50 100L100 50L150 100Z'], ['M0 100V67H33V33H67V0H133V33H167V67H200V100Z', 'M80 40H120V100H80Z'],
  ['M0 100V50A50 50 0 0 1 100 50A50 50 0 0 1 200 50V100Z', 'M28 52a22 22 0 1 0 44 0a22 22 0 1 0-44 0M128 52a22 22 0 1 0 44 0a22 22 0 1 0-44 0'], ['M0 100V4L50 54L100 4L150 54L200 4V100Z', 'M0 76H200V100H0Z'],
  ['M100 100L0 100L8 56ZM100 100L30 24L64 6ZM100 100L136 6L170 24ZM100 100L192 56L200 100Z', 'M100 100L8 56L30 24ZM100 100L64 6L136 6ZM100 100L170 24L192 56Z'], ['M0 100L200 0V100Z', 'M100 100L200 50V100Z'],
  ['M0 100V0C110 0 200 44 200 100Z', 'M0 100V46C60 46 104 70 104 100Z'], ['M0 100V60H40V100ZM40 100V22H80V100ZM120 100V40H160V100Z', 'M80 100V0H120V100ZM160 100V70H200V100Z'],
  ['M0 100V58H112V0H172V58H200V100Z', 'M22 28a26 26 0 1 0 52 0a26 26 0 1 0-52 0M130 18H154V42H130Z'], ['M0 100V0C8 48 48 66 100 66C152 66 192 48 200 0V100Z', 'M74 28a26 26 0 1 0 52 0a26 26 0 1 0-52 0'],
], BELLY = [
  ['M0 0H200V100H0Z', 'M66 50a34 34 0 1 0 68 0a34 34 0 1 0-68 0'], ['M0 0H200L128 50L200 100H0L72 50Z', 'M0 0L72 50L0 100ZM200 0L128 50L200 100Z'], ['M0 0H40V100H0ZM80 0H120V100H80ZM160 0H200V100H160Z', 'M40 0H80V100H40ZM120 0H160V100H120Z'],
  ['M0 0H200C262 18 262 82 200 100H0C-62 82-62 18 0 0Z', 'M-46 40H246V60H-46Z'], ['M0 0H200L160 25L200 50L160 75L200 100H0L40 75L0 50L40 25Z', 'M84 0H116V100H84Z'],
  ['M0 0H50V50H0ZM100 0H150V50H100ZM50 50H100V100H50ZM150 50H200V100H150Z', 'M50 0H100V50H50ZM150 0H200V50H150ZM0 50H50V100H0ZM100 50H150V100H100Z'], ['M0 0H200L262 50L200 100H0L62 50Z', 'M0 0H60L122 50L60 100H0L62 50Z'],
  ['M0 0H200V15H0ZM0 28H200V43H0ZM0 57H200V72H0ZM0 85H200V100H0Z', 'M84 0H116V100H84Z'], ['M0 0H200V100H0Z', 'M14 50Q100-26 186 50Q100 126 14 50Z', 'M78 50a22 22 0 1 0 44 0a22 22 0 1 0-44 0'],
  ['M0 0H200L0 100Z', 'M200 0V100H0Z'], ['M0 0H200A60 60 0 0 0 200 100H0A60 60 0 0 0 0 0Z', 'M100 8L142 50L100 92L58 50Z'],
], FOOT = [
  ['M0 0A100 100 0 0 0 200 0Z', 'M62 0A38 38 0 0 0 138 0Z'], ['M0 0H200L100 100Z', 'M50 0H150L100 50Z'], ['M0 0H200V100H140V34H60V100H0Z', 'M76 74a24 24 0 1 0 48 0a24 24 0 1 0-48 0'], ['M0 0H200V33H167V67H133V100H67V67H33V33H0Z', 'M80 0H120V60H80Z'],
  ['M0 0H200V48H0Z', 'M8 62a38 38 0 1 0 76 0a38 38 0 1 0-76 0M116 62a38 38 0 1 0 76 0a38 38 0 1 0-76 0'], ['M0 0H40V44H0ZM40 0H80V92H40ZM120 0H160V62H120Z', 'M80 0H120V76H80ZM160 0H200V30H160Z'], ['M0 0H200V26H158V66H200V100H0V66H42V26H0Z', 'M0 82H200V100H0Z'],
  ['M100 0L0 0L8 44ZM100 0L30 76L64 94ZM100 0L136 94L170 76ZM100 0L192 44L200 0Z', 'M100 0L8 44L30 76ZM100 0L64 94L136 94ZM100 0L170 76L192 44Z'], ['M0 0H200V100H152V72A52 52 0 0 0 48 72V100H0Z', 'M68 100V74A32 32 0 0 1 132 74V100Z'],
  ['M0 0H200V30H0Z', 'M-300 44Q-275 26-250 44T-200 44T-150 44T-100 44T-50 44T0 44T50 44T100 44T150 44T200 44T250 44T300 44T350 44T400 44T450 44T500 44V100H-300Z'], ['M0 0H200C200 60 158 100 100 100V44H0Z', 'M0 44H100V100C44 100 0 78 0 44Z'],
];
const DECKS = [HEAD, BELLY, FOOT], MANY = 11 * 11 * 11;

// ---- Chance
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), near = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 90; };
const mix = (seed, text) => { let h = seed ^ 0x9E3779B9; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h ^ (h >>> 15); };
export const read = text => /^#?[0-9a-f]{1,4}-?[0-9a-f]{0,4}$/i.test(text ?? '') ? parseInt(text.replace(/[#-]/g, ''), 16) >>> 0 : null;
export const said = seed => (seed >>> 0).toString(16).toUpperCase().padStart(8, '0').replace(/^(....)/, '$1-');
const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
/** Three palettes for the three strips: two that meet never have one ground, or the cut is not seen. A ground of `not` neither. */
function inks(r, not = []) {
  const out = [];
  while (out.length < 3) { const i = out.length, p = PALS[Math.floor(r.next() * PALS.length)]; if (![out[i - 1], not[i - 1], not[i + 1]].some(q => q && near(INKS[q][0], INKS[p][0]))) out.push(p); }
  return out;
}
const orders = {};
/** The strips of poster number n. The number says which head, middle and foot of the shuffled stacks, so no two of the 1331 numbers are the same poster, and no part has to know what another one has. */
export function strips(seed, n, not) {
  const order = (orders.seed === seed ? orders : Object.assign(orders, { seed, of: DECKS.map((d, i) => shuffle(rng(mix(seed, `deck${i}`)), d.map((_, k) => k))) })).of;
  const a = n % 11, b = Math.floor(n / 11) % 11, c = Math.floor(n / 121) % 11, at = [a, (a + b) % 11, (a + 2 * b + c) % 11], r = rng(mix(seed, `strips${n}`)), pal = inks(r, not);
  return at.map((k, i) => ({ i, shape: DECKS[i][order[i][k]], pal: pal[i], field: Math.floor(r.next() * 7), slip: r.next() * 2 - 1 }));
}
/** Three voices for a word: one thin one at the most, for two do not hold it. */
const voices = r => { const fat = shuffle(r, [...FAT]), three = [...fat.slice(0, 2), r.next() < .6 ? THIN[Math.floor(r.next() * 2)] : fat[2]]; return shuffle(r, three); };

// ---- Drawing. Each strip is an svg of its own, as wide as its window: 100 units are its height.
const full = c => `<path d="M-900 50H1100" stroke="${c}" stroke-width="100"/>`, area = (d, c) => `<path d="${d}" fill="${c}"/>`;
const FIELD = [() => '', () => '', c => `<path d="M-900 20H1100M-900 50H1100M-900 80H1100" stroke="${c}" stroke-width="4"/>`, c => `<path d="M-900 50H-70" stroke="${c}" stroke-width="100"/>`,
  c => `<path d="M-900 50H1100" stroke="${c}" stroke-width="100" stroke-dasharray="13 21" transform="translate(50) skewX(-45)"/>`, c => `<path d="M230 100L330 0H1100V100Z" fill="${c}"/>`, c => `<path d="M-900 50H1100" stroke="${c}" stroke-width="100" stroke-dasharray="5 17"/>`];
function figure(s, { pal = s.pal, plain = false, by = 0, ground = true } = {}) {
  const [g, a, b, c] = INKS[pal], [d, e, f] = s.shape, inside = area(d, a) + area(e, b) + (f ? area(f, a) : '');
  return (ground ? full(g) : '') + (plain ? '' : FIELD[s.field](c)) + (by ? `<g transform="translate(${Math.round(by)})">${inside}</g>` : inside);
}
/** A pole of many strips: one head, bellies, one foot. */
function pole(seed, n, many) {
  const out = [], r = rng(mix(seed, `pole${n}`));
  for (let i = 0; i < many; i++) { let s, g = 0; do s = strips(seed, n + i)[i === 0 ? 0 : i === many - 1 ? 2 : 1]; while (out.length && near(INKS[out.at(-1).pal][0], INKS[s.pal][0]) && g++ < 1); if (out.length && near(INKS[out.at(-1).pal][0], INKS[s.pal][0])) { let pal; do pal = PALS[Math.floor(r.next() * PALS.length)]; while (near(INKS[out.at(-1).pal][0], INKS[pal][0])); s = { ...s, pal }; } out.push(s); }
  return out;
}
const strip = (inside, box = '0 0 200 100', more = '') => `<svg viewBox="${box}"${more} aria-hidden="true">${inside}</svg>`;
/** A strip whose paper is its `color`: the CSS paints it as the background, so a poster has one path less in each strip. */
const paper = (s, inside, pal = s.pal) => strip(inside, undefined, ` color="${INKS[pal][0]}"`);
const poster = set => set.map(s => paper(s, figure(s, { ground: false }))).join('');
/** Three strips for a round thing. A red or a blue bar across a disc is the sign of a railway, so the middle one has another paper then. */
function round([a, b, c]) {
  const pal = !['signal', 'alarm', 'klein'].includes(b.pal) ? b.pal : ['yellow', 'lilac', 'pine', 'hazard'].find(p => ![a, c].some(s => near(INKS[s.pal][0], INKS[p][0])));
  return [a, { ...b, pal }, c];
}
/** With ink, and before it has any: the parts of a state. The CSS rolls from one to the other. */
const line = s => `<path class="dry" d="${s.shape.slice(0, 2).join('')}"/>`, both = set => set.map(s => strip(`<g class="wet">${figure(s)}</g>${line(s)}`, undefined, ' class="two"')).join('');
/** Only the sheet before it has ink. */
const dry = set => set.map(s => strip(line(s), undefined, ' class="two"')).join('');
/** Calm to wild. 0: one whole poster in its own colours. Then each strip has its own, they slip apart, and at the end they are cut again. */
function energy(set, other, v, low = set[0].pal) {
  const wild = Math.max(0, v - 30) / 70;
  return set.map((s, i) => paper(s, figure(s, { pal: v < 34 ? low : s.pal, plain: v < 50, by: s.slip * wild * 85, ground: false }) + (v <= 66 ? '' : `<svg x="${Math.round(100 + s.slip * 40)}" y="0" width="1000" height="100" viewBox="100 0 1000 100">${figure(other[i], { by: 45 })}</svg>`), v < 34 ? low : s.pal)).join('');
}
const letter = (ch, voice) => LETTERS[voice][ch] ?? LETTERS[voice][ch.normalize('NFD')[0]] ?? LETTERS[voice]['?'];
const n2 = v => +v.toFixed(2);
/** An outline of M, L, H, V, Q and Z in another place and size, as one text: all letters of a strip are one path, for 100 paths more in a page make each change of a look slower. */
const placed = (d, sx, sy, dx, dy) => d.replace(/([MLHVQZ])([^MLHVQZ]*)/g, (_, op, rest) => { let k = 0; return op + (rest.match(/-?[\d.]+/g) ?? []).map(v => Math.round((op === 'V' || (op !== 'H' && k++ % 2) ? v * sy + dy : v * sx + dx) * 10) / 10).join(' '); });
const SIDE = 64; // a clamp lies on 33 units of a side, and a strip that is loose slips by 50
/** Words cut in three. A letter has one box in all three voices, so its parts meet at the cuts. It fills its window: 1000 by 300 units, whatever the window is. */
function word(text, seed, id) {
  if (!text.trim()) return [0, 1, 2].map(i => strip('', `0 ${i * 100} 1000 100`, ' preserveAspectRatio="none" class="two"')).join(''); // nothing is typed: no ink
  const lines = text.toUpperCase().trim().split(/\s+/).slice(0, 3), r = rng(mix(seed, `word ${id}`)), voice = voices(r), pal = inks(r), pad = 26, gap = 14, high = (300 - pad * 2 - gap * (lines.length - 1)) / lines.length, box = [];
  lines.forEach((line, li) => {
    const all = [...line], wide = all.map(c => Math.max(.2, voice.reduce((t, v) => { const [, a, b, d, e] = letter(c, v); return t + (d - a) / Math.max(1, e - b); }, 0) / 3)), between = all.length > 5 ? 14 : 22, k = (1000 - 2 * SIDE - between * (all.length - 1)) / wide.reduce((a, b) => a + b, 0);
    let x = SIDE; all.forEach((c, i) => { box.push([c, x, pad + li * (high + gap), wide[i] * k]); x += wide[i] * k + between; });
  });
  return voice.map((v, i) => strip(`<path d="M-300 0H1300V300H-300Z" fill="${INKS[pal[i]][0]}"/>` + area(box.filter(([, , y]) => y < i * 100 + 100 && y + high > i * 100).map(([c, x, y, w]) => { const [, a, b, d, e, p] = letter(c, v), sx = w / Math.max(1, d - a), sy = high / Math.max(1, e - b); return placed(p, sx, sy, x - a * sx, y - b * sy); }).join(''), INKS[pal[i]][1]), `0 ${i * 100} 1000 100`, ` preserveAspectRatio="none" data-voice="${v}"`)).join('');
}
/** The tone of the slider: the ink is closed up to the value and runs out in dots, squares or lines. The CSS puts it where the value is. */
function tone(seed) {
  const r = rng(mix(seed, 'tone')), kinds = shuffle(r, [0, 1, 2]), used = [];
  for (const p of shuffle(r, [...PALS])) { const c = INKS[p][2]; if (used.length < 3 && !['signal', 'alarm', 'yellow', 'klein', 'pine', 'night'].includes(p) && !used.some(q => near(q, c))) used.push(c); }
  return kinds.map((kind, i) => {
    const step = 25; let d = 'M-4000 0H0V100H-4000Z';
    for (let k = 0; k < 7; k++) {
      const q = 1 - (k + .5) / 7, x = k * step;
      if (kind === 2) { d += `M${x} 0h${n2(step * q)}v100h${n2(-step * q)}z`; continue; }
      for (let y = step / 2; y < 100; y += step) { const e = n2(step * (kind ? .62 : .6) * q ** .6), cx = x + step / 2; d += kind ? `M${cx} ${n2(y - e)}l${e} ${e}l${-e} ${e}l${-e} ${-e}z` : `M${n2(cx - e)} ${y}a${e} ${e} 0 1 0 ${2 * e} 0a${e} ${e} 0 1 0 ${-2 * e} 0`; }
    }
    return strip(area(d, used[i]), '0 0 10 100', ' preserveAspectRatio="xMinYMid"');
  }).join('');
}

// ---- Prints for what the library writes from data. No element of such a part is a place for an svg, so its strips are pictures in properties: --wet with ink, --dry the lines of the same sheet before it has any (a mask, so the CSS gives it the ink of the machine).
const picture = (high, inside) => `url("data:image/svg+xml,${`<svg xmlns='http:%2F%2Fwww.w3.org/2000/svg' viewBox='0 0 200 ${high}'>${inside}</svg>`.replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23')}")`;
/** One picture of some strips, one under the other, with the line of the machine between two of them. */
function stamp(set, draw) { return picture(set.length * 104 - 4, set.map((s, i) => i ? `<g transform='translate(0 ${i * 104})'>${draw(s)}</g>` : draw(s)).join('')); }
const stamps = (list, where) => `<style>${list.map((set, i) => `${where(i)} { --wet: ${stamp(set, s => figure(s))}; --dry: ${stamp(set, s => `<path d="${s.shape.slice(0, 2).join('')}" fill="none" stroke="#000" stroke-width="7" stroke-linejoin="round"/>`)}; }`).join('\n')}</style>`;

// ---- What stands where. Each kind has a block of numbers, and the number of a print is its place among those of its kind: `at` and, in a table, `row`.
const BLOCK = Object.fromEntries(['button', 'choice', 'cut', 'switch', 'sheet', 'disclosure', 'row', 'spare', 'dial', 'again', 'pad', 'under', 'fader', 'queued', 'step', 'steps', 'field', 'fields', 'lane', 'lanes'].map((k, i) => [k, i * 40]));
for (const [i, k] of ['radar', 'bloom', 'strip', 'sphere', 'thread'].entries()) BLOCK[k] = 1200 + i * 20;
for (const [i, k] of ['band', 'breath', 'halo'].entries()) BLOCK[k] = 1400 + i * 40;
// for the parts that the library writes from data (tasks.css, picked-card.css of instruments/): the kinds of `stamps` below
Object.assign(BLOCK, { cards: 2000, way: 2040, work: 2060 });
const PAGE = 800, PRESS = 900; // the pages of a pager, and the presses of Start
/** The print of a kind, as text. of: { at, row, value, text, press, kept } */
export function print(kind, seed, { at = 0, row = 0, value = 0, text = '', press = 0, kept = [], of = 1 } = {}) {
  const n = (BLOCK[kind] ?? 0) + at, whole = (from = n, not) => strips(seed, from % MANY, not);
  switch (kind) {
    case 'button': return poster(press ? whole(PRESS + press) : whole());
    case 'choice': { const old = kept.map(s => s?.pal), set = whole(n, old).map((s, i) => kept[i] ?? s); return energy(set, whole(BLOCK.cut + at).map((s, i) => kept[i]?.cut ?? s), value, kept.low); }
    case 'dial': return energy(whole(), whole(BLOCK.again + at), value);
    case 'switch': case 'queued': return both(whole());
    case 'disclosure': return poster(whole());
    case 'lid': return both(whole(BLOCK.disclosure + at)).split(/(?<=<\/svg>)(?=<svg)/)[0];
    case 'fader': return (row ? poster : dry)(pole(seed, BLOCK.fader + at * 12, 12)); // the pole, and over it the same one with ink
    case 'lane': return at < 0 ? '' : poster([pole(seed, n - at, of)[at]]);
    case 'band': return both([pole(seed, n - at, of)[at]]);                  // a strip of one pole for each note, from the head down to the foot
    case 'breath': return poster(round(whole()));
    case 'halo': return both(round(whole()));
    case 'row': return both(whole(BLOCK.row + Math.floor(at / 3))).split(/(?<=<\/svg>)(?=<svg)/)[at % 3];
    // a step that is on has a loud paper: a pale or a black one is read as off
    case 'step': return both(whole(BLOCK.step + at + 40 * Math.floor(row / 3)).map(s => ({ ...s, pal: LOUD[s.pal] ?? s.pal }))).split(/(?<=<\/svg>)(?=<svg)/)[row % 3];
    case 'under': return dry(whole(BLOCK.pad + at));                      // the same poster as `pad`, with no ink: the window of the hand gives it
    case 'page': return at < 1 ? '' : poster(whole(PAGE + at % 100));
    // only the colours of a poster, for what is drawn on a canvas: the paper is the `color` of a strip, and its three inks are the `fill` of three empty paths
    case 'radar': case 'bloom': case 'strip': case 'sphere': return round(whole()).map(s => paper(s, INKS[s.pal].slice(1).map(c => area('', c)).join(''))).join('');
    // and for what the library makes itself (the years of a thread): as properties of the rows after it, twelve posters
    case 'thread': return `<style>${Array.from({ length: 12 }, (_, i) => `.inks ~ ol > :nth-child(12n + ${i + 1}) { ${whole(n + i).map((s, k) => `--p${k}: ${INKS[s.pal][0]}; --q${k}: ${INKS[s.pal][2]};`).join(' ')} }`).join('\n')}</style>`;
    // eight posters for the cards of the tasks: a card has one of them by its id, on each day the same one. And the way of a ladder: one pole, a strip for each stage
    case 'cards': return stamps(Array.from({ length: 8 }, (_, i) => strips(seed, n + i)), i => `.tk [data-card][data-seed="${i}"]`);
    case 'way': return stamps(pole(seed, n, 8).map(s => [s]), i => `.tk [data-way] > :nth-child(8n + ${i + 1})`);
    // the card of a chosen thing is cut from the ball: its three papers and their inks (instruments/sphere.html)
    case 'picked': return `<style>.pk-card { ${round(strips(seed, BLOCK.sphere + at)).map((s, k) => `--p${k}: ${INKS[s.pal][0]}; --q${k}: ${INKS[s.pal][1]};`).join(' ')} }</style>`;
    // three papers and their inks, for the small sheet whose strips run while something is at work
    case 'work': return `<style>.rd [data-run] { ${round(strips(seed, n)).map((s, k) => `--p${k}: ${INKS[s.pal][0]}; --q${k}: ${INKS[s.pal][1]};`).join(' ')} }</style>`;
    case 'tone': return tone(seed);
    case 'word': return word(text, seed, at);
    default: return poster(whole());
  }
}

// ---- In a page
const KEYS = new WeakMap(), HELD = new WeakMap(), PRESSED = new WeakMap(), PARTS = '[data-print]';
const numberOf = part => { const at = parseFloat(part?.style.getPropertyValue('--at')); return Number.isFinite(at) ? at * 100 : 40; };
const ASKS = new Set(['word', 'page', 'dial', 'choice', 'button', 'step', 'lane', 'band']);
/** What a print shows now, read from the part that it stands in. */
function state(el, kind, i, seed) {
  // these know no more than their place: no walk through the page
  if (kind === 'fader') return { at: Math.floor(i / 2), row: i % 2 };        // each has two: the pole and its ink
  if (!ASKS.has(kind)) return { at: i };
  const part = el.closest('[data-part]') ?? el.closest('.tile') ?? el.parentElement, tile = el.closest('.tile') ?? part;
  if (kind === 'word') { // in markup that waits for its turn the input has no value yet: data-say has the word
    const field = el.isConnected && part.querySelector('input:not([type="range"])'), panel = el.closest('[data-el="panel"]'), tab = panel?.id && [...el.getRootNode().querySelectorAll('[aria-controls]')].find(t => t.getAttribute('aria-controls') === panel.id), from = field ? field.value : (tab ?? part.querySelector('[data-el="title"], [data-el="opener"]'))?.textContent;
    return { at: el.dataset.word ?? i, text: (field ? from : from || el.dataset.say) ?? '' };
  }
  if (kind === 'page') { const pager = el.closest('[data-at]'), at = +(pager?.dataset.at ?? 2) + +(el.dataset.by ?? 0); return { at: at > +(pager?.dataset.count || Infinity) ? 0 : at }; }
  if (kind === 'dial') return { at: i, value: numberOf(part) };
  if (kind === 'choice') { const levels = [...tile.querySelectorAll('[role="radio"], [aria-checked]')], on = levels.findIndex(l => l.getAttribute('aria-checked') === 'true'); return { at: i, value: levels.length > 1 && on >= 0 ? on / (levels.length - 1) * 100 : 50, kept: HELD.get(tile.querySelector('[data-many]')) ?? [] }; }
  if (kind === 'button') return { at: i, press: PRESSED.get(el.getRootNode().querySelector?.('[data-el="button"]'))?.[seed] ?? 0 };
  if (kind === 'step') { const rows = [...part.querySelectorAll('[data-el="row"]')], row = el.closest('[data-el="row"]'); return { row: Math.max(0, rows.indexOf(row)), at: row ? [...row.querySelectorAll(PARTS)].indexOf(el) : 0 }; }
  if (kind === 'band') return { at: i, of: el.closest('[data-el="bands"]')?.querySelectorAll(PARTS).length || 9 };
  if (kind === 'lane') { if (!el.isConnected) return { at: -1 }; const lanes = [...part.querySelectorAll('[data-el="lane"][data-wide]')].reverse(); const at = lanes.length ? lanes.indexOf(el.closest('[data-el="lane"]')) : 0; return at < 0 ? { at } : { at, of: lanes.length || 1 }; } // from the top: one figure over all that fit the chord. In markup that waits: none, for the pad makes its eight lanes from this one
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Puts the strips of a new print in the ones that are there. The boxes stay, so nothing round them moves in a drag. With `move` they roll as three drums: the old one goes out, the new one comes in, one after the other. */
function put(el, text, move) {
  const next = el.cloneNode(false); next.innerHTML = text;
  if (next.children.length !== el.children.length || !next.querySelector('svg')) return el.replaceChildren(...next.childNodes);
  [...el.children].forEach((now, i) => {
    const to = next.children[i], was = now.getAttribute('color'); if (now.innerHTML === to.innerHTML && was === to.getAttribute('color')) return;
    for (const { name } of [...now.attributes]) if (!to.hasAttribute(name)) now.removeAttribute(name);
    for (const { name, value } of to.attributes) if (now.getAttribute(name) !== value) now.setAttribute(name, value);
    if (!move || !now.animate) return now.replaceChildren(...to.childNodes);
    const up = i % 2 ? 1 : -1, g = () => document.createElementNS(now.namespaceURI, 'g'), away = g(), own = g(), t = { duration: 260 + i * 110, easing: 'cubic-bezier(.3, 1.2, .5, 1)', fill: 'backwards' }, high = +now.getAttribute('viewBox').split(' ')[3];
    away.append(...now.childNodes); own.append(...to.childNodes); now.append(own, away);
    if (was) away.insertAdjacentHTML('afterbegin', full(was)); if (to.getAttribute('color')) own.insertAdjacentHTML('afterbegin', full(to.getAttribute('color'))); // in the roll the paper goes with its strip
    own.animate([{ transform: `translateY(${-up * high}px)` }, { transform: 'none' }], t);
    away.animate([{ transform: 'none' }, { transform: `translateY(${up * high}px)` }], { ...t, fill: 'forwards' }).onfinish = () => { away.remove(); if (own.parentNode === now) { if (own.firstChild && to.getAttribute('color')) own.firstChild.remove(); own.replaceWith(...own.childNodes); } };
  });
}
const seedOf = (el, otherwise) => read((el.closest('[data-seed]') ?? el.getRootNode().host?.closest('[data-seed]'))?.dataset.seed) ?? otherwise;
/** Draws the prints of a root, or of a piece of markup that is not in a page. Only what is another print than before is written. */
export function draw(root, seed, { move = false, only } = {}) {
  const count = {}, all = root.querySelectorAll(PARTS), one = all[0] && !root.querySelector('[data-seed]') && seedOf(all[0], seed); // one seed for all, when none stands inside
  for (const el of all) {
    const kind = el.dataset.print, i = count[kind] = (count[kind] ?? -1) + 1;
    if (only && !only.has(el)) continue;
    const own = one === false ? seedOf(el, seed) : one, of = state(el, kind, i, own), key = [own, kind, of.at, of.row, Math.round(of.value ?? 0), of.text, of.press, of.of, of.kept && [...of.kept.map(s => s ? s.shape[0] + s.pal : ''), of.kept.low].join()].join('|');
    if ((KEYS.get(el) ?? el.dataset.drawn) === key) continue;
    const first = !KEYS.has(el);
    KEYS.set(el, key); el.dataset.drawn = key;
    put(el, print(kind, own, of), move && !first && !calm());
  }
}
export function start(root) {
  const seed = random(), off = new AbortController(), within = part => new Set(part ? [...part.querySelectorAll(PARTS)] : []);
  /** A lock that is closed holds the strip that is there now: at High its second cut too, and at Low the one set of colours. */
  const hold = () => { for (const el of root.querySelectorAll('[data-print="choice"]')) {
    const many = el.closest('.tile')?.querySelector('[data-many]'); if (!many) continue;
    const locks = [...many.querySelectorAll('[aria-pressed]')].slice(0, 3).map(b => b.getAttribute('aria-pressed') === 'true');
    if (!locks.includes(true)) { HELD.delete(many); continue; }
    const was = HELD.get(many) ?? [], own = seedOf(el, seed), now = strips(own, BLOCK.choice, was.map(s => s?.pal)), cut = strips(own, BLOCK.cut);
    HELD.set(many, Object.assign(locks.map((on, i) => on ? was[i] ?? { ...now[i], cut: cut[i] } : undefined), { low: was.low ?? now[0].pal }));
  } };
  hold(); draw(root, seed);
  const seen = new MutationObserver(list => {
    if (list.some(r => r.attributeName === 'data-seed')) { draw(root, seed, { move: true }); hold(); return; }
    const only = new Set();
    for (const r of list) {
      if (r.attributeName === 'aria-pressed' && r.target.closest('[data-many]')) { hold(); continue; }
      for (const el of within(r.target.closest('[data-part]')?.querySelector(PARTS) ? r.target.closest('[data-part]') : r.attributeName === 'aria-checked' ? r.target.closest('.tile:has([data-print="choice"])') : null)) only.add(el);
    }
    if (only.size) draw(root, seed, { move: list.some(r => r.attributeName !== 'style'), only });
  }), names = { attributes: true, subtree: true, attributeFilter: ['data-seed', 'data-at', 'style', 'aria-checked', 'aria-pressed'] };
  seen.observe(root, names);
  if (root.host) seen.observe(root.host, { attributes: true, attributeFilter: ['data-seed'] });
  root.addEventListener('input', e => draw(root, seed, { only: within(e.target.closest('[data-part]')) }), { signal: off.signal });
  root.addEventListener('click', e => {
    const button = e.target.closest?.('[data-press] [data-el="button"]:not(.quiet)'), tile = button?.closest('.tile'), el = tile?.querySelector('[data-print="button"]');
    if (!el) return;
    const own = seedOf(el, seed), first = root.querySelector('[data-el="button"]'), all = PRESSED.get(first) ?? {};
    all[own] = (all[own] ?? 0) + 1; PRESSED.set(first, all);
    draw(root, seed, { move: true, only: new Set([el]) });
  }, { signal: off.signal });
  const stop = () => { off.abort(); seen.disconnect(); };
  stop.seed = seed;
  return stop;
}
/** The markup with the throw of a seed in each print: text to text, with no page. */
export function still(html, seed = STILL) {
  const count = {};
  return html.replace(/(<i\b[^>]*\bdata-print="(\w+)"[^>]*>)(?:<(svg|style)[\s\S]*?<\/\3>)*(<\/i>)/g, (_, open, kind, tag, end) => {
    const i = count[kind] = (count[kind] ?? -1) + 1, has = name => open.match(new RegExp(`data-${name}="([^"]*)"`))?.[1];
    const of = { word: { at: has('word') ?? i, text: has('say') ?? '' }, page: { at: 2 + +(has('by') ?? 0) }, dial: { at: i, value: 40 }, fader: { at: Math.floor(i / 2), row: i % 2 }, lane: { at: 0, of: 1 }, band: { at: i, of: 9 }, choice: { at: i, value: 50, kept: [] }, button: { at: i, press: 0 }, step: { row: 0, at: 0 } }[kind] ?? { at: i };
    const key = [seed, kind, of.at, of.row, Math.round(of.value ?? 0), of.text, of.press, of.of, of.kept?.join()].join('|');
    return open.replace(/ data-drawn="[^"]*"/, '').replace(/>$/, ` data-drawn="${key}">`) + print(kind, seed, of) + end;
  });
}
