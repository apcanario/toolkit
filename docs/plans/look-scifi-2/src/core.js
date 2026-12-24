// One model, three ways to draw it. A tile is one canvas under real controls.
'use strict';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, f) => a + (b - a) * f;
const ease = x => 1 - (1 - x) ** 3;
const NOTES = [['D', 3, 146.83], ['A', 3, 220], ['Bb', 3, 233.08], ['C', 4, 261.63], ['D', 4, 293.66], ['E', 4, 329.63], ['F', 4, 349.23], ['G', 4, 392], ['A', 4, 440]];
const VOICES = ['Kick', 'Snare', 'Hats'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const S = {
  tempo: 96, level: -12, x: .62, y: .55, name: 'Slow water', tab: 0, motion: !calm.matches, sound: false,
  steps: [[1, 0, 0, 0, 1, 0, 1, 0], [0, 0, 1, 0, 0, 0, 1, 0], [1, 0, 1, 1, 1, 0, 1, 1]], undo: null, run: -1,
  beat: 0, hit: NOTES.map(() => -99), last: 4, cut: -99, start: Date.now() - 724e3,
};
// what is derived from the values: every small text on a tile comes from here
const D = {
  get beatMs() { return 60000 / S.tempo; }, get bar() { return 240 / S.tempo; },
  get hz() { return 80 * 2 ** (S.x * 7.32); }, get q() { return .5 * 2 ** (S.y * 4); },
  hzText(h = D.hz) { return h < 1000 ? [h.toFixed(0), 'Hz'] : [(h / 1000).toFixed(2), 'kHz']; },
  get lit() { return S.steps.flat().filter(Boolean).length; },
  gain(f) { const r = f / D.hz, q = D.q; return -10 * Math.log10((1 - r * r) ** 2 + (r / q) ** 2); }, // the low-pass filter, in dB
  get step() { return Math.floor(S.beat * 2) % 8; },
  played() { const s = Math.min(2400, (Date.now() - S.start) / 1000); return { s, min: s / 60, text: String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0'), left: Math.ceil(40 - s / 60) }; },
  plan() {
    const n = new Date(), y0 = new Date(n.getFullYear(), 0, 1), days = new Date(n.getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365;
    const day = Math.floor((n - y0) / 864e5 + .05) + 1, hour = n.getHours() + n.getMinutes() / 60, wd = (n.getDay() + 6) % 7;
    const two = v => String(v).padStart(2, '0');
    if (S.tab === 0) {
      const ev = [[7.5, '07:30', 'Stretch'], [12.25, '12:15', 'Write'], [18.5, '18:30', 'Long run']], next = ev.findIndex(e => e[0] > hour);
      return { at: hour / 24, parts: 24, big: 6, marks: ev.map(e => e[0] / 24), next, now: two(n.getHours()) + ':' + two(n.getMinutes()), unit: 'now', rows: ev.map(e => [e[1], e[2]]) };
    }
    if (S.tab === 1) return { at: (wd + hour / 24) / 7, parts: 7, big: 1, marks: [1.5 / 7, 3.5 / 7, 5.5 / 7], next: [1, 3, 5].findIndex(d => d >= wd), now: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][wd], unit: 'today', rows: [['Tue', '8 km'], ['Thu', '12 km'], ['Sat', '24 km']] };
    return { at: (day - 1 + hour / 24) / days, parts: 12, big: 3, marks: [2.5 / 12, 5.5 / 12, 9.5 / 12], next: [3, 6, 10].findIndex(m => m >= n.getMonth() + 1), now: String(day), unit: 'of ' + days, rows: [['Mar', '10 km'], ['Jun', '21 km'], ['Oct', '42 km']] };
  },
};
const H = { dial: 372, buttons: 196, switches: 132, slider: 160, tabs: 258, input: 122, card: 196, pan: 384, pad: 318, steps: 384 };
const KINDS = Object.keys(H), LOOKS = {};
let mode = 'night', clock = 0, tiles = [], audio = null;

// ---------- the controls ----------
const el = (tag, at = {}, parent) => { const e = document.createElement(tag); for (const k in at) k === 'text' ? e.textContent = at[k] : e.setAttribute(k, at[k]); parent && parent.append(e); return e; };
const put = (e, [x, y, w, h]) => { e.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px`; };
const BUILD = {
  dial(t) { range(t, 'Tempo', 40, 200, 1, 'tempo', v => v + ' beats per minute').classList.add('mute'); turn(t, zone(t)); },
  slider(t) { range(t, 'Level', -48, 6, 1, 'level', v => v + ' decibels'); },
  buttons(t) {
    btn(t, 'Start, 4 bars', () => { S.run = S.run < 0 ? S.beat : -1; });
    const b = btn(t, 'Clear', () => { if (S.undo) { S.steps = S.undo; S.undo = null; } else if (D.lit) { S.undo = S.steps; S.steps = S.steps.map(r => r.map(() => 0)); } S.cut = clock; sync(); });
    b.dataset.sync = 'clear';
  },
  switches(t) { for (const k of ['motion', 'sound']) { const b = btn(t, k === 'motion' ? 'Motion' : 'Sound', () => { S[k] = !S[k]; if (k === 'sound' && S.sound) wakeAudio(); sync(); }); b.setAttribute('role', 'switch'); b.dataset.sync = k; } },
  tabs(t) {
    const l = el('div', { role: 'tablist', 'aria-label': 'Plan' }, t.el);
    ['Day', 'Week', 'Year'].forEach((n, i) => { const b = btn(t, n, () => pick(i), l); b.setAttribute('role', 'tab'); b.dataset.sync = 'tab'; b.dataset.i = i;
      b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { pick((i + d + 3) % 3); l.children[S.tab].focus(); } }; });
    const pick = i => { S.tab = i; t.turned = clock; for (const o of tiles) if (o.kind === 'tabs') o.turned = clock; sync(); };
    t.panel = el('p', { role: 'tabpanel', class: 'sr', 'aria-label': 'Plan' }, t.el);
  },
  input(t) { const id = 'name-' + t.look; el('label', { for: id, class: 'sr', text: 'Name' }, t.el); const i = el('input', { id, type: 'text', maxlength: 14, autocomplete: 'off', spellcheck: 'false', class: 'txt' }, t.el);
    i.dataset.sync = 'name'; i.oninput = () => { S.name = i.value; for (const o of tiles) o.typed = clock; sync(i); }; ctl(t, i); },
  card(t) { t.say = el('p', { class: 'sr' }, t.el); },
  pan(t) { NOTES.forEach(([n, o, hz], i) => { const b = btn(t, `${n.replace('b', ' flat')} ${o}, ${Math.round(hz)} hertz`, null); const go = () => { S.hit[i] = clock; S.last = i; tone(i); kick(t); };
    b.addEventListener('pointerdown', go); b.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && !e.repeat && go()); }); },
  pad(t) { const z = zone(t); z.tabIndex = 0; z.setAttribute('role', 'application'); z.setAttribute('aria-label', 'Filter pad: the arrow keys move it'); ctl(t, z);
    const mv = e => { const r = z.getBoundingClientRect(); S.x = clamp((e.clientX - r.left) / r.width); S.y = clamp(1 - (e.clientY - r.top) / r.height); wet(); kick(t); };
    z.addEventListener('pointerdown', e => { z.setPointerCapture(e.pointerId); t.drag = true; mv(e); }); z.addEventListener('pointermove', e => t.drag && mv(e));
    for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, () => { if (t.drag) t.locked = clock; t.drag = false; });
    z.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); S.x = clamp(S.x + d[0] * .02); S.y = clamp(S.y + d[1] * .02); wet(); t.locked = clock; } }); },
  steps(t) { VOICES.forEach((v, r) => { for (let i = 0; i < 8; i++) { const b = btn(t, `${v}, beat ${(i >> 1) + 1}${i & 1 ? ' and' : ''}`, () => { S.steps[r][i] ^= 1; S.undo = null; t.at[r * 8 + i] = clock; sync(); }); b.dataset.sync = 'step'; b.dataset.i = r * 8 + i; } }); t.at = {}; },
};
function ctl(t, e) { const i = t.ctl.length; t.ctl.push(e); t.down[i] = false; t.press[i] = 0; t.time[i] = -99;
  e.addEventListener('pointerdown', () => { t.down[i] = true; t.press[i] = 1; t.time[i] = clock; kick(t); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'keyup']) e.addEventListener(n, () => { t.down[i] = false; });
  e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { t.down[i] = true; t.press[i] = 1; t.time[i] = clock; } });
  e.addEventListener('focus', () => { if (e.matches(':focus-visible')) t.focus = i; kick(t); }); e.addEventListener('blur', () => { t.focus = -1; t.down[i] = false; }); return e; }
function btn(t, name, fn, parent = t.el) { const b = el('button', { type: 'button', 'aria-label': name }, parent); if (fn) b.onclick = () => { fn(); kick(t); }; return ctl(t, b); }
function range(t, name, min, max, step, key, say) { const r = el('input', { type: 'range', min, max, step, 'aria-label': name }, t.el); r.dataset.sync = key; r.say = say; r.oninput = () => { S[key] = +r.value; wet(); sync(r); kick(t); }; return ctl(t, r); }
function zone(t) { return t.zone = el('div', { class: 'zone' }, t.el); }
function turn(t, z) { let last = null, raw = 0; const flat = LOOKS[t.look].flat; const ang = e => { const r = z.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  z.addEventListener('pointerdown', e => { z.setPointerCapture(e.pointerId); last = flat ? e.clientX : ang(e); raw = S.tempo; t.drag = true; t.down[0] = true; t.press[0] = 1; kick(t); });
  z.addEventListener('pointermove', e => { if (last === null) return; const a = flat ? e.clientX : ang(e); let d = a - last; if (flat) d = -d * .014; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; last = a; raw = clamp(raw + d / (TAU * .75) * 160, 40, 200); S.tempo = Math.round(raw); t.dir = d; sync(); kick(t); });
  for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, () => { last = null; t.drag = false; t.down[0] = false; t.locked = clock; }); }
function sync(not) {
  for (const t of tiles) {
    for (const e of t.ctl) { const k = e.dataset.sync; if (!k) continue;
      if (e.type === 'range') { if (e !== not) e.value = S[k]; e.setAttribute('aria-valuetext', e.say(S[k])); }
      else if (k === 'name') { if (e !== not) e.value = S.name; }
      else if (k === 'tab') { const on = +e.dataset.i === S.tab; e.setAttribute('aria-selected', on); e.tabIndex = on ? 0 : -1; }
      else if (k === 'step') e.setAttribute('aria-pressed', !!S.steps[e.dataset.i >> 3][e.dataset.i & 7]);
      else if (k === 'clear') e.setAttribute('aria-label', S.undo ? 'Undo clear' : 'Clear the steps');
      else e.setAttribute('aria-checked', S[k]); }
    if (t.panel) t.panel.textContent = D.plan().rows.map(r => r.join(' ')).join(', ');
    if (t.say) t.say.textContent = `${S.name}. Handpan and rain, 40 minutes.`;
    t.dirty = true;
  }
}
// ---------- a small sound, only when the switch is on ----------
function wakeAudio() { if (audio) return audio.c.resume(); const c = new (window.AudioContext || window.webkitAudioContext)(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.connect(g).connect(c.destination);
  const b = c.createBuffer(1, c.sampleRate / 4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; audio = { c, f, g, noise: b }; wet(); }
function wet() { if (!audio) return; audio.f.frequency.value = D.hz; audio.f.Q.value = 20 * Math.log10(D.q); audio.g.gain.value = 10 ** (S.level / 20); }
function ping(hz, len, vol, to = hz) { const c = audio.c, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(hz, c.currentTime); o.frequency.exponentialRampToValueAtTime(to, c.currentTime + .08); g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + len); o.connect(g).connect(audio.f); o.start(); o.stop(c.currentTime + len); }
function tone(i) { if (S.sound && audio) [[1, 2.4, .5], [2, 1.6, .22], [3, 1, .1]].forEach(([k, l, v]) => ping(NOTES[i][2] * k, l, v)); }
function beatSound(i) { if (!S.sound || !audio) return; if (S.steps[0][i]) ping(130, .25, .8, 45); for (const [r, l, v] of [[1, .16, .4], [2, .05, .2]]) if (S.steps[r][i]) { const c = audio.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = audio.noise; g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + l); s.connect(g).connect(audio.f); s.start(); s.stop(c.currentTime + l); } }

// ---------- the clock ----------
class Tile {
  constructor(look, kind, host) { Object.assign(this, { look, kind, ctl: [], down: [], press: [], time: [], focus: -1, seen: false, born: null, next: 0, dirty: true, a: { tempo: 40, level: -48, x: .5, y: .5 }, sway: [0, 0], locked: -99, turned: -99, typed: -99 });
    this.el = el('div', { class: 't t-' + kind, 'data-kind': kind }, host); this.cv = el('canvas', { 'aria-hidden': 'true' }, this.el); this.c = this.cv.getContext('2d'); BUILD[kind](this);
    const tip = e => { const r = this.cv.getBoundingClientRect(); if (e.type === 'pointerdown' || this.held) { this.tip = [e.clientX - r.left, e.clientY - r.top]; this.tipAt = clock; this.held = true; kick(this); } }; this.el.addEventListener('pointerdown', tip); this.el.addEventListener('pointermove', tip); for (const n of ['pointerup', 'pointercancel']) this.el.addEventListener(n, () => { this.held = false; }); }
  size() { const w = this.el.clientWidth; if (!w) return; const d = Math.min(devicePixelRatio || 1, LOOKS[this.look].dpr || 3); this.w = w; this.h = (LOOKS[this.look].H || H)[this.kind] || H[this.kind]; this.el.style.height = this.h + this.el.offsetHeight - this.el.clientHeight + 'px'; this.cv.width = w * d; this.cv.height = this.h * d; this.d = d;
    const p = LOOKS[this.look].place[this.kind](w, this.h); this.p = p; (p.ctl || []).forEach((r, i) => put(this.ctl[i], r)); if (p.zone) put(this.zone, p.zone); this.mem = null; this.dirty = true; }
  // progress of the wake, from a to b milliseconds after the tile came into view
  up(a, b) { return S.motion || this.dirtyWake ? ease(clamp(((clock - this.born) * 1000 - a) / (b - a))) : 1; }
  since(t) { return clock - t; }
  draw(dt) { const k = 1 - Math.exp(-dt * 26); for (const n in this.a) this.a[n] = !S.motion || Math.abs(this.a[n] - S[n]) < .0004 ? S[n] : mix(this.a[n], S[n], k);
    this.press = this.press.map((p, i) => this.down[i] ? 1 : S.motion ? Math.max(0, p - dt * 3.4) : 0);
    const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); LOOKS[this.look].draw[this.kind](c, this, dt); }
}
function kick(t) { t.busy = clock + 1.4; t.next = 0; ask(); }
let asked = false, before = 0;
function ask() { if (!asked) { asked = true; requestAnimationFrame(frame); } }
function frame(ms) { asked = false; const now = ms / 1000, dt = clamp(now - before, 0, .1); before = now; clock = now;
  if (S.motion) { const o = Math.floor(S.beat * 2); S.beat += dt * S.tempo / 60; if (Math.floor(S.beat * 2) !== o) beatSound(D.step); if (S.run >= 0 && S.beat - S.run >= 16) S.run = -1; }
  let live = false;
  for (const t of tiles) { if (!t.seen || !t.w) continue; live = true; if (t.born === null) t.born = clock;
    const fast = clock < t.busy || clock - t.born < 1.8 || t.drag, L = LOOKS[t.look]; if (!S.motion && !t.dirty && !fast) continue; if (!fast && !t.dirty && clock < t.next) continue;
    const step = clamp(clock - (t.was || clock - .016), .001, .1); t.was = clock; t.next = clock + 1 / L.rest - .004; t.dirty = false; t.draw(step); }
  if (live) ask(); }
const eye = new IntersectionObserver(es => { for (const e of es) { const t = tiles.find(t => t.el === e.target); t.seen = e.isIntersecting; t.dirty = true; } ask(); }, { rootMargin: '40px' });
function again(look) { for (const t of tiles) if (!look || t.look === look) { t.born = null; t.mem = null; t.a = { tempo: 40, level: -48, x: .5, y: .5 }; } ask(); }
function setMode(m) { mode = m; document.documentElement.dataset.mode = m; for (const k in LOOKS) LOOKS[k].mode && LOOKS[k].mode(m); for (const t of tiles) { t.mem = null; t.dirty = true; } ask(); }
