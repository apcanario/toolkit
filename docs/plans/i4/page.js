// The page: it dresses the shadow roots, mounts the part in each, wears the looks, has the chords, and makes the sound (ui/gallery/board_sound.js). Here the sound is on, for the page is an instrument.
const { mount } = $core, { wear } = $pads, { glide, hush, sound, wake } = $sound, root = document.documentElement, SHEETS = JSON.parse(document.getElementById('sheets').textContent), made = {};
const sheet = name => made[name] ??= (() => { const s = new CSSStyleSheet(); s.replaceSync(SHEETS[name]); return s; })();
const hosts = [...document.querySelectorAll('.host')], lookOf = host => LOOKS[`${host.dataset.look} ${host.dataset.pad}`];
let loud = true;
const parts = hosts.map((host, i) => {
  const { look, pad } = host.dataset, part = host.shadowRoot.querySelector('[data-part]');
  host.shadowRoot.adoptedStyleSheets = ['lib', look, `${look} ${pad}`].map(sheet);
  mount(host.shadowRoot);
  part.addEventListener('partchange', e => { if (loud) sound(true); glide(i, e.detail); });
  return part;
});
const button = (id, turned) => { const el = document.getElementById(id); el.addEventListener('click', () => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); turned(on); }); return el; };
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (loud) sound(true); wake(); }, true);
button('sound', on => { loud = on; if (!on) hush(); sound(on); });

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
      const lane = old[0].cloneNode(true), tone = tones.indexOf((n - low) % 12), word = NAMES[n % 12];
      lane.removeAttribute('data-hit'); lane.removeAttribute('data-chosen');
      lane.dataset.value = n; lane.toggleAttribute('data-wide', tone >= 0);
      lane.querySelector('[data-el="name"]').textContent = tone < 0 ? word : `${word} · ${['root', '3rd', '5th'][tone]}`;
      fresh.push(lane);
    }
    old[0].before(...fresh);
    old.forEach(l => l.remove());
  }
});

const dark = on => { root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; parts.forEach((part, i) => wear(part, lookOf(hosts[i]))); };
// half of the apps are dark at home, the others light: the page opens as the device is
const night = matchMedia('(prefers-color-scheme: dark)').matches;
button('dark', dark).setAttribute('aria-pressed', night);
dark(night);
