// The size of the title letters and the main keys of the 21 of AR-22.3, before and after: SLICE=3 node docs/plans/ar-22/titles.mjs /tmp/old.json /tmp/new.json <theme>. One line for each element whose style is another one.
import { readFileSync } from 'node:fs';
import { HIGH, launch, page, serve, tile } from './page.mjs';
const [was, now, theme] = process.argv.slice(2), sides = [was, now].map(f => JSON.parse(readFileSync(f))), browser = await launch();
const got = await Promise.all(sides.map(async d => {
  const site = await serve(() => page(d.looks[theme].faces, 'body{margin:0}', Object.keys(HIGH).map(p => tile(d, theme, p, { id: p })).join(''))), tab = await browser.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
  await tab.goto(site.url); await tab.waitForFunction(() => window.ok); await tab.evaluate(() => document.fonts.ready.then(() => null)); await tab.waitForTimeout(200);
  const all = await tab.evaluate(() => Object.fromEntries([...document.querySelectorAll('.h')].map(h => { const seen = {};
    for (const e of h.shadowRoot.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,button,strong,b,output,label,legend,[data-el],[data-part]')) {
      const words = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').trim(); if (!words && e.localName !== 'button') continue;
      const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width) continue; const key = `${e.localName}[${e.dataset.el ?? e.dataset.part ?? ''}] ${(words || e.textContent.trim()).slice(0, 18).toLowerCase()}`;
      seen[key] ??= [`${parseFloat(s.fontSize)}px ${s.fontWeight} ${s.fontFamily.split(',')[0].replace(/["']/g, '')} ${s.textTransform.replace('none', '-')} ${s.fontStretch}`, e.localName === 'button' ? `${Math.round(r.width)}x${Math.round(r.height)} ${s.backgroundColor} on ${s.color} r${s.borderRadius}` : '']; }
    return [h.id, seen]; }))); await tab.close(); site.close(); return all; }));
await browser.close();
for (const part of Object.keys(HIGH)) for (const [key, a] of Object.entries(got[0][part])) { const b = got[1][part][key]; if (b && a.join() !== b.join()) console.log(`${part} | ${key} | ${a.join(' ')} -> ${b.map((v, i) => v === a[i] ? '=' : v).join(' ')}`); }
