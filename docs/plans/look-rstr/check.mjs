#!/usr/bin/env node
// The page of the three directions, against the lists that it has to keep. Chromium, 390 and 360 px, by touch.
//   node docs/plans/look-rstr/check.mjs        exit 1 when a line is red
//   node docs/plans/look-rstr/check.mjs shots  writes the pictures beside it
// CHROMIUM=<path> takes a browser that is there already.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const HERE = new URL('./', import.meta.url), PAGE = new URL('page.html', HERE).href, WAYS = ['one', 'two', 'three'];
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let red = 0;
const say = (ok, what, more = '') => { if (!ok) red++; console.log(`${ok ? 'ok  ' : 'RED '} ${what}${more ? `: ${more}` : ''}`); };
async function open({ seeds = {}, mode = 'dark', width = 390, still = true, scale = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: scale, reducedMotion: still ? 'reduce' : 'no-preference' });
  const page = await context.newPage(); page.faults = [];
  page.on('pageerror', e => page.faults.push(e.message)); page.on('console', m => m.type() === 'error' && page.faults.push(m.text()));
  page.on('request', q => { if (!/^(data:|file:)/.test(q.url()) || q.url().startsWith('file:') && !q.url().startsWith(PAGE)) page.faults.push(`request ${q.url()}`); });
  await page.goto(`${PAGE}#${new URLSearchParams({ mode, ...seeds })}`); await page.evaluate(() => document.fonts.ready);
  return page;
}
const all = seed => Object.fromEntries(WAYS.map(w => [w, seed.toString(16)]));

