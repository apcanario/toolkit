// Plan: pieces of work as bars on a line of time, one under the other. The list of the work stands in the part, and it is the only place of the days: the bars are drawn from it, and a bar that a person moves writes its new days there.
// A press takes a bar into the hand: then the arrows move it, with Shift they change its length, and the buttons under the plan do both. A mouse or a finger can drag it too. The app hears it one time, when the bar is put down. With no script the list is there. The rule: parts/plan.json.
// A day is a whole number from 1 January 1970 on, and no clock and no time zone moves it. A bar goes from the beginning of its first day to the end of its last one.
import { all, define, give, isControlled, isOff, named, partOf, send, set } from './core.js';
import { everyOf, placeOf } from './scale.js';
import { hideIt } from './said.js';
import { noThrow } from './strokes.js';
import { wordsFor } from './plural.js';

const PART = 'plan', DAY = 864e5, WEEK = 7, MONDAY = 4, STILL = 5, NEAR = 12, AIR = 12, LONG = 120; // 5 January 1970 was a Monday; px: a press may tremble; so near to a bar a drag takes it, and at its end it changes the length; between two words of the scale; days: from here on the plan begins and ends with a month, and not with a week
/** The steps of the scale, the first one that has room: so many days, or so many months. */
const STEPS = [{ days: 1 }, { days: WEEK }, { days: 2 * WEEK }, { months: 1 }, { months: 2 }, { months: 3 }, { months: 6 }, ...[1, 2, 5, 10, 20, 50, 100].map(y => ({ months: 12 * y }))];
const views = new WeakMap(), viewOf = el => { if (!views.has(el)) views.set(el, { works: [], bars: new Map(), axis: null, at: null, hover: null, told: '', scale: '', plot: null, first: true, tick: null, writes: new Map() }); return views.get(el); };
/** The bar in the hand: { el, root, key, from, to, was: { from, to }, by }. One in the whole page. */
let hand = null;
/** A pointer on a bar: { id, el, key, x: where it came down, end: it holds the end, on: it moves, from, to: the days as it came, had: they were in the hand already }. */
let drag = null;
let skip = false, over = null; // the click that ends a drag is no press; the pointer whose drag Escape has ended, and that is still down

// ---- days and words
const textOf = day => new Date(day * DAY).toISOString().slice(0, 10);
/** The number of a day that is written as 2026-01-05, or NaN. 31 February is no day. */
const dayOf = text => { const day = /^\d{4}-\d\d-\d\d$/.test(text ?? '') ? Date.parse(`${text}T00:00Z`) / DAY : NaN; return Number.isFinite(day) && textOf(day) === text ? day : NaN; };
const todayOf = el => { const given = dayOf(el.dataset.today), now = new Date(); return Number.isNaN(given) ? Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY : given; };
const known = new Map();
/** A writer of days in the language of the page. One that the browser cannot read: then its own. */
function writer(el, how) {
  const lang = el.closest('[lang]')?.lang || document.documentElement.lang, key = `${lang} ${JSON.stringify(how)}`;
  if (!known.has(key)) { const all = { ...how, timeZone: 'UTC' }; let made; try { made = new Intl.DateTimeFormat(lang || undefined, all); } catch { made = new Intl.DateTimeFormat(undefined, all); } known.set(key, made); }
  return known.get(key);
}
/** "January 5 – 7", with the year when the plan has more than one. */
function whenOf(el, { from, to }) {
  const { axis } = viewOf(el), one = new Date(from * DAY), write = writer(el, { day: 'numeric', month: 'long', ...new Date(axis.from * DAY).getUTCFullYear() !== new Date((axis.to - 1) * DAY).getUTCFullYear() && { year: 'numeric' } });
  return (to > from ? write.formatRange(one, new Date(to * DAY)) : write.format(one)).replace(/[\u2009\u202f\u00a0]/g, ' '); // browsers have other spaces here
}
/** The words of the app for so many days. A point in time has none. */
const longOf = (el, { from, to, point }) => point ? '' : wordsFor(named(el, 'long'), to - from + 1) ?? '';
const put = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
/** taken, text, put, back, no: the words of the app at the line that is heard. */
function say(el, words, work, was) {
  const line = named(el, 'told'), text = line?.dataset[words];
  if (text === undefined) return;
  const is = { name: work.name, when: whenOf(el, work), long: longOf(el, work), was: was && whenOf(el, was) };
  put(line, text.replace(/\{(\w+)\}/g, (all, name) => is[name] ?? all).replace(/, (?=\.|$)/, ''));
}

