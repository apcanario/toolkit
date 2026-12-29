// Markup: the elements of a component from the words and the values of an app, for the function make() of its script. No part of its own: ui/take.py brings it with a component that imports it.
// A word goes in as text and never as HTML, the names of elements and attributes are those of the library, and an address is one that a person can go to. So nothing that a person wrote becomes code in the page.
// The markup itself is that of parts/<name>.html: ui/tests/lib-own-markup.spec.ts holds the two together.

/** An element. attrs: an attribute that is true stands there with no value, and one that is null, undefined or false is left out. children: a string is text, and null or false is left out. */
export function node(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) if (value != null && value !== false) el.setAttribute(name, value === true ? '' : value);
  el.append(...children.flat().filter(child => child != null && child !== false));
  return el;
}
/** Is there a word? Blank ones are none, or a button would stand there with nothing on it. */
export const has = word => word != null && String(word).trim() !== '';
/** What a component cannot be without: words that a person reads or hears. Without them it stops here, and not with an empty button on the screen. */
export function needs(part, words, ...names) {
  for (const name of names) if (!Array.isArray(words?.[name]) && !has(words?.[name])) throw new Error(`toolkit parts: make() of ${part} needs ${name}`);
}
const GOES = ['http:', 'https:', 'mailto:', 'tel:'];
/** The address of a link, or none: one that would run a script, or show what a person wrote as a page (javascript:, data:, blob:), is left out. The link keeps its words then. An app that is a file or has a scheme of its own keeps that one. */
export function address(href) {
  try {
    const { protocol } = new URL(href, document.baseURI);
    return GOES.includes(protocol) || protocol === location.protocol && !['javascript:', 'data:', 'blob:'].includes(protocol) ? href : null;
  } catch { return null; }
}
