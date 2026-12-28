// The search: what a person says, against what a page says. page.js brings this script when a person goes to the field the first time, so it answers at once what is typed already.
// The answers stand under the field, over the page: links in a list. The arrows go from the field to them and back, and each letter goes to the field.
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
const SHOWN = 6;
let pages;
export const read = () => pages ??= fetch(`${find.dataset.from}search.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(list => list.map(page => ({
  ...page, sets: [[setOf(page.name), 8 / Math.sqrt(setOf(page.name).all.length || 1)], [setOf(page.names.join(' ')), 6], [setOf(page.is), 4], [setOf(page.group ?? ''), 3], [setOf(page.words), 1]], said: page.needs.map(need => [need, setOf(need)]),
}))).catch(e => { pages = undefined; throw e; });
/** The pages that have the words, the best first. */
export function rank(list, text) {
  const want = asked(text);
  if (!want.length) return [];
  const typed = wordsOf(text).join(' ');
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
    // from the first letter on: a name that begins so, the shortest first, and then one with a word that begins so
    const name = wordsOf(page.name).join(' '), begins = name.startsWith(typed) ? 2 : wordsOf(name).some(w => w.startsWith(typed)) ? 1 : 0;
    // half of the words, or it is there by chance
    if (hit * 2 < want.length && !begins) return { score: 0 };
    const all = score * (hit / want.length) ** 2 + (needs[0]?.[1] ?? 0) * 3;
    return { page, need: needs[0]?.[1] ? needs[0][0] : '', score: begins === 2 ? 5000 - 50 * name.length + Math.min(all, 49) : all + 25 * begins };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.need.length - b.need.length);
}
export const rows = (list, text) => {
  const want = asked(text).filter(w => w.length > 3), marked = line => line.split(/([\p{L}\p{N}]+)/u).map(w => want.some(one => wordsOf(w).length && has(setOf(w), one)) ? make('mark', { textContent: w }) : w);
  return list.map(({ page, need }) => make('li', {}, make('a', { href: find.dataset.from + page.to, textContent: page.name }), ...page.group ? [make('small', { textContent: page.group })] : [], ...page.is ? [make('p', {}, ...marked(page.is))] : [], ...need ? [make('p', { className: 'need' }, 'When ', ...marked(need))] : []));
};
async function answer() {
  const text = query.value;
  let list, found = 0;
  try { list = rank(await read(), text); } catch { find.dataset.open = ''; count.textContent = 'The list did not load. Try it again.'; return; }
  // other words, or the person went on while the list came
  if (text !== query.value || !find.contains(document.activeElement)) return;
  // the best ones: a long list helps nobody, and the line over it says how many there are
  found = list.length;
  list = list.slice(0, SHOWN);
  // with no word yet: all parts, each group under its name
  if (!text.trim()) list = (await read()).filter(page => page.to.startsWith('parts/')).map(page => ({ page: { ...page, is: '' }, need: '' }));
  find.dataset.open = '';
  results.replaceChildren(...rows(list, text).flatMap((row, i) => { const { group } = list[i].page; if (text.trim()) return [row]; row.querySelector('small')?.remove(); return group === list[i - 1]?.page.group ? [row] : [make('li', { className: 'of', textContent: group }), row]; }));
  count.textContent = !text.trim() ? 'All components' : found ? `${found} found${found > SHOWN ? `, here are the best ${SHOWN}` : ''}` : 'Nothing has these words. Say it in another way, or ';
  if (!list.length) count.append(make('a', { href: `${find.dataset.from}which.html`, textContent: 'see all needs' }));
}
const isOpen = () => 'open' in find.dataset, links = () => [...results.querySelectorAll('a')];
const close = () => { delete find.dataset.open; results.replaceChildren(); count.textContent = ''; };
/** Enter: the best one. It waits for the list, which can still be on its way. */
const go = async () => { if (!query.value.trim()) return; await answer(); if (query.value.trim()) links()[0]?.click(); };
query.addEventListener('input', () => { if (query.value.trim()) answer(); else close(); });
// back in the field, with words in it still
query.addEventListener('focus', () => { if (query.value.trim() && !isOpen()) answer(); });
find.addEventListener('submit', go);
find.addEventListener('keydown', e => {
  if (e.isComposing) return;
  const all = links(), at = all.indexOf(document.activeElement), step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') { if (!isOpen() && !query.value) return; e.preventDefault(); e.stopPropagation(); query.value = ''; close(); query.focus(); }
  else if (step && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    if (at < 0 && step < 0) return;
    e.preventDefault();
    // with no word yet the arrow opens the list of all components
    if (!isOpen()) return answer();
    (at + step < 0 ? query : all[Math.min(at + step, all.length - 1)])?.focus();
  } else if (at >= 0 && (e.key === 'Backspace' || e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) query.focus();
});
// a person goes on to another place of the page: the words stay in the field. A finger moves no focus
find.addEventListener('focusout', e => { if (e.relatedTarget && !find.contains(e.relatedTarget)) close(); });
document.addEventListener('pointerdown', e => { if (isOpen() && !find.contains(e.target)) close(); });
results.addEventListener('click', e => { if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { query.value = ''; close(); } });

find.dataset.ready = '';
if (find.dataset.waits === 'go') go(); else if (find.dataset.waits || query.value.trim()) answer();
