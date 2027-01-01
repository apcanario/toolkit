// Forced colours (the high contrast of Windows) and text at 200 %: each component of a theme, as an app gets it from take.py, on one page.
//   node ui/forced.mjs [theme ...] [--at <commit>]     says what is not seen or is cut. verify/forced.test.mjs asks the same, and plants faults
// Nothing here names a component: what take.py gives is what is looked at. The question of forced colours: a state that changes the picture in the colours of the theme must change it with forced colours too,
// by more than a word that moves: the pixels are counted by what they are (the colour of what is chosen, of what is off, ink, weak ink), not by where they are.
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const UI = fileURLToPath(new URL('.', import.meta.url)), KIND = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export const THEMES = ['fronts', 'concepts'].flatMap(home => readdirSync(join(UI, home)).filter(n => existsSync(join(UI, home, n, 'theme.css')))).sort();
/** The browser that `ask` needs. The letters are grey: where the system smooths them in colour (GitHub does), Chromium does that in one picture and not in the next, and then a day counted for a state that is drawn, and a tick for none.
 *  With that alone a box that scrolls gets a layer of its own, and on a busy machine the picture had a menu with nothing in it: the second flag leaves it in the page. */
export const launch = () => chromium.launch({ args: ['--disable-lcd-text', '--disable-prefer-compositing-to-lcd-text'], ...process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {} });
/** All components, with their forms, in a folder of their own. */
export async function take(theme, at) {
  const names = ['parts', 'instruments'].flatMap(d => readdirSync(join(UI, 'lib', d)).filter(f => /^[\w-]+\.json$/.test(f)).map(f => f.slice(0, -5))), to = mkdtempSync(join(tmpdir(), 'forced-'));
  await promisify(execFile)('python3', [join(UI, 'take.py'), ...names, '--look', theme, '--into', to, ...at ? ['--at', at] : []], { maxBuffer: 1 << 26 }); return to;
}

// What an instrument shows and what draws on it come from the app: the board has both, and they are asked here in the same way.
const WEARS = { handpan: 'handpan', 'touch-pad': 'pad', 'harmony-pad': 'pad', sphere: 'sphere', 'sphere-swap': 'sphere', radar: 'turns', bloom: 'turns', strip: 'turns' };
const FILL = `const one = (form, act) => { const place = document.querySelector('[data-see="' + form + '"]'); if (place) act(place.querySelector('[data-part]'), place); };
one('thread', p => thread.fill(p, diary())); one('sphere', p => sphere.fill(p, garden())); one('sphere-swap', (p, place) => [beds(), kitchen()].forEach((d, i) => sphere.fill(place.querySelectorAll('[data-part="sphere"]')[i], d)));
one('picked-card', p => card.fill(p, cardOf(beds(), 'rose'))); one('filter-rail', p => rail.fill(p, { sections: sectionsOf(beds()) })); one('task-cards', p => cards.fill(p, week())); one('role-rows', p => roles.fill(p, piano()));
one('facets', p => { listUnder(p); facets.fill(p, finder()); }); one('ladder', p => ladder.fill(p, pottery())); for (const f in reading) one(f, reading[f]); for (const f in book.KINDS) one(f, book.show);`;

