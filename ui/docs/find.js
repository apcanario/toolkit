// The search: what a person says, against what a page says. page.js brings this script when the search opens the first time, so it answers at once what is typed already.
export const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const EMPTY = new Set('a an and are as at be by can for from i in is it its me my need of on or person so something that the their then there they this to want what when which who will with you your'.split(' '));
const wordsOf = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
// "slides" and "sliding" are "slide": the ends of a word count for nothing
const root = word => word.length > 4 ? word.replace(/(?:ings?|ed|es|s|e)$/, '') : word;
export const asked = text => { const all = wordsOf(text), some = all.filter(w => !EMPTY.has(w)); return [...new Set(some.length ? some : all)]; };
export const setOf = text => { const all = [...new Set(wordsOf(text))]; return { all, roots: new Set(all.map(root)) }; };
/** How well a text has a word: 1, or a little less when one only begins so. */
export const has = (words, word) => words.roots.has(root(word)) ? 1 : word.length > 2 && words.all.some(w => w.startsWith(word)) ? 0.7 : 0;

const find = document.getElementById('find'), query = document.getElementById('query'), results = document.getElementById('results'), count = document.getElementById('found-now');
let pages;
export const read = () => pages ??= fetch(`${find.dataset.from}search.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => list.map(page => ({
  ...page, sets: [[setOf(page.name), 8 / Math.sqrt(setOf(page.name).all.length || 1)], [setOf(page.names.join(' ')), 6], [setOf(page.is), 4], [setOf(page.group ?? ''), 3], [setOf(page.words), 1]], said: page.needs.map(need => [need, setOf(need)]),
}))).catch(e => { pages = undefined; throw e; });
export function rank(list, text) {
  const want = asked(text);
  if (!want.length) return [];
  // a word that few pages have says more
  const worth = want.map(w => Math.log(1 + list.length / (1 + list.filter(p => p.sets.some(([set]) => has(set, w)) || p.said.some(([, set]) => has(set, w))).length)));
  return list.map(page => {
    const needs = page.said.map(([need, set]) => [need, want.reduce((sum, w, i) => sum + has(set, w) * worth[i], 0)]).sort((a, b) => b[1] - a[1]);
    let hit = 0, score = 0;
    want.forEach((w, i) => {
      const all = [...page.sets.map(([set, weight]) => has(set, w) * weight), ...page.said.map(([, set]) => has(set, w) * 5)], best = Math.max(...all);
      if (best) hit += 1;
      // of two that are equal, the one that says the word in more places, and then the one with the shorter line (sort)
      score += (best + new Set(all).size / 100) * worth[i];
    });
    // half of the words, or it is there by chance
    if (hit * 2 < want.length) return { score: 0 };
    return { page, need: needs[0]?.[1] ? needs[0][0] : '', score: score * (hit / want.length) ** 2 + (needs[0]?.[1] ?? 0) * 3 + (page.name.toLowerCase() === text.trim().toLowerCase() ? 100 : 0) };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.need.length - b.need.length).slice(0, 6);
}
export const rows = (list, text) => {
  const want = asked(text).filter(w => w.length > 3), marked = line => line.split(/([\p{L}\p{N}]+)/u).map(w => want.some(one => wordsOf(w).length && has(setOf(w), one)) ? make('mark', { textContent: w }) : w);
  return list.map(({ page, need }) => make('li', {}, make('a', { href: find.dataset.from + page.to, textContent: page.name }), ...page.group ? [make('small', { textContent: page.group })] : [], ...page.is ? [make('p', {}, ...marked(page.is))] : [], ...need ? [make('p', { className: 'need' }, 'When ', ...marked(need))] : []));
};
async function answer() {
  const text = query.value;
  let list;
  try { list = rank(await read(), text); } catch { count.textContent = 'The list did not load. Try it again.'; return; }
  if (text !== query.value) return;
  // with no word yet: all parts, each group under its name
  if (!text.trim()) list = (await read()).filter(page => page.to.startsWith('parts/')).map(page => ({ page: { ...page, is: '' }, need: '' }));
  results.replaceChildren(...rows(list, text).flatMap((row, i) => { const { group } = list[i].page; if (text.trim()) return [row]; row.querySelector('small')?.remove(); return group === list[i - 1]?.page.group ? [row] : [make('li', { className: 'of', textContent: group }), row]; }));
  count.textContent = !text.trim() ? 'All components' : list.length ? `${list.length} found` : 'Nothing has these words. Say it in another way, or ';
  if (!list.length) count.append(make('a', { href: `${find.dataset.from}which.html`, textContent: 'see all needs' }));
}
document.addEventListener('click', e => { if (e.target.closest('a[data-opens="find"]')) { answer(); if (query.value) query.select(); } });
query.addEventListener('input', answer);
query.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); results.querySelector('a')?.click(); } });
results.addEventListener('click', e => { if (e.target.closest('a')) find.close(); });

find.dataset.ready = '';
if (find.open) answer();
