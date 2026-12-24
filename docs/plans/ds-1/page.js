// The page: it runs the script of the example in each shadow root, as if that were the page, and puts the drawing of the look on.
const { mount } = $core, { wear } = $handpan, root = document.documentElement, hosts = [...document.querySelectorAll('.host')];
const dressed = () => { for (const host of hosts) { const look = LOOKS[host.dataset.partOf]?.[host.dataset.look]; if (look) wear(host.shadowRoot.querySelector('[data-part]'), look); } };
for (const host of hosts) EXAMPLES[host.dataset.partOf](host.shadowRoot, mount);
const dark = document.getElementById('dark'), turn = on => {
  dark.setAttribute('aria-pressed', on);
  root.dataset.mode = on ? 'dark' : 'light';
  for (const host of hosts) host.dataset.mode = root.dataset.mode;
  dressed();
};
dark.addEventListener('click', () => turn(root.dataset.mode !== 'dark'));
turn(matchMedia('(prefers-color-scheme: dark)').matches);