if (process.argv[2] === 'shots') {
  for (const w of WAYS) {
    const boards = [];
    for (const [seed, mode] of [[0x0C4F2A19, 'dark'], [0x51, 'light']]) { const p = await open({ seeds: all(seed), mode, scale: 2 }); await p.addStyleTag({ content: '.bar{position:static!important}' }); boards.push(`data:image/png;base64,${(await p.locator(`[data-board="${w}"]`).screenshot()).toString('base64')}`); await p.context().close(); }
    const p = await browser.newPage({ viewport: { width: 796, height: 400 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<body style="margin:0;background:#777;display:flex;gap:16px;align-items:start">${boards.map(b => `<img src="${b}" width="390">`).join('')}`); await p.waitForFunction(() => [...document.images].every(i => i.complete));
    await p.screenshot({ path: fileURLToPath(new URL(`${w}.jpg`, HERE)), type: 'jpeg', quality: 84, fullPage: true }); await p.close();
  }
  await browser.close(); process.exit();
}

// 1. The page itself
await Promise.all([390, 360].flatMap(width => ['dark', 'light'].map(async mode => {
  const p = await open({ width, mode });
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  say(!p.faults.length && wide <= 0, `${width} px, ${mode}: opens with no request, no fault, no side scroll`, [...p.faults, wide > 0 ? `${wide} px too wide` : ''].filter(Boolean).join(' | '));
  const small = await p.evaluate(() => [...document.querySelectorAll('[data-board] :is(button, a, .field, [type=range], .number, .knob), .goto a')].filter(e => !e.closest('.knob, .number') || e.matches('.knob, .number')).map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => (r.height < 44 || r.width < 44 || r.height > 56 && !e.matches('.slot'))).map(([e, r]) => `${e.className || e.dataset.do || e.type} ${Math.round(r.width)}x${Math.round(r.height)}`));
  say(!small.length, `${width} px, ${mode}: each control is 44 to 56 px high`, small.join(', '));
  const cutOff = await p.evaluate(() => [...document.querySelectorAll('[data-board] :is(button, label, small, output, h3, p, span)')].filter(e => !e.matches('.vh') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent.trim()));
  say(!cutOff.length, `${width} px, ${mode}: no word is cut`, cutOff.join(', '));
  const axe = (await new AxeBuilder({ page: p }).exclude('.pair').analyze()).violations;
  say(!axe.length, `${width} px, ${mode}: axe`, axe.map(v => `${v.id} (${v.nodes.map(q => q.target).join(' ')})`).join(', '));
  await p.context().close();
})));

// 2. The same seed gives the same pixels; two seeds differ in eight tiles or more, and no control moves
await Promise.all(WAYS.map(async w => {
  const look = async seed => { const p = await open({ seeds: all(seed) }); const out = await p.evaluate(q => [...document.querySelectorAll(`[data-board="${q}"] :is(button, input, output, label, h3, p)`)].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }).join(';'), w); const tiles = {}; for (const t of await p.locator(`[data-board="${w}"] [data-tile]`).all()) tiles[await t.getAttribute('data-tile')] = (await t.screenshot()).toString('base64'); await p.context().close(); return { out, tiles }; };
  const seeds = [0x0C4F2A19, 0x51, 0xFFFFFFFF, 7], got = await Promise.all(seeds.map(look)), again = await look(seeds[0]), names = Object.keys(again.tiles), other = names.filter(k => again.tiles[k] !== got[0].tiles[k]);
  say(!other.length, `${w}: the same seed, the same pixels`, other.join(', '));
  let least = 99; for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) least = Math.min(least, names.filter(k => got[i].tiles[k] !== got[j].tiles[k]).length);
  say(least >= 8, `${w}: two loads differ in 8 tiles or more`, `${least} of ${names.length} at least, in 6 pairs`);
  say(got.every(g => g.out === got[0].out), `${w}: no control moves`);
}));

// 3. Over 300 seeds: no poster two times, a third of the posters are words, in four voices or more, dots in two parts at most
{
  const p = await open();
  const bad = await p.evaluate(ways => {
    const out = {};
    for (const w of ways) {
      const o = out[w] = { twice: 0, share: 1, voices: 9, dots: 0, seams: 0 }, api = shown[w], el = document.querySelector(`[data-board="${w}"]`);
      for (let seed = 1; seed <= 300; seed++) {
        api.go(seed * 7919, false);
        const inked = [...el.querySelectorAll('[data-print]')].filter(e => !(['motion', 'bass'].includes(e.dataset.print)) && e.dataset.print !== 'level');
        const looks = inked.map(e => e.innerHTML.replace(/(id|clip-path)="[^"]*"/g, ''));
        if (w === 'one') { const t = api.tiles(); for (const id of Object.keys(t)) if (Array.isArray(t[id]) && t[id][0].pal && id !== 'level') for (const i of [0, 1]) if (near(INKS[t[id][i].pal][0], INKS[t[id][i + 1].pal][0])) o.seams++; }
        o.twice += looks.length - new Set(looks).size;
        const words = inked.map(e => [...e.querySelectorAll('[data-v]:not([data-picture])')].map(q => q.dataset.v)).filter(v => v.length);
        o.share = Math.min(o.share, words.length / (inked.length + 1)); o.voices = Math.min(o.voices, new Set(words.flat()).size);
        o.dots = Math.max(o.dots, [...el.querySelectorAll('[data-print] path')].filter(q => (q.getAttribute('d').match(/ 0 1 0 /g) || []).length > 40).map(q => q.closest('[data-print]')).filter((q, i, l) => l.indexOf(q) === i).length);
      }
    }
    return out;
  }, WAYS);
  for (const w of WAYS) { const o = bad[w]; say(!o.twice && o.share >= 1 / 3 && o.voices >= 4 && o.dots <= 1 && !o.seams, `${w}: 300 seeds`, `${o.twice} posters two times, words in ${Math.round(o.share * 100)} % or more, ${o.voices} voices or more, dots in ${o.dots} part, ${o.seams} cuts that one does not see`); }
  await p.context().close();
}

// 4. By touch
await Promise.all(WAYS.map(async w => {
  const p = await open({ still: false }), B = p.locator(`[data-board="${w}"]`), seed = () => B.locator('.seed').textContent(), art = id => B.locator(`[data-print="${id}"]`).first().evaluate(e => e.now);
  const first = await seed(), was = await art('card');
  await B.locator('[data-do="seed"]').tap(); const second = await seed(), then = await art('card');
  await B.locator('[data-do="back"]').tap();
  say(second !== first && then !== was && await seed() === first && await art('card') === was, `${w}: New seed, and the arrow brings the old one back`);
  const keep = B.locator('[data-keep]').first(), id = await keep.getAttribute('data-keep');
  const held = () => p.evaluate(([q, k]) => { const t = shown[q].tiles(); return JSON.stringify(k.startsWith('start') && q === 'one' ? t.start[0] : t[k]); }, [w, id]);
  await keep.tap(); const a = await held(); await B.locator('[data-do="seed"]').tap(); await B.locator('[data-do="seed"]').tap();
  say(a === await held() && await keep.getAttribute('aria-pressed') === 'true', `${w}: what is kept stays through two new seeds`); await keep.tap();
  // Start, a new seed, the arrow: the board that was left. Then a reload: the same board
  await B.locator('[data-do="start"]').tap(); const left = await art('start'); await B.locator('[data-do="seed"]').tap(); await B.locator('[data-do="back"]').tap();
  say(left === await art('start'), `${w}: the arrow brings back what Start had printed`);
  await B.locator('[data-do="seed"]').tap(); const kept = [await seed(), await art('card')]; await p.reload(); await p.evaluate(() => document.fonts.ready);
  say(kept[0] === await seed() && kept[1] === await art('card'), `${w}: a reload gives the same board`);
  for (const k of await B.locator(w === 'one' ? '.hold' : '[data-keep="start"]').all()) await k.tap();
  say(await B.locator('[data-do="start"]').isDisabled(), `${w}: Start is off when all of its poster is kept`);
  for (const k of await B.locator(w === 'one' ? '.hold' : '[data-keep="start"]').all()) await k.tap();
  const start = await art('start'); await B.locator('[data-do="start"]').tap(); say(start !== await art('start'), `${w}: Start prints another one`);
  const field = B.locator('.field'), before = await art('word'); await field.fill('Harbour'); say(before !== await art('word'), `${w}: the typed word is printed`);
  const day = await art('tabs'); await B.locator('[data-tab="1"]').tap(); say(day !== await art('tabs') && await B.locator('[data-tab="1"]').getAttribute('aria-selected') === 'true', `${w}: a tab brings its own print`);
  await B.locator('[data-sw="motion"]').tap(); say(await B.locator('[data-sw="motion"]').getAttribute('aria-checked') === 'true', `${w}: the switch turns`);
  await B.locator('[data-q="bass"]').tap(); const waits = await B.locator('[data-out="bass"]').textContent(); await p.waitForTimeout(2700);
  say(waits === 'Next bar' && await B.locator('[data-out="bass"]').textContent() === 'On', `${w}: the queued switch waits for the bar and turns`);
  const knob = B.locator('.knob'); await knob.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); const r = await knob.boundingBox(); await p.mouse.move(r.x + 28, r.y + 28); await p.mouse.down(); await p.mouse.move(r.x + 28, r.y - 32, { steps: 6 }); await p.mouse.up();
  say(await B.locator('[data-out="energy"]').textContent() === '90', `${w}: the dial turns 30 on 60 px`, await B.locator('[data-out="energy"]').textContent());
  await knob.locator('input').press('ArrowRight'); say(await B.locator('[data-out="energy"]').textContent() === '91', `${w}: a key turns the dial`);
  const sun = B.locator('[data-do="mode"]'); await sun.tap(); say(await B.getAttribute('data-mode') === 'light' && await p.locator(`[data-pair="${w}"] .board`).first().getAttribute('data-mode') === 'dark', `${w}: light and dark, the two small boards the other one`);
  const plain = await field.fill('Zoe').then(() => art('word')); await field.fill('Zoë'); say(plain === await art('word'), `${w}: an accent does not break the print`);
  say(!p.faults.length, `${w}: no fault while it is touched`, p.faults.join(' | '));
  await p.context().close();
}));
await browser.close();
console.log(red ? `${red} red` : 'all green'); process.exit(red ? 1 : 0);
