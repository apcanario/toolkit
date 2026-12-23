// The page: it mounts the part in each shadow root, wears the looks, has the chords, and makes the sound. Sound and chords are of this page alone.
const { mount } = $core, { wear } = $pads, root = document.documentElement;
const lookOf = host => LOOKS[`${host.dataset.look} ${host.dataset.pad}`];
const parts = [...document.querySelectorAll('.host')].map(host => {
  const part = host.shadowRoot.querySelector('[data-part]');
  mount(host.shadowRoot);
  wear(part, lookOf(host));
  part.addEventListener('partchange', e => hear(part, host, e.detail));
  return part;
});
const button = (id, turned) => { const el = document.getElementById(id); el.addEventListener('click', () => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); turned(on); }); return el; };

// ---- sound: one voice for each finger. Up is pitch, right is bright; on the filter of groovebox up is the edge of the filter, on a chord that stays ----
let ctx, out, loud = true;
const voices = new Map(), hz = midi => 440 * 2 ** ((midi - 69) / 12), GLIDE = 0.03;
function ready() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); out = ctx.createDynamicsCompressor(); const all = ctx.createGain(); all.gain.value = 0.5; out.connect(all).connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume();
}
function voice(notes) {
  const gain = ctx.createGain(), filter = ctx.createBiquadFilter(), sources = [];
  filter.type = 'lowpass';
  gain.gain.value = 0;
  for (const note of notes) for (const [type, level, off] of [['triangle', 0.5, 1], ['sawtooth', 0.16, 1.004]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(note) * off; g.gain.value = level / Math.sqrt(notes.length);
    o.connect(g).connect(filter); o.start();
    sources.push([o, off]);
  }
  filter.connect(gain).connect(out);
  gain.gain.setTargetAtTime(0.34, ctx.currentTime, 0.012);
  return { gain, filter, sources };
}
function hear(part, host, { phase, finger, at, lane, by }) {
  const key = `${host.dataset.look} ${host.dataset.pad} ${finger}`, filter = host.dataset.look === 'grv' && host.dataset.pad === 'touch-pad';
  if (phase === 'up') { const v = voices.get(key); voices.delete(key); if (v) { v.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.09); v.sources.forEach(([o]) => o.stop(ctx.currentTime + 0.8)); } return; }
  if (!loud) return;
  ready();
  const own = lane === undefined ? 45 + 24 * at.y : +lane, t = ctx.currentTime;
  let v = voices.get(key);
  if (!v) voices.set(key, v = voice(filter ? [45, 52, 60, 64] : [own]));
  v.filter.frequency.setTargetAtTime(260 * 26 ** at.x, t, GLIDE);
  v.filter.Q.setTargetAtTime(filter ? 0.5 + 17 * at.y : 2, t, GLIDE);
  if (filter) return;
  // on the plate of rdr the pitch leans to the finger while it moves, and goes back to the note
  const range = part.querySelector('[data-el="y"]'), lean = lane !== undefined && range.max > 12 ? 0.34 * (+range.min + at.y * (range.max - range.min) - own) : 0;
  for (const [o, off] of v.sources) { o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(hz(own + lean) * off, t, GLIDE); if (lean) o.frequency.setTargetAtTime(hz(own) * off, t + 0.08, 0.2); }
}
// a phone lets a page sound when a finger goes up, not when it comes down
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (loud) ready(); }, true);
button('sound', on => { loud = on; if (on) return ready(); for (const v of voices.values()) v.sources.forEach(([o]) => o.stop()); voices.clear(); ctx?.suspend(); });

// ---- chords, as groovebox makes its lanes (src/music/harmony.ts:61): the scale from the root up an octave, and the three notes of the chord are wide ----
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], SCALE = [2, 4, 6, 7, 9, 11, 1], CHORDS = [['D', 62, [0, 4, 7]], ['A', 57, [0, 4, 7]], ['Bm', 59, [0, 3, 7]], ['G', 55, [0, 4, 7]]];
let chord = 0;
document.getElementById('chord').addEventListener('click', () => {
  chord = (chord + 1) % CHORDS.length;
  const [name, low, tones] = CHORDS[chord], next = CHORDS[(chord + 1) % CHORDS.length][0];
  for (const part of parts) {
    if (!part.querySelector('[data-el="chord"]')) continue;
    part.querySelector('[data-el="now"]').textContent = name;
    part.querySelector('[data-el="next"]').textContent = next;
    const old = [...part.querySelectorAll('[data-el="lane"]')], fresh = [];
    for (let n = low; n <= low + 12; n++) {
      if (!SCALE.includes(n % 12)) continue;
      const lane = old[0].cloneNode(), tone = tones.indexOf((n - low) % 12), word = NAMES[n % 12];
      lane.removeAttribute('data-hit');
      lane.dataset.value = n; lane.toggleAttribute('data-wide', tone >= 0);
      lane.textContent = tone < 0 ? word : `${word} · ${['root', '3rd', '5th'][tone]}`;
      fresh.push(lane);
    }
    old[0].before(...fresh);
    old.forEach(l => l.remove());
  }
});

const dark = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of document.querySelectorAll('.host')) host.dataset.mode = root.dataset.mode; for (const part of parts) wear(part, lookOf(part.getRootNode().host)); };
// rdr is dark, the other two apps are light: the page opens as the device is
const night = matchMedia('(prefers-color-scheme: dark)').matches;
button('dark', dark).setAttribute('aria-pressed', night);
dark(night);
