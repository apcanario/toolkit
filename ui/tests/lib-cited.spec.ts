// The cited answer of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, told } from './reading-page';
import { drawnAfter } from './drawn';

const marks = (page: Page) => page.locator('[data-el="mark"]'), sheet = (page: Page) => page.locator('dialog');
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('[2] and [2, 5] become marks with the name of their source; an unknown number stays text, and one whose source is gone is no button', async ({ page }) => {
    await open(page, 'cited-answer', { shadow });
    expect(await marks(page).evaluateAll(all => all.map(m => [m.textContent, (m as HTMLButtonElement).value, m.getAttribute('aria-label'), m.getAttribute('aria-haspopup'), m.hasAttribute('aria-expanded')]))).toEqual([['2', 's2', 'source 2, letter of the painter', 'dialog', false], ['2', 's2', 'source 2, letter of the painter', 'dialog', false], ['5', 's5', 'source 5, bill of the workshop', 'dialog', false], ['5', 's5', 'source 5, bill of the workshop', 'dialog', false]]);
    await expect(page.locator('[data-el="text"] p').nth(1)).toContainText('who laid it [9], and');
    await expect(page.locator('[data-gone]')).toHaveText('7'); await expect(page.locator('[data-gone]')).toHaveAttribute('aria-label', 'source 7, not there any more');
    await expect(page.locator('[data-el="text"] p')).toHaveCount(2);
  });
  test('a mark opens its source over the text, at the place, and Escape goes back to the same mark', async ({ page }) => {
    await open(page, 'cited-answer', { shadow });
    await marks(page).nth(2).focus(); await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    await expect(page.locator('[data-el="heading"]')).toHaveText('bill of the workshop');
    await expect(page.locator('mark')).toHaveText('The passage of s5'); await expect(page.locator('mark')).toBeInViewport();
    expect(await sheet(page).evaluate(d => [(d as HTMLDialogElement).matches(':modal'), Math.round(d.getBoundingClientRect().bottom) === innerHeight])).toEqual([true, true]);
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(marks(page).nth(2)).toBeFocused();
    await marks(page).nth(1).click();
    await expect(sheet(page)).toBeVisible();
    await page.locator('[data-el="close"]').click();
    await expect(marks(page).nth(1), 'after a tap too').toBeFocused();
    expect(await told(page)).toEqual([{ id: 's5', mark: '5', by: 'key' }, { id: 's2', mark: '2', by: 'hand' }]);
  });
  test('each mark is a stop of the Tab key, in the order of the text; the app can keep the source closed', async ({ page }) => {
    await open(page, 'cited-answer', { shadow });
    await page.locator('[data-el="text"]').focus();
    for (const name of ['source 2, letter of the painter', 'source 2, letter of the painter', 'source 5, bill of the workshop', 'source 5, bill of the workshop']) { await page.keyboard.press('Tab'); expect(await focused(page)).toBe(name); }
    await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
    await page.keyboard.press('Space');
    await drawnAfter(page, 50);
    await expect(sheet(page)).toBeHidden();
    expect(await told(page)).toHaveLength(1);
  });
});

