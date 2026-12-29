// Chart: the numbers of a table as a picture. The table stands in the part, and it is the only place of the numbers: so the two cannot say different things.
// The library draws the axes and the lines, says over the plot what stands at one place, and goes from place to place by mouse, finger and key. With no script the table is there. The rule: parts/chart.json.
// A new kind of chart is a function in KINDS: it gets the frame and draws its marks. Table, scale, axes, words and keys are there already (docs/plans/ar-18/README.md, AR-18.43).
import { define, isControlled, named, partOf, send, set } from './core.js';
import { apart, everyOf, nearest, numbersOf, placeOf, scaleOf, wordsOf } from './scale.js';
import { hideIt, say } from './said.js';

const PART = 'chart', SVG = 'http://www.w3.org/2000/svg', WAIT = 400, BESIDE = 560, TICK = 52, EDGE = 7, AIR = 8, POINT = 14, SLIDE = 6, MOST = 10; // ms before "on its way" is said; px: from this width on the names stand at the ends; between two lines of the axis; from the axis to the first point; between a word and a line; so much room for each row, and each has its point; a finger that went so far to the side goes along, and does not scroll; no axis has more steps
const views = new WeakMap(), viewOf = el => { if (!views.has(el)) views.set(el, { was: '', data: null, places: [], rest: true, row: null, near: true, late: false, words: false, hover: null, down: null, plot: null, told: '', first: true }); return views.get(el); };
const make = (name, on = {}, ...inside) => { const el = document.createElement(name); for (const [k, v] of Object.entries(on)) el.setAttribute(k, v); el.append(...inside); return el; };
const mark = (name, on = {}, ...inside) => { const el = document.createElementNS(SVG, name); for (const [k, v] of Object.entries(on)) el.setAttribute(k, v); el.append(...inside); return el; };
const isRtl = el => getComputedStyle(el).direction === 'rtl';

/** The form of a point, one for each line: a circle, a square, a triangle, a square on its corner. All of about the same size, round 0 0. */
const FORMS = ['M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z', 'M-3.500 -3.500h7v7h-7z', 'M0 -4.700L4.700 3.700H-4.700z', 'M0 -5L5 0L0 5L-5 0z'];
const whichOf = (i, line) => ({ 'data-line': i % FORMS.length + 1, ...line.main && { 'data-main': '' } });
const pointOf = (i, line, x, y, large = 1) => mark('path', { 'data-el': 'point', ...whichOf(i, line), d: FORMS[i % FORMS.length], transform: `translate(${x} ${y})${large === 1 ? '' : ` scale(${large})`}` });

/** Where the row that a person went to is now. By its tr and its name, for two rows can have one name, and an app can use its tr again for another row; then by its name and its place, by its name, and by its tr. -1: gone. */
const rowOf = (v, rows) => { const is = [r => r.el === v.row?.el && r.name === v.row.name, r => r.name === v.row?.name && r.at === v.row.at, r => r.name === v.row?.name, r => r.el === v.row?.el]; for (const one of is) { const n = rows.findIndex(one); if (n >= 0) return n; } return -1; };
/** The language of the numbers, also in a shadow root. */
const langOf = el => el.closest('[lang]')?.lang || document.documentElement.lang;
/** The size of a word in the units of the layout, also in a box that is growing as it opens. With no style sheet yet a span has no width of its own. */
const size = e => { const s = getComputedStyle(e); return [parseFloat(s.width) || e.offsetWidth, parseFloat(s.height) || e.offsetHeight]; };
/** Each draws its marks in frame.svg. frame: { lines, rows, x(row number), y(value), points: is there room for a point at each place }. */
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
};

