// The page: it puts the parts of one look, or one part of all looks, in shadow roots of their own, and it is the app: it writes, says what it heard, and has the one clock of the breath.
const { mount, sync } = $core, DATA = JSON.parse(document.getElementById('data').textContent);
const at = id => document.getElementById(id), list = at('list'), asked = new URLSearchParams(location.hash.slice(1));
const sheet = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const LIB = sheet(`:host { all: initial; display: block; } ${DATA.lib}`), worn = {}; // look -> its sheet
const still = matchMedia('(prefers-reduced-motion: reduce)');

// ---- the breath: four seconds in, six out; one clock for the ring, its small form and the scenes
const IN = 4, OUT = 6, began = performance.now(), frozen = asked.has('at') ? +asked.get('at') : null; // #at=2.8: the breath stands at that second, for the pictures
let stopped = 0, off = 0; // the time at which it stopped; how long it stood
const seconds = () => frozen ?? ((stopped || performance.now()) - began - off) / 1000;
const smooth = x => x * x * (3 - 2 * x);
const levelAt = t => { const s = ((t % (IN + OUT)) + IN + OUT) % (IN + OUT); return smooth(s < IN ? s / IN : 1 - (s - IN) / OUT); };
const level = (before = 0) => levelAt(seconds() - before);
const goesIn = () => seconds() % (IN + OUT) < IN;
const ringNow = () => stopped ? { text: 'Unwind' } : { at: level(), key: `${Math.floor(seconds() / (IN + OUT))}${goesIn()}`, word: goesIn() ? 'in' : 'out', text: 'Unwind · 4:32 left', run: off };

let live = []; // what stops when other tiles come: functions
const each = (root, name) => [...root.querySelectorAll(`[data-el="${name}"]`)];

// ---- the sound of the bands: one tone for a hit, when a person has turned it on
let sound = null;
function tone(note, strength) {
  if (!sound) return;
  const start = sound.currentTime, pitch = 440 * 2 ** ((note - 69) / 12);
  for (const [times, loud, long] of [[1, 0.3, 3], [2, 0.12, 2], [3, 0.08, 1.2]]) {
    const wave = new OscillatorNode(sound, { frequency: pitch * times }), fade = new GainNode(sound, { gain: 0 });
    fade.gain.setValueAtTime(0, start); fade.gain.linearRampToValueAtTime(loud * strength, start + 0.005); fade.gain.exponentialRampToValueAtTime(0.0001, start + long);
    wave.connect(fade).connect(sound.destination); wave.start(start); wave.stop(start + long);
  }
}

// ---- what each part needs of its app
const APP = {
  'slider-ticks': (root, say) => root.addEventListener('partchange', e => { if ('tick' in e.detail) { navigator.vibrate?.(5); say(`Tick ${e.detail.tick} of 10`); } }),
  'tick-row': (root, say) => root.addEventListener('partchange', e => {
    if (e.detail.phase === 'back') say('Refused: it is as it was');
    if (e.detail.phase !== 'turn') return;
    const bad = e.target.textContent.includes('letter');
    say('');
    e.detail.until = new Promise((done, no) => setTimeout(bad ? no : done, 700));
  }),
  'edit-list': (root, say) => {
    const names = () => { for (const row of each(root, 'row')) { const name = row.querySelector('[data-el="name"]'), word = name.value; for (const [el, text] of [['up', `Move ${word} up`], ['down', `Move ${word} down`], ['remove', `Remove ${word}`]]) row.querySelector(`[data-el="${el}"]`).ariaLabel = text; name.ariaLabel = 'Name'; } };
    root.addEventListener('partchange', e => {
      const { what, text, item } = e.detail;
      if (what === 'add') { const last = each(root, 'row').at(-1), row = (last ?? root.model).cloneNode(true), name = row.querySelector('[data-el="name"]'); name.setAttribute('value', text); name.value = text; row.dataset.value = `new-${performance.now()}`; root.querySelector('[data-el="new"]').before(row); }
      say({ rename: `Now ${text}`, move: 'Moved', remove: `Removed ${item?.querySelector('[data-el="name"]').value}`, add: `Added ${text}` }[what]);
      setTimeout(() => { names(); root.host.style.height = `${DATA.parts['edit-list'].high + 52 * Math.max(0, each(root, 'row').length - 3)}px`; });
    });
    root.model = each(root, 'row')[0].cloneNode(true);
  },
  'long-press': (root, say) => { root.addEventListener('click', e => { const el = e.target.closest('[data-el="held"]'); if (el) say(`Tap: ${el.textContent}`); }); root.addEventListener('partchange', e => { if (e.detail.hold) say(`Held: ${e.target.textContent}`); }); },
  'grouped-list': (root, say) => root.addEventListener('partchange', e => { if (e.detail.open) { say('All rows are there'); root.host.style.height = `${DATA.parts['grouped-list'].high + 60}px`; } }),
  'hidden-controls': (root, say) => root.addEventListener('partchange', e => say(e.detail.hidden ? 'Away. Touch it' : '')),
  bands: (root, say) => root.addEventListener('partchange', e => { if (e.detail.strength) { tone(+e.detail.value, e.detail.strength); say(e.detail.item.textContent); } }),
  'breath-ring': root => {
    const part = root.querySelector('[data-part="breath-ring"]'), read = () => ringNow();
    $breath_ring.follow(part, read);
    root.addEventListener('click', e => { if (!e.target.closest('[data-el="ring"]')) return; if (stopped) { off += performance.now() - stopped; stopped = 0; } else stopped = performance.now(); for (const f of live) f.again?.(); });
    // out of the page it asks no more: its clock throws, and the part stops its ring (breath-ring.js)
    const stop = () => $breath_ring.follow(part, () => { throw new Error('gone'); });
    stop.again = () => $breath_ring.follow(part, read);
    live.push(stop);
  },
  halo: root => {
    const part = root.querySelector('[data-part="breath-ring"]');
    let timer = 0;
    const turn = () => { clearTimeout(timer); if (frozen !== null) return $breath_ring.phase(part, 'in'); if (stopped) return $breath_ring.phase(part, null); $breath_ring.phase(part, goesIn() ? 'in' : 'out'); const s = seconds() % (IN + OUT); timer = setTimeout(turn, ((s < IN ? IN : IN + OUT) - s) * 1000 + 20); };
    const stop = () => clearTimeout(timer);
    stop.again = turn;
    turn(); live.push(stop);
  },
  scenes: (root, say, look) => {
    const canvas = root.querySelector('canvas'), { scene, colours } = SCENES[look];
    // a token to numbers: the browser paints it, and one reads the paint
    const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), probe = document.createElement('i');
    let list = null, mode = '';
    const read = () => {
      if (mode !== root.host.dataset.mode) { mode = root.host.dataset.mode; root.append(probe); list = colours.map(name => { probe.style.color = `var(${name})`; pen.clearRect(0, 0, 1, 1); pen.fillStyle = getComputedStyle(probe).color; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; }); probe.remove(); }
      return { name: 'scene', colours: list, level: level(), before: s => level(s), t: seconds() };
    };
    const ink = ([r, g, b, a]) => `rgb(${r} ${g} ${b} / ${a})`, stage = (el, how) => $stage.stage(el, { ...how, draw: (g, t, still) => canvas.isConnected && how.draw(g, t, still) });
    const show = $scenes.scenes(canvas, { stage, drawings: { scene: (g, f) => scene(g, f, ink) }, read, fade: 0.4, failed: (name, e) => { throw e; } });
    const seen = new IntersectionObserver(l => show?.run(l.at(-1).isIntersecting, !still.matches && frozen === null));
    seen.observe(canvas);
    const stop = () => { seen.disconnect(); show?.run(false); };
    stop.mode = () => show?.run(true, !still.matches && frozen === null);
    live.push(stop);
  },
};

