// Theme: a button that turns a page from dark to light and back. With no choice yet it begins at what the system asks for.
// The page has the mode in data-theme, or in the attribute that data-attribute names: the looks of this library read data-mode.
// With data-attribute a page that says no mode gets the one of the system at mount(): those looks know no system.
// The library keeps nothing: the app stores the choice, and writes it on the page before the first picture, or the page flashes.
// It comes from github.com/apcanario/learning at 9daef92: kit/shell.js:343 to :345.
//   import './theme.js'; import { mount } from './core.js'; mount(document);
//   button.addEventListener('partchange', e => localStorage.setItem('theme', e.detail.value));
import { define, isOff, partOf, send, set } from './core.js';

const PART = 'theme', MODES = ['dark', 'light'];
const pageOf = (el, root) => (el.dataset.for && root.getElementById(el.dataset.for)) || document.documentElement;
const bySystem = () => matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

define(PART, {
  sync(el, root = el.getRootNode()) {
    const page = pageOf(el, root), name = el.dataset.attribute;
    if (name && !MODES.includes(page.getAttribute(name))) set(page, name, bySystem());
  },
  on: {
    click(e, root) {
      const el = partOf(e, PART);
      if (!el || isOff(el)) return;
      const page = pageOf(el, root), name = el.dataset.attribute ?? 'data-theme', chosen = page.getAttribute(name), now = MODES.includes(chosen) ? chosen : bySystem();
      const value = now === 'dark' ? 'light' : 'dark';
      if (send(el, { value })) set(page, name, value);
    },
  },
});
