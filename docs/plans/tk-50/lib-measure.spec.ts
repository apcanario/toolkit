// How long the board takes WebKit: the load, a change of look and of mode. The numbers: README.md. By hand, in the copy that docs/plans/tk-46/webkitgtk/setup.sh makes:
//   docs/plans/tk-46/webkitgtk/setup.sh /tmp/wk;  cp docs/plans/tk-50/lib-measure.spec.ts /tmp/wk/ui/tests/;  cd /tmp/wk/ui && npx playwright test -c wk.config.ts lib-measure --workers 1
import { test } from '@playwright/test';
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
test.describe.configure({ timeout: 200_000 });
for (const look of ['rcl', 'esc']) test(`the board in ${look}`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); const from = Date.now(); await page.goto(`${FILE}?theme=${look}&mode=light`);
  /** Until 30 frames in a row take less than 60 ms: the first frame, the longest, and when the last long one ended. */
  const act = (press = '') => page.evaluate(async press => {
    const t = performance.now(); let last = t, end = t, calm = 0, most = 0, first = 0; if (press) document.querySelector<HTMLElement>(press)!.click();
    while (calm < 30) { await new Promise(d => requestAnimationFrame(() => setTimeout(d))); const n = performance.now(), ms = n - last; first ||= n - t; last = n; most = Math.max(most, ms); if (ms > 60) { calm = 0; end = n; } else calm++; }
    return { first: Math.round(first), longest: Math.round(most), all: Math.round(end - t) };
  }, press);
  const loaded = Date.now() - from, rest = await act(); console.log(`${look}: loaded ${loaded}, at rest ${loaded + rest.all}`);
  for (let i = 0; i < 3; i++) for (const press of [`#themes [value="${look === 'esc' ? 'rcl' : 'esc'}"]`, `#themes [value="${look}"]`, '#mode']) console.log(press, JSON.stringify(await act(press)));
  console.log('one pass', await page.evaluate(() => {
    const r = document.getElementById('grid')!.shadowRoot!, c = r.querySelector<HTMLElement>('[data-cell]')!, out: number[] = [];
    const pass = () => { const s = new CSSStyleSheet(); s.replaceSync('x { color: red }'); r.adoptedStyleSheets = [...r.adoptedStyleSheets, s]; const t = performance.now(); void c.offsetHeight; out.push(Math.round(performance.now() - t)); r.adoptedStyleSheets = r.adoptedStyleSheets.filter(x => x !== s); void c.offsetHeight; };
    for (let i = 0; i < 3; i++) pass(); document.getElementById('mode')!.click(); for (let i = 0; i < 3; i++) pass(); return `at rest ${out.slice(0, 3)}, right after a change ${out.slice(3)}`;
  }));
});
