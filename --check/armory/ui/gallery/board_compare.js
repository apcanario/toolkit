// One part in all looks beside each other: a tap on the name of a part. The tiles are copies of the live part, each in a shadow root of its
// own with the sheets of its look and the library on it, all in one mode. A tap on the name of a look opens the board in that look.
import { mount } from './core.js';
import { after, asked, cellsOf, draws, dress, groups, hosts, invented, load, lock, now, placed, plain, sheets, starts, stay, want, worn } from './board.js';
import { formOf, formTile } from './board_form.js';
import { cellOf, cut, draw, isPlayed, listen, tileOf } from './board_instruments.js';

const view = document.getElementById('compare');
if (view) {
  const page = document.documentElement, host = document.getElementById('grid'), looks = [...document.querySelectorAll('#themes .switch')];
  const title = document.getElementById('compare-name'), list = document.getElementById('compare-list');
  // a tile is one cell: no tracks. In a copy the sheet has no next look
  const ONE = new CSSStyleSheet();
  ONE.replaceSync('[data-cell] { height: 100%; } button[data-el="next"] { display: none !important; }');
  const captions = Object.fromEntries([...document.querySelectorAll('#grid > .cap, #form > .cap, :is(#played, .played) > .played-cap')].map(cap => [cap.slot, cap]));
  const words = Object.create(null); // an address can ask for any name
  hosts.push(() => tiles.map(t => t.box));
  let tiles = [], from = null, own = !!history.state?.compare;

  const button = (value, text, label) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'name', value, textContent: text }); b.setAttribute('aria-label', label); return b; };
  for (const [part, cap] of Object.entries(captions)) {
    words[part] = cap.firstChild.data;
    cap.firstChild.replaceWith(button(part, words[part], `${words[part]} in all looks`));
  }

  function tile(look, word, part) {
    const item = document.createElement('li'), box = document.createElement('div'), cap = document.createElement('h3'), root = box.attachShadow({ mode: 'open' });
    box.className = 'one';
    cap.className = 'cap';
    cap.append(button(look, word, `${word}, all parts`), document.createElement('span'));
    item.append(box, cap);
    const one = { look, item, box, mark: cap.lastChild, stop() {}, fill };
    function fill() { one.failed = false; load(look).then(() => {
      if (!tiles.includes(one)) return;
      box.replaceChildren();
      root.replaceChildren();
      const played = isPlayed(part), copy = (played ? cellOf(part) : formOf(part) ?? host.shadowRoot.querySelector(`[data-cell="${part}"]`)).cloneNode(true);
      copy.style.contentVisibility = ''; delete copy.dataset.boardSleeps; // a tile that waits for its look is left out by the browser (board_instruments.js): its copy is seen
      if (played ? !worn(look, part) : !draws(look, part)) {
        if (!host.shadowRoot.querySelector(`[data-item="${part}"] > [data-board-undrawn]`)) return one.item.remove();
        box.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Not drawn yet.' })); root.append(document.createElement('slot')); return;
      }
      for (const sheet of copy.querySelectorAll('dialog')) sheet.removeAttribute('open');
      copy.dataset.copy = '';
      root.append(copy);
      cut(root, [...played ? worn(look, part) : sheets(look, !!formOf(part) || plain(part) || placed(look, part)), ONE]);
      box.dataset.seed = now.seed;
      dress(cellsOf(root)[0], look);
      const parts = mount(root), drawn = starts(root, look);
      one.stop = () => { parts(); drawn(); };
      lock(root);
      if (played) { draw(copy, look); listen(root); }
    }, () => { one.failed = true; box.replaceChildren(Object.assign(document.createElement('p'), { textContent: `${word} did not load.` })); root.replaceChildren(document.createElement('slot')); }); }
    fill();
    return one;
  }
  const dressAll = moved => {
    if (!now.part) return;
    for (const { look, item, box, mark } of tiles) {
      const turned = box.dataset.mode !== now.mode;
      box.dataset.mode = now.mode;
      if (turned && isPlayed(now.part) && box.shadowRoot.querySelector('[data-part]')) draw(box.shadowRoot.querySelector('[data-cell]'), look);
      mark.textContent = invented(look) ? 'playground' : '';
      item.toggleAttribute('data-on', look === now.theme);
      if (moved && look === now.theme) item.scrollIntoView({ block: 'nearest' });
    }
  };
  // a tile that did not come is asked for again with each tap, and when the network is back
  const again = () => { for (const one of tiles) if (one.failed) one.fill(); };
  after.push(dressAll, again);
  addEventListener('online', again);

  function clear() {
    for (const one of tiles) one.stop();
    tiles = [];
    list.replaceChildren();
  }
  function open(part) {
    clear();
    now.part = part;
    title.textContent = words[part];
    tiles = looks.map(b => tile(b.value, b.querySelector('.word').textContent, part));
    list.replaceChildren(...tiles.map(t => t.item));
    view.hidden = false;
    page.dataset.compare = part;
    page.toggleAttribute('data-compare-played', isPlayed(part));
    dressAll();
    scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }
  function close() {
    const part = now.part;
    clear();
    now.part = null;
    view.hidden = true;
    delete page.dataset.compare;
    page.removeAttribute('data-compare-played');
    groups.back(); // a group that is left out has no tile to go to, and no name that takes the focus
    // after a reload the place is not known any more: then it is the tile
    if (from === null) (tileOf(part) ?? formTile(part) ?? host.shadowRoot.querySelector(`[data-item="${part}"]`)).scrollIntoView({ block: 'nearest' }); else scrollTo(0, from);
    captions[part].querySelector('button').focus({ preventScroll: true });
    stay();
  }
  // the way back of the phone closes the view, so it has a place in the history
  const leave = () => { if (own) { own = false; history.back(); } else close(); };

  for (const place of [host, document.getElementById('form'), document.getElementById('played')]) place?.addEventListener('click', e => {
    const name = e.target.closest(':is(.cap, .played-cap) .name');
    if (!name) return;
    // the entry comes first: the browser keeps the place in the page for the way back
    const top = scrollY;
    try { history.pushState({ compare: true }, ''); own = true; } catch { own = false; }
    from = top;
    open(name.value);
    stay();
  });
  list.addEventListener('click', e => { const name = e.target.closest('.cap .name'); if (name) { want(name.value, now.mode); leave(); } });
  document.getElementById('compare-close').addEventListener('click', leave);
  const notes = () => tiles.flatMap(({ box }) => [...box.shadowRoot.querySelectorAll('[popover]:popover-open')]);
  // Escape takes away what is on top: the sheet does it itself, then a note, then the view
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !now.part || e.defaultPrevented || page.hasAttribute('data-sheet-open')) return;
    const open = notes();
    if (open.length) for (const note of open) note.hidePopover(); else leave();
  });
  addEventListener('popstate', () => {
    const part = new URLSearchParams(location.search).get('part');
    own = !!history.state?.compare;
    if (part && part === now.part) return;
    if (words[part]) open(part); else if (now.part) close();
    stay();
  });
  // one note at a time, also between the looks
  list.addEventListener('click', e => {
    if (!e.composedPath()[0].closest?.('[data-toasts]')) return;
    for (const note of notes()) if (!e.composedPath().includes(note.getRootNode().host)) note.hidePopover();
  }, true);

  if (words[asked.get('part')]) { open(asked.get('part')); stay(); }
}