function pageOf(dir, only) {
  const forms = only ?? readdirSync(join(dir, 'look/markup')).map(f => f.replace('.html', '')).sort();
  // many components on one page: each has names of its own
  const own = (form, html) => html.replace(/\b(id|for|popovertarget|data-opens|aria-(?:controls|labelledby|describedby|activedescendant)|list|name|href)="(#?)([^"]*)"/g, (all, name, hash, value) => name === 'href' && !hash ? all : `${name}="${hash}${value.split(' ').map(v => v && `${form}-${v}`).join(' ')}"`);
  const body = forms.map(f => `<section data-see="${f}">${own(f, readFileSync(join(dir, 'look/markup', `${f}.html`), 'utf8'))}</section>`).join('\n');
  const scripts = [...new Set([...body.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]))].flatMap(p => [p, `instruments/${p}`]).filter(p => existsSync(join(dir, `${p}.js`)));
  const worn = Object.entries(WEARS).map(([form, kind]) => [form, kind, form === 'sphere-swap' ? 'sphere' : form]).filter(([, , file]) => existsSync(join(dir, 'look', `${file}.js`)));
  return `<!doctype html><html lang="en" data-mode="light"><meta charset="utf-8"><title>all</title><link rel="stylesheet" href="/look/look.css">
<style>*, *::before, *::after { transition: none !important; animation: none !important; } body { margin: 0; background: var(--a-page); } section[data-see] { box-sizing: border-box; width: 390px; min-height: 200px; padding: 12px; contain: layout; overflow: hidden; }</style><body>${body}
<script type="module">${scripts.map(p => `import './${p}.js';`).join('')} import { mount } from './core.js';
import { beds, cardOf, diary, garden, kitchen, sectionsOf } from './board_data.js'; import { finder, listUnder, piano, pottery, week } from './board_tasks.js'; import { reading } from './board_reading.js'; import * as book from './board_book.js'; import * as turns from './board_turns.js';
${Object.entries({ sphere: 'sphere', thread: 'thread', card: 'picked-card', rail: 'filter-rail', cards: 'task-cards', roles: 'role-rows', facets: 'facets', ladder: 'ladder', handpan: 'handpan', pad: 'touch-pad' }).map(([as, file]) => `import * as ${as} from './instruments/${file}.js';`).join(' ')}
${worn.map(([, , file], i) => `import { look as look${i} } from './look/${file}.js';`).join(' ')}
${FILL}
mount(document); ${worn.map(([form, kind], i) => `one('${form}', (p, place) => { for (const it of ${form === 'sphere-swap'} ? place.querySelectorAll('[data-part="sphere"]') : [p]) ${kind}.wear(it, look${i}); });`).join(' ')}
await document.fonts.ready; window.ready = true;</script></html>`;
}

