// Text editor: a field in which a person writes with headings, lists, bold, italic and links, with the tools in a bar over it. In a `field`: label, hint and error are of field.js, the bar is the part `toolbar`.
// The value is that of a native textarea that nobody sees: clean HTML, so it goes with the form, can be `required`, and comes back with a reset. What stands in it is read as data and drawn anew (rich-text.js), so no foreign code gets into the page: not by a paste, not by a drop, and not by a text that was saved long ago.
// The letters are typed by the browser. All else is done here on the data, so it is the same in each browser, and the way back takes back each step. Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ and https://www.w3.org/TR/input-events-2/ . The rule: parts/text-editor.json.
import { afterReset, all, define, give, idOf, isControlled, isOff, named, partOf, send, set, sync } from './core.js';
import { judge, outside, withSets } from './entry.js';
import { hide, isOpen, listens, show } from './hang.js';
import './button.js';
import './toolbar.js';
import { address, draw, htmlOfBlocks, isEmpty, lengthOf, lettersOf, linkAt, mark, placeIn, read, readHtml, readWords, replace, runAt, split, stepOut, textOf, turnInto, typedAddress } from './rich-text.js';

const PART = 'text-editor', MINE = `[data-part="${PART}"]`, BOX = `${MINE} > [data-el="box"]`, LIT = 'text-editor', REST = 1000, STEPS = 200; // ms without a letter that end a step of the way back; how many steps there are
const KIND = { heading: 'h', bullets: 'ul', numbers: 'ol' }, LOOK = { bold: 'b', italic: 'i' };
const worlds = new WeakMap(), worldOf = el => { let w = worlds.get(el); if (!w) worlds.set(el, w = { past: [], next: [] }); return w; };
const inputOf = el => named(el, 'input'), areaOf = el => named(el, 'area'), toolbarOf = el => named(el, 'toolbar');
const can = el => { const input = inputOf(el); return !!input && !input.matches(':disabled') && !input.readOnly; };
const levelOf = el => /^[2-6]$/.test(el.dataset.heading) ? +el.dataset.heading : 3;
const hideIt = (one, off) => { if (one && one.hidden !== off) one.hidden = off; };
const shared = listens(BOX, box => !can(box.closest(MINE)));
const same = (a, b) => a.at === b.at && a.n === b.n, order = (a, b) => a.at - b.at || a.n - b.n;
const holds = el => { const area = areaOf(el); return !!area && area.getRootNode().activeElement === area; };

/** One who marks a whole line gets the beginning of the next one with it, which nobody sees: for a tool the mark ends at the line. */
const trimmed = now => now.to.n || now.to.at === now.from.at ? now : { ...now, to: { at: now.to.at - 1, n: lengthOf(now.blocks[now.to.at - 1]) } };

