// The page: one garden on the ball of each look. What is chosen in one look stays in it.
const { mount } = $core, { fill, wear } = $sphere, root = document.documentElement, world = $data.garden();
const balls = [...document.querySelectorAll('.host[data-kind="sphere"]')].map(host => ({ host, look: LOOKS[host.dataset.look], part: host.shadowRoot.querySelector('[data-part]') }));
for (const { host, look, part } of balls) { mount(host.shadowRoot); fill(part, world); wear(part, look); }
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const { host, look, part } of balls) { host.dataset.mode = root.dataset.mode; wear(part, look); } };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
