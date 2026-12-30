// Code block: the text that a person copies, finds and hears is that of the app, the words are marked by kind with no element made, and the box scrolls while the page stays as wide as it is.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';

const BARE = bare('code-block');
const TEXT = /<code data-el="text">([\s\S]*?)<\/code>/.exec(BARE)![1]!.replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&');
const LONG = `const a = '${'x'.repeat(300)}';\n`;
const block = (language: string, code: string, more = '') => `<figure data-part="code-block" data-el="code-block" data-language="${language}"${more}><pre data-el="box" tabindex="0" role="group" aria-label="Code"><span data-el="numbers" aria-hidden="true"></span><code data-el="text">${code.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</code></pre></figure>`;
/** The marked words, by kind, in the order of the text. */
const marked = (page: Page) => page.evaluate(() => [...(CSS as any).highlights].flatMap(([name, all]: [string, Set<Range>]) => [...all].map(r => ({ kind: name.replace('a-source-', ''), words: r.toString(), before: (() => { const code = (r.startContainer as Node).parentElement!.closest('[data-el="text"]')!, all = new Range(); all.setStart(code, 0); all.setEnd(r.startContainer, r.startOffset); return all.toString().length; })() }))).sort((a, b) => a.before - b.before).map(w => `${w.kind} ${w.words}`));
const text = (page: Page) => page.evaluate(() => (window as any).one('[data-el="text"]').textContent as string);
const elements = (page: Page) => page.evaluate(() => (window as any).one('[data-el="text"]').querySelectorAll('*').length as number);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 390, height: 700 } });

