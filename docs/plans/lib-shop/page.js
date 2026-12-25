// The page: it puts the parts of one look, or one part of all looks, in shadow roots of their own, and it is the app: it says what it heard, and fades the old picture out.
const { mount } = $core, DATA = JSON.parse(document.getElementById('data').textContent);
const at = id => document.getElementById(id), list = at('list'), asked = new URLSearchParams(location.hash.slice(1));
const sheet = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const LIB = sheet(`:host { all: initial; display: block; } ${DATA.lib}`), worn = {}; // look -> its sheet
const still = matchMedia('(prefers-reduced-motion: reduce)');
const drawn = html => html.replace(/picture:(\d+);/g, (_, n) => DATA.pictures[n]);
let live = []; // what stops when other tiles come

// ---- what each part needs of its app
const APP = {
  tiles: (root, say) => root.addEventListener('partchange', e => say(`${e.detail.item.textContent} ${e.detail.open ? 'is open' : 'is closed'}`)),
  gallery: (root, say) => {
    const part = root.querySelector('[data-part="gallery"]'), dialog = root.querySelector('dialog');
    part.addEventListener('partchange', e => { if (e.target !== part) return; say(e.detail.item.querySelector('img').alt); if (!still.matches) e.detail.until = new Promise(done => setTimeout(done, 200)); });
    // the files are in the page itself, and a browser opens no address of that kind
    root.addEventListener('click', e => { if (e.target.closest('a')) { e.preventDefault(); say('In a shop the whole file opens here'); } });
    // the sheets are in shadow roots, so the page holds its own scroll (ui/lib/lib.css)
    new MutationObserver(() => document.body.toggleAttribute('data-sheet', dialog.open)).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  },
};

function tile(look, part, alone) {
  const { name, high, say } = DATA.parts[part], figure = document.createElement('figure'), title = document.createElement('figcaption'), first = document.createElement('b'), said = document.createElement('span'), host = document.createElement('div');
  first.textContent = alone ? name : DATA.looks[look].name; said.textContent = say; said.role = 'status';
  title.append(first, said);
  host.className = 'host'; Object.assign(host.dataset, { look, of: part, mode: document.documentElement.dataset.mode }); host.style.minHeight = `${high}px`;
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [LIB, worn[look] ??= sheet(DATA.looks[look].css)];
  const cell = document.createElement('div'); cell.style.cssText = `min-height:${high}px;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)`; cell.innerHTML = drawn(DATA.looks[look].html[part]); root.append(cell);
  figure.append(title, host); list.append(figure);
  APP[part](root, text => { said.textContent = text; });
  live.push(mount(root));
}
function show() {
  for (const stop of live) stop();
  live = []; list.replaceChildren(); delete document.body.dataset.sheet;
  const look = at('look').value, part = at('part').value;
  for (const l of look ? [look] : Object.keys(DATA.looks)) for (const p of part ? [part] : Object.keys(DATA.parts)) tile(l, p, !!look);
  keep();
}
const keep = () => { const now = new URLSearchParams({ ...at('look').value && { look: at('look').value }, ...at('part').value && { part: at('part').value }, mode: document.documentElement.dataset.mode }); try { history.replaceState(null, '', `#${now}`); } catch { /* a frame with no address */ } };
function mode(dark) { document.documentElement.dataset.mode = dark ? 'dark' : 'light'; at('dark').ariaPressed = String(dark); for (const h of list.querySelectorAll('.host')) h.dataset.mode = dark ? 'dark' : 'light'; keep(); }

at('look').value = asked.get('look') ?? ''; at('part').value = asked.get('part') ?? '';
mode(asked.has('mode') ? asked.get('mode') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
at('look').addEventListener('change', () => { show(); scrollTo(0, 0); }); at('part').addEventListener('change', () => { show(); scrollTo(0, 0); });
at('dark').addEventListener('click', () => mode(at('dark').ariaPressed !== 'true'));
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
show();