/** What is marked in the area: [[node, offset], [node, offset]] in the order of the page, or null. In a shadow root each browser has its own way to say it. */
function marked(area) {
  const root = area.getRootNode(), own = root.getSelection?.() ?? document.getSelection();
  let range = own?.rangeCount ? own.getRangeAt(0) : null;
  if ((!range || !area.contains(range.startContainer)) && root !== document && own?.getComposedRanges) range = own.getComposedRanges({ shadowRoots: [root] })[0] ?? own.getComposedRanges(root)[0];
  return range && area.contains(range.startContainer) && area.contains(range.endContainer) ? [[range.startContainer, range.startOffset], [range.endContainer, range.endOffset]] : null;
}
/** The text as it stands in the area now, with what is marked in it. */
function look(el) {
  const area = areaOf(el), w = worldOf(el), points = holds(el) ? marked(area) : null, now = read(area, { points: points ?? [] });
  const [from, to] = points ? now.points : [w.from, w.to].map(place => { const at = Math.min(place?.at ?? 0, now.blocks.length - 1); return { at, n: Math.min(place?.n ?? 0, lengthOf(now.blocks[at])) }; });
  return { blocks: now.blocks, from, to };
}
/** The caret, or what is marked, to these two places; and so far down that one sees it. */
function choose(el, from, to) {
  const w = worldOf(el), area = areaOf(el);
  Object.assign(w, { from, to });
  if (!holds(el)) return;
  const own = area.getRootNode().getSelection?.() ?? document.getSelection(), a = placeIn(area, from), b = placeIn(area, to);
  own.setBaseAndExtent(...a, ...b);
  reveal(area, to);
}
/** The last line of the words between two places, or the place itself. */
function lineOf(area, from, to) {
  const range = document.createRange(), end = placeIn(area, to);
  range.setStart(...placeIn(area, from)); range.setEnd(...end);
  return [...range.getClientRects()].at(-1) ?? (end[0].nodeType === 1 ? end[0] : end[0].parentElement).getBoundingClientRect();
}
/** The same line, at the edge of the area when it was scrolled out of it: the box stays while one can see the text. */
const within = (line, box) => new DOMRect(Math.min(Math.max(line.x, box.x), box.right), Math.min(Math.max(line.y, box.y), Math.max(box.y, box.bottom - line.height)), Math.min(line.width, box.width), line.height);
/** The area scrolls so far that one sees this place. */
function reveal(area, to) {
  const r = lineOf(area, to, to), box = area.getBoundingClientRect(), air = 8;
  if (r.bottom > box.bottom - air) area.scrollTop += r.bottom - box.bottom + air; else if (r.top < box.top + air) area.scrollTop -= box.top + air - r.top;
}
/** New nodes in the area, only when it has others: what the browser typed is mostly right as it is. Gives back the HTML. */
function paint(el, { blocks, from, to }) {
  const area = areaOf(el), box = document.createElement('div');
  box.append(draw(blocks, levelOf(el)));
  const html = box.innerHTML;
  if (html !== area.innerHTML) { area.replaceChildren(...box.childNodes); choose(el, from, to); } else Object.assign(worldOf(el), { from, to });
  return isEmpty(blocks) ? '' : html;
}
/** The value of the textarea, and what the bar says. */
function carry(el, { blocks }, html) {
  const w = worldOf(el), input = inputOf(el), area = areaOf(el);
  area.toggleAttribute('data-empty', blocks.length === 1 && blocks[0].type === 'p' && !textOf(blocks[0]));
  w.value = html;
  if (input.value !== html) input.value = html;
  // the browser makes it "\n" in each case, and then it is no other text
  w.value = input.value;
}
/** What each tool says for the place where one writes. */
function tell(el, now = look(el)) {
  const bar = toolbarOf(el), w = worldOf(el), { blocks, from, to } = trimmed(now);
  if (!bar) return;
  // before a person was in it no place is theirs, and no tool is on
  if (!w.went) { for (const tool of all(bar, '[data-el="tool"]')) { if (tool.hasAttribute('aria-pressed')) set(tool, 'aria-pressed', false); if (/^(un|re)do$/.test(tool.value)) set(tool, 'aria-disabled', true); } return; }
  const some = blocks.slice(from.at, to.at + 1), letters = same(from, to) ? [] : lettersOf(blocks, from, to), next = { ...runAt(blocks, from), ...waits(w, from) };
  for (const tool of all(bar, '[data-el="tool"]')) {
    const name = tool.value, look = LOOK[name];
    if (look) { set(tool, 'aria-pressed', letters.length ? letters.every(run => run[look]) : !!next[look]); set(tool, 'aria-disabled', look === 'b' && some.every(block => block.type === 'h')); }
    else if (KIND[name]) set(tool, 'aria-pressed', some.every(block => (block.list.at(-1) ?? block.type) === KIND[name]));
    else if (name === 'link') set(tool, 'aria-pressed', letters.length ? letters.every(run => run.href) : !!linkAt(blocks, from));
    else if (name === 'undo') set(tool, 'aria-disabled', !w.past.length);
    else if (name === 'redo') set(tool, 'aria-disabled', !w.next.length);
  }
}
/** What was chosen for the next letter, while the caret is still there. */
const waits = (w, at) => w.waits && same(w.waits.at, at) ? w.waits.look : null;

