// The trail reader of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, told } from './reading-page';
import { drawnAfter } from './drawn';

const BOX = 'height: 600px', LIST = '<p><button id="first" type="button">first</button><button id="second" type="button">second</button></p>';
const reader = (page: Page) => page.locator('[data-part="trail-reader"]'), body = (page: Page) => page.locator('[data-el="body"]'), link = (page: Page, i = 0) => page.locator('a[data-el="link"]').nth(i);
const top = (page: Page) => body(page).evaluate(b => b.scrollTop);
const start = async (page: Page, id = 'bread') => { await page.locator('#first').focus(); await run(page, `lib.open(part, '${id}')`); };
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('it opens with the focus on the head of the page, a link brings the next page at its top, Back goes to the page before at the place where it was left', async ({ page }) => {
    await open(page, 'trail-reader', { shadow, box: BOX, before: LIST });
    await expect(reader(page)).toBeHidden();
    await start(page);
    await expect(reader(page)).toBeVisible();
    await expect(reader(page)).toHaveAttribute('aria-label', 'White bread'); await expect(reader(page)).toHaveAttribute('data-at', 'bread');
    await expect(page.locator('[data-el="kind"]')).toHaveText('Dough');
    expect(await focused(page)).toBe('White bread');
    // the third link leads to the same page as the first: Back must find the one that was tapped
    await link(page, 2).focus();
    const left = await body(page).evaluate(b => { b.scrollTop = 500; return b.scrollTop; });
    expect(left).toBeGreaterThan(300);
    await page.keyboard.press('Enter');
    expect(await focused(page)).toBe('Leaven');
    expect(await top(page)).toBe(0);
    await link(page).focus(); await page.keyboard.press('Enter');
    await expect(reader(page)).toHaveAttribute('aria-label', 'Flour');
    expect(await run(page, 'lib.way(part)')).toEqual(['bread', 'leaven']);
    await page.keyboard.press('Alt+ArrowLeft'); await page.keyboard.press('Alt+ArrowLeft');
    await expect(reader(page)).toHaveAttribute('data-at', 'bread');
    expect(await top(page), 'the place where it was left').toBe(left);
    expect(await run(page, "[...$el('body').querySelectorAll('a')].indexOf(root.activeElement)"), 'the link that led away').toBe(2);
    expect(await told(page)).toEqual([{ id: 'bread', from: null, by: 'app' }, { id: 'leaven', from: 'bread', by: 'link' }, { id: 'flour', from: 'leaven', by: 'link' }, { id: 'leaven', from: 'flour', by: 'back' }, { id: 'bread', from: 'leaven', by: 'back' }]);
  });
  test('the button Back keeps the focus, also at the first page, where it is off and not disabled; then the name of the page is said', async ({ page }) => {
    await open(page, 'trail-reader', { shadow, box: BOX, before: LIST });
    await start(page);
    const back = page.locator('[data-el="back"]');
    await expect(back).toHaveAttribute('aria-disabled', 'true');
    await link(page).focus(); await page.keyboard.press('Enter');
    await expect(back).toHaveAttribute('aria-disabled', 'false');
    await back.focus(); await page.keyboard.press('Enter');
    await expect(reader(page)).toHaveAttribute('data-at', 'bread');
    await expect(back).toBeFocused();
    await expect(back).toHaveAttribute('aria-disabled', 'true'); expect(await back.evaluate(b => (b as HTMLButtonElement).disabled)).toBe(false);
    await expect(page.locator('[data-el="told"]')).toHaveText('White bread');
    await page.keyboard.press('Enter');
    await expect(reader(page)).toHaveAttribute('data-at', 'bread');
    expect(await told(page)).toHaveLength(3);
  });
  test('Escape and the cross close it: the way is forgotten, and the focus goes back to what opened it', async ({ page }) => {
    await open(page, 'trail-reader', { shadow, box: BOX, before: LIST });
    for (const how of ['key', 'cross']) {
      await start(page);
      await link(page).focus(); await page.keyboard.press('Enter');
      if (how === 'key') await page.keyboard.press('Escape'); else { await page.locator('[data-el="close"]').focus(); await page.keyboard.press('Enter'); }
      await expect(reader(page)).toBeHidden();
      expect(await focused(page)).toBe('first');
      expect((await told(page)).at(-1)).toEqual({ id: null, from: 'leaven', by: 'close' });
      expect(await run(page, '[lib.at(part), lib.way(part).length, lib.back(part)]')).toEqual([null, 0, false]);
    }
  });
  test('what is behind it stays and can be tapped, a page can be opened from there while the reader is open, and all of the list can be reached', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await open(page, 'trail-reader', { shadow, box: BOX, script: "root.querySelector('[data-el=beside]').innerHTML = ['bread', 'oven', 'leaven', 'flour', 'bread', 'oven', 'leaven', 'flour'].map((id, i) => '<button type=\"button\" style=\"display:block;height:70px;width:90%\" value=\"' + id + '\">' + id + i + '</button>').join(''); root.querySelector('[data-el=beside]').addEventListener('click', e => lib.open(part, e.target.value, { opener: e.target }));" });
    await page.locator('button[value="bread"]').first().click();
    await expect(reader(page)).toHaveAttribute('data-at', 'bread');
    await page.locator('button[value="oven"]').first().click();
    await expect(reader(page)).toHaveAttribute('data-at', 'oven');
    expect(await run(page, 'lib.way(part)'), 'it is a step of the way too').toEqual(['bread']);
    expect(await focused(page)).toBe('The oven');
    const last = page.locator('button[value="flour"]').last();
    await page.locator('[data-el="beside"]').evaluate(b => { b.scrollTop = 1e5; });
    expect((await last.boundingBox())!.y + 70, 'the last row comes free of the reader').toBeLessThanOrEqual((await reader(page).boundingBox())!.y + 1);
    await last.click();
    await page.locator('[data-el="close"]').click();
    expect(await focused(page), 'what opened the last page').toBe('flour7');
  });
});

