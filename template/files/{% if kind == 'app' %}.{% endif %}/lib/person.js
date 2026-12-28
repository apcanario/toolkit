// Person: a small picture of a person, or of a firm, and the name beside it. With no picture, with one that did not come, and until it is there, the letters of the name stand in its place.
// The name is a text of the page, so the picture has an empty alt: www.w3.org/WAI/tutorials/images/decorative/, read on 2026-12-28. The rule: parts/person.json.
import { define, isControlled, named, partOf, set } from './core.js';

const PART = 'person';
let cutter;
/** The first letter as a person sees it: with its accent, and all of a letter that is made of some signs. */
const first = word => { if (!Intl.Segmenter) return [...word][0]; cutter ??= new Intl.Segmenter(); return cutter.segment(word)[Symbol.iterator]().next().value.segment; };
/** The first letter of the first word and that of the last one; of one word one letter. A bracket or a dash is no word. */
export function lettersOf(name, lang) {
  const words = name.split(/\s+/).map(word => word.replace(/^[^\p{L}\p{N}]+/u, '')).filter(Boolean), up = text => { try { return text.toLocaleUpperCase(lang); } catch { return text.toUpperCase(); } }; // a language that the browser cannot read
  return (words.length > 1 ? [words[0], words.at(-1)] : words).map(word => first(up(first(word)))).join(''); // a large ß is two letters
}
/** Is the picture there? One that is on its way is not, also when the one of before still stands in its place. */
const isThere = picture => !!picture && picture.complete && picture.naturalWidth > 0;

function sync(el) {
  const letters = named(el, 'letters'), own = el.dataset.letters, name = named(el, 'name');
  if (!letters) return; // nobody is there yet: the face has no letters
  const text = own ?? lettersOf(name?.textContent ?? '', el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined);
  if ((name || own) && letters.textContent !== text) letters.textContent = text;
  set(el, 'data-is', isThere(named(el, 'picture')) ? 'picture' : 'letters');
}
const came = e => { const el = e.target.dataset?.el === 'picture' && partOf(e, PART); if (el && !isControlled(el)) sync(el); };
define(PART, { sync, on: { load: came, error: came } });