/** The page of a theme, with all forms or with `only` some: `live` as an app has it, and `still` the same picture with no script, so a state that is written stays. */
export async function open(browser, dir, only, sheet = 'look.css') {
  const pages = { '/live': pageOf(dir, only).replace('/look/look.css', `/look/${sheet}`) }, server = createServer((q, r) => { const path = new URL(q.url, 'http://x').pathname; if (pages[path]) return r.setHeader('content-type', 'text/html').end(pages[path]);
    const file = /^\/board_\w+\.js$/.test(path) ? join(UI, 'gallery', path) : join(dir, path); if (!existsSync(file)) return r.writeHead(404).end(); r.setHeader('content-type', KIND[extname(file)] ?? 'text/plain').end(readFileSync(file)); });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const at = `http://127.0.0.1:${server.address().port}`, page = await (await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' })).newPage(), wrong = [];
  page.on('pageerror', e => wrong.push(String(e))); page.on('response', r => r.status() > 399 && !r.url().endsWith('favicon.ico') && wrong.push(`${r.status()} ${r.url()}`));
  /* the month of the example is December 2026: without this no day is today from 1 January 2027, and aria-current is not asked. The day is another one and the time runs: a component that waits has to see it pass */
  await page.addInitScript(then => { const Own = Date, off = then - Own.now(); globalThis.Date = class extends Own { constructor(...a) { a.length ? super(...a) : super(Own.now() + off); } static now() { return Own.now() + off; } }; }, +new Date(2026, 11, 28, 12));
  await page.goto(`${at}/live`); await page.waitForFunction('window.ready', null, { timeout: 30_000 }); await page.waitForTimeout(400); if (wrong.length) throw new Error(wrong.join('\n'));
  pages['/still'] = await page.evaluate(() => {
    for (const e of document.querySelectorAll('input')) if (/checkbox|radio/.test(e.type)) e.toggleAttribute('checked', e.checked); else e.setAttribute('value', e.value);
    for (const c of document.querySelectorAll('canvas')) { const i = document.createElement('img'); for (const a of c.attributes) i.setAttribute(a.name, a.value); i.src = c.toDataURL(); c.replaceWith(i); }
    for (const s of document.querySelectorAll('script')) s.remove(); return `<!doctype html>${document.documentElement.outerHTML}`; });
  return { page, at, close: async () => { await page.context().close(); server.close(); } };
}
export const still = async ({ page, at }) => { await page.goto(`${at}/still`); await page.evaluate(() => document.fonts.ready.then(() => 0)); };

const WIDE = 3120, HIGH = 3000;
/** What is drawn in the colours of the theme and is not seen with forced colours. */
export async function states(browser, view) {
  const { page } = view; await still(view); await page.setViewportSize({ width: WIDE, height: HIGH });
  // what opens over the page stands in its place here. Loose buttons get room between them: the line of the focus of one would count for the one beside it
  await page.addStyleTag({ content: `body { columns: ${WIDE / 390}; column-gap: 0; padding-top: .125px !important; } section[data-see] { break-inside: avoid; } section[data-see] > button { margin: 8px !important; } dialog, [data-was-over], [data-part="floating-button"], [data-part="foot-bar"], [data-part="drawer"] { position: static !important; translate: none !important; transform: none !important; opacity: 1 !important; visibility: visible !important; max-height: none !important; }` });
  await page.evaluate(() => {
    const over = [...document.querySelectorAll('[popover]')]; for (const e of over) { e.removeAttribute('popover'); e.setAttribute('data-was-over', ''); } for (const e of over.filter(e => getComputedStyle(e).display === 'none')) e.style.setProperty('display', 'block', 'important');
    for (const d of document.querySelectorAll('dialog')) d.setAttribute('open', ''); [...document.querySelectorAll('input[type="radio"]')].forEach((r, i) => { r.name = `r${i}`; });
    const all = window.states = { on: [], disabled: [], focus: [], there: [] }, shown = window.shown = e => { let { left: l, top: t, right: r, bottom: b } = e.getBoundingClientRect(); const all = (r - l) * (b - t); for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') { const c = a.getBoundingClientRect(); l = Math.max(l, c.left); t = Math.max(t, c.top); r = Math.min(r, c.right); b = Math.min(b, c.bottom); } return r > l && b > t && (r - l) * (b - t) > all * .8; }, // not scrolled away in a box of its own
      seen = e => e.closest('[data-see]') && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1 && shown(e), add = (kind, e, is, put, take) => { if (seen(e)) all[kind].push({ e, is, put, take }); };
    for (const name of ['aria-pressed', 'aria-checked', 'aria-selected', 'aria-current', 'aria-expanded', 'data-on', 'data-now', 'data-chosen']) for (const e of document.querySelectorAll(`[${name}]`)) { const was = e.getAttribute(name), yes = name.startsWith('aria') ? was && was !== 'false' ? was : 'true' : was; if (name.startsWith('data') && was && was !== 'true' || name === 'aria-expanded' && e.matches('input')) continue; /* under a field the list itself is what one sees */ add('on', e, name, () => e.setAttribute(name, yes), () => /current|data/.test(name) ? e.removeAttribute(name) : e.setAttribute(name, 'false')); }
    for (const e of document.querySelectorAll('button, input, select, textarea, [data-el="surface"]')) add('there', e, 'at rest', () => {}, () => {});
    for (const e of document.querySelectorAll('[data-part="move-by-hand"] [data-el="row"], [data-part="plan"] [data-el="bar"]')) add('on', e, 'data-held', () => e.setAttribute('data-held', ''), () => e.removeAttribute('data-held')); // no markup has it: a hand puts it
    for (const e of document.querySelectorAll('input[type="checkbox"], input[type="radio"]')) add('on', e, 'checked', () => { e.indeterminate = false; e.checked = true; }, () => { e.indeterminate = e.checked = false; });
    for (const e of document.querySelectorAll('input:not([type="checkbox"], [type="radio"], [type="range"]), select, textarea')) add('on', e, 'aria-invalid', () => e.setAttribute('aria-invalid', 'true'), () => e.removeAttribute('aria-invalid'));
    for (const e of document.querySelectorAll('button, input, select, textarea, [aria-disabled]')) add('disabled', e, 'disabled', () => { if ('disabled' in e) e.disabled = true; else e.setAttribute('aria-disabled', 'true'); }, () => { if ('disabled' in e) e.disabled = false; e.removeAttribute('aria-disabled'); });
    for (const e of document.querySelectorAll('button, input, select, textarea, a[href], [tabindex], summary')) { add('focus', e, 'focus', () => {}, () => {}); e.setAttribute('data-takes-focus', ''); }
    for (const list of Object.values(all)) for (const s of list) s.take();
  });
  const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const { root } = await cdp.send('DOM.getDocument', { depth: 0 }), { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-takes-focus]' });
  const put = async (kind, on) => kind === 'focus' ? void await Promise.all(nodeIds.map(nodeId => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: on ? ['focus', 'focus-visible'] : [] }))) : page.evaluate(([kind, does]) => { for (const s of window.states[kind]) s[does](); }, [kind, on ? 'put' : 'take']);
  const eye = await (await browser.newContext()).newPage(); await eye.setContent('<p>');
  // in slices: Chromium paints no window that is as high as all of it, and a picture of the whole page (fullPage) takes the forced colours away and does not say so
  // each section is a number of whole pixels high: one that grows with its states moved those under it by a part of a pixel, and their letters, painted anew, counted for a state that is drawn. All of it stands an eighth of a pixel lower: a day of a month stood at a half, and a browser rounds that up in one place and down in another
  const whole = () => page.evaluate(() => { const all = [...document.querySelectorAll('section[data-see]')]; for (const s of all) { s.style.boxSizing = 'border-box'; s.style.minHeight = ''; } const high = all.map(s => Math.ceil(s.getBoundingClientRect().height)); all.forEach((s, i) => { s.style.minHeight = `${high[i]}px`; }); });
  const look = async name => { await page.evaluate(() => document.fonts.ready.then(() => 0)); await whole(); const high = await page.evaluate(() => document.documentElement.scrollHeight), slices = []; for (let y = 0; y < high; y += HIGH) { const at = await page.evaluate(y => { scrollTo(0, y); return scrollY; }, y); await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))); slices.push([at, (await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data]); }
    const boxes = await page.evaluate(() => Object.fromEntries(Object.entries(window.states).map(([kind, list]) => [kind, list.map(({ e }) => { const r = e.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round).concat(kind !== 'focus' ? [] : !window.shown(e) ? 'away' : (s => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset) <= 0 ? 'inside' : [])(getComputedStyle(e))); })])));
    await eye.evaluate(async ([name, wide, high, slices]) => { const g = new OffscreenCanvas(wide, high).getContext('2d', { willReadFrequently: true }); for (const [y, s] of slices) g.drawImage(await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), 0, y); (window.pictures ??= {})[name] = g.getImageData(0, 0, wide, high); }, [name, WIDE, high, slices]); return boxes; };
  const names = await page.evaluate(() => Object.fromEntries(Object.entries(window.states).map(([kind, list]) => [kind, list.map(({ e, is }) => `${e.closest('[data-see]').dataset.see}: ${e.dataset.el ?? e.localName}, ${is}`)])));
  const found = {}, there = {}, places = {}, system = () => { const i = document.createElement('i'); document.body.append(i); const of = c => { i.style.cssText = `forced-color-adjust: none; color: ${c}`; return getComputedStyle(i).color.match(/\d+/g).slice(0, 3).map(Number); }, painted = c => { i.style.cssText = `forced-color-adjust: none; color: ${c}`; const g = document.createElement('canvas').getContext('2d'); g.fillStyle = `rgb(${of('Canvas')})`; g.fillRect(0, 0, 1, 1); i.style.color = c; g.fillStyle = getComputedStyle(i).color; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, /* the browser can let the ground through */ out = { chosen: painted('Highlight'), off: of('GrayText'), ground: of('Canvas') }; i.style.cssText = 'color: rgb(1, 2, 3)'; out.forced = getComputedStyle(i).color !== 'rgb(1, 2, 3)'; i.remove(); return out; };
  // the theme, the light colours of the system with each control off, and the dark ones with each control on: so the focus and what is off are asked over what is chosen too
  for (const mode of ['none', 'light', 'dark']) {
    await page.emulateMedia({ forcedColors: mode === 'none' ? 'none' : 'active', colorScheme: mode === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce' }); if (mode === 'dark') await put('on', true); const before = await look('before'), colours = await page.evaluate(system);
    for (const kind of ['on', 'disabled', 'focus']) {
      const over = mode === 'dark' && kind === 'on'; await put(kind, !over); const after = await look('after'); await put(kind, over); places[kind] ??= before[kind];
      const { forced } = await page.evaluate(system); if (forced !== (mode !== 'none')) throw new Error('the page is not in the colours that were asked');
      if (kind === 'on' && mode !== 'dark') there[mode] = await eye.evaluate(([boxes, { ground }, forced]) => { // a control at rest: what stands on its ground inside its edge
        const { data, width, height } = window.pictures.before; return boxes.map(([x, y, w, h]) => { const n = new Map(); let all = 0; for (let j = Math.max(0, y + 3); j < Math.min(height, y + h - 3); j++) for (let i = Math.max(0, x + 3), p = (j * width + i) * 4; i < Math.min(width, x + w - 3); i++, p += 4) { const k = data[p] >> 4 << 8 | data[p + 1] >> 4 << 4 | data[p + 2] >> 4; n.set(k, (n.get(k) ?? 0) + 1); }
          const most = [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0, far = k => Math.abs((k >> 8) - (most >> 8)) + Math.abs((k >> 4 & 15) - (most >> 4 & 15)) + Math.abs((k & 15) - (most & 15)) > 8; for (const [k, many] of n) if (far(k)) all += many; return all; }); }, [before.there, colours, mode !== 'none']);
      (found[kind] ??= {})[mode] = await eye.evaluate(([a, b, { chosen, off, ground }, forced, around, focus]) => {
        const { before, after } = window.pictures, line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, near = (c, r, g, b) => Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]) < 48, light = (r, g, b) => .2126 * line(r) + .7152 * line(g) + .0722 * line(b), under = light(...ground), known = new Map();
        const is = (r, g, b) => { const key = r << 16 | g << 8 | b; let k = known.get(key); if (k === undefined) { const l = light(r, g, b), c = (Math.max(l, under) + .05) / (Math.min(l, under) + .05); known.set(key, k = near(chosen, r, g, b) ? 0 : near(off, r, g, b) ? 1 : c >= 7 ? 2 : c >= 1.5 ? 3 : 4); } return k; };
        const count = ({ data, width, height }, [x, y, w, h], air) => { const n = [0, 0, 0, 0, 0]; for (let j = Math.max(0, y - air); j < Math.min(height, y + h + air); j++) for (let i = Math.max(0, x - air), p = (j * width + i) * 4; i < Math.min(width, x + w + air); i++, p += 4) n[is(data[p], data[p + 1], data[p + 2])]++; return n; };
        const other = (a, b, air) => { let n = apart(a, b, air); for (const up of [-1, 1]) if (n >= 24) n = Math.min(n, apart(a, [b[0], b[1] + up, b[2], b[3]], air)); return n; }; // the same picture one pixel up or down is no state
        const apart = ([x, y, w, h], [x2, y2, w2, h2], air) => { let n = Math.abs(w - w2) + Math.abs(h - h2); for (let j = -air; j < Math.min(h, h2) + air; j++) for (let i = -air; i < Math.min(w, w2) + air; i++) { const p = ((y + j) * before.width + x + i) * 4, q = ((y2 + j) * after.width + x2 + i) * 4; if (Math.abs(before.data[p] - after.data[q]) + Math.abs(before.data[p + 1] - after.data[q + 1]) + Math.abs(before.data[p + 2] - after.data[q + 2]) > 30) n++; } return n; };
        const ring = ([x, y, w, h, where]) => { const air = where === 'inside' ? 0 : 5; // all have the focus at once: a line inside is asked inside alone, or that of a neighbour would count
          // the line of the focus: what is new and stands off from what was there
          const at = (i, j) => (j * before.width + i) * 4, tone = (d, p) => (d[p] & 0xe0) << 16 | (d[p + 1] & 0xe0) << 8 | d[p + 2] & 0xe0, lum = (d, p) => light(d[p], d[p + 1], d[p + 2]), inks = new Map(); let n = 0;
          for (let j = y; j < y + h; j += 2) for (let i = x; i < x + w; i += 2) { const k = tone(before.data, at(i, j)); inks.set(k, (inks.get(k) ?? 0) + 1); }
          const mine = [...inks].sort((a, b) => b[1] - a[1])[0]?.[0], page = tone(ground, 0); // where a line went away its ground comes back: that is no line of the focus
          for (let j = Math.max(0, y - air); j < Math.min(before.height, y + h + air); j++) for (let i = Math.max(0, x - air); i < Math.min(before.width, x + w + air); i++) { const p = at(i, j), was = lum(before.data, p), now = lum(after.data, p), k = tone(after.data, p); if ((Math.max(was, now) + .05) / (Math.min(was, now) + .05) >= 3 && (i >= x && j >= y && i < x + w && j < y + h ? k !== mine : k !== page)) n++; } return n; };
        return a.map((box, i) => { if (forced && focus) return [box[4], b[i][4]].includes('away') ? 1e6 : ring(b[i]); /* scrolled away by what was chosen: the other colours ask it */ const air = around[i] === 1 ? 5 : 0; if (!forced || around[i] === 2) return other(box, b[i], air); const was = count(before, box, air), now = count(after, b[i], air); return Math.max(...[0, 1, 2, 3].map(k => Math.abs(was[k] - now[k]))); });
      }, [before[kind], after[kind], colours, mode !== 'none', names[kind].map(n => /focus|invalid/.test(n) ? 1 : /expanded|disabled/.test(n) ? 2 : 0), kind === 'focus']); // these two stand round it
    }
  }
  const bad = new Map(), where = new Map(); let asked = 0; for (const kind in found) names[kind].forEach((name, i) => { const { none } = found[kind]; if (none[i] < 24) return; for (const mode of ['light', 'dark']) { asked++; const n = found[kind][mode][i], told = mode === 'dark' ? `${name}, dark and chosen` : name; if (n < (kind === 'on' ? 20 : 8)) where.has(told) || where.set(told, `at ${places[kind][i].slice(0, 2)}, and ${none[i]} px in the colours of the theme`), (bad.get(told) ?? bad.set(told, []).get(told)).push(n); } });
  names.there.forEach((name, i) => { if (there.none[i] < 24) return; asked++; if (there.light[i] < 12) (bad.get(name) ?? bad.set(name, []).get(name)).push(there.light[i]); });
  await eye.context().close();
  return { asked, bad: [...bad].map(([name, all]) => `${name} (${all.length}, ${Math.min(...all)} px${where.has(name) ? `; the first ${where.get(name)}` : ''})`) };
}

/** The words that are cut, that go out of their box or that stand on others with text at 200 %, and do not at 100 %. The size of each element is doubled, and a line that is told in px with it: what a browser does that makes the text larger and nothing else. */
async function large({ page, at }) {
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 40_000 }); /* all in view: a chart far away draws itself later */ await page.goto(`${at}/live`); await page.waitForFunction('window.ready', null, { timeout: 30_000 });
  const cut = () => page.evaluate(() => {
    const out = new Map(), lines = [], ground = e => { const s = getComputedStyle(e); return e.matches('button, [data-part="count"], [data-part="tag"], [data-el="note"]') || s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/^rgba\(.*, 0\)$/.test(s.backgroundColor); };
    for (const place of document.querySelectorAll('[data-see]')) {
      const walk = document.createTreeWalker(place, NodeFilter.SHOW_TEXT), form = place.dataset.see, here = [];
      for (let n; n = walk.nextNode();) {
        const e = n.parentElement; if (!n.textContent.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) || e.closest('svg, option, script, template')) continue;
        const range = document.createRange(); range.selectNodeContents(n); const mine = `${form}: ${e.dataset.el ?? e.closest('[data-el]')?.dataset.el ?? e.localName}`;
        for (const r of range.getClientRects()) {
          if (r.width < 2 || r.height < 2) continue; const size = parseFloat(getComputedStyle(e).fontSize), t = { l: r.left, r: r.right, t: (r.top + r.bottom - size * .75) / 2, b: (r.top + r.bottom + size * .75) / 2 }; // the letters, and not the air of the line
          let gone = false, box = null, by = '';
          for (let a = e; a && a !== place.parentElement; a = a.parentElement) {
            const s = getComputedStyle(a), b = a.getBoundingClientRect(); if (b.width <= 2 || b.height <= 2 || /inset\(50%/.test(s.clipPath)) { gone = true; break; } // for a screen reader alone
            const x = s.overflowX, y = s.overflowY, dots = s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none';
            if (x !== 'visible' || y !== 'visible') { if (/auto|scroll/.test(x + y)) { if (b.bottom < t.t || b.top > t.b || b.right < t.l || b.left > t.r) { gone = true; break; } if (/auto|scroll/.test(x)) { t.l = Math.max(t.l, b.left); t.r = Math.min(t.r, b.right); } if (/auto|scroll/.test(y)) { t.t = Math.max(t.t, b.top); t.b = Math.min(t.b, b.bottom); } }
              if (dots) { t.l = Math.max(t.l, b.left); t.r = Math.min(t.r, b.right); if (s.webkitLineClamp !== 'none') t.b = Math.min(t.b, b.bottom); if (t.r <= t.l || t.b <= t.t) { gone = true; break; } } if (/hidden|clip/.test(x) && !dots && (t.l < b.left - 2 || t.r > b.right + 2)) by ||= 'cut at the side'; if (/hidden|clip/.test(y) && s.webkitLineClamp === 'none' && (t.t < b.top - 2 || t.b > b.bottom + 2)) by ||= 'cut above or below'; }
            if (!box && a !== place && s.display !== 'inline' && ground(a)) { box = b; if (t.l < b.left - 2 || t.r > b.right + 2 || t.t < b.top - 2 || t.b > b.bottom + 2) by ||= 'out of its box'; }
          }
          if (gone) continue; if (by) out.set(`${mine}, ${by}`, n.textContent.trim().slice(0, 24)); here.push({ e, t, mine });
        }
        if (e.closest('[data-part="sphere"], [data-part="handpan"]')) here.length = 0;
      }
      // words of a list that scrolls, under a sheet with a solid ground that lies over its foot: nobody sees them there, and they scroll free of it
      const under = (a, b) => { let sheet = b.e; while (sheet && sheet !== place && !(getComputedStyle(sheet).position === 'absolute' && /^rgb\(/.test(getComputedStyle(sheet).backgroundColor) && !sheet.contains(a.e))) sheet = sheet.parentElement; if (!sheet || sheet === place) return false; for (let l = a.e; l && l !== place; l = l.parentElement) if (/auto|scroll/.test(getComputedStyle(l).overflowY) && !l.contains(sheet)) return true; return false; };
      for (const [i, a] of here.entries()) for (const b of here.slice(i + 1)) if (a.e !== b.e && !under(a, b) && !a.e.contains(b.e) && !b.e.contains(a.e) && Math.min(a.t.r, b.t.r) - Math.max(a.t.l, b.t.l) > 3 && Math.min(a.t.b, b.t.b) - Math.max(a.t.t, b.t.t) > 3) out.set(`${a.mine}, on ${b.mine.split(': ')[1]}`, `${a.e.textContent.trim().slice(0, 16)} / ${b.e.textContent.trim().slice(0, 16)}`);
      for (const e of place.querySelectorAll('input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"]), select')) if (e.checkVisibility() && e.getBoundingClientRect().height > 2) { const s = getComputedStyle(e), size = parseFloat(s.fontSize); if (e.clientHeight < size * .95) out.set(`${form}: ${e.dataset.el ?? e.localName}, a field that is too low`, ''); }
    }
    return [...out];
  });
  const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 200)))));
  await settle(); const before = new Map(await cut());
  await page.evaluate(() => { const all = [...document.querySelectorAll('[data-see] *')].map(e => { const s = getComputedStyle(e); return [e, parseFloat(s.fontSize), s.lineHeight]; }); for (const [e, size, line] of all) { e.style.setProperty('font-size', `${2 * size}px`, 'important'); if (line.endsWith('px')) e.style.setProperty('line-height', `${2 * parseFloat(line)}px`, 'important'); } dispatchEvent(new Event('resize')); });
  // what measures its words does it when its room changes: in a browser of a person the text is large before that
  for (const wide of [388, 390]) { await page.evaluate(w => { for (const place of document.querySelectorAll('[data-see]')) place.style.width = `${w}px`; }, wide); await settle(); }
   return (await cut()).filter(([name]) => !before.has(name)).map(([name, words]) => `${name} "${words}"`);
}

