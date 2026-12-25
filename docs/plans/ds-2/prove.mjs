#!/usr/bin/env node
// The proof of step DS-2, which ui/guide-check.mjs and ui/tests/lib-guides.spec.ts do not have:
//   1. which.md and the guides say the same: each part that it names is there, and a pair of two that look alike stands in both guides
//   2. the first example of each part does what it says when it is copied; that of an instrument sounds (the meter: moves; the ball and the thread have no sound)
//   3. guides.html asks for nothing, is not wider than a phone of 360 px, and each part is live in both looks
//   node docs/plans/ds-2/prove.mjs [--browser webkit]      VERIFY_CHROMIUM: another Chromium. exit 1: a fault
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from '@playwright/test';
import { guides, LIB } from '../../../ui/guide-check.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ALL = guides(), by = new Map(ALL.map(g => [g.part, g])), faults = [];
const wants = (ok, say) => { if (!ok) faults.push(say); };

// ---- 1 ----
const tables = readFileSync(join(HERE, 'which.md'), 'utf8').split(/^## /m).slice(1).map(part => part.split('\n').filter(l => /^\|(?!---)/.test(l)).slice(1).map(l => l.split('|').slice(1, -1).map(c => c.trim())));
const [needs, pairs, none] = tables;
const known = to => { const [part, form] = to.split(':'); return to === 'none' || part === 'native' || (by.has(part) && (!form || by.get(part).guide.forms?.some(f => f.name === form))); };
for (const [say, to] of [...needs, ...none]) wants(known(to), `which.md, "${say}": ${to} is not there`);
for (const { part } of ALL) wants(needs.some(([, to]) => to.split(':')[0] === part), `which.md: no need leads to ${part}`);
const sends = (a, b) => by.get(a)?.guide.not_when.some(n => n.instead.split(':')[0] === b);
for (const [pair] of pairs) { const [a, b] = pair.split(', '); for (const [x, y] of [[a, b], [b, a]]) wants(sends(x, y), `which.md, "${pair}": not_when of ${x} does not send to ${y}`); }

// ---- 2 ----
const engine = process.argv.includes('webkit') ? webkit : chromium;
const browser = await engine.launch(engine === chromium && process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const TYPES = { js: 'text/javascript', css: 'text/css' };
/** A page with the example alone in it, as a person copies it. It counts the tones, and hears the loudest sample. */
async function open(markup) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect, start = OscillatorNode.prototype.start;
    window.tones = 0; window.ears = [];
    AudioNode.prototype.connect = function (to, ...rest) { if (to instanceof AudioDestinationNode) { const ear = new AnalyserNode(this.context); connect.call(this, ear); window.ears.push(ear); } return connect.call(this, to, ...rest); };
    OscillatorNode.prototype.start = function (...a) { window.tones += 1; return start.apply(this, a); };
    window.loud = () => Math.max(0, ...window.ears.map(ear => { const d = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }));
  });
  await page.route('http://copy.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1), at = join(LIB, path.replace(/^lib\//, ''));
    if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>copy</title>\n${markup}</html>` });
    return path.startsWith('lib/') && existsSync(at) ? r.fulfill({ contentType: TYPES[path.split('.').pop()], body: readFileSync(at) }) : r.fulfill({ status: 404 });
  });
  await page.goto('http://copy.test/page.html');
  return { page, errors };
}
const text = (page, at) => page.locator(at).first().textContent();
const heard = async page => { for (let i = 0; i < 40; i++) { if (await page.evaluate(() => window.loud()) > 0.005) return true; await page.waitForTimeout(25); } return false; };
/** The same for a sound that comes with a clock: up to 4 s. */
const soon = async page => { for (let i = 0; i < 4; i++) if (await heard(page)) return true; return false; };
/** A press at a place of a box, 0 to 1, and a drag to another one. `meanwhile` runs before the finger is up. */
async function drag(page, at, from, to, meanwhile = async () => {}) {
  const b = await page.locator(at).first().boundingBox(), p = ([x, y]) => [b.x + b.width * x, b.y + b.height * y];
  await page.mouse.move(...p(from)); await page.mouse.down(); await page.mouse.move(...p(to), { steps: 8 });
  const seen = await meanwhile();
  await page.mouse.up();
  return seen;
}
const el = name => `[data-el="${name}"]`;
/** What a person does with the first example of a part, and what they must get. Gives back what is wrong, or nothing. */
const DOES = {
  button: async p => { await p.click('[value="water"]'); await p.click('[value="remind"]'); return await text(p, 'p') === 'Water today: 1. A reminder comes tomorrow.' && await p.getAttribute('[value="remind"]', 'aria-pressed') === 'true'; },
  card: async p => { await p.click(el('button')); return /It plays/.test(await text(p, el('meta'))); },
  choice: async p => { await p.click('[value="long"]'); await p.click('[value="shade"]'); return await text(p, 'p') === 'A long walk with water and shade.'; },
  disclosure: async p => { await p.click('summary >> nth=1'); await p.click('text=Ticket'); return await text(p, 'summary >> nth=1') === 'Papers, 1 to pack' && await p.locator('details[open]').count() === 1; },
  field: async p => { await p.fill('input', '4'); const early = await p.isVisible(el('error')); await p.press('input', 'Tab'); const late = await p.isVisible(el('error')); await p.fill('input', '042'); return !early && late && !await p.isVisible(el('error')); },
  pager: async p => { await p.click('[data-step="1"]'); return await text(p, 'p') === 'Fry them for ten minutes, slowly.' && await text(p, 'output') === '2 of 4'; },
  row: async p => await p.locator('li').count() === 3 && await p.locator('[aria-current]').count() === 1,
  sheet: async p => { await p.click(el('opener')); await p.fill('#name', 'Sunday'); await p.click(el('close')); return await p.waitForFunction(() => document.querySelector('#said').textContent === 'The list is “Sunday”.', null, { timeout: 1000 }); }, // the browser sends `close` in a task after the tap
  slider: async p => { await p.locator('input').fill('30'); return await text(p, 'output') === '30 px' && await p.locator('p').evaluate(e => e.style.fontSize) === '30px'; },
  switch: async p => { await p.click('[value="buzz"]'); await p.click('[value="weekend"]'); return await text(p, 'p') === 'A reminder at nine, and the phone shakes.'; },
  tabs: async p => { await p.click('[value="week"]'); return await p.isVisible('#plan-week') && !await p.isVisible('#plan-day'); },
  toast: async p => { await p.click(el('opener')); const off = await text(p, '#list'), seen = await p.isVisible(el('note')); await p.click(el('action')); return seen && off === 'Bread, tea' && await text(p, '#list') === 'Bread, tea, milk'; },
  alert: async p => { await p.click('#save'); return await text(p, `#place ${el('title')}`) === 'Not saved'; },
  checkbox: async p => { const some = () => p.locator('[data-all]').evaluate(b => [b.checked, b.indeterminate].join()); const first = await some(); await p.click('text=All four days'); const all = await p.locator('input:checked').count(); return first === 'false,true' && all === 5 && await some() === 'true,false'; },
  danger: async p => { await p.click(el('keep')); const kept = await text(p, '#said'); await p.click(el('act')); return kept === 'All 3 are still here.' && await text(p, '#said') === '3 recordings are gone.'; },
  link: async p => { await p.click('text=All recordings'); return p.url().endsWith('#recordings') && await p.locator('[rel="external"]').getAttribute('href') === 'https://www.w3.org/WAI/'; },
  radio: async p => { await p.click('text=1 hour before'); return await p.locator('input:checked').getAttribute('value') === '60' && await p.locator('input:checked').count() === 1; },
  search: async p => { await p.fill('input', 'rain'); const few = await text(p, el('found')), left = await p.locator('li:visible').count(); await p.click(el('clear')); return few === '2 of 5 recordings' && left === 2 && await p.locator('li:visible').count() === 5 && !await p.isVisible(el('clear')); },
  select: async p => { await p.focus('select'); await p.locator('select').evaluate(s => s.dispatchEvent(new Event('change', { bubbles: true }))); const asked = await p.isVisible(el('error')); await p.selectOption('select', 'Rain'); return asked && !await p.isVisible(el('error')); },
  table: async p => { await p.click('text=Day'); const first = await text(p, 'tbody th'); await p.click('text=Minutes'); await p.click('text=Minutes'); return first === 'Stretch' && await text(p, 'tbody th') === 'Write'; },
  dial: async p => { const loud = await drag(p, el('surface'), [0.5, 0.8], [0.5, 0.2], () => heard(p)); return loud && +(await p.inputValue('input')) > 60; },
  handpan: async p => { await p.click('[value="69"]'); return await heard(p); },
  meter: async p => { await p.click(el('button')); if (!await heard(p)) return false; return await p.waitForFunction(() => +document.querySelector('[data-part="meter"]').style.getPropertyValue('--peak') > 0.5, null, { timeout: 1000 }); }, // drawn some frames after the sound,
  'queued-switch': async p => { await p.click(el('switch')); const waits = await text(p, el('state')); await p.waitForFunction(() => document.querySelector('[data-el="switch"]').getAttribute('aria-checked') === 'true', null, { timeout: 4000 }); return waits === 'Next bar' && await text(p, el('state')) === 'On' && await heard(p); },
  // a tap on the ball needs a point that a hand can find: the option of the list is the same choice
  sphere: async p => { await p.locator('[role="option"]').first().evaluate(o => o.click()); const name = await text(p, el('title')), drawn = await p.waitForFunction(() => { const c = document.querySelector('canvas'); return c.width !== 300 && c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0); }, null, { timeout: 2000 }).catch(() => false); return !!drawn && name !== 'Garden' && await p.locator('[data-part="sphere"]').getAttribute('data-chosen') === name.toLowerCase(); },
  'sphere-swap': async p => { await p.click(el('swap')); await p.waitForFunction(() => { const s = document.querySelector('[data-part="sphere-swap"]'); return s.dataset.at === 'kitchen' && !s.hasAttribute('data-moving'); }, null, { timeout: 4000 }); return await p.getAttribute(el('swap'), 'aria-label') === 'Go to Garden' && await text(p, el('said')) === 'Kitchen'; },
  'picked-card': async p => { await p.click('[value="rose"]'); const first = await text(p, el('name')); await p.click(`${el('tag')} >> text=Garlic`); const next = await text(p, el('name')), on = await p.getAttribute('[value="garlic"]', 'aria-pressed'); await p.click(el('back')); return first === 'Rose' && next === 'Garlic' && on === 'true' && !await p.isVisible(el('card')) && await p.locator('[value="rose"]').evaluate(e => e === document.activeElement); },
  'filter-rail': async p => { await p.click(el('rail')); await p.click('[data-item][value="herbs"]'); await p.keyboard.press('Escape'); return JSON.parse(await text(p, '#set')).beds.join() === 'trees,flowers,fruit,roots' && await text(p, el('count')) === '4 of 5'; },
  thread: async p => { const year = p.locator('[data-open]').nth(1); await year.click(); const day = p.locator('[data-item]').first(); await day.click(); return await year.getAttribute('aria-expanded') === 'true' && await day.getAttribute('aria-current') === 'true'; },
  radar: async p => { const turn = () => p.locator(el('mark')).nth(2).getAttribute('aria-pressed'), was = await turn(); await drag(p, el('surface'), [0.96, 0.5], [0.96, 0.5]); return await turn() !== was && await soon(p); },
  bloom: async p => { const was = await p.inputValue(el('stage')); await drag(p, el('surface'), [0.92, 0.5], [0.92, 0.5]); return await p.inputValue(el('stage')) !== was && await soon(p); },
  strip: async p => { const words = () => p.locator('li').evaluateAll(all => all.map(li => li.textContent).join(', ')), was = await words(); await p.click('button'); if (!await soon(p)) return false; await p.waitForFunction(was => [...document.querySelectorAll('li')].map(li => li.textContent).join(', ') !== was, was, { timeout: 5000 }); return /Voice 1 [A-G]#?\d/.test(was); },
  'step-grid': async p => { await p.click(`${el('step')} >> nth=1`); const tap = await heard(p); await p.click(el('button')); await p.waitForFunction(() => document.querySelectorAll('[data-now]').length === 3); return tap && await heard(p); },
  glossary: async p => { await p.fill('input', 'petrir'); await p.waitForFunction(() => document.querySelector('[data-el="left"]').textContent === '1 of 12 terms'); const one = await text(p, 'mark') === 'Pétrir'; await p.click(el('empty')); await p.click('[data-to="oven"]'); return one && await p.getAttribute('[data-to="oven"]', 'aria-current') === 'true'; },
  'picture-dictionary': async p => { await p.click('[data-sign="left"]'); await p.click(el('after')); return await text(p, '[data-el="about"] [data-name]') === 'Turn right' && /3 of 6/.test(await text(p, el('about'))); },
  film: async p => { const before = await text(p, el('said')); await p.click('[data-play]'); await p.waitForFunction(() => document.querySelector('[data-el="said"]').textContent === 'The film plays.'); return before === 'The film loads when you tap.' && await p.locator('iframe').count() === 1; },
  language: async p => { await p.click('[data-to="pt-PT"]'); return await text(p, 'h1') === 'Pão branco' && await p.evaluate(() => document.documentElement.lang) === 'pt-PT'; },
  'touch-pad': async p => await drag(p, el('surface'), [0.3, 0.9], [0.7, 0.2], () => heard(p)),
  'task-cards': async p => { await p.click('summary >> nth=0'); await p.click('summary >> nth=1'); return await p.locator('[data-card] > details[open]').count() === 2 && await p.locator('[data-card] ol li').count() > 2; },
  'role-rows': async p => { const heard = await p.locator('[role="img"]').first().getAttribute('aria-label'); await p.click('summary'); return /^\d of \d, \w/.test(heard) && await p.locator('details[open]').count() === 1; },
  facets: async p => { await p.click(el('opener')); await p.click('[data-group="level"] [value="easy"]'); const said = await text(p, el('left')); await p.click(el('close')); return said === '4 of 8 classes' && await p.locator(`${el('results')} li:visible`).count() === 4; },
  ladder: async p => { await p.click('summary >> nth=0'); await p.click('[data-stage="clay"] [data-to="pinch"]'); return await p.locator('[data-stage] > details[open]').count() === 1 && await p.locator('[data-stage="pinch"] > details').getAttribute('open') !== null; },
  'trail-reader': async p => { await p.click('[value="bread"]'); await p.click('[data-el="body"] a[href="#oven"]'); const next = await text(p, 'aside h1'); await p.click(el('back')); return next === 'The oven' && await text(p, 'aside h1') === 'White bread' && await p.locator('aside').getAttribute('aria-label') === 'White bread'; },
  'find-all': async p => { await p.click('text=iris'); await p.waitForFunction(() => document.querySelectorAll('[data-el="row"]').length === 4, null, { timeout: 1000 }); await p.click('[value="l3"]'); return await text(p, '#said') === 'Open: letters, l3'; },
  'cited-answer': async p => { await p.click('[value="s5"]'); const seen = await p.isVisible('mark') && await text(p, el('heading')) === 'bill of the workshop'; await p.keyboard.press('Escape'); return seen && await p.waitForFunction(() => !document.querySelector('dialog').open, null, { timeout: 1000 }) && await p.locator('[data-gone]').count() === 1; },
  'line-in-place': async p => { const top = () => p.locator('[aria-current="true"]').evaluate(e => e.getBoundingClientRect().top), was = await top(); await p.click(el('more')); return await p.locator(el('line')).count() === 27 && Math.abs(await top() - was) <= 1; },
  'work-steps': async p => { await p.click('#ask'); const now = await text(p, el('now')); await p.waitForFunction(() => document.querySelector('summary').textContent === '3 steps, 1 failed', null, { timeout: 8000 }); await p.click('summary'); return now.trim() === 'looks for: river maps, 1780 to 1820' && await p.locator(`${el('steps')} > li:visible`).count() === 3 && /^Map 14/.test(await text(p, el('answer'))); },
};
// ---- those that came from esc and ram ----
Object.assign(DOES, {
  'tick-row': async p => { await p.click('text=Water'); await p.click('text=Buy', { timeout: 300 }).catch(() => {}); return await p.locator('[aria-pressed="true"]').count() === 2; },
  'grouped-list': async p => { await p.click(el('more')); return await p.locator('li:visible').count() === 5; },
  'edit-list': async p => { const n = await p.locator(el('row')).count(); await p.click('[data-el="down"]'); await p.click(`${el('remove')} >> nth=1`); return await p.locator(el('row')).count() === n - 1; },
  tiles: async p => { await p.click('[value="lamp"]'); await p.waitForSelector(`${el('panel')}:visible`, { timeout: 1000 }); const open = await p.locator(`${el('panel')}:visible`).count() === 1 && /^Lamp/.test((await p.locator(`${el('panel')}:visible`).innerText()).trim()); await p.keyboard.press('Escape'); return open && await p.waitForFunction(() => document.querySelectorAll('[data-el="panel"]:not([hidden])').length === 0, null, { timeout: 2000 }) && await p.evaluate(() => document.activeElement.value) === 'lamp'; },
  gallery: async p => { await p.click(`${el('item')} >> nth=1`); await p.waitForFunction(() => /door/.test(document.querySelector('[data-el="picture"]').alt), null, { timeout: 2000 }); await p.click(el('more')); return await p.locator(`${el('whole')}:visible`).count() === 5; },
  'long-press': async p => { await p.click(el('held')); const tap = await text(p, 'p'); await p.click(el('held'), { delay: 620 }); return /^Open/.test(tap) && /^What to do/.test(await text(p, 'p')); },
  fit: async p => { const size = i => p.locator(el('words')).nth(i).evaluate(e => parseFloat(getComputedStyle(e).fontSize)); return await size(0) < 24 && await size(1) === 24; },
  'hidden-controls': async p => { const b = await p.locator('[data-part]').boundingBox(); await p.mouse.click(b.x + b.width - 5, b.y + b.height - 5); await p.waitForTimeout(700); const away = !await p.locator('button').isVisible(); await p.mouse.click(b.x + b.width - 5, b.y + b.height - 5); await p.waitForTimeout(400); return away && await p.locator('button').isVisible(); },
  bands: async p => await drag(p, '[data-part="bands"]', [0.5, 0.05], [0.5, 0.6], () => heard(p)),
  'breath-ring': async p => { const at = () => p.locator(el('ring')).evaluate(e => +e.style.getPropertyValue('--at')), a = await at(); await p.waitForTimeout(400); return await at() !== a && await text(p, el('word')) === 'in'; },
  scenes: async p => p.locator('canvas').evaluate(c => new Promise(done => setTimeout(() => done(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v)), 200))),
});
// ---- those that came from the course site learning: a reload is a part of what three of them promise ----
Object.assign(DOES, {
  drawer: async p => { await p.click(el('opener')); await p.click(`${el('head')} >> nth=1`); const one = await p.locator('aside a:visible').allTextContents(); await p.keyboard.press('Escape'); return one.join() === 'Looks,Keys' && !await p.isVisible('aside'); },
  reader: async p => { await p.click('section[data-on] a'); return await text(p, el('number')) === '2' && await p.isVisible('text=It floods') && !await p.isVisible('text=Two hills'); },
  contents: async p => { await p.click('a[href="#draw"]'); await p.waitForFunction(() => document.querySelector('nav a:last-child').hasAttribute('aria-current'), null, { timeout: 1000 }); return await p.locator('[aria-current]').count() === 1; },
  continue: async p => { const first = await p.isVisible(el('start')); await p.click('#u2 a'); await p.waitForFunction(() => !document.querySelector('[data-el="link"]').hidden, null, { timeout: 1000 }); return first && await text(p, el('link')) === 'Continue: 2 The river'; },
  wide: async p => { const more = () => p.getAttribute('[data-part]', 'data-more'), was = await more(); await p.locator('[data-part]').evaluate(e => { e.scrollLeft = 9999; }); await p.waitForFunction(() => document.querySelector('[data-part]').dataset.more === 'l', null, { timeout: 1000 }); return was === 'r' && await p.isVisible(el('cue')); },
  copy: async p => { await p.click('button'); await p.waitForFunction(() => document.querySelector('button').dataset.state, null, { timeout: 1000 }); return /^(Copied|Selected: copy it by hand)$/.test(await text(p, 'button')); }, // a page that is not from https may not write to the clipboard
  theme: async p => { await p.click('button'); const first = await p.evaluate(() => document.documentElement.dataset.theme); await p.click('button'); return first !== await p.evaluate(() => document.documentElement.dataset.theme) && ['dark', 'light'].includes(first); },
  questions: async p => { await p.click('summary >> nth=1'); return await p.isVisible('text=The look. The library') && !await p.isVisible('text=In ARIA'); },
});
const SOUND = new Set(['dial', 'touch-pad', 'handpan', 'step-grid', 'queued-switch', 'meter', 'bands']), sound = engine === chromium; // a WebKit with no sound card does not run its clock
for (const { part, folder, guide } of ALL) {
  if (!DOES[part]) { faults.push(`prove.mjs knows no hand for ${part}`); continue; }
  if (!sound && SOUND.has(part)) continue;
  const { page, errors } = await open(readFileSync(join(folder, guide.examples[0].markup), 'utf8'));
  let why = '';
  const does = await DOES[part](page).catch(e => { why = ` (${e.message.split('\n')[0]})`; return false; });
  wants(does, `${guide.examples[0].markup} does not do what it says${why}`);
  wants(!errors.length, `${guide.examples[0].markup}: ${errors.join('; ')}`);
  wants(await page.evaluate(() => document.documentElement.scrollWidth) <= 360, `${guide.examples[0].markup} is wider than 360 px`);
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, `${part}.png`) });
  await page.close();
}

// ---- 3 ----
if (existsSync(join(HERE, 'guides.html'))) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } }), asked = [], errors = [];
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('guides.html', import.meta.url).href);
  for (const { part } of ALL) wants(await page.locator(`.host[data-part-of="${part}"]`).evaluateAll(all => all.filter(h => h.shadowRoot?.querySelector('[data-part]')?.getBoundingClientRect().height > 20).length) === 2, `guides.html: ${part} is not live in two looks`);
  for (const one of await page.locator('details summary').all()) if (await one.isVisible()) await one.click();
  wants(await page.evaluate(() => document.documentElement.scrollWidth) === 360, 'guides.html scrolls sideways at 360 px');
  const lost = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => !document.getElementById(h.slice(1))));
  wants(!lost.length, `guides.html: ${lost.join(', ')} leads nowhere`);
  wants(!asked.length, `guides.html asks for ${asked.join(', ')}`);
  wants(!errors.length, `guides.html: ${errors.join('; ')}`);
}
await browser.close();
for (const f of faults) console.error(f);
console.log(`${engine.name()}: ${pairs.length} pairs, ${ALL.length} parts, ${faults.length} faults`);
process.exitCode = faults.length ? 1 : 0;
