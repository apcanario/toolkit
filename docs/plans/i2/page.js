// The page: it mounts the part in each shadow root, wears the looks, and makes the sound (ui/gallery/board_sound.js). Here the sound is on, for the page is an instrument.
const { mount } = $core, { play, wear } = $handpan, { sound, struck, tone, wake } = $sound, root = document.documentElement;
const parts = [...document.querySelectorAll('.host')].map(host => {
  const part = host.shadowRoot.querySelector('[data-part]');
  mount(host.shadowRoot);
  wear(part, LOOKS[host.dataset.look]);
  part.addEventListener('partchange', e => { if (loud) sound(true); struck(e.detail); });
  return part;
});
const button = (id, turned) => { const el = document.getElementById(id); el.addEventListener('click', () => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); turned(on); }); return el; };
let loud = true;
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (loud) sound(true); wake(); }, true);
button('sound', on => { loud = on; sound(on); });

// ---- a tune that the page plays by itself, on each look that is in view ----
const seen = new Set(), watch = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) seen[isIntersecting ? 'add' : 'delete'](target); });
for (const host of document.querySelectorAll('.host')) watch.observe(host);
const TUNE = [[50, 0.8], [57, 0.5], [60, 0.6], [65, 0.7], [64, 0.5], [60, 0.5], [50, 0.7], [58, 0.5], [62, 0.7], [69, 0.8], [67, 0.5], [62, 0.5]];
let timer, step = 0;
const next = () => { const [value, strength] = TUNE[step++ % TUNE.length]; tone(value, strength, 0.9); for (const part of parts) if (seen.has(part.getRootNode().host)) play(part, value, strength); };
button('tune', on => { clearInterval(timer); if (on) { if (loud) sound(true); step = 0; next(); timer = setInterval(next, 420); } });

const turn = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of document.querySelectorAll('.host')) host.dataset.mode = root.dataset.mode; for (const part of parts) wear(part, LOOKS[part.getRootNode().host.dataset.look]); };
button('dark', turn);
turn(false);
