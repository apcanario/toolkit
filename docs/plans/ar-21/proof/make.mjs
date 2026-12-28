// node docs/plans/ar-21/proof/make.mjs [--layers]: tests one markup in four themes in Chromium, and writes a picture for each. Out: a folder of the system, printed at the end.
// Old and new on one page: what 0.4.0 gave stands in a [data-cell], and no rule of the base or of a theme reaches into one.
// Weight: a rule of the base is `:root :where(...)`, one of a theme `:root:root :where(...)`. So the later file wins and no reset of a page does. --layers: the same with @layer, to compare.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), repo = resolve(here, '../../../..'), read = p => readFileSync(join(repo, p), 'utf8'), own = p => readFileSync(join(here, p), 'utf8');
const layers = process.argv.includes('--layers'), out = mkdtempSync(join(tmpdir(), 'ar21-'));
const weigh = (css, root) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{};]+)\{([^{}]*)\}/g, (all, head, body) => /^\s*:root\s*$/.test(head) ? all
  : `${split(head).map(s => { const [, sel, after] = s.match(/^(.*?)(::[\w-]+)?$/s); return `${root} :where(${sel}):where(:not([data-cell], [data-cell] *))${after ?? ''}`; }).join(', ')} {${body}}\n`);
function split(head) { const got = []; let deep = 0, now = ''; for (const c of head.trim()) { if (c === '(') deep++; if (c === ')') deep--; if (c === ',' && !deep) { got.push(now.trim()); now = ''; } else now += c; } return [...got, now.trim()]; }
const faces = t => { const css = read(`ui/fronts/${t}/components.css`); return (css.match(/@font-face\s*\{[^}]*\}/g) ?? []).join('\n').replaceAll('url(fonts/', `url(/ui/fronts/${t}/fonts/`); };
const tokens = t => read(`ui/fronts/${t}/design/tokens.css`).replace(/:host\((\[[^\]]*\])\)/g, ':root$1').replaceAll(':host', ':root');
const library = ['lib.css', 'table.css', 'work-table.css', 'waiting.css', 'instruments/dial.css'].map(f => read(`ui/lib/${f}`)).join('\n');
const base = own('themes/names.css') + (layers ? `@layer base, theme;\n@layer base {${own('base.css')}}` : weigh(own('base.css'), ':root'));
const theme = t => { const css = own(`themes/${t}.css`); return faces(t) + tokens(t) + (layers ? `@layer theme {${css}}` : weigh(css, ':root:root')); };
// THE ONE MARKUP: the examples of the library, word for word; the main button and the sign of Play are the two new attributes
const part = p => read(`ui/lib/${p}.html`);
const markup = `<div class="row">${part('parts/button').replace('data-el="button">Start', 'data-el="button" data-kind="main">Start').replace('aria-label="Play"', 'aria-label="Play" data-sign="play"')}</div>${part('parts/work-table')}<div class="dial">${part('instruments/dial')}</div>`;
const old = {}; for (const t of ['rcl', 'esc', 'portfolio', 'grv']) { const to = join(out, `old-${t}`); execFileSync('python3', [join(repo, 'ui/take.py'), 'button', 'dial', 'slider', 'tabs', 'toast', '--look', t, '--into', to], { stdio: 'ignore' }); old[t] = to; }
const before = (t, beside) => { const m = p => readFileSync(join(old[t], 'look/markup', `${p}.html`), 'utf8'); return `<!doctype html><html lang="en" data-mode="light"><meta charset="utf-8"><title>AR-21</title>${beside ? `<style>${library}${base}</style><link rel="stylesheet" href="/theme/${t}.css">` : ''}<link rel="stylesheet" href="/old/${t}/look/look.css"><style>body { margin: 0; } * { transition: none !important; animation: none !important; }</style><body>${['button', 'dial', 'slider', 'tabs'].map(m).join('')}</body></html>`; };
const page = (t, reset) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>AR-21</title>
<style>${library}${base}</style><link rel="stylesheet" href="/theme/${t}.css">
<style>body { margin: 0; padding: 16px; background: var(--a-ground); } .row { display: flex; flex-wrap: wrap; gap: 8px; margin-block-end: 24px; } .dial { width: 240px; height: 290px; margin-block-start: 16px; }${reset ? '* { margin: 0; padding: 0; } button { background: hotpink; border: 0; }' : ''}</style>
<body>${markup}<script type="module">
import '/ui/lib/button.js'; import '/ui/lib/table.js'; import '/ui/lib/menu.js'; import '/ui/lib/waiting.js'; import '/ui/lib/work-table.js'; import '/ui/lib/instruments/dial.js'; import { mount } from '/ui/lib/core.js'; mount(document); window.ready = true;
</script></body></html>`;
const kind = { '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' };
const server = createServer((q, r) => { const u = new URL(q.url, 'http://x'), t = u.pathname.match(/^\/theme\/(\w+)\.css$/)?.[1];
  if (t) return r.writeHead(200, { 'content-type': 'text/css' }).end(theme(t));
  if (u.pathname === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(page(u.searchParams.get('t'), u.searchParams.has('reset')));
  if (u.pathname === '/before') return r.writeHead(200, { 'content-type': 'text/html' }).end(before(u.searchParams.get('t'), u.searchParams.has('beside')));
  const was = u.pathname.match(/^\/old\/(\w+)\/([\w\/.-]+)$/), f = was ? join(old[was[1]], was[2]) : join(repo, u.pathname); existsSync(f) && !u.pathname.includes('..') ? r.writeHead(200, { 'content-type': kind[extname(f)] ?? 'text/plain' }).end(readFileSync(f)) : r.writeHead(404).end(); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch();
const bad = []; let done = 0; const same = (what, is, want) => { done++; if (JSON.stringify(is) !== JSON.stringify(want)) bad.push(`${what}: ${JSON.stringify(is)}, not ${JSON.stringify(want)}`); };
const html = {};
const jobs = ['rcl', 'esc', 'portfolio', 'grv'].flatMap(t => ['light', 'dark'].flatMap(mode => [390, 1024, 1440].map(width => [t, mode, width])));
async function look([t, mode, width]) {
  const tab = await browser.newPage({ viewport: { width, height: 1000 } }), at = `${t} ${mode} ${width}`; tab.on('pageerror', e => bad.push(`${at}: ${e.message}`));
  await tab.goto(`${url}?t=${t}`); await tab.evaluate(m => { document.documentElement.dataset.mode = m; }, mode); await tab.waitForFunction(() => window.ready); await tab.evaluate(() => document.fonts.ready); await tab.waitForTimeout(250);
  await tab.screenshot({ path: join(out, `${t}-${mode}-${width}.png`) });
  (html[width] ??= new Set()).add(await tab.evaluate(() => document.body.innerHTML.replace(/ style="[^"]*"/g, '')));
  same(`${at} side scroll`, await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  same(`${at} least button`, await tab.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).every(b => Math.min(b.offsetWidth, b.offsetHeight) >= 44)), true);
  const repeat = tab.getByRole('button', { name: 'Repeat' }); await repeat.click(); same(`${at} button`, await repeat.getAttribute('aria-pressed'), 'false');
  await tab.getByRole('button', { name: 'Customer' }).click(); same(`${at} sort`, await tab.locator('tbody th').allTextContents(), ['Harbour School', 'Mill Bakery', 'North Garage', 'Old Mill Press', 'West Clinic']);
  await tab.locator('[data-act] button').first().click(); same(`${at} menu`, await tab.locator('[data-part="menu"]').evaluate(m => m.matches(':popover-open')), true);
  await tab.keyboard.press('ArrowDown'); same(`${at} menu key`, await tab.evaluate(() => document.activeElement.value), 'remind'); await tab.keyboard.press('Escape');
  const knob = tab.locator('[data-part="dial"] input'); await knob.focus(); await tab.keyboard.press('ArrowUp'); same(`${at} dial key`, await knob.inputValue(), '41');
  const box = await tab.locator('[data-part="dial"] [data-el="surface"]').boundingBox(); await tab.mouse.move(box.x + 48, box.y + 48); await tab.mouse.down(); await tab.mouse.move(box.x + 48, box.y - 7, { steps: 5 }); await tab.mouse.up(); same(`${at} dial drag moves`, +await knob.inputValue() > 55, true);
  await tab.close();
}
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await look(jobs.shift()); }));      // four tabs at a time
for (const w in html) same(`one HTML in all themes at ${w}`, html[w].size, 1);      // by width: the library writes data-two where a second column has room
for (const t of ['rcl', 'grv']) { const tab = await browser.newPage(); const see = () => tab.evaluate(() => { const s = getComputedStyle(document.querySelector('[data-part="button"]')); return [s.backgroundColor, s.paddingLeft]; });
  await tab.goto(`${url}?t=${t}`); await tab.waitForTimeout(300); const was = await see(); await tab.goto(`${url}?t=${t}&reset`); await tab.waitForTimeout(300); same(`${t}: a page with its own "* { padding: 0 }" and "button { background }"`, await see(), was); }
await Promise.all(Object.keys(old).map(async t => { const tab = await browser.newPage({ viewport: { width: 390, height: 1000 } }), shot = async q => { await tab.goto(`${url}before?t=${t}${q}`); await tab.evaluate(() => document.fonts.ready); await tab.waitForTimeout(300); return (await tab.screenshot({ fullPage: true })).toString('base64'); };
  const was = await shot(''); same(`${t}: the page of 0.4.0 has the same pixels with the base beside it`, was === await shot('&beside'), true); }));
await browser.close(); server.close();
console.log(`${done} checks, ${bad.length} red`); bad.forEach(b => console.log(' ', b));
for (const f of readdirSync(join(here, 'themes'))) { const css = own(`themes/${f}`).replace(/\/\*[\s\S]*?\*\//g, ''), rules = css.split('}').slice(0, -1); console.log(`${f}: ${(css.match(/--a-[\w-]+:/g) ?? []).length} names, ${rules.filter(r => !/^\s*:root\s*\{/.test(r)).length} rules drawn`); }
console.log(out); process.exitCode = bad.length ? 1 : 0;