test('the back of a phone: the app calls back(), one step each time, and false says that there is none', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await start(page);
  await run(page, "lib.open(part, 'oven')");
  expect(await run(page, '[lib.back(part), lib.at(part), lib.back(part), lib.at(part)]')).toEqual([true, 'bread', false, 'bread']);
  await run(page, 'lib.close(part)');
  await expect(reader(page)).toBeHidden();
  expect((await told(page)).at(-1)).toEqual({ id: null, from: 'bread', by: 'app' });
});
test('the app can keep a page, and a close; a link that is not one of the reader, and a tap for a new tab, are the browser\'s', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await start(page);
  await run(page, "part.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await link(page).click();
  await expect(reader(page)).toHaveAttribute('data-at', 'bread');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await page.locator('[data-el="close"]').click();
  await expect(reader(page)).toBeVisible();
  await run(page, "$el('body').insertAdjacentHTML('afterbegin', '<a id=\"out\" href=\"#far\">far</a>')");
  await page.locator('#out').click();
  expect(await run(page, '[location.hash, lib.at(part)]')).toEqual(['#far', 'bread']);
  expect(await link(page).evaluate(a => { const e = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }); a.addEventListener('click', x => { queueMicrotask(() => {}); }, { once: true }); let kept = false; document.addEventListener('click', x => { kept = x.defaultPrevented; x.preventDefault(); }, { once: true }); a.dispatchEvent(e); return kept; })).toBe(false);
  await expect(reader(page)).toHaveAttribute('data-at', 'bread');
});
test('a page that comes late: the one before stays until then and the part says that it waits; an old page that comes after a new one is left away; the focus of a person who went on stays with them', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST, data: "{ draw(id, page) { return new Promise((ok, no) => { (window.doors ??= {})[id] = { ok: () => { page.innerHTML = '<h2>' + id + '</h2><a data-el=\"link\" href=\"#b\">b</a>'; ok(id); }, no }; }); } }" });
  await start(page, 'a');
  await expect(reader(page)).toHaveAttribute('aria-busy', 'true');
  await run(page, 'doors.a.ok()');
  await expect(page.locator('h2')).toHaveText('a'); expect(await reader(page).getAttribute('aria-busy')).toBeNull();
  await run(page, "lib.open(part, 'b')"); await run(page, "lib.open(part, 'c')");
  await expect(page.locator('h2')).toHaveText('a');
  await run(page, 'doors.c.ok()'); await run(page, 'doors.b.ok()');
  await drawnAfter(page, 50);
  await expect(page.locator('h2')).toHaveText('c'); await expect(reader(page)).toHaveAttribute('aria-label', 'c');
  await run(page, "lib.open(part, 'd')");
  await page.locator('#second').focus();
  await run(page, 'doors.d.ok()');
  await expect(page.locator('h2')).toHaveText('d');
  expect(await focused(page)).toBe('second');
  await expect(page.locator('[data-el="told"]')).toHaveText('d');
  await run(page, "lib.open(part, 'e')"); await run(page, 'doors.e.no(new Error())');
  await expect(body(page)).toHaveText('This page did not load.');
  expect(await run(page, 'lib.back(part)')).toBe(true);
  await run(page, 'doors.d.ok()');
  await expect(page.locator('h2')).toHaveText('d');
});
test('a page that is open from the start takes no focus and says nothing', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await page.locator('#second').focus();
  await run(page, "lib.open(part, 'bread', { quiet: true })");
  await expect(reader(page)).toBeVisible(); expect(await focused(page)).toBe('second'); await expect(page.locator('[data-el="told"]')).toBeEmpty();
});
test('the way keeps 50 steps; Alt and the arrow in a field is of the field, and at the first page the browser does not go back', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await start(page);
  await run(page, "for (let i = 0; i < 60; i++) lib.open(part, i % 2 ? 'bread' : 'oven')");
  expect(await run(page, 'lib.way(part).length')).toBe(50);
  await run(page, "$el('body').insertAdjacentHTML('afterbegin', '<input>')");
  await page.locator('[data-el="body"] input').focus(); await page.keyboard.press('Alt+ArrowLeft');
  expect(await run(page, 'lib.way(part).length')).toBe(50);
  await run(page, 'lib.close(part)'); await start(page);
  await body(page).focus();
  // a test browser has no way back on this key, so it is asked if the key was taken from it
  await run(page, "window.taken = null; document.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') taken = e.defaultPrevented; })");
  await page.keyboard.press('Alt+ArrowLeft');
  expect(await run(page, 'taken')).toBe(true);
  expect(page.url()).toContain('page.html'); await expect(reader(page)).toHaveAttribute('data-at', 'bread');
});
test('a wide stage has it at the side, a narrow one at the foot; each target has 44 px, and nothing is wider than the reader', async ({ page }) => {
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, 'trail-reader', { box: BOX, before: LIST, data: `{ draw(id, page) { page.innerHTML = '<h1>${long}</h1><p>${long} <a data-el="link" href="#b">${long}</a></p>'; return { name: '${long}', kind: '${long}' }; } }` });
  await start(page);
  let box = (await reader(page).boundingBox())!;
  expect([box.width, Math.round(box.height)]).toEqual([320, 444]);
  expect(await page.locator('[data-part] button').evaluateAll(all => all.map(b => b.getBoundingClientRect()).filter(r => r.width < 44 || r.height < 44).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('[data-part] :is(h1, p, a, span)').evaluateAll(all => all.filter(e => e.getBoundingClientRect().right > 320.5).length)).toBe(0);
  await page.setViewportSize({ width: 1000, height: 700 });
  box = (await reader(page).boundingBox())!;
  expect([box.x, box.width, box.height]).toEqual([560, 440, 600]);
});