/** The row that is read now: under the mouse, or the one that a person went to, or the last one. */
const atOf = (el, v) => v.hover ?? Math.min(+named(el, 'hand').value, v.data.rows.length - 1);
/** What stands at one place: the words over the plot, the line in it, and what a screen reader hears of the hand. */
function read(el) {
  const v = viewOf(el), { lines, rows } = v.data, hand = named(el, 'hand'), key = named(el, 'key'), n = atOf(el, v), none = key.dataset.none ?? '–', words = (row, i) => row.cells[i].text || none;
  const put = (at, text) => { if (at && at.textContent !== text) at.textContent = text; };
  put(named(el, 'at'), rows[n].name);
  [...key.children].forEach((li, i) => put(named(li, 'value'), words(rows[n], i)));
  const row = rows[Math.min(+hand.value, rows.length - 1)];
  set(hand, 'aria-valuetext', `${row.name}. ${lines.map((l, i) => `${l.name}: ${words(row, i)}`).join(', ')}`);
  const cross = named(el, 'cross'), shown = v.hover !== null || !v.rest || hand === el.getRootNode().activeElement;
  if (!cross) return;
  if (cross.dataset.at !== `${n}`) {
    cross.dataset.at = n;
    const { x, y, top, foot } = v.frame;
    cross.replaceChildren(mark('path', { d: `M${x(n)} ${top}V${foot}` }), ...lines.flatMap((l, i) => rows[n].cells[i].value == null ? [] : [pointOf(i, l, x(n), y(rows[n].cells[i].value), 1.5)]));
  }
  if (shown !== cross.hasAttribute('data-shown')) cross.toggleAttribute('data-shown', shown);
}
/** The axes, their words and the marks. All words are measured first, and then each has its place. */
function frame(el, v, wide, high) {
  const plot = named(el, 'plot'), { lines, rows } = v.data, rtl = isRtl(plot), text = (name, words, more) => make('span', { 'data-el': name, ...more }, words);
  const values = rows.flatMap(r => r.cells.map(c => c.value)).filter(n => n !== null), least = parseFloat(el.dataset.from);
  const ends = lines.map((_, i) => rows.at(-1).cells[i].value), names = wide >= BESIDE && lines.length > 1 ? lines.map((l, i) => ends[i] === null ? null : text('name', l.name)) : [];
  const days = rows.map(r => text('day', r.short)), svg = mark('svg', { width: wide, height: high }), layer = make('div', { 'data-el': 'frame', 'aria-hidden': 'true' }, svg, ...days, ...names.filter(Boolean));
  named(el, 'frame')?.remove(); plot.prepend(layer);
  const sizes = days.map(size), line = Math.max(...sizes.map(s => s[1])), top = Math.ceil(line / 2), foot = Math.floor(high - line - AIR) - .5;
  const scale = scaleOf(values, { many: Math.max(2, Math.min(MOST, Math.floor((foot - top) / TICK))), least }), tell = wordsOf(scale, langOf(el)), ticks = scale.ticks.map(n => text('tick', tell(n))); layer.append(...ticks);
  const start = Math.ceil(Math.max(...ticks.map(t => size(t)[0]))) + AIR, wanted = Math.max(0, ...names.map(n => n ? size(n)[0] : 0)), beside = wanted > 0 && wanted < wide / 4, end = wide - (beside ? Math.ceil(wanted) + EDGE + AIR : 0);
  if (!beside) for (const n of names) n?.remove();
  // all is counted from where the page begins, and turned round at the end
  const turn = x => rtl ? wide - x : x, x = placeOf(rows[0].at, rows.at(-1).at, start + EDGE, end - EDGE), y = placeOf(scale.from, scale.to, foot, top), places = rows.map(r => +turn(x(r.at)).toFixed(1));
  const stand = (e, left, up) => { e.style.left = `${left.toFixed(1)}px`; e.style.top = `${up.toFixed(1)}px`; };
  scale.ticks.forEach((n, i) => {
    const [w, h] = size(ticks[i]), at = Math.round(y(n)) + (n === scale.from ? 0 : .5), base = n === 0 || n === scale.from;
    stand(ticks[i], rtl ? wide - start + AIR : start - AIR - w, at - h / 2);
    svg.append(mark('path', { 'data-el': base ? 'base' : 'grid', ...n === scale.from && n > 0 && { 'data-broken': '' }, d: `M${turn(start)} ${at}H${turn(end)}` }));
  });
  // how far each place is from the axis: so the words of a page from right to left are laid out as the others
  const far = places.map(p => turn(p) - start), room = end - start, widths = sizes.map(s => Math.min(s[0], room)), every = everyOf(far, widths, room);
  days.forEach((day, i) => {
    if (i % every) return day.remove();
    // a name that is longer than the plot: all of it stands over the plot when it is read
    if (sizes[i][0] > room) day.style.maxWidth = `${room}px`;
    const left = start + Math.max(0, Math.min(room - widths[i], far[i] - widths[i] / 2));
    stand(day, rtl ? wide - left - widths[i] : left, foot + AIR);
    svg.append(mark('path', { 'data-el': 'notch', d: `M${places[i]} ${foot}v5` }));
  });
  if (beside) {
    const there = names.flatMap((n, i) => n ? [i] : []), tall = size(names[there[0]])[1], heights = there.map(i => y(ends[i])), moved = apart(heights, tall, foot + tall / 2);
    there.forEach((i, k) => {
      stand(names[i], rtl ? wide - end - EDGE / 2 - size(names[i])[0] : end + EDGE / 2, moved[k] - tall / 2);
      if (Math.abs(moved[k] - heights[k]) > 3) svg.append(mark('path', { 'data-el': 'lead', d: `M${turn(end - EDGE + 6)} ${heights[k].toFixed(1)}L${turn(end + EDGE / 2 - 2)} ${moved[k].toFixed(1)}` }));
    });
  }
  v.frame = { svg, lines, rows, x: n => places[n], y, top, foot, points: (end - start) / rows.length >= POINT }; v.places = places;
  (KINDS[el.dataset.kind] ?? KINDS.lines)(v.frame);
  svg.append(mark('g', { 'data-el': 'cross' }));
  const hand = named(el, 'hand'); Object.assign(hand.style, { left: `${turn(rtl ? end : start)}px`, top: `${top}px`, width: `${end - start}px`, height: `${foot - top}px` });
  const from = named(el, 'from'); if (from) { const says = scale.from > 0; hideIt(from, !says); const words = says ? (from.dataset.text ?? '').replace('{n}', tell(scale.from)) : ''; if (from.textContent !== words) from.textContent = words; }
}
/** The name and the number of each line, with the piece of line that it is drawn with. */
function keys(el, { lines, rows }) {
  const key = named(el, 'key');
  key.style.setProperty('--wide', Math.max(...rows.flatMap(r => r.cells.map(c => c.text.length)), rows.some(r => r.cells.some(c => !c.text)) ? (key.dataset.none ?? '–').length : 0));
  key.replaceChildren(...lines.map((l, i) => make('li', { 'data-el': 'one' }, mark('svg', { width: 28, height: 12, 'aria-hidden': 'true' }, mark('path', { 'data-el': 'line', ...whichOf(i, l), d: 'M0 6H28' }), pointOf(i, l, 14, 6)), make('span', { 'data-el': 'of' }, l.name), ' ', make('b', { 'data-el': 'value' }))));
}
/** How large a word of the axis is: another when the face comes late, and when the theme or the size of the page changes. Then all words have other places. */
const letterOf = el => { const tick = named(el, 'tick'); return tick ? size(tick).join() : ''; };
/** A table that is wider or higher than its box is a stop of the keyboard, or no key reaches the rest. */
function reach(el) { const box = named(el, 'scroll'); if (!box?.clientWidth) return; if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) { if (!box.hasAttribute('tabindex')) box.tabIndex = 0; } else if (box.getAttribute('tabindex') === '0') box.removeAttribute('tabindex'); }

