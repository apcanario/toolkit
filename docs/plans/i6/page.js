// The page: one beat and its switches in all looks, and one week plan. A step that one turns in one look is turned in all of them, for it is one song. The clock and the sound are of this page alone.
const { mount } = $core, { now } = $grid, { bar } = $queue, root = document.documentElement;
const hosts = [...document.querySelectorAll('.host')], seen = new Set(), parts = new Map(), SONG = { beat: null, switches: null, week: null }, STEPS = 8, TEMPO = 104, LENGTH = 30 / TEMPO;
const all = (el, selector) => [...el.querySelectorAll(selector)], stepsOf = part => all(part, '[data-el="row"]').map(row => all(row, '[data-el="step"]')), itemsOf = part => all(part, '[data-el="channel"]'), is = (el, state) => el.getAttribute(state) === 'true';
const readSteps = part => stepsOf(part).map(row => row.map(s => is(s, 'aria-pressed'))), readItems = part => itemsOf(part).map(i => ({ on: is(i.querySelector('button'), 'aria-checked'), waiting: i.dataset.waiting }));
for (const host of hosts) {
  const at = host.shadowRoot, grid = at.querySelector('[data-part="step-grid"]'), queue = at.querySelector('[data-part="queued-switch"]'), song = host.dataset.kind;
  parts.set(host, { grid, queue, song });
  mount(at);
  SONG[song] ??= readSteps(grid);
  if (queue) SONG.switches ??= readItems(queue);
  // the change is in the page after the event: then the others follow
  at.addEventListener('partchange', e => {
    const { phase, row, step, on } = e.detail;
    if (phase === 'turn') return;
    if (phase) queueMicrotask(() => { SONG.switches = readItems(queue); others(host); }); else { SONG[song][row][step] = on; others(host); }
  });
}
const others = host => { for (const other of seen) if (other !== host) follow(other); };
function follow(host) {
  const { grid, queue, song } = parts.get(host);
  stepsOf(grid).forEach((row, r) => row.forEach((s, i) => { if (is(s, 'aria-pressed') !== SONG[song][r][i]) s.setAttribute('aria-pressed', SONG[song][r][i]); }));
  if (queue) itemsOf(queue).forEach((item, i) => { const { on, waiting } = SONG.switches[i], b = item.querySelector('button'); if (waiting) item.dataset.waiting = waiting; else delete item.dataset.waiting; if (is(b, 'aria-checked') !== on) b.setAttribute('aria-checked', on); $core.sync(queue); });
  if (song === 'beat') now(grid, playing ? shown : null);
}
/** The bar line: what waits turns, in the song and in each look that one sees. */
function turn() {
  SONG.switches = SONG.switches.map(({ on, waiting }) => ({ on: waiting ? waiting === 'on' : on }));
  for (const host of seen) { const { queue } = parts.get(host); if (queue) bar(queue); follow(host); }
}
// what is out of sight changes when it comes near
let playing = false, shown = 0;
const near = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting) { seen.add(target); follow(target); } else seen.delete(target); }, { rootMargin: '30% 0px' });
for (const host of hosts) near.observe(host);
// today, in the week plans
for (const { grid, song } of parts.values()) if (song === 'week') { const today = (new Date().getDay() + 6) % 7; now(grid, today); for (const row of stepsOf(grid)) row[today].setAttribute('aria-current', 'date'); }
const button = (id, turned) => { const el = document.getElementById(id), put = on => { el.setAttribute('aria-pressed', on); turned(on); }; el.addEventListener('click', () => put(el.getAttribute('aria-pressed') !== 'true')); return put; };

// ---- the sound: the beat that one sees, a bass and keys under it. A switch lets its instrument sound or not ----
let ctx, out, noise, next = 0, count = 0, timer = 0;
const hz = midi => 440 * 2 ** ((midi - 69) / 12), BASS = [38, 0, 38, 0, 41, 0, 36, 38], KEYS = { 0: [62, 65, 69], 3: [62, 67, 70], 6: [60, 65, 69] };
function build() {
  ctx = new AudioContext({ latencyHint: 'interactive' }); out = ctx.createGain(); out.gain.value = 0.7;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
}
function ping({ type, from, down, long, loud, at }) {
  const g = ctx.createGain(); let s;
  if (type === 'noise') { s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = from; s.connect(f).connect(g); }
  else { s = ctx.createOscillator(); s.type = type; s.frequency.setValueAtTime(from, at); if (down) s.frequency.exponentialRampToValueAtTime(down, at + 0.09); s.connect(g); }
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, at + long);
  g.connect(out); s.start(at); s.stop(at + long + 0.05);
}
const VOICE = [{ type: 'sine', from: 150, down: 46, long: 0.3, loud: 0.9 }, { type: 'noise', from: 1600, long: 0.16, loud: 0.34 }, { type: 'noise', from: 7800, long: 0.05, loud: 0.2 }];
function strike(i, at) {
  const [drums, bass, keys] = SONG.switches.map(s => s.on);
  if (drums) SONG.beat.forEach((row, r) => { if (row[i]) ping({ ...VOICE[r], at }); });
  if (bass && BASS[i]) ping({ type: 'triangle', from: hz(BASS[i]), long: 0.32, loud: 0.5, at });
  if (keys) for (const n of KEYS[i] ?? []) ping({ type: 'triangle', from: hz(n), long: 0.7, loud: 0.16, at });
}
/** The clock looks a little ahead, and what one sees comes when it sounds. */
function clock() {
  while (next < ctx.currentTime + 0.1) {
    const i = count % STEPS, at = next, wait = Math.max(0, (at - ctx.currentTime) * 1000);
    if (!i) turn();
    strike(i, at);
    setTimeout(() => { if (!playing) return; shown = i; for (const host of seen) if (parts.get(host).song === 'beat') now(parts.get(host).grid, i); }, wait);
    count++; next += LENGTH;
  }
}
button('play', on => {
  playing = on; clearInterval(timer);
  if (!on) return ctx?.suspend();
  if (!ctx) build();
  ctx.resume(); count = 0; next = ctx.currentTime + 0.06; timer = setInterval(clock, 25);
});
const dark = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; };
button('dark', dark)(matchMedia('(prefers-color-scheme: dark)').matches);
