// The page "Make your kit". The kit is one object (kit.js); each control writes one field of it, and draw() brings all in line: the parts, the controls, the sentence, the address.
import { mount, sync } from '../lib/core.js';
import { FACES, FIELDS, STARTER, STARTS, colours, fromSeed, measured, newSeed, read, said, seedOf, start, tokens, whole, write } from './kit.js';
import { drawing, faceRules, files, formsOf, madeOf, underCss, values, zip } from './pack.js';

const $ = id => document.getElementById(id), data = JSON.parse($('data').textContent);
const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
const attrs = (el, all) => { for (const [k, v] of Object.entries(all)) el.setAttribute(k, v); return el; };
const upper = word => word[0].toUpperCase() + word.slice(1);

// ---- the parts, live: one shadow root for light and one for dark, with the CSS that the kit will have ----
const parts = madeOf(data, data.shown), hosts = {};
const cells = data.shown.map(form => data.forms[form].html).join('');
const still = `${underCss(data, parts)}\n${data.cell}\n${drawing(data, parts)}
.page { display: grid; } [data-cell] { height: auto; } [data-cell="dial"] { height: 210px; }`;
for (const host of document.querySelectorAll('.host')) {
  const mode = host.parentElement.dataset.of, root = host.attachShadow({ mode: 'open' }), look = make('style');
  // the values first: the drawing stands on them, and has the same weight
  root.append(look, make('style', { textContent: still }), attrs(make('div', { className: 'page', innerHTML: cells }), { 'data-mode': mode }));
  mount(root);
  hosts[mode] = { look, page: root.lastChild };
}
// a face is loaded when it is first used
document.head.append(make('style', { textContent: Object.keys(data.faces).map(face => faceRules(data, face, (file, body) => `data:font/woff2;base64,${body}`)).join('') }));

// ---- the kit, and the way back ----
let kit = start('starter'), seed = '', timer;
const past = [];                                                    // [kit as text, seed] before each change
let settled = write(kit), settledSeed = '';
/** A change that is done: one step of Undo. While a finger moves a slider nothing is kept. */
function settle() {
  const now = write(kit);
  if (now === settled) return;
  past.push([settled, settledSeed]);
  if (past.length > 200) past.shift();
  [settled, settledSeed] = [now, seed];
  $('undo').disabled = false;
  address();
}
function change(some, done = true, from = seed) { kit = whole({ ...kit, ...some }); seed = from; draw(); if (done) settle(); }
function undo() {
  settle();                                                          // a slider that a finger still holds
  const last = past.pop();
  if (!last) return;
  [settled, settledSeed] = last;
  kit = read(settled); seed = settledSeed;
  $('undo').disabled = !past.length;
  draw(); address();
}
const link = () => `${location.href.split('#')[0]}#${write(kit)}`;
function address() { try { history.replaceState(null, '', `#${write(kit)}`); } catch { /* a page in a frame with no address of its own */ } }

// ---- the controls ----
const words = { ground: v => v === 0 ? 'neutral' : `${v < 0 ? 'cool' : 'warm'} ${Math.abs(v)}`, contrast: v => v, corner: v => `${v} px`, line: v => `${v} px`, space: v => `${v} px`, size: v => `${v} px` };
for (const box of document.querySelectorAll('[data-range]')) {
  const field = box.dataset.range, id = `f-${field}`, [least, most] = FIELDS[field], ends = box.dataset.ends.split('|');
  const input = attrs(make('input', { type: 'range', id }), { min: least, max: most, 'data-el': 'input' });
  attrs(box, { 'data-part': 'slider' });
  box.append(attrs(make('label', { className: 'say', htmlFor: id, textContent: box.dataset.name }), { 'data-el': 'label' }), attrs(make('output'), { 'data-el': 'output', for: id }), input, make('div', { className: 'ends' }, ...ends.map(w => make('span', { textContent: w }))));
  input.addEventListener('input', () => change({ [field]: input.value }, false));
  input.addEventListener('change', settle);
}
for (const box of document.querySelectorAll('[data-pick]')) {
  const field = box.dataset.pick, own = box.dataset.words?.split('|'), id = `n-${field}`;
  const list = attrs(make('div'), { 'data-part': 'choice', 'aria-labelledby': id });
  FIELDS[field].forEach((value, i) => {
    const item = attrs(make('button', { type: 'button', value, textContent: field === 'face' ? FACES[value].word : own?.[i] ?? upper(value) }), { 'data-el': 'item' });
    if (field === 'face') item.style.fontFamily = FACES[value].css;
    list.append(item);
  });
  box.className = 'ask-one';
  box.append(make('span', { id, textContent: box.dataset.name }), list);
  list.addEventListener('partchange', e => change({ [field]: e.detail.value }));
}
for (const name of Object.keys(STARTS)) {
  const own = start(name), { light } = colours(own), dots = make('span', { className: 'dots' });
  for (const c of [light.ground, light.accent, light.text]) dots.append(attrs(make('i'), { style: `background:${c}` }));
  $('start').append(attrs(make('button', { type: 'button', value: name }, dots, upper(name)), { 'data-el': 'item' }));
}
$('start').addEventListener('partchange', e => change(start(e.detail.value)));
$('main').addEventListener('input', e => change({ main: e.target.value }, false));
$('main').addEventListener('change', settle);
$('hex').addEventListener('input', e => { if (/^#?[0-9a-f]{6}$/i.test(e.target.value.trim())) change({ main: e.target.value.trim() }, false); });
$('hex').addEventListener('change', () => { const text = $('hex').value.trim(); settle(); draw(); $('hex').value = `#${kit.main}`; if (!/^#?[0-9a-f]{6}$/i.test(text)) tell('Write the colour as six digits, such as #1d3b2a, or use the picker.'); });
$('turn').addEventListener('partchange', e => { document.body.dataset.show = e.detail.value; });
$('undo').addEventListener('click', undo);
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.composedPath()[0].matches?.('input[type="text"], textarea')) { e.preventDefault(); undo(); } });
$('surprise').addEventListener('click', () => { const next = newSeed(Math.random); change(fromSeed(next), true, next); });
$('open').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('text').value.trim(), next = read(text);
  if (!next) return tell('This is no seed and no address of a kit. A seed has five letters or digits, as k7f3q.');
  change(next, true, seedOf(text));
});
for (const button of document.querySelectorAll('[data-link]')) button.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(link()); tell('The address is copied. It holds the whole kit.'); $('sum').textContent = 'The address is copied.'; }
  catch { $('take').close(); document.querySelector('[value="begin"]').click(); $('text').value = link(); $('text').focus(); $('text').select(); tell('Copy it from the field: the browser did not let the page do it.'); }
});
addEventListener('hashchange', () => {
  const next = read(location.hash);
  if (next && write(next) !== write(kit)) change(next, true, seedOf(location.hash));
  address();                                                         // also when it was none: the address is always that of the kit
});
// the link to the controls moves the focus and leaves the address
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); $('desk').focus(); });

