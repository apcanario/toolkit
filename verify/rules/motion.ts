// motion: in a fresh context that prefers reduced motion before the page loads, the page is still at every width:
// document.getAnimations() has nothing running, no element or pseudo-element has an animation or a transition that
// takes time, no SMIL animation runs, and two screenshots stillMs apart are identical.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

const STILL = String.raw`
const out = [];
const secs = v => v.split(',').map(s => s.trim().endsWith('ms') ? parseFloat(s) / 1000 : parseFloat(s) || 0);
const all = [de, ...de.querySelectorAll('*')];
for (const e of all) for (const p of [null, '::before', '::after']) {
  const cs = getComputedStyle(e, p);
  if (p && cs.content === 'none') continue;
  if (cs.animationName !== 'none' && Math.max(...secs(cs.animationDuration)) > 0 && cs.animationPlayState !== 'paused')
    out.push(sel(e) + (p || '') + ': animation ' + cs.animationName + ' ' + cs.animationDuration);
  if (cs.transitionProperty !== 'none' && Math.max(...secs(cs.transitionDuration)) + Math.max(...secs(cs.transitionDelay)) > 0)
    out.push(sel(e) + (p || '') + ': transition ' + cs.transitionProperty + ' ' + cs.transitionDuration);
}
for (const a of document.getAnimations())
  if (a.playState === 'running') out.push(sel(a.effect && a.effect.target) + ': a running ' + a.constructor.name);
for (const s of document.querySelectorAll('svg'))
  if (s.querySelector('animate, animateTransform, animateMotion, set') && !s.animationsPaused()) out.push(sel(s) + ': an SMIL animation runs');
return { findings: [...new Set(out)], examined: all.length };`;

export const check: Check = async (page, o) => {
  const origin = new URL(page.url()).origin;
  const ctx = await page.context().browser()!.newContext({ viewport: { width: o.widths[0], height: o.height },
    colorScheme: o.theme, serviceWorkers: 'block' });
  await ctx.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  try {
    const p = await ctx.newPage();
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(page.url(), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const findings: string[] = [];
    let examined = 0;
    for (const w of o.widths) {
      await p.setViewportSize({ width: w, height: o.height });
      const r = await inPage(p, STILL);
      findings.push(...r.findings);
      examined += r.examined;
    }
    const a = await p.screenshot();
    await p.waitForTimeout(o.t.stillMs);
    if (!a.equals(await p.screenshot()))
      findings.push(`the screen changed between two screenshots ${o.t.stillMs} ms apart under reduced motion`);
    return { findings: [...new Set(findings)], examined };
  } finally { await ctx.close(); }
};
