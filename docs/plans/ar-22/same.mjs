// The components of AR-22 before and after, pixel against pixel with no tolerance: each state, light, dark and dense, in a window of 390 px with a tile of 358, and in one of 1440 px with a tile of 595.
//   python3 docs/plans/ar-22/dump.py <checkout before> /tmp/old.json; python3 docs/plans/ar-22/dump.py . /tmp/new.json; node docs/plans/ar-22/same.mjs /tmp/old.json /tmp/new.json <theme> [out.json]
// SLICE=2 before each node, and a 2 at the end of each python3: the thirteen of AR-22.2. Then the open sheet and the open note have a picture too, of the whole window (open.mjs).
// FLAT=1 gives esc one flat ground on both sides, for the ground of its tile is another one now, and all pixels differ. ONLY=light, dark or dense: that one alone, for the glass of esc is slow. It prints how many of a hundred pixels differ, and after the stroke how many differ by more than 8 steps of 255. A number is no judgement: what each difference is stands in README.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { HIGH, launch, page, serve, tile } from './page.mjs';
const [was, now, theme, out] = process.argv.slice(2), sides = [was, now].map(f => JSON.parse(readFileSync(f)));
const all = (sel, act) => `for (const e of root.querySelectorAll('${sel}')) { ${act} }`, click = sel => `root.querySelector('${sel}').click();`;
/** state -> [what the mouse or the keyboard does, on which element, and a script]. */
const PRESS = { radar: null, bloom: null, strip: null, sphere: '[data-el="groups"] > button', 'sphere-swap': '[data-el="swap"]', handpan: '[data-el="field"]:nth-of-type(3)', 'touch-pad': null, 'harmony-pad': null, card: null, pager: '[data-step="1"]', slider: 'input',
  contents: '[data-el="link"]:nth-child(2)', continue: '[data-el="link"]', copy: '[data-el="button"]', drawer: '[data-el="close"]', 'edit-list': '[data-el="down"]', fit: '[data-el="words"]', 'grouped-list': '[data-el="row"] button', 'hidden-controls': 'button', link: '[data-el="group"] > [data-el="link"]', 'long-press': '[data-el="held"]', questions: '[data-el="summary"]', reader: '[data-el="summary"]', 'slider-ticks': 'input', table: 'th:nth-child(2) button', theme: '[data-el="theme"]', 'tick-row': '[data-el="tick-row"]', bands: '[data-el="field"]:nth-child(3)', 'breath-ring': '[data-el="ring"]', wide: null, halo: null,
  film: '[data-play]', facets: '[data-el="opener"]', ladder: 'details > summary', 'task-cards': 'details > summary', 'role-rows': 'details > summary', 'find-all': '[data-el="row"]', glossary: '[data-to]:nth-child(2)', language: '[data-to]:nth-child(2)', 'picked-card': '[data-el="action"]', 'picture-dictionary': '[data-sign]', 'queued-switch': '[data-el="switch"]', thread: '[data-el="turn"]', 'trail-reader': '[data-el="body"] a', 'work-steps': '[data-again]', 'line-in-place': '[data-el="more"]', 'cited-answer': '[data-el="mark"]', 'filter-rail': '[data-el="rail"]',
  alert: null, button: 'button', choice: '[data-el="item"]:nth-child(3)', danger: '[data-el="act"]', disclosure: '[data-el="summary"]', 'form-buttons': 'button', gallery: '[data-el="item"]:nth-child(2)', row: null, sheet: '[data-el="opener"]', switch: '[data-el="switch"]', tabs: '[data-el="tab"]:nth-of-type(2)', tiles: '[data-el="tile"]', toast: null };
