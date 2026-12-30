// Chart: the numbers of a table as a picture. The table stands in the part, and it is the only place of the numbers: so the two cannot say different things.
// The library draws the axes and the lines, bars or points, says over the plot what stands at one place, and goes from place to place by mouse, finger and key. With no script the table is there. The rule: parts/chart.json.
// A new kind of chart is a function in KINDS: it gets the frame and draws its marks. Table, scale, axes, words and keys are there already (docs/plans/ar-18/README.md, AR-18.43).
import { define, isControlled, named, partOf, send, set } from './core.js';
import { apart, everyOf, nearest, numbersOf, placeOf, scaleOf, wordsOf } from './scale.js';
import { hideIt, say } from './said.js';

const PART = 'chart', SVG = 'http://www.w3.org/2000/svg', WAIT = 400, BESIDE = 560, TICK = 52, EDGE = 7, AIR = 8, POINT = 14, SLIDE = 6, MOST = 10, TAKEN = 34; // ms before "on its way" is said; px: from this width on the names stand at the ends; between two lines of the axis; from the axis to the first point; between a word and a line; so much room for each row, and each has its point; a finger that went so far to the side goes along, and does not scroll; no axis has more steps; of the height of the plot so much is not the scale, until the words were measured
const THICK = 44, FLAT = 16, FLATS = 12, ROOMY = .72, BETWEEN = 2, SIDE = .4, NAME = 4, TWICE = 4, ALONE = 1.25; // px: no standing bar is wider; a lying bar alone, and one of some; a row of standing bars takes this part of its room; between two bars of one row; names of rows stand beside lying bars up to this part of the width, and over them when they are longer; from such a name to its bar; so many rows at one place make their point larger, and more do not; a point with no line is so much larger than one on a line
const views = new WeakMap(), viewOf = el => { if (!views.has(el)) views.set(el, { was: '', data: null, places: [], rest: true, row: null, near: true, late: false, words: false, hover: null, down: null, plot: null, told: '', first: true, rtl: false, key: null, keyed: '', taken: TAKEN }); return views.get(el); };
const make = (name, on = {}, ...inside) => { const el = document.createElement(name); for (const [k, v] of Object.entries(on)) el.setAttribute(k, v); el.append(...inside); return el; };
const mark = (name, on = {}, ...inside) => { const el = document.createElementNS(SVG, name); for (const [k, v] of Object.entries(on)) el.setAttribute(k, v); el.append(...inside); return el; };

/** The form of a point, one for each line: a circle, a square, a triangle, a square on its corner. All of about the same size, round 0 0. */
const FORMS = ['M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z', 'M-3.500 -3.500h7v7h-7z', 'M0 -4.700L4.700 3.700H-4.700z', 'M0 -5L5 0L0 5L-5 0z'];
const whichOf = (i, line) => ({ 'data-line': i % FORMS.length + 1, ...line.main && { 'data-main': '' } });
const pointOf = (i, line, x, y, large = 1) => mark('path', { 'data-el': 'point', ...whichOf(i, line), d: FORMS[i % FORMS.length], transform: `translate(${x} ${y})${large === 1 ? '' : ` scale(${large})`}` });

/** How a bar is filled, one way for each line, so nobody needs the colour: level lines, nothing, slanting lines, points. The main one is full. All of it is lines in the box l t r b, so no id and no colour is written here. */
const FILLS = [
  (l, t, r, b) => { let d = ''; for (let y = b - Math.min(4, (b - t) / 2); y > t + 1; y -= 4) d += `M${l} ${y.toFixed(1)}H${r}`; return d; },
  () => '',
  (l, t, r, b) => { let d = ''; for (let c = 6; c < r - l + b - t; c += 6) d += `M${Math.min(l + c, r).toFixed(1)} ${(b - Math.max(0, c - (r - l))).toFixed(1)}L${(l + Math.max(0, c - (b - t))).toFixed(1)} ${Math.max(b - c, t).toFixed(1)}`; return d; },
  (l, t, r, b) => { let d = ''; const many = Math.max(1, Math.floor((r - l - 2) / 5)), left = (l + r) / 2 - (many - 1) * 2.5; for (let y = b - Math.min(4, (b - t) / 2); y > t + 1; y -= 5) for (let k = 0; k < many; k++) d += `M${(left + k * 5).toFixed(1)} ${y.toFixed(1)}h0`; return d; },
];
const barOf = (i, line, [x0, y0], [x1, y1]) => {
  const [l, r] = [Math.min(x0, x1), Math.max(x0, x1)], [t, b] = [Math.min(y0, y1), Math.max(y0, y1)], fill = line.main ? '' : FILLS[i % FILLS.length](l, t, r, b), at = n => n.toFixed(1);
  return [mark('path', { 'data-el': 'bar', ...whichOf(i, line), d: `M${at(x0)} ${at(y0)}H${at(x1)}V${at(y1)}H${at(x0)}z` }), ...fill ? [mark('path', { 'data-el': i % FILLS.length === 3 ? 'dots' : 'hatch', ...whichOf(i, line), d: fill })] : []];
};
/** Has the table more columns than are drawn? */
const isCut = (el, lines) => (named(el, 'table').tHead?.rows[0]?.querySelectorAll('th:not(:first-child, [data-kind="along"])').length ?? 0) > lines.length;
const isBars = el => el.dataset.kind === 'bars', isPoints = el => el.dataset.kind === 'points', isPile = el => isBars(el) && el.hasAttribute('data-pile'), lies = el => isBars(el) && el.hasAttribute('data-lying');
/** What the scale must reach: each number, or in a pile what goes up from 0 in one row, and what goes down. */
const reachOf = (el, rows) => rows.flatMap(({ cells }) => { const all = cells.map(c => c.value).filter(n => n !== null); return isPile(el) && all.length ? [all.filter(n => n > 0), all.filter(n => n < 0)].map(some => some.reduce((a, b) => a + b, 0)) : all; });

