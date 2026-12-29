// Calendar: the days of one month in a table, and the keys of it. No part of its own: `month` is the part, for one day; date-range has it with a first and a last one.
// A day is a text, "2026-12-28", as a native date input gives it: two of them compare as texts, and no time zone moves them. The first day of the week, the names of the months and of the days are those that the app wrote in the table: here no word is made.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ and https://www.w3.org/WAI/ARIA/apg/patterns/grid/
import { all, give, set } from './core.js';

const DAY = 864e5, FIRST = '0001-01-01', LAST = '9999-12-31';
const dateOf = day => new Date(`${day}T00:00Z`), textOf = date => { const y = date.getUTCFullYear(); return y < 1 ? FIRST : y > 9999 ? LAST : date.toISOString().slice(0, 10); };
/** The day of the person's own clock. */
export const today = () => { const now = new Date(), day = new Date(0); day.setUTCFullYear(now.getFullYear(), now.getMonth(), now.getDate()); return textOf(day); };
export const plusDays = (day, n) => textOf(new Date(+dateOf(day) + n * DAY));
/** The same number in another month, or the last day of it: 31 January and one month is 28 February. */
export const plusMonths = (day, n) => {
  const date = dateOf(day), number = date.getUTCDate();
  date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + n);
  const last = new Date(date); last.setUTCMonth(last.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(number, last.getUTCDate()));
  return textOf(date);
};
/** 1 is Monday and 7 is Sunday. */
const weekdayOf = day => dateOf(day).getUTCDay() || 7;
/** The day, or the nearest one from least to most. A year of five digits, which a browser takes from a keyboard, comes after all others. */
export const within = (typed, least, most) => { const day = typed.length > LAST.length ? LAST : typed; return day < (least || FIRST) ? least : day > (most || LAST) ? most : day; };
/** Is a day not free? text: days, and numbers of the week, as "7 2026-12-25": each Sunday, and that day. */
export const offOf = text => { const off = new Set((text ?? '').split(/[\s,]+/)); return day => day.length === LAST.length && (off.has(day) || off.has(String(weekdayOf(day)))); };
const heads = table => all(table, '[data-el="weekday"]');
/** The day that the first column has. */
const firstOf = table => +heads(table)[0]?.dataset.day || 1;
const intoWeek = (table, day) => (weekdayOf(day) - firstOf(table) + 7) % 7;
const fill = (text, words) => text.replace(/\{(\w+)\}/g, (all, name) => words[name] ?? all);
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };

/** Where a key leads from a day, or null. */
export function goal(e, day, table) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey && !/^Page/.test(e.key)) return null;
  const on = getComputedStyle(table).direction === 'rtl' ? -1 : 1, year = e.shiftKey ? 12 : 1;
  const days = { ArrowRight: on, ArrowLeft: -on, ArrowDown: 7, ArrowUp: -7, Home: -intoWeek(table, day), End: 6 - intoWeek(table, day) }[e.key], months = { PageDown: year, PageUp: -year }[e.key];
  return days !== undefined ? plusDays(day, days) : months ? plusMonths(day, months) : null;
}
/** Is there no day to take in the month before (-1) or after (1)? */
export const atEnd = (day, way, least, most) => { const now = day.slice(0, 7), next = plusMonths(day, way).slice(0, 7); return next === now || (way < 0 ? next < (least || FIRST).slice(0, 7) : next > (most || LAST).slice(0, 7)); };
/** Write the month of `at` into the table and its title. from, to: the days that are picked, or ''. one: there is one day to pick, `from`. taken(day): is it not free? still: none of them can be picked now. */
export function draw(table, title, { at, from = '', to = '', least = '', most = '', one: single = false, taken = _ => false, still = false }) {
  const { months = '', title: head = '{month} {year}', name = '{weekday} {day} {month} {year}', from: one = '{date}', to: two = '{date}', both = one, picked = '{date}', today: now = '{date}' } = table.dataset;
  const names = months.split(',').map(word => word.trim()), start = `${at.slice(0, 8)}01`, end = dateOf(start), before = intoWeek(table, start), month = names[+at.slice(5, 7) - 1] ?? '', year = String(+at.slice(0, 4)), day0 = today();
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const week = heads(table).map(th => th.getAttribute('abbr') || th.textContent.trim());
  give(table, 'role', 'grid');
  if (!single) give(table, 'aria-multiselectable', true);
  say(title, fill(head, { month, year }));
  all(table, '[data-el="day"]').forEach((button, i) => {
    const day = plusDays(start, i - before), out = i < before || i - before >= end.getUTCDate(), cell = button.closest('td');
    if (button.hidden !== out) button.hidden = out;
    if (out) { for (const name of ['data-is', 'aria-current', 'autofocus']) button.removeAttribute(name); set(button, 'tabindex', -1); cell?.removeAttribute('aria-selected'); return; }
    const range = !from || single ? '' : day === from ? day === to ? 'both' : 'from' : day === to ? 'to' : day > from && day < to ? 'in' : '';
    const closed = taken(day), is = single && day === from ? 'picked' : range || (closed ? 'taken' : '');
    const words = fill(name, { weekday: week[i % 7] ?? '', day: String(+day.slice(8)), month, year }), marks = [is === 'from' && one, is === 'to' && two, is === 'both' && both, is === 'picked' && picked, day === day0 && now].filter(Boolean);
    say(button, String(+day.slice(8)));
    set(button, 'value', day);
    set(button, 'aria-label', marks.reduce((date, mark) => fill(mark, { date }), words));
    set(button, 'aria-disabled', day !== within(day, least, most) || closed || still);
    set(button, 'tabindex', day === at ? 0 : -1);
    if (is) set(button, 'data-is', is); else button.removeAttribute('data-is');
    if (day === day0) set(button, 'aria-current', 'date'); else button.removeAttribute('aria-current');
    if (cell) set(cell, 'aria-selected', !!is && is !== 'taken');
  });
}
export const buttonOf = (table, day) => all(table, '[data-el="day"]').find(button => button.value === day && !button.hidden);