const LATE = "{ draw(id, page) { return new Promise(ok => { (window.doors ??= {})[id] = () => { page.innerHTML = '<h2>Page ' + id + '</h2><p style=\"height: 900px\"><a data-el=\"link\" href=\"#c\">c</a></p>'; ok(); }; }); } }";
test('an old page never comes over a new one, also when fill() was called again meanwhile; a page that never came is no step of the way', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST, data: LATE });
  await start(page, 'a'); await run(page, "lib.fill(part, DATA); lib.open(part, 'b'); doors.a()"); await page.waitForTimeout(30);
  await expect(page.locator('h2')).toHaveCount(0);
  await run(page, 'doors.b()'); await expect(page.locator('h2')).toHaveText('Page b'); await expect(reader(page)).toHaveAttribute('aria-label', 'Page b');
  expect(await run(page, 'lib.way(part)'), 'a was never seen').toEqual([]);
  const left = await body(page).evaluate(b => { b.scrollTop = 250; return b.scrollTop; });
  await link(page).evaluate(a => (a as HTMLElement).click()); await run(page, "lib.open(part, 'd'); doors.d()"); await expect(page.locator('h2')).toHaveText('Page d');
  expect(await run(page, 'lib.way(part)')).toEqual(['b']);
  await run(page, 'lib.back(part); doors.b()'); await expect(page.locator('h2')).toHaveText('Page b'); expect(await top(page)).toBe(left);
});
test('Escape belongs to what is open in the page, and to a field with words in it, before it is of the reader', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await start(page);
  await run(page, "$el('body').insertAdjacentHTML('afterbegin', '<input value=\"words\"><dialog><button>in it</button></dialog>'); $el('body').querySelector('dialog').showModal()");
  await page.keyboard.press('Escape'); await expect(page.locator('dialog')).toBeHidden(); await expect(reader(page)).toBeVisible();
  await page.locator('[data-el="body"] input').focus(); await page.keyboard.press('Escape'); await expect(reader(page)).toBeVisible();
  await page.locator('[data-el="body"] input').fill(''); await page.keyboard.press('Escape'); await expect(reader(page)).toBeHidden();
});
test('with nothing that opened it the focus goes to what stays beside it; a listener that closes it wins', async ({ page }) => {
  await open(page, 'trail-reader', { box: BOX, script: "root.querySelector('[data-el=beside]').innerHTML = '<button type=\"button\">list</button>';" });
  await run(page, "lib.open(part, 'bread', { quiet: true })"); await link(page).click(); await page.keyboard.press('Escape');
  expect(await focused(page)).toBe('list');
  await run(page, "lib.open(part, 'bread'); part.addEventListener('partchange', e => { if (e.detail.by === 'link') lib.close(part); })");
  await link(page).click(); await page.waitForTimeout(30); await expect(reader(page)).toBeHidden(); expect(await run(page, 'lib.at(part)')).toBeNull();
});
test('in a wide stage the reader covers no words of the list', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await open(page, 'trail-reader', { box: BOX, script: "root.querySelector('[data-el=beside]').innerHTML = '<p style=\"text-align: end; margin: 0\"><span>at the end</span></p>';" });
  await run(page, "lib.open(part, 'bread')");
  expect(await run(page, "root.querySelector('[data-el=beside] span').getBoundingClientRect().right <= part.offsetLeft + 0.5")).toBe(true);
});
test('a finger on the text: the text scrolls, and at its end the page goes on', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium takes the events of a finger from a test');
  await open(page, 'trail-reader', { box: BOX, before: LIST });
  await start(page);
  await page.evaluate(() => { document.body.style.paddingBottom = '2000px'; });
  await drawnAfter(page, 400); // it comes in
  const cdp = await page.context().newCDPSession(page), r = (await body(page).boundingBox())!, x = r.x + r.width / 2, y = Math.min(r.y + r.height - 20, 560), send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: y === undefined ? [] : [{ x, y }] });
  // the finger rests before it goes up, so that nothing rolls on after a stroke
  const swipe = async () => { await send('touchStart', y); for (let i = 1; i <= 8; i++) { await send('touchMove', y - 16 * i); await page.waitForTimeout(16); } await page.waitForTimeout(100); await send('touchEnd'); };
  await swipe();
  await expect.poll(() => top(page)).toBeGreaterThan(60); expect(await page.evaluate(() => scrollY)).toBe(0);
  // the finger goes the last 60 px to the end, as a person does: a script stops at a whole pixel, here 0.23 px before the end, and then Chromium gives all of the next stroke to that rest and none to the page
  const rest = () => body(page).evaluate(b => b.scrollHeight - b.clientHeight - b.scrollTop);
  await body(page).evaluate(b => { b.scrollTop = b.scrollHeight - b.clientHeight - 60; }); await drawnAfter(page, 400);
  expect(await rest()).toBe(60);
  await swipe();
  await expect.poll(rest).toBeLessThan(1); await drawnAfter(page, 400); expect(await page.evaluate(() => scrollY), 'the stroke that comes to the end stays in the text').toBe(0);
  await swipe();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
});
