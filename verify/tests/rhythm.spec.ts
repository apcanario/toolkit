// rhythm on a long page: a line is compared with its neighbours, not with each other line. The test counts how often
// the rule reads an edge of a rectangle, and no clock is asked. The order of the findings is proved on a small page:
// by the block above, then by the block below, however the lines stand on the screen.
import { test, expect, type Page } from '@playwright/test';
import { resolveConfig } from '../config.ts';
import { check } from '../rules/rhythm.ts';

const opts = { ...resolveConfig({ base: '.' }), theme: 'light' as const, events: { console: [], blocked: [], failedImages: [] } };
const style = '<style>body { font: 16px sans-serif; margin: 0; line-height: 1 } p, div { margin: 0 }</style>';

const reads = (page: Page) => page.evaluate(() => (window as unknown as { reads: number }).reads);
const count = () => {
  const w = window as unknown as { reads: number };
  w.reads = 0;
  for (const edge of ['left', 'right', 'top', 'bottom']) {
    const get = Object.getOwnPropertyDescriptor(DOMRectReadOnly.prototype, edge)!.get!;
    Object.defineProperty(DOMRectReadOnly.prototype, edge, { configurable: true, get() { w.reads++; return get.call(this); } });
  }
};

test('a long page: the work grows with the lines, not with their square', async ({ page }) => {
  const lines = 3000;
  await page.setContent(style + Array.from({ length: lines }, (_, i) => `<p style="margin-bottom: 12px">line ${i}</p>`).join(''));
  await page.evaluate(count);
  const r = await check(page, opts);
  expect(r).toEqual({ findings: [], examined: lines });
  expect(await reads(page)).toBeLessThan(50 * lines);   // each line with each other line: over 4 million pairs
});

test('the findings stand in the order of the blocks, not of the lines on the screen', async ({ page }) => {
  // the last block of the document stands first on the screen; "c" stands between two blocks that both touch it
  await page.setContent(style + '<div style="padding-top: 100px"><p id="c">third</p><p id="d">fourth</p></div>'
    + '<div style="position: absolute; top: 0; left: 0"><p id="a">first</p><p id="b">second</p></div>'
    + '<p id="e" style="position: absolute; top: 80px; left: 0">fifth</p>');
  const r = await check(page, opts);
  expect(r.findings.map(f => f.replace(/:.*/, ''))).toEqual([
    'p#c "third" and p#d "fourth"', 'p#a "first" and p#b "second"', 'p#e "fifth" and p#c "third"']);
});
