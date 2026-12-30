// Upload: a native file input in a `field`, over a place where files can be dropped, and a row for each file. In a row stands the part `progress`, which says how far it is and what became of it.
// Here: files that come one after the other are kept together, a wrong type or a file that is too large does not get in, and each can be taken away. The input always holds what is kept, so it goes with the form.
// The app sends the files, when it does not leave that to the form: it hears { what: 'add', items } and calls went(), arrived() and failed() with an item. Or it gives one function, saves(part, one, all), and a press on "Save" or on "Save all" runs it.
// One file can fill the whole place: then the rows stand in the area, with a `file-preview` in the row. A progress that stands elsewhere has an id, and the row names it with data-progress.
// Read on 2026-12-28: https://carbondesignsystem.com/components/file-uploader/accessibility/ and .../usage/, https://design-system.service.gov.uk/components/file-upload/ . The rule: parts/upload.json.
import { afterReset, all, define, idOf, isControlled, isOff, isSeen, named, partOf, send, set } from './core.js';
import { judge, outside } from './entry.js';
import { lift as liftPreview, number, show, sizeOf } from './file-preview.js';
import { anew } from './said.js';

const PART = 'upload', MINE = `[data-part="${PART}"]`;
const held = new WeakMap(); // row -> { file: null for one that the app wrote in the page, row, why: '' or why it did not get in, tried: it was sent more than one time }
const heard = new WeakSet(), busy = new WeakMap(); // part -> { again }: "Save all" is at work; again: it was asked for one more time
const savers = new WeakMap(), runs = new WeakMap(); // part -> the functions of the app; item -> its run of them: { left: the items that are still in it, off }
/** The progress of a row: in it, or anywhere in the page with the id that the row names. */
const jobOf = row => row.querySelector('[data-part="progress"]') ?? (row.dataset.progress && row.getRootNode().getElementById?.(row.dataset.progress) || null);
const rowsOf = el => all(el, '[data-el="row"]').filter(jobOf), previewOf = row => row.querySelector('[data-part="file-preview"]'), inputOf = el => named(el, 'input');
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

/** As the browser reads `accept`: ".pdf", "image/*" or "image/png", with a comma between them. */
function fits({ name, type }, accept) {
  const kinds = accept.split(',').map(kind => kind.trim().toLowerCase()).filter(Boolean), of = type.toLowerCase();
  return !kinds.length || kinds.some(kind => kind.startsWith('.') ? name.toLowerCase().endsWith(kind) : kind.endsWith('/*') ? of.startsWith(kind.slice(0, -1)) : of === kind);
}

