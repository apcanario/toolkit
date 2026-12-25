// The work steps of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { open, run, told } from './reading-page';

const part = (page: Page) => page.locator('[data-part="work-steps"]'), now = (page: Page) => page.locator('[data-el="now"]'), fold = (page: Page) => page.locator('[data-el="fold"]'), head = (page: Page) => page.locator('summary'), said = (page: Page) => page.locator('[data-el="told"]'), answer = (page: Page) => page.locator('[data-el="answer"]');
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('at work the line says the step of now and the answer waits; after it the count stands in the same place, folded, and opens to the list in order', async ({ page }) => {
    await open(page, 'work-steps', { shadow, empty: true, script: "$('answer').innerHTML = '<p>The answer.</p>';" });
    await expect(fold(page)).toBeHidden(); await expect(now(page)).toBeHidden();
    await run(page, "lib.step(part, 'looks for: river maps')");
    await expect(now(page)).toHaveText('looks for: river maps'); await expect(answer(page)).toHaveAttribute('aria-busy', 'true'); await expect(part(page)).toHaveAttribute('data-is', 'work');
    const line = await now(page).boundingBox(), under = (await answer(page).boundingBox())!.y;
    await run(page, "lib.step(part, 'reads: map 14, and this step has so many words that they do not fit in one line of the page at all, not even in a wide one, I am sure of it, and so it ends in dots')");
    expect((await now(page).boundingBox())!.height).toBe(line!.height); expect((await answer(page).boundingBox())!.y, 'nothing moves').toBe(under);
    await run(page, "lib.step(part, 'looks for: the maker'); lib.done(part)");
    await expect(now(page)).toBeHidden(); await expect(head(page)).toHaveText('3 steps'); await expect(answer(page)).toHaveAttribute('aria-busy', 'false');
    expect((await head(page).boundingBox())!.y).toBe(line!.y); expect((await head(page).boundingBox())!.height).toBe(44); expect((await answer(page).boundingBox())!.y).toBe(under);
    await expect(page.locator('[data-step]').first()).toBeHidden();
    await head(page).focus(); await page.keyboard.press('Enter');
    expect(await page.locator('[data-step]').allTextContents()).toEqual(['looks for: river maps', expect.stringContaining('I am sure of it'), 'looks for: the maker']);
    await expect(page.locator('[data-step]').first()).toBeVisible();
    await page.keyboard.press('Space'); await expect(page.locator('[data-step]').first()).toBeHidden();
  });
  test('a step that failed has a word in the list, the count says it, and the work goes on; one step has its own plural', async ({ page }) => {
    await open(page, 'work-steps', { shadow, empty: true });
    await run(page, "lib.step(part, 'reads: map 14'); lib.failed(part, 'the file is broken'); lib.failed(part); lib.step(part, 'reads: map 15'); lib.done(part)");
    await expect(part(page)).toHaveAttribute('data-is', 'failed'); await expect(head(page)).toHaveText('2 steps, 1 failed');
    await head(page).click();
    expect(await page.locator('[data-step]').allTextContents()).toEqual(['reads: map 14 failed the file is broken', 'reads: map 15']);
    await run(page, "lib.step(part, 'again'); lib.done(part)");
    await expect(head(page)).toHaveText('1 step'); await expect(fold(page), 'new work is folded').not.toHaveAttribute('open', ''); await expect(part(page)).toHaveAttribute('data-is', 'done');
  });
  test('a person stops it: the button tells the app, the focus goes to the fold, and a step that was on its way does not begin it again', async ({ page }) => {
    await open(page, 'work-steps', { shadow, empty: true });
    await run(page, "lib.step(part, 'a'); lib.step(part, 'b')");
    const stop = page.locator('[data-el="stop"]');
    await run(page, "part.addEventListener('partchange', e => e.preventDefault(), { once: true })");
    await stop.focus(); await page.keyboard.press('Enter');
    await expect(part(page)).toHaveAttribute('data-is', 'work');
    await page.keyboard.press('Enter');
    await expect(part(page)).toHaveAttribute('data-is', 'stopped'); await expect(stop).toBeHidden(); await expect(head(page)).toHaveText('Stopped after 2 steps'); await expect(head(page)).toBeFocused();
    expect(await told(page)).toEqual([{ phase: 'stop', by: 'key' }, { phase: 'stop', by: 'key' }]);
    await run(page, "lib.step(part, 'late'); lib.failed(part); lib.done(part)");
    await expect(head(page)).toHaveText('Stopped after 2 steps');
    await run(page, "lib.start(part); lib.step(part, 'new'); lib.done(part)");
    await expect(head(page)).toHaveText('1 step');
  });
});

