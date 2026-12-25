// The example data of the parts that draw data: a garden that does not exist. Plants with their beds, and what grows well beside what. The same garden each time.
const PLANTS = {
  Trees: 'Oak Birch Beech Elm Ash Alder Rowan Hazel Willow Larch Yew Cedar Maple Linden Holly Juniper Hornbeam Magnolia',
  Flowers: 'Rose Tulip Iris Peony Aster Dahlia Poppy Lily Violet Foxglove Cornflower Snowdrop Crocus Hollyhock Lupin Primrose Anemone Forget-me-not',
  Herbs: 'Thyme Sage Mint Basil Dill Chive Parsley Oregano Lavender Rosemary Fennel Tarragon Lovage Chervil Marjoram Hyssop',
  Fruit: 'Apple Pear Plum Quince Cherry Fig Medlar Currant Raspberry Gooseberry Mulberry Strawberry Blackberry Apricot Grape',
  Roots: 'Carrot Beet Leek Onion Garlic Radish Turnip Parsnip Potato Celeriac Salsify Shallot Horseradish',
};
const chance = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** The points, links and groups of the sphere. */
export function garden() {
  const next = chance(11), points = [], links = [], named = [], pick = list => list[next() * list.length | 0];
  const groups = Object.keys(PLANTS).map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 }));
  for (const { id, name: group } of groups) for (const [i, name] of PLANTS[group].split(' ').entries()) named.push({ id: name.toLowerCase(), name, group: id, named: true, weight: 1 / (i + 1.6) });
  points.push(...named.map(({ weight, ...p }) => p));
  for (const p of named) for (let i = 0, beds = 1 + Math.round(p.weight * 14 + next() * 4); i < beds; i++) {
    const bed = { id: `${p.id}-${i + 1}`, name: `${p.name}, bed ${i + 1}`, group: p.group, named: false };
    points.push(bed);
    links.push([p.id, bed.id, 3 + next() * 2, 'planted here']);
    if (next() < 0.5) links.push([bed.id, pick(named).id, 1 + next(), 'next bed']);
  }
  for (const p of named) for (let i = 0; i < 2 + p.weight * 16; i++) { const o = pick(named); if (o !== p && next() < 0.35 + o.weight) links.push([p.id, o.id, 2 + next() * 5, 'grows well beside']); }
  return { points, links, groups };
}
/** The diary of the same garden, for the thread: what was planted, sown and picked, from 1987 on. Three years have nothing. */
export function diary() {
  const next = chance(23), { points, groups } = garden(), named = points.filter(p => p.named), items = [], two = n => String(n).padStart(2, '0'), DID = { trees: ['planted', 'cut back'], flowers: ['sown', 'in flower'], herbs: ['sown', 'dried'], fruit: ['planted', 'picked'], roots: ['sown', 'dug up'] };
  for (let year = 1987; year <= 2026; year++) {
    if (year > 2003 && year < 2007) continue;
    for (let i = 0, n = 1 + Math.floor(next() ** 2 * 30 * (year - 1980) / 40); i < n; i++) {
      const plant = named[next() * named.length | 0], sure = year < 1991 ? 0 : next(), month = 1 + Math.floor(next() * 12), date = year === 1987 ? '~1987' : sure > 0.18 ? `${year}-${two(month)}-${two(1 + Math.floor(next() * 28))}` : sure > 0.08 ? `${year}-${two(month)}` : String(year);
      items.push({ id: `${year}-${i}`, date, name: `${plant.name} ${DID[plant.group][+(next() < 0.5)]}`, group: plant.group, weight: next() });
    }
  }
  return { items, groups };
}
// ---- two small worlds for the sphere with arcs, the swap, the card and the rail: a garden with its plans, and the kitchen that cooks from it ----
const GROW = {
  trees: 'Oak Hazel Rowan Linden Willow Holly Birch Medlar', flowers: 'Rose Iris Peony Poppy Lupin Violet Aster Dahlia Lily', herbs: 'Thyme Sage Mint Dill Lovage Fennel Hyssop Tarragon', fruit: 'Apple Quince Cherry Fig Currant Plum Pear Mulberry', roots: 'Beet Carrot Leek Garlic Radish Celeriac Salsify',
}, COOK = {
  soups: 'Broth|Leek soup|Beet soup|Bean pot|Cold cherry soup|Barley soup|Fish soup', breads: 'Rye loaf|Oat cakes|Fig bread|Seed rolls|Flat bread|Plum loaf|Nut bread|Milk rolls', salads: 'Green bowl|Radish salad|Warm roots|Herb salad|Pear salad|Bean salad|Dill cucumbers', pies: 'Apple pie|Onion pie|Quince tart|Mushroom pie|Cheese tart|Plum tart|Leek tart|Egg pie', drinks: 'Mint tea|Elder water|Apple juice|Pear cider|Linden tea|Sage tea|Rose syrup',
};
const world = (seed, groups, names, ties, states, sizes) => {
  const next = chance(seed), key = name => name.toLowerCase().replace(/ /g, '-'), points = [], links = [], tied = new Set();
  for (const { id: group } of groups) for (const name of names[group]) points.push({ id: key(name), name, group, named: true, size: Math.round(sizes[0] * (sizes[1] / sizes[0]) ** next()), state: states[next() * states.length | 0] });
  for (const p of points) for (let i = 0, some = 1 + (next() < 0.4); i < some; i++) { const o = points[next() * points.length | 0], two = [p.id, o.id].sort().join(' '); if (o === p || tied.has(two)) continue; tied.add(two); links.push([p.id, o.id, 1 + Math.round(next() * 8), ties[next() * ties.length | 0]]); }
  return { points, links, groups, scale: 'log' };
};
/** The garden of this year: how much it gave is the size, and its form says how far it is. */
export const beds = () => ({ ...world(5, ['Trees', 'Flowers', 'Herbs', 'Fruit', 'Roots'].map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 })), Object.fromEntries(Object.entries(GROW).map(([k, v]) => [k, v.split(' ')])), ['shades', 'feeds', 'guards', 'helps'], ['full', 'full', 'full', 'ring', 'dashed', 'hole'], [2, 4000]), words: { states: { full: 'grown', ring: 'planned', dashed: 'gone', hole: 'in a pot' } } });
/** The kitchen: how often a dish is made is the size. */
export const kitchen = () => ({ ...world(14, ['Soups', 'Breads', 'Salads', 'Pies', 'Drinks'].map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 })), Object.fromEntries(Object.entries(COOK).map(([k, v]) => [k, v.split('|')])), ['goes with', 'made from', 'after'], ['full', 'full', 'full', 'ring', 'hole'], [1, 900]), words: { states: { full: 'on the table', ring: 'to try', hole: 'for a feast' } } });
/** What the card says of a point of such a world. order: how the near things stand. */
export function cardOf({ points, links, groups, words }, id, { order = { id: 'near', way: 0 } } = {}) {
  const by = new Map(points.map(p => [p.id, p])), p = by.get(id), group = groups.find(g => g.id === p.group), roleOf = q => groups.find(g => g.id === q.group).role;
  const near = links.filter(l => l[0] === id || l[1] === id).map(([a, b, weight, word]) => ({ point: by.get(a === id ? b : a), weight, word })).filter(n => n.point);
  near.sort((a, b) => order.id === 'name' ? a.point.name.localeCompare(b.point.name) : b.weight - a.weight);
  if (order.way) near.reverse();
  return { id, kind: group.name, role: group.role, name: p.name, line: `${words.states[p.state][0].toUpperCase()}${words.states[p.state].slice(1)}. ${p.size} this year, ${near.length} ${near.length === 1 ? 'thing' : 'things'} near it.`, near: near.map(n => ({ id: n.point.id, name: n.point.name, role: roleOf(n.point) })), actions: [{ id: 'keep', name: 'Keep' }, { id: 'note', name: 'Note' }, { id: 'next', name: 'Next' }] };
}
/** The sections of the rail for such a world. */
export const sectionsOf = ({ points, groups, words }) => [
  { id: 'groups', name: 'Groups', items: groups.map(g => ({ ...g, count: points.filter(p => p.group === g.id).length })) },
  { id: 'states', name: 'State', items: Object.entries(words.states).map(([id, name]) => ({ id, name: `${name[0].toUpperCase()}${name.slice(1)}`, state: id, count: points.filter(p => p.state === id).length })) },
  { id: 'order', name: 'Order', kind: 'order', items: [{ id: 'near', name: 'Nearness', ways: ['near first', 'far first'] }, { id: 'name', name: 'Name', ways: ['A to Z', 'Z to A'] }] },
];