/** A row comes or goes, and its progress with it when that stands elsewhere. */
function seen(row, on) { const job = jobOf(row); hide(row, !on); if (job && !row.contains(job)) hide(job, !on); }
const isAt = item => jobOf(item.row)?.dataset.is ?? '';
/** What "Save all" would save: what is not on its way and not there. */
const unsaved = el => itemsOf(el).filter(item => item.file && !item.why && ['', 'failed'].includes(isAt(item)));
/** "Save all" is off when nothing is left to save, and while it is at work. */
function foot(el) { const button = named(el, 'save-all'); if (button) { set(button, 'aria-disabled', !can(inputOf(el)) || busy.has(el) || !unsaved(el).length); if (busy.has(el)) set(button, 'aria-busy', true); else button.removeAttribute('aria-busy'); } }
/** The buttons and the bar of a row, as its state asks. */
function dress(row) {
  const job = jobOf(row), item = held.get(row), again = named(row, 'again'), save = named(row, 'save'), is = job?.dataset.is ?? '', at = row.getRootNode().activeElement;
  hide(named(job, 'bar'), !item || !is || !!item.why);
  // they stay under the finger while the file goes
  const off = new Map([[again, !item || !!item.why || !(is === 'failed' || is === 'work' && item.tried)], [save, !item?.file || !!item.why || item.tried || !['', 'work'].includes(is)]]);
  if (again) set(again, 'aria-disabled', is === 'work');
  if (save) set(save, 'aria-disabled', is === 'work' || !can(inputOf(row.closest(MINE))));
  for (const [button, gone] of off) if (!gone) hide(button, false);
  // the one that was pressed goes: to the other one, or to "Remove"
  if (at && off.get(at)) ([...off].find(([button, gone]) => button && !gone)?.[0] ?? named(row, 'remove'))?.focus({ preventScroll: true });
  for (const [button, gone] of off) if (gone) hide(button, true);
}
function state(item, is) { const job = jobOf(item.row); if (is) set(job, 'data-is', is); else job.removeAttribute('data-is'); dress(item.row); const el = partFor(item); if (el) foot(el); }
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
  const { file, row, why } = item, job = jobOf(row), preview = previewOf(row);
  held.set(row, item);
  anew(job);
  write(named(job, 'label'), file.name);
  call(job, file.name);
  if (preview) show(preview, file);
  write(named(row, 'size'), why === 'folder' ? '' : sizeOf(el, file.size));
  write(named(job, 'value'), '');
  named(job, 'bar').value = 0;
  row.toggleAttribute('data-refused', !!why);
  if (why) write(named(job, 'why'), reason(el, why));
  state(item, why ? 'failed' : '');
}
/** An empty row goes to the end, so a new file comes under the others. */
function empty(row) {
  const item = held.get(row), preview = previewOf(row);
  held.delete(row);
  seen(row, false);
  if (preview) show(preview, null);
  row.removeAttribute('data-refused');
  if (item) state(item, '');
  row.parentElement.append(row);
}
/** Takes a row as it is now. Gives back what puts all of it there again. */
function lift(item) {
  const { row } = item, job = jobOf(row), preview = previewOf(row), putPreview = preview && liftPreview(preview), { is = '' } = job.dataset, bar = named(job, 'bar'), at = bar.getAttribute('value'), texts = ['label', 'value', 'of', 'why', 'size'].flatMap(name => [...new Set([row, job].flatMap(one => all(one, `[data-el="${name}"]`)))]).map(one => [one, one.textContent]);
  return () => { held.set(row, item); putPreview?.(); for (const [one, text] of texts) write(one, text); if (at === null) bar.removeAttribute('value'); else bar.setAttribute('value', at); state(item, is); seen(row, true); };
}
const list = el => { hide(named(el, 'rows'), !itemsOf(el).length); foot(el); };
/** The rows stand in the area: the file fills the place. */
const fills = el => !!named(el, 'area')?.contains(named(el, 'rows'));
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
  const inside = good.slice(0, Math.min(room, input.multiple ? Infinity : 1)), shown = full && fills(el) ? [] : bad.slice(0, room - inside.length), left = good.length - inside.length, detail = { what: 'add', items: inside, refused: bad, left, replaces: swap };
  if (isControlled(el)) return void send(el, detail);
  const focus = [...old, ...swap].some(({ row }) => row.contains(el.getRootNode().activeElement)), back = swap.map(lift);
  for (const { row } of [...old, ...swap]) empty(row);
  const free = rowsOf(el).filter(row => !held.has(row)), items = all.filter(item => inside.includes(item) || shown.includes(item));
  // they are in their rows before the app hears of them, and nobody sees them yet: it can call went() at once
  items.forEach((item, i) => { item.row = free[i]; fill(el, item); });
  // and they are in the input: a listener can call sync() too
  keep(el);
  // the app says no: the old one is back in its row
  if (quiet || send(el, detail)) for (const item of swap) stop(item); else { for (const { row } of inside) empty(row); for (const put of back) put(); }
  for (const item of items) if (mine(item)) seen(item.row, true);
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
  stop(item);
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
  if (savers.has(el)) saveOne(el, item); else went(item, 0);
}

