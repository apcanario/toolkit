// Language switch in place: the page changes its language at once, and a person goes on reading at the same line. `lang` of the page changes with it, so a screen reader speaks the new language with its own voice.
//   import { fill } from './instruments/language.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { languages: [{ id: 'en', name: 'English' }, { id: 'pt-PT', name: 'Português' }], at: 'en', words: { en: { title: 'Bread' }, 'pt-PT': { title: 'Pão' } } });
//   In the page: <h1 data-t="title">Bread</h1>, <input data-t-attr="placeholder:search">. The words are text, never HTML.
//   part.addEventListener('partchange', e => { if (e.detail.phase === 'change') draw(e.detail.lang); });      an app that draws the page itself does it here, before the listener ends, or gives e.detail.until a promise
import { define, give, isOff, named, send, set } from '../core.js';

const PART = 'language';
const switches = new WeakMap(); // part -> { languages, words, at, turn }
const RTL = /^(?!.*-latn\b)(?:.*-(arab|hebr|thaa|syrc|nkoo)\b|(ar|arc|ckb|dv|fa|he|ku-arab|nqo|pa-arab|ps|sd|syr|ug|ur|yi)(-|$))/i;
/** What changes: `page` in the part; or the whole page; or, for a switch in a shadow root, all that is in it. el: what has the lang; all: where the words are. */
function scopeOf(part) {
  const page = named(part, 'page'), { host } = part.getRootNode();
  if (page) return { el: page, all: page };
  return host ? { el: host, all: part.getRootNode() } : { el: document.documentElement, all: document.documentElement };
}

/** The language of a person among those that a page has: best(['en', 'pt-PT'], navigator.languages). `kept` is what the app remembers. The first one when nothing fits. */
export function best(ids, asked = [], kept = null) {
  const all = kept ? [kept, ...asked] : [...asked], low = s => String(s).toLowerCase(), root = s => low(s).split('-')[0];
  for (const want of all) { const one = ids.find(id => low(id) === low(want)) ?? ids.find(id => root(id) === root(want)); if (one) return one; }
  return ids[0];
}

/** The languages, the one that is on, and the words when the part writes them. The same call again keeps the one that is on. */
export function fill(part, { languages, at, words = null }) {
  const was = switches.get(part), known = languages.map(l => l.id), on = (known.includes(was?.at) ? was.at : null) ?? at ?? best(known, [scopeOf(part).el.lang]);
  if (languages.length < 2) throw new Error('language: a switch has two languages or more');
  if (!known.includes(on)) throw new Error(`language: "${on}" is not one of ${known.join(', ')}`);
  // a change that waits for its words goes on; the words that came later stay
  const w = was ?? { turn: 0, waits: null }, box = named(part, 'choices'), had = box.contains(part.getRootNode().activeElement);
  if (w.waits && !known.includes(w.waits)) { w.turn++; w.waits = null; }
  Object.assign(w, { languages, words: words && { ...w.words, ...words }, at: on });
  switches.set(part, w);
  give(box, 'role', 'radiogroup');
  box.replaceChildren(...languages.map(l => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.to = l.id; b.textContent = l.name;
    b.lang = l.id; // its own name in its own language, for the voice of a screen reader
    b.setAttribute('role', 'radio');
    return b;
  }));
  paint(part, w);
  if (had) box.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  put(part, w, on);
}
export const at = part => switches.get(part)?.at;
function paint(part, w) {
  const own = w.languages.find(l => l.id === w.at);
  set(named(part, 'choices'), 'aria-label', own.group ?? 'Language');
  for (const b of named(part, 'choices').children) {
    const on = b.dataset.to === w.at;
    set(b, 'aria-checked', on); set(b, 'tabindex', on ? 0 : -1);
    if (b.dataset.to === w.waits) set(b, 'aria-busy', true); else b.removeAttribute('aria-busy');
  }
}

