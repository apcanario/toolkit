// The page: the same tasks, the same ladder and the same piano in each look. What a person does in one look stays in it.
const { mount } = $core, { finder, listUnder, piano, pottery } = $board_tasks, root = document.documentElement, hosts = [...document.querySelectorAll('.host')];
const sheetOf = text => { const s = new CSSStyleSheet(); s.replaceSync(text); return s; }, LIB = sheetOf(document.getElementById('lib').textContent), LOOKS = Object.fromEntries([...document.querySelectorAll('style[data-of]')].map(s => [s.dataset.of, sheetOf(s.textContent)]));
for (const host of hosts) {
  const at = host.shadowRoot, part = at.querySelector('[data-part]');
  at.adoptedStyleSheets = [LIB, LOOKS[host.dataset.look]];
  if (host.dataset.of === 'facets') { listUnder(part); $facets.fill(part, finder()); const sheet = at.querySelector('dialog'); new MutationObserver(() => host.toggleAttribute('data-sheet-open', sheet.open)).observe(sheet, { attributeFilter: ['open'] }); }
  else if (host.dataset.of === 'ladder') $ladder.fill(part, pottery());
  else $role_rows.fill(part, piano());
  mount(at);
}
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
document.getElementById('jump').addEventListener('change', e => document.getElementById(e.target.value).scrollIntoView({ block: 'start' }));
