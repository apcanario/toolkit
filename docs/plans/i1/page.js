// The page: it mounts the part in each shadow root, wears the looks, and makes the sound. The sound is of this page alone.
const { mount } = $core, { play, wear } = $handpan, root = document.documentElement;
const parts = [...document.querySelectorAll('.host')].map(host => {
  const part = host.shadowRoot.querySelector('[data-part]');
  mount(host.shadowRoot);
  wear(part, LOOKS[host.dataset.look]);
  part.addEventListener('partchange', e => { const { value, strength, at } = e.detail; tone(+value, strength, 1 - Math.hypot(at.x, at.y) / 3); });
  return part;
});
const button = (id, turned) => { const el = document.getElementById(id); el.addEventListener('click', () => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); turned(on); }); return el; };

// ---- sound: five partials of a struck steel field, with a short thump before them ----
let ctx, out, loud = true;
function ready() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); out = ctx.createDynamicsCompressor(); const all = ctx.createGain(); all.gain.value = 0.7; out.connect(all).connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume();
}
function tone(midi, strength, soft) {
  if (!loud) return;
  ready();
  const f = 440 * 2 ** ((midi - 69) / 12), t = ctx.currentTime, long = midi < 55 ? 4.5 : 3;
  for (const [ratio, level, time] of [[1, 1, long], [1.0025, 0.28, long * 0.8], [2, 0.42, long * 0.6], [3, 0.36 * (1.6 - soft), long * 0.45], [4, 0.2 * strength, long * 0.5], [0.5, 0.6, 0.07]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2 * strength * level, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(out); o.start(t); o.stop(t + time);
  }
}
// a phone lets a page sound when a finger goes up, not when it comes down
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (loud) ready(); }, true);
button('sound', on => { loud = on; if (!on) ctx?.suspend(); else ready(); });

// ---- a tune that the page plays by itself, on all of them ----
const TUNE = [[50, 0.8], [57, 0.5], [60, 0.6], [65, 0.7], [64, 0.5], [60, 0.5], [50, 0.7], [58, 0.5], [62, 0.7], [69, 0.8], [67, 0.5], [62, 0.5]];
let timer, step = 0;
const next = () => { const [value, strength] = TUNE[step++ % TUNE.length]; tone(value, strength, 0.9); for (const part of parts) play(part, value, strength); };
button('tune', on => { clearInterval(timer); if (on) { step = 0; next(); timer = setInterval(next, 420); } });

const dark = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of document.querySelectorAll('.host')) host.dataset.mode = root.dataset.mode; for (const part of parts) wear(part, LOOKS[part.getRootNode().host.dataset.look]); };
// two of the three apps are dark: the page opens so
button('dark', dark).setAttribute('aria-pressed', true);
dark(true);
