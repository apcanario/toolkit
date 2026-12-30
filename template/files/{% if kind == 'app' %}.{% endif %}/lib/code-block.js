// Code block: a piece of code that a person reads and copies. The app writes the text into a native <pre><code>; this colours its words by kind.
// It makes no element and does not touch the text: a word is marked with a range of the CSS Custom Highlight API, so what a person copies, finds and hears is what the app wrote. A browser with no such API shows it plain.
// The words by kind: code-words.js. The button to copy is the part `copy` round it: parts/code-block.html.
//   import './code-block.js'; import './copy.js'; import { mount } from './core.js'; mount(document);
import { define, named } from './core.js';
import { wordsOf } from './code-words.js';

const PART = 'code-block';
const drawn = new WeakMap(); // part -> [highlight, range] of each word that is marked
// The parts that were painted, held weakly. A highlight holds its ranges, and they hold their text: so a part that is out of the page gives its marks up, and takes them again when it is back.
// The library cannot say when: after stop() it says nothing, and it does not see that the host of a shadow root goes. So the changes of the page are looked at here.
const painted = new Set(), refs = new WeakMap(), away = new WeakSet();
let seen;

function clear(el) {
  for (const [highlight, range] of drawn.get(el) ?? []) highlight.delete(range);
  drawn.delete(el);
}

/** One highlight for each kind and for all parts: its name is `a-source-<kind>`, and the drawing gives it the colour. */
const highlightOf = kind => { const name = `a-source-${kind}`; if (!CSS.highlights.has(name)) CSS.highlights.set(name, new Highlight()); return CSS.highlights.get(name); };

function look() {
  for (const ref of painted) {
    const el = ref.deref();
    if (!el) painted.delete(ref);
    else if (!el.isConnected && drawn.has(el)) { clear(el); away.add(el); }
    else if (el.isConnected && away.has(el)) paint(el);
  }
}

/** Look at the document, and at each shadow root that the part stands in. */
function watch(el) {
  if (!refs.has(el)) refs.set(el, new WeakRef(el));
  painted.add(refs.get(el));
  seen ??= new MutationObserver(look);
  const roots = [el.ownerDocument];
  for (let root = el.getRootNode(); root.host; root = root.host.getRootNode()) roots.push(root);
  for (const root of roots) seen.observe(root, { subtree: true, childList: true });
}

function paint(el) {
  away.delete(el);
  clear(el);
  const code = named(el, 'text');
  if (!code) return;
  const nodes = [], walk = code.ownerDocument.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  let text = '';
  while (walk.nextNode()) { const node = /** @type {Text} */ (walk.currentNode); nodes.push([node, text.length]); text += node.data; }
  // the numbers are drawn from an attribute, so that no one copies or finds them; a line break at the end begins no line
  const numbers = named(el, 'numbers');
  if (numbers) numbers.setAttribute('data-lines', Array.from(text.replace(/\n$/, '').split('\n'), (_, i) => i + 1).join('\n'));
  if (!globalThis.CSS?.highlights) return;
  watch(el);
  const made = [];
  let at = 0; // the node in which the last word began: the words come in order
  const place = (offset, end) => {
    let i = at;
    while (i + 1 < nodes.length && (end ? nodes[i + 1][1] < offset : nodes[i + 1][1] <= offset)) i++;
    return [nodes[i][0], offset - nodes[i][1], i];
  };
  for (const [kind, from, to] of wordsOf(text, el.dataset.language)) {
    const range = new Range(), [first, start, i] = place(from), [last, stop] = (at = i, place(to, true));
    range.setStart(first, start);
    range.setEnd(last, stop);
    const highlight = highlightOf(kind);
    highlight.add(range);
    made.push([highlight, range]);
  }
  drawn.set(el, made);
}

define(PART, { sync: paint });