test('a mark is 44 by 44 px, small for the eye, and moves no line: the lines are as far from each other as with no mark, and it stands on the line of its word', async ({ page }) => {
  const words = 'The room was painted in the spring of that year [2] and nobody said why. '.repeat(6), data = (text: string) => `{ text: ${JSON.stringify(text)}, sources: [{ n: 2, name: 'a' }, { n: 3, name: 'b' }, { n: 4, name: 'c' }] }`;
  for (const [size, high] of [[14, 1.42], [16, 1.4], [19, 1.1]]) for (const width of [300, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const css = `[data-el="text"] { font-size: ${size}px; line-height: ${high}; }`, heights: number[] = [];
    await open(page, 'cited-answer', { css, data: data(words) });
    const found = await run(page, `(() => { const p = $el('text').querySelector('p'), all = [...p.querySelectorAll('[data-el="mark"]')]; const line = r => Math.round(r.y + r.height / 2); return { high: p.getBoundingClientRect().height, line: (() => { const q = document.createElement('p'); q.innerHTML = 'x<br>x<br>x<br>x'; p.after(q); const h = q.getBoundingClientRect().height / 4; q.remove(); return h; })(), boxes: all.map(m => [m.offsetWidth, m.offsetHeight].join()), ink: all.map(m => m.firstElementChild.getBoundingClientRect().height), off: all.map(m => { const r = document.createRange(); r.selectNodeContents(m.closest('[data-fact]').firstChild); const rs = r.getClientRects(); return Math.abs(line(rs[rs.length - 1]) - line(m.firstElementChild.getBoundingClientRect())); }) }; })()`);
    expect(new Set(found.boxes)).toEqual(new Set(['44,44'])); expect(Math.max(...found.ink)).toBeLessThanOrEqual(20);
    expect(Math.max(...found.off), 'on the line of its word').toBeLessThanOrEqual(5);
    const lines = found.high / found.line;
    expect(Math.abs(lines - Math.round(lines)), `${size}px, ${width}: ${found.high} is a whole number of lines of ${found.line}`).toBeLessThan(0.02);
    heights.push(found.high);
  }
});
test('marks that follow each other never lie over each other, and where a finger comes to two of them the nearest number opens', async ({ page }) => {
  await open(page, 'cited-answer', { css: '[data-el="text"] { width: 300px; }', data: "{ text: 'One fact with three [2, 3, 4] and a [2] b [3]. Then the same in the next line, to have two that stand one over the other [4], and again some words until here [2].', sources: [{ n: 2, id: 'two', name: 'a' }, { n: 3, id: 'three', name: 'b' }, { n: 4, id: 'four', name: 'c' }] }" });
  const three = await marks(page).evaluateAll(all => all.slice(0, 3).map(m => { const r = m.getBoundingClientRect(); return [r.left, r.right]; }));
  expect(three[0][1]).toBeLessThanOrEqual(three[1][0] + 0.5); expect(three[1][1]).toBeLessThanOrEqual(three[2][0] + 0.5);
  const points = await marks(page).evaluateAll(all => all.map(m => { const r = m.firstElementChild!.getBoundingClientRect(); return [(m as HTMLButtonElement).value, r.x, r.y, r.width, r.height] as const; }));
  for (const [value, x, y, w, h] of points) for (const [a, b] of [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9]]) { await page.mouse.click(x + w * a, y + h * b); expect((await told(page)).at(-1).id).toBe(value); }
  expect(await told(page)).toHaveLength(points.length * 3);
});
test('the word before a mark and the sign after it are on its line at each width, also when the word is in bold', async ({ page }) => {
  for (let width = 220; width < 420; width += 13) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, 'cited-answer', { data: "(() => { const p = document.createElement('p'); p.innerHTML = 'The room was done in <b>1911</b> [2], and the ceiling some time later [2]. The floor (which is older) [3]; nobody knows [2, 3]!'; return { text: p, sources: [{ n: 2, name: 'a' }, { n: 3, name: 'b' }] }; })()" });
    expect(await page.locator('[data-fact]').evaluateAll(all => all.map(f => { const mid = [...f.childNodes].flatMap(n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].map(b => b.y + b.height / 2); }); return Math.max(...mid) - Math.min(...mid) < 14; })), `${width}`).toEqual([true, true, true, true]);
  }
  expect(await page.locator('[data-fact]').allTextContents(), 'one piece, with the sign after it').toEqual(['19112,', 'later2.', 'older)3;', 'knows23!']);
  await expect(page.locator('[data-el="text"]')).toHaveText('The room was done in 19112, and the ceiling some time later2. The floor (which is older)3; nobody knows23!');
});
test('nodes keep their own elements; code, links and buttons are left alone; nothing of a text becomes HTML', async ({ page }) => {
  await open(page, 'cited-answer', { data: "{ text: 'A <img src=x onerror=alert(1)> [1] and a[1] b.', sources: [{ name: 'a' }] }" });
  expect(await page.locator('[data-el="text"] img').count()).toBe(0); await expect(page.locator('[data-el="text"]')).toContainText('<img src=x'); await expect(marks(page)).toHaveCount(2);
  await run(page, "(() => { const d = document.createElement('div'); d.innerHTML = '<p>See <code>list[1]</code>, <a href=\"#x\">page [1]</a> and this [1].</p>'; window.tapped = 0; const b = document.createElement('b'); b.onclick = () => tapped++; b.textContent = 'here'; d.firstChild.append(b, ' [1]'); lib.fill(part, { text: d, sources: [{ name: 'a' }] }); })()");
  await expect(marks(page)).toHaveCount(2); await expect(page.locator('code')).toHaveText('list[1]'); await expect(page.locator('a')).toHaveText('page [1]');
  await page.locator('b').click();
  expect(await run(page, 'tapped'), 'the listener of the app is on it').toBe(1);
});
test('the same text with other sources: a source that went is a number, and the focus stays on its mark; HTML that the app wrote in the page is taken as it is', async ({ page }) => {
  await open(page, 'cited-answer', { data: "{ sources: [{ n: 2, name: 'a' }, { n: 5, name: 'b' }] }", script: "$('text').innerHTML = '<p>One [2] and two [5, 2].</p>';" });
  await expect(marks(page)).toHaveCount(3);
  await marks(page).nth(2).focus();
  await run(page, "lib.fill(part, { sources: [{ n: 2, name: 'another' }, { n: 5, name: 'b', gone: true }] })");
  expect(await marks(page).evaluateAll(all => all.map(m => m.getAttribute('aria-label')))).toEqual(['source 2, another', 'source 2, another']);
  await expect(marks(page).nth(1)).toBeFocused(); await expect(page.locator('[data-gone]')).toHaveText('5');
  await run(page, "lib.fill(part, { sources: [{ n: 2, name: 'a' }, { n: 5, name: 'b' }] })");
  await expect(marks(page)).toHaveCount(3);
});
test('a source that comes late, one that does not come, and one that the app shows itself; a new text while it is open gives the focus back to the same mark', async ({ page }) => {
  await open(page, 'cited-answer', { data: "{ text: 'a [1] b [2]', sources: [{ name: 'x' }, { name: 'y' }], show: (id, page) => new Promise((ok, no) => { window.door = { ok: () => { page.textContent = 'late ' + id; ok(); }, no }; }) }" });
  await marks(page).nth(1).click();
  await expect(page.locator('[data-el="page"]')).toHaveAttribute('aria-busy', 'true');
  await run(page, 'door.ok()'); await expect(page.locator('[data-el="page"]')).toHaveText('late 2'); await expect(page.locator('[data-el="told"]'), 'who waits hears that it came').toHaveText('The source is here.');
  await run(page, 'lib.fill(part, DATA)');
  await page.keyboard.press('Escape');
  await expect(marks(page).nth(1)).toBeFocused();
  await marks(page).nth(0).click(); await run(page, 'door.no(new Error())');
  await expect(page.locator('[data-el="page"]')).toHaveText('This source did not load.');
  await expect(page.locator('[data-el="told"]')).toHaveText('This source did not load.');
  await page.keyboard.press('Escape');
  await run(page, "lib.fill(part, { text: 'a [1]', sources: [{ name: 'x' }] })");
  await marks(page).click();
  await expect(sheet(page)).toBeHidden(); expect((await told(page)).at(-1)).toEqual({ id: '1', mark: '1', by: 'hand' });
});
test('a source that comes late never stands under the name of another, also when the text was filled again meanwhile', async ({ page }) => {
  await open(page, 'cited-answer', { data: "{ text: 'a [1] b [2]', sources: [{ name: 'of Ana' }, { name: 'of Bob' }], show: (id, page) => new Promise(ok => { (window.doors ??= {})[id] = () => { page.textContent = 'text ' + id; ok(); }; }) }" });
  await marks(page).nth(0).click(); await run(page, 'lib.fill(part, DATA)'); await page.keyboard.press('Escape');
  await expect(sheet(page)).toBeHidden(); await marks(page).nth(1).click();
  await run(page, 'doors[1]()'); await page.waitForTimeout(30);
  await expect(page.locator('[data-el="heading"]')).toHaveText('of Bob'); await expect(page.locator('[data-el="page"]')).toBeEmpty();
  await run(page, 'doors[2]()'); await expect(page.locator('[data-el="page"]')).toHaveText('text 2');
});
test('a number whose source is taken out of the list gives back the text as it was, with its space', async ({ page }) => {
  await open(page, 'cited-answer', { data: "{ text: 'It is done [2], and so[3].', sources: [{ n: 2, name: 'a' }, { n: 3, name: 'b' }] }" });
  await expect(marks(page)).toHaveCount(2); await run(page, 'lib.fill(part, { sources: [] })');
  await expect(page.locator('[data-el="text"]')).toHaveText('It is done [2], and so[3].');
});
test('all of the 44 px take the finger, also where the next words stand; a link beside a number keeps its own', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await open(page, 'cited-answer', { data: "(() => { const p = document.createElement('p'); p.innerHTML = 'Some words before it [1], and many words that come after it on the same line and on the next one too. <br><br><br>A fact [1] <a href=\"#link\">link</a> here.'; return { text: p, sources: [{ name: 'a' }] }; })()" });
  const r = (await marks(page).first().boundingBox())!;
  let n = 0;
  for (const [x, y] of [[2, 22], [42, 22], [22, 2], [22, 42], [4, 4], [40, 40]]) { await page.mouse.click(r.x + x, r.y + y); expect((await told(page)).length, `${x}, ${y}`).toBe(++n); }
  const a = (await page.locator('a').boundingBox())!; await page.mouse.click(a.x + 3, a.y + a.height / 2);
  expect(await run(page, 'location.hash')).toBe('#link'); expect(await told(page)).toHaveLength(n);
});
