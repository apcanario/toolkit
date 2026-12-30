// The page of same.mjs and pictures.mjs: a tile of a component in a theme, as a checkout draws it (dump.py), with the library running.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
export const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = new URL('../../../', import.meta.url).pathname;
const ONE = { contents: 230, continue: 104, copy: 190, drawer: 360, 'edit-list': 244, fit: 72, 'grouped-list': 340, 'hidden-controls': 200, link: 236, 'long-press': 130, questions: 300, reader: 480, 'slider-ticks': 116, table: 330, theme: 96, 'tick-row': 176, wide: 150, bands: 520, 'breath-ring': 320, halo: 220 };
const TWO = { alert: 336, button: 230, choice: 200, danger: 206, disclosure: 220, 'form-buttons': 128, gallery: 470, row: 200, sheet: 200, switch: 200, tabs: 220, tiles: 380, toast: 200 };
/** SLICE=2: the components of AR-22.2 in the place of the twenty of AR-22.1. */
export const HIGH = process.env.SLICE === '2' ? TWO : ONE;
const MODULES = ['button', 'disclosure', 'contents', 'reader', 'drawer', 'wide', 'copy', 'theme', 'slider', 'tick-row', 'grouped-list', 'edit-list', 'long-press', 'fit', 'hidden-controls', 'table', 'choice', 'tabs', 'switch', 'tiles', 'gallery', 'sheet', 'toast'];
export const tile = (d, theme, part, { mode = 'light', size = '', width = 358, id = '' } = {}) => `<div class="h" id="${id}" style="height:${HIGH[part]}px;width:${width}px" data-mode="${mode}"${size && ` data-size="${size}"`}><template shadowrootmode="open"><style>:host{all:initial;display:block;position:relative}${d.lib}${d.frame}${d.looks[theme].css}</style><div style="contain:layout;height:100%;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)"><div data-cell="${part}">${d.looks[theme].cells[part]}</div></div></template></div>`;
/** What an app writes at the start: an open drawer, a breath that is on its way, a note that sounds. */
const BEGIN = `for (const h of document.querySelectorAll('.h')) { const r = h.shadowRoot, one = s => r.querySelector(s), d = one('[data-part="drawer"]'); if (d) { d.dataset.open = ''; d.removeAttribute('aria-hidden'); one('[data-el="scrim"]').dataset.open = ''; } mount(r); one('[data-el="ring"]')?.style.setProperty('--at', .6); for (const [v, name, value] of [['65', 'hit', 'hand'], ['64', 'hit', 'app'], ['60', 'down', '']]) { const f = one('[data-part="bands"] [value="' + v + '"]'); if (f) f.dataset[name] = value; } }`;
export async function serve(html) {
  const server = createServer((q, r) => { if (q.url === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(html()); const f = ROOT + q.url.slice(1); existsSync(f) ? r.writeHead(200, { 'content-type': 'text/javascript' }).end(readFileSync(f)) : r.writeHead(404).end(); });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}
export const page = (faces, style, body) => `<!doctype html><meta charset="utf-8"><style>${faces}${style}</style>${body}<script type="module">import { mount } from '/ui/lib/core.js';${MODULES.map(m => `import '/ui/lib/${m}.js';`).join('')}${BEGIN} window.ok = 1</script>`;
export const launch = () => chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
