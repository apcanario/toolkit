// What each tile of the board shows, element by element, when it is brought into view: after the load, a change of mode, and a change of look and back. By hand, in two copies that docs/plans/tk-46/webkitgtk/setup.sh made, one of main:
//   cp docs/plans/tk-50/lib-same.spec.ts /tmp/wk/ui/tests/;  cd /tmp/wk/ui && OUTX=/tmp/now npx playwright test -c wk.config.ts lib-same --workers 2
//   python3 docs/plans/tk-50/same.py /tmp/main /tmp/now
import { test } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const LOOKSX = (process.env.LOOKSX ?? 'esc,rcl').split(','), OUT = process.env.OUTX!;
test.describe.configure({ timeout: 200_000 });
for (const width of [390, 1280]) for (const look of LOOKSX) for (const stage of ['boot', 'mode', 'swap']) test(`state ${look} ${width} ${stage}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width, height: 844 });
  const rest = () => page.evaluate(async () => { const cells = [...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')]; let still = 0, last = performance.now(); while (still < 40) { await new Promise(d => requestAnimationFrame(() => setTimeout(d))); const n = performance.now(); still = cells.some(c => c.style.contentVisibility === 'hidden') || n - last > 60 ? 0 : still + 1; last = n; } });
  const dump = () => page.evaluate(async () => { const root = document.getElementById('grid')!.shadowRoot!, out: string[] = []; const f = async (n: number) => { while (n--) await new Promise(d => requestAnimationFrame(() => setTimeout(d))); };
    for (const c of root.querySelectorAll<HTMLElement>('[data-cell]')) { if (c.parentElement!.style.display === 'none') continue; c.parentElement!.scrollIntoView({ block: 'center' }); await f(3); const o = c.getBoundingClientRect(); for (const e of [c, ...c.querySelectorAll<HTMLElement>('*')]) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); out.push(`${c.dataset.cell}|${e.localName}.${e.dataset?.el ?? ''}|${[...e.attributes].filter(a => !['style', 'data-now'].includes(a.name) || a.name === 'style' && e !== c).map(a => `${a.name}=${a.value}`).join(' ')}|${(r.width || r.height ? [r.x - o.x, r.y - o.y, r.width, r.height] : [0]).map(v => Math.round(v * 10) / 10)}|${s.color} ${s.backgroundColor} ${s.display} ${s.visibility} ${s.opacity} ${s.transform} ${s.fontSize}|${e.scrollTop},${e.scrollLeft}`); } }
    scrollTo(0, 0); await f(4); return out; });
  await page.goto(`${FILE}?theme=${look}&mode=light`); await rest();
  if (stage === 'mode') { await page.evaluate(() => document.getElementById('mode')!.click()); await rest(); }
  if (stage === 'swap') for (const l of [look === 'esc' ? 'rcl' : 'esc', look]) { await page.evaluate(l => (document.querySelector(`.switch[value="${l}"]`) as HTMLElement).click(), l); await rest(); }
  writeFileSync(`${OUT}-${look}-${width}-${stage}.json`, JSON.stringify({ [stage]: await dump() }));
});
