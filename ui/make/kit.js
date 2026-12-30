// The model of a kit: what a person can choose, the seed, the address, and the values that it makes. No page here: the same file runs in Node.
// A kit is a small object of plain values. It begins with a look; each other field has "as drawn" for its first value. colour.js has the colours, effects.js the effects.
import { pick, rng } from '../../engines/random/random.js';
import { colours, hexOf, fit, repaint } from './colour.js';

/** The faces. `file`: it is in the library, with its licence; else it is one of the system. `only`: the one size that it is drawn for. `single`: the library has one weight of it. */
export const FACES = {
  own: { word: 'As drawn' },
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

/** The looks that one can start from, and what each drawing can carry beside its colours: the tokens of its spaces, its lines and its typeface. What is not here is not shown: the drawing has it in its pictures.
 * `no`: a field, or a value of one, that was tried on this drawing and is not good on it. */
export const LOOKS = {
  starter: { corner: 2 },
  minimal: { corner: 0, face: ['face'], line: ['bar'], no: ['surface:metal'] },
  fantasy: { face: ['face'] },                                     // its rows are plates too, and the frame of a card is square
  scifi: { face: ['face'], no: ['shadow:hard', 'shadow:long', 'thick'] },   // its keys are open rings: a hard shadow has nothing to stand behind
  tube: { corner: 0, face: ['face'], line: ['thick'] },
  eightbit: { no: ['surface', 'blend', 'lean'] },                  // whole dots: nothing smooth goes over them
  academy: { corner: 0, face: ['sans'] },
  esc: { corner: 16, face: ['font'], space: ['gap', 'gap-wide'], no: ['ground'] },
  grv: { corner: 8, face: ['sans'], space: ['gap', 'key-gap', 'area-gap', 'group'] },
  portfolio: { corner: 0, face: ['mono'], line: ['band-rule', 'row-rule'] },
  ram: { corner: 0, face: ['body'], line: ['line-width', 'line-width-strong'], space: ['space-gap', 'space-snug', 'space-inner'] },
  rcl: { corner: 0, face: ['sans'], line: ['hair'] },
  rdr: { corner: 0, face: ['mono'] },
  rlx: { no: ['surface', 'blend', 'lean'] },
  rstr: { corner: 10, face: ['sans'], line: ['edge-width'], space: ['gap'], no: ['main', 'turn'] },   // black and white with the posters: no part has the main colour
  wado: { corner: 14, face: ['sans'] },
  // from values alone: the base draws each component, and no drawing by hand carries an effect. The last one, for the seeds count the themes before it
  own: { corner: 0, no: ['turn', 'depth', 'light', 'height', 'shadow', 'strength', 'tilt', 'thick', 'lean', 'surface', 'blend', 'second', 'angle', 'edge', 'face:eightbit'] },
};
const SEEDED = Object.keys(LOOKS).filter(name => name !== 'own');
/** A theme that is values alone. */
export const bareValues = kit => kit.look === 'own';
const MORE = { own: ['lead', 'knob', 'title', 'line', 'space', 'face'], starter: ['lead', 'knob', 'title', 'line', 'space', 'face'] };

/** What one can choose, in the order of the address. A number has [least, most, step]; a word has its list, and the first one is "as drawn" or "none". */
export const FIELDS = {
  look: Object.keys(LOOKS),
  main: 'colour', turn: ['all', 'main'], ground: [-10, 10, 1], contrast: [0, 10, 1], lead: ['words', 'main'],
  corner: [0, 24, 1], knob: ['round', 'corner'], line: [1, 3, 1], space: [75, 150, 25],
  face: Object.keys(FACES), size: [100, 125, 5], title: ['quiet', 'normal', 'loud'],
  depth: ['flat', 'raised', 'pressed', 'floating'], light: [0, 7, 1], height: [1, 10, 1],
  shadow: ['none', 'soft', 'long', 'hard', 'coloured', 'glow'], strength: [1, 10, 1],
  tilt: [0, 10, 1], thick: [0, 8, 1], lean: [0, 10, 1],
  surface: ['matt', 'gloss', 'glass', 'metal', 'paper', 'lines'],
  blend: ['none', 'two'], second: 'colour', angle: [0, 7, 1], edge: [0, 10, 1],
  motion: ['own', 'still', 'springy', 'slow'],
};
const BASE = { main: '', turn: 'all', ground: 0, contrast: 0, lead: 'words', corner: 0, knob: 'round', line: 1, space: 100, face: 'own', size: 100, title: 'normal', depth: 'flat', light: 7, height: 4, shadow: 'none', strength: 5, tilt: 0, thick: 0, lean: 0, surface: 'matt', blend: 'none', second: 'e0457b', angle: 1, edge: 0, motion: 'own' };
/** The kit that is this look and nothing more. */
export const start = name => ({ look: name, ...BASE, corner: LOOKS[name].corner ?? 0, ...['starter', 'own'].includes(name) ? { contrast: 6 } : {} });
export const STARTER = start('starter');
/** The fields that this look can carry. */
export const carries = (look, field, value) => !LOOKS[look].no?.some(n => n === field || n === `${field}:${value}`) && (field in LOOKS[look] || (MORE[look] ?? []).includes(field) || !['lead', 'knob', 'title', 'corner', 'line', 'space', 'face'].includes(field) && !(field === 'size' && ['eightbit', 'rlx'].includes(look)));

const clamp = (v, [least, most]) => Math.min(most, Math.max(least, v));
const HEX = /^[0-9a-f]{6}$/;
/** Any object as a kit: what is missing or wrong is as drawn, a number stays in its range, and a field that the look cannot carry is as drawn too. */
export function whole(some = {}) {
  const look = Object.hasOwn(LOOKS, some.look ?? '') ? some.look : 'starter', kit = start(look);
  for (const [name, kind] of Object.entries(FIELDS)) {
    if (name === 'look' || !carries(look, name, some[name])) continue;
    const v = some[name];
    if (v == null) continue;
    if (kind === 'colour') { const hex = String(v).replace(/^#/, '').toLowerCase(); if (HEX.test(hex)) kit[name] = hex; }
    else if (typeof kind[0] === 'number') { if (v !== '' && Number.isFinite(+v)) kit[name] = clamp(kind[0] + Math.round((+v - kind[0]) / kind[2]) * kind[2], kind); }
    else if (kind.includes(v) && !(v === 'eightbit' && name === 'face' && look !== 'starter')) kit[name] = v;       // its letters are too wide for a drawing that was not made for them
  }
  return kit;
}

// ---- the address, and the seed ----
/** A kit as text: the look, and what is not as drawn. */
export const write = kit => { const own = start(kit.look); return Object.keys(FIELDS).filter(name => name === 'look' || kit[name] !== own[name]).map(name => `${name}=${kit[name]}`).join('&'); };
const bareText = text => String(text).trim().replace(/^[^#]*#/, '');
/** The seed that a text is, or ''. */
export const seedOf = text => { const seed = (new URLSearchParams(bareText(text)).get('seed') ?? bareText(text)).toLowerCase(); return SEED.test(seed) ? seed : ''; };
/** A kit from its text (an address, what stands after its #, or a seed). null: it is none of them. */
export function read(text) {
  const pairs = Object.fromEntries(new URLSearchParams(bareText(text))), seed = seedOf(text);
  if (Object.keys(pairs).some(name => name in FIELDS)) return whole(pairs);
  return seed ? fromSeed(seed) : null;
}
const LETTERS = '23456789abcdefghjkmnpqrstuvwxyz', SEED = /^[2-9a-hjkmnp-z]{5}$/; // no 0, 1, i, l, o: a person writes it down
/** Five letters. `random` gives a number from 0 up to 1, as Math.random. */
export const newSeed = random => Array.from({ length: 5 }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('');
const numberOf = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h; };

/** Effects that go well together, two or three at most. A surprise takes one of them, so it never has all at once. */
export const MIXES = [
  {}, {},
  { depth: 'raised', height: 4 }, { depth: 'raised', shadow: 'soft', surface: 'gloss', height: 5 }, { depth: 'pressed', height: 4 },
  { depth: 'floating', height: 6 }, { depth: 'floating', shadow: 'coloured', strength: 6, tilt: 5 },
  { shadow: 'hard', strength: 5 }, { shadow: 'hard', strength: 3 }, { shadow: 'long', strength: 5 }, { shadow: 'soft', strength: 6, tilt: 6 },
  { shadow: 'glow', strength: 6, edge: 4 }, { thick: 3, motion: 'springy' }, { thick: 4, surface: 'gloss', motion: 'springy' },
  { surface: 'metal', depth: 'raised', height: 3 }, { surface: 'glass', depth: 'floating', height: 5 }, { surface: 'paper', shadow: 'soft', strength: 3 }, { surface: 'lines', edge: 5 },
  { blend: 'two' }, { blend: 'two', depth: 'floating', height: 4 }, { lean: 5, shadow: 'long', strength: 4 }, { tilt: 8, motion: 'springy' },
];
/** The same five letters give the same kit, on each machine. Do not change the order of the lines: each one takes the next number. */
export function fromSeed(seed) {
  const r = rng(numberOf(seed)), from = (a, b) => a + r.next() * (b - a), often = (chance, value, other) => r.next() < chance ? value : other;
  const look = pick(r, SEEDED), own = start(look), hue = from(0, 360);
  const some = { look, main: often(look === 'starter' ? 1 : .65, hexOf(fit([from(.42, .78), from(.08, .24), hue])), ''), turn: often(.75, 'all', 'main'), ground: often(.35, pick(r, [-1, 1]) * from(2, 10), 0), contrast: often(.3, from(2, 10), own.contrast) };
  const corner = pick(r, [0, 4, 8, 12, 16, 22]), line = pick(r, [1, 2, 3]), space = pick(r, FIELDS.space[0] === 75 ? [75, 100, 125, 150] : [100]), face = pick(r, FIELDS.face), size = pick(r, [100, 105, 110]);
  Object.assign(some, { corner: often(.4, corner, own.corner), line: often(.25, line, 1), space: often(.3, space, 100), face: often(look === 'starter' ? 1 : .2, face, 'own'), size: often(.2, size, 100), title: pick(r, FIELDS.title), lead: pick(r, FIELDS.lead) });
  const mixed = pick(r, MIXES), light = pick(r, [7, 7, 0, 1]), second = hexOf(fit([.62, .19, (hue + pick(r, [60, 90, 150, 300])) % 360])), angle = Math.floor(from(0, 8));
  // what an effect does not use stays as it is, so that the address is short
  return whole({ ...some, ...mixed, ...mixed.blend ? { second, angle } : {}, ...mixed.shadow && mixed.shadow !== 'glow' || mixed.depth ? { light } : {} });
}

// ---- the values ----
const pixels = value => /^-?[\d.]+px$/.test(value) ? parseFloat(value) : null;
/** The custom properties of a kit: { light: {name: value}, dark: {…}, four: the colours of the roles }. Light has all, dark has what differs. `look` is the look as build.py collected it. */
export function tokens(kit, look) {
  if (kit.look === 'starter') return starter(kit);
  if (bareValues(kit)) return named(kit, look);
  const { light, dark, four } = repaint(kit, look), able = LOOKS[kit.look], both = [light, dark];
  const scale = (names, by) => { if (by !== 1) for (const name of names ?? []) for (const set of both) { const px = pixels(set[name] ?? ''); if (px !== null) set[name] = `${Math.round(px * by * 10) / 10}px`; } };
  scale(able.line, 1 + (kit.line - 1) / 2);
  scale(able.space, Math.min(1.3, kit.space / 100));
  if (kit.face !== 'own') for (const name of able.face ?? []) light[name] = FACES[kit.face].css;
  if (kit.motion !== 'own') for (const set of both) for (const [name, value] of Object.entries(set)) {
    const time = /^([\d.]+)(m?s)$/.exec(value);
    if (time) set[name] = kit.motion === 'still' ? '1ms' : kit.motion === 'slow' ? `${Math.round(time[1] * (time[2] === 's' ? 1000 : 1) * 1.9)}ms` : value;
    else if (kit.motion === 'springy' && /^cubic-bezier\(/.test(value)) set[name] = 'cubic-bezier(.3, 1.5, .5, 1)';
  }
  return { light, dark, four };
}

function starter(kit) {
  const four = colours({ ...kit, main: kit.main || '1d57c4' }), face = FACES[kit.face === 'own' ? 'inter' : kit.face], size = face.only ?? 15;
  const large = face.only ? face.only * (kit.title === 'loud' ? 2 : 1) : Math.round(size * { quiet: 1.13, normal: 1.27, loud: 1.8 }[kit.title]);
  return {
    four, dark: { ...four.dark },
    light: {
      ...four.light, face: face.css, strong: '600', small: `${face.only ?? 13}px`, normal: `${size}px`, large: `${large}px`,
      unit: `${kit.space / 25}px`, corner: `${kit.corner}px`, weight: `${kit.line}px`, knob: kit.knob === 'round' ? '10px' : `${kit.corner}px`, depth: 'none',
      quick: { own: '120ms', still: '0ms', springy: '180ms', slow: '280ms' }[kit.motion],
      lead: `var(--${kit.lead === 'main' ? 'accent' : 'text'})`, 'lead-down': kit.lead === 'main' ? 'color-mix(in srgb, var(--accent) 78%, var(--text))' : 'color-mix(in srgb, var(--text) 70%, var(--line))',
    },
  };
}

/** The names of the base (ui/lib/draw/names.css) that a person sets. `light` and `dark`: the colours; `all`: what is the same in both. What is as the base has it is not in here, so the file of the theme is short. */
function named(kit, look) {
  const four = colours({ ...kit, main: kit.main || '1d57c4' }), face = FACES[kit.face === 'own' ? 'inter' : kit.face], px = v => `${Math.round(v * 10) / 10}px`, all = {}, by = kit.size / 100;
  const colour = ({ ground, text, accent, line }) => ({ 'a-ground': ground, 'a-ink': text, 'a-loud': accent, 'a-edge': line });
  const loud = 'var(--a-loud)', on = 'var(--a-ground)';
  // the edge of a tick and of a radio stays the ink: it stands on a picked row too, where the line of a field has no 3:1
  Object.assign(all, { 'a-accent': kit.lead === 'main' ? loud : 'var(--a-ink)', 'a-on-accent': on, 'a-mark': loud, 'a-link': loud, 'a-picked': loud, 'a-on-picked': on, 'a-chosen': loud, 'a-on-chosen': on, 'a-chosen-over': loud, 'a-way-full': loud, 'a-used': loud,
    'a-mark-main': on, 'a-field-edge': 'var(--a-edge)', 'a-thumb-edge': 'var(--a-edge)', 'a-way': 'var(--a-edge)', 'a-font': face.css });
  if (kit.corner) { all['a-corner'] = px(kit.corner); }
  if (kit.knob === 'corner') all['a-corner-thumb'] = all['a-corner-now'] = px(kit.corner);
  if (kit.line > 1) for (const name of ['a-hair', 'a-control-line', 'a-field-line', 'a-mark-line', 'a-thumb-line', 'a-way-high', 'a-head-line']) all[name] = `${kit.line}px`;
  if (kit.space !== 100) all['a-unit'] = `${kit.space / 100}px`;
  const heads = ['a-size-head', 'a-size-title', 'a-size-number', 'a-size-large', 'a-size-sheet'], loudly = { quiet: .82, normal: 1, loud: 1.4 }[kit.title];
  for (const [name, value] of Object.entries(look.sizes)) { const more = by * (heads.includes(name) ? loudly : 1); if (more !== 1) all[name] = value.replace(/\d+(?=px)/g, n => Math.round(n * more * 10) / 10); }
  if (kit.title === 'loud') all['a-weight-head'] = all['a-weight-number'] = '700';
  if (['still', 'slow'].includes(kit.motion)) for (const [name, value] of Object.entries(look.times)) all[name] = kit.motion === 'still' ? '1ms' : `${Math.round(parseFloat(value) * 1.9)}ms`;
  if (kit.motion === 'springy') all['a-ease'] = all['a-slide-ease'] = 'cubic-bezier(.3, 1.5, .5, 1)';
  return { four, light: colour(four.light), dark: colour(four.dark), all };
}

/** What was not done as it was asked, one short sentence each. `made`: tokens(kit, look). */
export function said(kit, made) {
  const { light, dark } = made.four, out = [], wish = kit.main && `#${kit.main}`;
  if (wish) {
    const other = mode => mode.accent.toLowerCase() !== wish;
    if (kit.look === 'starter' || bareValues(kit)) {
      if (other(light) && other(dark)) out.push(`So that one can read it, your colour is ${light.accent} by day and ${dark.accent} by night.`);
      else if (other(light)) out.push(`By day your colour is ${light.accent}, so that one can read it.`);
      else if (other(dark)) out.push(`By night your colour is ${dark.accent}, so that one can read it.`);
    } else if (kit.look === 'minimal') out.push(`This theme shows the main colour only under a hand: ${light.accent} by day, ${dark.accent} by night.`);
    else out.push(`Your colour is as light as this theme needs it: ${light.accent} by day, ${dark.accent} by night.`);
  }
  const only = FACES[kit.face].only;
  if (only) out.push(`${FACES[kit.face].word} is drawn for ${only} px, so its words are ${only} px.`);
  if (made.four.held) out.push('This theme has little contrast to give, so the ground takes less colour than you asked.');
  return out;
}