// ---- one drawing of all ----
let told = '';
function tell(text, stay = true) { clearTimeout(timer); $('said').textContent = text; if (stay) timer = setTimeout(() => { $('said').textContent = told; }, 6000); }
function draw() {
  const made = colours(kit), css = values(kit, made), { light } = tokens(kit, made);
  for (const [mode, { look, page }] of Object.entries(hosts)) {
    look.textContent = css;
    page.style.background = made[mode].ground;
    const least = measured(made[mode]);
    page.getRootNode().host.previousElementSibling.lastElementChild.textContent = `contrast ${floor(least.words)}:1 or more for words, ${floor(least.controls)}:1 for controls`;
  }
  for (const box of document.querySelectorAll('[data-range]')) {
    const field = box.dataset.range, input = box.querySelector('input'), value = field === 'size' ? parseInt(light.normal) : kit[field];
    if (+input.value !== value) input.value = value;
    const text = String(words[field](value)), out = box.querySelector('output');
    if (out.textContent !== text) out.textContent = text;
    sync(box);
  }
  for (const box of document.querySelectorAll('[data-pick] > [data-part]')) choose(box, kit[box.parentElement.dataset.pick]);
  choose($('start'), Object.keys(STARTS).find(name => write(start(name)) === write(kit)));
  $('main').value = `#${kit.main}`;
  if (document.activeElement !== $('hex')) $('hex').value = `#${kit.main}`;
  $('seed').hidden = !(seed && write(fromSeed(seed)) === write(kit)); $('seed').textContent = `Seed ${seed}`;
  told = said(kit, made).map(s => s.say).join(' ');
  if ($('said').textContent !== told) tell(told, false);
}
const floor = v => (Math.floor(v * 10) / 10).toFixed(1);
function choose(box, value) { for (const item of box.children) item.setAttribute('aria-checked', String(item.value === value)); sync(box); }

// ---- take it ----
const boxes = () => [...$('take').querySelectorAll('input')], wanted = () => boxes().filter(b => b.checked).map(b => b.value);
for (const [name, part] of Object.entries(data.parts)) $(part.played ? 'instruments-list' : 'standard').append(make('label', { title: part.what }, make('input', { type: 'checkbox', value: name, checked: data.shown.includes(name) }), upper(name.replaceAll('-', ' '))));
function count() {
  const list = wanted(), all = madeOf(data, list).filter(p => p in data.parts), more = all.length - list.length;
  $('zip').disabled = !list.length;
  $('sum').textContent = list.length ? `${list.length} parts${more ? `, and ${more} that they need` : ''}` : 'Choose a part.';
}
$('take').addEventListener('change', count);
$('take').addEventListener('click', e => { const which = e.target.closest('.plain[value]')?.getAttribute('value'); if (which) { for (const b of boxes()) b.checked = which === 'all' || which === 'shown' && data.shown.includes(b.value); count(); } });
$('zip').addEventListener('click', () => {
  const body = zip(files(data, kit, wanted()), 'my-kit'), url = URL.createObjectURL(new Blob([body], { type: 'application/zip' }));
  const a = make('a', { href: url, download: 'my-kit.zip' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  $('sum').textContent = `my-kit.zip, ${Math.round(body.length / 1024)} kB. Unpack it and open index.html.`;
});
count();

const first = read(location.hash);
if (first) { kit = first; settled = write(kit); seed = settledSeed = seedOf(location.hash); }
draw();
if (location.hash) address();
if (location.hash && !first) tell('The address had no kit in it. This is the starter.');
mount(document);
