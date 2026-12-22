import { webkit } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('ui/gallery/out/switchboard.html', 'utf8');
const V = {
  'full 1 (cold machine)': h => h,
  'full 2': h => h,
  'no web fonts': h => h.replace(/@font-face\s*\{[^}]*\}/g, ''),
  'no shadows': h => h.replace(/box-shadow:/g, 'x-shadow:'),
  'no system-ui': h => h.replace(/system-ui, -apple-system, \\?"Segoe UI\\?", Roboto, /g, '').replace(/system-ui, /g, ''),
  'no face.load()': h => h.replace(/for \(const face of document\.fonts\)[^\n]*/, ''),
  'full, wait 5 s': h => h,
  'full, start on ram': h => h,
  'full 3': h => h,
};
for (const [name, f] of Object.entries(V)) {
  writeFileSync('/tmp/v.html', f(html));
  const b = await webkit.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const t0 = Date.now();
  await p.goto(`file:///tmp/v.html?theme=${name.includes('ram') ? 'ram' : 'esc'}&mode=dark`);
  const loaded = Date.now() - t0;
  if (name.includes('wait')) await p.waitForTimeout(5000);
  const r = await p.evaluate(async () => {
    const frame = () => new Promise(d => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => d(); c.port2.postMessage(0); }));
    const a = performance.now(); await document.fonts.ready; const fonts = performance.now() - a;
    const idle = []; for (let i = 0; i < 4; i++) { const s = performance.now(); await frame(); idle.push(Math.round(performance.now() - s)); }
    const swaps = [];
    for (let i = 0; i < 6; i++) { const s = performance.now(); document.querySelector('#themes input:not(:checked)').click(); const sync = performance.now() - s; await frame(); const one = performance.now() - s; await frame(); swaps.push(`${Math.round(sync)}/${Math.round(one)}/${Math.round(performance.now() - s)}`); await new Promise(d => setTimeout(d, 60)); }
    return { began: Math.round(a), fonts: Math.round(fonts), idle, swaps };
  });
  console.log('DIAG', name.padEnd(24), `goto ${loaded}`, JSON.stringify(r));
  await b.close();
}
