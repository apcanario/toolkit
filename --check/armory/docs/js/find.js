'use strict';
{
const $find = (() => {
const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const EMPTY = new Set('a an and are as at be by can for from i in is it its me my need of on or person so something that the their then there they this to want what when which who will with you your'.split(' '));
const wordsOf = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const root = word => word.length > 4 ? word.replace(/(?:ings?|ed|es|s|e)$/, '') : word;
const asked = text => { const all = wordsOf(text), some = all.filter(w => !EMPTY.has(w)); return [...new Set(some.length ? some : all)]; };
const setOf = text => { const all = [...new Set(wordsOf(text))]; return { all, roots: new Set(all.map(root)) }; };
const has = (words, word) => words.roots.has(root(word)) ? 1 : word.length > 2 && words.all.some(w => w.startsWith(word)) ? 0.7 : 0;

const find = document.getElementById('find'), query = document.getElementById('query'), results = document.getElementById('results'), count = document.getElementById('found-now');
const SHOWN = 6;
let pages;
const read = () => pages ??= fetch(`${find.dataset.from}search.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => list.map(page => ({
  ...page, sets: [[setOf(page.name), 8 / Math.sqrt(setOf(page.name).all.length || 1)], [setOf(page.names.join(' ')), 6], [setOf(page.is), 4], [setOf(page.group ?? ''), 3], [setOf(page.words), 1]], said: page.needs.map(need => [need, setOf(need)]),
}))).catch(e => { pages = undefined; throw e; });
function rank(list, text) {
  const want = asked(text);
  if (!want.length) return [];
  const typed = wordsOf(text).join(' ');
  const worth = want.map(w => Math.log(1 + list.length / (1 + list.filter(p => p.sets.some(([set]) => has(set, w)) || p.said.some(([, set]) => has(set, w))).length)));
  return list.map(page => {
    const needs = page.said.map(([need, set]) => [need, want.reduce((sum, w, i) => sum + has(set, w) * worth[i], 0)]).sort((a, b) => b[1] - a[1]);
    let hit = 0, score = 0;
    want.forEach((w, i) => {
      const all = [...page.sets.map(([set, weight]) => has(set, w) * weight), ...page.said.map(([, set]) => has(set, w) * 5)], best = Math.max(...all);
      if (best) hit += 1;
      score += (best + new Set(all).size / 100) * worth[i];
    });
    const name = wordsOf(page.name).join(' '), begins = name.startsWith(typed) ? 2 : wordsOf(name).some(w => w.startsWith(typed)) ? 1 : 0;
    if (hit * 2 < want.length && !begins) return { score: 0 };
    const all = score * (hit / want.length) ** 2 + (needs[0]?.[1] ?? 0) * 3;
    return { page, need: needs[0]?.[1] ? needs[0][0] : '', score: begins === 2 ? 5000 - 50 * name.length + Math.min(all, 49) : all + 25 * begins };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.need.length - b.need.length);
}
const rows = (list, text) => {
  const want = asked(text).filter(w => w.length > 3), marked = line => line.split(/([\p{L}\p{N}]+)/u).map(w => want.some(one => wordsOf(w).length && has(setOf(w), one)) ? make('mark', { textContent: w }) : w);
  return list.map(({ page, need }) => make('li', {}, make('a', { href: find.dataset.from + page.to, textContent: page.name }), ...page.group ? [make('small', { textContent: page.group })] : [], ...page.is ? [make('p', {}, ...marked(page.is))] : [], ...need ? [make('p', { className: 'need' }, 'When ', ...marked(need))] : []));
};
async function answer() {
  const text = query.value;
  let list, found = 0;
  try { list = rank(await read(), text); } catch { find.dataset.open = ''; count.textContent = 'The list did not load. Try it again.'; return; }
  if (text !== query.value || !find.contains(document.activeElement)) return;
  found = list.length;
  list = list.slice(0, SHOWN);
  if (!text.trim()) list = (await read()).filter(page => page.to.startsWith('parts/')).map(page => ({ page: { ...page, is: '' }, need: '' }));
  find.dataset.open = '';
  results.replaceChildren(...rows(list, text).flatMap((row, i) => { const { group } = list[i].page; if (text.trim()) return [row]; row.querySelector('small')?.remove(); return group === list[i - 1]?.page.group ? [row] : [make('li', { className: 'of', textContent: group }), row]; }));
  count.textContent = !text.trim() ? 'All components' : found ? `${found} found${found > SHOWN ? `, here are the best ${SHOWN}` : ''}` : 'Nothing has these words. Say it in another way, or ';
  if (!list.length) count.append(make('a', { href: `${find.dataset.from}which.html`, textContent: 'see all needs' }));
}
const isOpen = () => 'open' in find.dataset, links = () => [...results.querySelectorAll('a')];
const close = () => { delete find.dataset.open; results.replaceChildren(); count.textContent = ''; };
const go = async () => { if (!query.value.trim()) return; await answer(); if (query.value.trim()) links()[0]?.click(); };
query.addEventListener('input', () => { if (query.value.trim()) answer(); else close(); });
query.addEventListener('focus', () => { if (query.value.trim() && !isOpen()) answer(); });
find.addEventListener('submit', go);
find.addEventListener('keydown', e => {
  if (e.isComposing) return;
  const all = links(), at = all.indexOf(document.activeElement), step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') { if (!isOpen() && !query.value) return; e.preventDefault(); e.stopPropagation(); query.value = ''; close(); query.focus(); }
  else if (step && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    if (at < 0 && step < 0) return;
    e.preventDefault();
    if (!isOpen()) return answer();
    (at + step < 0 ? query : all[Math.min(at + step, all.length - 1)])?.focus();
  } else if (at >= 0 && (e.key === 'Backspace' || e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) query.focus();
});
find.addEventListener('focusout', e => { if (e.relatedTarget && !find.contains(e.relatedTarget)) close(); });
document.addEventListener('pointerdown', e => { if (isOpen() && !find.contains(e.target)) close(); });
results.addEventListener('click', e => { if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { query.value = ''; close(); } });

find.dataset.ready = '';
if (find.dataset.waits === 'go') go(); else if (find.dataset.waits || query.value.trim()) answer();
return { make, asked, setOf, has, read, rank, rows };
})();
}