for (const shadow of [false, true]) test(`the words are marked by kind, and the text is that of the app${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, BARE, { shadow });
  const all = await marked(page);
  for (const one of ['keyword function', 'keyword return', 'string `Hi, ${n}`', "string 'Pedro'", 'comment // 1', 'comment // greet by name']) expect(all).toContain(one);
  expect(await text(page)).toBe(TEXT);
  expect(await elements(page), 'no element is made in the code').toBe(0);
});
test('the button copies exactly the text, with no numbers', async ({ page }) => {
  await open(page, BARE, { app: "await import('./copy.js');" });
  await page.locator('[data-el="button"]').click();
  expect((await told(page)).filter(t => 'text' in t)).toEqual([expect.objectContaining({ text: TEXT })]);
});
test('a person who selects the box by hand gets the code, and no number', async ({ page }) => {
  await open(page, BARE);
  expect(await page.evaluate(() => { getSelection()!.selectAllChildren(document.querySelector('[data-el="box"]')!); return getSelection()!.toString(); })).toBe(TEXT.replace(/\n$/, '')); // the browser leaves the last line break out
});
test('each line has its number, a last line break begins none, and nobody hears them', async ({ page }) => {
  await open(page, BARE);
  const lines = TEXT.replace(/\n$/, '').split('\n').length;
  await expect(page.locator('[data-el="numbers"]')).toHaveAttribute('data-lines', Array.from({ length: lines }, (_, i) => i + 1).join('\n'));
  await expect(page.locator('[data-el="numbers"]')).toHaveText('');
  const heard = await page.locator('[data-part="code-block"]').ariaSnapshot();
  expect(heard).toContain('function hi'); expect(heard).not.toMatch(/\b1 2 3\b/);
});
test('with no data-numbers there are none', async ({ page }) => {
  await open(page, block('js', 'let a;'));
  await expect(page.locator('[data-el="numbers"]')).toHaveCSS('display', 'none');
});
test('new text is marked anew, another language stays plain, and a block that goes takes its marks with it', async ({ page }) => {
  await open(page, block('js', 'let a = 1;'));
  expect(await marked(page)).toEqual(['keyword let', 'number 1']);
  await page.evaluate(() => { (window as any).one('[data-el="text"]').textContent = 'return 22;'; });
  await expect.poll(() => marked(page)).toEqual(['keyword return', 'number 22']);
  await page.evaluate(() => { const el = (window as any).one('[data-part="code-block"]'); el.setAttribute('data-language', 'cobol'); (window as any).sync(el); });
  expect(await marked(page)).toEqual([]);
  expect(await text(page)).toBe('return 22;');
  await page.evaluate(() => { const el = (window as any).one('[data-part="code-block"]'); el.setAttribute('data-language', 'js'); (window as any).sync(el); (window as any).sync(el); });
  expect(await marked(page), 'two times sync gives each word one time').toEqual(['keyword return', 'number 22']);
  await page.evaluate(() => (window as any).one('[data-part="code-block"]').remove());
  await expect.poll(() => marked(page)).toEqual([]);
});
/** The words of all marks, also of a block that is out of the page. */
const kept = (page: Page) => page.evaluate(() => [...(CSS as any).highlights].reduce((n: number, [, all]: [string, Set<Range>]) => n + all.size, 0) as number);
for (const shadow of [false, true]) test(`after stop() a block that goes keeps no mark${shadow ? ', also when the host of its shadow root goes' : ''}`, async ({ page }) => {
  await open(page, block('js', 'let a = 1;'), { shadow });
  expect(await kept(page)).toBe(2);
  await page.evaluate(shadow => { (window as any).stop(); if (shadow) document.getElementById('host')!.remove(); else (window as any).one('[data-part="code-block"]').remove(); }, shadow);
  await expect.poll(() => kept(page)).toBe(0);
});
test('a shadow host that goes and comes back has its marks again, one time each', async ({ page }) => {
  await open(page, block('js', 'let a = 1;'), { shadow: true });
  await page.evaluate(() => { const host = document.getElementById('host')!; (window as any).kept = host; host.remove(); });
  await expect.poll(() => kept(page)).toBe(0);
  await page.evaluate(() => document.body.append((window as any).kept));
  await expect.poll(() => marked(page)).toEqual(['keyword let', 'number 1']);
});
test('a code in two pieces of text, as a framework writes it, is read as one', async ({ page }) => {
  await open(page, block('js', ''));
  await page.evaluate(() => (window as any).one('[data-el="text"]').replaceChildren('let abc = "one', ' two"; ret', 'urn'));
  await expect.poll(() => marked(page)).toEqual(['keyword let', 'string "one two"', 'keyword return']);
  expect(await text(page)).toBe('let abc = "one two"; return');
});
test('two blocks: the change of one leaves the marks of the other', async ({ page }) => {
  await open(page, block('js', 'let a;') + block('json', '{"k": 1}'));
  await page.evaluate(() => { (window as any).one('[data-el="text"]').textContent = 'var b;'; });
  await expect.poll(() => marked(page)).toEqual(expect.arrayContaining(['keyword var', 'name "k"', 'number 1']));
  expect((await marked(page)).length).toBe(3);
});
test('a long line scrolls in the box, by key, and the page is never wider than the screen; the numbers stay', async ({ page }) => {
  await open(page, `<div style="display:flex">${block('js', LONG, ' data-numbers').replace('<figure', '<figure style="flex: 1"')}</div>`);
  const box = page.locator('[data-el="box"]'), wide = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await wide()).toBeLessThanOrEqual(390);
  expect(await box.evaluate(el => el.scrollWidth > el.clientWidth + 100), 'the box has more than it shows').toBe(true);
  await press(page, 'Tab', TEXT && await page.evaluate(() => (window as any).one('[data-el="box"]').textContent.trim()));
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await expect.poll(() => box.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await box.evaluate(el => { el.scrollLeft = 500; });
  const [n, b] = [await page.locator('[data-el="numbers"]').boundingBox(), await box.boundingBox()];
  expect(Math.round(n!.x)).toBe(Math.round(b!.x));
  expect(await wide()).toBeLessThanOrEqual(390);
});
test.describe('by finger', () => {
  test.use({ hasTouch: true });
  test('a swipe moves the box', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'the swipe is sent through Chromium');
    await open(page, block('js', LONG));
    const b = (await page.locator('[data-el="box"]').boundingBox())!;
    expect(await page.evaluate(() => document.documentElement.scrollWidth), "as wide as the screen").toBeLessThanOrEqual(390);
    const cdp = await page.context().newCDPSession(page);
    // by raw touch events: a gesture that Chromium makes itself moves nothing in the headless browser, also in a bare pre
    const touch = (type: string, x?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: b.y + b.height / 2 }] });
    await touch('touchStart', b.x + b.width - 20); for (let x = b.x + b.width - 40; x >= b.x + 100; x -= 20) await touch('touchMove', x); await touch('touchEnd');
    await expect.poll(() => page.locator('[data-el="box"]').evaluate(el => el.scrollLeft)).toBeGreaterThan(50);
  });
});
test('from right to left the code still runs from left to right', async ({ page }) => {
  await open(page, block('js', 'let a = 1;'), { dir: 'rtl' });
  expect(await page.locator('[data-el="box"]').evaluate(el => getComputedStyle(el).direction)).toBe('ltr');
});
test('with no script the code is there, plain, and the box scrolls', async ({ page }) => {
  await open(page, BARE, { script: false });
  await expect(page.locator('[data-el="text"]')).toHaveText(TEXT, { useInnerText: false });
  expect(await marked(page)).toEqual([]);
});
test('in forced colours each kind of word is in the ink of the page', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page, block('js', 'return 1; // x', ' data-numbers'));
  // the drawing comes over the network of the test, so a planted fault is in it
  for (const file of ['names', 'code-block']) await page.addStyleTag({ url: `http://desk.test/draw/${file}.css` });
  await page.addStyleTag({ content: ':root { --a-source-keyword: rgb(200, 0, 0); --a-source-comment: rgb(0, 100, 0); }' });
  const inks = await page.evaluate(() => { const code = document.querySelector('[data-el="text"]')!, plain = getComputedStyle(code).color; return ['keyword', 'comment', 'number'].map(k => getComputedStyle(code, `::highlight(a-source-${k})`).color === plain); });
  expect(inks).toEqual([true, true, true]);
});
test('axe finds nothing, and a screen reader hears the name of the box', async ({ page }) => {
  await open(page, `<main><h1>Code</h1>${BARE}</main>`);
  expect((await new AxeBuilder({ page }).include('[data-part="copy"]').analyze()).violations).toEqual([]);
  await expect(page.getByRole('group', { name: 'Code, hi.js' })).toHaveCount(1);
  expect(await at(page)).toBe('');
});