/** A new state: into the area, the value, the way back and the bar. kind: letters that are typed one after the other are one step. */
function put(el, now, kind = '') {
  const w = worldOf(el), time = Date.now(), goes = kind && kind === w.kind && time - w.time < REST;
  if (!goes && w.now) { w.past.push(w.now); if (w.past.length > STEPS) w.past.shift(); }
  Object.assign(w, { now, next: [], kind, time });
  carry(el, now, paint(el, now)); tell(el, now);
}
/** The app and the field hear it. ours: the browser typed nothing, so it says nothing. */
function said(el, ours) {
  const w = worldOf(el), field = el.closest('[data-part="field"]');
  w.dirty = true;
  if (ours) { w.quiet = true; areaOf(el).dispatchEvent(new Event('input', { bubbles: true, composed: true })); w.quiet = false; }
  if (field && named(field, 'input') === inputOf(el)) judge(field, false);
}
const change = (el, now, kind) => { hideIt(named(el, 'lost'), true); put(el, now, kind); said(el, true); };
/** The value of the textarea came from the app, or from a reset. */
function load(el) {
  const w = worldOf(el), at = { at: 0, n: 0 }, { blocks } = readHtml(inputOf(el).value, { saved: true });
  Object.assign(w, { past: [], next: [], kind: '', from: at, to: at, waits: null, dirty: false, now: { blocks, from: at, to: at } });
  hideIt(named(el, 'lost'), true);
  carry(el, w.now, paint(el, w.now)); tell(el, w.now);
}
/** The browser typed something: the area is read, and drawn again where it is not as it should be. */
function typed(el, kind, data) {
  const w = worldOf(el), now = look(el), start = w.start;
  // cut, and nothing is left: the list goes too
  if (kind === 'deleteByCut' && now.blocks.length === 1 && !lengthOf(now.blocks[0])) now.blocks = stepOut(now.blocks, 0);
  w.start = null;
  // the new letters get what was chosen for them, and one after a link is no part of it
  if (start?.look && start.at.at === now.to.at && now.to.n > start.at.n) for (const [key, value] of Object.entries(start.look)) now.blocks = mark(now.blocks, start.at, now.to, key, value);
  w.waits = null;
  put(el, now, kind); said(el, false);
  // a word with the space after it is one step
  if (/\s/.test(data ?? '')) w.kind = '';
}
/** What the next letters look like, when that is not what the browser would do. */
function begin(el, now) {
  const w = worldOf(el), look = { ...waits(w, now.from) }, link = linkAt(now.blocks, now.from);
  if (link && same(now.from, link.to) && same(now.from, now.to)) look.href = '';
  w.start = { at: now.from, look };
}

