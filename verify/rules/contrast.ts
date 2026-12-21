// contrast: axe-core's color-contrast (WCAG 2 AA). What axe cannot decide (text over an image, say) is listed as
// not measured, as the old tool did for text over a background image.
import AxeBuilder from '@axe-core/playwright';
import type { Check } from '../config.ts';

export const check: Check = async (page) => {
  const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const where = (n: { target: unknown[] }) => n.target.map(String).join(' ');
  const findings = r.violations.flatMap(v => v.nodes.map(n => {
    const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
    const text = n.html.replace(/<[^>]*>/g, '').trim().slice(0, 40);
    return `${where(n)}: "${text}" is ${d.fgColor} on ${d.bgColor}, ${d.contrastRatio}:1 (needs ${d.expectedContrastRatio})`;
  }));
  const notes = r.incomplete.flatMap(v => v.nodes.map(n => `${where(n)}: contrast not measured (${n.any[0]?.message ?? v.id})`));
  return { findings, notes, examined: r.passes.reduce((s, v) => s + v.nodes.length, 0) + findings.length };
};
