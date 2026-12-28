// Upload: a native file input in a `field`, over a place where files can be dropped, and a row for each file. In a row stands the part `progress`, which says how far it is and what became of it.
// Here: files that come one after the other are kept together, a wrong type or a file that is too large does not get in, and each can be taken away. The input always holds what is kept, so it goes with the form.
// The app sends the files, when it does not leave that to the form: it hears { what: 'add', items } and calls went(), arrived() and failed() with an item.
// Read on 2026-12-28: https://carbondesignsystem.com/components/file-uploader/accessibility/ and .../usage/, https://design-system.service.gov.uk/components/file-upload/ . The rule: parts/upload.json.
import { all, define, idOf, isControlled, isOff, named, partOf, send, set } from './core.js';
import { judge, outside } from './entry.js';
import { anew } from './said.js';

const PART = 'upload', MINE = `[data-part="${PART}"]`;
const held = new WeakMap(); // row -> { file: null for one that the app wrote in the page, row, why: '' or why it did not get in, tried: it was sent more than one time }
const heard = new WeakSet();
const rowsOf = el => all(el, '[data-el="row"]'), jobOf = row => row.querySelector('[data-part="progress"]'), inputOf = el => named(el, 'input');
const can = input => !!input && !input.matches(':disabled');
const hide = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };
const write = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const same = (a, b) => !!a && a.name === b.name && a.size === b.size && a.lastModified === b.lastModified && a.type === b.type;
const partFor = item => item.row.closest(MINE);
const mine = item => held.get(item.row) === item && !!partFor(item);

/** The files of a part, in the order of the page: { file, row, why }. */
export const itemsOf = el => rowsOf(el).map(row => held.get(row)).filter(Boolean);
/** Those that are in the form: not one that did not get in, and not one that failed on its way. */
const keptOf = el => itemsOf(el).filter(({ file, row, why }) => file && !why && jobOf(row)?.dataset.is !== 'failed').map(({ file }) => file);

/** The words of a number, as the language of the page writes them. */
function number(el, value, options) {
  const lang = el.closest('[lang]')?.lang || document.documentElement.lang || undefined;
  try { return new Intl.NumberFormat(lang, options).format(value); } catch { return new Intl.NumberFormat(undefined, options).format(value); }
}
function sizeOf(el, bytes) {
  const [unit, by] = bytes < 1e3 ? ['byte', 1] : bytes < 1e6 ? ['kilobyte', 1e3] : bytes < 1e9 ? ['megabyte', 1e6] : ['gigabyte', 1e9], value = bytes / by;
  return number(el, value, { style: 'unit', unit, maximumFractionDigits: value < 10 && by > 1e3 ? 1 : 0 });
}
/** As the browser reads `accept`: ".pdf", "image/*" or "image/png", with a comma between them. */
function fits({ name, type }, accept) {
  const kinds = accept.split(',').map(kind => kind.trim().toLowerCase()).filter(Boolean), of = type.toLowerCase();
  return !kinds.length || kinds.some(kind => kind.startsWith('.') ? name.toLowerCase().endsWith(kind) : kind.endsWith('/*') ? of.startsWith(kind.slice(0, -1)) : of === kind);
}

