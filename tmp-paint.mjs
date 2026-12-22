// TEMPORARY, see .github/workflows/tmp-webkit-paint.yml
import { webkit } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('docs/plans/s1-switchboard.html', 'utf8');
const cut = (re, to) => html.replace(re, to);
const pages = {
  blank: '<!doctype html><title>x</title><p>x', full: html,
  'no shadow': cut(/box-shadow:/g, 'x-shadow:'), 'no gradient': cut(/gradient\(/g, 'gradientx('),
  'no font': cut(/@font-face\s*\{[^}]*\}/g, ''), 'no transition': cut(/transition:/g, 'x-transition:'),
};
const run = async (name, theme = 'esc') => {
  const file = `/tmp/${name.replace(' ', '-')}.html`;
  writeFileSync(file, pages[name]);
  const t0 = performance.now(), browser = await webkit.launch(), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), t1 = performance.now();
  await page.goto(`file://${file}?theme=${theme}`);
  const loaded = performance.now() - t1;
  const frames = await page.evaluate(async () => {
    const out = [], end = performance.now() + 9000;
    for (let quick = 0; quick < 2 && performance.now() < end;) { const from = performance.now(); await new Promise(d => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => d(); c.port2.postMessage(0); })); const t = performance.now() - from; out.push(Math.round(t)); quick = t < 50 ? quick + 1 : 0; }
    return out;
  });
  console.log(`${(name + ' ' + theme).padEnd(20)} launch ${Math.round(t1 - t0)} | load ${Math.round(loaded)} | frames until quick: ${frames.join(' ')}`);
  await browser.close();
};
// the first browser of a machine is a case of its own: blank first
await run('blank'); await run('blank');
for (let i = 0; i < 3; i++) { for (const name of ['full', 'no shadow', 'no gradient', 'no font', 'no transition']) await run(name); await run('full', 'ram'); }
