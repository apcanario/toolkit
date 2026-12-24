// The example data of the trail reader, find-all, the cited answer, the line in place and the work steps: a cookbook, a garden club, a museum, a lighthouse and a library. All of it is invented.
// Each part gets it from a function here, for these five are given functions and not a table: reading[name](part).
import * as trail from './instruments/trail-reader.js';
import * as finds from './instruments/find-all.js';
import * as cited from './instruments/cited-answer.js';
import * as lines from './instruments/line-in-place.js';
import * as steps from './instruments/work-steps.js';

const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
/** A text with links in it: "Begin with the [leaven], a day before." */
const linked = text => make('p', {}, ...text.split(/(\[[^\]]+\])/).map(t => { const to = /^\[(\w+)(?:\|(.+))?\]$/.exec(t); if (!to) return t; const a = make('a', { href: `#${to[1]}` }, to[2] ?? to[1]); a.dataset.el = 'link'; return a; }));

// ---- a cookbook: pages that point to each other ----
const PAGES = {
  bread: { name: 'White bread', kind: 'Dough', text: ['Begin with the [leaven], a day before. Without it the crumb is dull.', 'Mix 500 g of [flour], 350 g of water and the leaven. Leave it alone for an hour.', 'Then 10 g of salt, and [folding|fold it] four times, half an hour apart.', 'Shape it, let it rise in the cold for one night, and bake it in the hot [oven] with a lid.'] },
  leaven: { name: 'Leaven', kind: 'Basics', text: ['Equal parts of water and whole [flour], in a jar with its lid on loosely.', 'Each day take half of it away and feed the rest. After a week it doubles in four hours.', 'What you take away is good in [pancakes].'] },
  flour: { name: 'Flour', kind: 'Basics', text: ['The number says how much of the shell is in it. A higher one drinks more water.', 'For [bread|white bread] take a strong one, for [pancakes] any.'] },
  folding: { name: 'Folding', kind: 'By hand', text: ['With a wet hand pull one side up, and lay it over the middle. Turn the bowl. Four times.', 'The dough tells you when it is enough: it holds its shape for a minute.', 'It is for wet doughs, as that of the [bread|white bread].'] },
  oven: { name: 'The oven', kind: 'Tools', text: ['Heat it for 45 minutes with the pot in it, at 250 degrees.', 'The lid keeps the steam for the first 20 minutes. Then it goes, and the crust gets its colour.'] },
  pancakes: { name: 'Pancakes', kind: 'Quick', text: ['A cup of old [leaven], one egg, a little milk and salt.', 'Bake them thin. The first one is for the cook.'] },
};
const cookbook = part => {
  const beside = part.parentElement.querySelector('[data-el="beside"]');
  beside.replaceChildren(...Object.entries(PAGES).map(([id, { name, kind }]) => { const b = make('button', { type: 'button', value: id }, make('b', {}, name), make('span', {}, kind)); b.dataset.page = ''; b.style.cssText = 'box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:4px 18px;text-align:start;cursor:pointer;touch-action:manipulation'; return b; }));
  beside.onclick = e => { const b = e.target.closest('button'); if (b) trail.open(part, b.value, { opener: b }); };
  trail.fill(part, { draw(id, page) { const { name, kind, text } = PAGES[id]; page.append(make('h2', {}, name), ...text.map(linked)); return { name, kind }; } });
  trail.open(part, 'bread', { quiet: true });
};

// ---- a garden club: plants, letters and dates ----
const CLUB = [
  { id: 'plants', name: 'Plants', said: { one: '{n} plant', other: '{n} plants' }, rows: [['p7', 'Blue iris', 'bed 4', 'planted 2024-03-02'], ['p9', 'Yellow iris', 'pond', 'planted 2025-09-14'], ['p2', 'Black elder', 'gate', 'planted 2019-10-20'], ['p3', 'Rose “Old Captain”', 'south wall', 'planted 2021-04-11'], ['p4', 'Sage, blue', 'bed 1', 'planted 2023-05-06'], ...Array.from({ length: 44 }, (_, i) => [`t${i}`, `Tulip, row ${i + 1}`, `bed ${5 + i % 4}`, 'planted 2025-11-08'])] },
  { id: 'letters', name: 'Letters', said: { one: '{n} letter', other: '{n} letters' }, rows: [['l3', 'From Ines, about the iris', '', '2026-05-08'], ['l4', 'From the town, about the fence', '', '2026-02-17'], ['l5', 'From Rui, about the blue pots', '', '2025-08-30']] },
  { id: 'dates', name: 'Dates', said: { one: '{n} date', other: '{n} dates' }, rows: [['d1', 'Dividing the iris', 'pond', '2026-08-22'], ['d2', 'Cutting the roses', 'south wall', '2027-02-20'], ['d3', 'Open garden', 'gate', '2027-06-05']] },
];
const club = part => {
  finds.fill(part, {
    examples: ['iris', '"blue iris"'], filters: [{ id: 'where', name: 'Where', choices: [{ id: 'pond', name: 'Pond' }, { id: 'gate', name: 'Gate' }, { id: 'south wall', name: 'South wall' }] }],
    find(words, filters, limit) {
      const fits = finds.fits(words);
      let room = limit;
      return { groups: CLUB.map(({ rows, ...group }) => { const own = rows.filter(([, title, place]) => fits(`${title} ${place}`) && (!filters.where || filters.where.includes(place))), first = own.slice(0, room); room -= first.length; return { ...group, total: own.length, rows: first.map(([id, title, place, date]) => ({ id, title, place, date })) }; }) };
    },
  });
  finds.seek(part, 'iris');
};

