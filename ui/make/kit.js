// The model of a kit: what a person can choose, the seed, the address, and the colours that it makes. No page here: the same file runs in Node.
// A kit is a small object of plain values. colours(kit) makes light and dark from it and holds the contrast; tokens(kit) gives the custom properties of the look.
import { pick, rng } from '../../engines/random/random.js';

/** The faces. `file`: it is in the library, with its licence; else it is one of the system. `only`: the one size that it is drawn for. `single`: the library has one weight of it. */
export const FACES = {
  inter: { word: 'Inter', file: true, css: '"kit/Inter", system-ui, sans-serif' },
  tight: { word: 'Inter Tight', file: true, single: true, css: '"kit/Inter Tight", system-ui, sans-serif' },
  saira: { word: 'Saira', file: true, css: '"kit/Saira", system-ui, sans-serif' },
  garamond: { word: 'EB Garamond', file: true, single: true, css: '"kit/EB Garamond", Georgia, serif' },
  beam: { word: 'Beam', file: true, css: '"kit/Beam", system-ui, sans-serif' },
  eightbit: { word: 'Eightbit', file: true, single: true, only: 16, css: '"kit/Eightbit", ui-monospace, monospace' },
  system: { word: 'System', css: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  serif: { word: 'System serif', css: 'ui-serif, "New York", Georgia, "Times New Roman", serif' },
  mono: { word: 'System mono', css: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
};

/** What one can choose, in the order of the address. A number has [least, most]; a word has its list. */
export const FIELDS = {
  main: 'colour', lead: ['words', 'main'], ground: [-10, 10], contrast: [0, 10],
  press: ['flat', 'soft', 'raised', 'block'], corner: [0, 22], knob: ['round', 'corner'], line: [1, 3], space: [3, 6],
  face: Object.keys(FACES), size: [14, 18], title: ['quiet', 'normal', 'loud'], motion: ['none', 'quick', 'slow'],
};

export const STARTER = { main: '1d57c4', lead: 'words', ground: 0, contrast: 6, press: 'flat', corner: 2, knob: 'round', line: 1, space: 4, face: 'inter', size: 15, title: 'normal', motion: 'quick' };
/** Where one can begin. The drawing is that of the starter each time; the others bring the colour, the ground and the typeface of a look of the library. */
export const STARTS = {
  starter: {},
  minimal: { main: 'dc1f17', contrast: 10, corner: 0, knob: 'corner', line: 2, face: 'tight', title: 'loud' },
  fantasy: { main: '9a5b13', ground: 8, contrast: 5, press: 'soft', corner: 5, space: 5, face: 'garamond', size: 17, motion: 'slow' },
  scifi: { main: '0b7a94', ground: -8, contrast: 4, press: 'soft', corner: 14, face: 'saira' },
  tube: { main: '1f8f4d', ground: 3, contrast: 3, press: 'raised', corner: 10, face: 'beam', size: 16 },
  eightbit: { main: '24897b', ground: 8, contrast: 7, press: 'block', corner: 0, knob: 'corner', line: 3, face: 'eightbit', size: 16, motion: 'none' },
};

const clamp = (v, [least, most]) => Math.min(most, Math.max(least, v));
/** Any object as a kit: what is missing or wrong is that of the starter, a number stays in its range. */
export function whole(some = {}) {
  const kit = {};
  for (const [name, kind] of Object.entries(FIELDS)) {
    const v = some[name];
    if (kind === 'colour') { const hex = String(v ?? '').replace(/^#/, '').toLowerCase(); kit[name] = /^[0-9a-f]{6}$/.test(hex) ? hex : STARTER[name]; }
    else if (typeof kind[0] === 'number') kit[name] = v === '' || v == null || !Number.isFinite(+v) ? STARTER[name] : Math.round(clamp(+v, kind));
    else kit[name] = kind.includes(v) ? v : STARTER[name];
  }
  return kit;
}
export const start = name => whole({ ...STARTER, ...STARTS[name] });

// ---- the address, and the seed ----
export const write = kit => Object.keys(FIELDS).map(name => `${name}=${kit[name]}`).join('&');
/** A kit from its text (an address, what stands after its #, or a seed). null: it is none of them. */
const bare = text => String(text).trim().replace(/^[^#]*#/, '');
/** The seed that a text is, or ''. */
export const seedOf = text => { const seed = (new URLSearchParams(bare(text)).get('seed') ?? bare(text)).toLowerCase(); return SEED.test(seed) ? seed : ''; };
export function read(text) {
  const pairs = Object.fromEntries(new URLSearchParams(bare(text))), seed = seedOf(text);
  if (Object.keys(pairs).some(name => name in FIELDS)) return whole(pairs);
  return seed ? fromSeed(seed) : null;
}
const LETTERS = '23456789abcdefghjkmnpqrstuvwxyz', SEED = /^[2-9a-hjkmnp-z]{5}$/; // no 0, 1, i, l, o: a person writes it down
/** Five letters. `random` gives a number from 0 up to 1, as Math.random. */
export const newSeed = random => Array.from({ length: 5 }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('');
const numberOf = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h; };
/** The same five letters give the same kit, on each machine. Do not change the order of the lines: each one takes the next number. */
export function fromSeed(seed) {
  const r = rng(numberOf(seed)), from = (a, b) => a + r.next() * (b - a);
  const main = hexOf(fit([from(.42, .78), from(.07, .25), from(0, 360)]));
  const ground = pick(r, [0, 0, 1, 1, -1, -1]) * from(2, 10), contrast = from(2, 10);
  const press = pick(r, FIELDS.press), corner = pick(r, press === 'block' ? [0, 0, 4, 12] : [0, 2, 4, 8, 12, 16, 22]);
  const knob = pick(r, corner < 5 ? ['corner', 'corner', 'round'] : ['round']), line = pick(r, press === 'block' ? [2, 2, 3] : [1, 1, 1, 2]);
  const space = pick(r, [3, 4, 4, 5, 5, 6]), face = pick(r, FIELDS.face), size = pick(r, [14, 15, 15, 16, 17]);
  return whole({ main, ground, contrast, press, corner, knob, line, space, face, size, title: pick(r, FIELDS.title), motion: pick(r, ['quick', 'quick', 'slow', 'none']), lead: pick(r, FIELDS.lead) });
}

// ---- colour: OKLCH for what a person means, sRGB for what a screen shows and WCAG measures ----
const bytes = hex => [0, 2, 4].map(i => parseInt(hex.replace('#', '').slice(i, i + 2), 16));
const hexOf = rgb => rgb.map(v => Math.round(clamp(v, [0, 1]) * 255).toString(16).padStart(2, '0')).join('');
const toLight = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const toScreen = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - .055;
function screen([l, c, h]) {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const [L, M, S] = [l + .3963377774 * a + .2158037573 * b, l - .1055613458 * a - .0638541728 * b, l - .0894841775 * a - 1.291485548 * b].map(v => v ** 3);
  return [4.0767416621 * L - 3.3077115913 * M + .2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - .3413193965 * S, -.0041960863 * L - .7034186147 * M + 1.707614701 * S].map(toScreen);
}
export function oklch(hex) {
  const [r, g, b] = bytes(hex).map(v => toLight(v / 255));
  const [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
/** The colour on a screen, with as much of its strength as a screen has at this lightness. */
function fit([l, c, h]) {
  const inside = rgb => rgb.every(v => v > -.001 && v < 1.001);
  if (inside(screen([l, c, h]))) return screen([l, c, h]);
  let low = 0, high = c;
  for (let i = 0; i < 14; i++) { const mid = (low + high) / 2; if (inside(screen([l, mid, h]))) low = mid; else high = mid; }
  return screen([l, low, h]);
}
const colour = lch => `#${hexOf(fit(lch))}`;
const luminance = hex => { const [r, g, b] = bytes(hex).map(v => toLight(v / 255)); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
/** color-mix(in srgb, a part%, b), as the CSS of the look does it. */
export const mix = (a, part, b) => { const [x, y] = [bytes(a), bytes(b)]; return `#${hexOf(x.map((v, i) => (v * part + y[i] * (100 - part)) / 25500))}`; };

/** Each pair that a person must read or find: [what, one colour, the other, the least, whose colour repairs it]. The mixes are those of components.css and of tokens() below. */
export function pairs({ ground, text, accent, line }) {
  const wash = mix(text, 9, ground), soft = mix(text, 74, ground), near = mix(text, 16, ground);
  return [
    ['words', text, ground, 4.5, 'text'], ['words under a hand', text, mix(text, 20, ground), 4.5, 'text'],
    ['soft words', soft, ground, 4.5, 'text'], ['soft words on a wash', soft, wash, 4.5, 'text'],
    ['controls', line, ground, 3, 'line'], ['controls on a wash', line, wash, 3, 'line'], ['controls near a hand', line, near, 3, 'line'],
    ['words on the first button', ground, mix(text, 86, line), 4.5, 'text'], ['words on the first button, pressed', ground, mix(text, 70, line), 4.5, 'text'],
    ['words on the main colour', ground, accent, 4.5, 'accent'], ['words on the main colour, near a hand', ground, mix(accent, 86, line), 4.5, 'accent'],
    ['words on the main colour, pressed', ground, mix(accent, 78, text), 4.5, 'accent'],
    ['a link on a wash', accent, wash, 4.5, 'accent'],
    ['words on a tint of the main colour', text, mix(accent, 24, ground), 4.5, 'text'],
  ];
}
const holds = (four, whose) => pairs(four).every(([, a, b, least, repairs]) => repairs !== whose || ratio(a, b) >= least);

/** Light and dark of a kit: { light: { ground, text, accent, line }, dark: … }. */
export function colours(kit) {
  const far = Math.abs(kit.ground) / 10, hue = kit.ground < 0 ? 250 : 75, wish = oklch(kit.main), out = {};
  for (const mode of ['light', 'dark']) {
    const dark = mode === 'dark', away = dark ? 1 : -1;            // the way from the ground to the words
    const four = { ground: colour(dark ? [.209 + .012 * far, .028 * far, hue] : [1 - .045 * far, .03 * far, hue]) };
    // from its place away from the ground, step by step, until it is as strong as the wish and each pair of it holds
    const go = (name, [l, c, h], enough) => { for (; ; l += away * .004) { four[name] = colour([clamp(l, [0, 1]), c, h]); if ((dark ? l >= 1 : l <= 0) || enough(four[name]) && holds(four, name)) return; } };
    const strength = 11.9 + .34 * kit.contrast + .052 * kit.contrast ** 2; // of the words: 11.9:1 to 20.5:1, or all that there is. Under 11.9 the soft words, 74 % of them, have no 4.5:1
    four.accent = four.line = four.ground;
    go('text', [dark ? .5 : .6, .03 * far, hue], hex => ratio(hex, four.ground) >= strength);
    // a strong tint of the main colour can ask the words for more, and stronger words ask the others again
    for (let i = 0; i < 4 && !(i && ['text', 'line', 'accent'].every(name => holds(four, name))); i++) {
      if (i) go('text', oklch(four.text), () => true);
      go('line', [dark ? .3 : .9, .02 * far, hue], hex => ratio(hex, four.ground) >= 3.2 + .12 * kit.contrast);
      go('accent', wish, () => true);
    }
    out[mode] = four;
  }
  return out;
}

/** What was not done as it was asked, one short sentence each: { of: the field, say }. */
export function said(kit, made = colours(kit)) {
  const out = [], other = mode => ratio(`#${kit.main}`, made[mode].accent) > 1.04, by = mode => made[mode].accent;
  const tone = mode => oklch(by(mode))[0] > oklch(kit.main)[0] ? 'lighter' : 'darker';
  if (other('light')) out.push({ of: 'main', say: `By day your colour is ${tone('light')}, ${by('light')}, so that one can read it.` });
  if (other('dark')) out.push({ of: 'main', say: `By night it is ${tone('dark')}, ${by('dark')}.` });
  if (out.length === 1 && other('dark')) out[0].say = `By night your colour is ${tone('dark')}, ${by('dark')}, so that one can read it.`;
  const only = FACES[kit.face].only;
  if (only && kit.size !== only) out.push({ of: 'size', say: `${FACES[kit.face].word} is drawn for ${only} px, so its words are ${only} px.` });
  return out;
}

/** The least that was measured, for the page: words 4.5 or more, controls 3 or more. */
export function measured(four) {
  const least = want => Math.min(...pairs(four).filter(p => p[3] === want).map(([, a, b]) => ratio(a, b)));
  return { words: least(4.5), controls: least(3) };
}

// ---- the look ----
/** The custom properties: { light: {name: value}, dark: {…} }. Light has all, dark has the colours. */
export function tokens(kit, made = colours(kit)) {
  const only = FACES[kit.face].only, size = only ?? kit.size, corner = kit.corner;
  const large = only ? only * (kit.title === 'loud' ? 2 : 1) : Math.round(size * { quiet: 1.13, normal: 1.27, loud: 1.8 }[kit.title]);
  const stand = {
    flat: { plate: 'var(--ground)', near: 'color-mix(in srgb, var(--text) 9%, var(--ground))', sit: 'none', held: 'inset 0 0 0 var(--weight) var(--line)', sink: 'none', sheet: 'var(--ground)', lift: 'none', depth: 'none' },
    soft: { plate: 'color-mix(in srgb, var(--text) 9%, var(--ground))', near: 'color-mix(in srgb, var(--text) 16%, var(--ground))', sit: 'none', held: 'inset 0 0 0 var(--weight) var(--line)', sink: 'none', sheet: 'color-mix(in srgb, var(--text) 5%, var(--ground))', lift: 'none', depth: '0 8px 32px rgb(0 0 0 / .24)' },
    raised: { plate: 'var(--ground)', near: 'color-mix(in srgb, var(--text) 9%, var(--ground))', sit: '0 3px 0 var(--line)', held: '0 1px 0 var(--line)', sink: '0 2px', sheet: 'var(--ground)', lift: '0 1px 2px rgb(0 0 0 / .2), 0 3px 5px rgb(0 0 0 / .16)', depth: '0 12px 40px rgb(0 0 0 / .35)' },
    block: { plate: 'var(--ground)', near: 'color-mix(in srgb, var(--text) 9%, var(--ground))', sit: '3px 3px 0 var(--text)', held: '0 0 0 var(--text)', sink: '2px 2px', 'sit-first': '3px 3px 0 var(--line)', sheet: 'var(--ground)', lift: '4px 4px 0 var(--text)', depth: '6px 6px 0 var(--text)' },
  }[kit.press];
  if (kit.lead === 'main') delete stand['sit-first'];
  stand['sit-first'] ??= stand.sit;
  return {
    light: {
      ...made.light, face: FACES[kit.face].css, strong: '600', small: `${only ?? Math.max(12, Math.round(size * .87))}px`, normal: `${size}px`, large: `${large}px`,
      unit: `${kit.space}px`, corner: `${corner}px`, weight: `${kit.line}px`, knob: kit.knob === 'round' ? '10px' : `${corner}px`,
      quick: { none: '0ms', quick: '120ms', slow: '280ms' }[kit.motion], ...stand, lead: `var(--${kit.lead === 'main' ? 'accent' : 'text'})`, 'lead-down': kit.lead === 'main' ? 'color-mix(in srgb, var(--accent) 78%, var(--text))' : 'color-mix(in srgb, var(--text) 70%, var(--line))',
    },
    dark: { ...made.dark },
  };
}