// ---- the list
const wrongs = new WeakMap(); // each is said one time
const wordOf = (li, name) => named(li, name)?.textContent.trim().replace(/\s+/g, ' ') ?? '';
/** The work of the list: [{ key, li, name, from, to, point, fixed, is, state, who }]. What has no day that can be read stays in the list alone, and the console says so. */
function worksOf(el) {
  const seen = new Map();
  return all(el, '[data-el="item"]').filter(li => !li.hidden).flatMap(li => {
    const { from: first, to: last, is = '' } = li.dataset, point = last === undefined, from = dayOf(first), to = point ? from : dayOf(last), name = wordOf(li, 'name'), value = li.dataset.value ?? (li.id || name);
    if (!(to >= from)) { const wrong = `toolkit parts: "${name}" goes from "${first}" to "${last}". Write two days as 2026-01-05, the first one first`; if (wrongs.get(li) !== wrong) { wrongs.set(li, wrong); console.error(wrong, li); } return []; }
    const n = seen.get(value) ?? 0; seen.set(value, n + 1);
    return [{ key: n ? `${value} ${n}` : value, value, li, name, from, to, point, fixed: li.hasAttribute('data-fixed'), is, state: wordOf(li, 'state'), who: wordOf(li, 'who') }];
  });
}
const canMove = el => !!named(el, 'tools');
/** The work as one sees it now: with the days that it has in the hand. */
const seenOf = (el, work) => hand?.el === el && hand.key === work.key ? { ...work, from: hand.from, to: hand.to } : work;
const workOf = (el, key) => viewOf(el).works.find(w => w.key === key);
/** The first and the last day that a bar can have, from the app. */
const limitsOf = el => { const least = dayOf(el.dataset.least), most = dayOf(el.dataset.most); return { least: Number.isNaN(least) ? -Infinity : least, most: Number.isNaN(most) ? Infinity : most }; };

