// The sound of the instruments on a page of the gallery: a struck field, five partials of steel with a short thump before them; and a voice for each finger on a pad. The library makes no sound
// and an app has its own.
// It is off until a person turns it on. One switch for the page: sound(true) must be called in a tap or a key, or the browser keeps the page silent.
let ctx, out, loud = false;
function ready() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); out = ctx.createDynamicsCompressor(); const all = ctx.createGain(); all.gain.value = 0.7; out.connect(all).connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume();
}
/** Turns the sound on or off for the page, and says how it is. With no argument it only says it. */
export function sound(on = loud) {
  if (on !== loud) { loud = on; if (on) ready(); else { hush(); ctx?.suspend(); } }
  return loud;
}
/** A phone lets a page sound when a finger goes up, not when it comes down. */
export const wake = () => { if (loud) ready(); };
/** One note. soft: 1 in the middle of a field, less at its edge. */
export function tone(midi, strength, soft = 1) {
  if (!loud || !Number.isFinite(midi)) return;
  ready();
  const f = 440 * 2 ** ((midi - 69) / 12), t = ctx.currentTime, long = midi < 55 ? 4.5 : 3;
  for (const [ratio, level, time] of [[1, 1, long], [1.0025, 0.28, long * 0.8], [2, 0.42, long * 0.6], [3, 0.36 * (1.6 - soft), long * 0.45], [4, 0.2 * strength, long * 0.5], [0.5, 0.6, 0.07]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2 * strength * level, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(out); o.start(t); o.stop(t + time);
  }
}
/** The note of a hit, from the detail of partchange. */
export const struck = ({ value, strength, at }) => tone(+value, strength, 1 - Math.hypot(at.x, at.y) / 3);

// ---- the pads: one voice for each finger, as long as it is down. Right is bright. With lanes up is the note; without them up is the edge of the filter, on a chord that stays ----
const voices = new Map(), hz = midi => 440 * 2 ** ((midi - 69) / 12), SLIDE = 0.03;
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
  gain.gain.setTargetAtTime(0.25, ctx.currentTime, 0.012);
  return { gain, filter, sources };
}
/** A finger on a pad, from the detail of partchange. pad: any name of the pad, for its fingers are its own. */
export function glide(pad, { phase, finger, at, lane }) {
  const key = `${pad} ${finger}`, lanes = Number.isFinite(parseFloat(lane));
  let v = voices.get(key);
  if (phase === 'up') { voices.delete(key); if (v) { v.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.09); for (const [o] of v.sources) o.stop(ctx.currentTime + 0.8); } return; }
  if (!loud) return;
  ready();
  if (!v) voices.set(key, v = voice(lanes ? [+lane] : [45, 52, 60, 64]));
  const t = ctx.currentTime;
  v.filter.frequency.setTargetAtTime(260 * 26 ** at.x, t, SLIDE);
  v.filter.Q.setTargetAtTime(lanes ? 2 : 0.5 + 17 * at.y, t, SLIDE);
  if (lanes) for (const [o, off] of v.sources) o.frequency.setTargetAtTime(hz(+lane) * off, t, SLIDE);
}
/** Each voice ends now. */
export function hush() { for (const v of voices.values()) for (const [o] of v.sources) o.stop(); voices.clear(); }

// ---- a dial, a number and a fader: a short tone, higher with the value; a fader has one note, and it is louder ----
let last = 0;
/** What a dial says, from the detail of partchange. No more than twelve in a second. */
export function turned(form, { at }) {
  if (!loud || performance.now() - last < 80) return;
  last = performance.now();
  if (form === 'fader') { if (at) tone(50, at * 0.8); } else tone(50 + Math.round(at * 24), 0.35);
}
