// The page: it dresses the shadow roots, mounts the parts, wears the looks, and gives all of them one music (ui/gallery/board_turns.js). A mark or a line that one picks in one look is picked in all of them.
const { mount } = $core, { marksOf } = $radar, { choose } = $bloom, { sound, wake } = $board_sound, { begin, wear, go, touched } = $board_turns, root = document.documentElement;
const SHEETS = JSON.parse(document.getElementById('sheets').textContent), made = {}, sheet = name => made[name] ??= (() => { const s = new CSSStyleSheet(); s.replaceSync(SHEETS[name]); return s; })();
const hosts = [...document.querySelectorAll('.host')], parts = hosts.map(host => host.shadowRoot.querySelector('[data-part]')), of = kind => parts.filter(p => p.dataset.part === kind);
begin(parts);
for (const [i, host] of hosts.entries()) {
  const { look, kind } = host.dataset;
  host.shadowRoot.adoptedStyleSheets = ['lib', look, `${look} ${kind}`].map(sheet);
  mount(host.shadowRoot);
  parts[i].addEventListener('partchange', e => {
    const { index, on, stage, line } = e.detail, others = of(kind).filter(p => p !== parts[i]);
    if (kind === 'radar') for (const other of others) marksOf(other)[index].setAttribute('aria-pressed', on);
    else for (const other of others) choose(other, stage, line);
    touched(parts[i], e.detail);
  });
}
const button = (id, turned) => { const el = document.getElementById(id), put = on => { el.setAttribute('aria-pressed', on); turned(on); }; el.addEventListener('click', () => put(el.getAttribute('aria-pressed') !== 'true')); return put; };
for (const type of ['pointerup', 'keydown']) addEventListener(type, wake, true);
button('play', on => go(parts[0], on ? Infinity : 0, ['radar', 'bloom']));
button('sound', on => sound(on));
button('dark', on => { root.dataset.mode = on ? 'dark' : 'light'; for (const [i, host] of hosts.entries()) { host.dataset.mode = root.dataset.mode; wear(parts[i], LOOKS[`${host.dataset.look} ${host.dataset.kind}`]); } })(matchMedia('(prefers-color-scheme: dark)').matches);
