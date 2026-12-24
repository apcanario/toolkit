// Fitted words: the words of an element with data-part="fit", or with data-fit beside another part, get smaller, 1 px at a time, until they are in their box. At the floor (12 px, or the value of data-fit) they stay, and the front end cuts them.
// New markup is fitted when it comes. The app calls fitAll() when it wrote other words, when the page has another width, when a hidden view is shown, and when the fonts are there.
import { define, within } from './core.js';

const FLOOR = 12;

export function fit(el, floor = +el.dataset.fit || FLOOR) {
  if (el.style.fontSize) el.style.fontSize = '';
  if (el.clientWidth === 0) return; // not in view: fitted when it is shown
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && size > floor) el.style.fontSize = `${size -= 1}px`;
}
/**
 * Each one in `root`, in the order of the page: a smaller one can give its neighbour room.
 * @param {Document | ShadowRoot | Element} root
 */
export function fitAll(root = document, selector = '[data-fit], [data-part="fit"]') { for (const el of within(root, selector)) fit(el); }

define('fit', { opens(el) { fitAll(el); } });
