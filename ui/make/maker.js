// The page "Make your kit". The kit is one object (kit.js); each control writes one field of it, and draw() brings all in line: the parts, the controls, the sentence, the address.
import { mount, sync } from '../lib/core.js';
import { FACES, FIELDS, LOOKS, bareValues, carries, fromSeed, newSeed, read, said, seedOf, start, tokens, whole, write } from './kit.js';
import { effective, effects } from './effects.js';
import { ROOM, based, cellOf, draws, drawn, faceRules, files, joined, madeOf, oneScript, pageOf, themeCss, together, underCss, values, zip } from './pack.js';

const $ = id => document.getElementById(id), data = window.kitData ?? JSON.parse($('k-data').textContent);
const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
const attrs = (el, all) => { for (const [k, v] of Object.entries(all)) el.setAttribute(k, v); return el; };
const upper = word => word[0].toUpperCase() + word.slice(1);

// ---- the looks: each is packed until somebody asks for it ----
const packed = data.looks, waits = {};
data.looks = {};
const open = name => waits[name] ??= (async () => {
  // in the documentation each look is a file of its own; in the page that is one file it is packed
  if (!packed[name].pack) { const got = await fetch(`make/${name}.json`); if (!got.ok) throw new Error(got.status); data.looks[name] = await got.json(); if (name === 'own') joined(data); return; }
  const bytes = Uint8Array.from(atob(packed[name].pack), c => c.charCodeAt(0));
  data.looks[name] = JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
  if (name === 'own') joined(data);
})();

// ---- the parts, live: one shadow root for light and one for dark, with the CSS that the kit will have ----
const parts = madeOf(data, data.shown), hosts = {}, faced = new Set();
for (const host of document.querySelectorAll('.host')) {
  const mode = host.parentElement.dataset.of, root = host.attachShadow({ mode: 'open' }), [under, look, still, more] = Array.from({ length: 4 }, () => make('style'));
  // the values first: the drawing stands on them, and has the same weight. The effects come last
  root.append(under, look, still, more, attrs(make('div', { className: 'page' }), { 'data-mode': mode }));
  hosts[mode] = { root, under, look, still, more, page: root.lastChild, stop: null };
}
const write_ = (el, css) => { if (el.textContent !== css) el.textContent = css; };
let shown = '', drawnFor = '';
/** A theme from values alone: one group of the components at a time. The drawing is made once for a group, and a change of a value writes the short file of the theme alone. */
let group = '';
function showOwn(made) {
  const look = data.looks.own, forms = group ? look.groups.find(([name]) => name === group)[1] : ['button', 'choice', 'field', 'work-table', 'card', 'switch', 'slider', 'tabs', 'alert', 'month', 'dial', 'chart'], key = `own ${group}`;
  if (!faced.has(`own${kit.face}`)) { faced.add(`own${kit.face}`); document.head.append(make('style', { textContent: faceRules(data, look, kit, (_, body) => `data:font/woff2;base64,${body}`) })); }
  const css = themeCss(kit, made), used = madeOf(data, forms.flatMap(f => look.forms[f].of)), text = key === drawnFor ? '' : `${based(look, forms)}${data.forced}`.replaceAll(':root:root ', '.page.page ');
  // the script of the kit, with the example that an instrument needs: what one sees here is what goes into the zip
  const run = key === drawnFor ? null : new Function('root', oneScript(data, used, look, 'root'));
  for (const [mode, host] of Object.entries(hosts)) {
    write_(host.look, css); write_(host.more, '');
    host.page.style.background = '';
    if (key === drawnFor) continue;
    write_(host.under, `${underCss(data, used)}\n.page { --a-dense: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 40px 32px; align-items: start; padding: 24px 16px 40px; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.5 var(--a-font); } .page > section { min-width: 0; container-type: inline-size; contain: layout; } .room { ${ROOM} } section:is([data-form="floating-button"], [data-form="foot-bar"]) { min-height: 160px; } section[data-form="side-nav"] { min-height: 420px; }`);
    host.still.textContent = text;
    host.stop?.();
    const html = together(look, forms);
    host.page.innerHTML = forms.map((f, i) => `<section role="group" data-form="${f}" aria-label="${upper(f.replaceAll('-', ' '))}">${look.forms[f].played ? `<div class="room">${html[i]}</div>` : html[i]}</section>`).join('');
    host.stop = run(host.root);
    // each place that a screen reader lists stands here two times, so its name says which one it is
    host.page.append(make('span', { id: 'k-mode', hidden: true, textContent: upper(mode) }));
    for (const el of host.page.querySelectorAll('[role="region"], section:not([role]), nav, aside, header, footer, main, form, search, [role="navigation"], [role="complementary"], [role="search"]')) {
      if (el.hasAttribute('aria-labelledby')) el.setAttribute('aria-labelledby', `${el.getAttribute('aria-labelledby')} k-mode`);
      else if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', `${el.getAttribute('aria-label')}, ${mode}`);
    }
  }
  drawnFor = key; shown = 'own'; document.documentElement.dataset.kit = write(kit);
}
function show(made) {
  $('k-group').closest('p').hidden = !bareValues(kit);
  if (bareValues(kit)) return showOwn(made);
  const look = data.looks[kit.look], css = values(made), fx = effects(kit, look), forms = data.shown.filter(f => look.forms[f]), key = `${kit.look} ${effective(kit)}`;
  // a face is loaded when it is first used
  if (!faced.has(kit.look + kit.face)) { faced.add(kit.look + kit.face); document.head.append(make('style', { textContent: faceRules(data, look, kit, (_, body) => `data:font/woff2;base64,${body}`) })); }
  const drawing = key === drawnFor ? null : drawn(data, look, parts, kit), boxes = `${underCss(data, parts)}\n${cellOf(data, look, kit)}\n.page { display: grid; gap: ${kit.look === 'starter' && !effective(kit) ? 0 : 16}px; padding: ${kit.look === 'starter' && !effective(kit) ? 0 : 16}px; } [data-cell="dial"] { height: 230px; }`;
  for (const [mode, host] of Object.entries(hosts)) {
    write_(host.under, boxes); write_(host.look, css); write_(host.more, fx);
    if (drawing !== null) host.still.textContent = drawing;
    host.page.style.background = pageOf(made.four[mode], kit);
    if (shown !== kit.look) { host.stop?.(); host.page.innerHTML = forms.map(f => look.forms[f].html).join(''); host.stop = mount(host.root); }
  }
  drawnFor = key; shown = kit.look; document.documentElement.dataset.kit = write(kit);
}

