// Tabs: native buttons in a tab list; aria-controls names the panel of each. An arrow key selects. Tabs can share one panel, and a panel can come later.
import { all, arrows, chosen, define, give, idOf, isControlled, isOff, partOf, pick, rove, set, sync } from './core.js';

const KIND = { items: '[data-el="tab"]', state: 'aria-selected' };
const panelOf = (tab, root) => root.getElementById(tab.getAttribute('aria-controls') ?? '');

define('tabs', {
  sync(el, root) {
    const tabs = all(el, KIND.items), on = chosen(tabs, KIND.state) ?? tabs.find(t => !isOff(t) && !t.hidden), panels = new Map();
    give(el, 'role', 'tablist');
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, KIND.state, tab === on);
      const panel = panelOf(tab, root);
      if (panel && (tab === on || !panels.has(panel))) panels.set(panel, tab);
    }
    rove(tabs, on);
    for (const [panel, tab] of panels) {
      give(panel, 'role', 'tabpanel');
      set(panel, 'aria-labelledby', idOf(tab, root));
      if (panel.hidden !== (tab !== on)) panel.hidden = tab !== on;
    }
  },
  // the tabs of a panel that came after them
  opens(el, root) {
    if (!root.querySelectorAll || el === root) return;
    for (const bar of all(root, '[data-part="tabs"]')) if (!isControlled(bar) && !el.contains(bar) && all(bar, KIND.items).some(tab => { const panel = panelOf(tab, root); return panel && el.contains(panel) && !panel.hasAttribute('aria-labelledby'); })) sync(bar);
  },
  on: {
    click(e, root) { const el = partOf(e, 'tabs'), item = el && e.target.closest(KIND.items); if (item) pick(el, item, root, KIND); },
    keydown(e, root) { const el = partOf(e, 'tabs'); if (el) arrows(e, el, root, KIND); },
  },
});
