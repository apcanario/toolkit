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
