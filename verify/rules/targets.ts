// targets: every tap target (link, button, form field, summary, role=button, tabindex) is at least `targets` px wide
// and tall. A link inside a sentence (display inline, with other text in its block) is exempt, as WCAG 2.5.5 allows;
// so is anything `@target` names.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = []; let n = 0;
for (const e of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex="-1"])')) {
  if (e.closest('svg') || hiddenish(e) || matches(e, arg.exempt)) continue;
  n++;
  if (getComputedStyle(e).display === 'inline') {
    let b = e.parentElement; while (b && getComputedStyle(b).display.startsWith('inline')) b = b.parentElement;
    if (b && b.textContent.trim().length > e.textContent.trim().length) continue;
  }
  const r = e.getBoundingClientRect();
  if (r.width < arg.min - 0.5 || r.height < arg.min - 0.5)
    out.push(sel(e) + ' "' + cut(e.textContent || e.getAttribute('aria-label'), 30) + '" is ' + Math.round(r.width) + ' x ' + Math.round(r.height) + ' px, under ' + arg.min + ' x ' + arg.min);
}
return { findings: out, examined: n };`, { min: o.t.targets, exempt: o.targetsExempt });