// ---- the kit, and the way back ----
let kit = start('starter'), seed = '', timer, asked = 0, coming = null, ready = Promise.resolve();   // coming: the kit whose look is still on its way
const past = [];                                                    // [kit as text, seed] before each change
let settled = write(kit), settledSeed = '';
/** A change that is done: one step of Undo. While a finger moves a slider nothing is kept. */
function settle() {
  const now = write(kit);
  if (now === settled) return;
  past.push([settled, settledSeed]);
  if (past.length > 200) past.shift();
  [settled, settledSeed] = [now, seed];
  $('k-undo').disabled = false;
  address();
}
/** The kit is `next`. A look that is still packed comes first; when somebody asks for another one meanwhile, that one counts. */
const become = (next, done, from) => ready = turnTo(next, done, from);
async function turnTo(next, done, from) {
  const turn = ++asked;
  coming = null;
  if (!data.looks[next.look]) {
    coming = next;
    $('k-start').setAttribute('aria-busy', 'true');
    try { await open(next.look); } catch { delete waits[next.look]; tell(packed[next.look].pack ? 'This browser cannot unpack a theme. It needs one from 2023 or newer.' : 'The theme did not come. Is the network there? Then choose it again.'); return; } finally { $('k-start').removeAttribute('aria-busy'); }
    if (turn !== asked) return;
    coming = null;
  }
  kit = next; seed = from;
  draw();
  if (done) settle();
}
$('k-group').addEventListener('change', e => { group = e.target.value; draw(); });
const change = (some, done = true, from = seed) => become(whole({ ...coming ?? kit, ...some }), done || !!coming, from);
function undo() {
  if (coming) { asked++; coming = null; draw(); return; }             // the look that is on its way does not come
  finish();                                                          // a slider that a finger still holds, and a move that waits for its frame
  const last = past.pop();
  if (!last) return;
  asked++;
  [settled, settledSeed] = last;
  kit = read(settled); seed = settledSeed;
  $('k-undo').disabled = !past.length;
  draw(); address();
}
const link = () => `${location.href.split('#')[0]}#${write(kit)}`;
function address() { try { history.replaceState(null, '', `#${write(kit)}`); } catch { /* a page in a frame with no address of its own */ } }

