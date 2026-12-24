// Is each control found at once, also with no relief? node docs/plans/look-fantasy/edges.mjs   exit 1 when something is wrong. First: python3 ui/gallery/board_build.py --one-file
// The light and the shade of the relief are taken away (--shine, --shade). Then, all round each control, the strongest pixel within 3 px of its edge is measured against the ground round it (5 px outside, the middle of all): the middle of all places must be 3:1 or more, and nine in ten.
// A field of the handpan lies under the serpent for a part of its round, and there the line of the serpent is its edge: so only the middle counts. That the light holds 3:1 in its slot is in the pairs of design/tokens.json.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const FILE = 'file://' + join(dirname(fileURLToPath(import.meta.url)), '../../../ui/gallery/out/switchboard.html'), bad = [], browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const EDGES = { 'first button': '.inked', plate: '.plate:not(:disabled)', arch: '.arch:not(:disabled) > .ribs > .rib', 'lamp of a switch': '.lamp', 'slide of a switch': '.slide', 'grip of a slider': '.grip', field: '.well:not(:disabled)', 'ring of the dial': '.v-ring', number: '.v-number', 'thumb of a fader': '.v-thumb', step: '.sg-step', 'touch pad': '.plot', 'note of a chord': '.stave[data-wide]', 'field of the handpan': '.note-of', 'mark of the radar': '.mk', 'group of the globe': '.sp-groups > button', 'turn of the timeline': '.th [data-el="turn"]', 'year of the timeline': '.th [data-disc]' };
const lum = c => { const f = v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const report = {};
await Promise.all(['dark', 'light'].map(async mode => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${FILE}?theme=fantasy&mode=${mode}`);
  await page.waitForTimeout(1200);
  // an instrument is dressed when it comes near the window
  for (const part of await page.locator('#instruments [data-part]').all()) { await part.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(150); }
  await page.addStyleTag({ content: '#bar { visibility: hidden !important; }' });
  // the edge of each control as places with the way out of it: four sides, or a round. The box that draws may be ::before
  const found = await page.evaluate(list => {
    const roots = []; const walk = r => { for (const e of r.querySelectorAll('*')) if (e.shadowRoot) { roots.push(e.shadowRoot); walk(e.shadowRoot); } }; walk(document);
    const flat = new CSSStyleSheet(); flat.replaceSync('* { content-visibility: visible !important; } :host, .block, .note, .leaf { --shine: transparent !important; --shade: transparent !important; } .sheet-of::before { display: none !important; } .block > *, .block * { transition: none !important; }');
    for (const r of roots) r.adoptedStyleSheets = [...r.adoptedStyleSheets, flat];
    const out = [];
    for (const [name, css] of Object.entries(list)) for (const r of roots) for (const e of r.querySelectorAll(css)) {
      const b = e.getBoundingClientRect(), s = getComputedStyle(e), p = getComputedStyle(e, '::before'); if (b.width < 8 || e.matches(':disabled, :disabled *') || !e.checkVisibility({ visibilityProperty: true })) continue;
      const box = e.closest('[data-el="years"]')?.getBoundingClientRect(); if (box && (b.top < box.top + 8 || b.bottom > box.bottom - 8 || !e.closest('[data-seen]'))) continue; // a year that is not in view
      const own = ['.v-thumb', '.sg-step', '.stave', '.mk'].some(c => e.matches(c)) && p.content !== 'none' ? { l: parseFloat(p.left), t: parseFloat(p.top), w: parseFloat(p.width), h: parseFloat(p.height) } : { l: 0, t: 0, w: b.width, h: b.height };
      out.push({ name, x: b.x + scrollX + own.l, y: b.y + scrollY + own.t, w: own.w, h: own.h, top: own.l || own.t ? p.borderTopLeftRadius : s.borderTopLeftRadius, foot: own.l || own.t ? p.borderBottomLeftRadius : s.borderBottomLeftRadius, on: ['aria-pressed', 'aria-checked', 'aria-current'].some(a => e.closest(`[${a}="true"]`)) });
    }
    return out;
  }, EDGES);
  const png = (await page.screenshot({ fullPage: true })).toString('base64');
  await page.evaluate(async b64 => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); window.shot = { w: i.width, d: g.getImageData(0, 0, i.width, i.height).data }; }, png);
  const least = {};
  for (const f of found) {
    const { x, y, w, h } = f, r = Math.min(w, h) / 2, places = [], round = v => v.endsWith('%') ? parseFloat(v) >= 50 : parseFloat(v) >= r, top = round(f.top), foot = round(f.foot);
    if (f.name === 'group of the globe') continue; // its form is the cut under the name
    for (let k = 8; k < w - 8; k += 2) { if (!top) places.push([x + k, y, 0, -1]); if (!foot) places.push([x + k, y + h, 0, 1]); }
    for (let k = top ? r + 2 : 8; k < h - (foot ? r + 2 : 8); k += 2) places.push([x, y + k, -1, 0], [x + w, y + k, 1, 0]);
    for (let a = 0; a < 360; a += 5) { const u = Math.cos(a * Math.PI / 180), v = Math.sin(a * Math.PI / 180); if (v < 0 ? top : foot) places.push([x + w / 2 + u * r, (v < 0 ? y + r : y + h - r) + v * r, u, v]); }
    const seen = await page.evaluate(ps => ps.map(([x, y, u, v]) => { const at = d => { const i = (Math.round((y + v * d) * 2 - 0.5) * shot.w + Math.round((x + u * d) * 2 - 0.5)) * 4; return [...shot.d.subarray(i, i + 3)]; }; return { out: at(5), near: [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5].map(at) }; }), places), grounds = seen.map(p => lum(p.out)).sort((a, b) => a - b), ground = grounds[grounds.length >> 1], all = seen.map(p => Math.max(...p.near.map(c => ratio(lum(c), ground)))).sort((a, b) => a - b);
    if (!all.length) continue;
    const mid = all[all.length >> 1], low = all[Math.floor(all.length * 0.1)], key = f.name + (f.on ? ', on' : '');
    if (!least[key] || mid < least[key][0]) least[key] = [+mid.toFixed(2), +low.toFixed(2)];
    if (mid < 3 || low < 3 && f.name !== 'field of the handpan') bad.push(`${mode} ${key} at ${Math.round(x)}, ${Math.round(y)}: the middle ${mid.toFixed(2)}, nine in ten over ${low.toFixed(2)}`);
  }
  report[mode] = least;
  await page.close();
}));
await browser.close();
for (const mode of ['dark', 'light']) { console.log(mode); for (const [n, [m, l]] of Object.entries(report[mode])) console.log(`  ${n.padEnd(28)} ${m.toFixed(2)}  ${l.toFixed(2)}`); }
console.log(bad.length ? bad.join('\n') : 'all right'); process.exitCode = bad.length ? 1 : 0;
