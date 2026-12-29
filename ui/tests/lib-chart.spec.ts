// A chart on the bare markup: the picture has the numbers of its table and no others, a gap is a gap, the scale says where it starts, and one goes along by mouse, finger and key.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const PART = bare('chart'), CSS = '#host { width: 358px } summary { min-height: 44px } svg [data-el] { fill: none; stroke: #000 } [data-el="tick"], [data-el="day"], [data-el="name"] { font: 14px/1.2 monospace }', wide = `${CSS} #host { width: 900px }`;
/** The chart with another table: [name of the row, ...cells], and the head of its th. */
const table = (heads: string[], rows: (string | number)[][], html = PART) => html.replace(/<thead>.*<\/tbody>/s, () => `<thead><tr><th scope="col">Row</th>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`);
const at = (page: Page) => page.locator('[data-el="at"]'), values = (page: Page) => page.locator('[data-el="value"]'), hand = (page: Page) => page.getByRole('slider', { name: 'Month' }), ticks = (page: Page) => page.locator('[data-el="tick"]').allTextContents(), cross = (page: Page) => page.locator('[data-el="cross"][data-shown]');
const reads = async (page: Page, row: string, cells: string[]) => { await expect(at(page)).toHaveText(row); await expect(values(page)).toHaveText(cells); };
/** From the picture back to numbers: for each line its pieces, each a list of [x, number], by the place of the ticks. */
const drawn = (page: Page) => page.evaluate(() => {
  const w = window as any, plot = w.one('[data-el="plot"]').getBoundingClientRect(), mid = (e: Element) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - plot.top; };
  const marks = [...w.root.querySelectorAll('[data-el="tick"]')].map((e: any) => [Number(e.textContent.replace(/[,]/g, '')), mid(e)]), [n0, y0] = marks[0], [n1, y1] = marks.at(-1)!;
  if (y0 <= y1) throw new Error('more is not higher');
  return [...w.root.querySelectorAll('[data-el="frame"] [data-el="line"]')].sort((a: any, b: any) => a.dataset.line - b.dataset.line).map((p: any) => p.getAttribute('d').split('M').slice(1).map((piece: string) => piece.split('L').map(xy => { const [x, y] = xy.split(' ').map(Number); return [x, n0 + (y - y0) / (y1 - y0) * (n1 - n0)]; })));
});
/** Over the plot, at this part of its width. */
const over = async (page: Page, part: number) => { const box = (await hand(page).boundingBox())!; return [box.x + box.width * part, box.y + box.height / 2] as const; };

