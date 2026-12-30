// The place for art: an <i data-art> as the last child of each part that the look names in --a-art, as `--a-art: sheet, button[data-kind="main"]`. The look fills it with CSS, or with its draw.js.
// It is inert: nobody hears it, no key goes into it and no press ends on it. The base takes it out of the layout (art.css). core.js asks for this file when a look names the first part, and not before.
// What the look draws, as { sheet(place, part, { signal }) { ... } }: ui/docs/pages/make-a-look.md, "A wild theme". take.py writes the next line anew for a look that has a draw.js.
const load = async () => ({});
const LISTS = new Map(), ARTS = new WeakMap();
let files, drawings;
const file = () => files ??= load();
/** The drawings of the look for the instruments: `export const instruments = { radar: { frame(…) {} } }` in its draw.js. draw/ink.js asks, when the look says --a-ink-by: theme. */
export const instruments = async () => (await file()).instruments ?? {};
/** The list of a look as a selector. One that is written wrong says so, and the page works with no art. */
function listOf(names) {
  if (!LISTS.has(names)) {
    let of = names.replace(/(^|,)\s*([\w-]+)/g, '$1[data-part="$2"]');
    try { document.documentElement.matches(of); } catch (error) { reportError(error); of = ''; }
    LISTS.set(names, of);
  }
  return LISTS.get(names);
}
/** The part goes, or its look asks no more. */
export function unart(el) {
  const own = ARTS.get(el);
  if (own) { own.off.abort(); own.art.remove(); el.removeAttribute('data-with-art'); ARTS.delete(el); }
}
/** Give the part its place, or take it away. names: what stands in --a-art, "" for none. */
export function adorn(el, names) {
  const list = names && listOf(names);
  let own = ARTS.get(el);
  if (!list && !own) return;
  // an old markup in its cell is drawn by hand, and has no such place
  const cell = el.closest('[data-cell]');
  if (!list || !el.matches(list) || el.matches('dialog[data-el="view"]') /* the large picture is a sheet too: a drawing would cover it */ || cell && !el.closest('[data-place]') && !cell.querySelector(':scope > [data-place]')) return unart(el);
  if (own?.art.parentNode !== el) {
    unart(el);
    for (const one of [...el.children]) if (one.hasAttribute('data-art')) one.remove(); // the part is a copy of another one, with its art
    const art = document.createElement('i'), off = new AbortController();
    art.inert = true;
    art.setAttribute('aria-hidden', 'true');
    ARTS.set(el, own = { art, off, again: null });
    el.setAttribute('data-with-art', ''); // for the CSS: a :has() would be asked of each part of a page, also where nobody has art
    drawings ??= file().then(file => file.default ?? {}, error => { console.error(error); return {}; });
    drawings.then(all => { if (!off.signal.aborted) own.again = drawn(() => all[el.dataset.part]?.(art, el, { signal: off.signal })); });
  } else drawn(own.again);
  // "alone": nothing else is in the part, as in a button that has a sign for its words
  const alone = [...el.childNodes].some(n => n !== own.art && (n.nodeType === 1 || n.data?.trim())) ? '' : 'alone';
  if (own.art.getAttribute('data-art') !== alone) own.art.setAttribute('data-art', alone);
  if (el.lastChild !== own.art) el.append(own.art);
}
/** A drawing that breaks says so, and the part goes on. */
const drawn = draw => { try { const again = draw?.(); return typeof again === 'function' ? again : null; } catch (error) { reportError(error); } };