function tile(look, part, alone) {
  const { name, high, say } = DATA.parts[part], figure = document.createElement('figure'), title = document.createElement('figcaption'), first = document.createElement('b'), said = document.createElement('span'), host = document.createElement('div');
  first.textContent = alone ? name : DATA.looks[look].name; said.textContent = say; said.role = 'status';
  title.append(first, said);
  Object.assign(host, { className: 'host' }); Object.assign(host.dataset, { look, of: part, mode: document.documentElement.dataset.mode }); host.style.height = `${high}px`;
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [LIB, worn[look] ??= sheet(DATA.looks[look].css)];
  const cell = document.createElement('div'); cell.style.cssText = 'height:100%;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)'; cell.innerHTML = DATA.looks[look].html[part]; root.append(cell);
  figure.append(title, host); list.append(figure);
  APP[part]?.(root, text => { said.textContent = text || say; }, look);
  live.push(mount(root));
  if (part === 'fit') document.fonts.load(`16px "${look}/"`).finally(() => document.fonts.ready.then(() => $fit.fitAll(root)));
}
function show() {
  for (const stop of live) stop();
  live = []; list.replaceChildren();
  const look = at('look').value, part = at('part').value;
  const looks = look ? [look] : Object.keys(DATA.looks), parts = part ? [part] : Object.keys(DATA.parts);
  // all of all is 154 tiles: then one part, the first
  for (const l of looks) for (const p of look || part ? parts : parts.slice(0, 1)) tile(l, p, !!look);
  if (!look && !part) at('part').value = parts[0];
  keep();
}
const keep = () => { const now = new URLSearchParams({ ...at('look').value && { look: at('look').value }, ...at('part').value && { part: at('part').value }, mode: document.documentElement.dataset.mode, ...frozen !== null && { at: String(frozen) } }); try { history.replaceState(null, '', `#${now}`); } catch { /* a frame with no address */ } };
function mode(dark) { document.documentElement.dataset.mode = dark ? 'dark' : 'light'; at('dark').ariaPressed = String(dark); for (const h of list.querySelectorAll('.host')) h.dataset.mode = dark ? 'dark' : 'light'; for (const f of live) f.mode?.(); keep(); }

at('look').value = asked.get('look') ?? (asked.has('part') ? '' : 'esc'); at('part').value = asked.get('part') ?? '';
document.documentElement.dataset.mode = 'light';
mode(asked.has('mode') ? asked.get('mode') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
at('look').addEventListener('change', () => { show(); scrollTo(0, 0); }); at('part').addEventListener('change', () => { show(); scrollTo(0, 0); });
at('dark').addEventListener('click', () => mode(at('dark').ariaPressed !== 'true'));
at('sound').addEventListener('click', () => { const on = !sound; if (on) sound = new AudioContext(); else { sound.close(); sound = null; } at('sound').ariaPressed = String(on); });
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
addEventListener('resize', () => { for (const h of list.querySelectorAll('.host[data-of="fit"]')) $fit.fitAll(h.shadowRoot); });
show();