function draw(el) {
  const v = viewOf(el), stage = named(el, 'stage'), plot = named(el, 'plot'), hand = named(el, 'hand'), numbers = named(el, 'numbers'), key = named(el, 'key');
  if (!plot || !hand || !key) return;
  const data = numbersOf(named(el, 'table'), FORMS.length), empty = !data.rows.some(r => r.cells.some(c => c.value !== null));
  say(el, WAIT);
  // words where numbers should be are not "no numbers": then there is no picture, and the table stays there
  const bare = empty && !data.rows.some(r => [...r.el.cells].slice(1).some(c => c.textContent.trim()));
  hideIt(stage, empty); if (numbers) hideIt(numbers, bare); hideIt(named(el, 'none'), !bare || ['work', 'failed'].includes(el.dataset.is));
  // the table is open in the markup, for a page with no script; now the picture is there. After that it is the person's
  const words = empty && !bare;
  if (words && !v.words && numbers) numbers.open = v.first = true;
  v.words = words;
  if (v.first && !empty) { v.first = false; if (numbers) numbers.open = numbers.hasAttribute('data-open'); }
  if (v.plot !== plot) { if (v.plot) { sizes.unobserve(v.plot); nears.unobserve(v.plot); } v.plot = plot; v.near = true; sizes.observe(plot); nears.observe(plot); }
  // to measure costs time: with the same numbers and far out of view it waits until a person comes near
  const told = JSON.stringify([data.lines, data.rows.map(r => [r.name, r.short, r.at, r.cells])]);
  if (!v.near && !empty && told === v.told) { data.rows.forEach((r, i) => { v.data.rows[i].el = r.el; }); v.late = true; return; }
  v.late = false; reach(el);
  if (empty) { v.was = v.told = ''; return; }
  const wide = plot.clientWidth, high = plot.clientHeight, s = getComputedStyle(plot), was = JSON.stringify([told, wide, high, s.font, s.letterSpacing, s.direction, langOf(el), el.dataset.from, el.dataset.kind, key.dataset.none]);
  if (!wide) return;
  if (was === v.was && named(el, 'frame') && letterOf(el) === v.letter) { data.rows.forEach((r, i) => { v.data.rows[i].el = r.el; }); return; } // the same table, and its tr can be new ones
  // a person stays at the row that they read, also when others came before it; at the end they stay at the end
  const last = data.rows.length - 1, same = v.rest ? -1 : rowOf(v, data.rows);
  Object.assign(v, { was, told, data, hover: null });
  set(hand, 'min', 0); set(hand, 'max', last); hand.step = 1; stay(v, hand, data.rows, same < 0 ? last : same);
  keys(el, data); frame(el, v, wide, high); read(el);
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
const nears = new IntersectionObserver(records => { for (const { target, isIntersecting } of records) { const el = target.closest(`[data-part="${PART}"]`), v = el && viewOf(el); if (!v || v.plot !== target) continue; v.near = isIntersecting; if (v.near && v.late && !isControlled(el)) draw(el); } }, { rootMargin: '50%' });
const waits = new Set();
let next = 0;
// in the next frame: a new size inside this answer would be a second one, and Safari says so as an error
const sizes = new ResizeObserver(records => {
  for (const { target } of records) waits.add(target.closest(`[data-part="${PART}"]`));
  cancelAnimationFrame(next);
  next = requestAnimationFrame(() => { for (const el of waits) if (el?.isConnected) draw(el); waits.clear(); });
});

const plotOf = e => { const el = partOf(e, PART), plot = el && e.target.closest('[data-el="plot"]'); return plot && viewOf(el).data ? el : null; };
const under = (el, e) => { const v = viewOf(el); return nearest(v.places, e.clientX - named(el, 'plot').getBoundingClientRect().left); };
define(PART, {
  sync: draw,
  gone(el) { const v = views.get(el); if (v?.plot) { sizes.unobserve(v.plot); nears.unobserve(v.plot); } views.delete(el); },
  on: {
    input(e) { const el = e.target.dataset?.el === 'hand' && partOf(e, PART); if (el) { viewOf(el).hover = null; go(el, +e.target.value, 'key'); } },
    keydown(e) {
      const el = e.key === 'Escape' && partOf(e, PART), v = el && viewOf(el);
      if (!v?.data || e.defaultPrevented || e.target !== named(el, 'hand') || v.rest) return; // at rest Escape is that of the dialog round it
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
