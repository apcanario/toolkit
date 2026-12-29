// In the page of an example. What it stores has a name of its own: the site round it can have a key "theme" too.
for (const way of ['getItem', 'setItem', 'removeItem']) { const own = Storage.prototype[way]; Storage.prototype[way] = function (key, ...more) { return own.call(this, `example: ${key}`, ...more); }; }
// When it stands in a page of the site: it says how high it is, and where it wants to go.
if (parent !== self) {
  const tell = example => parent.postMessage({ example }, '*');
  let high = 0;
  // it only grows: what closes again does not move the page round it
  const size = () => {
    if (!document.body) return;
    const over = [...document.querySelectorAll('dialog[open], [popover]')].filter(el => el.matches('dialog, :popover-open')).map(el => el.scrollHeight + 64);
    const { scrollHeight } = document.documentElement, now = Math.ceil(Math.max(document.body.getBoundingClientRect().bottom + scrollY + 16, scrollHeight > innerHeight ? scrollHeight : 0, ...over));
    if (now > high) tell({ high: high = now });
  };
  // an example that is ready before the script of the page spoke to nobody: it says it once more when the page hears
  try { parent.document.addEventListener('DOMContentLoaded', () => tell({ high })); } catch { /* a page of another origin */ }
  addEventListener('DOMContentLoaded', () => {
    // measured after the callback: with a late sheet the measure itself changes the size in WebKit
    new ResizeObserver(() => setTimeout(size)).observe(document.body);
    new MutationObserver(size).observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });
    document.addEventListener('toggle', size, true);
    addEventListener('resize', size); // the height that it asked for can be too small by a margin
  });
  // a link to a place in the example scrolls the page round it too: that one stays. What the example brings into view itself does move it
  document.addEventListener('click', e => { if (e.target.closest?.('a[href^="#"]')) try { const top = parent.scrollY; let frames = 4; const stay = () => { parent.scrollTo({ top, behavior: 'instant' }); if (--frames) requestAnimationFrame(stay); }; requestAnimationFrame(stay); } catch { /* a page of another origin */ } }, true);
  globalThis.navigation?.addEventListener('navigate', e => {
    const to = new URL(e.destination.url);
    if (e.hashChange || !e.cancelable || to.href === location.href) return;
    e.preventDefault();
    tell({ to: to.origin === location.origin ? to.pathname + to.search : to.href });
  });
}
