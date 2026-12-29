// Forced colours (the high contrast of Windows) and text at 200 %: each component of a theme, as an app gets it from take.py, on one page.
//   node ui/forced.mjs [theme ...] [--at <commit>]     says what is not seen or is cut. ui/forced.test.mjs asks the same, and plants faults
// Nothing here names a component: what take.py gives is what is looked at. The question of forced colours: a state that changes the picture in the colours of the theme must change it with forced colours too,
// by more than a word that moves: the pixels are counted by what they are (the colour of what is chosen, ink, weak ink), not by where they are.
import { chromium } from '@playwright/test';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const UI = fileURLToPath(new URL('.', import.meta.url)), KIND = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
export const THEMES = readdirSync(join(UI, 'fronts')).filter(n => existsSync(join(UI, 'fronts', n, 'theme.css'))).sort();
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

function pageOf(dir) {
  const forms = readdirSync(join(dir, 'look/markup')).map(f => f.replace('.html', '')).sort();
  // many components on one page: each has names of its own
  const own = (form, html) => html.replace(/\b(id|for|popovertarget|data-opens|aria-(?:controls|labelledby|describedby|activedescendant)|list|name|href)="(#?)([^"]*)"/g, (all, name, hash, value) => name === 'href' && !hash ? all : `${name}="${hash}${value.split(' ').map(v => v && `${form}-${v}`).join(' ')}"`);
  const body = forms.map(f => `<section data-see="${f}">${own(f, readFileSync(join(dir, 'look/markup', `${f}.html`), 'utf8'))}</section>`).join('\n');
  const scripts = [...new Set([...body.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]))].flatMap(p => [p, `instruments/${p}`]).filter(p => existsSync(join(dir, `${p}.js`)));
  const worn = Object.entries(WEARS).map(([form, kind]) => [form, kind, form === 'sphere-swap' ? 'sphere' : form]).filter(([, , file]) => existsSync(join(dir, 'look', `${file}.js`)));
  return `<!doctype html><html lang="en" data-mode="light"><meta charset="utf-8"><title>all</title><link rel="stylesheet" href="/look/look.css">
<style>*, *::before, *::after { transition: none !important; animation: none !important; } body { margin: 0; background: var(--a-page); } section[data-see] { box-sizing: border-box; width: 390px; padding: 12px; contain: layout; overflow: hidden; }</style><body>${body}
<script type="module">${scripts.map(p => `import './${p}.js';`).join('')} import { mount } from './core.js';
import { beds, cardOf, diary, garden, kitchen, sectionsOf } from './board_data.js'; import { finder, listUnder, piano, pottery, week } from './board_tasks.js'; import { reading } from './board_reading.js'; import * as book from './board_book.js'; import * as turns from './board_turns.js';
${Object.entries({ sphere: 'sphere', thread: 'thread', card: 'picked-card', rail: 'filter-rail', cards: 'task-cards', roles: 'role-rows', facets: 'facets', ladder: 'ladder', handpan: 'handpan', pad: 'touch-pad' }).map(([as, file]) => `import * as ${as} from './instruments/${file}.js';`).join(' ')}
${worn.map(([, , file], i) => `import { look as look${i} } from './look/${file}.js';`).join(' ')}
${FILL}
mount(document); ${worn.map(([form, kind], i) => `one('${form}', (p, place) => { for (const it of ${form === 'sphere-swap'} ? place.querySelectorAll('[data-part="sphere"]') : [p]) ${kind}.wear(it, look${i}); });`).join(' ')}
await document.fonts.ready; window.ready = true;</script></html>`;
}

