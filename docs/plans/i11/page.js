// The page: the same cookbook, garden club, museum, lighthouse and library in each look. What a person does in one look stays in it.
const { mount } = $core, { reading } = $board_reading, root = document.documentElement, hosts = [...document.querySelectorAll('.host')];
const sheetOf = text => { const s = new CSSStyleSheet(); s.replaceSync(text); return s; }, LIB = sheetOf(document.getElementById('lib').textContent), LOOKS = Object.fromEntries([...document.querySelectorAll('style[data-of]')].map(s => [s.dataset.of, sheetOf(s.textContent)]));
for (const host of hosts) {
  const at = host.shadowRoot;
  at.adoptedStyleSheets = [LIB, LOOKS[host.dataset.look]];
  reading[host.dataset.of](at.querySelector(`[data-part="${host.dataset.of}"]`));
  mount(at);
  const sheet = at.querySelector('dialog');
  if (sheet) new MutationObserver(() => host.toggleAttribute('data-sheet-open', sheet.open)).observe(sheet, { attributeFilter: ['open'] });
}
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const host of hosts) host.dataset.mode = root.dataset.mode; };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
document.getElementById('jump').addEventListener('change', e => document.getElementById(e.target.value).scrollIntoView({ block: 'start' }));