// ---- saving, by a function of the app
/** Nobody waits for this one any more. The run goes on for the others in it. */
function stop(item) { const run = runs.get(item); if (!run) return; runs.delete(item); run.left.delete(item); if (!run.left.size) run.off.abort(); }
/** Calls the function and says what becomes of it: true, or nothing, is there; false, or an error, is not. A file that the app has settled itself, or that began again, is left alone. */
async function run(items, how) {
  const one = { left: new Set(items), off: new AbortController() }, mineOf = () => [...one.left].filter(item => runs.get(item) === one && isAt(item) === 'work');
  for (const item of items) { if (isAt(item) === 'failed') item.tried = true; runs.set(item, one); went(item, 0); }
  // an app that does not look at the signal must not hold up the others: with nobody left in the run it is over
  const over = new Promise(done => one.off.signal.addEventListener('abort', done, { once: true }));
  let is; try { is = await Promise.race([how(share => { for (const item of mineOf()) went(item, share); }, one.off.signal), over]) !== false; } catch { is = false; }
  for (const item of mineOf()) if (is) arrived(item); else failed(item);
  for (const item of one.left) if (runs.get(item) === one) runs.delete(item);
}
const saveOne = (el, item) => { const { one, all } = savers.get(el); return run([item], (share, signal) => one ? one(item, share, signal) : all([item], share, signal)); };
async function save(el, items, every) {
  // with no function the app does it in its listener, and calls went() itself
  if (!items.length || !send(el, { what: 'save', items }) || !savers.has(el)) return;
  if (!every) return void saveOne(el, items[0]);
  const { all } = savers.get(el), now = { again: false };
  busy.set(el, now);
  // one after the other: what was taken away or sent in the meantime is left out
  if (all) await run(items, (share, signal) => all(items, share, signal)); else for (const item of items) if (mine(item) && unsaved(el).includes(item)) await saveOne(el, item);
  busy.delete(el); foot(el);
  // the app asked while it was at work: what came in since then, and not what has just failed
  if (now.again) save(el, unsaved(el).filter(item => !items.includes(item)), true);
}
/** The app says how files are saved: sent to a server, or written on the device. one(item, share, signal) takes one file, all(items, share, signal) all of them in one go; with one of the two the other button uses it too. Each gives a promise: false or an error is a bad end. share(0.4) says how far it is, for all that are in the call; signal is aborted when nobody waits for it any more. */
export function saves(el, one, all = null) { savers.set(el, { one, all }); if (!isControlled(el)) foot(el); }
/** Saves all that is not saved, as a press on "Save all" does. While it is at work: what came in since then follows. */
export function saveAll(el) {
  if (busy.has(el)) { busy.get(el).again = true; return; }
  // with data-controlled the rows are the app's: it hears which of them stand there and are not saved
  save(el, isControlled(el) ? rowsOf(el).filter(row => !row.hidden && !row.hasAttribute('data-refused') && ['', 'failed'].includes(jobOf(row).dataset.is ?? '')).map(row => itemAt(el, row)) : unsaved(el), true);
}

/** One that failed is in the form again, so the field can be right again. */
const settle = item => { const el = partFor(item); if (keep(el)) judge(named(el, 'field'), false); };
/** So much of it is sent, 0 to 1. With no number nobody knows how much there is. False, here and below: the file is not in the list any more. */
export function went(item, share) { if (!mine(item)) return false; far(item, share); state(item, 'work'); settle(item); return true; }
/** It is there. */
export function arrived(item) { if (!mine(item)) return false; far(item, 1); state(item, 'done'); settle(item); return true; }
/** It did not arrive. why: the words for this one; with none those of data-failed. */
export function failed(item, why) { if (!mine(item)) return false; const el = partFor(item); write(named(jobOf(item.row), 'why'), why ?? el.dataset.failed ?? ''); state(item, 'failed'); keep(el); return true; }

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
const clear = el => { for (const item of itemsOf(el)) if (item.file) { stop(item); empty(item.row); } const full = named(el, 'full'); if (full) write(full, ''); list(el); };

