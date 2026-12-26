#!/usr/bin/env node
// Which element of a look paints a button and a tile: plates.json, for build.py, which marks their layers so that an effect can go in under the words.
//   python3 ui/make/build.py && node ui/make/plates.mjs          after a look has another drawing, then build again. Chromium of Playwright, or VERIFY_CHROMIUM=<path>
// `tall`: a part whose drawing needs more than the 230 px of a cell at the width of a phone.
// A plate is an element, its ::before, or a box in it that covers most of the button and has a colour, a line on four sides, or a shadow. One that is cut by a clip-path is none: no shadow follows it.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { start } from './kit.js';
import { bare } from './pack.js';

const data = JSON.parse(readFileSync(new URL('out/data.json', import.meta.url), 'utf8')), names = Object.keys(data.looks), out = {};
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
await Promise.all([0, 1, 2, 3].map(async k => {
  const page = await browser.newPage({ viewport: { width: 1230, height: 900 } });
  for (const name of names.filter((_, i) => i % 4 === k)) {
    await page.setContent(bare(data, start(name), undefined, ':where([data-cell]:not([data-played])) { height: 230px !important; }'));
    await page.waitForTimeout(200);
    out[name] = await page.evaluate(() => {
      const found = { button: {}, tile: {} }, round = [];
      const look = (kind, el) => {
        const box = el.getBoundingClientRect();
        if (box.width < 20 || box.height < 20) return;
        for (const [e, pseudo] of [[el, ''], [el, '::before'], [el, '::after'], ...kind === 'button' ? [...el.children].filter(c => c.tagName === 'I').flatMap(c => [[c, ''], [c, '::before']]) : []]) {
          const s = getComputedStyle(e, pseudo || null), r = e.getBoundingClientRect();
          if (pseudo && s.content === 'none' || !e.classList.length) continue;
          const [w, h] = pseudo ? [parseFloat(s.width), parseFloat(s.height)] : [r.width, r.height];
          if (!(w >= box.width * .7 && h >= Math.min(26, box.height * .7)) || kind === 'button' && s.clipPath !== 'none' || s.maskImage !== 'none' || s.visibility === 'hidden') continue;
          const solid = !/, 0\)$|\/ 0\)$/.test(s.backgroundColor), line = ['Top', 'Right', 'Bottom', 'Left'].every(side => parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none');
          if (!solid && !line && s.boxShadow === 'none' && !(kind === 'tile' && s.backgroundImage !== 'none')) continue;
          const key = JSON.stringify([[...e.classList].sort(), pseudo]);
          found[kind][key] = Math.min(found[kind][key] ?? 999, s.borderTopLeftRadius.endsWith('%') ? 999 : Math.min(parseFloat(s.borderTopLeftRadius), h / 2));
          if (kind === 'tile' && !pseudo) round.push(parseFloat(s.borderTopLeftRadius));
          break;
        }
      };
      for (const cell of document.querySelectorAll('[data-cell]')) {
        for (const tile of cell.children) if (!tile.matches('dialog, [data-part="toast"]')) look('tile', tile);
        if (!cell.hasAttribute('data-played')) for (const el of cell.querySelectorAll('button')) if (!el.closest('dialog, [popover]')) look('button', el);
      }
      const tall = {};
      for (const cell of document.querySelectorAll('[data-cell]:not([data-played])')) for (const el of cell.children) if (!el.matches('dialog, [data-part="toast"]') && el.scrollHeight > el.clientHeight + 2) tall[cell.dataset.cell] = Math.ceil((cell.clientHeight + el.scrollHeight - el.clientHeight + 6) / 10) * 10;
      const list = kind => Object.entries(found[kind]).map(([key, r]) => [...JSON.parse(key), Math.round(r)]).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
      return { button: list('button'), tile: list('tile'), round: Math.round(round.sort((a, b) => a - b)[round.length >> 1] ?? 0), tall };
    });
  }
}));
await browser.close();
// `least` comes from sweep.mjs --drawn
writeFileSync(new URL('plates.json', import.meta.url), `{\n${names.map(n => `${JSON.stringify(n)}: ${JSON.stringify({ ...out[n], least: data.looks[n].plates.least })}`).join(',\n')}\n}\n`);
console.log(names.map(n => `${n}: ${out[n].button.length} plates of a button, corner ${out[n].round}`).join('\n'));
