// The page: each direction has a live board, and under it two more throws side by side in the other mode. The seed is in the address.
const ways = { one, two, three };
const asked = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const shown = {};
for (const [id, dir] of Object.entries(ways)) {
  const el = document.querySelector(`[data-board="${id}"]`), pair = document.querySelectorAll(`[data-pair="${id}"] .board`);
  const seed = asked[id] ? parseInt(asked[id], 16) >>> 0 : newSeed();
  shown[id] = board(el, dir, { seed, mode: asked.mode === 'light' ? 'light' : 'dark' });
  let now = { seed };
  const beside = (s, other = asked.mode === 'light' ? 'dark' : 'light') => pair.forEach((p, i) => board(p, dir, { seed: mix(s, `beside${i}`), mode: other, live: false }));
  beside(seed);
  el.addEventListener('throw', e => {
    const other = e.detail.mode === 'dark' ? 'light' : 'dark';
    if (now.seed !== e.detail.seed) beside(e.detail.seed, other); else pair.forEach(p => { p.dataset.mode = other; });
    now = e.detail; asked[id] = now.seed.toString(16); asked.mode = now.mode;
    history.replaceState(null, '', `#${new URLSearchParams(asked)}`);                 // a reload gives the same board
  });
}
