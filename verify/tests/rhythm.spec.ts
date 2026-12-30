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

// Framed boxes placed by hand, so no font gives a number: what each sort of the rule is for.
const box = (id: string, top: number, inner = id) =>
  `<p id="${id}" style="position: absolute; top: ${top}px; left: 0; width: 200px; height: 16px; background: #eee">${inner}</p>`;
const piece = (text: string, top = 0, left = 0) =>
  `<b style="display: inline-block; position: relative; vertical-align: top; top: ${top}px; left: ${left}px; width: 40px; height: 16px; background: #eee">${text}</b>`;
const bare = (id: string, top: number, inner: string) => `<p id="${id}" style="position: absolute; top: ${top}px; left: 0; width: 200px">${inner}</p>`;
const found = async (page: Page, html: string) => {
  await page.setContent(style + html);
  return (await check(page, opts)).findings.map(f => f.replace(/ "[^"]*"/g, ''));
};

test('boxes over each other: the pairs of a block stand by the block below, not by its top', async ({ page }) => {
  expect((await found(page, box('a', 0) + box('b', 19) + box('c', 17))).map(f => f.replace(/:.*/, '')))
    .toEqual(['p#a and p#b', 'p#a and p#c', 'p#c and p#b']);
});

test('a block of two lines: the pairs stand by the block below, not by the line above', async ({ page }) => {
  expect((await found(page, bare('a', 0, piece('one') + '<br>' + piece('two', 24)) + box('b', 58) + box('c', 18))).map(f => f.replace(/:.*/, '')))
    .toEqual(['p#a and p#b', 'p#a and p#c']);
});

test('two lines equally near: the first one in the block gives the reason, not the upper one', async ({ page }) => {
  // the first piece stands lower, under a border line 2 px below "a"; the second stands 2 px below "a"
  const line = '<div style="position: absolute; top: 18px; left: 0; width: 10px; border-top: 1px solid"></div>';
  expect(await found(page, box('a', 0) + bare('b', 18, piece('low', 3) + piece('high', 0, 60)) + line))
    .toEqual(['p#a and p#b: a rule 2.0 px from a line of text, under 6 px']);
});

test('border lines that stand in another order in the document than on the screen', async ({ page }) => {
  const line = (top: number) => `<div style="position: absolute; top: ${top}px; left: 0; width: 200px; border-top: 1px solid"></div>`;
  expect(await found(page, box('a', 0) + box('b', 21) + [300, 200, 17, 0].map(line).join('')))
    .toEqual(['p#a and p#b: a rule 1.0 px from a line of text, under 6 px']);
});