/** Where the row that a person went to is now. By its tr and its name, for two rows can have one name, and an app can use its tr again for another row; then by its name and its place, by its name, and by its tr. -1: gone. */
const rowOf = (v, rows) => { const is = [r => r.el === v.row?.el && r.name === v.row.name, r => r.name === v.row?.name && r.at === v.row.at, r => r.name === v.row?.name, r => r.el === v.row?.el]; for (const one of is) { const n = rows.findIndex(one); if (n >= 0) return n; } return -1; };
/** How many steps an axis has that is so high. */
const stepsOf = room => Math.max(2, Math.min(MOST, Math.floor(room / TICK)));
/** The language of the numbers, also in a shadow root. */
const langOf = el => el.closest('[lang]')?.lang || document.documentElement.lang;
/** The size of a word in the units of the layout, also in a box that is growing as it opens. With no style sheet yet a span has no width of its own.
    After each new thing in the page the browser works out styles and layout again to answer this, 15 to 30 ms on a slow phone. So all words are put there first, then all are measured, and nothing is written in between. */
const size = e => { const s = getComputedStyle(e); return [parseFloat(s.width) || e.offsetWidth, parseFloat(s.height) || e.offsetHeight]; };
/** Each draws its marks in frame.svg. frame: { lines, rows, x(row number), y(value), points: is there room for a point at each place }. For bars, that stand or lie: { room(row number): from where to where its bars can stand, at(place along the rows, value): [x, y], out: a small step away from 0, pile }. */
const KINDS = {
  lines({ svg, lines, rows, x, y, points }) {
    // the main one last, so it lies on top
    for (const i of lines.map((_, n) => n).sort((a, b) => lines[a].main - lines[b].main)) {
      const has = n => rows[n]?.cells[i].value != null, at = n => [x(n), y(rows[n].cells[i].value)].map(p => p.toFixed(1)).join(' ');
      // where a number is not there the line ends, and begins again after it
      const d = rows.map((_, n) => has(n) ? `${has(n - 1) ? 'L' : 'M'}${at(n)}` : '').join('');
      if (d) svg.append(mark('path', { 'data-el': 'line', ...whichOf(i, lines[i]), d }));
      // one that stands alone between two gaps is no line: its point is always there
      rows.forEach((r, n) => { if (has(n) && (points || !has(n - 1) && !has(n + 1))) svg.append(pointOf(i, lines[i], x(n), y(r.cells[i].value))); });
    }
  },
  points({ svg, lines, rows, x, y }) {
    // the main one first: the others are open forms, so one sees what lies under them
    for (const i of lines.map((_, n) => n).sort((a, b) => lines[b].main - lines[a].main)) {
      const there = new Map();
      rows.forEach((r, n) => { const v = r.cells[i].value; if (v === null) return; const key = `${Math.round(x(n))} ${Math.round(y(v))}`, one = there.get(key); if (one) one.many++; else there.set(key, { n, v, many: 1 }); });
      // two rows at one place would look as one: the ground of the point is as large as there are rows
      for (const { n, v, many } of there.values()) svg.append(pointOf(i, lines[i], x(n), +y(v).toFixed(1), +(ALONE * Math.sqrt(Math.min(many, TWICE))).toFixed(2)));
    }
  },
  bars({ svg, lines, rows, room, at, out, pile, cut }) {
    const one = pile ? 1 : lines.length, order = lines.map((_, i) => i); // in a pile the main one stands on the ground, where one can compare it
    if (pile) order.sort((a, b) => lines[b].main - lines[a].main);
    const level = (name, i, a, b, n, [right, down] = [0, 0]) => { const [[x0, y0], [x1, y1]] = [at(a, n), at(b, n)]; svg.append(mark('path', { 'data-el': name, ...i !== null && whichOf(i, lines[i]), d: `M${(x0 + right).toFixed(1)} ${(y0 + down).toFixed(1)}L${(x1 + right).toFixed(1)} ${(y1 + down).toFixed(1)}` })); };
    rows.forEach((row, n) => {
      const [begin, end] = room(n), thick = (end - begin) / one, gap = one > 1 && thick > 4 * BETWEEN ? BETWEEN : 0, value = i => row.cells[i].value, there = order.filter(i => value(i) !== null);
      let up = 0, down = 0;
      // no number: nothing stands there. 0 is a number, and a line on the ground
      for (const i of there) {
        const k = pile ? 0 : i, a = begin + k * thick, b = a + thick - gap, v = value(i), from = !pile ? 0 : v < 0 ? down : up;
        if (v) svg.append(...barOf(i, lines[i], at(a, from), at(b, from + v))); else if (!pile || there.every(o => !value(o)) && i === there[0]) level('zero', i, a, b, 0);
        if (v < 0) down = from + v; else up = from + v;
      }
      // a pile that lacks a number, or a column that is not drawn, is not the whole: a broken line stands over it
      if (pile && there.length && (there.length < lines.length || cut)) level('lack', null, begin, end, up || down, !up && down ? out.map(p => -p) : out);
    });
  },
};

