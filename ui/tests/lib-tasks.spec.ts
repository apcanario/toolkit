// The task cards and the role rows of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, SCALE, TASKS, told } from './tasks-page';
import { drawnAfter } from './drawn';

const head = (page: Page, id: string) => page.locator(`[data-card="${id}"] > details > summary`), fold = (page: Page, id: string) => page.locator(`[data-card="${id}"] > details`);
const top = async (page: Page, id: string) => (await head(page, id).boundingBox())!.y;
const opened = (page: Page) => run(page, 'lib.opened(part)') as Promise<string[]>;
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('closed, a card says its name, how long, its level and its tags; a tap opens it with what is in it, in order; many are open at the same time', async ({ page }) => {
    await open(page, 'task-cards', { shadow });
    expect(await page.locator('summary[aria-label]').evaluateAll(all => all.map(s => s.getAttribute('aria-label')))).toEqual(['Tomato soup, 25 min, 1 of 3, Easy, Recipe, Quick', 'Change the oil, 40 min, 2 of 3, Medium, Machine', 'Dark bread, 3 h, 3 of 3, Demanding, Recipe, Oven, Weekend', 'Tighten the belt']);
    await head(page, 'soup').click();
    await head(page, 'oil').click();
    expect(await opened(page)).toEqual(['soup', 'oil']);
    expect(await told(page)).toEqual([{ phase: 'open', id: 'soup', on: true, by: 'hand' }, { phase: 'open', id: 'oil', on: true, by: 'hand' }]);
    const body = fold(page, 'oil').locator('[data-body]');
    expect(await body.locator('> *').evaluateAll(all => all.map(e => Object.keys((e as HTMLElement).dataset)[0]))).toEqual(['warning', 'steps', 'roles']);
    await expect(body.getByRole('note')).toHaveText('Careful The oil is hot.');
    expect(await body.locator('[data-step] [data-text]').allTextContents()).toEqual(['Stop the machine.', 'Let it cool.', 'Open the screw.']);
    expect(await fold(page, 'soup').locator('[data-step]').last().innerText()).toMatch(/^2\s+Cook it slowly\.\s+Cook\s+10 min$/);
    await expect(fold(page, 'soup').getByRole('link')).toHaveAttribute('href', '#bread');
    await head(page, 'soup').click();
    expect(await opened(page)).toEqual(['oil']);
    await expect(fold(page, 'soup').locator('[data-body]')).toBeHidden();
  });
  test('with keys: Tab goes from card to card, Enter and Space open and close; the app can refuse', async ({ page }) => {
    await open(page, 'task-cards', { shadow });
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ phase: 'open', id: 'soup', on: true, by: 'key' }]);
    await page.keyboard.press('Space');
    expect(await opened(page)).toEqual([]);
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('Change the oil, 40 min, 2 of 3, Medium, Machine');
    await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
    await page.keyboard.press('Enter');
    expect(await opened(page)).toEqual([]);
    expect((await told(page)).length).toBe(3);
  });
  test('what the finger is on does not move: it opens, and it closes at the end of the page, where the page gets shorter; the empty room goes when one scrolls away', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 640 });
    await open(page, 'task-cards', { shadow });
    for (const id of ['soup', 'oil', 'belt', 'bread']) { await head(page, id).scrollIntoViewIfNeeded(); const was = await top(page, id); await head(page, id).click(); expect(await top(page, id), `${id} opens`).toBeCloseTo(was, 0); }
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await head(page, 'bread').evaluate(e => scrollBy(0, e.getBoundingClientRect().top - 40));
    const was = await top(page, 'bread');
    await head(page, 'bread').click();
    await drawnAfter(page, 120);
    expect(Math.abs(await top(page, 'bread') - was), 'closed, with the page shorter').toBeLessThanOrEqual(0.51);
    expect(await run(page, "parseFloat(part.style.getPropertyValue('--place-room'))")).toBeGreaterThan(50);
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(() => run(page, "part.style.getPropertyValue('--place-room')")).toBe('');
  });
});

