// File preview: one file as a tile, with its picture or its first page, its name and its size. With no picture the tile shows the end of the name, and it says when a picture cannot be shown.
// The app gives the picture, or the file itself: show(part, file). An `upload` with a preview in its row does that. The rule: parts/file-preview.json.
import { define, isControlled, named, partOf, set } from './core.js';

const PART = 'file-preview';
const given = new WeakMap(); // part -> { file, picture, url }: what show() put in it; url: an address that the browser keeps until it is given back
const write = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const hide = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };

/** A number, as the language of the page writes it. */
export function number(el, value, options) {
  const lang = el.closest('[lang]')?.lang || document.documentElement.lang || undefined;
  try { return new Intl.NumberFormat(lang, options).format(value); } catch { return new Intl.NumberFormat(undefined, options).format(value); }
}
/** "2.4 MB", from bytes. */
export function sizeOf(el, bytes) {
  const [unit, by] = bytes < 1e3 ? ['byte', 1] : bytes < 1e6 ? ['kilobyte', 1e3] : bytes < 1e9 ? ['megabyte', 1e6] : ['gigabyte', 1e9], value = bytes / by;
  return number(el, value, { style: 'unit', unit, maximumFractionDigits: value < 10 && by > 1e3 ? 1 : 0 });
}
/** "PDF" from "may.pdf". A name with no end, or with a long one, gives nothing. */
export const kindOf = name => name.trim().match(/.\.([\p{L}\p{N}]{1,5})$/u)?.[1].toUpperCase() ?? '';

/** picture: one sees it. waits: it is on its way. none: there is none. broken: it did not come, or the browser cannot draw it, or the app says so of the file. */
function stateOf(el, picture) {
  if (el.hasAttribute('data-broken')) return 'broken';
  if (!picture?.getAttribute('src') && !picture?.getAttribute('srcset')) return 'none';
  return !picture.complete ? 'waits' : picture.naturalWidth > 0 ? 'picture' : 'broken';
}
function sync(el) {
  const was = given.get(el);
  // it was taken out of the page and is there again: the address of its picture went with it
  if (was?.gone && el.isConnected) { was.gone = false; if (typeof was.picture !== 'string' && was.picture) named(el, 'picture').src = was.url = URL.createObjectURL(was.picture); }
  const kind = named(el, 'kind'), text = el.dataset.letters ?? kindOf(named(el, 'name')?.textContent ?? ''), is = stateOf(el, named(el, 'picture'));
  if (kind && (named(el, 'name') || el.dataset.letters)) write(kind, text);
  set(el, 'data-is', is);
  for (const name of ['none', 'broken']) hide(named(el, name), is !== name);
}
const free = el => { const was = given.get(el); if (was?.url) URL.revokeObjectURL(was.url); given.delete(el); };

/** Puts a file in the tile: its name, its size and its picture. picture: the address of one, or a Blob, as the first page that the app has drawn. With none a file that is a picture is its own. With no file the tile is empty. */
export function show(el, file, picture = file?.type.startsWith('image/') ? file : null) {
  const image = named(el, 'picture'), url = picture && typeof picture !== 'string' ? URL.createObjectURL(picture) : '';
  free(el);
  if (file) given.set(el, { file, picture, url }); else if (url) URL.revokeObjectURL(url);
  write(named(el, 'name'), file?.name ?? '');
  write(named(el, 'size'), file ? sizeOf(el, file.size) : '');
  // what the page said of the file of before is not true of this one
  image?.removeAttribute('srcset'); el.removeAttribute('data-broken');
  if (image && file && picture) image.src = url || picture; else image?.removeAttribute('src');
  sync(el);
}
/** The tile as it is now. Gives back what puts it there again, after another file was in it. */
export function lift(el) {
  const was = given.get(el), image = named(el, 'picture'), src = image?.getAttribute('src'), srcset = image?.getAttribute('srcset'), broken = el.hasAttribute('data-broken'), texts = ['name', 'size'].map(name => named(el, name)).filter(Boolean).map(one => [one, one.textContent]);
  return () => {
    if (was) show(el, was.file, was.picture); else { free(el); if (src) image.src = src; else image?.removeAttribute('src'); if (srcset) image.srcset = srcset; }
    for (const [one, text] of texts) write(one, text);
    el.toggleAttribute('data-broken', broken);
    sync(el);
  };
}

const came = e => { const el = e.target.dataset?.el === 'picture' && partOf(e, PART); if (el && !isControlled(el)) sync(el); };
/** The browser need not keep the picture of a tile that nobody sees; the file stays with the tile. */
const gone = el => { const was = given.get(el); if (was) { if (was.url) URL.revokeObjectURL(was.url); was.url = ''; was.gone = true; } };
define(PART, { sync, gone, on: { load: came, error: came } });