let errors: string[] = [], said: string[] = [];
test.beforeEach(({ page }) => { errors = []; said = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error') said.push(m.text()); }); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('the picture has the numbers of the table, and where a cell is empty the line has a gap', async ({ page }) => {
  for (const css of [CSS, wide]) {
    await open(page, PART, { css }); const [shop, market] = await drawn(page), near = (line: number[][], want: number[]) => { expect(line.length).toBe(want.length); line.forEach(([, n], i) => expect(Math.abs(n - want[i]), `${n} for ${want[i]}`).toBeLessThan(5)); };
    expect(shop.length).toBe(1); near(shop[0], [180, 204, 251, 298, 362, 391, 377, 402, 433, 468, 455, 512]); expect(market.length, 'two pieces').toBe(2); near(market[0], [310, 296, 322, 340, 331, 318, 287]); near(market[1], [270, 302, 315, 344]);
    expect(await page.locator('[data-el="frame"] > svg > [data-el="point"]').count(), 'a point for each number and none for the gap').toBe(23); expect(said).toEqual([]); await page.unrouteAll();
  }
});
test('a number that changes in the table changes in the picture; a new row too, and a person stays at the row that they read', async ({ page }) => {
  await open(page, PART, { css: CSS }); await reads(page, 'December', ['512', '344']); await page.evaluate(() => { (window as any).one('tbody tr:last-child td').textContent = '590'; }); await reads(page, 'December', ['590', '344']); await expect.poll(async () => Math.round((await drawn(page))[0][0].at(-1)![1] / 10)).toBe(59);
  await page.evaluate(() => { const last = (window as any).one('tbody').rows[11], one = last.cloneNode(true); one.cells[0].textContent = 'January 2027'; last.after(one); }); await reads(page, 'January 2027', ['590', '344']);
  await hand(page).focus(); await page.keyboard.press('Home'); await reads(page, 'January', ['180', '310']); await page.evaluate(() => { const first = (window as any).one('tbody').rows[0], one = first.cloneNode(true); one.cells[0].textContent = 'December 2025'; one.cells[1].textContent = '99'; first.before(one); }); await page.waitForTimeout(100); await reads(page, 'January', ['180', '310']); await expect(hand(page)).toHaveValue('1');
});
test('it draws one time, and not again for its own marks', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.evaluate(() => { const w = window as any; w.frame = w.one('[data-el="frame"]'); }); await page.mouse.move(...await over(page, .3)); await page.mouse.move(...await over(page, .7)); await page.waitForTimeout(100); expect(await page.evaluate(() => { const w = window as any; w.sync(w.one('[data-part]')); return w.frame === w.one('[data-el="frame"]'); })).toBe(true);
});
test('the scale: from 0; near numbers begin later, and that is said in words and at the foot; data-from takes 0 again', async ({ page }) => {
  await open(page, PART, { css: CSS }); expect(await ticks(page)).toEqual(['0', '200', '400', '600']); await expect(page.locator('[data-el="from"]')).toBeHidden(); await expect(page.locator('[data-broken]')).toHaveCount(0); await page.unrouteAll();
  const close = table(['Price'], [['A', '1.02'], ['B', '1.08'], ['C', '1.05']]); await open(page, close, { css: CSS }); expect(await ticks(page)).toEqual(['1.02', '1.04', '1.06', '1.08']); await expect(page.locator('[data-el="unit"]')).toHaveText('Orders. The scale starts at 1.02, not at 0'); await expect(page.locator('[data-broken]')).toHaveCount(1);
  await page.evaluate(() => { const w = window as any, el = w.one('[data-part]'); el.dataset.from = '0'; w.sync(el); }); expect((await ticks(page))[0]).toBe('0.0'); await expect(page.locator('[data-el="from"]')).toBeHidden(); await page.unrouteAll();
  await open(page, table(['Degrees'], [['A', '-12'], ['B', '−3'], ['C', '8']]), { css: CSS }); expect(await ticks(page)).toEqual(['-20', '-10', '0', '10']); await expect(page.locator('[data-el="base"]'), 'the foot, and 0').toHaveCount(2);
});
test('other ways to write a number: data with a value; one that can be read in two ways is a fault that is said', async ({ page }) => {
  await open(page, table(['Paid'], [['A', '<data value="1204.5">1.204,50 €</data>'], ['B', '900'], ['C', '1,300']]).replace('<td>900</td>', '<td data-value="900">900 €</td>'), { css: CSS }); const [[piece]] = await drawn(page); expect(piece.length).toBe(2); expect(Math.abs(piece[0][1] - 1204.5)).toBeLessThan(15); expect(said.length).toBeGreaterThan(0); expect(said[0]).toContain('"1,300"');
  await hand(page).focus(); await page.keyboard.press('Home'); await reads(page, 'A', ['1.204,50 €']);
});
test('a number that stands alone between two gaps has its point, also where there is no room for all points', async ({ page }) => {
  await open(page, table(['N'], Array.from({ length: 80 }, (_, i) => [`${i}`, i === 39 || i === 41 ? '' : 50 + i % 7])), { css: CSS }); await expect(page.locator('[data-el="frame"] > svg > [data-el="point"]')).toHaveCount(1); expect((await drawn(page))[0].length, 'two pieces and one alone').toBe(3);
});
test('with a time in each row the days stand where they are, and in their order', async ({ page }) => {
  const day = (iso: string, n: number) => [`<time datetime="${iso}">${iso}</time>`, n]; await open(page, table(['N'], [day('2026-10-11', 5), day('2026-10-01', 3), day('2026-10-02', 4)]), { css: CSS }); const [[line]] = await drawn(page), xs = line.map(p => p[0]); expect(line.map(p => Math.round(p[1]))).toEqual([3, 4, 5]); expect((xs[1] - xs[0]) / (xs[2] - xs[0])).toBeCloseTo(.1, 2); await reads(page, '2026-10-11', ['5']);
});
for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root, ' : ''}all by key: Tab goes to the plot, the arrows go from row to row, Home and End to the ends, Escape back`, async ({ page }) => {
  await open(page, PART, { shadow, css: CSS }); await expect(cross(page)).toHaveCount(0); await page.keyboard.press('Tab'); await expect(hand(page)).toBeFocused(); await expect(cross(page)).toHaveCount(1);
  await page.keyboard.press('ArrowLeft'); await reads(page, 'November', ['455', '315']); await page.keyboard.press('ArrowDown'); await reads(page, 'October', ['468', '302']); await page.keyboard.press('ArrowUp'); await reads(page, 'November', ['455', '315']); await page.keyboard.press('ArrowRight'); await reads(page, 'December', ['512', '344']); await page.keyboard.press('ArrowRight'); await reads(page, 'December', ['512', '344']);
  expect((await told(page)).map(t => [t.at, t.by])).toEqual([[11, 'key'], [10, 'key'], [11, 'key'], [12, 'key']]);
  await page.keyboard.press('Home'); await reads(page, 'January', ['180', '310']); await expect(hand(page)).toHaveAttribute('aria-valuetext', 'January. Shop: 180, Market: 310'); await page.keyboard.press('PageUp'); await expect(at(page)).not.toHaveText('January'); await page.keyboard.press('PageDown'); await reads(page, 'January', ['180', '310']); await page.keyboard.press('End'); await reads(page, 'December', ['512', '344']); await page.keyboard.press('Home'); await page.keyboard.press('Escape'); await reads(page, 'December', ['512', '344']);
  await page.keyboard.press('Tab'); await expect(cross(page)).toHaveCount(0); await expect(page.locator('summary')).toBeFocused(); await page.keyboard.press('Enter'); await expect(page.getByRole('cell', { name: '512' })).toBeVisible(); await page.keyboard.press('Space'); await expect(page.getByRole('cell', { name: '512' })).toBeHidden();
});
test('Escape at the last row is left for what is round the chart', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "window.keys = []; root.addEventListener('keydown', e => setTimeout(() => keys.push(e.defaultPrevented)));" }); await hand(page).focus(); await page.keyboard.press('Escape'); await page.keyboard.press('Home'); await page.keyboard.press('Escape'); await page.waitForTimeout(50); expect(await page.evaluate(() => (window as any).keys)).toEqual([false, false, true]);
});
test('a mouse reads the nearest row and leaves nothing; a press keeps it, and a second one lets it go', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.mouse.move(...await over(page, .37)); await reads(page, 'May', ['362', '331']); await expect(cross(page).locator('[data-el="point"]')).toHaveCount(2); await expect(hand(page), 'not moved').toHaveValue('11'); await page.mouse.move(0, 0); await reads(page, 'December', ['512', '344']); await expect(cross(page)).toHaveCount(0); expect(await told(page)).toEqual([]);
  await page.mouse.click(...await over(page, .37)); await page.mouse.move(0, 0); await reads(page, 'May', ['362', '331']); await expect(cross(page)).toHaveCount(1); expect((await told(page)).map(t => [t.at, t.by])).toEqual([[5, 'mouse']]); await page.mouse.click(...await over(page, .37)); await page.mouse.move(0, 0); await reads(page, 'December', ['512', '344']);
  await page.mouse.move(...await over(page, .63)); await reads(page, 'August', ['402', 'closed']); await page.evaluate(() => { (window as any).one('tbody').rows[7].cells[2].textContent = ''; }); await expect(values(page)).toHaveText(['512', '344']); await page.mouse.move(...await over(page, .64)); await reads(page, 'August', ['402', 'no number']); await expect(cross(page).locator('[data-el="point"]'), 'no point in the gap').toHaveCount(1);
});
test('a finger goes along the plot, and what it read stays', async ({ page }) => {
  await open(page, PART, { css: CSS }); const go = (type: string, part: number) => over(page, part).then(([x, y]) => page.evaluate(([type, x, y]) => { const e = new PointerEvent(type as string, { pointerType: 'touch', clientX: x as number, clientY: y as number, bubbles: true, cancelable: true, composed: true, pointerId: 5, button: type === 'pointermove' ? -1 : 0 }); (window as any).one('[data-el="frame"]').dispatchEvent(e); }, [type, x, y] as const));
  await go('pointermove', .2); await reads(page, 'December', ['512', '344']); await go('pointerdown', 0); await go('pointercancel', 0); await go('pointermove', .3); await reads(page, 'December', ['512', '344']); expect(await told(page), 'it only scrolled the page').toEqual([]); await go('pointerdown', 0); await go('pointermove', .005); await reads(page, 'December', ['512', '344']); await go('pointermove', .37); await reads(page, 'May', ['362', '331']); await go('click', .37); await go('pointerout', .37); await reads(page, 'May', ['362', '331']); await go('pointerdown', .37); await go('click', .37); await reads(page, 'December', ['512', '344']); expect(await page.locator('[data-el="plot"]').evaluate(e => getComputedStyle(e).touchAction), 'the page scrolls under it').toBe('pan-y');
});
test('the app hears it and can keep the hand; show() moves it and sends nothing; controlled', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "window.no = d => d.at === 3;" }); await hand(page).focus(); await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await reads(page, 'February', ['204', '296']); await expect(hand(page)).toHaveValue('1'); await told(page);
  await page.evaluate(() => { const w = window as any; w.lib.chart.show(w.one('[data-part]'), 'May'); }); await reads(page, 'May', ['362', '331']); await page.evaluate(() => { const w = window as any; w.lib.chart.show(w.one('[data-part]'), w.one('tbody').rows[0]); }); await reads(page, 'January', ['180', '310']); expect(await told(page)).toEqual([]); await page.unrouteAll();
  await open(page, PART.replace('data-part="chart"', 'data-part="chart" data-controlled'), { css: CSS }); await page.evaluate(() => { const w = window as any; w.lib.chart.show(w.one('[data-part]'), 'May'); }); await reads(page, 'May', ['362', '331']); await hand(page).focus(); await page.keyboard.press('ArrowRight'); await reads(page, 'May', ['362', '331']); expect((await told(page)).map(t => t.at)).toEqual([6]);
});
test('from right to left it is turned round: the first row at the right, the scale too, and the keys go as one sees', async ({ page }) => {
  await open(page, PART, { css: wide, dir: 'rtl' }); const [[line]] = await drawn(page), box = (await hand(page).boundingBox())!, x = (await page.locator('[data-el="plot"]').boundingBox())!.x; expect(line[0][0]).toBeGreaterThan(line[11][0]); expect(line[0][0] + x).toBeLessThanOrEqual(box.x + box.width); expect(line[11][0] + x).toBeGreaterThanOrEqual(box.x); expect((await page.locator('[data-el="tick"]').first().boundingBox())!.x).toBeGreaterThan(box.x + box.width); expect((await page.locator('[data-el="name"]').first().boundingBox())!.x).toBeLessThan(box.x);
  const jan = (await page.locator('[data-el="day"]').first().boundingBox())!; expect(jan.x + jan.width / 2, 'the word stands under its place').toBeGreaterThan(box.x + box.width - 40); const feb = (await page.locator('[data-el="day"]').nth(1).boundingBox())!; expect(Math.abs(feb.x + feb.width / 2 - x - line[1][0])).toBeLessThan(2);
  await page.mouse.move(...await over(page, .99)); await reads(page, 'January', ['180', '310']); await page.mouse.move(0, 0); await hand(page).focus(); await page.keyboard.press('ArrowRight'); await reads(page, 'November', ['455', '315']);
});
test('the words of the axes stand clear of each other and in the part, at each width; the names stand at the ends where there is room, and apart', async ({ page }) => {
  const three = table(['Shop', 'Market', 'By phone'], [['January', 10, 30, 90], ['February', 20, 40, 95], ['March', 60, 62, 61]]);
  for (const html of [PART, three]) for (const width of [288, 358, 700, 1300]) {
    await page.setViewportSize({ width: 1400, height: 800 }); await open(page, html, { css: `${CSS} #host { width: ${width}px }` });
    const got = await page.evaluate(() => { const w = window as any, all = [...w.root.querySelectorAll('[data-el="frame"] > span')].map((e: any) => ({ name: e.textContent, r: e.getBoundingClientRect() })), part = w.one('[data-part]').getBoundingClientRect(), wrong: string[] = []; all.forEach((a, i) => { if (a.r.left < part.left - 1 || a.r.right > part.right + 1) wrong.push(`${a.name} goes out`); for (const b of all.slice(i + 1)) if (a.r.left < b.r.right - .5 && b.r.left < a.r.right - .5 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) wrong.push(`${a.name} on ${b.name}`); }); return wrong; });
    expect(got, `${width} px`).toEqual([]); await expect(page.locator('[data-el="name"]')).toHaveCount(width < 560 ? 0 : html === PART ? 2 : 3); await expect(page.locator('[data-el="day"]').first()).toHaveText(html === PART ? 'Jan' : 'January'); await expect(page.locator('[data-el="lead"]')).toHaveCount(html === PART || width < 560 ? 0 : 2); await page.unrouteAll();
  }
  await open(page, PART, { css: CSS }); await expect(page.locator('[data-el="name"]')).toHaveCount(0); await page.evaluate(() => { document.getElementById('host')!.style.width = '900px'; }); await expect(page.locator('[data-el="name"]'), 'another width while it stands').toHaveText(['Shop', 'Market']);
});
test('larger letters while it stands: the axis gives them their room', async ({ page }) => {
  await open(page, PART, { css: CSS }); const start = () => hand(page).boundingBox().then(b => b!.x), was = await start(); await page.addStyleTag({ content: '[data-el="tick"] { font-size: 28px !important }' }); await expect.poll(start).toBeGreaterThan(was + 15);
});
test('far out of view: it is measured again only when a person comes near, and new numbers are there at once', async ({ page }) => {
  await open(page, `<div style="height: 4000px"></div>${PART}`, { css: CSS }); await page.waitForTimeout(150); const start = () => page.locator('[data-el="hand"]').evaluate(e => parseFloat((e as HTMLElement).style.left)), was = await start();
  await page.addStyleTag({ content: '[data-el="tick"] { font-size: 28px !important }' }); await page.evaluate(() => { const w = window as any; w.sync(w.one('[data-part]')); }); await page.waitForTimeout(150); expect(await start(), 'it waits').toBe(was);
  await page.evaluate(() => { const row = (window as any).one('tbody').rows[11]; row.cells[1].textContent = '1590'; }); await expect(values(page).first()).toHaveText('1590'); await page.addStyleTag({ content: '[data-el="tick"] { font-size: 40px !important }' }); const large = await start(); await page.waitForTimeout(150); expect(await start()).toBe(large);
  await page.evaluate(() => scrollTo(0, 4000)); await expect.poll(start).toBeGreaterThan(large + 10);
});
test('the lines differ in stroke and point in the key and in the plot; one is the main one and lies on top; a fifth is not drawn', async ({ page }) => {
  await open(page, table(['A', 'B', 'C', 'D', 'E'], [['1', 1, 2, 3, 4, 5], ['2', 2, 3, 4, 5, 6]]).replace('<th scope="col">C', '<th scope="col" data-kind="main">C'), { css: CSS });
  const lines = await page.locator('[data-el="frame"] > svg > [data-el="line"]').evaluateAll(all => all.map(e => [e.dataset.line, 'main' in e.dataset])); expect(lines).toEqual([['1', false], ['2', false], ['4', false], ['3', true]]); expect(new Set(await page.locator('[data-el="key"] [data-el="point"]').evaluateAll(all => all.map(e => e.getAttribute('d')))).size).toBe(4); await expect(page.locator('[data-el="key"] [data-main][data-el="line"]')).toHaveCount(1); await expect(page.locator('[data-el="one"]')).toHaveText(['A 2', 'B 3', 'C 4', 'D 5']); expect(said[0]).toContain('4 lines'); await page.unrouteAll();
  await open(page, table(['A', 'B', 'C', 'D', 'E'], [['1', 1, 2, 3, 4, 5], ['2', 2, 3, 4, 5, 6]]).replace('<th scope="col">E', '<th scope="col" data-kind="main">E'), { css: CSS }); await expect(page.locator('[data-el="one"]'), 'the main one is always there').toHaveText(['A 2', 'B 3', 'C 4', 'E 6']); await expect(page.locator('[data-el="one"]:has([data-main])')).toHaveText('E 6');
});
test('with no number at all: words, and no picture; it comes with the first number', async ({ page }) => {
  await open(page, PART.replace(/<tbody>.*<\/tbody>/s, '<tbody></tbody>'), { css: CSS }); await expect(page.getByText('No orders yet')).toBeVisible(); await expect(page.locator('[data-el="stage"]')).toBeHidden(); await expect(page.locator('details')).toBeHidden();
  await page.evaluate(() => { (window as any).one('[data-part]').dataset.is = 'work'; }); await expect(page.getByText('No orders yet')).toBeHidden(); await expect(page.getByText('on their way')).toBeVisible(); await page.evaluate(() => { const w = window as any; w.one('tbody').innerHTML = '<tr><th scope="row">January</th><td>4</td><td>2</td></tr>'; w.one('[data-part]').dataset.is = 'done'; }); await reads(page, 'January', ['4', '2']); await expect(page.getByText('on their way')).toBeHidden(); await expect(page.locator('[data-el="frame"] > svg > [data-el="point"]'), 'one row is two points').toHaveCount(2);
});
test('new numbers on their way, and failed: it is heard, and the old ones stay', async ({ page }) => {
  await open(page, PART, { css: CSS }); const is = (word: string) => page.evaluate(w => { (window as any).one('[data-part]').dataset.is = w; }, word); await expect(page.locator('[data-el="said"]')).toHaveAttribute('role', 'status'); await is('work'); await page.waitForTimeout(150); expect(await page.getByText('on their way').isVisible(), 'not at once').toBe(false); await expect(page.getByText('on their way')).toBeVisible(); await is('failed'); await expect(page.getByText('did not come')).toBeVisible(); await expect(page.getByText('on their way')).toBeHidden(); await reads(page, 'December', ['512', '344']);
});
test('with no script the table is there and no empty picture; with one the table is closed, and stays as the person leaves it', async ({ page }) => {
  await open(page, PART, { css: CSS, script: false }); await expect(page.getByRole('cell', { name: '512' })).toBeVisible(); await expect(page.locator('[data-el="stage"]')).toBeHidden(); await page.unrouteAll();
  await open(page, PART, { css: CSS }); await expect(page.getByRole('cell', { name: '512' })).toBeHidden(); await page.locator('summary').click(); await page.evaluate(() => { const w = window as any; w.one('td').textContent = '181'; }); await page.waitForTimeout(100); await expect(page.getByRole('cell', { name: '181' })).toBeVisible(); await page.unrouteAll();
  await open(page, PART.replace('data-el="numbers"', 'data-el="numbers" data-open'), { css: CSS }); await expect(page.getByRole('cell', { name: '512' })).toBeVisible();
});
test('a long table scrolls in its box, which is then a stop of the keyboard; on paper all of it is there', async ({ page }) => {
  await open(page, table(['N'], Array.from({ length: 60 }, (_, i) => [`Row ${i}`, i])), { css: CSS }); const box = page.locator('[data-el="scroll"]'); await page.locator('summary').click(); await expect(box).toHaveAttribute('tabindex', '0'); expect((await box.boundingBox())!.height).toBeLessThan(600); await page.locator('summary').click(); await page.emulateMedia({ media: 'print' }); await expect(page.getByRole('cell', { name: '59', exact: true })).toBeVisible(); expect((await box.boundingBox())!.height, 'the box is as high as its table').toBeGreaterThan(700); await page.unrouteAll();
  await page.emulateMedia({ media: 'screen' }); await open(page, PART, { css: CSS }); await page.locator('summary').click(); await expect(box).not.toHaveAttribute('tabindex', '0');
});
test('a language that the browser cannot read, and that of the page in a shadow root', async ({ page }) => {
  await open(page, `<div lang="en_US">${PART}</div>${PART.replaceAll('orders-name', 'other')}`, { css: CSS }); await expect(page.locator('[data-el="frame"]')).toHaveCount(2); await page.unrouteAll();
  for (const shadow of [false, true]) { await open(page, table(['N'], [['A', 1], ['B', 4000]]), { css: CSS, shadow, app: "document.documentElement.lang = 'de';" }); expect((await ticks(page)).at(-1), `${shadow}`).toBe('4.000'); await page.unrouteAll(); }
});
test('numbers that cannot be read are not "no numbers": the table stays there, open', async ({ page }) => {
  await open(page, table(['N'], [['A', '1,204'], ['B', '12%']]), { css: CSS }); await expect(page.getByText('No orders yet')).toBeHidden(); await expect(page.locator('[data-el="stage"]')).toBeHidden(); await expect(page.getByRole('cell', { name: '1,204' })).toBeVisible();
  await page.locator('summary').click(); await page.evaluate(() => { (window as any).root.querySelectorAll('td')[1].textContent = '13%'; }); await page.waitForTimeout(80); await expect(page.locator('details'), 'the person closed it').not.toHaveAttribute('open');
  await page.evaluate(() => { for (const td of (window as any).root.querySelectorAll('td')) td.textContent = '7'; }); await reads(page, 'B', ['7']); await expect(page.locator('details'), 'now the picture is there').not.toHaveAttribute('open');
});
test('two rows with one name are two rows', async ({ page }) => {
  await open(page, table(['N'], [['Mon', 1], ['Tue', 2], ['Mon', 3], ['Mon', 4], ['Wed', 5]]), { css: CSS, app: 'window.no = d => d.at === 2;' }); await hand(page).focus(); await page.keyboard.press('ArrowLeft'); await reads(page, 'Mon', ['4']); await page.keyboard.press('ArrowLeft'); await reads(page, 'Mon', ['3']); expect((await told(page)).map(t => t.at)).toEqual([4, 3]);
  await page.evaluate(() => { (window as any).root.querySelectorAll('td')[4].textContent = '6'; }); await page.waitForTimeout(80); await reads(page, 'Mon', ['3']); await page.keyboard.press('ArrowLeft'); await reads(page, 'Mon', ['3']); await expect(hand(page), 'refused').toHaveValue('2'); await told(page); await page.keyboard.press('Home'); await reads(page, 'Mon', ['1']); expect((await told(page)).map(t => t.at), 'the first of the same name').toEqual([1]);
});
test('a long name of a row is cut under the plot and whole over it; a reset of the form keeps the row; a press gives the keys the plot', async ({ page }) => {
  const long = 'The first week of the month of January in the year 2026, counted by hand'; await open(page, `<form>${table(['N'], [[long, 1], ['B', 2], ['C', 3]])}</form>`, { css: CSS }); const [day, part] = [(await page.locator('[data-el="day"]').first().boundingBox())!, (await page.locator('[data-part]').boundingBox())!]; expect(day.x + day.width).toBeLessThanOrEqual(part.x + part.width + .5); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.mouse.click(...await over(page, 0)); await reads(page, long, ['1']); await expect(hand(page)).toBeFocused(); await page.evaluate(() => { (window as any).one('form').reset(); }); await page.waitForTimeout(50); await expect(hand(page)).toHaveValue('0'); await reads(page, long, ['1']); await page.keyboard.press('ArrowRight'); await reads(page, 'B', ['2']);
});
test('the style sheet comes late or not: nothing stops, and the chart after it is drawn', async ({ page }) => {
  await open(page, `${PART}${PART.replaceAll('orders-name', 'other')}`, { css: `${CSS} [data-el="frame"] > span { position: static !important; display: inline !important }` }); await expect(page.locator('[data-el="frame"]')).toHaveCount(2); expect(await page.locator('[data-el="frame"] [data-el="line"]').first().getAttribute('d')).not.toContain('NaN');
});
test('a chart in a box that is hidden stops nothing, and is drawn when the box is shown', async ({ page }) => {
  await open(page, `<div id="away" hidden>${PART}</div>${PART.replaceAll('orders-name', 'other')}`, { css: CSS }); await expect(page.locator('[data-el="frame"]')).toHaveCount(1); await page.evaluate(() => { document.getElementById('away')!.hidden = false; }); await expect(page.locator('[data-el="frame"]')).toHaveCount(2);
});
test('an app that uses its rows again, or writes the same table anew: a person stays at the row, and the app gets a tr of the page', async ({ page }) => {
  const four = table(['N'], [['Jan', 1], ['Feb', 2], ['Mar', 3], ['Apr', 4]]); await open(page, four, { css: CSS, app: "window.items = []; root.addEventListener('partchange', e => items.push(e.detail.item));" }); await hand(page).focus(); await page.keyboard.press('ArrowLeft'); await reads(page, 'Mar', ['3']);
  await page.evaluate(() => { const rows = [...(window as any).one('tbody').rows]; ['Dec', 'Jan', 'Feb', 'Mar'].forEach((name, i) => { rows[i].cells[0].textContent = name; rows[i].cells[1].textContent = i; }); }); await reads(page, 'Mar', ['3']); await expect(hand(page)).toHaveValue('3');
  await page.evaluate(() => { const body = (window as any).one('tbody'); body.innerHTML = body.innerHTML; }); await page.waitForTimeout(80); await page.keyboard.press('ArrowLeft'); await reads(page, 'Feb', ['2']); expect(await page.evaluate(() => (window as any).items.at(-1).isConnected)).toBe(true); await page.evaluate(() => { const w = window as any; w.lib.chart.show(w.one('[data-part]'), w.one('tbody').rows[1]); }); await reads(page, 'Jan', ['1']);
});
test('a listener that changes the table and syncs: the next step that is refused stays there', async ({ page }) => {
  await open(page, PART, { css: CSS, app: "window.no = d => d.at === 10; root.addEventListener('partchange', e => { if (e.detail.at === 11) { one('td').textContent = '179'; sync(one('[data-part]')); } });" }); await hand(page).focus(); await page.keyboard.press('ArrowLeft'); await reads(page, 'November', ['455', '315']); await page.keyboard.press('ArrowLeft'); await reads(page, 'November', ['455', '315']); await expect(hand(page)).toHaveValue('10');
});
test('what a screen reader hears, and axe finds nothing', async ({ page }) => {
  await open(page, `<main>${PART}</main>`, { css: CSS }); await expect(page.getByRole('figure', { name: 'Orders each month, 2026' })).toBeVisible(); await expect(hand(page)).toHaveAttribute('aria-valuetext', 'December. Shop: 512, Market: 344'); await expect(page.locator('[data-el="frame"]')).toHaveAttribute('aria-hidden', 'true');
  for (const _ of [0, 1]) { expect((await new AxeBuilder({ page }).disableRules(['region', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => v.id)).toEqual([]); await page.locator('summary').click(); }
});
