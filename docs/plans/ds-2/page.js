// The page: each place gets the sheets of the library and of its look, then the script of the example runs in its shadow root as if that were the page.
const { mount } = $core, root = document.documentElement, hosts = [...document.querySelectorAll('.host')], made = new Map();
const sheet = (name, css) => { if (!made.has(name)) { const s = new CSSStyleSheet(); s.replaceSync(css); made.set(name, s); } return made.get(name); };
// .rest: what an example has beside the part, such as a line of words or Play. The look has no place for it
const FRAME = `:host { all: initial; display: grid; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); height: 100%; }
.tile-of { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); min-height: 0; }
.rest { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 6px 12px; background: Canvas; color: CanvasText; color-scheme: light; font: 16px/1.4 system-ui, sans-serif; }
.rest:not(:has(> :not(template))) { display: none; } .rest p { margin: 0; } .rest button { min-width: 64px; height: 44px; padding: 0 12px; border: 1px solid GrayText; border-radius: 2px; background: ButtonFace; color: ButtonText; font: inherit; } .rest [aria-pressed="true"] { font-weight: 700; }
:host([data-mode="dark"]) .rest { color-scheme: dark; }`;
for (const host of hosts) host.shadowRoot.adoptedStyleSheets = [sheet('frame', FRAME), ...host.dataset.sheets.split(' ').map(name => sheet(name, SHEETS[name]))];
const dressed = () => { for (const host of hosts) { const [wear, look, held] = WEAR[`${host.dataset.look} ${host.dataset.partOf}`] ?? [], all = [...host.shadowRoot.querySelectorAll(held ? `[data-part="${held}"]` : '[data-part]')]; if (wear) for (const part of held ? all : all.slice(0, 1)) wear(part, look); } };
for (const host of hosts) EXAMPLES[host.dataset.partOf]?.(host.shadowRoot, mount);
const dark = document.getElementById('dark'), turn = on => {
  dark.setAttribute('aria-pressed', on);
  root.dataset.mode = on ? 'dark' : 'light';
  for (const host of hosts) host.dataset.mode = root.dataset.mode;
  dressed();
};
dark.addEventListener('click', () => turn(root.dataset.mode !== 'dark'));
turn(matchMedia('(prefers-color-scheme: dark)').matches);
