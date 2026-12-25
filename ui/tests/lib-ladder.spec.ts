// The ladder of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, STAGES, told } from './tasks-page';
import { drawnAfter } from './drawn';

const head = (page: Page, id: string) => page.locator(`[data-stage="${id}"] > details > summary`), top = async (page: Page, id: string) => (await head(page, id).boundingBox())!.y;
const opened = (page: Page) => page.locator('[data-stage] > details[open]').evaluateAll(all => all.map(d => (d.parentElement as HTMLElement).dataset.stage));
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('one sees all stages, where one stands and what the next one asks; each stage says in words if it is done, now, next or later', async ({ page }) => {
    await open(page, 'ladder', { shadow });
    expect(await page.locator('summary').evaluateAll(all => all.map(s => s.getAttribute('aria-label')))).toEqual(['Clay, Done, Know the material', 'Pinch pot, Done', 'Coil, You are here, Build upwards', 'Wheel, Next, Centre and pull', 'Glaze, Later', 'Kiln, Later']);
    expect(await page.locator('[data-stage]').evaluateAll(all => all.map(l => [(l as HTMLElement).dataset.is, l.getAttribute('aria-current')]))).toEqual([['done', null], ['done', null], ['now', 'step'], ['next', null], ['later', null], ['later', null]]);
    const here = page.locator('[data-el="here"]');
    await expect(here).toContainText('Coil 3 of 6'); await expect(here).toContainText('To reach Wheel 1 of 3 done');
    expect(await here.locator('[data-ask]').evaluateAll(all => all.map(a => `${a.querySelector('[role="img"]')!.getAttribute('aria-label')}: ${a.querySelector('[data-text]')!.textContent}`))).toEqual(['done: Centre in a minute', 'still to do: A cylinder of 15 cm', 'still to do: Six equal cups']);
    await expect(here.getByRole('link')).toHaveAttribute('href', '#cylinder');
  });
  test('a stage opens in its place, one at a time, and what the finger is on does not move, also when a longer one over it closes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    await open(page, 'ladder', { shadow });
    for (const id of ['clay', 'wheel', 'kiln', 'glaze', 'pinch']) {
      await head(page, id).scrollIntoViewIfNeeded();
      const was = await top(page, id);
      await head(page, id).click();
      await drawnAfter(page, 60);
      expect(await opened(page)).toEqual([id]);
      expect(await top(page, id), id).toBeCloseTo(was, 0);
    }
    await head(page, 'pinch').click();
    expect(await opened(page)).toEqual([]);
    expect((await told(page)).at(-1)).toEqual({ phase: 'open', id: 'pinch', on: false, by: 'hand' });
  });
  test('from an open stage to the one after and before: it opens where the old one was, and has the focus; the first has none before and the last none after', async ({ page }) => {
    await open(page, 'ladder', { shadow, after: '<div style="height:900px"></div>' });
    await head(page, 'clay').click();
    const was = await top(page, 'clay');
    await expect(page.locator('[data-stage="clay"] [data-to]')).toHaveCount(1);
    await page.getByRole('button', { name: 'After: Pinch pot' }).click();
    expect(await opened(page)).toEqual(['pinch']);
    expect(Math.abs(await top(page, 'pinch') - was)).toBeLessThanOrEqual(0.51);
    expect(await focused(page)).toBe('Pinch pot, Done');
    await page.getByRole('button', { name: 'After: Coil' }).click(); await page.getByRole('button', { name: 'Before: Pinch pot' }).click();
    expect((await told(page)).slice(1)).toEqual([{ phase: 'go', id: 'pinch', from: 'clay', by: 'hand' }, { phase: 'go', id: 'coil', from: 'pinch', by: 'hand' }, { phase: 'go', id: 'pinch', from: 'coil', by: 'hand' }]);
    await head(page, 'kiln').click();
    await expect(page.locator('[data-stage="kiln"] [data-to]')).toHaveCount(1);
  });
  test('in a browser that scrolls by whole pixels, as Safari, the head stays too: it is never a pixel away', async ({ page }) => {
    await page.addInitScript(() => { const was = Element.prototype.scrollTo; Element.prototype.scrollTo = function (this: Element, to: any) { was.call(this, { ...to, top: Math.floor(to.top) }); } as any; });
    await page.setViewportSize({ width: 390, height: 500 });
    await open(page, 'ladder', { shadow, css: '[data-stage] > details > summary { min-height: 56.3px !important; } [data-body] { padding-bottom: 7.4px; }', after: '<div style="height:900px"></div>' });
    for (const id of ['clay', 'wheel', 'kiln', 'glaze', 'pinch', 'coil']) {
      await head(page, id).evaluate(e => e.scrollIntoView({ block: 'center' }));
      const was = await top(page, id);
      await head(page, id).click();
      expect(Math.abs(await top(page, id) - was), id).toBeLessThanOrEqual(0.51);
    }
  });
  test('keys: the arrows, Home and End go from stage to stage, Enter opens; the app can refuse', async ({ page }) => {
    await open(page, 'ladder', { shadow });
    await head(page, 'clay').focus();
    for (const [key, at] of [['ArrowUp', 'Clay'], ['ArrowDown', 'Pinch pot'], ['ArrowDown', 'Coil'], ['End', 'Kiln'], ['ArrowDown', 'Kiln'], ['ArrowUp', 'Glaze'], ['Home', 'Clay']]) { await page.keyboard.press(key); expect(await focused(page), key).toContain(at); }
    await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ phase: 'open', id: 'clay', on: true, by: 'key' }]);
    await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
    await page.getByRole('button', { name: 'After: Pinch pot' }).click(); await head(page, 'kiln').click();
    expect(await opened(page)).toEqual(['clay']);
  });
});

