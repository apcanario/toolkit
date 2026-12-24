// In the page of an example, before it runs, when that page stands in a page of the site: it says how high it is, and where it wants to go. It changes nothing of the example.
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
  addEventListener('DOMContentLoaded', () => {
    new ResizeObserver(size).observe(document.body);
    new MutationObserver(size).observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });
    document.addEventListener('toggle', size, true);
    addEventListener('resize', size); // the height that it asked for can be too small by a margin
  });
  globalThis.navigation?.addEventListener('navigate', e => {
    const to = new URL(e.destination.url);
    if (e.hashChange || !e.cancelable || to.href === location.href) return;
    e.preventDefault();
    tell({ to: to.origin === location.origin ? to.pathname + to.search : to.href });
  });
}