/** The buttons and the bar of a row, as its state asks. */
function dress(row) {
  const job = jobOf(row), item = held.get(row), again = named(row, 'again'), is = job?.dataset.is ?? '';
  hide(named(job, 'bar'), !item || !is || !!item.why);
  if (!again) return;
  const focused = again === row.getRootNode().activeElement, off = !item || !!item.why || !(is === 'failed' || is === 'work' && item.tried);
  // it stays under the finger while the file goes a second time
  set(again, 'aria-disabled', is === 'work');
  if (focused && off) named(row, 'remove')?.focus({ preventScroll: true });
  hide(again, off);
}
function state(item, is) { const job = jobOf(item.row); if (is) set(job, 'data-is', is); else job.removeAttribute('data-is'); dress(item.row); }
function far(item, share) {
  const job = jobOf(item.row), bar = named(job, 'bar'), known = share !== undefined, part = Math.min(1, Math.max(0, share));
  if (known) bar.value = part * bar.max; else bar.removeAttribute('value');
  write(named(job, 'value'), known ? number(job, part, { style: 'percent' }) : '');
}
/** The name stands over a line for the eye; one that is heard has it too. */
const call = (job, name) => { for (const one of all(job, '[data-el="of"]')) write(one, name); };
const reason = (el, why) => (why === 'size' ? el.dataset.tooLarge : el.dataset.wrongType) ?? '';
/** Puts a file into a row. */
function fill(el, item) {
  const { file, row, why } = item, job = jobOf(row);
  held.set(row, item);
  anew(job);
  write(named(job, 'label'), file.name);
  call(job, file.name);
  write(named(row, 'size'), why === 'folder' ? '' : sizeOf(el, file.size));
  write(named(job, 'value'), '');
  named(job, 'bar').value = 0;
  row.toggleAttribute('data-refused', !!why);
  if (why) write(named(row, 'why'), reason(el, why));
  state(item, why ? 'failed' : '');
}
/** An empty row goes to the end, so a new file comes under the others. */
function empty(row) {
  const item = held.get(row);
  held.delete(row);
  hide(row, true);
  row.removeAttribute('data-refused');
  if (item) state(item, '');
  row.parentElement.append(row);
}
/** Takes a row as it is now. Gives back what puts all of it there again. */
function lift(item) {
  const { row } = item, job = jobOf(row), { is = '' } = job.dataset, bar = named(job, 'bar'), at = bar.getAttribute('value'), texts = ['label', 'value', 'of', 'why', 'size'].flatMap(name => all(row, `[data-el="${name}"]`)).map(one => [one, one.textContent]);
  return () => { held.set(row, item); for (const [one, text] of texts) write(one, text); if (at === null) bar.removeAttribute('value'); else bar.setAttribute('value', at); state(item, is); hide(row, false); };
}
const list = el => hide(named(el, 'rows'), !itemsOf(el).length);
/** The input has the files that are kept, whatever the browser put in it. */
function keep(el) {
  const input = inputOf(el), kept = keptOf(el), box = new DataTransfer();
  if (input.files.length === kept.length && kept.every((file, i) => file === input.files[i])) return false;
  for (const file of kept) box.items.add(file);
  input.files = box.files;
  return true;
}
/** The browser says nothing of what a script writes: the field, the form and the app hear it as if it was picked. */
const tell = el => { for (const type of ['input', 'change']) inputOf(el)?.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' })); };

/** coming: files, or { file, folder } from a drop. quiet: they were there before the library, so the app is not asked. */
function add(el, coming, quiet = false) {
  const input = inputOf(el), most = Number(el.dataset.most) || Infinity, full = named(el, 'full'), rows = rowsOf(el);
  // what did not get in was news of the last time
  const old = itemsOf(el).filter(({ why }) => why);
  const all = coming.filter(({ file }, i) => !keptOf(el).some(one => same(one, file)) && coming.findIndex(one => same(one.file, file)) === i)
    .map(({ file, folder }) => ({ file, row: null, why: folder ? 'folder' : !fits(file, input.accept) ? 'type' : file.size > most ? 'size' : '', tried: false }));
  if (!all.length) return void keep(el);
  const good = all.filter(({ why }) => !why), bad = all.filter(({ why }) => why), there = itemsOf(el).filter(({ why }) => !why);
  // one file: the new one takes the place of the old one
  const swap = !input.multiple && good.length ? there : [], room = rows.length - there.length + swap.length;
  const inside = good.slice(0, Math.min(room, input.multiple ? Infinity : 1)), shown = bad.slice(0, room - inside.length), left = good.length - inside.length, detail = { what: 'add', items: inside, refused: bad, left, replaces: swap };
  if (isControlled(el)) return void send(el, detail);
  const focus = [...old, ...swap].some(({ row }) => row.contains(el.getRootNode().activeElement)), back = swap.map(lift);
  for (const { row } of [...old, ...swap]) empty(row);
  const free = rowsOf(el).filter(row => !held.has(row)), items = all.filter(item => inside.includes(item) || shown.includes(item));
  // they are in their rows before the app hears of them, and nobody sees them yet: it can call went() at once
  items.forEach((item, i) => { item.row = free[i]; fill(el, item); });
  // and they are in the input: a listener can call sync() too
  keep(el);
  // the app says no: the old one is back in its row
  if (!quiet && !send(el, detail)) { for (const { row } of inside) empty(row); for (const put of back) put(); }
  for (const item of items) if (mine(item)) hide(item.row, false);
  // a refused one with no row to say why says it here
  if (full) write(full, [...bad.filter(item => !shown.includes(item)).map(item => `${item.file.name}: ${reason(el, item.why)}`), ...left ? [(full.dataset.text ?? '').replace('{count}', String(left))] : []].join('. '));
  list(el);
  keep(el);
  if (focus && !items.some(({ row }) => row.contains(el.getRootNode().activeElement))) input.focus({ preventScroll: true });
}
/** With data-controlled the rows are the app's: it knows its file by the row. */
const itemAt = (el, row) => held.get(row) ?? (isControlled(el) ? { file: null, row, why: '' } : null);
/** Takes a file away. False: the app said no. */
function remove(el, row) {
  const item = itemAt(el, row), at = itemsOf(el).indexOf(item), focus = row.contains(el.getRootNode().activeElement);
  if (!item || !send(el, { what: 'remove', item })) return false;
  empty(row);
  const full = named(el, 'full'), next = itemsOf(el);
  if (full) write(full, '');
  list(el);
  keep(el);
  // the same button of the next one, or of the one before; with none left where one picks
  if (focus) ((next[at] ?? next.at(-1)) && named((next[at] ?? next.at(-1)).row, 'remove') || inputOf(el)).focus({ preventScroll: true });
  if (!item.why) tell(el);
  return true;
}
function again(el, row) {
  const item = itemAt(el, row);
  if (!item || !send(el, { what: 'again', item })) return;
  item.tried = true;
  went(item, 0);
}

/** One that failed is in the form again, so the field can be right again. */
const settle = item => { const el = partFor(item); if (keep(el)) judge(named(el, 'field'), false); };
/** So much of it is sent, 0 to 1. With no number nobody knows how much there is. False, here and below: the file is not in the list any more. */
export function went(item, share) { if (!mine(item)) return false; far(item, share); state(item, 'work'); settle(item); return true; }
/** It is there. */
export function arrived(item) { if (!mine(item)) return false; far(item, 1); state(item, 'done'); settle(item); return true; }
/** It did not arrive. why: the words for this one; with none those of data-failed. */
export function failed(item, why) { if (!mine(item)) return false; const el = partFor(item); write(named(item.row, 'why'), why ?? el.dataset.failed ?? ''); state(item, 'failed'); keep(el); return true; }

/** On the way down, before the field looks at what is in the input. */
const listen = el => {
  if (heard.has(el)) return;
  heard.add(el);
  for (const type of ['input', 'change']) el.addEventListener(type, ({ target }) => {
    // with data-controlled the input keeps the pick, and both events of it have the same files
    if (target !== inputOf(el) || isControlled(el) && type === 'input') return;
    const files = [...target.files], kept = keptOf(el);
    // what the library put in it, or the second event of one pick
    if (files.length !== kept.length || !files.every((file, i) => same(file, kept[i]))) add(el, files.map(file => ({ file })));
  }, true);
};
const clear = el => { for (const { row, file } of itemsOf(el)) if (file) empty(row); const full = named(el, 'full'); if (full) write(full, ''); list(el); };

// ---- files that are dragged. The input lies over the place, and with no script the browser takes them itself
const areaAt = e => { const el = partOf(e, PART), area = el && e.target.closest('[data-el="area"]'); return area && can(inputOf(el)) ? area : null; };
const over = new WeakMap(); // root -> { area, target }: the place that the files are over, and what in it
const leave = root => { over.get(root)?.area.removeAttribute('data-over'); over.delete(root); };
/** Files, and nobody else takes them: another file input, or a listener of the app. */
const isOurs = (e, root) => !!e.dataTransfer?.types.includes('Files') && !e.defaultPrevented && !!root.querySelector(MINE) && !(e.target.matches?.('input[type="file"]') && !partOf(e, PART));

define(PART, {
  sync(el, root) {
    const input = inputOf(el);
    if (!input || !named(el, 'rows')) return;
    for (const row of rowsOf(el)) {
      const job = jobOf(row), label = job && named(job, 'label');
      // "Remove" and the name of the file: the app writes each of them one time
      for (const name of ['remove', 'again']) { const button = named(row, name); if (button && label && !button.hasAttribute('aria-labelledby')) set(button, 'aria-labelledby', `${idOf(button, root)} ${idOf(label, root)}`); }
      const bin = named(row, 'remove');
      if (bin) set(bin, 'aria-disabled', !can(input));
      if (held.has(row) || !job) continue;
      // one that is not hidden in the page is a file that is there already
      if (!row.hidden) { held.set(row, { file: null, row, why: row.hasAttribute('data-refused') ? 'type' : '', tried: false }); call(job, label.textContent.trim()); }
      dress(row);
    }
    // the browser brought them back with the page, or the app put them in
    const kept = keptOf(el), files = [...input.files], fresh = files.filter(file => !itemsOf(el).some(one => same(one.file, file)));
    if (fresh.length) add(el, fresh.map(file => ({ file })), true); else if (files.length < kept.length) { for (const { row, file } of itemsOf(el)) if (kept.includes(file) && !files.some(one => same(one, file))) empty(row); }
    list(el);
  },
  opens(el) { for (const part of [...el.matches?.(MINE) ? [el] : [], ...el.querySelectorAll(MINE)]) listen(part); },
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('[data-el="remove"], [data-el="again"]'), row = button && button.closest('[data-el="row"]');
      if (!row || isOff(button)) return;
      if (button.dataset.el === 'remove') remove(el, row); else again(el, row);
    },
    // in a shadow root the event has no target any more when this runs
    reset(e) { const { target } = e; setTimeout(() => { if (!e.defaultPrevented) for (const el of [...all(target, MINE), ...outside(target, MINE)]) if (!isControlled(el)) clear(el); }); },
    dragenter(e, root) {
      if (!isOurs(e, root)) return;
      const area = areaAt(e);
      if (over.get(root)?.area !== area) leave(root);
      if (area) { over.set(root, { area, target: e.target }); set(area, 'data-over', ''); }
    },
    // the way out of one thing comes after the way into the next one
    dragleave(e, root) { if (over.get(root)?.target === e.target) leave(root); },
    // beside the place nothing happens: the browser would open the file, and the page with what one typed is gone
    dragover(e, root) { if (!isOurs(e, root)) return; e.preventDefault(); e.dataTransfer.dropEffect = areaAt(e) ? 'copy' : 'none'; },
    drop(e, root) {
      const ours = isOurs(e, root), area = ours && areaAt(e), el = area && partOf(e, PART);
      leave(root);
      if (!ours) return;
      e.preventDefault();
      if (!el) return;
      const items = [...e.dataTransfer.items].filter(({ kind }) => kind === 'file');
      const coming = items.map(item => ({ file: item.getAsFile(), folder: !!item.webkitGetAsEntry?.()?.isDirectory })).filter(({ file }) => file), was = keptOf(el);
      add(el, coming);
      const now = keptOf(el);
      if (!isControlled(el) && (now.length !== was.length || now.some((file, i) => file !== was[i]))) tell(el);
    },
  },
});
