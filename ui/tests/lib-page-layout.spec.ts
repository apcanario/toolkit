// `stack`, `grid` and `prose`: the layout and the text of a page, on the bare markup with the default drawing. In the document and in a shadow root, both directions,
// on a narrow and a wide screen, with letters at 200 % and with longer words. Planted faults: node docs/plans/ar-18/faults-ar32.mjs
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';
import { drawn } from './page-layout';

const PARTS = ['stack', 'grid', 'prose'];
const show = (page: Page, html: string, o: Parameters<typeof open>[2] = {}) => open(page, html, { ...o, css: drawn(PARTS) + (o.css ?? '') });
/** Longer words: 40 % more letters in each text. */
const longer = (html: string) => html.replace(/>([^<>\n]+)</g, (_, words: string) => `>${words}${' more'.repeat(Math.ceil(words.length * .4 / 5))}<`);
const ROW = '<div data-part="stack" data-el="stack" data-way="row"><button type="button">Save the order</button><hr data-el="line"><button type="button">Cancel</button><button type="button">Print the list</button></div>';
/** What goes out of the window at a side, what is cut, and what stands before the thing that the markup has before it. */
const wrong = (page: Page) => page.evaluate(() => {
  const root = (window as any).root as Document, out: string[] = [], rtl = document.documentElement.dir === 'rtl', wide = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > wide) out.push('the page scrolls sideways');
  for (const part of root.querySelectorAll('[data-part="stack"], [data-part="grid"], [data-part="prose"]')) {
    const kids = [...part.children].map(e => [e, e.getBoundingClientRect()] as const);
    for (const [e, r] of kids) {
      if (r.left < -.5 || r.right > wide + .5) out.push(`${e.tagName} goes out of the window`);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`${e.tagName} is cut`);
    }
    kids.slice(1).forEach(([e, r], i) => {
      const [, b] = kids[i]!, below = r.top >= b.bottom - 1, after = rtl ? r.right <= b.left + 1 : r.left >= b.right - 1;
      if (!below && !after) out.push(`${e.tagName} "${e.textContent!.slice(0, 20)}" does not come after the one before it`);
    });
  }
  return out;
});

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) for (const width of [320, 1920]) {
  test(`all stands whole and in its order: ${width} px${dir ? ', right to left' : ''}${shadow ? ', in a shadow root' : ''}, also with large letters and long words`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const all = PARTS.map(bare).join('\n') + ROW;
    await show(page, all, { shadow, dir }); expect(await wrong(page)).toEqual([]);
    await show(page, longer(all), { shadow, dir, css: ':root { --a-size: 32px; --a-size-small: 28px; --a-size-head: 52px; --a-size-title: 42px; --a-size-lead: 38px } :where(button) { font: 26px Arial } body, [data-part] > div { font-size: 28px }' });
    expect(await wrong(page)).toEqual([]);
  });
}