// ---- the words ----
/** The words of a language into the page, and `lang` and `dir` on it. A word that this language does not have stays in the language that has it, and says so. */
function put(part, w, lang) {
  const { el: page, all: scope } = scopeOf(part);
  if (w.words) {
    const own = w.words[lang] ?? {}, first = w.languages.map(l => l.id).filter(id => id !== lang && w.words[id]), wordOf = key => { if (Object.hasOwn(own, key)) return [own[key], null]; for (const id of first) if (Object.hasOwn(w.words[id], key)) return [w.words[id][key], id]; return [null, null]; };
    for (const el of scope.querySelectorAll('[data-t]')) {
      const [text, other] = wordOf(el.dataset.t);
      if (text === null) continue;
      // an element with others in it keeps them: only its own first text changes
      const node = el.childElementCount ? [...el.childNodes].find(n => n.nodeType === 3 && n.data.trim()) ?? el.insertBefore(new Text(), el.firstChild) : null;
      if (node) { if (node.data !== text) node.data = text; } else if (el.textContent !== text) el.textContent = text;
      // the lang that the page itself gave to the element comes back
      if (other) { el.dataset.tOther ??= el.lang; el.lang = other; } else if (el.dataset.tOther !== undefined) { if (el.dataset.tOther) el.lang = el.dataset.tOther; else el.removeAttribute('lang'); delete el.dataset.tOther; }
    }
    for (const el of scope.querySelectorAll('[data-t-attr]')) for (const pair of el.dataset.tAttr.split(/\s+/).filter(Boolean)) {
      const cut = pair.indexOf(':'), name = pair.slice(0, cut), [text] = wordOf(pair.slice(cut + 1));
      // words go into words: no address and no script
      if (!/^(aria-label|aria-description|aria-roledescription|aria-valuetext|alt|title|placeholder|label|content|data-[\w-]+)$/.test(name)) throw new Error(`language: "${name}" is no attribute with words`);
      if (text !== null) set(el, name, text);
    }
  }
  set(page, 'lang', lang);
  if (RTL.test(lang)) set(page, 'dir', 'rtl'); else if (page.hasAttribute('dir')) set(page, 'dir', 'ltr');
}

// ---- the place ----
const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const isPage = el => el === document.body || el === document.documentElement;
const scrolls = el => el.scrollHeight > el.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(el).overflowY);
const BLOCKS = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, figure, img, pre, blockquote, table, tr, section, article, details, summary, form, label, button, [id], [data-t]';
/** The way from a box to an element in it: an app that draws the page again gives other nodes in the same places. */
const pathOf = (el, box) => { const path = []; for (let e = el; e && e !== box; e = e.parentNode) path.unshift([...e.parentNode.children].indexOf(e)); return path; };
const follow = (path, box) => path.reduce((e, i) => e?.children[i] ?? null, box);
/** What is on the screen at a place, also in a shadow root. */
function deepest(x, y) { let at = document.elementFromPoint(x, y); while (at?.shadowRoot) { const in_ = at.shadowRoot.elementFromPoint(x, y); if (!in_ || in_ === at) break; at = in_; } return at; }
/** The outermost element round this one, in the box, that is sticky or fixed. */
function standing(el, box) { let bar = null; for (let e = el; e && e !== box && !isPage(e); e = up(e)) if (/sticky|fixed/.test(getComputedStyle(e).position)) bar = e; return bar; }
/** Does it stand still now? A sticky bar goes with the text until it comes to its edge. */
function stands(bar, from, to) {
  if (!bar) return false;
  const s = getComputedStyle(bar), r = bar.getBoundingClientRect();
  return s.position === 'fixed' || s.top !== 'auto' && r.top <= from + parseFloat(s.top) + 1 || s.bottom !== 'auto' && r.bottom >= to - parseFloat(s.bottom) - 1;
}
/** Where a person reads in one box, as a function that brings the page back to it. */
function place(part, box, scope, root) {
  const page = isPage(box), from = page ? 0 : box.getBoundingClientRect().top + box.clientTop, to = page ? innerHeight : from + box.clientHeight;
  if (box.scrollTop < 1) return () => { box.scrollTop = 0; };
  // bars that stand over the text hide what is under them, and what stands still is no place to hold: it never moves
  const mid = page ? innerWidth / 2 : box.getBoundingClientRect().left + box.clientWidth / 2;
  let top = from;
  for (let n = 0; n < 5; n++) {
    const bar = standing(deepest(mid, top + 1), box), r = bar?.getBoundingClientRect();
    if (!r || r.bottom <= top + 1 || r.bottom - from > (to - from) * 0.6) break;
    top = r.bottom;
  }
  const own = named(part, 'choices').getBoundingClientRect(), inside = box.contains(part) || page, fixed = stands(standing(part, box), from, to);
  let el = null, r;
  // the switch itself, when it goes with the text: it stays under the finger
  if (inside && !fixed && own.bottom > top && own.top < to && own.height) { el = named(part, 'choices'); r = own; }
  else for (const one of scope.querySelectorAll(BLOCKS)) {
    if (part !== scope && part.contains(one) && !one.closest('[data-el="page"]')) continue;
    const o = one.getBoundingClientRect();
    if (!o.height || o.bottom <= top + 1 || o.top >= to || standing(one, box)) continue;
    // the first one that begins high in the view; or, in a long text, the one that fills it
    if (o.top >= top - 1) { if (o.top < top + (to - top) / 3 || !el) { el = one; r = o; } break; }
    el = one; r = o;
  }
  if (!el) return () => {};
  const past = r.top < top ? (top - r.top) / r.height : null, gap = r.top - top, id = el.id, had = scope.contains(el), path = had ? pathOf(el, scope) : [];
  return () => {
    const now = el.isConnected ? el : id && root.getElementById?.(id) || had && follow(path, scope);
    if (!now) return;
    const n = now.getBoundingClientRect(), goal = past === null ? top + gap : top - past * n.height;
    if (Math.abs(n.top - goal) > 0.5) box.scrollTo({ top: box.scrollTop + n.top - goal, behavior: 'instant' });
  };
}
/** All that scrolls round the text and in it. */
function places(part) {
  const { el, all: scope } = scopeOf(part);
  const root = part.getRootNode(), boxes = new Set([document.scrollingElement]);
  for (let e = el; e; e = up(e)) if (!isPage(e) && scrolls(e)) boxes.add(e);
  for (const e of scope.querySelectorAll('*')) if (e.scrollTop > 0 && scrolls(e)) boxes.add(e);
  // the inner boxes first: what is in them can change how high the outer one is
  const deep = el => { let n = 0; for (let e = el; e; e = up(e)) n++; return n; };
  const all = [...boxes].sort((a, b) => deep(b) - deep(a)).map(box => [box, place(part, box, box === scope || !scope.contains(box) ? scope : box, root)]);
  // some browsers hold a place too, and choose another one: only one hand moves the page
  for (const [box] of all) { const one = anchors.get(box) ?? { was: box.style.overflowAnchor, n: 0 }; one.n++; anchors.set(box, one); box.style.overflowAnchor = 'none'; }
  return () => {
    for (const [box, back] of all) if (box.isConnected) back();
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const [box] of all) { const one = anchors.get(box); if (!one || --one.n) continue; box.style.overflowAnchor = one.was; anchors.delete(box); } }));
  };
}
const anchors = new Map(); // a box -> what it had before the first of the changes that hold it, and how many do

