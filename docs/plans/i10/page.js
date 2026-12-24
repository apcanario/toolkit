// The page: the same words, the same signs, the same film and the same walk in each look. What a person does in one place stays in it.
const { mount } = $core, { show } = $board_book, root = document.documentElement, hosts = [...document.querySelectorAll('.host')];
const sheetOf = text => { const s = new CSSStyleSheet(); s.replaceSync(text); return s; }, LIB = sheetOf(document.getElementById('lib').textContent), LOOKS = Object.fromEntries([...document.querySelectorAll('style[data-of]')].map(s => [s.dataset.of, sheetOf(s.textContent)]));
for (const host of hosts) {
  const at = host.shadowRoot, large = at.querySelector('dialog');
  at.adoptedStyleSheets = [LIB, LOOKS[host.dataset.look]];
  show(at.querySelector('[data-part]'));
  mount(at);
  // a sheet in a shadow root: the page says itself that it stays where it is behind it
  if (large) new MutationObserver(() => host.toggleAttribute('data-sheet-open', large.open)).observe(large, { attributeFilter: ['open'] });
}
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
document.getElementById('jump').addEventListener('change', e => document.getElementById(e.target.value).scrollIntoView({ block: 'start' }));
