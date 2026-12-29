// A press that makes no sound: the one frame in which the browser leaves out a tile that is in view (README.md). A real mouse, 25 presses for each moment.
//   python3 ui/gallery/board_build.py --one-file --files; node docs/plans/tk-55/window.mjs     (VERIFY_CHROMIUM=<path>: another Chromium)
import { chromium } from '@playwright/test';

const TIMES = 25, browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined }), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
console.log(`Chromium ${browser.version()}`);
await page.addInitScript(() => { window.starts = 0; const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.starts++; return start.apply(this, a); }; });
await page.exposeBinding('press', async () => { await page.mouse.down(); await page.mouse.up(); });
await page.goto(`${new URL('../../../ui/gallery/out/switchboard.html', import.meta.url)}?theme=ram`);
await page.getByRole('button', { name: 'Sound', exact: true }).last().click();
const pad = page.locator('.played [data-cell="touch-pad"]');
await pad.evaluate(async cell => {
  window.cell = cell; window.tile = cell.getRootNode().host.parentElement;
  window.frame = () => new Promise(requestAnimationFrame);
  window.task = () => new Promise(done => { const m = new MessageChannel(); m.port1.onmessage = () => done(); m.port2.postMessage(0); });
  tile.scrollIntoView({ block: 'center' }); for (let i = 0; i < 20; i++) await frame();
});
const box = await pad.locator('[data-el="surface"]').boundingBox();
await page.mouse.move(box.x + 100, box.y + 100);
for (const frames of [0, 1, 2, 3]) {
  let silent = 0; const on = {};
  for (let i = 0; i < TIMES; i++) {
    const one = await page.evaluate(async ({ frames, x, y }) => {
      const under = () => cell.contains(cell.getRootNode().elementFromPoint(x, y)) ? 'the pad' : 'the tile alone';
      // a tile that has the focus is never left out: in the test the next press has taken it away
      let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; e?.blur();
      for (let i = 0; i < 5; i++) await frame(); await task();
      const home = scrollY; scrollTo(0, home - 1956); await frame(); await task(); // out of view for one frame, more than a screen and a half away
      tile.scrollIntoView({ block: 'center' }); under();
      for (let i = 0; i < frames; i++) await frame(); if (frames) await task();
      let on; addEventListener('pointerdown', () => { on = under(); }, { capture: true, once: true });
      const before = starts, pressed = press(), end = performance.now() + 60; while (performance.now() < end); // no new frame before the press is here
      await pressed; return { silent: starts === before, on };
    }, { frames, x: box.x + 100, y: box.y + 100 });
    silent += one.silent; on[one.on] = (on[one.on] ?? 0) + 1;
  }
  console.log(`${frames} frames after the jump: ${silent} of ${TIMES} presses silent; under the mouse: ${JSON.stringify(on)}`);
}
await browser.close();
