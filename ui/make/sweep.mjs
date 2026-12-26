#!/usr/bin/env node
// Many kits, looked at in pixels.
//   node ui/make/sweep.mjs --drawn                     each look as it is drawn: its least contrast goes to plates.json (`least`), for colour.js. After a look has another drawing
//   node ui/make/sweep.mjs [--from N] [--n 200]        N random kits by seed, day and night: words under 4.5:1 (3:1 from 24 px), and words that leave their tile and did not before
//   node ui/make/sweep.mjs --kit "look=ram&corner=9"   one kit, or some
// First python3 ui/make/build.py. Exit 1: a fault. Chromium of Playwright, or VERIFY_CHROMIUM=<path>.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { LOOKS, newSeed, read, start, write } from './kit.js';
import { measure } from './measure.mjs';
import { bare } from './pack.js';

const args = process.argv.slice(2), option = (name, other) => { const i = args.indexOf(name); return i < 0 ? other : args[i + 1]; };
const data = JSON.parse(readFileSync(new URL('out/data.json', import.meta.url), 'utf8')), WIDTH = 940, HEIGHT = 1100;
const SHOWN = ['button', 'choice', 'card', 'slider', 'tabs', 'switch', 'field', 'checkbox', 'sheet', 'dial', 'alert', 'row'];
let n = 7919 * (1 + +option('--from', 0));
const random = () => { n = n * 16807 % 2147483647; return n / 2147483647; };
const drawn = args.includes('--drawn'), one = args.includes('--kit') ? args.slice(args.indexOf('--kit') + 1).filter(a => !a.startsWith('--')) : null;
const list = one ?? (drawn ? Object.keys(LOOKS).map(l => write(start(l))) : Array.from({ length: +option('--n', 200) }, () => newSeed(random)));
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), found = {}, before = {};
const work = async (jobs, each) => { let at = 0; await Promise.all([0, 1, 2, 3].map(async () => { const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } }), eye = await browser.newPage(); while (at < jobs.length) await each(jobs[at++], page, eye); await page.close(); await eye.close(); })); };
const look = async (kit, mode, page, eye) => { const t = Date.now(); await page.setContent(bare(data, kit, SHOWN, 'body { grid-template-columns: repeat(3, 1fr) !important; }').replace('<!doctype html>', `<!doctype html><html data-mode="${mode}"><head>`)); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(60); const got = await measure(page, eye); if (args.includes('--time')) console.log(Date.now() - t, write(kit)); return got; };
const jobs = kits => kits.flatMap(text => ['light', 'dark'].map(mode => [text, mode]));
const used = [...new Set(list.map(t => read(t).look))];
if (!drawn) await work(jobs(used), async ([name, mode], page, eye) => { before[name + mode] = await look(start(name), mode, page, eye); });
await work(jobs(list), async ([text, mode], page, eye) => { found[text + ' ' + mode] = await look(read(text), mode, page, eye); });
await browser.close();
let bad = 0;
if (drawn) {
  const plates = JSON.parse(readFileSync(new URL('plates.json', import.meta.url), 'utf8'));
  for (const name of Object.keys(LOOKS)) {
    const of = mode => found[`${write(start(name))} ${mode}`].filter(w => w.ratio), least = mode => Math.min(...of(mode).filter(w => w.ink).map(w => w.ratio * 4.5 / w.least));
    plates[name].least = { light: +least('light').toFixed(2), dark: +least('dark').toFixed(2) };
    for (const mode of ['light', 'dark']) for (const w of of(mode)) if (w.ratio < w.least - .02) console.log(`${name} ${mode} ${w.cell} "${w.text}" ${w.ratio.toFixed(2)} of ${w.least}`);
  }
  writeFileSync(new URL('plates.json', import.meta.url), `{\n${Object.keys(plates).map(k => `${JSON.stringify(k)}: ${JSON.stringify(plates[k])}`).join(',\n')}\n}\n`);
  console.log(Object.keys(plates).map(k => `${k} ${plates[k].least.light} ${plates[k].least.dark}`).join(', '));
} else {
  if (args.includes('--list')) for (const [k, ws] of Object.entries(found)) console.log(k, ws.filter(w => !w.ink).map(w => w.text + w.ratio.toFixed(2) + '/' + before[read(k.split(' ')[0]).look + k.split(' ')[1]].find(o => o.cell === w.cell && o.text === w.text)?.ratio.toFixed(2)).join(' '));
  for (const [key, words] of Object.entries(found)) {
    const [text, mode] = key.split(' '), kit = read(text), same = before[kit.look + mode], faults = [];
    for (const w of words) {
      const was = same.filter(o => o.cell === w.cell && o.text === w.text);
      // what the look itself has too low stays as it is drawn, and never gets lower
      if (w.ratio && w.ratio < Math.min(w.least, ...was.filter(o => o.ratio && o.least === w.least).map(o => o.ratio)) - (w.ink ? .06 : .2)) faults.push(`${w.cell} "${w.text}" ${w.ratio.toFixed(2)} of ${w.least}${was[0]?.ratio ? `, drawn ${was[0].ratio.toFixed(2)}` : ''}`);
      if (w.cut > 1 && was.length && w.cut > Math.max(...was.map(o => o.cut)) + 1) faults.push(`${w.cell} "${w.text}" goes ${w.cut} px out`);
    }
    if (faults.length) { bad++; console.log(`${text} ${mode} ${write(kit)}\n   ${[...new Set(faults)].slice(0, 6).join('\n   ')}`); }
  }
  console.log(`${list.length} kits, day and night: ${bad} pictures with a fault`);
}
process.exitCode = bad ? 1 : 0;
