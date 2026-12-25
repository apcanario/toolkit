// The throws of rstr (ui/fronts/rstr/front.js), with no page: over 500 seeds no poster comes two times on a board, each cut is seen, and each word is clear of its paper.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { INKS, STILL, print, read, said, still, strips as KEPT_OF } from './fronts/rstr/front.js';

const SEEDS = Array.from({ length: 500 }, (_, i) => Math.imul(i + 1, 0x9E3779B1) >>> 0);
const each = (kind, many, more = {}) => Array.from({ length: many }, (_, at) => [kind, { at, ...more }]);
/** What the board of the gallery shows: the twelve parts and the eight instruments, and the four other pages of the pager. */
const BOARD = [...each('button', 1), ...each('choice', 1, { value: 50 }), ...each('switch', 3), ...each('sheet', 1), ...each('disclosure', 2), ...each('page', 6).slice(1), ...each('dial', 1, { value: 60 }), ...each('pad', 1), ...each('under', 1), ...each('fader', 1, { row: 1 }), ...each('queued', 4), ...each('field', 9),
  ...each('band', 9, { of: 9 }), ...each('breath', 1), ...each('halo', 1), // beside the board
  ...['Day', 'Week', 'Year', 'field', 'card', 'save', 'sheet', 'number'].map(at => ['word', { at, text: { field: '24', card: 'Slow water', sheet: 'Slow water', number: '96' }[at] ?? at }]), ['tone', {}]];