// ---- a museum: an answer and where it comes from ----
const SOURCES = {
  s2: { name: 'letter of the painter', text: ['Dear Clara, the stairs are done, and I have paint on my shoes again.', '*The blue room I finished in May of 1911; the ceiling must wait until the plaster is dry.', 'They pay late, as always. Send the brushes.'] },
  s5: { name: 'bill of the workshop', text: ['To the house on the hill, for the year 1913:', '*Ceiling of the blue room, twelve days, two men, gold for the stars.', 'Paid in two parts.'] },
  s6: { name: 'plan of the house', text: ['Ground floor, drawn at one to fifty.', '*The room at the north side has the oldest floor: oak, laid before the walls were moved.'] },
};
const museum = part => cited.fill(part, {
  text: 'The blue room was painted in 1911 [2], and its ceiling two years later [2, 5].\n\nThe floor is older than both: it was there before the walls were moved [6]. Who laid it is not known; the one letter about it is lost [7].\n\nThe stars on the ceiling are real gold [5].',
  sources: [...Object.entries(SOURCES).map(([id, { name }]) => ({ n: id.slice(1), id, name })), { n: 7, id: 's7', name: 'letter of the carpenter', gone: true }],
  show(id, page) { page.append(...SOURCES[id].text.map(t => t[0] === '*' ? make('p', {}, make('mark', {}, t.slice(1))) : make('p', {}, t))); },
});

// ---- a lighthouse: a long log ----
const WHO = ['Marta', 'Rui'], SAID = ['Wind from the west, four.', 'Two boats went by, both late.', 'Cleaned the glass.\nThe upper ring needs oil.', 'Fog since noon.', 'Nothing to say.', 'Oil for nine nights.', 'Rain. The stairs are wet again.', 'A letter came, for nobody here.'];
const LOG = Array.from({ length: 90 }, (_, i) => ({ when: new Date(Date.UTC(1931, 0, 1 + (i >> 1))).toISOString().slice(0, 10), who: WHO[i % 2], text: SAID[(i * 5 + (i >> 2)) % SAID.length] }));
LOG[42].text = 'Fog since noon.'; LOG[43].text = 'The horn is broken. I ring the bell by hand.\nOnce each minute, until it lifts.'; LOG[44].text = 'A boat came with the part.';
const lighthouse = part => lines.fill(part, { id: 43, lines(id, before, after) { const from = Math.max(0, id - before), to = Math.min(LOG.length, id + after + 1); return { before: LOG.slice(from, id), line: LOG[id], after: LOG.slice(id + 1, to), first: from === 0, last: to === LOG.length }; } });

// ---- a library: what its helper did for an answer ----
const WORK = ['looks for: river maps, 1780 to 1820', 'reads: map 14', 'reads: map 9', 'looks for: the maker of map 14'], BROKEN = 2;
const librarian = part => {
  const answer = part.querySelector('[data-el="answer"]'), again = make('button', { type: 'button' }, 'Ask again');
  let late = 0;
  again.dataset.again = '';
  again.style.cssText = 'box-sizing:border-box;min-height:44px;padding:0 16px;margin-top:4px;cursor:pointer;touch-action:manipulation';
  const text = () => answer.replaceChildren(make('p', {}, 'Two maps of the river are here from those years. The better one is map 14: it has the old bridge, and the name of its maker is at the foot.'), make('p', {}, 'Map 9 is being repaired, so it could not be read.'), again);
  text();
  steps.fill(part, { steps: WORK.map((words, i) => i === BROKEN ? { text: words, failed: 'it is being repaired' } : words) });
  part.querySelector('[data-el="fold"]').open = true;
  again.onclick = () => {
    clearTimeout(late); steps.start(part); answer.replaceChildren(); part.querySelector('[data-el="stop"]').focus({ preventScroll: true });
    const next = i => { if (!part.isConnected || part.dataset.is !== 'work') return; if (i === WORK.length) { text(); return steps.done(part); } steps.step(part, WORK[i]); if (i === BROKEN) steps.failed(part, 'it is being repaired'); late = setTimeout(next, 1400, i + 1); };
    next(0);
  };
  part.addEventListener('partchange', e => { if (e.detail.phase === 'stop') { clearTimeout(late); answer.replaceChildren(make('p', {}, 'You stopped it.'), again); } });
};
export const reading = { 'trail-reader': cookbook, 'find-all': club, 'cited-answer': museum, 'line-in-place': lighthouse, 'work-steps': librarian };
