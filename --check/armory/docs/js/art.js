const load = async () => ({});
const LISTS = new Map(), ARTS = new WeakMap();
let files, drawings;
const file = () => files ??= load();
export const instruments = async () => (await file()).instruments ?? {};
function listOf(names) {
  if (!LISTS.has(names)) {
    let of = names.replace(/(^|,)\s*([\w-]+)/g, '$1[data-part="$2"]');
    try { document.documentElement.matches(of); } catch (error) { reportError(error); of = ''; }
    LISTS.set(names, of);
  }
  return LISTS.get(names);
}
export function unart(el) {
  const own = ARTS.get(el);
  if (own) { own.off.abort(); own.art.remove(); el.removeAttribute('data-with-art'); ARTS.delete(el); }
}
export function adorn(el, names) {
  const list = names && listOf(names);
  let own = ARTS.get(el);
  if (!list && !own) return;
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
  const alone = [...el.childNodes].some(n => n !== own.art && (n.nodeType === 1 || n.data?.trim())) ? '' : 'alone';
  if (own.art.getAttribute('data-art') !== alone) own.art.setAttribute('data-art', alone);
  if (el.lastChild !== own.art) el.append(own.art);
}
const drawn = draw => { try { const again = draw?.(); return typeof again === 'function' ? again : null; } catch (error) { reportError(error); } };