/** Foreign or not: what is put in at a place. */
function add(el, now, blocks) { const { blocks: all, to } = replace(now.blocks, now.from, now.to, blocks); change(el, { blocks: all, from: to, to }); }
/** What came with a paste or a drop. Of its HTML only the words and the nine tags are taken; with none it is plain words. */
function come(el, data, now) {
  const html = data.getData('text/html'), words = data.getData('text/plain'), files = [...data.files ?? []], got = html ? readHtml(html, { foreign: true }) : { blocks: [], lost: false };
  // with no word in the HTML, as of a button, the plain words are what was copied. One space is a word too
  if (isEmpty(got.blocks) && !got.lost) got.blocks = words.trim() ? readWords(words) : /^[ \u00a0]+$/.test(words) ? [{ type: 'p', list: [], runs: [{ text: ' ' }] }] : [];
  const lost = got.lost || files.length > 0 && !words, url = !/\s/.test(words.trim()) && /^https?:/i.test(words.trim()) ? address(words) : '', empty = !got.blocks.some(lengthOf);
  if (url && !html) got.blocks = [{ type: 'p', list: [], runs: [{ text: words.trim(), href: url }] }];
  if (empty && !lost || !send(el, { html: htmlOfBlocks(got.blocks, levelOf(el)), lost, files })) return;
  // a space at the end of some copied words is one of them. In HTML a space there says nothing
  if (html && got.blocks.length === 1 && got.blocks[0].type === 'p' && !empty) { const { runs } = got.blocks[0]; if (/^[ \u00a0]\S/.test(words)) runs.unshift({ text: ' ' }); if (/\S[ \u00a0]$/.test(words)) runs.push({ text: ' ' }); }
  // an address on words that are marked makes a link of them
  if (url && !same(now.from, now.to)) change(el, { ...now, blocks: mark(now.blocks, now.from, now.to, 'href', url) });
  else if (!empty) add(el, now, got.blocks);
  hideIt(named(el, 'lost'), !lost);
}
/** One step back, or forth again. */
function step(el, back) {
  const w = worldOf(el), [from, to] = back ? [w.past, w.next] : [w.next, w.past], now = from.pop();
  if (!now) return;
  to.push(w.now);
  Object.assign(w, { now, kind: '', waits: null });
  hideIt(named(el, 'lost'), true);
  carry(el, now, paint(el, now)); choose(el, now.from, now.to); tell(el, now); said(el, true);
}
/** What a tool does, by its value. */
function act(el, name) {
  if (!can(el) || isControlled(el)) return;
  const w = worldOf(el), now = trimmed(look(el)), { blocks, from, to } = now, look_ = LOOK[name], kind = KIND[name];
  if (w.now) Object.assign(w.now, { from, to });
  if (name === 'undo' || name === 'redo') return step(el, name === 'undo');
  if (name === 'link') return ask(el, now);
  if (look_) {
    const letters = lettersOf(blocks, from, to);
    if (letters.length) return change(el, { ...now, blocks: mark(blocks, from, to, look_, !letters.every(run => run[look_])) });
    // with nothing marked it is for the next letters
    const next = { ...runAt(blocks, from), ...waits(w, from) };
    w.waits = { at: from, look: { ...waits(w, from), [look_]: !next[look_] } };
    return tell(el, now);
  }
  if (kind) change(el, { ...now, blocks: turnInto(blocks, from, to, blocks.slice(from.at, to.at + 1).every(block => (block.list.at(-1) ?? block.type) === kind) ? 'p' : kind) });
}
/** The box for the address of a link, at the words that it is for, so it does not lie over them. */
function ask(el, now) {
  const w = worldOf(el), box = named(el, 'box'), field = box && named(box, 'address'), area = areaOf(el);
  if (!field) return;
  const link = linkAt(now.blocks, now.from);
  // the whole link counts, also when only a letter of it is marked
  w.link = link && order(now.to, link.to) <= 0 ? { ...link, old: true } : { from: now.from, to: now.to, old: lettersOf(now.blocks, now.from, now.to).some(run => run.href) };
  field.value = link?.href ?? '';
  hideIt(named(box, 'refused'), true); set(field, 'aria-invalid', false);
  hideIt(named(box, 'remove'), !w.link.old);
  // the words stay marked while the focus is in the box
  if (globalThis.CSS?.highlights && !same(w.link.from, w.link.to)) { const range = document.createRange(); range.setStart(...placeIn(area, w.link.from)); range.setEnd(...placeIn(area, w.link.to)); CSS.highlights.set(LIT, new Highlight(range)); }
  Object.assign(w, { from: now.from, to: now.to });
  const { from, to } = w.link;
  reveal(area, to);
  // the focus goes back to the text, and not to the tool
  if (show(box, { getBoundingClientRect: () => within(lineOf(area, from, to), area.getBoundingClientRect()), of: area, focus: () => area.focus({ preventScroll: true }) })) { field.focus({ preventScroll: true }); field.select(); }
}
/** The answer of the box. away: the link goes and its words stay. */
function link(el, away) {
  const w = worldOf(el), box = named(el, 'box'), field = named(box, 'address'), href = away ? '' : typedAddress(field.value), now = look(el), { from, to } = w.link ?? now;
  if (!href && !away) { hideIt(named(box, 'refused'), false); set(field, 'aria-invalid', true); return field.focus(); }
  hide(box);
  if (!same(from, to)) return change(el, { blocks: mark(now.blocks, from, to, 'href', href), from: to, to });
  add(el, { ...now, from, to }, [{ type: 'p', list: [], runs: [{ text: field.value.trim(), href }] }]);
}

