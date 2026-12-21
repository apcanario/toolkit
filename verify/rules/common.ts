// What every in-page rule shares: a selector for messages, "hidden" (folded in a closed <details> included),
// clipping tests and the text nodes of a tree. A rule's body runs in the page with `arg` in scope.
import type { Page } from '@playwright/test';
import type { RuleResult } from '../config.ts';

const COMMON = String.raw`
const vw = document.documentElement.clientWidth, de = document.documentElement;
function sel(e) {
  if (!e || e.nodeType !== 1) return '?';
  let s = e.tagName.toLowerCase();
  if (e.id) return s + '#' + e.id;
  if (e.classList && e.classList.length) s += '.' + [...e.classList].slice(0, 2).join('.');
  const p = e.parentElement;
  return (p && p !== document.body && p !== de ? sel(p) + ' > ' : '') + s;
}
function folded(e) {
  const up = n => n.parentElement && n.parentElement.closest('details:not([open])');
  for (let d = up(e); d; d = up(d)) { const s = d.querySelector(':scope > summary'); if (!(s && s.contains(e))) return true; }
  return false;
}
function hiddenish(e) {
  if (e && e.nodeType === 1 && folded(e)) return true;
  for (let a = e; a && a.nodeType === 1; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return true;
    if (parseFloat(cs.opacity) === 0) return true;
    if (cs.clip && cs.clip !== 'auto' && cs.position === 'absolute') return true;
    if (cs.clipPath && /inset\(\s*50%/.test(cs.clipPath)) return true;
    const r = a.getBoundingClientRect();
    if (cs.position === 'absolute' && r.width <= 1 && r.height <= 1) return true;
  }
  return false;
}
const matches = (e, sels) => sels.some(s => { try { return e.matches(s); } catch (x) { return false; } });
const clipsX = cs => ['hidden', 'clip', 'auto', 'scroll'].includes(cs.overflowX);
const scrolls = cs => ['auto', 'scroll'].includes(cs.overflowX);
const cut = (s, n) => (s || '').trim().slice(0, n);
function textNodes(root) {
  const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n);
  return out;
}
const rangeRects = (n, a, b) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b);
  return [...r.getClientRects()].filter(q => q.width > 0); };
`;

/** Run `body` in the page; it sees `arg` and the helpers above, and returns a RuleResult. */
export function inPage(page: Page, body: string, arg: unknown = {}): Promise<RuleResult> {
  return page.evaluate(`(async (arg) => {${COMMON}\n${body}\n})(${JSON.stringify(arg)})`) as Promise<RuleResult>;
}