test('the app says where one stands: at the start, before the first stage, at the last one; what is open stays open', async ({ page }) => {
  await open(page, 'ladder');
  await head(page, 'glaze').click();
  await run(page, "lib.stand(part, 'glaze')");
  expect(await page.locator('[data-stage]').evaluateAll(all => all.map(l => (l as HTMLElement).dataset.is))).toEqual(['done', 'done', 'done', 'done', 'now', 'next']);
  expect(await opened(page)).toEqual(['glaze']);
  await run(page, 'lib.stand(part, null)');
  expect(await page.locator('[data-stage]').evaluateAll(all => all.map(l => (l as HTMLElement).dataset.is))).toEqual(['next', 'later', 'later', 'later', 'later', 'later']);
  await expect(page.locator('[data-el="here"]')).toContainText('Not begun 0 of 6');
  await run(page, "lib.stand(part, 'kiln')");
  await expect(page.locator('[data-el="here"]')).toContainText('This is the last one');
  expect((await told(page)).length).toBe(1);
  expect(await run(page, "(() => { try { lib.stand(part, 'x'); } catch (e) { return e.message; } })()")).toContain('no stage x');
});
test('an address opens a stage, and print shows all of them open', async ({ page }) => {
  await open(page, 'ladder', { attrs: 'data-address="stage"', hash: '#stage-kiln', after: '<div style="height:900px"></div>' });
  await expect.poll(() => opened(page)).toEqual(['kiln']);
  expect(await top(page, 'kiln')).toBeCloseTo(12, 0);
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  expect((await opened(page)).length).toBe(6);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  expect(await opened(page)).toEqual(['kiln']);
});
test('at 320 px and with long words nothing is wider than the page, and each target has 44 px or more', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await open(page, 'ladder', { data: { at: 'coil', stages: STAGES.stages.map(s => ({ ...s, name: `${s.name} ${long}`, about: long, asks: [{ text: long, href: '#a' }, long] })) } });
  await head(page, 'wheel').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('[data-part] :is(span, p, b, a, button)').evaluateAll(all => all.filter(e => e.checkVisibility() && (e.getBoundingClientRect().right > 320.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')).map(e => e.outerHTML.slice(0, 90)))).toEqual([]);
  expect(await page.locator('summary, a, button').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
});

test('the app writes where one stands in its listener: the stage opens all the same, and the focus stays; two stages with one id are refused; a ladder with nothing says nothing', async ({ page }) => {
  await open(page, 'ladder');
  await run(page, "part.addEventListener('partchange', e => lib.stand(part, e.detail.id))");
  await head(page, 'glaze').click();
  expect(await opened(page)).toEqual(['glaze']);
  await expect(page.locator('[data-stage="glaze"]')).toHaveAttribute('aria-current', 'step');
  expect(await focused(page)).toMatch(/^Glaze, You are here/);
  await page.getByRole('button', { name: 'After: Kiln' }).click();
  expect(await opened(page)).toEqual(['kiln']);
  expect(await run(page, "(() => { try { lib.fill(part, { stages: [{ id: 1, name: 'a' }, { id: '1', name: 'b' }] }); } catch (e) { return e.message; } })()")).toContain('two stages have one id');
  await run(page, 'lib.fill(part, { stages: [] })');
  await expect(page.locator('[data-el="here"]')).toBeEmpty();
});
test('an address at the start gives the focus to the head of the stage, in the document too', async ({ page }) => {
  await open(page, 'ladder', { attrs: 'data-address="stage"', hash: '#stage-kiln' });
  await expect.poll(() => focused(page)).toMatch(/^Kiln/);
});
test('from right to left: the line goes through the rungs', async ({ page }) => {
  await open(page, 'ladder', { css: 'html { direction: rtl; }' });
  expect(await page.locator('[data-stage="coil"]').evaluate(li => { const r = li.querySelector('[data-rung]')!.getBoundingClientRect(), box = li.getBoundingClientRect(); return Math.abs(box.right - parseFloat(getComputedStyle(li, '::before').insetInlineStart) - (r.left + r.width / 2)); })).toBeLessThan(1.5);
});
