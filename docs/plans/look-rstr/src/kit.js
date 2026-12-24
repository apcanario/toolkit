// What the three directions share: chance from a seed, letters as outlines, colours, and the boards with their parts.
// rng, pick and shuffle come from engines/random/random.js, LETTERS from glyphs.json: build.py puts them before this file.

// ---- Chance. One seed deals a whole board. A stack is shuffled and each poster takes the next card, so nothing comes two times.
const mix = (seed, text) => { let h = seed ^ 0x9E3779B9; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h ^ (h >>> 15); };
const stack = (r, list) => { let left = []; return () => { if (!left.length) left = shuffle(r, [...list]); return left.pop(); }; };
const code = seed => { const h = (seed >>> 0).toString(16).toUpperCase().padStart(8, '0'); return `#${h.slice(0, 4)}-${h.slice(4)}`; };
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

// ---- Ink. Palettes of the app: ground, ink, second, third (src/data/palettes of apcanario/rstr).
const INKS = {
  cobalt: ['#F2EFE8', '#161616', '#1B3FAB', '#E4002B'], signal: ['#E4002B', '#FFFFFF', '#161616', '#FFD400'],
  yellow: ['#F6C700', '#141414', '#E4002B', '#F7F4EE'], pine: ['#0F5B46', '#F2EFE8', '#F6C700', '#7FD1B9'],
  magenta: ['#F4EEEA', '#1A1416', '#D6006F', '#F6C700'], hazard: ['#E8FF00', '#0A0A0A', '#FF3B00', '#00B3FF'],
  alarm: ['#FF3B00', '#0A0A0A', '#F2F2F0', '#FFD400'], klein: ['#1F3BFF', '#F2F2F0', '#E8FF00', '#0A0A0A'],
  riot: ['#FFD6E8', '#0A0A0A', '#FF0F7B', '#00D1C1'], arcade: ['#1B1B3A', '#F3EAD8', '#FF6B35', '#39D0C0'],
  lagoon: ['#D9F2EE', '#102A2E', '#FF6F59', '#2B59C3'], citrus: ['#FFD23F', '#141414', '#3A36DB', '#FF4F4F'],
  kraft: ['#D9C7A3', '#1A1714', '#B92A1A', '#2B4C7E'], lilac: ['#7B2FF7', '#FFFFFF', '#FF7A59', '#19161F'],
  night: ['#141414', '#F7F4EE', '#F6C700', '#FF3B3B'], teal: ['#0B4650', '#F1EEE6', '#FF6B1A', '#3FB6C2'],
};
const PALS = Object.keys(INKS), VOICES = Object.keys(LETTERS);

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const lum = hex => { const v = rgb(hex).map(q => (q /= 255) <= .04045 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
/** The first colour that stands out from `on`; if none does, the last one. */
const clear = (on, least, ...list) => list.find(c => contrast(c, on) >= least) || list.at(-1);
/** Two grounds that the eye takes for one. */
const near = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 90; };

// ---- Drawing. All is a string of SVG. `n` keeps the numbers short, so the same seed gives the same text too.
const n = v => +v.toFixed(2);
const rect = (x, y, w, h, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
const disc = (x, y, r, fill, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const group = (t, inside) => `<g transform="${t}">${inside}</g>`;
const cut = (x, y, w, h, inside, cls = '') => `<svg class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" overflow="hidden">${inside}</svg>`;
const poly = pts => 'M' + pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L') + 'Z';

/** A letter in a voice. An accent goes, and a sign that the voice does not have is a question mark. */
const letter = (ch, voice) => LETTERS[voice][ch] || LETTERS[voice][ch.normalize('NFD')[0]] || LETTERS[voice]['?'];
/** The ink box of a word in a voice, and its outlines. */
function word(text, voice) {
  let x = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d = '';
  for (const ch of text) {
    const [adv, a, b, c, e, p] = letter(ch, voice);
    if (p) { x0 = Math.min(x0, x + a); x1 = Math.max(x1, x + c); y0 = Math.min(y0, b); y1 = Math.max(y1, e); d += `<path transform="translate(${n(x)})" d="${p}"/>`; }
    x += adv * (voice === 'mono' ? .92 : .97);
  }
  return d ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0, d } : { x: 0, y: 0, w: 1, h: 1, d: '' };
}
/** A word set so that its ink fills a box. `most` is how far it may be stretched; `at` is where it stands when it is smaller (0 to 1). */
function set(text, voice, x, y, w, h, fill, { most = 1, at = [0, 0], more = '' } = {}) {
  const b = word(text, voice); let sx = w / b.w, sy = h / b.h;
  if (sx > sy * most) sx = sy * most; else if (sy > sx * most) sy = sx * most;
  const px = x + (w - b.w * sx) * at[0] - b.x * sx, py = y + (h - b.h * sy) * at[1] - b.y * sy;
  return `<g data-v="${voice}" fill="${fill}" ${more} transform="translate(${n(px)} ${n(py)}) scale(${sx.toFixed(5)} ${sy.toFixed(5)})">${b.d}</g>`;
}
const small = (text, x, y, size, fill, at = 0) => { const b = word(text, 'mono'), k = size / 700; return `<g fill="${fill}" transform="translate(${n(x - at * b.w * k)} ${n(y)}) scale(${k.toFixed(5)})">${b.d}</g>`; };
/** Crop marks at the four corners of a sheet, outside of it. */
const marks = (x, y, w, h, ink, gap = 2, len = 6) => [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]]
  .map(([a, b, p, q]) => `<path d="M${n(a + p * gap)} ${n(b)}h${p * len}M${n(a)} ${n(b + q * gap)}v${q * len}" stroke="${ink}" stroke-width="1" fill="none"/>`).join('');

// ---- The parts. The markup of a control is the same in each direction; the CSS of the direction draws it.
const IC = {
  shuffle: '<path d="M3 6h3.5c5 0 5.500 12 10.500 12H21m-3-3 3 3-3 3M3 18h3.500c1.800 0 3-1.500 4-3.300M13.500 8.500C14.400 7.100 15.500 6 17 6h4m-3-3 3 3-3 3"/>',
  again: '<path d="M4 11a8 8 0 0 1 14-4.500L20 9m0-5v5h-5M20 13a8 8 0 0 1-14 4.500L4 15m0 5v-5h5"/>',
  open: '<path d="M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 6.800-1.200"/>', shut: '<path d="M6 11h12v9H6z" fill="currentColor"/><path d="M8.500 11V7.500a3.500 3.500 0 0 1 7 0V11"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  back: '<path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-2"/>', drag: '<path d="M8 8l4-4 4 4M8 16l4 4 4-4M12 4v16"/>',
};
const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[name]}</svg>`;
const print = (id, w, h, cls = '') => `<svg class="print ${cls}" data-print="${id}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>`;
const START = { again: false, haptics: true, motion: false, level: 70, tab: 0, word: 'Water', energy: 60, tempo: 96, drums: 'on', bass: 'off', keys: 'wait' };
const TABS = ['Day', 'Week', 'Year'];
const part = {
  bar: () => `<div class="bar"><output class="seed" aria-label="Seed"></output><button class="key" data-do="back" aria-label="Seed before">${icon('back')}</button><button class="key" data-do="mode" aria-label="Light or dark">${icon('sun')}</button><button class="key new" data-do="seed">New seed</button></div>`,
  start: () => `<button class="main" data-do="start">${icon('shuffle')}Start</button>`,
  again: () => `<button class="second" data-do="again">${icon('again')}Repeat</button>`,
  field: u => `<div class="entry"><label for="${u}f">Name</label><input id="${u}f" class="field" data-in="word" maxlength="8" autocomplete="off" spellcheck="false" value="Water"></div>`,
  sw: (id, name) => `<button class="switch" role="switch" data-sw="${id}"><span>${name}</span><i class="track"></i></button>`,
  slider: u => `<div class="range"><p class="say"><label for="${u}l">Background</label><output data-out="level"></output></p><input id="${u}l" type="range" data-in="level" min="0" max="100"></div>`,
  tabs: () => `<div class="tabs" role="tablist" aria-label="Time">${TABS.map((t, i) => `<button role="tab" data-tab="${i}">${t}</button>`).join('')}</div>`,
  dial: u => `<div class="dial"><div class="knob" data-drag="energy"><svg viewBox="0 0 64 64" aria-hidden="true"><path class="arc" d="M14.300 49.700a25 25 0 1 1 35.400 0" pathLength="100"/><path class="arc lit" d="M14.300 49.700a25 25 0 1 1 35.400 0" pathLength="100"/><g class="cap"><circle cx="32" cy="32" r="20"/><path d="M32 15v9"/></g></svg><input type="range" data-in="energy" min="0" max="100" aria-label="Energy"></div><p class="say"><label>Energy</label><output data-out="energy"></output><small>calm to wild</small></p></div>`,
  number: () => `<div class="number" data-drag="tempo"><span>Tempo</span><output data-out="tempo"></output><small>bpm</small>${icon('drag')}<input type="range" data-in="tempo" min="40" max="200" aria-label="Tempo"></div>`,
  wait: (id, name) => `<button class="switch late" role="switch" data-q="${id}"><span>${name}<small data-out="${id}"></small></span><i class="track"></i></button>`,
};