/** The page of a theme: `live` as an app has it, and `still` the same picture with no script, so a state that is written stays. `more`: CSS after all others, for a planted fault. */
export async function open(browser, dir, more) {
  const pages = { '/live': pageOf(dir) }, server = createServer((q, r) => { const path = new URL(q.url, 'http://x').pathname; if (pages[path]) return r.setHeader('content-type', 'text/html').end(pages[path]);
    const file = /^\/board_\w+\.js$/.test(path) ? join(UI, 'gallery', path) : join(dir, path); if (!existsSync(file)) return r.writeHead(404).end(); r.setHeader('content-type', KIND[extname(file)] ?? 'text/plain').end(readFileSync(file)); });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const at = `http://127.0.0.1:${server.address().port}`, page = await (await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' })).newPage(), wrong = [];
  page.on('pageerror', e => wrong.push(String(e))); page.on('response', r => r.status() > 399 && !r.url().endsWith('favicon.ico') && wrong.push(`${r.status()} ${r.url()}`));
  await page.goto(`${at}/live`); await page.waitForFunction('window.ready', null, { timeout: 30_000 }); await page.waitForTimeout(400); if (wrong.length) throw new Error(wrong.join('\n'));
  pages['/still'] = await page.evaluate(() => {
    for (const e of document.querySelectorAll('input')) if (/checkbox|radio/.test(e.type)) e.toggleAttribute('checked', e.checked); else e.setAttribute('value', e.value);
    for (const c of document.querySelectorAll('canvas')) { const i = document.createElement('img'); for (const a of c.attributes) i.setAttribute(a.name, a.value); i.src = c.toDataURL(); c.replaceWith(i); }
    for (const s of document.querySelectorAll('script')) s.remove(); return `<!doctype html>${document.documentElement.outerHTML}`; });
  return { page, at, more, close: async () => { await page.context().close(); server.close(); } };
}
export const still = async ({ page, at, more }) => { await page.goto(`${at}/still`); if (more) await page.addStyleTag({ content: more }); await page.evaluate(() => document.fonts.ready.then(() => 0)); };

const WIDE = 3120, HIGH = 3000;
/** What is drawn in the colours of the theme and is not seen with forced colours. */
async function states(browser, view) {
  const { page } = view; await still(view); await page.setViewportSize({ width: WIDE, height: HIGH });
  // what opens over the page stands in its place here
  await page.addStyleTag({ content: `body { display: grid; grid-template-columns: repeat(${WIDE / 390}, 390px); align-items: start; } dialog, [data-was-over], [data-part="floating-button"], [data-part="foot-bar"], [data-part="drawer"] { position: static !important; translate: none !important; transform: none !important; opacity: 1 !important; visibility: visible !important; max-height: none !important; }` });
  await page.evaluate(() => {
    const over = [...document.querySelectorAll('[popover]')]; for (const e of over) { e.removeAttribute('popover'); e.setAttribute('data-was-over', ''); } for (const e of over.filter(e => getComputedStyle(e).display === 'none')) e.style.setProperty('display', 'block', 'important');
    for (const d of document.querySelectorAll('dialog')) d.setAttribute('open', ''); [...document.querySelectorAll('input[type="radio"]')].forEach((r, i) => { r.name = `r${i}`; });
    const all = window.states = { on: [], disabled: [], focus: [] }, seen = e => e.closest('[data-see]') && e.checkVisibility() && e.getBoundingClientRect().width > 1, add = (kind, e, is, put, take) => { if (seen(e)) all[kind].push({ e, is, put, take }); };
    for (const name of ['aria-pressed', 'aria-checked', 'aria-selected', 'aria-current', 'data-on', 'data-now', 'data-chosen']) for (const e of document.querySelectorAll(`[${name}]`)) { const was = e.getAttribute(name), yes = name.startsWith('aria') ? was && was !== 'false' ? was : 'true' : was; if (name.startsWith('data') && was && was !== 'true') continue; add('on', e, name, () => e.setAttribute(name, yes), () => /current|data/.test(name) ? e.removeAttribute(name) : e.setAttribute(name, 'false')); }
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
  const look = async name => { const high = await page.evaluate(() => document.documentElement.scrollHeight), slices = []; for (let y = 0; y < high; y += HIGH) { const at = await page.evaluate(y => { scrollTo(0, y); return scrollY; }, y); slices.push([at, (await page.screenshot()).toString('base64')]); }
    const boxes = await page.evaluate(() => Object.fromEntries(Object.entries(window.states).map(([kind, list]) => [kind, list.map(({ e }) => { const r = e.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round); })])));
    await eye.evaluate(async ([name, wide, high, slices]) => { const g = new OffscreenCanvas(wide, high).getContext('2d', { willReadFrequently: true }); for (const [y, s] of slices) g.drawImage(await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), 0, y); (window.pictures ??= {})[name] = g.getImageData(0, 0, wide, high); }, [name, WIDE, high, slices]); return boxes; };
  const names = await page.evaluate(() => Object.fromEntries(Object.entries(window.states).map(([kind, list]) => [kind, list.map(({ e, is }) => `${e.closest('[data-see]').dataset.see}: ${e.dataset.el ?? e.localName}, ${is}`)])));
  const found = {}, system = () => { const i = document.createElement('i'); document.body.append(i); const of = c => { i.style.cssText = `forced-color-adjust: none; color: ${c}`; return getComputedStyle(i).color.match(/\d+/g).slice(0, 3).map(Number); }, out = { chosen: of('Highlight'), ground: of('Canvas') }; i.style.cssText = 'color: rgb(1, 2, 3)'; out.forced = getComputedStyle(i).color !== 'rgb(1, 2, 3)'; i.remove(); return out; };
  for (const mode of ['none', 'active']) {
    await page.emulateMedia({ forcedColors: mode, reducedMotion: 'reduce' }); const before = await look('before'), colours = await page.evaluate(system);
    for (const kind of ['on', 'disabled', 'focus']) {
      await put(kind, true); const after = await look('after'); await put(kind, false);
      const { forced } = await page.evaluate(system); if (forced !== (mode === 'active')) throw new Error('the page is not in the colours that were asked');
      (found[kind] ??= {})[mode] = await eye.evaluate(([a, b, { chosen, ground }, forced]) => {
        const { before, after } = window.pictures, line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, light = (r, g, b) => .2126 * line(r) + .7152 * line(g) + .0722 * line(b), under = light(...ground), known = new Map();
        const is = (r, g, b) => { const key = r << 16 | g << 8 | b; let k = known.get(key); if (k === undefined) { const l = light(r, g, b), c = (Math.max(l, under) + .05) / (Math.min(l, under) + .05); known.set(key, k = Math.abs(r - chosen[0]) + Math.abs(g - chosen[1]) + Math.abs(b - chosen[2]) < 24 ? 0 : c >= 7 ? 1 : c >= 1.5 ? 2 : 3); } return k; };
        const count = ({ data, width, height }, [x, y, w, h]) => { const n = [0, 0, 0, 0]; for (let j = Math.max(0, y - 5); j < Math.min(height, y + h + 5); j++) for (let i = Math.max(0, x - 5), p = (j * width + i) * 4; i < Math.min(width, x + w + 5); i++, p += 4) n[is(data[p], data[p + 1], data[p + 2])]++; return n; };
        const other = ([x, y, w, h], [x2, y2, w2, h2]) => { let n = Math.abs(w - w2) + Math.abs(h - h2); for (let j = -5; j < Math.min(h, h2) + 5; j++) for (let i = -5; i < Math.min(w, w2) + 5; i++) { const p = ((y + j) * before.width + x + i) * 4, q = ((y2 + j) * after.width + x2 + i) * 4; if (Math.abs(before.data[p] - after.data[q]) + Math.abs(before.data[p + 1] - after.data[q + 1]) + Math.abs(before.data[p + 2] - after.data[q + 2]) > 30) n++; } return n; };
        return a.map((box, i) => { if (!forced) return other(box, b[i]); const was = count(before, box), now = count(after, b[i]); return Math.max(...[0, 1, 2].map(k => Math.abs(was[k] - now[k]))); });
      }, [before[kind], after[kind], colours, mode === 'active']);
    }
  }
  await eye.context().close();
  const bad = new Map(); let asked = 0; for (const kind in found) names[kind].forEach((name, i) => { const { none, active } = found[kind]; if (none[i] < 24) return; asked++; if (active[i] < 16) (bad.get(name) ?? bad.set(name, []).get(name)).push(active[i]); });
  return { asked, bad: [...bad].map(([name, all]) => `${name} (${all.length}, ${Math.min(...all)} px)`) };
}

/** The words that are cut, that go out of their box or that stand on others with text at 200 %, and do not at 100 %. The size of each element is doubled, and a line that is told in px with it: what a browser does that makes the text larger and nothing else. */
async function large({ page, at, more }) {
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 900 }); await page.goto(`${at}/live`); await page.waitForFunction('window.ready', null, { timeout: 30_000 }); if (more) await page.addStyleTag({ content: more });
  const cut = () => page.evaluate(() => {
    const out = new Map(), lines = [], ground = e => { const s = getComputedStyle(e); return e.matches('button, [data-part="count"], [data-part="tag"], [data-el="note"]') || s.backgroundColor !== 'rgba(0, 0, 0, 0)' && !/^rgba\(.*, 0\)$/.test(s.backgroundColor); };
    for (const place of document.querySelectorAll('[data-see]')) {
      const walk = document.createTreeWalker(place, NodeFilter.SHOW_TEXT), form = place.dataset.see, here = [];
      for (let n; n = walk.nextNode();) {
        const e = n.parentElement; if (!n.textContent.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('svg, option, script, template')) continue;
        const range = document.createRange(); range.selectNodeContents(n); const mine = `${form}: ${e.dataset.el ?? e.closest('[data-el]')?.dataset.el ?? e.localName}`;
        for (const r of range.getClientRects()) {
          if (r.width < 2 || r.height < 2) continue; const size = parseFloat(getComputedStyle(e).fontSize), t = { l: r.left, r: r.right, t: (r.top + r.bottom - size * .75) / 2, b: (r.top + r.bottom + size * .75) / 2 }; // the letters, and not the air of the line
          let gone = false, box = null, by = '';
          for (let a = e; a && a !== place.parentElement; a = a.parentElement) {
            const s = getComputedStyle(a), b = a.getBoundingClientRect(); if (b.width <= 2 || b.height <= 2 || /inset\(50%/.test(s.clipPath)) { gone = true; break; } // for a screen reader alone
            const x = s.overflowX, y = s.overflowY, dots = s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none';
            if (x !== 'visible' || y !== 'visible') { if (/auto|scroll/.test(x + y)) { if (b.bottom < t.t || b.top > t.b || b.right < t.l || b.left > t.r) { gone = true; break; } if (/auto|scroll/.test(x)) { t.l = Math.max(t.l, b.left); t.r = Math.min(t.r, b.right); } if (/auto|scroll/.test(y)) { t.t = Math.max(t.t, b.top); t.b = Math.min(t.b, b.bottom); } }
              if (/hidden|clip/.test(x) && !dots && (t.l < b.left - 2 || t.r > b.right + 2)) by ||= 'cut at the side'; if (/hidden|clip/.test(y) && !dots && (t.t < b.top - 2 || t.b > b.bottom + 2)) by ||= 'cut above or below'; }
            if (!box && a !== place && s.display !== 'inline' && ground(a)) { box = b; if (t.l < b.left - 2 || t.r > b.right + 2 || t.t < b.top - 2 || t.b > b.bottom + 2) by ||= 'out of its box'; }
          }
          if (gone) continue; if (by) out.set(`${mine}, ${by}`, n.textContent.trim().slice(0, 24)); here.push({ e, t, mine });
        }
        if (e.closest('[data-part="sphere"], [data-part="handpan"]')) here.length = 0;
      }
      for (const [i, a] of here.entries()) for (const b of here.slice(i + 1)) if (a.e !== b.e && !a.e.contains(b.e) && !b.e.contains(a.e) && Math.min(a.t.r, b.t.r) - Math.max(a.t.l, b.t.l) > 3 && Math.min(a.t.b, b.t.b) - Math.max(a.t.t, b.t.t) > 3) out.set(`${a.mine}, on ${b.mine.split(': ')[1]}`, `${a.e.textContent.trim().slice(0, 16)} / ${b.e.textContent.trim().slice(0, 16)}`);
      for (const e of place.querySelectorAll('input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"]), select')) if (e.checkVisibility() && e.getBoundingClientRect().height > 2) { const s = getComputedStyle(e), size = parseFloat(s.fontSize); if (e.clientHeight < size * .95) out.set(`${form}: ${e.dataset.el ?? e.localName}, a field that is too low`, ''); if (e.localName === 'input' && e.value && e.scrollWidth > e.clientWidth + 2) out.set(`${form}: ${e.dataset.el ?? e.localName}, a field that is too narrow`, e.value); }
    }
    return [...out];
  });
  const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 200)))));
  await settle(); const before = new Map(await cut());
  await page.evaluate(() => { const all = [...document.querySelectorAll('[data-see] *')].map(e => { const s = getComputedStyle(e); return [e, parseFloat(s.fontSize), s.lineHeight]; }); for (const [e, size, line] of all) { e.style.setProperty('font-size', `${2 * size}px`, 'important'); if (line.endsWith('px')) e.style.setProperty('line-height', `${2 * parseFloat(line)}px`, 'important'); } });
  await settle(); return (await cut()).filter(([name]) => !before.has(name)).map(([name, words]) => `${name} "${words}"`);
}

export async function ask(browser, dir, { more } = {}) { const view = await open(browser, dir, more); try { const found = await states(browser, view); return { ...found, cut: await large(view) }; } finally { await view.close(); } }
export async function askLarge(browser, dir, { more } = {}) { const view = await open(browser, dir, more); try { return await large(view); } finally { await view.close(); } }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf('--at'), at = i < 0 ? undefined : args.splice(i, 2)[1], themes = args.length ? args : THEMES, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}); let red = 0;
  for (const theme of themes) { const t = Date.now(), dir = await take(theme, at); try { const { asked, bad } = await ask(browser, dir); red += bad.length; console.log(`${theme}: ${asked} states looked at, ${bad.length} not seen, ${Date.now() - t} ms${bad.map(b => `\n  ${b}`).join('')}`); } finally { rmSync(dir, { recursive: true }); } }
  await browser.close(); process.exitCode = red ? 1 : 0;
}
