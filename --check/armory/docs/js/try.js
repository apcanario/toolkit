for (const way of ['getItem', 'setItem', 'removeItem']) { const own = Storage.prototype[way]; Storage.prototype[way] = function (key, ...more) { return own.call(this, `example: ${key}`, ...more); }; }
if (parent !== self) {
  const tell = example => parent.postMessage({ example }, '*');
  let high = 0;
  const size = () => {
    if (!document.body) return;
    const over = [...document.querySelectorAll('dialog[open], [popover]')].filter(el => el.matches('dialog, :popover-open')).map(el => el.scrollHeight + 64);
    const { scrollHeight } = document.documentElement, now = Math.ceil(Math.max(document.body.getBoundingClientRect().bottom + scrollY + 16, scrollHeight > innerHeight ? scrollHeight : 0, ...over));
    if (now > high) tell({ high: high = now });
  };
  try { parent.document.addEventListener('DOMContentLoaded', () => tell({ high })); } catch { /* a page of another origin */ }
  addEventListener('DOMContentLoaded', () => {
    new ResizeObserver(() => setTimeout(size)).observe(document.body);
    new MutationObserver(size).observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });
    document.addEventListener('toggle', size, true);
    addEventListener('resize', size); // the height that it asked for can be too small by a margin
  });
  document.addEventListener('click', e => { if (e.target.closest?.('a[href^="#"]')) try { const top = parent.scrollY; let frames = 4; const stay = () => { parent.scrollTo({ top, behavior: 'instant' }); if (--frames) requestAnimationFrame(stay); }; requestAnimationFrame(stay); } catch { /* a page of another origin */ } }, true);
  globalThis.navigation?.addEventListener('navigate', e => {
    const to = new URL(e.destination.url);
    if (e.hashChange || !e.cancelable || to.href === location.href) return;
    e.preventDefault();
    tell({ to: to.origin === location.origin ? to.pathname + to.search : to.href });
  });
}