test('a grid has as many columns as have room: one by default on a phone, and data-min says how wide each is at the least', async ({ page }) => {
  const cells = '<div>One</div><div>Two</div><div>Three</div><div>Four</div><div>Five</div><div>Six</div><div>Seven</div><div>Eight</div><div data-wide>All</div>';
  const count = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-part="grid"]')].map((g: any) => new Set([...g.children].filter((c: any) => !('wide' in c.dataset)).map((c: any) => Math.round(c.getBoundingClientRect().left))).size));
  const html = ['', ' data-min="small"', ' data-min="large"'].map(a => `<div data-part="grid" data-el="grid"${a}>${cells}</div>`).join('');
  await page.setViewportSize({ width: 320, height: 600 }); await show(page, html); expect(await count()).toEqual([1, 2, 1]);
  await page.setViewportSize({ width: 1024, height: 600 }); expect(await count()).toEqual([4, 6, 2]);
  const [whole, grid] = await page.locator('[data-part="grid"]').first().evaluate(g => [g.querySelector('[data-wide]')!.getBoundingClientRect().width, g.getBoundingClientRect().width]);
  expect(whole).toBe(grid);
});
test('a row goes on in a new line, and a grid in a box that is narrower than a column stays in it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await show(page, `<div id="row">${ROW}</div><div id="box">${bare('grid').replace(' data-min="small"', '')}</div>`, { css: 'button { white-space: nowrap } #box, #row { width: 180px }' });
  expect(await page.locator('button').evaluateAll(all => new Set(all.map(b => Math.round(b.getBoundingClientRect().top))).size)).toBeGreaterThan(1);
  expect(await page.locator('[data-part="grid"] > *').evaluateAll(all => Math.max(...all.map(c => c.getBoundingClientRect().width)))).toBeLessThanOrEqual(180);
  expect(await wrong(page)).toEqual([]);
});
test('the line of a stack lies over the whole width in a column, and stands upright in a row; a stack in a stack keeps its own gap', async ({ page }) => {
  await show(page, bare('stack') + ROW + '<div data-part="stack" data-el="stack" data-gap="large"><div data-part="stack" data-el="stack"><p>a</p><p>b</p></div></div>', { css: 'body { width: 600px }' });
  const lines = await page.locator('[data-el="line"]').evaluateAll(all => all.map(l => { const r = l.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  expect(lines[0]).toEqual([600, 1]); expect(lines[1]![0]).toBe(1); expect(lines[1]![1]).toBeGreaterThan(20);
  expect(await page.locator('[data-part="stack"]').evaluateAll(all => all.map(s => getComputedStyle(s).rowGap))).toEqual(['16px', '16px', '32px', '16px']);
});
test('the headings of a text go down in size by their level, and a component in the text keeps its drawing', async ({ page }) => {
  const card = '<section data-part="card" data-el="card"><h2 data-el="title">Of the card</h2><ul><li>Of the card</li></ul></section>';
  await show(page, `<article data-part="prose" data-el="prose"><h1>A</h1><h2>B</h2><h3>C</h3><h4>D</h4><p>Text</p>${card}<div data-part="stack" data-el="stack"><h2>In a stack</h2></div></article><h2 id="out">Outside</h2><ul id="list"><li>Outside</li></ul>`);
  const style = (s: string, p: string) => page.locator(s).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), p);
  const sizes = await Promise.all(['h1', 'h2', 'h3', 'h4'].map(async h => parseFloat(await style(`article > ${h}`, 'font-size'))));
  expect(sizes).toEqual([26, 21.6, 18.4, 16]);
  // a theme gives its names for titles for other places too: the order of the levels holds whatever they are
  await page.locator('article').evaluate(a => a.setAttribute('style', '--a-size: 18px; --a-size-head: 20px; --a-size-title: 14px; --a-size-lead: 30px'));
  const odd = await Promise.all(['h1', 'h2', 'h3', 'h4'].map(async h => parseFloat(await style(`article > ${h}`, 'font-size'))));
  expect(odd).toEqual([...odd].sort((a, b) => b - a)); expect(new Set(odd).size, 'each level its own size').toBe(4);
  // a theme with light headings: from the third level on they are small, and there they are not lighter than the text
  await page.locator('article').evaluate(a => a.setAttribute('style', '--a-weight-head: 300'));
  expect(await Promise.all(['h2', 'h3', 'h4'].map(h => style(`article > ${h}`, 'font-weight')))).toEqual(['300', '400', '400']);
  await page.locator('article').evaluate(a => a.removeAttribute('style'));
  expect(await style('[data-part="card"] h2', 'font-size'), 'the title of a card is not of the text').toBe('24px');
  expect(await style('[data-part="card"] h2', 'text-wrap-style')).toBe('auto');
  expect(await style('[data-part="card"] ul', 'padding-inline-start'), 'and its list is the one of the browser').toBe('40px');
  expect(await style('article > [data-part="stack"] h2', 'text-wrap-style'), 'a stack only arranges: its text is of the page').toBe('balance');
  expect(await style('#out', 'font-size'), 'nothing outside the text changes').toBe('21px');
  expect(await style('#list', 'padding-inline-start')).toBe('40px');
});
test('what stands over the page keeps its own margins in each of the three', async ({ page }) => {
  await show(page, PARTS.map(p => `<div data-part="${p}" data-el="${p}"><p>a</p><dialog>Sure?</dialog></div>`).join(''));
  for (const i of [0, 1, 2]) {
    const d = page.locator('dialog').nth(i); await d.evaluate((e: HTMLDialogElement) => e.showModal());
    const r = (await d.boundingBox())!; expect(Math.abs(r.x + r.width / 2 - 640), `${PARTS[i]}: in the middle`).toBeLessThan(1); expect(Math.abs(r.y + r.height / 2 - 360)).toBeLessThan(1);
    await d.evaluate((e: HTMLDialogElement) => e.close());
  }
});
test('a long word breaks in the text, and a link in it has a line under it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await show(page, `<article data-part="prose" data-el="prose"><h2>${'Donau'.repeat(20)}</h2><p><a href="#x">${'ship'.repeat(30)}</a></p></article>`);
  expect(await wrong(page)).toEqual([]);
  expect(await page.locator('a').evaluate(a => getComputedStyle(a).textDecorationLine)).toBe('underline');
});
test('headings, lists and a quote are heard, and axe finds nothing', async ({ page }) => {
  await show(page, `<main><h1>Shop</h1>${PARTS.map(bare).join('\n').replace('href="#form"', 'href="#form" id="form"')}</main>`);
  await expect(page.locator('[data-part="prose"]')).toMatchAriaSnapshot(`
    - article:
      - heading "How we take an order" [level=2]
      - paragraph:
        - link "with the form"
        - code: /18/
      - heading "What we need" [level=3]
      - list:
        - listitem: Your name
        - listitem: The day
      - blockquote
      - separator
      - paragraph`);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