// ---- the change ----
/** Another language, as a tap does. A promise: true when the page is in it. */
export async function change(part, lang, by = 'app') {
  const w = switches.get(part);
  if (!w.languages.some(l => l.id === lang)) throw new Error(`language: "${lang}" is not one of ${w.languages.map(l => l.id).join(', ')}`);
  const turn = ++w.turn;
  w.waits = null;
  if (lang === w.at) { paint(part, w); return true; }
  const detail = { phase: 'change', lang, from: w.at, by }, from = w.at, live = () => switches.get(part) === w && turn === w.turn, back = places(part);
  let late = null;
  // `until`: what the app has to get first, a file with the words. As long as it waits, the page is whole in the old language
  Object.defineProperty(detail, 'until', { set(v) { late = v; }, get() { return late; }, enumerable: false });
  if (!send(part, detail) || !live()) { back(); return false; }
  if (late) {
    back();
    w.waits = lang;
    paint(part, w);
    let again = null;
    try {
      const words = await late;
      if (!live()) return false;
      again = places(part);
      if (typeof words === 'function') words(); else if (words && typeof words === 'object') w.words = { ...w.words, [lang]: words };
    } catch {
      again?.();
      if (live()) { w.waits = null; paint(part, w); tell(part, w, w.at); send(part, { phase: 'fail', lang, from, by }); }
      return false;
    }
    w.waits = null;
    turnTo(part, w, lang, again);
  } else turnTo(part, w, lang, back);
  send(part, { phase: 'changed', lang, from, by });
  return true;
}
function turnTo(part, w, lang, back) {
  const root = part.getRootNode(), had = named(part, 'choices').contains(root.activeElement);
  w.at = lang;
  put(part, w, lang);
  paint(part, w);
  // another switch for the same text, at the foot of the page, says the same
  for (const other of root.querySelectorAll(`[data-part="${PART}"]`)) { const x = switches.get(other); if (x && x !== w && scopeOf(other).el === scopeOf(part).el && x.languages.some(l => l.id === lang)) { x.at = lang; x.waits = null; x.turn++; paint(other, x); } }
  if (had) named(part, 'choices').querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  back();
  tell(part, w, lang);
}
/** What a screen reader hears, in the new language and with its voice. */
function tell(part, w, lang) {
  const said = named(part, 'said'), own = w.languages.find(l => l.id === lang);
  if (!said) return;
  said.lang = lang;
  said.textContent = own.said ?? own.name;
}

define(PART, {
  sync(part) {
    const data = named(part, 'data');
    if (data && !switches.has(part) && named(part, 'choices')) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('[data-to]');
      if (b && switches.has(part) && named(part, 'choices').contains(b) && !isOff(b)) change(part, b.dataset.to, e.detail ? 'hand' : 'key');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('[data-to]');
      if (!b || !named(part, 'choices').contains(b) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const all = [...named(part, 'choices').children], next = getComputedStyle(part).direction === 'rtl' ? -1 : 1, i = all.indexOf(b), to = { ArrowRight: i + next, ArrowLeft: i - next, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const goal = all[(to + all.length) % all.length];
      goal.focus({ preventScroll: true });
      change(part, goal.dataset.to, 'key');
    },
  },
});
