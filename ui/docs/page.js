// The frame of the site: copy, the search, the list of needs, and the examples that run in pages of their own (try.js). With no script each of them is a link or a list.
// The parts of the frame (tabs, disclosure, field, sheet, button) are the library's own.
import { mount } from './core.js';

const KEY = Symbol.for('toolkit.lib.roots');
if (!globalThis[KEY]?.has(document)) mount(document); // the board did it already where there is one

const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

// ---- copy
const heard = make('p', { className: 'hush', role: 'status' });
document.body.append(heard);
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or no https */ }
  const box = make('textarea', { value: text, className: 'hush' });
  document.body.append(box);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
document.addEventListener('click', async e => {
  const button = e.target.closest('.copy');
  if (!button) return;
  const code = button.closest('figure').querySelector('code'), done = await copy(code.textContent);
  button.focus();
  button.textContent = heard.textContent = done ? 'Copied' : 'Select it';
  if (!done) getSelection().selectAllChildren(code);
  setTimeout(() => { button.textContent = 'Copy'; heard.textContent = ''; }, 2000);
});

// ---- what a person says, against what a page says
const EMPTY = new Set('a an and are as at be by can for from i in is it its me my need of on one or person so some something that the their then there they this to want what when which who will with you your'.split(' '));
const wordsOf = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
// "slides" and "sliding" are "slide": the ends of a word count for nothing
const root = word => word.length > 4 ? word.replace(/(?:ings?|ed|es|s|e)$/, '') : word;
const asked = text => { const all = wordsOf(text), some = all.filter(w => !EMPTY.has(w)); return [...new Set((some.length ? some : all).map(root))]; };
/** How well a text has a word: 1, or a little less when it only begins so. */
const has = (words, word) => words.has(word) ? 1 : word.length > 1 && [...words].some(w => w.startsWith(word)) ? 0.7 : 0;
const setOf = text => new Set(wordsOf(text).map(root));

const find = document.getElementById('find'), query = document.getElementById('query'), results = document.getElementById('results'), count = document.getElementById('count');
let pages;
const read = () => pages ??= fetch(`${find.dataset.from}search.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => list.map(page => ({
  ...page, sets: [[setOf(page.name), 8 / Math.sqrt(setOf(page.name).size || 1)], [setOf(page.names.join(' ')), 6], [setOf(page.is), 4], [setOf(page.words), 1]], said: page.needs.map(need => [need, setOf(need)]),
}))).catch(e => { pages = undefined; throw e; });
function rank(list, text) {
  const want = asked(text);
  if (!want.length) return [];
  // a word that few pages have says more
  const worth = want.map(w => Math.log(1 + list.length / (1 + list.filter(p => p.sets.some(([set]) => has(set, w)) || p.said.some(([, set]) => has(set, w))).length)));
  return list.map(page => {
    const needs = page.said.map(([need, set]) => [need, want.reduce((sum, w, i) => sum + has(set, w) * worth[i], 0)]).sort((a, b) => b[1] - a[1]);
    let hit = 0, score = 0;
    want.forEach((w, i) => {
      const best = Math.max(...page.sets.map(([set, weight]) => has(set, w) * weight), ...page.said.map(([, set]) => has(set, w) * 5));
      if (best) hit += 1;
      score += best * worth[i];
    });
    return { page, need: needs[0]?.[1] ? needs[0][0] : '', score: score * (hit / want.length) ** 2 + (needs[0]?.[1] ?? 0) * 2 };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);
}
async function answer() {
  const text = query.value;
  if (!text.trim()) { results.replaceChildren(); count.textContent = ''; return; }
  let list;
  try { list = rank(await read(), text); } catch { count.textContent = 'The list did not load. Try it again.'; return; }
  if (text !== query.value) return;
  results.replaceChildren(...list.map(({ page, need }) => make('li', {}, make('a', { href: find.dataset.from + page.to, textContent: page.name }), ...page.is ? [make('p', { textContent: page.is })] : [], ...need ? [make('p', { className: 'need', textContent: `When ${need}` })] : [])));
  count.textContent = list.length ? `${list.length} found` : 'Nothing has these words. ';
  if (!list.length) count.append(make('a', { href: `${find.dataset.from}which.html`, textContent: 'See all needs' }));
}
// the link goes to the list of needs when there is no script
document.addEventListener('click', e => { if (e.target.closest('a[data-opens="find"]')) { e.preventDefault(); read().catch(() => {}); if (query.value) query.select(); } });
query.addEventListener('input', answer);
query.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); results.querySelector('a')?.click(); } });
results.addEventListener('click', e => { if (e.target.closest('a')) find.close(); });

// ---- the list of needs gets shorter while a person types
const need = document.getElementById('need');
if (need) {
  need.closest('[data-part]').hidden = false;
  const found = document.getElementById('found'), hint = found.textContent, groups = [...document.querySelectorAll('.needs')].map(box => ({ box, own: setOf(box.querySelector('h3').textContent + ' ' + (box.querySelector(':scope > p')?.textContent ?? '')), items: [...box.querySelectorAll('li')].map(li => [li, setOf(li.textContent)]) }));
  const heads = [...document.querySelectorAll('main > h2')];
  const filter = () => {
    const want = asked(need.value);
    let shown = 0;
    for (const { box, own, items } of groups) {
      const whole = want.every(w => has(own, w));
      let some = whole;
      for (const [li, set] of items) { li.hidden = !whole && !want.every(w => has(set, w) || has(own, w)); some ||= !li.hidden; }
      box.hidden = !some;
      shown += some;
    }
    for (const head of heads) { let el = head.nextElementSibling, any = false; while (el && el.localName !== 'h2') { any ||= !el.hidden; el = el.nextElementSibling; } head.hidden = !any; }
    found.textContent = !want.length ? hint : shown ? `${shown} of ${groups.length} answer to it` : 'Nothing has all these words. Take one away.';
  };
  need.addEventListener('input', filter);
  filter();
}

// ---- the examples
const frames = [...document.querySelectorAll('.live iframe')];
const left = (frame, to) => { frame.closest('figure').querySelector('.left').textContent = to; };
addEventListener('message', e => {
  const frame = frames.find(f => f.contentWindow === e.source), { high, to } = e.data?.example ?? {};
  if (!frame) return;
  if (high) frame.height = Math.max(high, 48);
  if (to) left(frame, `It left the page for ${to}`);
});
// a browser that cannot hold an example in its page: it is put back
for (const frame of frames) {
  const src = frame.getAttribute('src');
  let loads = 0;
  frame.addEventListener('load', () => { if ((loads += 1) % 2 === 0) { left(frame, 'It left the page'); frame.src = src; } });
}

// ---- the row of instruments on the first page is a way in: a tap goes to the page of the part, and plays there
const row = document.querySelector('#played[data-links]');
if (row?.shadowRoot) for (const item of row.shadowRoot.children) if (item.firstElementChild) item.firstElementChild.inert = true;