// ---- files that are dragged. The input lies over the place, and with no script the browser takes them itself
const areaAt = e => { const el = partOf(e, PART), area = el && e.target.closest('[data-el="area"]'); return area && can(inputOf(el)) ? area : null; };
const over = new WeakMap(); // root -> { area, target }: the place that the files are over, and what in it
const leave = root => { over.get(root)?.area.removeAttribute('data-over'); over.delete(root); };
/** Files, and nobody else takes them: another file input, or a listener of the app. */
const isOurs = (e, root) => !!e.dataTransfer?.types.includes('Files') && !e.defaultPrevented && !!root.querySelector(MINE) && !(e.target.matches?.('input[type="file"]') && !partOf(e, PART));
/** The files of a drop or of a paste. */
const comingOf = data => [...data?.items ?? []].filter(({ kind }) => kind === 'file').map(item => ({ file: item.getAsFile(), folder: !!item.webkitGetAsEntry?.()?.isDirectory })).filter(({ file }) => file);
/** They come in from outside of the input, so the page hears it from here. */
function bring(el, coming) {
  const was = keptOf(el);
  add(el, coming);
  const now = keptOf(el);
  if (!isControlled(el) && (now.length !== was.length || now.some((file, i) => file !== was[i]))) tell(el);
}

// ---- files that are pasted. Only where the app asks for it, with data-paste: with the focus in the part, or with "page" from anywhere where nobody writes
const WRITES = 'textarea, select, input:not([type="file"], [type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"])';
/** What is behind an open dialog takes nothing. */
const inReach = (el, root) => { const dialog = all(root, 'dialog:modal').at(-1); return isSeen(el) && !el.closest('[inert]') && (!dialog || dialog.contains(el)); };

define(PART, {
  sync(el, root) {
    const input = inputOf(el);
    if (!input || !named(el, 'rows')) return;
    for (const row of rowsOf(el)) {
      const job = jobOf(row), label = job && named(job, 'label');
      // "Remove" and the name of the file: the app writes each of them one time
      for (const name of ['remove', 'again', 'save']) { const button = named(row, name); if (button && label && !button.hasAttribute('aria-labelledby')) set(button, 'aria-labelledby', `${idOf(button, root)} ${idOf(label, root)}`); }
      const bin = named(row, 'remove');
      if (bin) set(bin, 'aria-disabled', !can(input));
      if (held.has(row)) { if (named(row, 'save')) dress(row); continue; }
      // one that is not hidden in the page is a file that is there already
      if (!row.hidden) { held.set(row, { file: null, row, why: row.hasAttribute('data-refused') ? 'type' : '', tried: false }); call(job, label.textContent.trim()); }
      seen(row, !row.hidden);
      dress(row);
    }
    // the browser brought them back with the page, or the app put them in
    const kept = keptOf(el), files = [...input.files], fresh = files.filter(file => !itemsOf(el).some(one => same(one.file, file)));
    if (fresh.length) add(el, fresh.map(file => ({ file })), true); else if (files.length < kept.length) { for (const item of itemsOf(el)) if (kept.includes(item.file) && !files.some(one => same(one, item.file))) { stop(item); empty(item.row); } }
    list(el);
  },
  opens(el) { for (const part of [...el.matches?.(MINE) ? [el] : [], ...el.querySelectorAll(MINE)]) listen(part); },
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('[data-el="remove"], [data-el="again"], [data-el="save"], [data-el="save-all"]'), row = button && button.closest('[data-el="row"]');
      if (!button || isOff(button)) return;
      if (button.dataset.el === 'save-all') return void saveAll(el);
      if (!row) return;
      if (button.dataset.el === 'remove') remove(el, row); else if (button.dataset.el === 'again') again(el, row); else { const item = itemAt(el, row); if (item) save(el, [item], false); }
    },
    // in a shadow root the event has no target any more when this runs
    reset(e) { const { target } = e; afterReset(e, () => { for (const el of [...all(target, MINE), ...outside(target, MINE)]) if (!isControlled(el)) clear(el); }); },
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
      bring(el, comingOf(e.dataTransfer));
    },
    paste(e, root) {
      const from = e.composedPath()[0], coming = comingOf(e.clipboardData), own = partOf(e, PART);
      if (!coming.length || e.defaultPrevented || from.isContentEditable || from.matches?.(WRITES)) return;
      const el = own?.hasAttribute('data-paste') ? own : all(root, `${MINE}[data-paste="page"]`).find(one => can(inputOf(one)) && inReach(one, root));
      if (!el || !can(inputOf(el))) return;
      e.preventDefault();
      bring(el, coming);
    },
  },
});
