// The page: one mixer in all looks. A value that one sets in one look is set in all of them, for it is one mixer. The sound is of this page alone.
const { mount, sync } = $core, { level } = $meter, root = document.documentElement;
const hosts = [...document.querySelectorAll('.host')], values = {}, seen = new Set(), partsOf = new Map(), CHANNELS = ['drums', 'bass', 'keys'];
const words = v => v < 0.001 ? 'silent' : `${Math.round(20 * Math.log10(v))} dB`;
for (const host of hosts) {
  const parts = new Map([...host.shadowRoot.querySelectorAll('[data-name]')].map(p => [p.dataset.name, p]));
  partsOf.set(host, parts);
  mount(host.shadowRoot);
  for (const [name, part] of parts) values[name] = +part.querySelector('[data-el="input"]').value;
  host.shadowRoot.addEventListener('partchange', e => {
    const name = e.target.dataset.name;
    values[name] = e.detail.value;
    for (const other of seen) if (other !== host) follow(other, name);
    turn(name);
  });
}
function follow(host, only) {
  for (const [name, part] of partsOf.get(host)) {
    const input = part.querySelector('[data-el="input"]');
    if ((only && name !== only) || +input.value === values[name]) continue;
    input.value = values[name];
    sync(part);
  }
}
// what is out of sight changes when it comes near
const near = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting) { seen.add(target); follow(target); } else seen.delete(target); }, { rootMargin: '30% 0px' });
for (const host of hosts) near.observe(host);
const button = (id, turned) => { const el = document.getElementById(id), put = on => { el.setAttribute('aria-pressed', on); turned(on); }; el.addEventListener('click', () => put(el.getAttribute('aria-pressed') !== 'true')); return put; };

// ---- the sound: a loop of two bars. Three channels, each with its level and its meter; then the tone of all, an echo and a room ----
let ctx, bus, muted = false, playing = false, step = 0, next = 0, timer = 0;
const strips = {}, hz = midi => 440 * 2 ** ((midi - 69) / 12), GLIDE = 0.02;
function build() {
  ctx = new AudioContext({ latencyHint: 'interactive' });
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const tone = ctx.createBiquadFilter(), echo = ctx.createDelay(2), again = gain(0.42), wet = gain(0), room = ctx.createConvolver(), space = gain(0), out = gain(1), soft = ctx.createDynamicsCompressor(), noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  tone.type = 'lowpass'; tone.Q.value = 1.1;
  const rnd = noise.getChannelData(0); for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random() * 2 - 1;
  const hall = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate); for (const c of [0, 1]) { const d = hall.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  room.buffer = hall;
  tone.connect(out); tone.connect(wet).connect(echo).connect(again).connect(echo); echo.connect(out); tone.connect(space).connect(room).connect(out);
  out.connect(soft).connect(ctx.destination);
  for (const name of CHANNELS) { const fader = gain(0), ear = ctx.createAnalyser(); ear.fftSize = 1024; ear.smoothingTimeConstant = 0; fader.connect(tone); fader.connect(ear); strips[name] = { fader, ear, wave: new Float32Array(1024), now: 0 }; }
  bus = { tone, echo, wet, space, out, noise };
  for (const name of Object.keys(values)) turn(name);
}
/** A value of the mixer goes to the sound. */
function turn(name) {
  if (!ctx) return;
  const v = values[name], to = (param, value) => param.setTargetAtTime(value, ctx.currentTime, GLIDE);
  if (name === 'tone') to(bus.tone.frequency, 120 * 150 ** (v / 100));
  if (name === 'echo') to(bus.wet.gain, 0.9 * v / 100);
  if (name === 'space') to(bus.space.gain, 1.1 * v / 100);
  if (name === 'tempo') to(bus.echo.delayTime, 45 / v);
  if (strips[name]) to(strips[name].fader.gain, 1.3 * (v / 100) ** 1.7);
}
function ping(to, { type = 'sine', from, down, long, loud, at, q }) {
  const g = ctx.createGain(); let s;
  if (type === 'noise') { s = ctx.createBufferSource(); s.buffer = bus.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = from; s.connect(f).connect(g); }
  else { s = ctx.createOscillator(); s.type = type; s.frequency.setValueAtTime(from, at); if (down) s.frequency.exponentialRampToValueAtTime(down, at + 0.09); if (q) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(q, at); f.frequency.exponentialRampToValueAtTime(q / 5, at + long); s.connect(f).connect(g); } else s.connect(g); }
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, at + long);
  g.connect(to); s.start(at); s.stop(at + long + 0.05);
}
const BASS = [38, 0, 0, 38, 0, 0, 41, 0, 38, 0, 45, 0, 0, 43, 0, 41, 34, 0, 0, 34, 0, 0, 38, 0, 36, 0, 0, 36, 0, 40, 0, 43], KEYS = { 0: [62, 65, 69, 72], 6: [62, 65, 69], 11: [65, 69, 74], 16: [58, 62, 65, 69], 22: [60, 64, 67], 27: [64, 67, 72] };
function strike(i, at) {
  const { drums, bass, keys } = strips;
  if (i % 4 === 0) ping(drums.fader, { from: 150, down: 46, long: 0.3, loud: 0.9, at });
  if (i % 8 === 4) ping(drums.fader, { type: 'noise', from: 1600, long: 0.16, loud: 0.34, at });
  if (i % 2 === 0 || i % 16 === 15) ping(drums.fader, { type: 'noise', from: 7800, long: i % 8 === 6 ? 0.14 : 0.045, loud: 0.2, at });
  if (BASS[i]) ping(bass.fader, { type: 'sawtooth', from: hz(BASS[i]), long: 0.3, loud: 0.5, at, q: 900 });
  for (const n of KEYS[i] ?? []) ping(keys.fader, { type: 'triangle', from: hz(n), long: 0.8, loud: 0.24, at, q: 3200 });
}
function clock() { while (next < ctx.currentTime + 0.12) { strike(step, next); step = (step + 1) % 32; next += 15 / values.tempo; } }
function start() {
  if (!ctx) build();
  ctx.resume();
  if (playing) return;
  playing = true; next = ctx.currentTime + 0.05; step = 0;
  bus.out.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, GLIDE);
  timer = setInterval(clock, 25);
  watch();
}
function stop() { playing = false; clearInterval(timer); if (ctx) bus.out.gain.setTargetAtTime(0, ctx.currentTime, 0.05); }
// the meters: what is behind each fader, in each frame, to the looks that one sees. Muted, they go on
function watch() {
  let any = false;
  for (const name of CHANNELS) {
    const s = strips[name]; let top = 0;
    s.ear.getFloatTimeDomainData(s.wave);
    for (const v of s.wave) top = Math.max(top, Math.abs(v));
    const scaled = top < 0.004 ? 0 : Math.max(0, Math.min(1, 1 + Math.log10(top) / 2.1));
    s.now = Math.max(scaled, s.now - 0.035);
    any ||= s.now > 0;
    for (const host of seen) level(partsOf.get(host).get(name).querySelector('[data-part="meter"]'), s.now, words(top));
  }
  if (playing || any) requestAnimationFrame(watch);
}
button('play', on => on ? start() : stop());
button('mute', on => { muted = on; if (ctx) bus.out.gain.setTargetAtTime(on || !playing ? 0 : 0.8, ctx.currentTime, GLIDE); });
const dark = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; };
button('dark', dark)(matchMedia('(prefers-color-scheme: dark)').matches);