/** The row that is read now: under the mouse, or the one that a person went to, or the last one. */
const atOf = (el, v) => v.hover ?? Math.min(+named(el, 'hand').value, v.data.rows.length - 1);
/** What stands at one place: the words over the plot, the line in it, and what a screen reader hears of the hand. */
function read(el) {
  const v = viewOf(el), { lines, rows } = v.data, hand = named(el, 'hand'), key = named(el, 'key'), n = atOf(el, v), none = key.dataset.none ?? '–', words = (row, i) => row.cells[i].text || none;
  const put = (at, text) => { if (at && at.textContent !== text) at.textContent = text; };
  put(named(el, 'at'), rows[n].name);
  // where the row stands along the foot, when that is a number in a column of its own
  const own = named(key, 'place'); if (own) put(named(own, 'value'), rows[n].along || none);
  [...key.children].filter(li => li !== own).forEach((li, i) => put(named(li, 'value'), words(rows[n], i)));
  const row = rows[Math.min(+hand.value, rows.length - 1)];
  set(hand, 'aria-valuetext', `${row.name}. ${v.data.own ? `${v.data.along && `${v.data.along}: `}${row.along || none}, ` : ''}${lines.map((l, i) => `${l.name}: ${words(row, i)}`).join(', ')}`);
  const cross = named(el, 'cross'), shown = v.hover !== null || !v.rest || hand === el.getRootNode().activeElement;
  if (!cross) return;
  if (cross.dataset.at !== `${n}`) {
    cross.dataset.at = n;
    const { x, y, top, foot, around } = v.frame;
    if (around) { const [l, t, r, b] = around(n); cross.replaceChildren(mark('path', { d: `M${l} ${t}H${r}V${b}H${l}z` })); }
    else cross.replaceChildren(mark('path', { d: `M${x(n)} ${top}V${foot}` }), ...lines.flatMap((l, i) => rows[n].cells[i].value == null ? [] : [pointOf(i, l, x(n), y(rows[n].cells[i].value), isPoints(el) ? 1.5 * ALONE : 1.5)]));
  }
  if (shown !== cross.hasAttribute('data-shown')) cross.toggleAttribute('data-shown', shown);
}
/** A new picture in the place of the old one: its words. The svg comes to them with putIn(), when all is drawn in it: a mark that goes into the page by itself makes the browser ask all that is round it about each `:has()`. */
const lay = (el, ...inside) => { const layer = make('div', { 'data-el': 'frame', 'aria-hidden': 'true' }, ...inside); named(el, 'frame')?.remove(); named(el, 'plot').prepend(layer); return layer; }, putIn = ({ svg, layer }) => layer.prepend(svg);
/** The scale along the foot: as many steps as have room for their words. `ends` gives where it begins and ends, for the widths of its words; `side`: no word goes further. */
function scaleAlong(values, { text, layer, least, room, ends, side, lang }) {
  for (let many = stepsOf(room); ; many--) {
    const scale = scaleOf(values, { many, least }), tell = wordsOf(scale, lang), ticks = scale.ticks.map(n => text(tell(n))); layer.append(...ticks);
    const sizes = ticks.map(size), widths = sizes.map(s => s[0]), [start, end] = ends(widths), x = placeOf(scale.from, scale.to, start, end);
    if (many <= 1 || everyOf(scale.ticks.map(x), widths, side) === 1) return { scale, tell, ticks, sizes, x, end };
    ticks.forEach(t => t.remove());
  }
}
/** Lying bars: a row under the other, each as high as it needs, so a long name has room: beside its bars, or over them. The scale lies under them. */
function flat(el, v, wide) {
  const plot = named(el, 'plot'), { lines, rows } = v.data, { rtl } = v, turn = x => rtl ? wide - x : x, text = (name, words) => make('span', { 'data-el': name }, words), pile = isPile(el);
  const names = rows.map(r => text('day', r.name)), svg = mark('svg', { width: wide }), layer = lay(el, ...names);
  const own = names.map(size), want = Math.ceil(Math.max(...own.map(s => s[0]))), beside = want <= wide * SIDE;
  if (!beside) for (const n of names) { n.dataset.wraps = ''; n.style.width = `${wide}px`; }
  const values = reachOf(el, rows), start = beside ? want + 2 * AIR : 0;
  const { scale, tell, ticks, sizes: tickSizes, x, end } = scaleAlong(values, { text: words => text('tick', words), layer, least: 0, room: wide - start, ends: widths => [start, wide - Math.ceil(Math.max(EDGE, widths.at(-1) / 2))], side: wide, lang: langOf(el) });
  const tall = (beside ? own : names.map(size)).map(s => s[1]); // names that go over their bars take some lines: measured together with the scale
  const thick = pile || lines.length === 1 ? FLAT : FLATS * lines.length, spans = []; let foot = 0;
  names.forEach((name, i) => {
    const high = beside ? Math.max(tall[i], thick) : tall[i] + NAME + thick, top = foot + AIR, from = beside ? top + (high - thick) / 2 : top + tall[i] + NAME;
    name.style.top = `${(beside ? top + (high - tall[i]) / 2 : top).toFixed(1)}px`; name.style.left = `${beside && rtl ? wide - own[i][0] : 0}px`;
    spans.push([from, from + thick]); foot = top + high + AIR;
  });
  scale.ticks.forEach((n, i) => {
    const at = turn(Math.round(x(n)) + (n ? .5 : 0)), [w] = tickSizes[i], left = Math.max(0, Math.min(wide - w, x(n) - w / 2));
    ticks[i].style.left = `${(rtl ? wide - left - w : left).toFixed(1)}px`; ticks[i].style.top = `${foot + AIR}px`;
    // beside a name the line goes through; under a name it would go through the words
    svg.append(mark('path', { 'data-el': n ? 'grid' : 'base', d: beside ? `M${at} 0V${foot}` : spans.map(([a, b]) => `M${at} ${a - NAME}V${b + NAME}`).join('') }));
  });
  const high = Math.ceil(foot + AIR + tickSizes[0][1]); svg.setAttribute('height', high); plot.style.setProperty('--chart-rows', `${high}px`);
  v.places = spans.map(([a, b], i) => beside ? (a + b) / 2 : (a - NAME - tall[i] + b) / 2);
  const l = turn(rtl ? end : start), r = turn(rtl ? start : end);
  v.frame = { svg, layer, lines, rows, scale, tell, pile, cut: isCut(el, lines), room: n => spans[n], at: (along, value) => [turn(x(value)), along], out: [rtl ? -5 : 5, 0], around: n => [l, spans[n][0] - NAME, r, spans[n][1] + NAME] };
  svg.append(mark('g', { 'data-el': 'cross' })); KINDS.bars(v.frame);
  Object.assign(named(el, 'hand').style, { left: `${l}px`, top: '0px', width: `${r - l}px`, height: `${foot}px` });
}
/** The axes, their words and the marks. All words are measured first, and then each has its place. */
function frame(el, v, wide, high) {
  if (lies(el)) flat(el, v, wide); else stand(el, v, wide, high);
  putIn(v.frame);
  const lost = named(el, 'lost'), many = v.data.lost; if (many && !lost) console.error(`toolkit parts: ${many} rows of a chart have no number that says where they stand, so they are not drawn, and nothing says so. Write <span data-el="lost" data-text=". Not drawn: {n}" hidden></span> beside its unit`, el);
  if (lost) { hideIt(lost, !many); const words = many ? (lost.dataset.text ?? '').replace('{n}', many) : ''; if (lost.textContent !== words) lost.textContent = words; }
  const from = named(el, 'from'); if (from) { const { scale, tell } = v.frame, says = scale.from > 0; hideIt(from, !says); const words = says ? (from.dataset.text ?? '').replace('{n}', tell(scale.from)) : ''; if (from.textContent !== words) from.textContent = words; }
}
function stand(el, v, wide, high) {
  const plot = named(el, 'plot'), { lines, rows } = v.data, { rtl } = v, text = (name, words, more) => make('span', { 'data-el': name, ...more }, words);
  const bars = isBars(el), dots = isPoints(el), counts = dots && v.data.counts, values = reachOf(el, rows), least = parseFloat(el.dataset.from);
  const ends = lines.map((_, i) => rows.at(-1).cells[i].value), names = !bars && !dots && wide >= BESIDE && lines.length > 1 ? lines.map((l, i) => ends[i] === null ? null : text('name', l.name)) : [];
  let days = counts ? [] : rows.map(r => text('day', r.short)); const title = counts && v.data.along ? text('along', v.data.along, { style: `max-width: ${wide}px` }) : null, svg = mark('svg', { width: wide, height: high });
  // how many steps the scale has is a matter of how high the words are. So it is made with what they took the last time, and measured with them; only when that was wrong it is made again
  const axisOf = many => { const scale = scaleOf(values, { many, least: bars ? 0 : least }), tell = wordsOf(scale, langOf(el)); return { many, scale, tell, ticks: scale.ticks.map(n => text('tick', tell(n))) }; }; let axis = axisOf(stepsOf(high - v.taken));
  const zero = title && text('day', '0'), layer = lay(el, ...days, ...title ? [title] : [], ...names.filter(Boolean), ...axis.ticks, ...zero ? [zero] : []);
  let sizes = days.map(size), tickSizes = axis.ticks.map(size); const line = zero ? size(zero)[1] : Math.max(0, ...sizes.map(s => s[1])), under = title ? size(title) : [0, 0], nameSizes = names.map(n => n ? size(n) : [0, 0]); zero?.remove();
  const top = Math.ceil(line / 2), foot = Math.floor(high - line - AIR - (title ? under[1] + AIR / 2 : 0)) - .5;
  v.taken = high - (foot - top);
  if (stepsOf(foot - top) !== axis.many) { axis.ticks.forEach(t => t.remove()); axis = axisOf(stepsOf(foot - top)); layer.append(...axis.ticks); tickSizes = axis.ticks.map(size); }
  const { scale, tell, ticks } = axis, start = Math.ceil(Math.max(...tickSizes.map(s => s[0]))) + AIR, wanted = Math.max(0, ...nameSizes.map(s => s[0])), beside = wanted > 0 && wanted < wide / 4, end = wide - (beside ? Math.ceil(wanted) + EDGE + AIR : 0);
  if (!beside) for (const n of names) n?.remove();
  // all is counted from where the page begins, and turned round at the end
  const feet = counts ? scaleAlong(rows.map(r => r.at), { text: words => text('day', words), layer, least: Math.min(...rows.map(r => r.at)), room: end - start, ends: widths => [Math.max(EDGE, widths[0] / 2), end - start - Math.max(EDGE, widths.at(-1) / 2)], side: end - start, lang: langOf(el) }) : null; if (feet) { days = feet.ticks; sizes = feet.sizes; }
  const turn = x => rtl ? wide - x : x, x = feet ? n => start + feet.x(n) : placeOf(rows[0].at, rows.at(-1).at, start + EDGE, end - EDGE), each = (end - start) / rows.length, y = placeOf(scale.from, scale.to, foot, top), places = rows.map((r, n) => +turn(bars ? start + each * (n + .5) : x(r.at)).toFixed(1)); // a bar is of a thing or a whole month: each has the same room
  const put = (e, left, up) => { e.style.left = `${left.toFixed(1)}px`; e.style.top = `${up.toFixed(1)}px`; };
  scale.ticks.forEach((n, i) => {
    const [w, h] = tickSizes[i], at = Math.round(y(n)) + (n === scale.from ? 0 : .5), base = n === 0 || n === scale.from && !bars;
    put(ticks[i], rtl ? wide - start + AIR : start - AIR - w, at - h / 2);
    svg.append(mark('path', { 'data-el': base ? 'base' : 'grid', ...n === scale.from && n > 0 && { 'data-broken': '' }, d: `M${turn(start)} ${at}H${turn(end)}` }));
  });
  // how far each place is from the axis: so the words of a page from right to left are laid out as the others
  const marks = feet ? feet.scale.ticks.map(n => turn(x(n))) : places, far = marks.map(p => turn(p) - start), room = end - start, widths = sizes.map(s => Math.min(s[0], room)), every = everyOf(far, widths, room);
  days.forEach((day, i) => {
    if (i % every) return day.remove();
    // a name that is longer than the plot: all of it stands over the plot when it is read
    if (sizes[i][0] > room) day.style.maxWidth = `${room}px`;
    const left = start + Math.max(0, Math.min(room - widths[i], far[i] - widths[i] / 2));
    put(day, rtl ? wide - left - widths[i] : left, foot + AIR);
    if (feet) svg.append(mark('path', { 'data-el': 'grid', 'data-along': '', d: `M${Math.round(marks[i]) + .5} ${top}V${foot}` }));
    if (!bars) svg.append(mark('path', { 'data-el': 'notch', d: `M${marks[i]} ${foot}v5` }));
  });
  if (title) put(title, rtl ? wide - end : end - under[0], foot + AIR + line + AIR / 2);
  if (beside) {
    const there = names.flatMap((n, i) => n ? [i] : []), tall = nameSizes[there[0]][1], heights = there.map(i => y(ends[i])), moved = apart(heights, tall, foot + tall / 2);
    there.forEach((i, k) => {
      put(names[i], rtl ? wide - end - EDGE / 2 - nameSizes[i][0] : end + EDGE / 2, moved[k] - tall / 2);
      if (Math.abs(moved[k] - heights[k]) > 3) svg.append(mark('path', { 'data-el': 'lead', d: `M${turn(end - EDGE + 6)} ${heights[k].toFixed(1)}L${turn(end + EDGE / 2 - 2)} ${moved[k].toFixed(1)}` }));
    });
  }
  v.frame = { svg, layer, lines, rows, scale, tell, x: n => places[n], y, top, foot, points: (end - start) / rows.length >= POINT }; v.places = places;
  // points stand anywhere in the plot: a mouse finds the one that is nearest, and not only the nearest row
  v.spots = dots ? rows.flatMap((r, n) => r.cells.flatMap(c => c.value === null ? [] : [[n, places[n], y(c.value)]])) : null;
  if (bars) {
    const pile = isPile(el), half = Math.min(each * ROOMY, THICK * (pile ? 1 : lines.length)) / 2, middle = n => start + each * (n + .5);
    Object.assign(v.frame, { pile, cut: isCut(el, lines), room: n => [middle(n) - half, middle(n) + half], at: (along, value) => [turn(along), y(value)], out: [0, -5], around: n => [Math.round(places[n] - each / 2) + .5, top, Math.round(places[n] + each / 2) - .5, foot] });
  }
  const cross = mark('g', { 'data-el': 'cross' }); if (bars) svg.append(cross); // behind the bars, and over the lines
  (KINDS[el.dataset.kind] ?? KINDS.lines)(v.frame);
  if (!bars) svg.append(cross);
  const hand = named(el, 'hand'); Object.assign(hand.style, { left: `${turn(rtl ? end : start)}px`, top: `${top}px`, width: `${end - start}px`, height: `${foot - top}px` });
}
/** The name and the number of each line, with the piece of line, the bar or the point that it is drawn with. */
function keys(el, { lines, rows, own, along }) {
  const key = named(el, 'key'), sign = isBars(el) ? (l, i) => mark('svg', { width: 18, height: 14, 'aria-hidden': 'true' }, ...barOf(i, l, [1, 13], [17, 1])) : isPoints(el) ? (l, i) => mark('svg', { width: 14, height: 12, 'aria-hidden': 'true' }, pointOf(i, l, 7, 6, ALONE)) : (l, i) => mark('svg', { width: 28, height: 12, 'aria-hidden': 'true' }, mark('path', { 'data-el': 'line', ...whichOf(i, l), d: 'M0 6H28' }), pointOf(i, l, 14, 6));
  key.style.setProperty('--wide', Math.max(...rows.flatMap(r => r.cells.map(c => c.text.length)), rows.some(r => r.cells.some(c => !c.text)) ? (key.dataset.none ?? '–').length : 0));
  key.replaceChildren(...own ? [make('li', { 'data-el': 'place' }, make('span', { 'data-el': 'of' }, along), ' ', make('b', { 'data-el': 'value' }))] : [], ...lines.map((l, i) => make('li', { 'data-el': 'one' }, sign(l, i), make('span', { 'data-el': 'of' }, l.name), ' ', make('b', { 'data-el': 'value' }))));
}
/** How large a word of the axis is: another when the face comes late, and when the theme or the size of the page changes. Then all words have other places. */
const letterOf = el => { const tick = named(el, 'tick'); return tick ? size(tick).join() : ''; };
/** A table that is wider or higher than its box is a stop of the keyboard, or no key reaches the rest. Not asked while the table is closed: the browser would lay all of it out for the answer. It is asked when it opens (toggle). */
function reach(el) { const box = named(el, 'scroll'); if (!box || box.closest('details:not([open])') || !box.clientWidth) return; if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) { if (!box.hasAttribute('tabindex')) box.tabIndex = 0; } else if (box.getAttribute('tabindex') === '0') box.removeAttribute('tabindex'); }

