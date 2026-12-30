// `stack`, `grid` and `prose`: the layout and the text of a page, on the bare markup with the default drawing. In the document and in a shadow root, both directions,
// on a narrow and a wide screen, with letters at 200 % and with longer words. Planted faults: node docs/plans/ar-18/faults-ar32.mjs
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
test('a plain hr in a stack is the line too, in a column and in a row', async ({ page }) => {
  await show(page, `<div data-part="stack" data-el="stack"><p>a</p><hr><p>b</p></div>${ROW.replace('<hr data-el="line">', '<hr>')}`, { css: 'body { width: 600px }' });
  const [down, across] = await page.locator('hr').evaluateAll(all => all.map(l => { const r = l.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  expect(down).toEqual([600, 1]); expect(across![0]).toBe(1); expect(across![1]).toBeGreaterThan(20);
});
test('a text with data-wide is one cell of a grid like the others', async ({ page }) => {
  await show(page, '<div data-part="grid" data-el="grid"><article data-part="prose" data-el="prose" data-wide><p>a</p></article><div>b</div></div>', { css: 'body { width: 600px }' });
  expect(await page.locator('article').evaluate(e => e.getBoundingClientRect().width)).toBeLessThan(400);
});
test('the line of a stack lies over the whole width in a column, and stands upright in a row; a stack in a stack keeps its own gap', async ({ page }) => {
  await show(page, bare('stack') + ROW + '<div data-part="stack" data-el="stack" data-gap="large"><div data-part="stack" data-el="stack"><p>a</p><p>b</p></div></div>', { css: 'body { width: 600px }' });
  const lines = await page.locator('[data-el="line"]').evaluateAll(all => all.map(l => { const r = l.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  expect(lines[0]).toEqual([600, 1]); expect(lines[1]![0]).toBe(1); expect(lines[1]![1]).toBeGreaterThan(20);
  expect(await page.locator('[data-part="stack"]').evaluateAll(all => all.map(s => getComputedStyle(s).rowGap))).toEqual(['16px', '16px', '32px', '16px']);
});
test('paragraphs keep their space wherever they stand in a text, and what is hidden at the start leaves none', async ({ page }) => {
  await show(page, `<article data-part="prose" data-el="prose"><p hidden>no</p><p id="first">a</p><ul><li><p>a</p><p id="li">b</p></li></ul><section><h2>H</h2><p id="s1">a</p><p id="s2">b</p></section><section id="next"><h2>I</h2></section><div><p>a</p><p id="div">b</p></div><figure><pre>a</pre><figcaption id="cap">b</figcaption></figure><div data-part="stack" data-el="stack"><p>a</p><p id="stack">b</p></div></article>`);
  const tops = await page.evaluate(ids => ids.map(id => getComputedStyle((window as any).root.getElementById(id)).marginTop), ['first', 'li', 's1', 's2', 'next', 'div', 'cap', 'stack']);
  expect(tops).toEqual(['0px', '16px', '16px', '16px', '32px', '16px', '16px', '0px']);
});
test('h4 to h6 are told from a paragraph by their weight, also with light headings', async ({ page }) => {
  await show(page, '<article data-part="prose" data-el="prose"><h4>a</h4><h5>b</h5><h6>c</h6><p>d</p></article>');
  for (const head of [300, 400, 700]) {
    await page.locator('article').evaluate((a, head) => a.setAttribute('style', `--a-weight-head: ${head}`), head);
    const [h4, h5, h6, p] = await page.locator('article > *').evaluateAll(all => all.map(e => Number(getComputedStyle(e).fontWeight)));
    for (const h of [h4, h5, h6]) expect(h, `headings of ${head}`).toBeGreaterThanOrEqual(p! + 200);
  }
});
test('a prose in a component in a prose begins again: it has its drawing, and a component in it keeps its own', async ({ page }) => {
  const inner = '<div data-part="prose" data-el="prose"><p><a href="#x">a</a> <code>b</code></p><ul><li>c</li></ul><section data-part="card" data-el="card"><ul data-el="of-card"><li><a href="#y">d</a></li></ul></section></div>';
  await show(page, `<article data-part="prose" data-el="prose"><section data-part="card" data-el="card">${inner}</section></article><a href="#z" id="plain">e</a>`);
  const style = (s: string, p: string) => page.locator(s).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), p);
  const link = 'article [data-part="prose"] p a', blue = await style('#plain', 'color');
  expect(await style(link, 'color')).not.toBe(blue); expect(await style(link, 'text-underline-offset')).not.toBe('auto');
  expect(await style('article [data-part="prose"] > ul', 'padding-inline-start')).toBe('24px');
  expect(await style('article [data-part="prose"] > p code', 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
  expect(await style('[data-el="of-card"]', 'padding-inline-start'), 'the list of a card in the inner text').toBe('40px');
  expect(await style('[data-el="of-card"] a', 'color')).toBe(blue);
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
  // a theme with light headings: the third is small, and not lighter than the text; from the fourth on the weight alone tells a heading
  await page.locator('article').evaluate(a => a.setAttribute('style', '--a-weight-head: 300'));
  expect(await Promise.all(['h2', 'h3', 'h4'].map(h => style(`article > ${h}`, 'font-weight')))).toEqual(['300', '400', '600']);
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
  // and what a stylesheet puts over the page: the scrim and the drawer, the button that floats, the bar at the foot
  await show(page, `<article data-part="prose" data-el="prose"><p>a</p>${bare('drawer')}${bare('floating-button')}${bare('foot-bar')}</article>`, { script: false });
  const tops = await page.locator('[data-scrim], [data-part="drawer"], [data-part="floating-button"], [data-part="foot-bar"]').evaluateAll(all => all.map(e => getComputedStyle(e).marginTop));
  expect(tops.length).toBeGreaterThanOrEqual(4); expect(tops).toEqual(tops.map(() => '0px'));
});
/** The real markup of each part and each of its forms, and the layout of each: a component that is added comes into this with no line here. */
const LIB_DIR = new URL('../lib/', import.meta.url);
const FOLDERS = ['parts/', 'instruments/'], of = (dir: string, kind: string) => readdirSync(new URL(dir, LIB_DIR)).filter(f => f.endsWith(kind) && !f.includes('.bad-')).sort().map(f => dir + f);
const REAL = FOLDERS.flatMap(dir => of(dir, '.html'));
const LAYOUTS = () => ['lib.css', ...of('./', '.css').filter(f => f !== './lib.css'), ...of('instruments/', '.css')].map(f => readFileSync(new URL(f, LIB_DIR), 'utf8')).join('\n');
test('no component that does not ask its content how wide it is gets narrow in a stack or a grid: all of them, with their real markup', async ({ page }) => {
  const ways = { block: 'div', row: 'div data-part="stack" data-el="stack" data-way="row"', start: 'div data-part="stack" data-el="stack" data-align="start"', grid: 'div data-part="grid" data-el="grid"', inner: 'div data-part="stack" data-el="stack" data-way="row"' };
  const html = REAL.map(f => Object.entries(ways).map(([way, open]) => `<${open} class="box" data-of="${f}" data-in="${way}">${way === 'inner' ? '<div data-part="stack" data-el="stack">' : ''}${readFileSync(new URL(f, LIB_DIR), 'utf8')}${way === 'inner' ? '</div>' : ''}</div>`).join('')).join('');
  await page.setContent(`<style>${LAYOUTS()}\n${drawn(PARTS)} body { margin: 0; font: 14px/1.2 Arial } .box { width: 600px } .box[data-in="grid"] { width: 300px }</style>${html}`);
  const found = await page.evaluate(() => {
    // (what lies over its box says nothing of its width anyway, and a box that an example makes a size container by its own style is the app's: the limit in the guide)
    const sized = (e: Element) => !(e as HTMLElement).style.containerType && [e, ...e.querySelectorAll('*')].some(x => { const s = getComputedStyle(x); return !['absolute', 'fixed'].includes(s.position) && (s.containerType !== 'normal' || /inline-size|size|strict/.test(s.contain)); });
    const kids = (box: Element) => [...((box as HTMLElement).dataset.in === 'inner' ? box.firstElementChild! : box).children].filter(e => !e.matches('dialog, [popover], script, template') && !['fixed', 'absolute'].includes(getComputedStyle(e).position) && getComputedStyle(e).display !== 'none');
    const out: string[] = []; let asked = 0;
    for (const box of document.querySelectorAll('.box:not([data-in="block"])')) {
      const of = (box as HTMLElement).dataset.of!, way = (box as HTMLElement).dataset.in!, plain = kids(document.querySelector(`[data-of="${of}"][data-in="block"]`)!);
      kids(box).forEach((e, i) => {
        if (!sized(e)) return;
        asked++;
        const w = e.getBoundingClientRect().width, least = Math.min(plain[i]!.getBoundingClientRect().width, 200);
        if (w < least - .5) out.push(`${of} ${way}: ${Math.round(w)} px`);
      });
    }
    return { out, asked };
  });
  expect(found.asked, 'the test sees such components').toBeGreaterThan(60);
  expect(found.out).toEqual([]);
});
test('the card, the slider, the pager and the instruments that the base draws are not narrow in a row either, in each theme', async ({ page }) => {
  const names = ['card', 'slider', 'pager', 'bloom', 'handpan', 'radar', 'scenes', 'sphere', 'sphere-swap', 'strip', 'touch-pad'];
  for (const look of ['rcl', 'portfolio', 'esc', 'grv']) {
    const into = mkdtempSync(join(tmpdir(), 'stack-'));
    execFileSync('python3', [fileURLToPath(new URL('../take.py', import.meta.url)), ...names, '--look', look, '--into', into]);
    const read = (f: string) => readFileSync(join(into, 'look', f), 'utf8'), cells = readdirSync(join(into, 'look', 'markup')).map(f => read(`markup/${f}`));
    // in the order of an app: look.css imports the layouts and then says its own
    await page.setContent(`<style>${LAYOUTS()}\n${read('look.css').replace(/@import[^;]+;|@font-face\s*\{[^}]*\}/g, '')}\n${drawn(PARTS)} body { margin: 0 } .box { width: 600px }</style>${cells.flatMap(c => ['data-way="row"', 'data-align="start"'].map(a => `<div class="box" data-part="stack" data-el="stack" ${a}>${c}</div>`)).join('')}`);
    const wide = await page.locator('.box > *').evaluateAll(all => all.map(e => [e.getAttribute('data-part') ?? e.getAttribute('data-cell'), Math.round(e.getBoundingClientRect().width)] as const)), narrow = wide.filter(([, w]) => w < 200);
    expect(names.filter(n => !wide.some(([of]) => of === n)), `${look}: each of them is looked at`).toEqual([]);
    expect(narrow, look).toEqual([]);
    rmSync(into, { recursive: true });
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