/** What the browser is about to do. Letters are its own; what goes over the edge of a paragraph, and each look, is done here. */
function before(el, e) {
  const w = worldOf(el), type = e.inputType, now = look(el), { blocks, from, to } = now, one = same(from, to), mine = !w.composing && e.cancelable;
  if (w.now && !w.composing) Object.assign(w.now, { from, to });
  if (isControlled(el)) { if (/^insertFrom/.test(type)) e.preventDefault(); return; }
  if (type.startsWith('format')) { e.preventDefault(); const name = { formatBold: 'bold', formatItalic: 'italic' }[type]; if (name) act(el, name); return; }
  if (type === 'historyUndo' || type === 'historyRedo') { e.preventDefault(); return step(el, type === 'historyUndo'); }
  // a keyboard that puts in a picture or a piece of a page, with no paste
  if (/^insertFrom(Paste|Drop|Yank)|^insertLink$/.test(type)) { e.preventDefault(); if (e.dataTransfer) come(el, e.dataTransfer, now); return; }
  if (/^insert(OrderedList|UnorderedList|HorizontalRule)$/.test(type)) return e.preventDefault();
  if (!mine) { if (!w.start) begin(el, now); return; }
  if (type === 'insertParagraph' || type === 'insertLineBreak') {
    e.preventDefault();
    const looks = waits(w, from) ?? { b: !!runAt(blocks, from)?.b, i: !!runAt(blocks, from)?.i }, gone = one ? now : replace(blocks, from, to), at = one ? from : gone.to;
    if (type === 'insertLineBreak') return add(el, { blocks: gone.blocks, from: at, to: at }, [{ type: 'p', list: [], runs: [{ ...runAt(gone.blocks, at), text: '\n' }] }]);
    const { blocks: all, to: end } = split(gone.blocks, at);
    // bold goes on in the next line
    if (all[end.at].type !== 'h' && !lengthOf(all[end.at])) w.waits = { at: end, look: looks };
    return change(el, { blocks: all, from: end, to: end });
  }
  if (type.startsWith('delete')) {
    const ahead = /Forward|ToHardLineEnd/.test(type);
    if (!one) { if (type !== 'deleteByCut') { e.preventDefault(); const gone = replace(blocks, from, to); /* with all of it gone, the list goes too */ change(el, { blocks: gone.blocks.length > 1 || lengthOf(gone.blocks[0]) ? gone.blocks : stepOut(gone.blocks, 0), from: gone.to, to: gone.to }); } return; }
    if (!ahead && !from.n) {
      e.preventDefault();
      if (blocks[from.at].type !== 'p') change(el, { blocks: stepOut(blocks, from.at), from, to });
      else if (from.at) { const end = { at: from.at - 1, n: lengthOf(blocks[from.at - 1]) }; change(el, { blocks: replace(blocks, end, from).blocks, from: end, to: end }); }
    } else if (ahead && from.n === lengthOf(blocks[from.at])) {
      e.preventDefault();
      if (blocks[from.at + 1]) change(el, { blocks: replace(blocks, from, { at: from.at + 1, n: 0 }).blocks, from, to });
    }
    return;
  }
  if (from.at !== to.at && e.data) { e.preventDefault(); return add(el, now, [{ type: 'p', list: [], runs: [{ ...lettersOf(blocks, from, to)[0], href: '', text: e.data }] }]); }
  begin(el, now);
}

/** What the field says of the textarea, the area says too; and whether one can write. */
function mirror(el) {
  const input = inputOf(el), area = areaOf(el), bar = toolbarOf(el), on = can(el), off = input.matches(':disabled');
  for (const name of ['aria-describedby', 'aria-invalid']) { const value = input.getAttribute(name); if (value === null) area.removeAttribute(name); else set(area, name, value); }
  set(area, 'contenteditable', on);
  if (off) area.removeAttribute('tabindex'); else set(area, 'tabindex', 0);
  for (const [name, is] of [['aria-disabled', off], ['aria-readonly', !on && !off], ['aria-required', input.required]]) if (is) set(area, name, true); else area.removeAttribute(name);
  // with nothing to press the bar goes; one that is off for now keeps its place
  if (bar) { hideIt(bar, !on && !off); if (bar.inert !== off) bar.inert = off; }
  if (!on && named(el, 'box') && isOpen(named(el, 'box'))) hide(named(el, 'box'));
}
const sets = withSets(MINE, mirror);
/** The caret went to another place. The browser says it of the document alone. */
let writes = null;
globalThis.document?.addEventListener('selectionchange', () => {
  const el = writes;
  if (!el?.isConnected || !holds(el) || worldOf(el).composing || !marked(areaOf(el))) return;
  const w = worldOf(el), now = look(el);
  if (w.from && same(now.from, w.from) && same(now.to, w.to)) return;
  Object.assign(w, { from: now.from, to: now.to });
  if (!waits(w, now.from)) w.waits = null;
  tell(el, now);
});
const inArea = e => { const el = partOf(e, PART); return el && areaOf(el)?.contains(e.target) ? el : null; };
/** What a drop hits: [node, offset]. */
function under(area, { clientX, clientY }) {
  const root = area.getRootNode(), at = document.caretPositionFromPoint?.(clientX, clientY, root === document ? undefined : { shadowRoots: [root] }), old = !at && document.caretRangeFromPoint?.(clientX, clientY);
  const [node, offset] = at ? [at.offsetNode, at.offset] : old ? [old.startContainer, old.startOffset] : [];
  return node && area.contains(node) ? [node, offset] : [area, area.childNodes.length];
}