/** { asked, bad: the states that are not seen, cut: the words that are cut at 200 % }. `only`: the names of the forms; `sheet`: another file for look.css, for a planted fault. */
export async function ask(browser, dir, { only, sheet } = {}) { const view = await open(browser, dir, only, sheet); try { return { ...await states(browser, view), cut: await large(view) }; } finally { await view.close(); } }

/** What is cut at 200 % and known: in components that a theme draws by hand still, in a tile of a fixed size. When the base draws one (AR-22) its lines here count no more, and can go. */
const KNOWN = JSON.parse(readFileSync(join(UI, 'forced-cut.json'), 'utf8'));
export const isNew = (theme, dir) => cut => !(KNOWN[theme]?.includes(cut.split(' "')[0]) && readFileSync(join(dir, 'look/markup', `${cut.split(':')[0]}.html`), 'utf8').includes('data-cell='));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf('--at'), at = i < 0 ? undefined : args.splice(i, 2)[1], themes = args.length ? args : THEMES, browser = await launch(); let red = 0;
  for (const theme of themes) { const t = Date.now(), dir = await take(theme, at); try { const { asked, bad, cut } = await ask(browser, dir), now = cut.filter(isNew(theme, dir)), late = cut.filter(c => !now.includes(c)); red += bad.length + now.length; console.log(`${theme}: ${asked} states looked at, ${bad.length} not seen; at 200 % ${now.length} cut, and ${late.length} that are known; ${Date.now() - t} ms${[...bad, ...now].map(b => `\n  ${b}`).join('')}${late.map(b => `\n  known: ${b}`).join('')}`); } finally { rmSync(dir, { recursive: true }); } }
  await browser.close(); process.exitCode = red ? 1 : 0;
}