// ---- the controls ----
const part = (v, none) => v === 0 ? none : `${v}`;
const words = { ground: v => v === 0 ? 'as drawn' : `${v < 0 ? 'cool' : 'warm'} ${Math.abs(v)}`, contrast: v => v, corner: v => v === start(kit.look).corner && kit.look !== 'starter' && !bareValues(kit) ? 'as drawn' : `${v} px`, line: v => `${v} of 3`, space: v => `${v} %`, size: v => `${v} %`, height: v => v, strength: v => v, tilt: v => part(v, 'none'), lean: v => part(v, 'none'), thick: v => v ? `${v} px` : 'flat', edge: v => part(v, 'none') };
/** Many moves of a finger are one drawing in a frame. */
let next = null;
const soon = some => { if (!next) requestAnimationFrame(() => { const all = next; next = null; change(all, false); }); next = { ...next, ...some }; };
const finish = () => { if (next) { const all = next; next = {}; change(all, false); } settle(); };
for (const box of document.querySelectorAll('[data-range]')) {
  const field = box.dataset.range, id = `f-${field}`, [least, most, step] = FIELDS[field], ends = box.dataset.ends.split('|');
  const input = attrs(make('input', { type: 'range', id }), { min: least, max: most, step, 'data-el': 'input' });
  attrs(box, { 'data-part': 'slider' });
  box.append(attrs(make('label', { className: 'say', htmlFor: id, textContent: box.dataset.name }), { 'data-el': 'label' }), attrs(make('output'), { 'data-el': 'output', for: id }), input, make('div', { className: 'ends' }, ...ends.map(w => make('span', { textContent: w }))));
  input.addEventListener('input', () => soon({ [field]: input.value }));
  input.addEventListener('change', finish);
}
const PICTURES = ['depth', 'shadow', 'surface'];
for (const box of document.querySelectorAll('[data-pick]')) {
  const field = box.dataset.pick, own = box.dataset.words?.split('|'), id = `n-${field}`;
  const list = attrs(make('div'), { 'data-part': 'choice', 'aria-labelledby': id });
  FIELDS[field].forEach((value, i) => {
    const item = attrs(make('button', { type: 'button', value }), { 'data-el': 'item' });
    if (PICTURES.includes(field)) item.append(attrs(make('i', { className: 'demo' }), { 'data-is': value }));
    item.append(field === 'face' ? FACES[value].word : own?.[i] ?? upper(value));
    if (field === 'face' && FACES[value].css) item.style.fontFamily = FACES[value].css;
    list.append(item);
  });
  box.className = 'ask-one';
  box.append(make('span', { id, textContent: box.dataset.name }), list);
  list.addEventListener('partchange', e => change({ [field]: e.detail.value }));
}
const PLACES = ['Over', 'Over, right', 'Right', 'Under, right', 'Under', 'Under, left', 'Left', 'Over, left'], ARROWS = '↑↗→↘↓↙←↖';
for (const box of document.querySelectorAll('[data-wheel]')) {
  const field = box.dataset.wheel, id = `n-${field}`, list = attrs(make('div', { className: 'wheel' }), { 'data-part': 'choice', 'aria-labelledby': id });
  PLACES.forEach((name, i) => list.append(attrs(make('button', { type: 'button', value: String(i), textContent: ARROWS[i] }), { 'data-el': 'item', 'aria-label': name })));
  box.className = 'ask-one';
  box.append(make('span', { id, textContent: box.dataset.name }), list);
  list.addEventListener('partchange', e => change({ [field]: e.detail.value }));
}
for (const name of Object.keys(LOOKS)) {
  const dots = make('span', { className: 'dots' });
  for (const c of packed[name].dots) dots.append(attrs(make('i'), { style: `background:${c}` }));
  $('k-start')[name === 'own' ? 'prepend' : 'append'](attrs(make('button', { type: 'button', value: name }, dots, name === 'own' ? 'Your own' : upper(name)), { 'data-el': 'item' }));
}
// another look keeps the colour and the effects: so one sees the same kit in another drawing
const KEPT = ['main', 'turn', 'ground', 'depth', 'light', 'height', 'shadow', 'strength', 'tilt', 'thick', 'lean', 'surface', 'blend', 'second', 'angle', 'edge', 'motion'];
$('k-start').addEventListener('partchange', e => { e.preventDefault(); become(whole({ look: e.detail.value, ...Object.fromEntries(KEPT.map(f => [f, kit[f]])) }), true, seed); });
$('k-again').addEventListener('click', () => become(start(kit.look), true, seed));
for (const input of document.querySelectorAll('[data-colour]')) { input.addEventListener('input', () => soon({ [input.dataset.colour]: input.value })); input.addEventListener('change', finish); }
$('k-hex').addEventListener('input', e => { if (/^#?[0-9a-f]{6}$/i.test(e.target.value.trim())) soon({ main: e.target.value.trim() }); });
$('k-hex').addEventListener('change', () => { const text = $('k-hex').value.trim(); finish(); $('k-hex').value = nowMain(); if (!/^#?[0-9a-f]{6}$/i.test(text)) tell('Write the colour as six digits, such as #1d3b2a, or use the picker.'); });
$('k-turn').addEventListener('partchange', e => { document.querySelector('.maker').dataset.show = e.detail.value; });
$('k-undo').addEventListener('click', undo);
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.composedPath()[0].matches?.('input[type="text"], textarea')) { e.preventDefault(); undo(); } });
$('k-surprise').addEventListener('click', () => { const word = newSeed(Math.random); become(fromSeed(word), true, word); });
$('k-open').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('k-text').value.trim(), next = read(text);
  if (!next) return tell('This is no seed and no address of a kit. A seed has five letters or digits, as k7f3q.');
  become(next, true, seedOf(text));
});
for (const button of document.querySelectorAll('[data-link]')) button.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(link()); tell('The address is copied. It holds the whole kit.'); $('k-sum').textContent = 'The address is copied.'; }
  catch { $('k-take').close(); document.querySelector('[value="look"]').click(); $('k-text').value = link(); $('k-text').focus(); $('k-text').select(); tell('Copy it from the field: the browser did not let the page do it.'); }
});
addEventListener('hashchange', () => {
  const next = read(location.hash);
  if (next && write(next) !== write(kit)) become(next, true, seedOf(location.hash));
  else address();                                                         // also when it was none: the address is always that of the kit
});
// the link to the controls moves the focus and leaves the address
document.querySelector('.skip').setAttribute('href', '#k-desk');
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); $('k-desk').focus(); });