test('a screen reader hears the first step, then no more than one in five seconds, the newest one, and at the end nothing of the steps', async ({ page }) => {
  await page.clock.install();
  await open(page, 'work-steps', { empty: true, script: "window.heard = []; new MutationObserver(() => { const t = $('told').textContent; if (t) heard.push([Math.round(performance.now() / 100) / 10, t]); }).observe($('told'), { childList: true, characterData: true, subtree: true });" });
  const from = await run(page, 'performance.now() / 1000');
  for (let i = 1; i <= 24; i++) { await run(page, `lib.step(part, 'step ${i}')`); await page.clock.runFor(500); }
  const heard: [number, string][] = await run(page, 'heard');
  expect(heard.map(h => h[1])).toEqual(['step 1', 'step 10', 'step 20']);
  for (let i = 1; i < heard.length; i++) expect(heard[i][0] - heard[i - 1][0]).toBeGreaterThanOrEqual(4.9);
  expect(heard[0][0] - from).toBeLessThan(0.3);
  await expect(answer(page)).toHaveAttribute('aria-live', 'polite');
  await run(page, 'lib.done(part)');
  await page.clock.runFor(1000); await expect(answer(page), 'it is read now').toHaveAttribute('aria-live', 'polite');
  await page.clock.runFor(8000);
  await expect(said(page)).toBeEmpty(); expect((await run(page, 'heard')).length).toBe(3);
  expect(await answer(page).getAttribute('aria-live'), 'what opens in the answer later is not said a second time').toBeNull();
  expect(await page.locator('[role="status"]').evaluateAll(all => all.map(a => a.closest('[aria-busy]')?.getAttribute('aria-busy') ?? null)), 'what is said does not stand in something that is busy').toEqual([null]);
});
test('new work begins with a word and not with the last step of the old one; stopped before the first step it says so; with no button to stop the focus goes to the line of now', async ({ page }) => {
  await open(page, 'work-steps', { empty: true });
  await run(page, "lib.step(part, 'old'); lib.done(part); lib.start(part)");
  await expect(now(page)).toHaveText('Begins…');
  await page.locator('[data-el="stop"]').focus(); await page.keyboard.press('Enter');
  await expect(head(page)).toHaveText('Stopped'); await expect(head(page)).toBeFocused();
  await run(page, "lib.start(part); $el('stop').focus(); lib.done(part)"); await expect(answer(page)).toBeFocused();
  await run(page, "$el('stop').remove(); lib.start(part); lib.step(part, 'a'); lib.done(part)");
  await head(page).focus(); await run(page, 'lib.start(part)'); await expect(now(page)).toBeFocused();
});
test('steps of a talk that is loaded again, from the call and from the markup; other words and another plural; nothing done shows no line', async ({ page }) => {
  await open(page, 'work-steps', { data: "{ steps: ['a', { text: 'b', failed: 'no page' }], stopped: true, words: { lang: 'pt-PT', stopped: { one: 'Parado depois de {n} passo', other: 'Parado depois de {n} passos' }, bad: 'falhou' } }" });
  await expect(head(page)).toHaveText('Parado depois de 2 passos'); await head(page).click(); expect(await page.locator('[data-step]').allTextContents()).toEqual(['a', 'b falhou no page']);
  await run(page, 'lib.fill(part, {})'); await expect(fold(page)).toBeHidden();
  await open(page, 'work-steps', { empty: true, script: "$('answer').insertAdjacentHTML('afterend', '<script type=\"application/json\" data-el=\"data\">{ \"steps\": [\"one\", \"two\"] }<' + '/script>');" });
  await expect(head(page)).toHaveText('2 steps');
});
test('at 320 px and with long words nothing is wider than the page, and each target has 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'.repeat(3);
  await open(page, 'work-steps', { empty: true });
  await run(page, `lib.step(part, '${long}')`);
  const stop = (await page.locator('[data-el="stop"]').boundingBox())!;
  expect(stop.height).toBeGreaterThanOrEqual(44); expect(stop.x + stop.width).toBeLessThanOrEqual(320);
  await run(page, `lib.failed(part, '${long}'); lib.done(part)`);
  await head(page).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('[data-step] *').evaluateAll(all => all.filter(e => e.getBoundingClientRect().right > 320.5).length)).toBe(0);
});