const MORE = {
  choice: { off: all('button', 'e.disabled = true') }, disclosure: { 'other open': click('details:nth-of-type(2) summary') }, switch: { turned: click('[data-el="switch"]') }, tabs: { 'last open': click('[data-el="tab"]:nth-of-type(3)'), off: all('[data-el="tab"]', 'e.disabled = true') }, tiles: { closed: click('[aria-expanded="true"]'), off: all('[data-el="tile"]', 'e.disabled = true') }, gallery: { 'third picture': click('[data-el="item"]:nth-child(3)') }, danger: { busy: all('[data-el="act"]', "e.setAttribute('aria-busy', 'true')"), off: all('button', 'e.disabled = true') },
  continue: { 'no place yet': all('[data-el="link"]', 'e.hidden = true') + all('[data-el="start"]', 'e.hidden = false') }, copy: { copied: all('button', "e.dataset.state = 'copied'"), refused: all('button', "e.dataset.state = 'refused'") }, drawer: { folded: click('[data-el="head"]'), closed: all('[data-el="drawer"], [data-el="scrim"]', 'delete e.dataset.open') + all('[data-el="drawer"]', "e.setAttribute('aria-hidden', 'true')") },
  'edit-list': { off: all('button', "e.setAttribute('aria-disabled', 'true')") }, 'grouped-list': { open: click('[data-el="more"]') }, 'hidden-controls': { hidden: all('[data-part]', "e.dataset.hidden = ''") }, questions: { answered: click('summary') }, reader: { 'list open': all('[data-el="menu"]', 'e.open = true'), 'second step': click('[data-el="contents"] [data-el="link"]:nth-child(2)') },
  'slider-ticks': { held: all('[data-part]', "e.dataset.held = ''"), off: all('input', 'e.disabled = true') }, table: { 'sorted down': click('th button') }, 'tick-row': { turned: all('[data-el="tick-row"]:not(:disabled)', 'e.click()') }, bands: { off: all('button', 'e.disabled = true') }, halo: { in: all('[data-part]', "e.dataset.phase = 'in'") }, 'long-press': { off: all('button', 'e.disabled = true') },
};
const LOOKS = [['light', ''], ['dark', ''], ['light', 'dense']].filter(([mode, size]) => !process.env.ONLY || process.env.ONLY === (size || mode)), browser = await launch(), rows = {};
const shots = async side => {
  const d = sides[side], got = {}; if (process.env.FLAT) d.looks[theme].css += ' .page, [data-cell] > [data-place][data-place] { background: var(--b1) !important }';
  await Promise.all([358, 595].map(async width => {
    const site = await serve(() => page(d.looks[theme].faces, 'body{margin:0;background:#8b8b8b;display:grid;gap:16px}', LOOKS.flatMap(([mode, size]) => Object.keys(HIGH).map(p => tile(d, theme, p, { mode, size, width, id: `${p}-${mode}${size}` }))).join('')));
    const tab = await browser.newPage({ viewport: { width: width === 358 ? 390 : 1440, height: 900 }, reducedMotion: 'reduce' }); await tab.goto(site.url); await tab.waitForFunction(() => window.ok); await tab.evaluate(() => document.fonts.ready.then(() => null));
    for (const [mode, size] of LOOKS) for (const part of Object.keys(HIGH)) {
      const host = tab.locator(`#${part}-${mode}${size}`), name = state => `${part}|${state}|${size || mode}|${width}`, shoot = async state => { got[name(state)] = (await host.screenshot({ animations: 'disabled' })).toString('base64'); };
      await tab.mouse.move(0, 0); await shoot('rest');
      if (PRESS[part]) { const on = host.locator(PRESS[part]).first(); await on.hover({ force: true }); await shoot('hover'); await tab.mouse.down(); await shoot('pressed'); await tab.mouse.move(0, 0); await tab.mouse.up(); await on.evaluate(e => e.focus({ focusVisible: true })); await shoot('focus'); await on.evaluate(e => e.blur()); }
      // each state begins from the markup as it was: a tile of its own would take four times as long
      const html = await host.evaluate(h => h.shadowRoot.querySelector('[data-cell]').innerHTML);
      for (const [state, code] of Object.entries(MORE[part] ?? {})) { await host.evaluate((h, c) => { new Function('root', c)(h.shadowRoot); }, code); await tab.waitForTimeout(20); await shoot(state); await host.evaluate((h, was) => { h.shadowRoot.querySelector('[data-cell]').innerHTML = was; }, html); }
    }
    await tab.close(); site.close();
  })); return got;
};
const [a, b] = await Promise.all([shots(0), shots(1)]), judge = await browser.newPage();
for (const key of Object.keys(a)) {
  const share = await judge.evaluate(async both => { const [x, y] = await Promise.all(both.map(async s => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; })); let n = 0, far = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); n += d > 0; far += d > 8; } return [n, far].map(v => +(v / (x.length / 4) * 100).toFixed(1)); }, [a[key], b[key]]);
  const [part, state, look, width] = key.split('|'); ((rows[part] ??= {})[state] ??= {})[`${look} ${width}`] = share;
}
await browser.close(); if (out) writeFileSync(out, JSON.stringify(rows, null, 1));
for (const [part, states] of Object.entries(rows)) console.log(theme, part.padEnd(16), Object.entries(states).map(([s, v]) => `${s} ${Object.values(v)[0].join('/')}`).join(', '));
console.log(`${theme}: ${Object.keys(a).length} pictures on each side`);
