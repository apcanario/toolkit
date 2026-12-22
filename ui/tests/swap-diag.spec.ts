// Temporary: where do the 294 ms of the fourth swap in WebKit go? Out again before the merge.
import { test } from '@playwright/test';
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const V: [string, { start?: string; order?: string[]; wait?: number; warm?: boolean; css?: string; first?: string }][] = [
  ['base', {}], ['wait 3 s', { wait: 3000 }], ['start rdr', { start: 'rdr', order: ['rstr', 'esc', 'ram', 'rdr', 'rstr', 'esc', 'ram', 'rdr'] }],
  ['esc at once', { order: ['ram', 'esc', 'rdr', 'rstr', 'esc', 'ram', 'rdr', 'rstr', 'esc'] }], ['only rstr', { order: ['rstr', 'esc', 'rstr', 'esc', 'rstr', 'esc'] }], ['only rdr', { order: ['rdr', 'esc', 'rdr', 'esc', 'rdr', 'esc'] }],
  ['no warm', { warm: false }], ['no shadow in esc', { css: '*,*::before,*::after{box-shadow:none!important}' }], ['base again', {}],
];
for (const [name, v] of V) test(`diag CPU 6x ${name}`, async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit');
  if (v.warm === false) await page.addInitScript(() => { FontFace.prototype.load = () => new Promise(() => {}); });
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => new MutationObserver(l => { for (const m of l) for (const e of m.removedNodes) if ((e as HTMLElement).inert) (window as any).warmed = true; }).observe(document.body, { childList: true })));
  if (v.css) await page.addInitScript(css => { const was = CSSStyleSheet.prototype.replaceSync; CSSStyleSheet.prototype.replaceSync = function (t) { return was.call(this, t.includes('--b1') ? t + css : t); }; }, v.css);
  await page.goto(`${FILE}?theme=${v.start ?? 'esc'}&mode=dark`);
  if (v.warm === false) await page.waitForTimeout(1500); else await page.waitForFunction(() => (window as any).warmed);
  const said = await page.evaluate(async ({ order, wait }) => {
    const frame = () => new Promise<void>(d => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => d(); c.port2.postMessage(0); })), out: string[] = [];
    for (let q = 0; q < 2;) { const f = performance.now(); await frame(); q = performance.now() - f < 50 ? q + 1 : 0; }
    if (wait) await new Promise(d => setTimeout(d, wait));
    for (const n of order) { const el = document.querySelector<HTMLElement>(`#themes [value="${n}"]`)!, a = performance.now(); el.click(); const b = performance.now(); await frame(); const c = performance.now(); await new Promise(d => setTimeout(d, 60)); out.push(`${n} ${(b - a).toFixed(0)}+${(c - b).toFixed(0)}(then ${(performance.now() - c).toFixed(0)})`); }
    return out.join('  ');
  }, { order: v.order ?? ['ram', 'rdr', 'rstr', 'esc', 'ram', 'rdr', 'rstr', 'esc'], wait: v.wait ?? 0 });
  console.log(`DIAG ${name}: ${said}`);
});
