// Continue: a link back to the last page that a person read, or a link to begin when there is none. What is kept, and where, is the app's.
// It comes from github.com/apcanario/learning at 9daef92: kit/shell.js:247 to :260.
//   import { resume } from './continue.js';   resume(part, { href: '#unit-7', words: '7 The walls' });   resume(part, null)
import { define, named, set } from './core.js';

/** The place to go back to, or null: then the way to begin is there. */
export function resume(el, place) {
  const link = named(el, 'link'), start = named(el, 'start'), words = named(el, 'words');
  if (place) {
    set(link, 'href', place.href);
    if (words && words.textContent !== place.words) words.textContent = place.words;
  }
  link.hidden = !place;
  if (start) start.hidden = !!place;
}

define('continue', {});
