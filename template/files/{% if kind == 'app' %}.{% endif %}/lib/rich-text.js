// Rich text: a text with paragraphs, headings, lists, bold, italic and links, as plain data. No part of its own: it is for text-editor, and for an app that shows such a text.
// The way in is one: read() goes through nodes that lie in no page and takes words and nine kinds of tags, and draw() makes new nodes from that. So no node, no attribute and no style of a foreign text ever comes into the page, and there is no list of what is bad that could have a hole.
//   A text is a list of blocks: { type: 'p' | 'h' | 'li', list: ['ul' | 'ol', ...] for an item, from the outside in, runs: [{ text, b, i, href }] }. "\n" in a run is a new line in the same block.
//   A place in it: { at: the block, n: how many letters stand before it there }.

const HTML = 'http://www.w3.org/1999/xhtml', WAYS = ['http:', 'https:', 'mailto:', 'tel:'];
/** What is no text: it goes with all that is in it. */
const NONE = new Set('script style template noscript noembed noframes head title meta link base object embed applet param iframe frame frameset canvas audio video source track map area img picture input select option textarea button datalist output progress meter dialog xmp plaintext listing'.split(' '));
/** Of these a person is told: they saw one where they copied it. */
const PICTURES = new Set('img picture video audio iframe object embed canvas'.split(' '));
const BLOCKS = new Set('p div section article main header footer nav aside blockquote pre address figure figcaption details summary form fieldset legend table caption thead tbody tfoot tr dl dt dd hr center body html'.split(' '));

// a form has its fields as names of its own: with a field "childNodes" in it, form.childNodes is that field. So each thing is asked of the browser itself, and not of the node
const ask = (kind, name) => { const { get } = globalThis[kind] ? Object.getOwnPropertyDescriptor(globalThis[kind].prototype, name) : {}; return node => get.call(node); };
const kidsOf = ask('Node', 'childNodes'), typeOf = ask('Node', 'nodeType'), wordsOf = ask('Node', 'textContent'), nextOf = ask('Node', 'nextSibling'), nameOf = ask('Element', 'localName'), spaceOf = ask('Element', 'namespaceURI'), styleOf = ask('HTMLElement', 'style');
const attr = (node, name) => Element.prototype.getAttribute.call(node, name);

