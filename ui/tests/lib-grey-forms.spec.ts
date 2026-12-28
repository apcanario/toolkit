// Grey forms on the bare markup: they stand where the data will, nothing moves when it comes, and nothing that a person has is taken away for them.
// Read: atlassian.design/components/skeleton/usage, fluent2.microsoft.design/components/web/react/core/skeleton/usage, www.carbondesignsystem.com/building-blocks/core/patterns/loading.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';

const CSS = '[data-el="shape"], [data-el="content"] li { display: flex; gap: 12px; padding: 10px 0; font: 16px/1.4 sans-serif } ul { margin: 0; padding: 0; list-style: none } [data-el="block"], li i { width: 30px; height: 30px } b, small { display: block } small, [data-el="line"] + [data-el="line"] { font-size: 13px }';
const HTML = `${bare('grey-forms')}<p id="below">Below</p>`, IDLE = HTML.replace(' data-is="work"', '');
const run = (page: Page, f: string) => page.evaluate(`(() => { const el = one('[data-part="grey-forms"]'), content = el.querySelector('[data-el="content"]'); ${f} })()`);
const ROWS = "content.innerHTML = ['Mill', 'Garage', 'School'].map(w => `<li><i></i><span><b>${w}</b><small>12 loaves</small></span></li>`).join('');";
/** What one sees, and what is busy. */
const now = (page: Page) => page.evaluate(() => { const el = (window as any).one('[data-part="grey-forms"]'), on = (s: string) => { const e = el.querySelector(`[data-el="${s}"]`); return !!e.getClientRects().length && getComputedStyle(e).visibility === 'visible'; }; return [...['forms', 'content', 'start', 'done', 'failed'].filter(on), ...el.querySelector('[data-el="content"]').ariaBusy === 'true' ? ['busy'] : []].join(' '); });
const top = (page: Page) => page.locator('#below').evaluate(e => e.getBoundingClientRect().top);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`the grey stands from the first moment, and when the data comes nothing moves, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { shadow, css: CSS }); expect(await now(page)).toBe('forms busy'); const was = await top(page);
  await page.clock.runFor(1200); expect(await now(page), 'after a second it is said').toBe('forms start busy'); expect(await top(page)).toBe(was);
  await run(page, `${ROWS} el.dataset.is = 'done';`); expect(await now(page)).toBe('content done'); expect(await top(page), 'what is below stands where it stood').toBe(was);
});
test('a wait that begins later: the room at once, the grey after a moment, and none of it for a short wait', async ({ page }) => {
  await page.clock.install(); await open(page, IDLE, { css: CSS }); expect(await now(page)).toBe('content'); const without = await top(page);
  await run(page, "el.dataset.is = 'work'"); expect(await now(page)).toBe('busy'); const room = await top(page); expect(room).toBeGreaterThan(without + 120);
  await page.clock.runFor(200); await run(page, `${ROWS} el.dataset.is = 'done';`); expect(await now(page)).toBe('content done'); expect(await top(page)).toBe(room); await page.clock.runFor(2000); expect(await now(page), 'no timer of the wait of before').toBe('content done');
  await run(page, "content.replaceChildren(); el.dataset.is = 'work'"); await page.clock.runFor(350); expect(await now(page)).toBe('forms busy');
});
test('what stands there stays: new data does not take the old one, nor the focus, away', async ({ page }) => {
  await page.clock.install(); await open(page, IDLE, { css: CSS }); await run(page, "content.innerHTML = '<li><button id=\"old\">Old</button></li>'; content.querySelector('button').focus(); el.dataset.is = 'work'");
  await page.clock.runFor(1500); expect(await now(page)).toBe('content start busy'); await expect(page.locator('#old')).toBeFocused(); await run(page, "el.dataset.is = 'done'"); expect(await now(page)).toBe('content done'); await expect(page.locator('#old')).toBeFocused();
});
test('what comes while it is at work waits for the word, so nobody sees half of it', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); await run(page, "content.innerHTML = '<li>One</li>'"); expect(await now(page)).toBe('forms busy'); await run(page, "el.dataset.is = 'done'"); expect(await now(page)).toContain('content');
});
test('a bad end: the grey goes, its words are seen, and it can begin again', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); await page.clock.runFor(1200); await run(page, "el.dataset.is = 'failed'"); expect((await now(page)).split(' ')).toContain('failed'); expect(await now(page)).not.toContain('forms'); expect((await page.locator('[data-el="failed"]').boundingBox())!.width).toBeGreaterThan(50);
  await run(page, "el.dataset.is = 'work'"); await page.clock.runFor(350); expect(await now(page)).toBe('forms busy');
});
test('the words for the ear take no room; the grey is not heard, and its lines are as high as words', async ({ page }) => {
  await page.clock.install(); await open(page, HTML, { css: CSS }); await page.clock.runFor(1200); expect((await page.locator('[data-el="start"]').boundingBox())!.width).toBe(1); await expect(page.locator('[data-el="said"]')).toHaveAttribute('role', 'status'); await expect(page.locator('[data-el="forms"]')).toHaveAttribute('aria-hidden', 'true');
  const [first, last] = await page.locator('[data-el="shape"]').first().locator('[data-el="line"]').evaluateAll(all => all.map(e => e.getBoundingClientRect())); expect(first.height).toBeCloseTo(22.4, 0); expect(last.width / first.width).toBeCloseTo(.6, 1);
});
test('data-after, no words of its own, and an app that draws it itself', async ({ page }) => {
  await page.clock.install(); await open(page, HTML.replace(' data-is="work"', ' data-is="work" data-after="500"'), { css: CSS }); expect(await now(page)).toBe('busy'); await page.clock.runFor(510); expect(await now(page)).toBe('forms busy');
  await open(page, IDLE.replace('data-el="grey-forms"', 'data-el="grey-forms" data-after="0"'), { css: CSS }); await run(page, "el.dataset.is = 'work'"); expect(await now(page)).toBe('forms busy');
  await open(page, HTML.replace(/<p data-el="said".*<\/p>/, ''), { css: CSS }); await run(page, `${ROWS} el.dataset.is = 'done';`); await expect(page.locator('[data-el="forms"]')).toBeHidden(); await expect(page.locator('[data-el="content"]')).toBeVisible();
  await open(page, HTML.replace('data-el="grey-forms"', 'data-el="grey-forms" data-controlled'), { css: CSS }); await run(page, "el.dataset.is = 'done'"); await expect(page.locator('[data-el="forms"]')).toBeVisible();
});
for (const own of [true, false]) test(`a component in the content keeps its words and the page goes on, ${own ? 'with' : 'without'} words of the outer one`, async ({ page }) => {
  await open(page, own ? HTML : HTML.replace(/<p data-el="said".*<\/p>/, ''), { css: CSS }); const inner = `${bare('cut-words')}${bare('waiting')}${bare('grey-forms')}`;
  await page.evaluate("void (window.writes = 0, new MutationObserver(all => { if ((writes += all.length) > 3000) { stop(); throw new Error('it goes round for ever'); } }).observe(document.body, { subtree: true, attributes: true, childList: true }))");
  await run(page, `content.innerHTML = ${JSON.stringify(inner)}; el.dataset.is = 'done';`); await page.waitForTimeout(300); expect(await page.evaluate('writes')).toBeLessThan(500);
  expect((await page.locator('[data-part="cut-words"] [data-el="start"]').boundingBox())!.width).toBeGreaterThan(50); expect(await page.locator('[data-el="content"] [data-part="grey-forms"] > [data-el="forms"]').isVisible()).toBe(true);
  await page.evaluate("one('[data-part=\"waiting\"]').dataset.after = 0; one('[data-part=\"waiting\"]').dataset.is = 'work'"); await expect.poll(async () => (await page.locator('[data-part="waiting"] [data-el="start"]').first().boundingBox())?.width).toBeGreaterThan(50);
});
test('one that is taken out of the page during its wait leaves nothing behind', async ({ page }) => {
  await page.clock.install(); await open(page, IDLE, { css: CSS }); await run(page, "el.dataset.is = 'work'"); await run(page, 'window.kept = el; el.remove()'); await page.clock.runFor(2000); expect(await page.evaluate(() => (window as any).kept.hasAttribute('data-early')), 'nobody writes in it any more').toBe(true);
  await page.evaluate("root.body.prepend(kept)"); expect(await now(page)).toContain('forms');
});
test('axe finds nothing: at work, done and failed', async ({ page }) => {
  await open(page, `<main><h1>Orders</h1>${HTML}</main>`, { css: CSS });
  for (const is of ['work', 'done', 'failed']) { if (is === 'done') await run(page, ROWS); await run(page, `el.dataset.is = '${is}'`); expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]); }
});