test('in a box of its own that scrolls, the card stays too, and the page does not move', async ({ page }) => {
  await open(page, 'task-cards', { attrs: 'data-scroll', box: 'height: 420px; margin: 100px 0 900px' });
  await head(page, 'bread').click();
  const list = page.locator('[data-el="cards"]');
  await list.evaluate(l => { l.scrollTop = l.scrollHeight; });
  await head(page, 'bread').evaluate((s, l) => { (l as Element).scrollTop += s.getBoundingClientRect().top - 130; }, await list.elementHandle());
  const was = await top(page, 'bread'), y = await page.evaluate(() => scrollY);
  await head(page, 'bread').click();
  await drawnAfter(page, 120);
  expect(await top(page, 'bread')).toBeCloseTo(was, 0);
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test('an address opens one card, at the start and when it changes: it is at the top and has the focus; an address of something else opens nothing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await open(page, 'task-cards', { shadow: true, attrs: 'data-address="task"', hash: '#task-bread', before: '<div style="height:900px"></div>', after: '<div style="height:900px"></div>' });
  await expect.poll(() => opened(page)).toEqual(['bread']);
  expect(await top(page, 'bread')).toBeCloseTo(12, 0);
  expect(await focused(page)).toMatch(/^Dark bread/);
  await page.evaluate(() => { location.hash = '#task-oil'; });
  await expect.poll(() => opened(page)).toEqual(['oil', 'bread']);
  expect(await top(page, 'oil')).toBeCloseTo(12, 0);
  for (const other of ['#task-nothing', '#other-soup', '#task-%']) await page.evaluate(h => { location.hash = h; }, other);
  await drawnAfter(page, 60);
  expect(await opened(page)).toEqual(['oil', 'bread']);
  expect(await told(page), 'the app sent for it, so it is not told').toEqual([]);
});

test('print shows all cards that are in the list open, with all that is in them, and after it each is as it was', async ({ page }) => {
  await open(page, 'task-cards', { attrs: 'data-scroll', box: 'height: 300px' });
  await head(page, 'oil').click();
  await run(page, "lib.show(part, ['soup', 'oil', 'bread'])");
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  const seen = await page.locator('[data-card]').evaluateAll(all => all.map(li => [(li as HTMLElement).dataset.card, li.checkVisibility() && [...li.querySelectorAll('[data-step]')].every(s => s.checkVisibility() && s.getBoundingClientRect().height > 8)]));
  expect(seen).toEqual([['soup', true], ['oil', true], ['bread', true], ['belt', false]]);
  expect(await page.locator('[data-el="cards"]').evaluate(l => l.scrollHeight - l.clientHeight), 'nothing is cut').toBeLessThanOrEqual(1);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  expect(await opened(page)).toEqual(['oil']);
});

test('the app opens, closes and shows some; a card that comes back is as it was; new data keeps what is open; what is in a card comes into the page when it opens', async ({ page }) => {
  await open(page, 'task-cards');
  await run(page, "lib.open(part, 'soup')"); await run(page, "lib.show(part, ['oil', 'belt'])");
  await expect(head(page, 'soup')).toBeHidden(); await expect(head(page, 'oil')).toBeVisible();
  await run(page, 'lib.show(part, null)');
  await expect(fold(page, 'soup').locator('[data-body]')).toBeVisible();
  await run(page, "lib.fill(part, { ...DATA, tasks: DATA.tasks.slice(0, 3).reverse() })");
  expect(await page.locator('[data-card]').evaluateAll(all => all.map(l => (l as HTMLElement).dataset.card))).toEqual(['bread', 'oil', 'soup']);
  expect(await opened(page)).toEqual(['soup']);
  await run(page, "lib.close(part, 'soup')");
  expect(await opened(page)).toEqual([]);
  await expect(page.locator('[data-body]')).toHaveCount(1);
  expect(await told(page)).toEqual([]);
  for (const [code, says] of [["lib.open(part, 'x')", 'no card x'], ['lib.fill(part, { tasks: [{ id: 1, name: "a" }, { id: 1, name: "b" }] })', 'two tasks have one id'], ['lib.fill(part, { levels: ["a", "b"], tasks: [{ id: 1, name: "a", level: 3 }] })', '3 is no step']]) expect(await run(page, `(() => { try { ${code}; } catch (e) { return e.message; } })()`)).toContain(says);
});

test('data-controlled: a tap is told, and nothing opens until the app opens it', async ({ page }) => {
  await open(page, 'task-cards', { attrs: 'data-controlled' });
  await head(page, 'soup').click();
  expect(await told(page)).toEqual([{ phase: 'open', id: 'soup', on: true, by: 'hand' }]);
  expect(await opened(page)).toEqual([]);
  await run(page, "lib.open(part, 'soup')");
  expect(await opened(page)).toEqual(['soup']);
});

test('at 320 px and with long words nothing is wider than the page, and each target has 44 px or more', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await open(page, 'task-cards', { data: { ...TASKS, tasks: [{ ...TASKS.tasks[0], name: long, tags: [long, 'b'], steps: [{ text: long, who: long, length: '10 min' }], roles: [{ name: long, does: long, at: 5 }], warnings: [long], links: [{ name: long, href: '#a' }] }] } });
  await head(page, 'soup').click();
  await page.locator('[data-key] > summary').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('[data-part] :is(span, p, b, a)').evaluateAll(all => all.filter(e => e.getBoundingClientRect().right > 320.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.outerHTML.slice(0, 90)))).toEqual([]);
  expect(await page.locator('summary, a').evaluateAll(all => all.map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
});

test('role rows: each role has its step in marks and in a word, and a screen reader hears it in words; the key says what each step means, and folds', async ({ page }) => {
  for (const shadow of [false, true]) {
    await open(page, 'role-rows', { shadow });
    expect(await page.locator('[data-row]').evaluateAll(all => all.map(r => [r.querySelector('[data-name]')!.textContent, r.querySelector('[role="img"]')!.getAttribute('aria-label'), r.querySelectorAll('[data-pip]').length, r.querySelectorAll('[data-pip][data-on]').length, r.querySelector('[data-word]')!.textContent, r.querySelector('[data-does]')?.textContent ?? null]))).toEqual([['Cook', '2 of 5, Easy', 5, 2, 'Easy', 'Stirs.'], ['Helper', '1 of 5, Light', 5, 1, 'Light', null]]);
    await expect(page.locator('main')).toMatchAriaSnapshot(`
      - group "Who does what":
        - list:
          - listitem: 
            - text: Cook
            - img "2 of 5, Easy"
            - text: Stirs.
          - listitem:
            - text: Helper
            - img "1 of 5, Light"
        - group: What the marks mean`);
    await page.getByText('What the marks mean').click();
    expect(await told(page)).toEqual([{ phase: 'key', on: true, by: 'hand' }]);
    expect(await page.locator('[data-steps] > li').evaluateAll(all => all.map(l => `${l.querySelector('[role="img"]')!.getAttribute('aria-label')}: ${l.querySelector('[data-about]')!.textContent}`))).toEqual(SCALE.map((s, i) => `${i + 1} of 5, ${s.name}: ${s.about}`));
    await expect(page.locator('[data-steps]')).toBeVisible();
  }
  for (const [at, scale, says] of [[6, SCALE, '6 is no step'], [0, SCALE, '0 is no step'], [1, SCALE.slice(0, 1), 'has 2 to 7 steps']] as const) expect(await run(page, `(() => { try { lib.fill(part, { roles: [{ name: 'a', at: ${at} }], scale: ${JSON.stringify(scale)} }); } catch (e) { return e.message; } })()`)).toContain(says);
});
test('role rows in a card: the key opens in the card, and the app of the cards hears no other event', async ({ page }) => {
  await open(page, 'task-cards');
  await head(page, 'soup').click();
  await fold(page, 'soup').getByText('What the marks mean').click();
  await expect(fold(page, 'soup').locator('[data-steps] li')).toHaveCount(5 + 2);
  expect((await told(page)).map((t: any) => t.phase)).toEqual(['open']);
  expect(await opened(page)).toEqual(['soup']);
});

test('an address at the start, in the document: the head has the focus, under what the page keeps free at its top; in a box far down the page both scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  const room = { before: '<div style="height:1500px"></div>', after: '<div style="height:900px"></div>', attrs: 'data-address="task"', hash: '#task-bread' };
  await open(page, 'task-cards', { ...room, css: 'html { scroll-padding-top: 80px; }' });
  await expect.poll(() => focused(page)).toMatch(/^Dark bread/);
  await expect.poll(async () => Math.round(await top(page, 'bread'))).toBe(92);
  await open(page, 'task-cards', { ...room, attrs: `${room.attrs} data-scroll`, shadow: true, box: 'height: 300px' });
  await expect.poll(() => focused(page)).toMatch(/^Dark bread/);
  const at = await top(page, 'bread');
  expect(at).toBeGreaterThanOrEqual(0); expect(at).toBeLessThan(560);
});
test('a card that comes with later data is opened by the address that waits for it, one time', async ({ page }) => {
  await open(page, 'task-cards', { attrs: 'data-address="task"', hash: '#task-late' });
  await run(page, "lib.fill(part, { ...DATA, tasks: [...DATA.tasks, { id: 'late', name: 'Late', steps: ['a'] }] })");
  expect(await opened(page)).toEqual(['late']);
  await run(page, "lib.close(part, 'late')"); await run(page, 'lib.fill(part, { ...DATA, tasks: [...DATA.tasks, { id: "late", name: "Late" }] })');
  expect(await opened(page)).toEqual([]);
});
test('with data-controlled print and an address work too', async ({ page }) => {
  await open(page, 'task-cards', { attrs: 'data-controlled data-address="task"', hash: '#task-oil' });
  expect(await opened(page)).toEqual(['oil']);
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  expect((await opened(page)).length).toBe(4);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  expect(await opened(page)).toEqual(['oil']);
});
test('data with a fault leaves all as it was; an address that runs a script is no link; a listener that brings the data again does not lose the tap; the focus stays on its card', async ({ page }) => {
  await open(page, 'task-cards');
  expect(await run(page, `(() => { try { lib.fill(part, { ...DATA, tasks: [{ id: 'x', name: 'X', roles: [{ name: 'a', at: 9 }] }] }); } catch (e) { return e.message; } })()`)).toContain('9 is no step');
  await run(page, "part.addEventListener('partchange', () => lib.fill(part, { ...DATA, tasks: DATA.tasks.map(t => ({ ...t, links: [{ name: 'Bad', href: 'javascript:window.bad = 1' }, { name: 'Good', href: '/a' }] })) }), { once: true })");
  await head(page, 'soup').click();
  expect(await opened(page)).toEqual(['soup']);
  expect(await focused(page)).toMatch(/^Tomato soup/);
  expect(await fold(page, 'soup').locator('[data-links] a').evaluateAll(all => all.map(a => a.getAttribute('href')))).toEqual([null, '/a']);
});
test('two changes in one moment leave nothing behind on the page; a page whose body scrolls keeps the place too', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await open(page, 'task-cards', { css: 'html { height: 100%; overflow: hidden; } body { height: 100%; overflow: auto; }' });
  await run(page, "lib.open(part, 'soup'); lib.open(part, 'bread')");
  await drawnAfter(page, 100);
  expect(await page.evaluate(() => [document.documentElement.style.overflowAnchor, document.body.style.overflowAnchor])).toEqual(['', '']);
  await head(page, 'bread').evaluate(s => { document.body.scrollTop += s.getBoundingClientRect().top - 40; });
  const was = await top(page, 'bread'); // 40, or up to a pixel more where a browser scrolls by whole pixels
  expect(Math.abs(was - 40)).toBeLessThan(1);
  await head(page, 'bread').click();
  await drawnAfter(page, 100);
  expect(Math.abs(await top(page, 'bread') - was)).toBeLessThanOrEqual(0.51);
});
test('role rows with no roles, in markup that comes later, do not stop the page', async ({ page }) => {
  await open(page, 'role-rows');
  await page.evaluate(() => { const late = document.createElement('div'); late.innerHTML = '<div data-part="role-rows" id="late"><ul data-el="rows"></ul><div data-el="key"></div><script type="application/json" data-el="data">{ "roles": [], "scale": ["a", "b"] }</' + 'script></div>'; document.body.append(late); });
  await expect(page.locator('#late [data-key]')).toHaveCount(1);
});
test('from right to left: the text begins at the right', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await open(page, 'task-cards', { css: 'html { direction: rtl; }' });
  expect(await head(page, 'belt').evaluate(s => { const n = s.querySelector('[data-name]')!, r = document.createRange(); r.selectNodeContents(n); return n.getBoundingClientRect().right - r.getBoundingClientRect().right; })).toBeLessThan(1);
});

for (const boxed of [false, true]) test(`the head of a long open card stays at the top ${boxed ? 'of its box' : 'of the page'} while one reads, and a tap there closes the card and does not move it`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await open(page, 'task-cards', { ...boxed && { attrs: 'data-scroll', box: 'height: 420px' }, css: 'summary { background: white; }', after: '<div style="height:900px"></div>' });
  await head(page, 'bread').click();
  await head(page, 'bread').evaluate((s, boxed) => { const li = s.closest('li')!, by = li.getBoundingClientRect().top + 300; if (boxed) li.parentElement!.scrollTop += by; else scrollBy(0, by); }, boxed);
  expect(await top(page, 'bread')).toBeCloseTo(0, 0);
  await expect(fold(page, 'bread').locator('[data-step]').first()).not.toBeInViewport();
  await head(page, 'bread').click();
  await drawnAfter(page, 80);
  expect(await opened(page)).toEqual([]);
  expect(await top(page, 'bread')).toBeCloseTo(0, 0);
});
