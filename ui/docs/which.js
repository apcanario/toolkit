// The page "Choose a component" alone has this: the list of needs gets shorter while a person types.
import { asked, has, make, rank, read, rows, setOf } from './find.js';

const need = document.getElementById('need');
if (need) {
  need.closest('[data-part]').hidden = false;
  const found = document.getElementById('found'), hint = found.textContent, groups = [...document.querySelectorAll('.needs')].map(box => ({ box, own: setOf(box.querySelector('h3').textContent + ' ' + (box.querySelector(':scope > p')?.textContent ?? '')), items: [...box.querySelectorAll('li')].map(li => [li, setOf(li.textContent)]) }));
  const heads = [...document.querySelectorAll('main > h2')], near = make('ul', { className: 'results' });
  need.closest('[data-part]').after(near);
  const filter = async () => {
    const text = need.value, want = asked(text);
    near.replaceChildren();
    let shown = 0, lines = 0;
    for (const { box, own, items } of groups) {
      const whole = want.every(w => has(own, w));
      let some = whole;
      for (const [li, set] of items) { li.hidden = !whole && !want.every(w => has(set, w) || has(own, w)); some ||= !li.hidden; lines += !li.hidden; }
      box.hidden = !some;
      shown += some;
    }
    // no line has all the words: the parts that come near, as the search has them
    if (!shown) {
      const list = await read().then(all => rank(all, text).slice(0, 6), () => []);
      if (text !== need.value) return;
      near.replaceChildren(...rows(list, text));
      for (const { box, items } of groups) { box.hidden = list.length > 0; for (const [li] of items) li.hidden = false; }
      found.textContent = list.length ? 'No line has all these words. These come near' : 'Nothing has these words. This is the whole list';
    }
    for (const head of heads) { let el = head.nextElementSibling, any = false; while (el && el.localName !== 'h2') { any ||= !el.hidden; el = el.nextElementSibling; } head.hidden = !any; }
    if (shown) found.textContent = want.length ? `${lines} ${lines === 1 ? 'need' : 'needs'}, ${shown} ${shown === 1 ? 'answer' : 'answers'}` : hint;
  };
  need.addEventListener('input', filter);
  filter();
}