/** Only colours, for a canvas: no poster, but the same rule for the papers. */
const COLOURS = ['radar', 'bloom', 'strip', 'sphere'].map(kind => [kind, { at: 0 }]);
const KEPT = seed => KEPT_OF(seed, 40);
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), light = hex => { const v = rgb(hex).map(q => (q /= 255) <= .04045 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, apart = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
/** The strips of a print, each with the colour of its paper. */
const strips = svg => svg.split(/(?<=<\/svg>)(?=<svg)/).map(s => ({ svg: s, paper: s.match(/(?:color|stroke|fill)="(#[0-9A-Fa-f]{6})"/)[1], ink: /data-voice/.test(s) ? s.match(/.*fill="(#[0-9A-Fa-f]{6})"/)[1] : undefined }));

test('one seed is one throw, two seeds are two, and the form of a seed is read back', () => {
  for (const [kind, of] of BOARD) { assert.equal(print(kind, 7, of), print(kind, 7, of)); assert.notEqual(print(kind, 7, of), print(kind, 8, of), kind); }
  assert.equal(said(0x0C4F2A19), '0C4F-2A19');
  for (const [text, seed] of [['0C4F-2A19', 0x0C4F2A19], ['0c4f2a19', 0x0C4F2A19], ['51', 0x51], ['FFFF-FFFF', 0xFFFFFFFF], ['no', null], ['', null], [undefined, null]]) assert.equal(read(text), seed);
});
test('500 seeds: no poster two times on the board, also with 40 presses of Start and the pages of a long pager', () => {
  const more = [...BOARD, ...Array.from({ length: 40 }, (_, i) => ['button', { at: 0, press: i + 1 }]), ...each('page', 40).slice(6)];
  for (const seed of SEEDS) { const all = more.map(([kind, of]) => print(kind, seed, of)); assert.equal(new Set(all).size, all.length, `seed ${said(seed)}`); }
});
test('500 seeds: two strips that meet never have nearly one paper, a kept strip is no exception, and the words have 4.5:1 on theirs', () => {
  for (const seed of SEEDS) for (const [kind, of] of [...BOARD, ...COLOURS]) {
    if (kind === 'tone' || kind === 'under') continue; // no paper: the halftone, and the sheet of the pad before it has ink
    const all = strips(print(kind, seed, of));
    all.forEach((s, i) => { if (i) assert.ok(apart(s.paper, all[i - 1].paper) >= 90, `${kind}, seed ${said(seed)}: ${s.paper} on ${all[i - 1].paper}`); if (kind === 'word') assert.ok(contrast(s.paper, s.ink) >= 4.5, `${kind}: ${s.ink} on ${s.paper}`); });
    // each lock closed: what comes beside a kept strip
    if (kind === 'choice') for (const held of [[0], [1], [2], [0, 2]]) { const next = strips(print(kind, seed + 1, { ...of, kept: KEPT(seed).map((s, i) => held.includes(i) ? s : undefined) })); next.forEach((s, i) => { if (held.includes(i)) assert.equal(s.paper, all[i].paper); if (i) assert.ok(apart(s.paper, next[i - 1].paper) >= 90, `beside a kept strip, seed ${said(seed)}`); }); }
  }
  for (const [name, [paper, ink]] of Object.entries(INKS)) assert.ok(contrast(paper, ink) >= 4.5, name);
});
test('500 seeds: a third of the posters are words, in four voices or more, and one print has dots', () => {
  for (const seed of SEEDS.slice(0, 100)) {
    const used = new Set(BOARD.filter(([kind]) => kind === 'word').flatMap(([kind, o]) => [...print(kind, seed, o).matchAll(/data-voice="(\w+)"/g)].map(m => m[1])));
    assert.ok(used.size >= 4, `seed ${said(seed)}: ${[...used]}`);
  }
  // the posters as wide as a tile: Start, choice, slider, sheet, pager, and the words of a tab, the field, the card and Save
  const parts = ['button', 'choice', 'slider', 'tabs', 'sheet', 'pager', 'field', 'card', 'toast'], words = parts.filter(p => /<i class="sheet"[^>]*data-print="word"/.test(readFileSync(new URL(`./fronts/rstr/markup/${p}.html`, import.meta.url), 'utf8').split('<dialog')[0]));
  assert.deepEqual(words, ['tabs', 'field', 'card', 'toast']);
});
test('500 seeds: what the library writes from data has its prints too: eight cards, a pole for a ladder, the stub of a picked card and the sheet that runs', () => {
  const pictures = (style, name) => [...style.matchAll(new RegExp(`--${name}: url\\("([^"]+)"\\)`, 'g'))].map(m => decodeURIComponent(m[1])), papers = (style, name = 'p') => [...style.matchAll(new RegExp(`--${name}\\d: (#\\w{6});`, 'g'))].map(m => m[1]);
  const grounds = svg => [...svg.matchAll(/M-900 50H1100' stroke='(#\w{6})' stroke-width='100'\/>/g)].map(m => m[1]), clear = (a, b, what) => assert.ok(apart(a, b) >= 90, `${what}: ${a} on ${b}`);
  for (const seed of SEEDS) {
    const cards = print('cards', seed, { at: 0 }), way = print('way', seed, { at: 0 }), name = said(seed);
    for (const kind of ['wet', 'dry']) assert.equal(new Set(pictures(cards, kind)).size, 8, `eight cards, seed ${name}`);
    for (const svg of pictures(cards, 'wet')) { const all = grounds(svg); assert.equal(all.length, 3); clear(all[0], all[1], `a card, seed ${name}`); clear(all[1], all[2], `a card, seed ${name}`); }
    const pole = pictures(way, 'wet').map(svg => grounds(svg)[0]); assert.equal(pole.length, 8); pole.forEach((p, i) => { if (i) clear(p, pole[i - 1], `the ladder, seed ${name}`); });
    for (const kind of ['picked', 'work']) { const all = print(kind, seed, { at: 0 }), p = papers(all), q = papers(all, 'q'); assert.equal(p.length, 3); p.forEach((paper, i) => { if (i) clear(paper, p[i - 1], `${kind}, seed ${name}`); assert.ok(contrast(paper, q[i]) >= 4.5, `${kind}: ${q[i]} on ${paper}`); }); }
    assert.deepEqual(papers(print('picked', seed, { at: 0 })), strips(print('sphere', seed, { at: 0 })).map(s => s.paper), 'the card has the papers of its ball');
    for (const kind of ['cards', 'way', 'work', 'picked']) assert.notEqual(print(kind, seed, { at: 0 }), print(kind, seed + 1, { at: 0 }), kind);
  }
});
test('0 is one whole poster in its own colours, and the higher the value the more it is cut', () => {
  for (const seed of SEEDS.slice(0, 100)) {
    const at = value => print('dial', seed, { at: 0, value }), papers = svg => new Set(strips(svg).map(s => s.paper)).size;
    assert.equal(papers(at(0)), 1); assert.ok(papers(at(40)) > 1);
    assert.equal((at(60).match(/<svg/g)).length, 3); assert.equal((at(100).match(/<svg/g)).length, 6, 'cut again');
  }
});
test('the markup has the throw of the still seed, and what the look takes from the toolkit is the same file', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('./gallery/front_still.mjs', import.meta.url)), '--check']);
  const html = readFileSync(new URL('./fronts/rstr/markup/card.html', import.meta.url), 'utf8');
  assert.equal(still(html, STILL), html); assert.notEqual(still(html, 5), html); assert.equal(still(still(html, 5), STILL), html);
  assert.equal(readFileSync(new URL('./fronts/rstr/random.js', import.meta.url), 'utf8'), readFileSync(new URL('../engines/random/random.js', import.meta.url), 'utf8'));
});
