// overflow: the page is no wider than the screen; no element runs past its right edge unless an ancestor clips or
// scrolls it; nothing scrolls sideways inside the page unless it is a declared scroll frame (`@scroll`).
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = [];
if (de.scrollWidth > de.clientWidth + 1) out.push('the page is ' + de.scrollWidth + ' px wide on a ' + de.clientWidth + ' px screen');
for (const e of document.body.querySelectorAll('*')) {
  if (e.closest('svg') || hiddenish(e)) continue;
  if (scrolls(getComputedStyle(e)) && e.scrollWidth > e.clientWidth + 1 && !matches(e, arg.scroll))
    out.push(sel(e) + ' scrolls sideways (' + e.scrollWidth + ' px of content in ' + e.clientWidth + ' px) and is not a declared scroll frame');
}
for (const e of document.body.querySelectorAll('*')) {
  if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
  const r = e.getBoundingClientRect();
  if (!r.width || r.right <= vw + 1) continue;
  let held = false;
  for (let a = e.parentElement; a && a !== document.body && a !== de; a = a.parentElement)
    if (clipsX(getComputedStyle(a))) { held = true; break; }
  if (held || hiddenish(e) || (getComputedStyle(e).position === 'fixed' && r.left >= vw)) continue;
  out.push(sel(e) + ' runs to ' + Math.round(r.right) + ' px on a ' + vw + ' px screen');
}
return { findings: out, examined: document.body.querySelectorAll('*').length + 1 };`, { scroll: o.scroll });