// ---- one drawing of all ----
let told = '';
function tell(text, stay = true) { clearTimeout(timer); $('k-said').textContent = text; if (stay) timer = setTimeout(() => { $('k-said').textContent = told; }, 6000); }
const nowMain = () => kit.main ? `#${kit.main}` : madeNow.four.light.accent;
let madeNow;
function draw() {
  const made = madeNow = tokens(kit, data.looks[kit.look]);
  show(made);
  for (const box of document.querySelectorAll('[data-range]')) {
    const field = box.dataset.range, input = box.querySelector('input'), value = kit[field];
    if (+input.value !== value) input.value = value;
    const text = String(words[field](value)), out = box.querySelector('output');
    if (out.textContent !== text) out.textContent = text;
    sync(box);
  }
  for (const box of document.querySelectorAll('[data-pick] > [data-part], [data-wheel] > [data-part]')) choose(box, String(kit[box.parentElement.dataset.pick ?? box.parentElement.dataset.wheel]));
  // what this drawing cannot carry is not shown, and what an effect does not use neither
  for (const box of document.querySelectorAll('[data-range], [data-pick]')) box.hidden = !carries(kit.look, box.dataset.range ?? box.dataset.pick);
  for (const item of document.querySelectorAll('[data-pick] button')) item.hidden = !carries(kit.look, item.closest('[data-pick]').dataset.pick, item.value) || item.value === 'eightbit' && kit.look !== 'starter';
  $('k-main').closest('.ask-one').hidden = !carries(kit.look, 'main');
  for (const box of document.querySelectorAll('[data-if]')) box.hidden = !box.dataset.if.split(' ').some(f => !['none', 'flat'].includes(kit[f]));
  choose($('k-start'), kit.look);
  write_($('k-line'), packed[kit.look].line);
  $('k-main').value = nowMain(); $('k-second').value = `#${kit.second}`;
  if (document.activeElement !== $('k-hex')) $('k-hex').value = nowMain();
  $('k-seed').hidden = !(seed && write(fromSeed(seed)) === write(kit)); $('k-seed').textContent = `Seed ${seed}`;
  list();
  $('k-again').textContent = bareValues(kit) ? 'Back to the first values' : 'Back to the theme as drawn';
  told = said(kit, made).join(' ');
  if ($('k-said').textContent !== told) tell(told, false);
}
function choose(box, value) { for (const item of box.children) item.setAttribute('aria-checked', String(item.value === value)); sync(box); }