/** One board of a direction in `el`. `live: false` is a picture: no focus, no touch. */
function board(el, dir, { seed, mode = 'dark', live = true }) {
  const S = { ...START, seed, mode, press: {}, kept: {}, uid: `${dir.id}${live ? '' : seed}` }, kept = S.kept, before = [], u = S.uid;
  let T, clock;
  el.className = `board ${dir.id}`; el.dataset.mode = mode;
  el.innerHTML = (live ? part.bar() : '') + `<div class="grid">${dir.html(u)}</div>`;
  if (!live) el.inert = true;
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const deal = () => { T = dir.deal(S.seed, S.press, kept); };
  const say = (k, text) => $$(`[data-out="${k}"]`).forEach(o => { o.textContent = text; });
  function controls() {
    if (live) { $('.seed').textContent = code(S.seed); $('[data-do="back"]').disabled = !before.length; }
    el.dataset.mode = S.mode;
    $$('[data-sw]').forEach(b => b.setAttribute('aria-checked', S[b.dataset.sw]));
    $$('[data-q]').forEach(b => { const v = S[b.dataset.q]; b.setAttribute('aria-checked', v === 'on' || v === 'back'); b.toggleAttribute('data-wait', v === 'wait' || v === 'back'); say(b.dataset.q, { on: 'On', off: 'Off', wait: 'Next bar', back: 'Next bar' }[v]); });
    $$('[data-tab]').forEach((b, i) => { b.setAttribute('aria-selected', i === S.tab); b.tabIndex = i === S.tab ? 0 : -1; });
    $$('[data-do="again"]').forEach(b => b.setAttribute('aria-pressed', S.again));
    $$('[data-keep]').forEach(b => b.setAttribute('aria-pressed', b.dataset.keep in kept));
    $$('[data-in]').forEach(i => { if (i.type === 'range') { i.value = S[i.dataset.in]; i.parentElement.style.setProperty('--at', (i.value - i.min) / (i.max - i.min)); } });
    $$('[data-do="start"]').forEach(b => { b.disabled = dir.starts.every(k => k in kept); });   // all of it is kept: nothing is left to print
    say('level', `${S.level} %`); say('energy', S.energy); say('tempo', S.tempo);
    dir.words?.(el, T, S);
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(only, move) {
    for (const p of $$('[data-print]')) {
      const id = p.dataset.print;
      if (only && !only.includes(id)) continue;
      const [, , w, h] = p.getAttribute('viewBox').split(' ').map(Number), now = dir.paint(id, w, h, T, S);
      if (p.now === now) continue;
      const old = p.now; p.now = now; p.innerHTML = now;
      if (move && live && !calm) dir.move(p, old);
    }
  }
  const all = move => { deal(); controls(); draw(null, move); };
  const tell = () => el.dispatchEvent(new CustomEvent('throw', { detail: { seed: S.seed, mode: S.mode } }));
  const go = (seed, keep = true, press = {}) => { if (keep) before.push([S.seed, S.press]); S.seed = seed >>> 0; S.press = press; all(true); tell(); };
  const press = (...ids) => { ids.forEach(id => { S.press[id] = (S.press[id] || 0) + 1; }); deal(); controls(); draw(ids, true); };
  all(false);
  const api = { S, kept, go, mode: m => { S.mode = m; controls(); tell(); }, tiles: () => T };
  if (!live) return api;

  const bar = () => { const ids = ['drums', 'bass', 'keys'].filter(k => S[k] === 'wait' || S[k] === 'back'); ids.forEach(k => { S[k] = S[k] === 'wait' ? 'on' : 'off'; }); clock = 0; controls(); draw(ids, true); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.do === 'seed') go(newSeed());
    if (d.do === 'back') { const s = before.pop(); if (s) go(s[0], false, s[1]); }
    if (d.do === 'mode') api.mode(S.mode === 'dark' ? 'light' : 'dark');
    if (d.do === 'start') press('start');
    if (d.do === 'again') { S.again = !S.again; press('again'); }
    if (d.sw) { S[d.sw] = !S[d.sw]; controls(); draw([d.sw], true); }
    if (d.tab) { S.tab = +d.tab; controls(); draw(['tabs'], true); }
    if (d.q) { S[d.q] = { on: 'back', off: 'wait', wait: 'off', back: 'on' }[S[d.q]]; clock ||= setTimeout(bar, 2400); controls(); draw([d.q], true); }
    if (d.keep) { if (d.keep in kept) delete kept[d.keep]; else kept[d.keep] = dir.keep(T, d.keep); controls(); draw(); }
  });
  el.addEventListener('keydown', e => {
    if (e.target.getAttribute('role') !== 'tab') return;
    const to = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (!to) return;
    e.preventDefault(); S.tab = (S.tab + to) % 3; controls(); draw(['tabs'], true); $(`[data-tab="${S.tab}"]`).focus();
  });
  el.addEventListener('input', e => {
    const k = e.target.dataset.in; if (!k) return;
    S[k] = e.target.type === 'range' ? +e.target.value : e.target.value; controls(); draw([k]);
  });
  // The dial and the number: a finger goes up or to the right. The range under them has the keys.
  for (const k of $$('[data-drag]')) {
    const input = k.querySelector('input'); let x, y, from;
    k.addEventListener('pointerdown', e => { [x, y, from] = [e.clientX, e.clientY, +input.value]; k.setPointerCapture(e.pointerId); k.dataset.held = ''; input.focus({ focusVisible: false }); e.preventDefault(); });
    k.addEventListener('pointermove', e => { if (!('held' in k.dataset)) return; const v = Math.round(from + (e.clientX - x + y - e.clientY) * .5); if (v !== +input.value) { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); } });
    for (const end of ['pointerup', 'pointercancel']) k.addEventListener(end, () => { delete k.dataset.held; });
  }
  return api;
}
