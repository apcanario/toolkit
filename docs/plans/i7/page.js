// The page: one garden on the ball of each look, and its diary on the thread. What is chosen in one look stays in it.
const { mount } = $core, thread = $thread, diary = $data.diary(), { fill, wear } = $sphere, root = document.documentElement, world = $data.garden();
const balls = [...document.querySelectorAll('.host[data-kind="sphere"]')].map(host => ({ host, look: LOOKS[host.dataset.look], part: host.shadowRoot.querySelector('[data-part]') }));
for (const { host, look, part } of balls) { mount(host.shadowRoot); fill(part, world); wear(part, look); }
for (const host of document.querySelectorAll('.host[data-kind="thread"]')) { mount(host.shadowRoot); thread.fill(host.shadowRoot.querySelector('[data-part]'), diary); }
const button = document.getElementById('dark'), dark = on => { button.setAttribute('aria-pressed', on); root.dataset.mode = on ? 'dark' : 'light'; for (const { host, look, part } of balls) { host.dataset.mode = root.dataset.mode; wear(part, look); } for (const host of document.querySelectorAll('.host[data-kind="thread"]')) host.dataset.mode = root.dataset.mode; };
button.addEventListener('click', () => dark(button.getAttribute('aria-pressed') !== 'true'));
dark(matchMedia('(prefers-color-scheme: dark)').matches);
