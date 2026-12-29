// The page: it puts the parts of one look, or one part of all looks, in shadow roots of their own, and it is the app: it opens the drawer, keeps the last page, and says what it heard.
const { mount } = $core, DATA = JSON.parse(document.getElementById('data').textContent);
const at = id => document.getElementById(id), list = at('list'), asked = new URLSearchParams(location.hash.slice(1));
const sheet = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const LIB = sheet(`:host { all: initial; display: block; } ${DATA.lib}`), worn = {}; // look -> its sheet

let live = []; // what stops when other tiles come: functions
const one = (root, name) => root.querySelector(`[data-el="${name}"]`);

// ---- what each part needs of its app
const APP = {
  // open from the start, with no jump of the focus: the state is written, as an app does it
  drawer: { before: root => { one(root, 'drawer').dataset.open = ''; one(root, 'scrim').dataset.open = ''; }, after: (root, say) => root.addEventListener('partchange', e => { if (e.detail.group === null) say(e.detail.open ? 'Open' : 'Closed'); }) },
  // a media query that is always true: the place at the side, in a tile
  'drawer-side': { before: root => { (root.querySelector('.r-g') ?? one(root, 'opener')).remove(); one(root, 'scrim').remove(); one(root, 'drawer').dataset.side = 'all'; } },
  'reader-list': { before: root => { one(root, 'menu').open = true; } },
  continue: { after: (root, say) => root.addEventListener('click', e => { const link = e.target.closest('a'); if (!link) return; const begins = link.dataset.el === 'start'; $continue.resume(one(root, 'continue'), begins ? { href: '#land', words: '1 The land' } : null); say(begins ? 'Now there is a last page' : 'No last page: begin'); }) },
  // the light of this tile alone: the part writes it on an element of its root, and the tile takes it over
  theme: { before: root => { const light = document.createElement('i'); light.id = 'light'; light.hidden = true; light.dataset.mode = root.host.dataset.mode; root.append(light); Object.assign(one(root, 'theme').dataset, { attribute: 'data-mode', for: 'light' }); },
    after: (root, say) => root.addEventListener('partchange', e => { root.host.dataset.mode = e.detail.value; say(e.detail.value === 'dark' ? 'Dark' : 'Light'); }) },
};

function tile(look, name, alone) {
  const { part, name: words, high, say } = DATA.tiles[name], figure = document.createElement('figure'), title = document.createElement('figcaption'), first = document.createElement('b'), said = document.createElement('span'), host = document.createElement('div');
  first.textContent = alone ? words : DATA.looks[look].name; said.textContent = say; said.role = 'status';
  title.append(first, said);
  Object.assign(host, { className: 'host' }); Object.assign(host.dataset, { look, of: name, mode: document.documentElement.dataset.mode }); host.style.height = `${high}px`;
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [LIB, worn[look] ??= sheet(DATA.looks[look].css)];
  const cell = document.createElement('div'); cell.style.cssText = 'height:100%;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)'; cell.innerHTML = DATA.looks[look].html[part]; root.append(cell);
  figure.append(title, host); list.append(figure);
  APP[name]?.before?.(root);
  // a link goes nowhere from here: the parts hear it first, then the page stops it
  host.addEventListener('click', e => { if (e.composedPath()[0].closest?.('a[href]')) e.preventDefault(); });
  APP[name]?.after?.(root, text => { said.textContent = text || say; });
  live.push(mount(root));
}
function show() {
  for (const stop of live) stop();
  live = []; list.replaceChildren();
  const look = at('look').value, part = at('part').value;
  const looks = look ? [look] : Object.keys(DATA.looks), tiles = part ? [part] : Object.keys(DATA.tiles);
  // all of all is 150 tiles: then one part, the first
  for (const l of looks) for (const t of look || part ? tiles : tiles.slice(0, 1)) tile(l, t, !!look);
  if (!look && !part) at('part').value = tiles[0];
  keep();
}
const keep = () => { const now = new URLSearchParams({ ...at('look').value && { look: at('look').value }, ...at('part').value && { part: at('part').value }, mode: document.documentElement.dataset.mode }); try { history.replaceState(null, '', `#${now}`); } catch { /* a frame with no address */ } };
function mode(dark) { document.documentElement.dataset.mode = dark ? 'dark' : 'light'; at('dark').ariaPressed = String(dark); for (const h of list.querySelectorAll('.host')) { h.dataset.mode = dark ? 'dark' : 'light'; const light = h.shadowRoot.getElementById('light'); if (light) light.dataset.mode = h.dataset.mode; } keep(); }

at('look').value = asked.get('look') ?? (asked.has('part') ? '' : 'academy'); at('part').value = asked.get('part') ?? '';
document.documentElement.dataset.mode = 'light';
mode(asked.has('mode') ? asked.get('mode') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
at('look').addEventListener('change', () => { show(); scrollTo(0, 0); }); at('part').addEventListener('change', () => { show(); scrollTo(0, 0); });
at('dark').addEventListener('click', () => mode(at('dark').ariaPressed !== 'true'));
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
show();