function draw(el) {
  const v = viewOf(el), stage = named(el, 'stage'), plot = named(el, 'plot'), hand = named(el, 'hand'), numbers = named(el, 'numbers'), key = named(el, 'key');
  if (!plot || !hand || !key) return;
  const data = numbersOf(named(el, 'table'), FORMS.length, isBars(el)), empty = !data.rows.some(r => r.cells.some(c => c.value !== null));
  say(el, WAIT);
  // words where numbers should be are not "no numbers": then there is no picture, and the table stays there
  const bare = empty && !data.rows.some(r => [...r.el.cells].slice(1).some(c => c.textContent.trim())) && !data.lost;
  hideIt(stage, empty); if (numbers) hideIt(numbers, bare); hideIt(named(el, 'none'), !bare || ['work', 'failed'].includes(el.dataset.is));
  // the table is open in the markup, for a page with no script; now the picture is there. After that it is the person's
  const words = empty && !bare;
  if (words && !v.words && numbers) numbers.open = v.first = true;
  v.words = words;
  if (v.first && !empty) { v.first = false; if (numbers) numbers.open = numbers.hasAttribute('data-open'); }
  if (v.plot !== plot) { if (v.plot) { sizes.unobserve(v.plot); nears.unobserve(v.plot); } v.plot = plot; v.near = true; sizes.observe(plot); nears.observe(plot); }
  // to measure costs time: with the same numbers and far out of view it waits until a person comes near
  const told = JSON.stringify([data.lines, data.rows.map(r => [r.name, r.short, r.at, r.along, r.cells]), data.along, data.lost]);
  if (!v.near && !empty && told === v.told) { data.rows.forEach((r, i) => { v.data.rows[i].el = r.el; }); v.late = true; return; }
  v.late = false; reach(el);
  if (empty) { v.was = v.told = ''; return; }
  const lying = lies(el), wide = plot.clientWidth, high = lying ? 0 : plot.clientHeight, s = getComputedStyle(plot), was = JSON.stringify([told, wide, high, s.font, s.letterSpacing, s.direction, langOf(el), el.dataset.from, el.dataset.kind, lying, isPile(el), key.dataset.none]);
  if (!wide) return;
  if (was === v.was && named(el, 'frame') && letterOf(el) === v.letter) { data.rows.forEach((r, i) => { v.data.rows[i].el = r.el; }); return; } // the same table, and its tr can be new ones
  // a person stays at the row that they read, also when others came before it; at the end they stay at the end
  const last = data.rows.length - 1, same = v.rest ? -1 : rowOf(v, data.rows);
  Object.assign(v, { was, told, data, rtl: s.direction === 'rtl', hover: null });
  set(hand, 'min', 0); set(hand, 'max', last); hand.step = 1; if (lying) set(hand, 'aria-orientation', 'vertical'); else hand.removeAttribute('aria-orientation'); stay(v, hand, data.rows, same < 0 ? last : same);
  // the key has no measure in it: with the same table and other letters it stays, and the browser has nothing to lay out outside the plot
  const keyed = JSON.stringify([told, el.dataset.kind, key.dataset.none]);
  if (v.key !== key || v.keyed !== keyed || key.childElementCount !== data.lines.length + (data.own ? 1 : 0)) { keys(el, data); Object.assign(v, { key, keyed }); }
  frame(el, v, wide, high); read(el);
  v.letter = letterOf(el); sizes.observe(named(el, 'tick'));
}
/** The hand stands at row n from now on. The attribute goes with it, for a reset of a form round the chart brings that one back. */
function stay(v, hand, rows, n) { set(hand, 'value', n); hand.value = n; Object.assign(v, { rest: n === rows.length - 1, row: rows[n] }); }
/** Go to this row, from 0. Gives false when the app keeps the hand where it is. */
function go(el, n, by) {
  const v = viewOf(el), hand = named(el, 'hand'), { rows } = v.data, before = rows.indexOf(v.row);
  if (n === before) { hand.value = n; read(el); return true; }
  if (!send(el, { at: n + 1, item: rows[n].el, by })) { hand.value = v.data.rows.indexOf(v.row); read(el); return false; }
  // the app can have changed its table in its listener, and synced it
  const now = v.data.rows, there = now === rows ? n : rowOf({ row: rows[n] }, now);
  if (there >= 0) stay(v, hand, now, there);
  read(el);
  return true;
}
/** Bring the hand to this row of the table: for your own code, as for two charts that go together. It sends nothing. */
export function show(el, row) {
  if (isControlled(el)) draw(el);
  const v = viewOf(el), n = v.data?.rows.findIndex(r => r.el === row || r.name === row) ?? -1;
  if (n >= 0) { stay(v, named(el, 'hand'), v.data.rows, n); read(el); }
}

