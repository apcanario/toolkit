// TK-60: the rule `rhythm` before and after give the same findings, in the same order.
//   node docs/plans/tk-60/prove.mjs [pages]     (VERIFY_CHROMIUM=<path> for a Chromium that is there already)
// The old rule is read from git. Both run on each fixture of verify/ and on made pages (seeds 1 to `pages`): columns,
// tables, floats, framed boxes, rules, lines beside and over each other. Then it takes the time of both on long pages.
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { resolveConfig } from '../../../verify/config.ts';
import { serve } from '../../../verify/serve.ts';
import { check as after } from '../../../verify/rules/rhythm.ts';

const BASE = '0bc8cf59', rules = fileURLToPath(new URL('../../../verify/rules/', import.meta.url));
const copy = rules + '_rhythm_before.ts';
writeFileSync(copy, execFileSync('git', ['show', `${BASE}:verify/rules/rhythm.ts`], { cwd: rules }));
let before;
try { ({ check: before } = await import(pathToFileURL(copy).href)); } finally { rmSync(copy); }

const fixtures = fileURLToPath(new URL('../../../verify/fixtures/', import.meta.url));
const exe = process.env.VERIFY_CHROMIUM, browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await (await browser.newContext()).newPage();
const cfg = resolveConfig({ base: fixtures });
const opts = (more = {}) => ({ ...cfg, theme: 'light', events: { console: [], blocked: [], failedImages: [] }, ...more });
let bad = 0, found = 0, runs = 0, split = 0;
async function both(what, o) {
  const a = await before(page, o), b = await after(page, o);
  runs++; found += a.findings.length; split += a.findings.filter(f => / a rule \d/.test(f)).length;
  if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('DIFFERS', what, JSON.stringify([a, b]).slice(0, 600)); }
}

const site = await serve(fixtures);
for (const f of readdirSync(fixtures).filter(f => f.endsWith('.html') && f !== 'hang.html').sort())
  for (const width of [320, 412, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${site.origin}/${f}`);
    await both(`${f} ${width}`, opts());
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    await both(`${f} ${width} open`, opts());
  }
site.close();
console.log(`fixtures: ${runs} runs, ${found} findings, ${bad} differ`);

function made(seed) {
  let s = seed;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = l => l[int(0, l.length - 1)];
  const some = (a, b, f) => Array.from({ length: int(a, b) }, f).join('');
  const words = () => some(1, pick([2, 3, 30]), () => pick(['a', 'line', 'of', 'text', 'licence', 'i']) + ' ');
  const border = () => pick(['', '', `border-top:${int(1, 3)}px solid;`, `border-bottom:1px solid;`, 'border:1px solid;', 'border-left:1px solid;', 'border-bottom:1px solid transparent;']);
  const style = () => `margin:${int(-12, 10)}px 0 ${int(-4, 12)}px ${pick([0, 0, 0, int(-20, 60)])}px;padding:${pick([0, 0, 2, 7])}px 0;`
    + border() + pick(['', '', '', 'background:#eee;', 'line-height:0.9;', 'line-height:2;', 'font-size:28px;', 'visibility:hidden;']);
  const cls = () => pick(['', '', ' class="x"', ' class="y z"']);
  const inline = () => pick([words(), `<span${cls()}>${words()}</span>`, `<b style="display:inline-block;${pick(['border:1px solid;', 'background:#ddd;', ''])}">${words()}</b>`,
    `<span style="position:relative;top:${int(-20, 20)}px">${words()}</span>`, '<br>' + words()]);
  const p = () => `<p${cls()} style="${style()}">${some(1, 3, inline)}</p>`;
  const part = depth => pick([p, p, p, p,
    () => `<div style="display:flex;gap:${int(0, 8)}px;align-items:${pick(['start', 'end', 'baseline'])}">${some(2, 4, () => `<div style="flex:1">${some(1, 4, p)}</div>`)}</div>`,
    () => `<div style="columns:${int(2, 3)}">${some(3, 10, p)}</div>`,
    () => `<table style="border-collapse:${pick(['collapse', 'separate'])}">${some(2, 6, () => `<tr>${some(2, 4, () => `<td style="padding:${int(0, 4)}px;${border()}">${words()}</td>`)}</tr>`)}</table>`,
    () => `<div style="float:${pick(['left', 'right'])};width:${int(40, 200)}px">${words()}</div>${p()}`,
    () => `<div style="position:relative;height:${int(10, 90)}px">${some(2, 8, () => `<div style="position:absolute;top:${pick([0, 10, int(0, 60)])}px;left:${int(0, 280)}px">${words()}</div>`)}</div>`,
    () => `<div style="${style()}"><span>${words()}</span>${depth < 3 ? some(1, 3, () => part(depth + 1)) : p()}${words()}</div>`,
    () => `<details><summary>${words()}</summary>${p()}${p()}</details>`,
    () => `<hr style="margin:${int(0, 9)}px 0">`,
  ])();
  return `<style>body{font:16px/${pick([1, 1.2, 1.5])} sans-serif;margin:${int(0, 16)}px}p{margin:0}</style>`
    + `<main id="m">${some(4, 16, () => part(0))}</main>`;
}
const pages = +(process.argv[2] ?? 300);
[runs, found, bad, split] = [0, 0, 0, 0];
for (let seed = 1; seed <= pages; seed++) {
  await page.setViewportSize({ width: [320, 412, 820, 1024, 1440][seed % 5], height: 800 });
  await page.setContent(made(seed));
  if (seed % 2) await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  await both(`seed ${seed}`, opts({ rhythm: seed % 7 ? [] : ['div', 'table'], t: { ...cfg.t, rhythm: [6, 6, 16, 1, 0][seed % 5] } }));
}
console.log(`made pages: ${runs} pages, ${found} findings (${split} at a rule), ${bad} differ`);
const failed = bad;

const word = i => ['the', 'licence', 'of', 'this', 'work', 'grants', 'you', 'the', 'right', 'to', 'use', 'it'][i % 12];
const long = {
  'licence texts, all open': Array.from({ length: 60 }, (_, i) => `<details open style="border-top:1px solid"><summary>Package ${i}</summary>`
    + `<p>${Array.from({ length: 75 }, (_, j) => word(j * 7 + i)).join(' ')}</p>`.repeat(10) + '</details>').join(''),
  '3000 short lines': Array.from({ length: 3000 }, (_, i) => `<p style="margin-bottom:8px">line ${i}</p>`).join(''),
  '3000 ruled rows': Array.from({ length: 3000 }, (_, i) => `<p style="border-bottom:1px solid">row ${i}</p>`).join(''),
  '3000 lines, each one too close': Array.from({ length: 3000 }, (_, i) => `<p id="r${i}" style="line-height:1;margin:0;border-bottom:1px solid">row ${i}</p>`).join(''),
};
await page.setViewportSize({ width: 412, height: 800 });
for (const [name, html] of Object.entries(long)) {
  await page.setContent(`<style>body{font:16px/1.5 sans-serif;margin:16px}p{margin:0 0 8px}</style>${html}`);
  const time = async f => { const t = performance.now(), r = await f(page, opts()); return [((performance.now() - t) / 1000).toFixed(2), r]; };
  const [a, x] = await time(before), [b, y] = await time(after);
  console.log(`${name}: ${x.findings.length} findings, ${a} s before, ${b} s after${JSON.stringify(x) === JSON.stringify(y) ? '' : ', DIFFERS'}`);
}
await browser.close();
process.exit(failed ? 1 : 0);