// ---- take it ----
const boxes = () => [...$('k-take').querySelectorAll('input')], wanted = () => boxes().filter(b => b.checked && !b.disabled).map(b => b.value);
let listed_ = null;
const ticks = {};
/** The parts that this theme draws. Those of "Your own" come with it, and all of them are ticked there. */
function list() {
  const all = Object.entries(data.parts), look = data.looks[kit.look];
  for (const [name, part] of all) if (!$(`t-${name}`)) $(part.played ? 'k-instruments-list' : 'k-standard').append(make('label', { title: part.what }, make('input', { type: 'checkbox', id: `t-${name}`, value: name, checked: data.shown.includes(name) }), upper(name.replaceAll('-', ' '))));
  const own = bareValues(kit);
  for (const b of boxes()) { b.disabled = b.parentElement.hidden = !draws(look, b.value); }
  // two lists of ticks: a visit to "Your own" leaves those of the other themes as they were
  if (own !== listed_) { if (listed_ !== null) ticks[listed_] = new Set(boxes().filter(b => b.checked).map(b => b.value)); for (const b of boxes()) b.checked = ticks[own] ? ticks[own].has(b.value) : own || data.shown.includes(b.value); }
  listed_ = own;
  count();
}
function count() {
  const list = wanted(), all = madeOf(data, list).filter(p => p in data.parts), more = all.length - list.length;
  $('k-zip').disabled = !list.length;
  $('k-sum').textContent = list.length ? `${list.length} components${more ? `, and ${more} that they need` : ''}` : 'Choose a component.';
}
$('k-take').addEventListener('change', count);
$('k-take').addEventListener('click', e => { const which = e.target.closest('.plain[value]')?.getAttribute('value'); if (which) { for (const b of boxes()) b.checked = which === 'all' || which === 'shown' && data.shown.includes(b.value); count(); } });
$('k-zip').addEventListener('click', async () => {
  await ready;                                                       // the look that somebody chose, and not the one before
  const body = zip(files(data, kit, wanted()), 'my-kit'), url = URL.createObjectURL(new Blob([body], { type: 'application/zip' }));
  const a = make('a', { href: url, download: 'my-kit.zip' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  $('k-sum').textContent = `my-kit.zip, ${Math.round(body.length / 1024)} kB. Unpack it and open index.html.`;
});

const first = read(location.hash), begin = first ?? start('own');
if (first) seed = settledSeed = seedOf(location.hash);
settled = write(begin);
if (!globalThis[Symbol.for('toolkit.lib.roots')]?.has(document)) mount(document);   // the frame of the documentation did it already
become(begin, false, seed).then(() => {
  if (location.hash) address();
  if (location.hash.length > 1 && !first) tell('The address had no kit in it. This is the first theme.');
  document.documentElement.dataset.ready = '';
});
