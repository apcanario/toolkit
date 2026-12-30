// Fitted words: the words of an element with data-part="fit", or with data-fit beside another part, get smaller, 1 px at a time, until they are in their box. At the floor (12 px, or the value of data-fit) they stay, and the front end cuts them.
// New markup is fitted when it comes. The app calls fitAll() when it wrote other words, when the page has another width, when a hidden view is shown, and when the fonts are there.
import { define, within } from './core.js';

const FLOOR = 12;

/** Are the words wider than their place? scrollWidth is a whole number: words that are a part of a pixel too wide look right there, and the browser cuts them with three dots. */
function over(el) {
  const art = [...el.children].find(one => one.hasAttribute('data-art')); // what the look draws behind them is no word, and may be larger
  if (!art && el.scrollWidth > el.clientWidth) return true;
  const words = document.createRange(), s = getComputedStyle(el), sum = sides => sides.reduce((all, side) => all + parseFloat(s[side]), 0);
  const edge = sum(['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth']), own = parseFloat(s.width), place = s.boxSizing === 'border-box' ? own - edge : own;
  words.selectNodeContents(el);
  if (art) { if (el.lastChild !== art) el.append(art); words.setEndBefore(art); } // words that the app put after it a moment ago count too
  // how large it is seen: a parent can scale it
  const scale = el.getBoundingClientRect().width / (place + edge);
  return words.getBoundingClientRect().width > place * scale + 0.01;
}

export function fit(el, floor = +el.dataset.fit || FLOOR) {
  if (el.style.fontSize) el.style.fontSize = '';
  if (el.clientWidth === 0) return; // not in view: fitted when it is shown
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (size > floor && over(el)) el.style.fontSize = `${size -= 1}px`;
}
/**
 * Each one in `root`, in the order of the page: a smaller one can give its neighbour room.
 * @param {Document | ShadowRoot | Element} root
 */
export function fitAll(root = document, selector = '[data-fit], [data-part="fit"]') { for (const el of within(root, selector)) fit(el); }

define('fit', { opens(el) { fitAll(el); } });