/** A whole address that may stand in a link, or ''. Each other kind, as javascript: or data:, is none, and so is one that is only right on the page where it was copied. */
export function address(text) {
  let url;
  try { url = new URL(String(text ?? '').trim()); } catch { return ''; }
  return WAYS.includes(url.protocol) && (url.protocol[0] !== 'h' || url.hostname) ? url.href : '';
}
/** The same for what a person types: "mill.example" is a whole one too, and so is one for a mail. */
export function typedAddress(text) {
  const words = text.trim();
  if (/\s/.test(words)) return '';
  if (/^[^@/:]+@[\w-]+(\.[\w-]+)+$/.test(words)) return address(`mailto:${words}`);
  return address(/^[\w-]+(\.[\w-]+)+([/?#]|:\d|$)/.test(words) ? `https://${words}` : words);
}

export const lengthOf = block => block.runs.reduce((n, run) => n + run.text.length, 0);
export const textOf = block => block.runs.map(run => run.text).join('');
export const isEmpty = blocks => blocks.every(block => !textOf(block).trim());
const alike = (a, b) => !a.b === !b.b && !a.i === !b.i && (a.href ?? '') === (b.href ?? '');
/** Runs with one look are one run, and one with no letter is none. */
function join(runs) {
  const out = [];
  for (const run of runs) if (run.text) { const last = out.at(-1); if (last && alike(last, run)) out[out.length - 1] = { ...last, text: last.text + run.text }; else out.push(run); }
  return out;
}
/** The runs from letter a to letter b. */
function cut(runs, a, b = Infinity) {
  const out = []; let n = 0;
  for (const run of runs) { const from = Math.max(0, a - n), to = Math.min(run.text.length, b - n); if (from < to) out.push({ ...run, text: run.text.slice(from, to) }); n += run.text.length; }
  return out;
}
/** Each item one level deeper than the one before it at most, in the same lists: so it can be drawn, and read again as the same. */
function fix(blocks) {
  let before = [];
  return (blocks.length ? blocks : [{ type: 'p', list: [], runs: [] }]).map(block => {
    const list = block.type === 'li' ? [...before.slice(0, Math.max(0, block.list.length - 1)), block.list.at(-1) ?? 'ul'] : [];
    before = list;
    // a heading is bold as a whole
    return { type: block.type, list, runs: join(block.type === 'h' ? block.runs.map(({ b: _, ...run }) => run) : block.runs) };
  });
}

/** Nodes -> { blocks, points, lost }. The nodes may be anything, and nothing in them is changed.
    foreign: it was copied somewhere: spaces as a browser shows them, bold and italic that a style says, no empty paragraphs. saved: the same, but an empty paragraph stays, and so do spaces that are not the lines of a file. With neither the nodes are those of draw(), and each letter counts.
    points: [[node, offset]] -> the same places in the text. lost: there was a picture or a film. */
export function read(root, { foreign = false, saved = false, points = [] } = {}) {
  const blocks = [], found = points.map(() => null), squeeze = foreign || saved;
  let now = null, lost = false, early = [];
  const open = (type, list) => { now = { type, list, runs: [], size: 0, end: '' }; blocks.push(now); for (const i of early) found[i] = { at: blocks.length - 1, n: 0 }; early = []; return now; };
  const add = (text, ctx) => { const block = now ?? open(ctx.type, ctx.list); if (ctx.item) ctx.item.block = block; block.runs.push({ text, ...ctx.b && { b: true }, ...ctx.i && { i: true }, ...ctx.href && { href: ctx.href } }); block.size += text.length; block.end = text.at(-1); };
  const mark = (node, offset, more = 0) => points.forEach(([one, at], i) => { if (!found[i] && one === node && at === offset) { if (now) found[i] = { at: blocks.length - 1, n: now.size + more }; else if (!early.includes(i)) early.push(i); } });
  const words = (node, ctx) => {
    let text = node.data;
    if (squeeze) {
      text = text.replace(/[\0-\x08\x0b\x0e-\x1f\x7f]/g, '');
      // a plain space, as Safari copies it
      if (foreign && node.parentElement?.className === 'Apple-converted-space') text = text.replaceAll('\u00a0', ' ');
      if (!ctx.pre) {
        const lines = foreign ? /[ \t\r\n\f]+/g : /[ ]*[\t\r\n\f][ \t\r\n\f]*/g, first = !now?.size, loose = foreign || !ctx.own || /^[ ]*[\t\r\n\f]/.test(text);
        text = text.replace(lines, ' ');
        if (loose && (first || /[ \n]/.test(now.end))) text = text.replace(/^ +/, '');
        if (now) now.loose = false;
        if (text && (foreign || /[\t\r\n\f][ ]*$/.test(node.data))) { add(text, ctx); now.loose = true; return; }
      }
    } else points.forEach(([one, at], i) => { if (one === node) { if (now || text) { if (!now) open(ctx.type, ctx.list); found[i] = { at: blocks.length - 1, n: now.size + Math.min(at, text.length) }; } else if (!early.includes(i)) early.push(i); } });
    if (text) add(text, ctx);
  };
  const inside = (el, ctx) => { let k = 0; for (const node of kidsOf(el)) { mark(el, k++); walk(node, ctx); } mark(el, k); };
  /** A block of its own. One with nothing in it is a line that a person left free, but not in what was copied. */
  const block = (el, ctx) => { now = null; const had = blocks.length; inside(el, ctx); if (blocks.length === had && !foreign) open(ctx.type, ctx.list); now = null; };
  function walk(node, ctx) {
    if (typeOf(node) === 3) return words(node, ctx);
    if (typeOf(node) !== 1) return;
    const tag = nameOf(node), is = spaceOf(node) === HTML;
    if (PICTURES.has(tag) && attr(node, 'width') !== '1') lost = true;
    if (!is || NONE.has(tag)) return;
    const raw = squeeze ? attr(node, 'style') ?? '' : '', style = raw ? styleOf(node) : null;
    // what nobody saw where it was copied does not come in unseen. mso-list: the sign that Word sets before an item
    if (squeeze && attr(node, 'hidden') !== null || style && (style.display === 'none' || style.visibility === 'hidden' || /mso-list:\s*ignore/i.test(raw))) return;
    if (tag === 'br') { if (/Apple-interchange-newline/.test(attr(node, 'class') ?? '')) return; return add('\n', ctx); }
    const next = { ...ctx, pre: ctx.pre || tag === 'pre' };
    if (tag === 'b' || tag === 'strong') next.b = true;
    if (tag === 'i' || tag === 'em') next.i = true;
    if (style?.fontWeight) next.b = /^(bold|bolder|[6-9]\d\d)$/.test(style.fontWeight);
    if (style?.fontStyle) next.i = /^(italic|oblique)/.test(style.fontStyle);
    if (tag === 'a' && attr(node, 'href') !== null) next.href = address(attr(node, 'href'));
    if (tag === 'ul' || tag === 'ol') { now = null; if (ctx.item) ctx.item.block = null; inside(node, { ...next, type: 'li', list: [...ctx.list, tag], item: null }); now = null; if (ctx.item) ctx.item.block = null; return; }
    const word = foreign && /mso-list:\s*l\d+\s+level(\d)/i.exec(raw);
    if (tag === 'li' || word) {
      const kind = word ? /^\W*\w{1,4}[.)]/.test(wordsOf(node).trim()) ? 'ol' : 'ul' : '';
      const list = word ? Array(+word[1]).fill(kind) : ctx.list.length ? ctx.list : ['ul'];
      return block(node, { ...next, own: true, type: 'li', list, item: { block: null } });
    }
    const head = /^h[1-6]$/.test(tag);
    if (!head && !BLOCKS.has(tag)) return /^t[dh]$/.test(tag) ? (now?.size && add(' ', ctx), inside(node, next)) : inside(node, next);
    // two paragraphs in one item are one item of two lines
    if (ctx.item) { if (ctx.item.block && now === ctx.item.block && now.size && now.end !== '\n') add('\n', ctx); if (ctx.item.block) now = ctx.item.block; inside(node, next); if (now?.size && now.end !== '\n' && nextOf(node)) add('\n', ctx); return; }
    block(node, head ? { ...next, own: true, type: 'h' } : { ...next, own: ctx.own || tag === 'p', type: ctx.type === 'h' ? 'h' : 'p' });
  }
  inside(root, { type: 'p', list: [], item: null });
  for (const one of blocks) {
    if (squeeze) { const text = textOf(one); if (foreign || one.loose) one.runs = cut(one.runs, 0, text.replace(foreign ? /\s+$/ : / +$/, '').length); }
    // the last new line of a block has no line of its own: it only keeps the block open
    else if (one.end === '\n') one.runs = cut(one.runs, 0, one.size - 1);
    if (saved && textOf(one).endsWith('\n')) one.runs = cut(one.runs, 0, lengthOf(one) - 1);
  }
  const kept = foreign ? blocks.filter(one => textOf(one).trim()) : blocks, whole = fix(kept);
  const last = { at: whole.length - 1, n: lengthOf(whole.at(-1)) };
  return { blocks: whole, points: found.map(one => one ? { at: one.at, n: Math.min(one.n, lengthOf(whole[one.at])) } : last), lost };
}
/** The text of a string of HTML. It is read in a document of its own, where no script runs and nothing is fetched. */
export const readHtml = (html, more) => { const page = new DOMParser().parseFromString(html, 'text/html'); return read(Document.prototype.querySelector.call(page, 'body') ?? document.createDocumentFragment(), more); };
/** The text of plain words: an empty line begins a new paragraph. */
export const readWords = words => fix(words.replace(/\r\n?/g, '\n').replace(/[\0-\x08\x0b\x0e-\x1f\x7f]/g, '').split(/\n{2,}/).filter(Boolean).map(text => ({ type: 'p', list: [], runs: [{ text: text.replace(/^\n|\n$/g, '') }] })).filter(textOf));

/** New nodes for a text. The one place that makes them: p, a heading, ul, ol, li, strong, em, a with a href, br, and words. */
export function draw(blocks, heading = 3) {
  const out = document.createDocumentFragment(), make = name => document.createElement(name), stack = [];
  for (const { type, list, runs } of blocks) {
    const el = make(type === 'h' ? `h${heading}` : type);
    while (stack.length > list.length) stack.pop();
    if (list.length && stack.length === list.length && stack.at(-1).localName !== list.at(-1)) stack.pop();
    while (stack.length < list.length) { const one = make(list[stack.length]); (stack.at(-1)?.lastElementChild ?? out).append(one); stack.push(one); }
    (stack.at(-1) ?? out).append(el);
    let link = null;
    for (const run of runs) {
      const href = run.href ? address(run.href) : '';
      if (!href) link = null; else if (link?.run !== run.href) { link = { run: run.href, el: make('a') }; link.el.setAttribute('href', href); el.append(link.el); }
      let to = link?.el ?? el;
      if (run.b) { const b = make('strong'); to.append(b); to = b; }
      if (run.i) { const i = make('em'); to.append(i); to = i; }
      run.text.split('\n').forEach((text, k) => { if (k) to.append(make('br')); if (text) to.append(text); });
    }
    const text = runs.map(run => run.text).join('');
    if (!text || text.endsWith('\n')) el.append(make('br')); // with nothing after it, a line has no height
  }
  return out;
}
/** The text as a string of HTML: what goes to the server. '' when there is no word in it. */
export function htmlOfBlocks(blocks, heading) { if (isEmpty(blocks)) return ''; const box = document.createElement('div'); box.append(draw(blocks, heading)); return box.innerHTML; }
/** Clean nodes for a page that shows a text which somebody wrote: element.replaceChildren(cleanNodes(html)). */
export const cleanNodes = (html, heading) => { const { blocks } = readHtml(html, { saved: true }); return isEmpty(blocks) ? document.createDocumentFragment() : draw(blocks, heading); };

/** Where a place stands in the nodes of draw(): [node, offset]. */
export function placeIn(root, { at, n }) {
  const el = [...root.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li')][at];
  let left = n, last = [el, 0];
  const walk = node => {
    for (const one of node.childNodes) {
      if (one.nodeType === 3) { if (left <= one.data.length) { last = [one, left]; return true; } left -= one.data.length; last = [one, one.data.length]; }
      else if (one.localName === 'br') { const i = [...node.childNodes].indexOf(one); if (!left) { last = [node, i]; return true; } left--; last = [node, i + 1]; if (!left && one.nextSibling?.nodeType === 3) { last = [one.nextSibling, 0]; return true; } if (!left) return true; }
      else if (!/^[uo]l$/.test(one.localName) && walk(one)) return true;
    }
    return false;
  };
  if (el) walk(el);
  return el ? last : [root, 0];
}

const inside = (blocks, from, to, change) => blocks.map((block, k) => {
  if (k < from.at || k > to.at) return block;
  const a = k === from.at ? from.n : 0, b = k === to.at ? to.n : Infinity;
  return { ...block, runs: join([...cut(block.runs, 0, a), ...cut(block.runs, a, b).map(change), ...cut(block.runs, b)]) };
});
/** Bold, italic or a link on the letters between two places. key: 'b', 'i' or 'href'. */
export const mark = (blocks, from, to, key, value) => inside(blocks, from, to, ({ [key]: _, ...run }) => value ? { ...run, [key]: value } : run);
/** The run that a letter typed at this place goes on with. */
export function runAt(blocks, { at, n }) { let left = n; for (const run of blocks[at].runs) { if (left <= run.text.length && (left || !n)) return run; left -= run.text.length; } return null; }
export const lettersOf = (blocks, from, to) => blocks.slice(from.at, to.at + 1).flatMap((block, k) => cut(block.runs, k ? 0 : from.n, from.at + k === to.at ? to.n : Infinity));
/** The link that a place stands in: { href, from, to }, or null. */
export function linkAt(blocks, { at, n }) {
  let from = 0;
  const runs = blocks[at].runs;
  for (let k = 0; k < runs.length; k++) {
    const { href } = runs[k]; let to = from + runs[k].text.length;
    if (href) while (runs[k + 1]?.href === href) to += runs[++k].text.length;
    if (href && n >= from && n <= to) return { href, from: { at, n: from }, to: { at, n: to } };
    from = to;
  }
  return null;
}
/** Another kind of block for each one between two places: 'p', 'h', 'ul' or 'ol'. An item stays as deep as it is. */
export const turnInto = (blocks, from, to, kind) => fix(blocks.map((block, k) => k < from.at || k > to.at ? block : /l$/.test(kind) ? { ...block, type: 'li', list: [...block.list.slice(0, -1), kind] } : { ...block, type: kind, list: [] }));
/** One step out: an item of a list in a list, then an item, then a paragraph. */
export const stepOut = (blocks, at) => fix(blocks.map((block, k) => k !== at ? block : block.list.length > 1 ? { ...block, list: block.list.slice(0, -1) } : { ...block, type: 'p', list: [] }));
/** What stands between two places goes, and `add` comes there. Gives back { blocks, to: the place after it }. */
export function replace(blocks, from, to, add = []) {
  const a = blocks[from.at], b = blocks[to.at], before = cut(a.runs, 0, from.n), after = cut(b.runs, to.n), rest = [blocks.slice(0, from.at), blocks.slice(to.at + 1)];
  if (!add.length) return { blocks: fix([...rest[0], { ...a, runs: [...before, ...after] }, ...rest[1]]), to: from };
  // paragraphs in a list are items of it
  const come = add.map(one => one.type === 'p' && a.type === 'li' ? { ...one, type: 'li', list: a.list } : one), plain = add[0].type === 'p';
  const list = !before.length && !(plain && add.length === 1) ? come : plain ? [{ ...a, runs: [...before, ...come[0].runs] }, ...come.slice(1)] : [{ ...a, runs: before }, ...come];
  const last = list.length - 1, end = lengthOf(list[last]);
  list[last] = { ...list[last], runs: [...list[last].runs, ...after] };
  return { blocks: fix([...rest[0], ...list, ...rest[1]]), to: { at: from.at + last, n: end } };
}
/** A new paragraph at a place. Gives back { blocks, to }. */
export function split(blocks, { at, n }) {
  const block = blocks[at], after = cut(block.runs, n);
  if (block.type !== 'p' && !lengthOf(block)) return { blocks: stepOut(blocks, at), to: { at, n: 0 } };
  // after a heading comes text, and before one a free line
  const [one, two] = block.type !== 'h' ? [block, block] : !after.length ? [block, { type: 'p', list: [] }] : !n ? [{ type: 'p', list: [] }, block] : [block, block];
  return { blocks: fix([...blocks.slice(0, at), { ...one, runs: cut(block.runs, 0, n) }, { ...two, runs: after }, ...blocks.slice(at + 1)]), to: { at: at + 1, n: 0 } };
}
