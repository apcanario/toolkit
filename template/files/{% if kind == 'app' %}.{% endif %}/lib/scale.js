// Scale: from the numbers of a table to places on a line. What each chart shares, and a plan with bars over time too. No part of its own, no page: ui/take.py brings it with each of them.
// A number goes in and a number comes out; only numbersOf() reads the table, and it writes nothing.

const PLAIN = /^[-−+]?(\d+(\.\d*)?|\.\d+)$/, NICE = [1, 2, 5, 10];
const clean = n => +n.toPrecision(12); // 0.1 + 0.2 is 0.3 on an axis

/** The number of a cell: native `<data value>`, or `data-value` as in the part table, or its text when that is a plain number, as 1204.5. Null: there is none. A text with digits that is no plain number ("1,204") has two ways to be read, so it is a fault of the app, and is said. */
export function numberOf(cell) {
  const given = cell?.querySelector('data')?.getAttribute('value') ?? cell?.dataset.value, text = (given ?? cell?.textContent ?? '').trim();
  if (PLAIN.test(text)) return Number(text.replace('−', '-'));
  if (/\d/.test(text)) console.error(`toolkit parts: "${text}" in a table of a chart is no plain number. Write <data value="1204.5">1,204.50</data>`, cell);
  return null;
}
/** The table as it is: { lines: [{ name, main }], rows: [{ name, short, at, along, cells: [{ value, text }], el }], along, counts, own, lost }. A line is a column, but for one with data-kind="along" on its head: it says where each row stands, and `row.along` is its text. `counts`: the places of the rows are numbers, and `along` says of what, or ''. `own`: they have a column of their own. `lost`: so many rows have no number there, so no place, and are not in `rows`; with `every` they stay, and all rows are equally far apart, in the order of the table. `most`: more lines than that cannot be told apart, so the rest stands in the table alone. The rows come in the order of `at`: the time or the number of the row, and with none its number in the table. */
export function numbersOf(table, most = Infinity, every = false) {
  const words = el => el.textContent.trim().replace(/\s+/g, ' ');
  const [first, ...heads] = table?.tHead?.rows[0]?.cells ?? [], own = heads.findIndex(h => h.dataset.kind === 'along'), all = heads.filter((_, i) => i !== own), loud = Math.max(0, all.findIndex(h => h.dataset.kind === 'main')), main = Math.min(loud, most - 1);
  // which columns: the first ones, and the main one always
  const columns = all.slice(0, most).map((_, i) => i === main ? loud : i);
  if (all.length > most) console.error(`toolkit parts: a chart draws ${most} lines and not more. The others are in its table alone`, table);
  const lines = columns.map((c, i) => ({ name: words(all[c]), main: i === main }));
  let rows = [...table?.tBodies ?? []].flatMap(b => [...b.rows]).filter(r => !r.hidden && r.cells.length > 1).map(el => {
    const [head, ...rest] = el.cells, cells = rest.filter((_, i) => i !== own), place = own < 0 ? undefined : rest[own], time = head.querySelector('time')?.getAttribute('datetime'), n = head.querySelector('data')?.getAttribute('value');
    return { name: words(head), short: head.getAttribute('abbr') || words(head), at: own >= 0 ? numberOf(place) ?? NaN : time ? Date.parse(time) : n ? Number(n) : NaN, along: place ? words(place) : '', time: own < 0 && !!time, el, cells: columns.map(c => ({ value: numberOf(cells[c]), text: cells[c] ? words(cells[c]) : '' })) };
  });
  const many = rows.length; if (own >= 0 && !every) rows = rows.filter(r => Number.isFinite(r.at));
  const by = rows.length > 0 && rows.every(r => Number.isFinite(r.at) && !r.time) ? own < 0 ? first : heads[own] : null;
  // one row with no time: then all of them stand equally far from each other
  if (rows.some(r => !Number.isFinite(r.at))) rows.forEach((r, i) => { r.at = i; }); else rows.sort((a, b) => a.at - b.at);
  return { lines, rows, along: by ? words(by) : '', counts: !!by, own: own >= 0, lost: many - rows.length };
}

/** 1, 2 or 5 with noughts: the smallest of these that is not under `rough`. */
const nice = rough => { const ten = 10 ** Math.floor(Math.log10(rough)); return clean(ten * NICE.find(n => n * ten >= rough * (1 - 1e-9))); };
/** An axis for these numbers: { from, to, step, ticks }, with about `many` steps. It begins at 0, or goes through it. Only where all numbers are so near to each other that 0 would make one flat line of them (their span is under a third of the largest) it begins later, and `from` is over 0: the chart must say so. `least`: the app says where it begins. */
export function scaleOf(values, { many = 4, least = NaN } = {}) {
  const low = Math.min(...values), high = Math.max(...values), whole = values.every(Number.isInteger);
  if (!values.length) return { from: 0, to: 1, step: 1, ticks: [0, 1] };
  const near = low > 0 && high > low && high - low < high / 3;
  let from = Number.isFinite(least) ? Math.min(least, low) : near ? low : Math.min(0, low), to = Math.max(high, low > 0 ? from : 0);
  if (to === from) to = from + 1;
  const step = Math.max(nice((to - from) / many), whole ? 1 : 0);
  from = clean(Math.floor(from / step + 1e-9) * step); to = clean(Math.ceil(to / step - 1e-9) * step);
  return { from, to, step, ticks: Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => clean(from + i * step)) };
}
/** From a number to its place: placeOf(0, 500, 200, 0)(250) is 100. */
export const placeOf = (from, to, a, b) => n => to === from ? (a + b) / 2 : a + (n - from) / (to - from) * (b - a);
/** The words of a tick, in the language of the page: with as many digits as the step needs, and short from 100,000 on where nothing is lost by it. */
export function wordsOf({ from, to, step }, lang) {
  const most = Math.max(Math.abs(from), Math.abs(to)), k = 1000 ** Math.floor(Math.log10(most) / 3), short = most >= 1e5 && step >= k / 100;
  let known; try { known = Intl.getCanonicalLocales(lang || [])[0]; } catch { known = undefined; } // a language that the browser cannot read: then its own
  const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9)), words = new Intl.NumberFormat(known, short ? { notation: 'compact', maximumFractionDigits: 2 } : { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return n => words.format(n);
}
/** Of labels that stand at `places` and are so wide, each how-manyth has room: 1 for all of them, 2 for each second one. `side`: the place of a label that would go out is moved in, up to here. */
export function everyOf(places, widths, side, gap = 12) {
  const begin = i => Math.max(0, Math.min(side - widths[i], places[i] - widths[i] / 2));
  for (let every = 1; every < places.length; every++) {
    let end = -Infinity, fits = true;
    for (let i = 0; i < places.length && fits; i += every) { fits = begin(i) >= end + gap; end = begin(i) + widths[i]; }
    if (fits) return every;
  }
  return Math.max(1, places.length);
}
/** Names that stand at these heights, moved as little as they must be so that each has `high` for itself between 0 and `most`. In the order that they came in. */
export function apart(heights, high, most) {
  const order = heights.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y || a.i - b.i), half = high / 2;
  order.forEach((one, n) => { one.y = Math.max(one.y, n ? order[n - 1].y + high : half); });
  for (let n = order.length - 1; n >= 0; n--) order[n].y = Math.min(order[n].y, n === order.length - 1 ? most - half : order[n + 1].y - high);
  return order.sort((a, b) => a.i - b.i).map(one => one.y);
}
/** The number of the place that is nearest to x. */
export const nearest = (places, x) => places.reduce((best, at, i) => Math.abs(at - x) < Math.abs(places[best] - x) ? i : best, 0);