/** The app reads the text at any moment: clean HTML, or ''. */
export const htmlOf = el => htmlOfBlocks(look(el).blocks, levelOf(el));

define(PART, {
  sync(el, root) {
    const input = inputOf(el), area = areaOf(el), box = named(el, 'box'), w = worldOf(el);
    if (!input || !area) return;
    // a label and a list of errors lead to the textarea, and from there the focus goes on to the area
    give(input, 'tabindex', -1); give(input, 'aria-hidden', true); give(input, 'autocomplete', 'off');
    give(area, 'role', 'textbox'); give(area, 'aria-multiline', true);
    const label = el.closest('[data-part="field"]')?.querySelector('[data-el="label"]');
    if (label && !area.hasAttribute('aria-label')) give(area, 'aria-labelledby', idOf(label, root));
    if (box) give(box, 'role', 'dialog');
    if (box && named(box, 'refused')) { give(named(box, 'refused'), 'role', 'alert'); give(named(box, 'address'), 'aria-describedby', idOf(named(box, 'refused'), root)); }
    if (named(el, 'lost')) give(named(el, 'lost'), 'role', 'status');
    if (!w.watch) { w.watch = new MutationObserver(() => mirror(el)); w.watch.observe(input, { attributeFilter: ['aria-describedby', 'aria-invalid', 'disabled', 'readonly', 'required'] }); }
    sets(el);
    mirror(el);
    if (w.composing) return;
    // the app drew the area anew, and it is empty as in the markup: the text is still here
    const lost = w.area !== area || !area.childNodes.length;
    w.area = area;
    if (input.value !== w.value || !w.now) load(el); else if (lost) carry(el, w.now, paint(el, w.now)); else { const now = look(el); paint(el, now); tell(el, now); }
  },
  gone(el) { if (writes === el) writes = null; },
  on: {
    ...shared,
    beforeinput(e) { const el = inArea(e); if (el && !e.defaultPrevented) before(el, e); },
    input(e) { const el = inArea(e); if (!el || isControlled(el) || worldOf(el).quiet || worldOf(el).composing || e.isComposing) return; hideIt(named(el, 'lost'), true); typed(el, e.inputType, e.data); },
    // letters that are put together, as in Japanese or on a phone: nothing is drawn under the hand
    compositionstart(e) { const el = inArea(e); if (!el || isControlled(el)) return; worldOf(el).composing = true; },
    compositionend(e) { const el = inArea(e); if (!el || isControlled(el)) return; worldOf(el).composing = false; typed(el, 'insertCompositionText'); },
    paste(e) { const el = inArea(e); if (!el || e.defaultPrevented || !e.clipboardData) return; e.preventDefault(); if (can(el)) come(el, e.clipboardData, look(el)); },
    dragstart(e) { if (inArea(e)) e.preventDefault(); },
    dragover(e) { const el = inArea(e); if (el && can(el) && !e.defaultPrevented) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } },
    drop(e) {
      const el = inArea(e);
      if (!el || e.defaultPrevented || !can(el)) return;
      e.preventDefault();
      const area = areaOf(el), { blocks, points: [at] } = read(area, { points: [under(area, e)] });
      area.focus({ preventScroll: true });
      come(el, e.dataTransfer, { blocks, from: at, to: at });
    },
    keydown(e, root) {
      const el = partOf(e, PART), area = el && areaOf(el), key = e.key.toLowerCase();
      if (el) worldOf(el).finger = false;
      if (!el || e.defaultPrevented || e.isComposing) return;
      // Enter in the address is its answer, and sends no form
      if (e.target === named(el, 'address')) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) link(el); } return; }
      if (e.key === 'Escape' && toolbarOf(el)?.contains(e.target) && can(el) && !e.target.closest('[popover]')) { e.preventDefault(); return area.focus({ preventScroll: true }); }
      if (!area.contains(e.target)) return;
      // Safari says nothing of a Backspace with no letter before it in the whole text: out of the heading or the list all the same
      if (e.key === 'Backspace' && !e.altKey && can(el) && !isControlled(el)) { const now = look(el), { blocks, from, to } = now; if (same(from, to) && !from.at && !from.n && blocks[0].type !== 'p') { e.preventDefault(); worldOf(el).waits = null; return change(el, { blocks: stepOut(blocks, 0), from, to }); } }
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const name = e.shiftKey ? { z: 'redo' }[key] : { b: 'bold', i: 'italic', k: 'link', z: 'undo', y: 'redo' }[key];
      // underlined words look like links, and there is no tool for them
      if (name || key === 'u' && !e.shiftKey) e.preventDefault();
      if (name && can(el)) act(el, name);
    },
    // a press on a tool leaves the caret where it is
    mousedown(e) { const el = partOf(e, PART); if (el && toolbarOf(el)?.contains(e.target)) { worldOf(el).hand = true; if (!e.target.closest('[popover]') && holds(el)) e.preventDefault(); } },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), one = el && e.target.closest('button');
      if (el) worldOf(el).finger = false;
      if (!one || e.defaultPrevented || isOff(one)) return;
      const w = worldOf(el), hand = w.hand; w.hand = false;
      if (one === named(el, 'put')) return link(el);
      if (one === named(el, 'remove')) return link(el, true);
      if (one.dataset.el !== 'tool' || !toolbarOf(el)?.contains(one)) return;
      act(el, one.value);
      // with a mouse or a finger one goes on writing; by key one stays in the bar
      if (hand && one.value !== 'link') setTimeout(() => { if (el.isConnected && !holds(el) && can(el)) areaOf(el).focus({ preventScroll: true }); });
    },
    // a button that stays on would turn itself: here it says what is so in the text
    partchange(e) { const el = partOf(e, PART); if (el && e.target.matches('[data-el="tool"]') && toolbarOf(el)?.contains(e.target)) e.preventDefault(); },
    focusin(e) {
      const el = partOf(e, PART);
      if (!el) return;
      const w = worldOf(el);
      if (e.target === inputOf(el)) return areaOf(el).focus();
      if (!w.went) { w.went = true; tell(el); }
      if (e.target !== areaOf(el)) return;
      writes = el;
      // back in the text, by key: the caret is where it was
      if (!w.finger && w.from) choose(el, w.from, w.to);
    },
    // the focus of a finger comes when it goes up. Until then, and until a key, the caret is where the hand puts it
    pointerdown(e) { const el = inArea(e); if (el) worldOf(el).finger = true; },
    pointercancel(e) { const el = inArea(e); if (el) worldOf(el).finger = false; },
    focusout(e, root) {
      shared.focusout(e, root);
      const el = partOf(e, PART);
      if (!el || !worldOf(el).dirty || el.contains(e.relatedTarget)) return;
      // the person left it: as a native field says it
      worldOf(el).dirty = false;
      inputOf(el).dispatchEvent(new Event('change', { bubbles: true }));
    },
    beforetoggle(e, root) {
      shared.beforetoggle(e, root);
      if (e.target.matches?.(BOX) && e.newState === 'closed') { globalThis.CSS?.highlights?.delete(LIT); }
    },
    reset(e) { const { target } = e; afterReset(e, () => { all(target, MINE).forEach(sync); outside(target, MINE).forEach(load); }); },
  },
});