// ---- the scale of time
const monthOf = day => { const d = new Date(day * DAY); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
const firstOf = month => { const d = new Date(0); d.setUTCFullYear(Math.floor(month / 12), month % 12, 1); return d / DAY; };
/** The plan begins with a week and ends with one, or with a month when it is long: { from, to }, and `to` is the day after. It never gets smaller while a person moves things, or all bars would jump. */
function axisOf(works, before) {
  let from = Math.min(...works.map(w => w.from), before?.from ?? Infinity), to = Math.max(...works.map(w => w.to + 1), before?.to ?? -Infinity);
  if (to - from > LONG) return { from: firstOf(monthOf(from)), to: firstOf(monthOf(to - 1) + 1) };
  const week = day => Math.floor((day - MONDAY) / WEEK) * WEEK + MONDAY;
  return { from: week(from), to: week(to - 1) + WEEK };
}
/** The days of the scale at one step: [{ day, words }]. */
function daysOf(el, { from, to }, { days, months }) {
  const out = [];
  if (days) {
    const write = writer(el, { day: 'numeric', month: 'short' });
    for (let day = Math.ceil((from - MONDAY) / days) * days + MONDAY; day < to; day += days) out.push({ day, words: write.format(new Date(day * DAY)) });
    return out;
  }
  const year = months >= 12;
  for (let month = Math.ceil(monthOf(from) / months) * months; firstOf(month) < to; month += months) {
    const day = firstOf(month);
    if (day >= from) out.push({ day, words: writer(el, year ? { year: 'numeric' } : { month: 'short', ...(month % 12 === 0 || !out.length) && { year: 'numeric' } }).format(new Date(day * DAY)) });
  }
  return out;
}
/** The words over the plot and their lines, as many as have room; and today, when it is in the plan. */
function scale(el, v) {
  const plot = named(el, 'plot'), box = named(plot, 'scale'), wide = box.clientWidth;
  if (!wide) return;
  const style = getComputedStyle(box), today = todayOf(el), told = first => JSON.stringify([v.axis, wide, style.font, today, plot.dataset.now, el.closest('[lang]')?.lang ?? document.documentElement.lang, first]); // the first word is wider when its face comes late
  if (told(named(box, 'tick')?.offsetWidth) === v.scale) return;
  const x = placeOf(v.axis.from, v.axis.to, 0, wide), marks = all(box, '[data-el="tick"]'), now = named(box, 'today'), is = today >= v.axis.from && today < v.axis.to && !!plot.dataset.now;
  hideIt(now, !is);
  if (is) { put(now, plot.dataset.now); now.style.setProperty('--at', part(v.axis, today + .5)); }
  // each look at how wide words are makes the browser lay out the page. So all are read together, and a step whose words can have no room is not tried: none is narrower than one and a half letters are high
  const least = 1.5 * parseFloat(style.fontSize) + AIR, day = wide / (v.axis.to - v.axis.from);
  let first = 0, late = false;
  for (const step of STEPS) {
    if ((step.days ?? step.months * 31) * day < least && step !== STEPS.at(-1)) continue;
    const days = daysOf(el, v.axis, step);
    while (marks.length < days.length) marks.push(box.appendChild(make('span', 'tick')));
    while (marks.length > days.length) marks.pop().remove();
    days.forEach(({ day, words }, i) => { put(marks[i], words); marks[i].style.setProperty('--at', part(v.axis, day)); });
    const widths = marks.map(m => m.offsetWidth), end = now.offsetWidth, there = marks.map((_, i) => i).filter(i => x(days[i].day) + widths[i] <= wide);
    // each word begins at its line, and everyOf() counts from the middle of a word. One that would go out at the end is left away, and its line stays
    if (there.length > 1 && everyOf(there.map(i => x(days[i].day) + widths[i] / 2), there.map(i => widths[i]), wide, AIR) > 1) continue;
    marks.forEach((m, i) => { if (!there.includes(i)) put(m, ''); });
    first = there.includes(0) ? widths[0] : marks[0]?.offsetWidth; late = x(today + .5) + end > wide;
    break;
  }
  if (is) flag(now, 'data-late', late);
  // the same places as lines behind the bars: a row draws them where its bar can be, so none goes through a name
  const line = (at, ink, w) => `linear-gradient(var(${ink}) 0 0) calc(${+(at * 100).toFixed(3)}% + ${+(at * w).toFixed(3)}px) 0 / ${w}px 100% no-repeat`;
  plot.style.setProperty('--lines', [...is ? [line(part(v.axis, today + .5), '--now', 2)] : [], ...marks.map(m => line(+m.style.getPropertyValue('--at'), '--day', 1))].join(', '));
  if (v.tick !== marks[0]) { if (v.tick) sizes.unobserve(v.tick); v.tick = marks[0]; if (v.tick) sizes.observe(v.tick); }
  v.scale = told(first);
}

// ---- the picture
const make = (name, el, ...inside) => { const e = document.createElement(name); e.dataset.el = el; e.append(...inside); return e; };
/** From 0 to 1: where a day begins. */
const part = ({ from, to }, day) => +placeOf(from, to, 0, 1)(day).toFixed(5);
const isRtl = el => getComputedStyle(el).direction === 'rtl';
const flag = (el, name, on) => { if (el.hasAttribute(name) !== on) el.toggleAttribute(name, on); };
/** One bar, by its work. The button is the whole row, so a day that is 4 px wide can be pressed too. */
function paint(el, v, work) {
  const bar = v.bars.get(work.key), is = seenOf(el, work), held = is !== work, way = named(bar, 'way');
  put(named(bar, 'of'), is.name); put(named(bar, 'word'), is.state);
  set(bar, 'aria-label', [is.name, is.state, [whenOf(el, is), longOf(el, is)].filter(Boolean).join(', '), is.who].filter(Boolean).join('. '));
  if (canMove(el) && !is.fixed) set(bar, 'aria-pressed', held); else bar.removeAttribute('aria-pressed');
  if (is.is) set(bar, 'data-is', is.is); else bar.removeAttribute('data-is');
  flag(bar, 'data-fixed', is.fixed); flag(bar, 'data-point', is.point); flag(bar, 'data-held', held);
  way.style.setProperty('--from', part(v.axis, is.from + (is.point ? .5 : 0))); way.style.setProperty('--to', part(v.axis, is.to + (is.point ? .5 : 1)));
}
/** What stands under the plot: the bar in the hand, or under the mouse, or the last one that a person went to. */
function tell(el, v) {
  const key = hand?.el === el ? hand.key : v.hover ?? v.at, work = v.works.find(w => w.key === key), tools = named(el, 'tools'), held = hand?.el === el;
  for (const [k, bar] of v.bars) { flag(bar, 'data-shown', k === key); set(bar, 'tabindex', k === v.at ? 0 : -1); }
  if (!work) return;
  const is = seenOf(el, work);
  put(named(el, 'what'), is.name); put(named(el, 'when'), whenOf(el, is)); put(named(el, 'long'), longOf(el, is)); put(named(el, 'more'), [is.who, is.state].filter(Boolean).join(', '));
  hideIt(tools, !held);
  if (!held) return;
  const { least, most } = limitsOf(el);
  for (const [name, off] of [['earlier', is.from <= least], ['later', is.to >= most], ['shorter', is.to <= is.from], ['longer', is.point || is.to >= most]]) { const button = named(tools, name); if (button) set(button, 'aria-disabled', off); }
}
function draw(el) {
  const v = viewOf(el), plot = named(el, 'plot'), facts = named(el, 'facts'), stage = named(el, 'stage');
  if (!plot || !stage) return;
  const works = worksOf(el), empty = !works.length, bare = !named(el, 'item');
  if (named(el, 'told')) give(named(el, 'told'), 'role', 'status');
  hideIt(stage, empty); hideIt(facts, bare); hideIt(named(el, 'none'), !bare);
  // the list is open in the markup, for a page with no script; now the picture is there. After that it is the person's
  if (v.first && !empty) { v.first = false; if (facts) facts.open = facts.hasAttribute('data-open'); }
  // the app took it away, or it has other days there now: those count
  let lost = null;
  if (hand?.el === el && !works.some(w => w.key === hand.key && !w.fixed && w.from === hand.was.from && w.to === hand.was.to)) { lost = hand.key; letGo(); }
  if (empty) { v.works = works; return; }
  let box = named(plot, 'scale');
  if (!box) { box = make('div', 'scale', make('span', 'today')); box.setAttribute('aria-hidden', 'true'); named(box, 'today').hidden = true; plot.prepend(box); }
  if (v.plot !== plot) { if (v.plot) sizes.unobserve(v.plot); if (v.tick) sizes.unobserve(v.tick); v.tick = null; v.plot = plot; v.scale = ''; sizes.observe(plot); v.bars = new Map(); all(plot, '[data-el="bar"]').forEach(b => b.remove()); } // also in a copy of a part that was drawn
  // a list that the app changed begins its scale again; what a person moved only makes it longer
  const told = JSON.stringify(works.map(w => [w.key, w.from, w.to]));
  if (told !== v.told) v.axis = null;
  v.told = told;
  v.axis = axisOf(works.map(w => seenOf(el, w)), v.axis);
  const root = el.getRootNode(), focused = [...v.bars].findIndex(([, bar]) => bar === root.activeElement);
  v.works = works;
  for (const [key, bar] of v.bars) if (!works.some(w => w.key === key)) { bar.remove(); v.bars.delete(key); }
  let before = box;
  for (const { key } of works) {
    if (!v.bars.has(key)) { const bar = make('button', 'bar', make('span', 'label', make('span', 'of'), ' ', make('span', 'word')), make('span', 'way')); bar.type = 'button'; bar.dataset.key = key; v.bars.set(key, bar); }
    const bar = v.bars.get(key);
    if (before.nextElementSibling !== bar) before.after(bar);
    before = bar;
  }
  if (!v.bars.has(v.hover)) v.hover = null;
  // the first one to read is what goes on now
  if (!v.bars.has(v.at)) { const today = todayOf(el); v.at = (focused >= 0 ? works[Math.min(focused, works.length - 1)] : works.find(w => w.to >= today && w.is !== 'done') ?? works[0]).key; if (focused >= 0) v.bars.get(v.at).focus({ preventScroll: true }); }
  for (const work of works) { paint(el, v, work); put(named(work.li, 'days'), whenOf(el, work)); }
  tell(el, v); scale(el, v);
  if (lost !== null && workOf(el, lost)) say(el, 'back', workOf(el, lost));
}

// ---- the hand
function take(el, key, root) {
  putDown(true);
  const v = viewOf(el), work = workOf(el, key);
  if (!el.isConnected || !work || work.fixed) return false; // the app answered with another list
  const { from, to } = work;
  hand = { el, root, key, from, to, was: { from, to }, by: 'key' };
  v.at = key; v.hover = null;
  redraw();
  return true;
}
const redraw = () => { const { el, key } = hand, v = viewOf(el), long = JSON.stringify(v.axis); v.axis = axisOf([hand], v.axis); if (long === JSON.stringify(v.axis)) paint(el, v, workOf(el, key)); else { v.works.forEach(w => paint(el, v, w)); scale(el, v); } tell(el, v); };
/** Other days for the bar in the hand, as near to these as it can have. False: nothing changed. */
function move(from, to) {
  const { least, most } = limitsOf(hand.el), long = to - from;
  if (from !== hand.from && to !== hand.to) { from = Math.max(least, Math.min(from, most - long)); to = from + long; } // the whole of it
  else { to = Math.max(from, Math.min(to, most)); }
  if (from === hand.from && to === hand.to) return false;
  Object.assign(hand, { from, to });
  redraw();
  return true;
}
/** Steps of the keys and the buttons: each is said. One that lies past the days of the app already goes only back to them. */
function step(days, long) {
  const { least, most } = limitsOf(hand.el);
  if (long && workOf(hand.el, hand.key).point || (days > 0 ? hand.to >= most : !long && hand.from <= least)) return;
  if (move(hand.from + (long ? 0 : days), hand.to + days)) say(hand.el, 'text', seenOf(hand.el, workOf(hand.el, hand.key)));
}
function letGo() { if (drag?.on) over = drag.id; drag = null; hand = null; }
const write = (li, { from, to }) => { li.dataset.from = textOf(from); if (li.dataset.to !== undefined) li.dataset.to = textOf(to); };
/** The bar is put down where it is (keep), or goes back. */
function putDown(keep) {
  if (!hand) return;
  const { el, root, key, was, from, to, by } = hand, v = viewOf(el), work = workOf(el, key), tools = named(el, 'tools');
  if (tools?.contains(root.activeElement)) v.bars.get(key)?.focus({ preventScroll: true }); // the buttons go away
  letGo();
  if (!el.isConnected || !work) return;
  const same = from === was.from && to === was.to, home = () => { paint(el, v, work); tell(el, v); };
  if (!keep || same) { home(); return say(el, 'back', work); }
  const detail = { value: work.value, from: textOf(from), to: textOf(to), was: { from: textOf(was.from), to: textOf(was.to) }, item: work.li, by };
  if (isControlled(el)) home(); // the app writes its list and calls show()
  if (!send(el, detail)) { if (isControlled(el)) return; if (el.isConnected) { draw(el); const now = workOf(el, key); if (now) say(el, 'back', now); } return; }
  if (!el.isConnected) return;
  // the app can have written its list again in its listener
  const now = worksOf(el).find(w => w.key === key);
  if (!now) return draw(el);
  const own = days => { write(workOf(el, key)?.li ?? now.li, days); v.told = JSON.stringify(worksOf(el).map(w => [w.key, w.from, w.to])); draw(el); };
  v.works = v.works.map(w => w.key === key ? now : w);
  own({ from, to }); say(el, 'put', workOf(el, key), was);
  // some writes of one bar can be on their way: it has the days of the newest one that was not refused, and with none those from before the first
  const alike = (a, b) => a.from === b.from && a.to === b.to, days = { from, to };
  let w = v.writes.get(key);
  if (!w || !alike(w.now, was)) { if (!detail.until) return void v.writes.delete(key); w = { base: was, all: [], now: was }; v.writes.set(key, w); } // the app can have written other days there since
  const one = { days, open: !!detail.until, no: false }; w.all.push(one); w.now = days;
  const end = no => {
    Object.assign(one, { open: false, no });
    if (v.writes.get(key) !== w) return;
    if (!w.all.some(o => o.open)) v.writes.delete(key);
    const is = el.isConnected && workOf(el, key), to = w.all.findLast(o => !o.no)?.days ?? w.base;
    if (!is || !alike(is, w.now) || alike(to, w.now)) return;
    w.now = to;
    if (hand?.el === el && hand.key === key) hand.was = to;
    own(to); say(el, 'back', workOf(el, key));
  };
  if (detail.until) Promise.resolve(detail.until).then(kept => end(kept === false), () => end(true));
}
/** Go to the bar of this work, as an li or by its data-value, and draw the list as it is now: for your own code. It sends nothing. */
export function show(el, item) {
  draw(el);
  const v = viewOf(el), work = v.works.find(w => w.li === item || w.value === item);
  if (work) { v.at = work.key; tell(el, v); }
}

// ---- what a person does
const sizes = globalThis.ResizeObserver && new ResizeObserver(records => { for (const { target } of records) { const el = target.closest(`[data-part="${PART}"]`), v = el && viewOf(el); if (v?.axis && v.plot && (v.plot === target || v.tick === target)) scale(el, v); } });
const barOf = e => { const el = partOf(e, PART), bar = el && e.target.closest('[data-el="bar"]'); return bar && viewOf(el).bars.get(bar.dataset.key) === bar ? { el, bar, key: bar.dataset.key, v: viewOf(el) } : null; };
/** Where a bar lies on the screen, and how wide a day is. */
const boxOf = (el, bar) => { const way = named(bar, 'way').getBoundingClientRect(), v = viewOf(el), rtl = isRtl(bar), work = seenOf(el, workOf(el, bar.dataset.key)), at = day => { const x = part(v.axis, day) * way.width; return rtl ? way.right - x : way.left + x; }, middle = work.point ? .5 : 0, a = at(work.from + middle), b = at(work.to + (work.point ? .5 : 1)); return { left: Math.min(a, b), right: Math.max(a, b), end: b, day: way.width / (v.axis.to - v.axis.from), rtl, point: work.point }; };
/** What a pointer has at this place of a row: 'end', 'bar' or nothing. */
function under(el, bar, x) {
  const work = workOf(el, bar.dataset.key);
  if (!work || work.fixed || !canMove(el) || isControlled(el) && !el.isConnected) return '';
  const { left, right, end, point } = boxOf(el, bar);
  if (x < left - NEAR || x > right + NEAR) return '';
  // a short bar is taken as a whole: its length has the keys and the buttons
  return !point && right - left >= 3 * NEAR && Math.abs(x - end) <= NEAR ? 'end' : 'bar';
}
const shift = e => { const { el, x, from, to, end, day, rtl } = drag, by = Math.round((e.clientX - x) / day) * (rtl ? -1 : 1), { axis } = viewOf(el), least = end ? from - to : axis.from - from, days = Math.max(least, Math.min(by, axis.to - 1 - to)); move(from + (end ? 0 : days), to + days); };
define(PART, {
  strokes(el) { noThrow(el, '[data-el="way"]', true); },
  sync: draw,
  gone(el) { const v = views.get(el); if (v?.plot) sizes.unobserve(v.plot); if (v?.tick) sizes.unobserve(v.tick); if (hand?.el === el) letGo(); if (drag?.el === el) drag = null; },
  on: {
    click(e, root) {
      const at = barOf(e), el = at?.el ?? partOf(e, PART);
      if (!el || skip || e.defaultPrevented) return;
      if (!at) {
        const button = hand?.el === el && e.target.closest('[data-el="tools"] button');
        if (!button || isOff(button)) return;
        hand.by = 'button';
        const does = { earlier: () => step(-1), later: () => step(1), shorter: () => step(-1, true), longer: () => step(1, true), put: () => putDown(true), back: () => putDown(false) }[button.dataset.el];
        return does?.();
      }
      const { v, key, bar } = at, work = workOf(el, key), held = hand?.el === el && hand.key === key;
      v.hover = null;
      if (held) return putDown(true);
      putDown(true);
      bar.focus({ preventScroll: true }); // a press gives no focus here: see mousedown
      if (!canMove(el) || work.fixed) { v.at = key; tell(el, v); if (canMove(el)) say(el, 'no', work); return; }
      if (take(el, key, root)) say(el, 'taken', seenOf(el, workOf(el, key)));
    },
    keydown(e) {
      const el = partOf(e, PART);
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const held = hand?.el === el;
      if (held && e.key === 'Escape') { e.preventDefault(); return putDown(false); }
      const at = barOf(e);
      if (!at) return;
      const { v, key, bar } = at, keys = v.works.map(w => w.key), n = keys.indexOf(key), on = isRtl(bar) ? -1 : 1;
      if (e.key === 'Enter' && e.repeat) return e.preventDefault(); // a key that is held takes it one time
      if (held) {
        const days = { ArrowRight: on, ArrowLeft: -on, PageDown: WEEK, PageUp: -WEEK }[e.key];
        if (days || ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) e.preventDefault(); // the hand is full: no key goes to another bar
        if (days && !drag?.on) { hand.by = 'key'; step(days, e.shiftKey); }
        return;
      }
      const to = e.shiftKey ? undefined : { ArrowDown: n + 1, ArrowUp: n - 1, Home: 0, End: keys.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      if (keys[to] !== undefined) v.bars.get(keys[to]).focus();
    },
    focusin(e) { const at = barOf(e); if (at) { at.v.at = at.key; at.v.hover = null; tell(at.el, at.v); } },
    // a person goes on: it is put down where it is, as one sees it. Another window takes no focus from the page
    focusout(e, root) { if (partOf(e, PART) && hand) setTimeout(() => { const to = root.activeElement; if (hand && !drag?.on && hand.root === root && !(to && hand.el.contains(to))) putDown(true); }); },
    // the focus stays at the bar: Safari would take it away for a press on a button, and then the bar is put down before the press is one
    mousedown(e) { if (partOf(e, PART) && !e.button && e.target.closest('[data-el="bar"], [data-el="tools"]')) e.preventDefault(); },
    pointerdown(e) {
      const at = barOf(e), what = at && !e.button && e.isPrimary && under(at.el, at.bar, e.clientX);
      if (!what) return;
      const { from, to } = seenOf(at.el, workOf(at.el, at.key)), { day, rtl } = boxOf(at.el, at.bar);
      drag = { id: e.pointerId, el: at.el, key: at.key, x: e.clientX, y: e.clientY, end: what === 'end', on: false, had: hand?.el === at.el && hand.key === at.key, by: hand?.by, from, to, day, rtl };
    },
    pointermove(e, root) {
      const at = barOf(e);
      if (drag?.id !== e.pointerId) {
        if (!at || e.pointerType === 'touch' || drag) return;
        if (at.v.hover !== at.key) { at.v.hover = at.key; if (hand?.el !== at.el) tell(at.el, at.v); }
        const what = under(at.el, at.bar, e.clientX); if ((at.bar.dataset.grip ?? '') !== what) { if (what) at.bar.dataset.grip = what; else delete at.bar.dataset.grip; }
        return;
      }
      if (!drag.on) {
        if (!e.buttons) { drag = null; return; } // it was let go where nobody here could hear it
        if (Math.abs(e.clientX - drag.x) <= STILL) return;
        const mine = drag, { el, key } = mine, bar = viewOf(el).bars.get(key);
        if (!bar) { drag = null; return; }
        if (hand?.el !== el || hand.key !== key) { drag = null; if (!take(el, key, root)) return; drag = mine; }
        hand.by = e.pointerType === 'touch' ? 'finger' : 'mouse'; drag.on = true;
        bar.focus({ preventScroll: true, focusVisible: false });
        try { bar.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
      }
      shift(e);
    },
    pointerup: e => lift(e, true),
    pointercancel: e => lift(e, false), // the browser took the finger away: as if it had not come
    pointerout(e) { const at = barOf(e); if (at && at.v.hover !== null && !at.bar.contains(e.relatedTarget)) { at.v.hover = null; tell(at.el, at.v); } },
  },
});
function lift(e, keep) {
  const mine = drag?.id === e.pointerId ? drag : null, on = mine?.on;
  if (on || over === e.pointerId) { skip = true; setTimeout(() => { skip = false; }); }
  if (mine) drag = null;
  over = null;
  if (on && !keep && mine.had) { Object.assign(hand, { from: mine.from, to: mine.to, by: mine.by }); redraw(); } else if (on) putDown(keep);
}