// near: in view, or less than half a window away
const nears = globalThis.IntersectionObserver && new IntersectionObserver(records => { for (const { target, isIntersecting } of records) { const el = target.closest(`[data-part="${PART}"]`), v = el && viewOf(el); if (!v || v.plot !== target) continue; v.near = isIntersecting; if (v.near && v.late && !isControlled(el)) draw(el); } }, { rootMargin: '50%' });
const waits = new Set();
let next = 0;
// in the next frame: a new size inside this answer would be a second one, and Safari says so as an error
const sizes = globalThis.ResizeObserver && new ResizeObserver(records => {
  for (const { target } of records) waits.add(target.closest(`[data-part="${PART}"]`));
  cancelAnimationFrame(next);
  next = requestAnimationFrame(() => { for (const el of waits) if (el?.isConnected) draw(el); waits.clear(); });
});

const STEPS = { ArrowDown: 1, ArrowUp: -1, PageDown: 2, PageUp: -2 };
const plotOf = e => { const el = partOf(e, PART), plot = el && e.target.closest('[data-el="plot"]'); return plot && viewOf(el).data ? el : null; };
const under = (el, e) => { const v = viewOf(el); const box = named(el, 'plot').getBoundingClientRect(); if (v.spots?.length) { const far = v.spots.map(([, x, y]) => Math.hypot(e.clientX - box.left - x, e.clientY - box.top - y)); return v.spots[far.indexOf(Math.min(...far))][0]; } return nearest(v.places, lies(el) ? e.clientY - box.top : e.clientX - box.left); };
define(PART, {
  sync: draw,
  gone(el) { const v = views.get(el); if (v?.plot) { sizes.unobserve(v.plot); nears.unobserve(v.plot); } views.delete(el); },
  on: {
    input(e) { const el = e.target.dataset?.el === 'hand' && partOf(e, PART); if (el) { viewOf(el).hover = null; go(el, +e.target.value, 'key'); } },
    keydown(e) {
      const el = partOf(e, PART), v = el && viewOf(el), step = STEPS[e.key];
      // rows that lie under each other: down is the next one, and not one less
      if (step && v?.data && lies(el) && e.target === named(el, 'hand') && !e.defaultPrevented) { e.preventDefault(); v.hover = null; const last = v.data.rows.length - 1; go(el, Math.max(0, Math.min(last, +e.target.value + Math.sign(step) * (step % 2 ? 1 : Math.max(1, Math.round(last / 10))))), 'key'); return; }
      if (e.key !== 'Escape' || !v?.data || e.defaultPrevented || e.target !== named(el, 'hand') || v.rest) return; // at rest Escape is that of the dialog round it
      e.preventDefault(); go(el, v.data.rows.length - 1, 'key');
    },
    focusin(e) { const el = plotOf(e); if (el) read(el); },
    focusout(e) { const el = plotOf(e); if (el) requestAnimationFrame(() => { if (el.isConnected && views.get(el)?.data) read(el); }); },
    pointermove(e) {
      const el = plotOf(e), v = el && viewOf(el);
      if (!el) return;
      if (e.pointerType === 'touch') { if (v.down && (v.down.goes ||= Math.abs(e.clientX - v.down.x) > SLIDE)) go(el, under(el, e), 'finger'); return; }
      const n = under(el, e); if (n !== v.hover) { v.hover = n; read(el); }
    },
    pointerout(e) { const el = plotOf(e), v = el && viewOf(el); if (v && v.hover !== null && !named(el, 'plot').contains(e.relatedTarget)) { v.hover = null; read(el); } },
    pointerdown(e) { const el = plotOf(e), v = el && viewOf(el); if (!el || e.button) return; v.down = { x: e.clientX, goes: false, same: !v.rest && v.data.rows[under(el, e)] === v.row }; },
    pointercancel(e) { const el = plotOf(e); if (el) viewOf(el).down = null; },
    // a press keeps the place, and a second one on it lets it go
    click(e) {
      const el = plotOf(e), v = el && viewOf(el);
      if (!v?.down) return;
      const { same } = v.down, n = under(el, e); v.down = null;
      named(el, 'hand').focus({ preventScroll: true, focusVisible: false }); // so the arrows go on from here
      go(el, same && v.data.rows[n] === v.row ? v.data.rows.length - 1 : n, e.pointerType === 'touch' ? 'finger' : 'mouse');
    },
    toggle(e) { const el = e.target.dataset?.el === 'numbers' && partOf(e, PART); if (el) reach(el); },
  },
});
