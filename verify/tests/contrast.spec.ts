// The contrast rule where axe gives up: for each reason axe gives, a page with a low contrast that the pack finds and
// one with a good contrast that passes; what cannot be known is listed as not measured, with its reason.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Browser } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { check } from '../rules/contrast.ts';
import type { Opts } from '../config.ts';
import { serve } from '../serve.ts';

const dir = fileURLToPath(new URL('../fixtures/', import.meta.url));
let site: { origin: string; close: () => void };
test.beforeAll(async () => { site = await serve(dir); });
test.afterAll(() => site.close());

async function on(browser: Browser, name: string) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 800 } }), page = await ctx.newPage();
  await page.goto(`${site.origin}/${name}.html`);
  const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const html = await page.content();
  const r = await check(page, {} as Opts);
  expect(await page.content(), 'the rule leaves the page as it was').toBe(html);
  await ctx.close();
  const keys = axe.incomplete.flatMap(v => v.nodes.map(n => (n.any[0].data as { messageKey: string }).messageKey));
  return { ...r, keys, axeFindings: axe.violations.length };
}

for (const [name, key, need] of [['pseudo', 'pseudoContent', '4.5:1'], ['obscured', 'elmPartiallyObscured', '3:1'],
  ['overlaps', 'elmPartiallyObscuring', '4.5:1']]) {
  test(`axe undecided (${key}): a low contrast is found, a good one passes`, async ({ browser }) => {
    const low = await on(browser, `contrast-${name}-low`);
    expect(low.keys).toEqual([key]);
    expect(low.axeFindings).toBe(0);
    expect(low.findings).toEqual([expect.stringContaining(`is #c8c5bc on #efece3, 1.46:1 (needs ${need})`)]);
    expect(low.notes).toEqual([]);
    const good = await on(browser, `contrast-${name}-good`);
    expect(good.keys).toEqual([key]);
    expect(good).toMatchObject({ findings: [], notes: [], examined: 1 });
  });
}

test('alpha, opacity, large text (3:1) and other colour notations are computed as the browser draws them', async ({ browser }) => {
  const r = await on(browser, 'contrast-layers');
  expect(r.keys).toEqual(Array(6).fill('pseudoContent'));
  expect(r.findings.map(f => f.replace(/: ".*" is /, ' '))).toEqual(['.alpha #ffffff on #808080, 3.94:1 (needs 4.5:1)',
    '.faded #ffffff on #808080, 3.94:1 (needs 4.5:1)', '.ink #999999 on #ffffff, 2.84:1 (needs 4.5:1)',
    '.plain #8a8a8a on #ffffff, 3.45:1 (needs 4.5:1)', '.wide #808080 on #ffffff, 3.94:1 (needs 4.5:1)']);
  expect(r).toMatchObject({ notes: [], examined: 6 });   // .large, the same grey at 24 px, passes at 3:1
});

test('text over an image, a gradient or a covering pseudo-element, and SVG text, are not measured, with the reason', async ({ browser }) => {
  const r = await on(browser, 'contrast-unknown');
  expect(r).toMatchObject({ findings: [], examined: 0 });
  expect(r.notes!.sort()).toEqual(['.cover: contrast not measured: the pseudo-element p.cover::before is over or under it',
    '.gradient: contrast not measured: a gradient on p.gradient behind it',
    '.image: contrast not measured: a background image on p.image behind it',
    '.over: contrast not measured: img is over or under it', 'text: contrast not measured: SVG text']);
});
