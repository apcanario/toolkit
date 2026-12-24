// Find-all of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, told } from './reading-page';

const field = (page: Page) => page.locator('[data-el="input"]'), rows = (page: Page) => page.locator('[data-el="row"]'), heads = (page: Page) => page.locator('[data-el="group"] > summary').evaluateAll(all => all.map(h => h.textContent)), line = (page: Page) => page.locator('[data-el="say"]'), said = (page: Page) => page.locator('[data-el="count"]');
const type = async (page: Page, text: string) => { await field(page).fill(text); await page.waitForTimeout(170); };
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('the list follows after the last letter, in groups with their count, and the field keeps the focus and its letters; a group with nothing is not there', async ({ page }) => {
    await open(page, 'find-all', { shadow });
    await field(page).pressSequentially('iris', { delay: 20 });
    expect(await run(page, 'asked.length'), 'not one for each letter').toBe(0);
    await expect(rows(page)).toHaveCount(4);
    expect(await run(page, 'asked')).toEqual([['iris', 30]]);
    expect(await heads(page)).toEqual(['Plants 2', 'Letters 1', 'Days 1']);
    expect(await rows(page).allTextContents()).toEqual(['Blue irisbed 4 · 2025-05-01', 'Yellow irispond · 2025-05-01', 'From Ines, about the irisdrawer · 2025-05-01', 'Iris dayMay · 2025-05-01']);
    await expect(field(page)).toBeFocused(); await expect(field(page)).toHaveValue('iris');
    await type(page, 'senor');
    expect(await heads(page)).toEqual(['Plants 1']);
    expect((await told(page))[0]).toEqual({ phase: 'look', words: 'iris', filters: {}, by: 'key' });
  });
  test('keys: down from the field to the first row, from row to row over the groups, up from the first row to the field, Enter opens, Escape empties the field and then closes', async ({ page }) => {
    await open(page, 'find-all', { shadow });
    await field(page).pressSequentially('iris');
    await page.keyboard.press('ArrowDown'); // at once: what was typed is looked for first
    expect(await focused(page)).toContain('Blue iris');
    for (const [key, at] of [['ArrowDown', 'Yellow'], ['ArrowDown', 'Ines'], ['End', 'Iris day'], ['ArrowDown', 'Iris day'], ['Home', 'Blue iris'], ['ArrowDown', 'Yellow'], ['ArrowUp', 'Blue iris']]) { await page.keyboard.press(key); expect(await focused(page), key).toContain(at); }
    await page.keyboard.press('ArrowUp'); await expect(field(page)).toBeFocused();
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
    expect((await told(page)).at(-1)).toEqual({ phase: 'open', id: 'p7', group: 'plants', by: 'key' });
    await expect(rows(page).first()).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('Escape');
    await expect(field(page)).toBeFocused(); await expect(field(page)).toHaveValue(''); await expect(rows(page)).toHaveCount(0);
    expect((await told(page)).filter((t: any) => t.phase === 'close')).toEqual([]);
    await page.keyboard.press('Escape');
    expect((await told(page)).at(-1)).toEqual({ phase: 'close', by: 'key' });
  });
  test('30 more at the end of the list: the rows that are there stay the same, the scroll stays, and there are never more than 100', async ({ page }) => {
    await open(page, 'find-all', { shadow, box: 'height: 420px' });
    await type(page, 'tulip');
    const more = page.locator('[data-el="more"]'), list = page.locator('[data-el="list"]');
    await expect(rows(page)).toHaveCount(30); await expect(more).toHaveText('30 more');
    await run(page, "window.first = [...$el('groups').querySelectorAll('[data-el=row]')]");
    await more.focus(); const top = await list.evaluate(l => l.scrollTop); expect(top).toBeGreaterThan(500);
    await page.keyboard.press('Enter');
    await expect(rows(page)).toHaveCount(60); await expect(more).toBeFocused();
    expect(await list.evaluate(l => l.scrollTop)).toBe(top);
    expect(await run(page, "first.every((r, i) => $el('groups').querySelectorAll('[data-el=row]')[i] === r)")).toBe(true);
    await page.keyboard.press('Enter'); await expect(rows(page)).toHaveCount(90); await expect(more).toHaveText('10 more');
    await page.keyboard.press('Enter');
    await expect(rows(page)).toHaveCount(100); await expect(more).toBeHidden(); expect(await focused(page), 'the first new row').toContain('Tulip number 91');
    await expect(line(page)).toHaveText('These are the first 100. More words find less.');
    await type(page, 'iris'); expect((await run(page, 'asked')).at(-1)).toEqual(['iris', 30]); expect(await list.evaluate(l => l.scrollTop)).toBe(0);
  });
  test('the way back from a thing: the same row has the focus, at the same height, also when the list was away meanwhile', async ({ page }) => {
    await open(page, 'find-all', { shadow, box: 'height: 420px' });
    await type(page, 'tulip');
    const row = rows(page).nth(22);
    await row.scrollIntoViewIfNeeded(); const was = (await row.boundingBox())!.y;
    await row.click();
    expect((await told(page)).at(-1)).toMatchObject({ phase: 'open', id: 'x22', by: 'hand' });
    await run(page, "part.parentElement.style.display = 'none'"); await page.waitForTimeout(50);
    await run(page, "part.parentElement.style.display = ''; lib.back(part)");
    expect((await row.boundingBox())!.y).toBeCloseTo(was, 0); await expect(row).toBeFocused();
    await type(page, 'iris'); await run(page, 'lib.back(part)'); await expect(field(page), 'the row is not there now').toBeFocused();
  });
  test('the filters: they stay when the words change, and the fold says how many are on; a group that is folded stays folded', async ({ page }) => {
    await open(page, 'find-all', { shadow, data: "null", empty: true, script: '' });
    await run(page, "(() => { const items = [['plants', 'Blue iris'], ['plants', 'Rose'], ['letters', 'About the iris']]; window.asked = []; lib.fill(part, { filters: [{ id: 'kind', name: 'Kind', choices: [{ id: 'plants', name: 'Plants' }, { id: 'letters', name: 'Letters' }] }, { id: 'when', name: 'When', one: true, choices: [{ id: 'old', name: 'Old' }] }], find(words, filters) { asked.push([words, filters]); const fits = lib.fits(words); return { groups: ['plants', 'letters'].filter(k => !filters.kind || filters.kind.includes(k)).map(k => { const own = items.filter(([g, t]) => g === k && fits(t)); return { id: k, name: k, total: own.length, rows: own.map(([, t]) => ({ id: t, title: t })) }; }) }; } }); })()");
    const filters = page.locator('[data-filters]');
    await filters.locator('summary').click();
    await filters.getByRole('button', { name: 'Plants' }).click();
    await expect(filters.locator('[data-on]')).toHaveText('1 on'); expect(await heads(page), 'a filter alone finds too').toEqual(['plants 2']);
    await type(page, 'iris');
    expect((await run(page, 'asked')).at(-1)).toEqual(['iris', { kind: ['plants'] }]); await expect(rows(page)).toHaveCount(1);
    await filters.getByRole('radio', { name: 'Old' }).click(); await expect(filters.locator('[data-on]')).toHaveText('2 on');
    await filters.getByRole('radio', { name: 'Any' }).click(); await filters.getByRole('button', { name: 'Plants' }).click(); await expect(filters.locator('[data-on]')).toHaveText('');
    await expect(rows(page)).toHaveCount(2);
    await page.locator('[data-group="plants"] > summary').click(); await expect(rows(page).first()).toBeHidden();
    await type(page, 'the iris'); await type(page, 'iris'); await expect(page.locator('[data-group="plants"]')).not.toHaveAttribute('open', '');
    await field(page).focus(); await page.keyboard.press('ArrowDown'); expect(await focused(page), 'the arrows step over what is folded').toContain('About the iris');
    expect((await told(page)).every((t: any) => t.phase === 'look'), 'the app hears no fold and no choice of the parts inside').toBe(true);
  });
});

test('nothing typed says what can be typed, and a tap on an example types it; words in quotes stand together, also in the quotes of a phone', async ({ page }) => {
  await open(page, 'find-all');
  await expect(line(page)).toContainText('Type a word, or words in quotes');
  await page.getByRole('button', { name: '"blue iris"' }).click();
  await expect(field(page)).toHaveValue('"blue iris"'); await expect(field(page)).toBeFocused(); await expect(rows(page)).toHaveCount(1); await expect(line(page)).toBeHidden();
  expect(await run(page, "[lib.terms('pond “blue  iris” «a b» x'), lib.terms('\"blue ir'), lib.terms(' \"\" ')]")).toEqual([['pond', 'blue iris', 'a b', 'x'], ['blue ir'], []]);
  expect(await run(page, "[lib.fits('iris blue')('A blue IRIS'), lib.fits('\"iris blue\"')('A blue iris'), lib.fits('señor')('SENOR'), lib.fits('')('x')]")).toEqual([true, false, true, true]);
});
test('nothing found: the line says what to do, and when one word alone finds something it says how much; a tap looks for it', async ({ page }) => {
  await open(page, 'find-all');
  await type(page, 'zebra'); await expect(line(page)).toHaveText('Nothing here. Fewer words, or no filter, find more.');
  await type(page, 'zebra iris tulip');
  await expect(line(page).locator('p')).toHaveText('Nothing has all of it. One word alone finds:'); expect(await line(page).locator('button').allTextContents()).toEqual(['iris, 4', 'tulip, 120']);
  expect((await run(page, 'asked')).slice(-3).map((a: any) => a[1])).toEqual([0, 0, 0]);
  await line(page).locator('button').first().click(); await expect(field(page)).toHaveValue('iris'); await expect(rows(page)).toHaveCount(4);
});
test('a screen reader hears the counts one time, half a second after the last letter, in a region that is always there', async ({ page }) => {
  await open(page, 'find-all', { script: "window.heard = []; new MutationObserver(() => heard.push($('count').textContent)).observe($('count'), { childList: true, characterData: true, subtree: true });" });
  await expect(said(page)).toHaveAttribute('role', 'status'); await page.waitForTimeout(700); await run(page, 'heard.length = 0');
  for (const text of ['i', 'ir', 'iri', 'iris']) { await field(page).fill(text); await page.waitForTimeout(200); }
  await expect(rows(page)).toHaveCount(4); expect(await run(page, 'heard')).toEqual([]);
  await expect(said(page)).toHaveText('2 plants, 1 Letters, 1 Days'); await page.waitForTimeout(300);
  expect(await run(page, 'heard')).toHaveLength(1);
  await type(page, 'zebra'); await expect(said(page)).toHaveText('Nothing here. Fewer words, or no filter, find more.');
});
test('the data is not there yet: how far it is, and then what was typed is looked for; a part that did not load is named, and the rest works', async ({ page }) => {
  await open(page, 'find-all', { empty: true });
  await run(page, 'lib.fill(part, { ...DATA, ready: 0.4 })');
  await expect(line(page)).toContainText('Getting ready, 40 %'); await expect(line(page).locator('progress')).toHaveAttribute('value', '40');
  await type(page, 'iris'); await expect(rows(page)).toHaveCount(0);
  await run(page, 'lib.ready(part, 1)'); await expect(rows(page)).toHaveCount(4); await expect(line(page)).toBeHidden();
  await run(page, "lib.fill(part, { ...DATA, find: (...a) => { const got = DATA.find(...a); return { groups: got.groups.slice(0, 1), lost: ['Letters'] }; } })");
  await expect(line(page)).toHaveText('Letters did not load. The rest is here.'); await expect(rows(page)).toHaveCount(2); await expect(field(page)).toHaveValue('iris');
});
test('answers that come late: the old rows stay, one for older words is left away, and one that does not come can be asked again', async ({ page }) => {
  await open(page, 'find-all', { data: "{ find(words) { return new Promise((ok, no) => { (window.doors ??= {})[words] = { ok: () => ok({ groups: [{ id: 'a', name: 'A', total: 1, rows: [{ id: words, title: words }] }] }), no: () => no(new Error()) }; }); } }" });
  await type(page, 'one'); await expect(page.locator('[data-el="list"]')).toHaveAttribute('aria-busy', 'true');
  await run(page, 'doors.one.ok()'); await expect(rows(page)).toHaveText(['one']);
  await type(page, 'two'); await type(page, 'three'); await expect(rows(page)).toHaveText(['one']);
  await run(page, 'doors.three.ok()'); await run(page, 'doors.two.ok()'); await page.waitForTimeout(30);
  await expect(rows(page)).toHaveText(['three']);
  await type(page, 'four'); await run(page, 'doors.four.no()'); await expect(line(page)).toHaveText('It did not load. Try again.');
  await page.keyboard.press('Enter'); await run(page, 'doors.four.ok()'); await expect(rows(page)).toHaveText(['four']);
});
test('the app can keep the list, show other words itself, and refuse a row; a dialog round it closes with the second Escape', async ({ page }) => {
  await open(page, 'find-all', { before: '<dialog id="d"></dialog>' });
  await run(page, "document.getElementById('d').append(part.parentElement); document.getElementById('d').showModal(); $el('input').focus()");
  await run(page, "lib.seek(part, 'iris')"); await expect(rows(page)).toHaveCount(4); expect(await told(page)).toEqual([]);
  await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeVisible(); await expect(field(page)).toHaveValue('');
  await run(page, "window.keep = e => e.preventDefault(); part.addEventListener('partchange', keep)");
  await type(page, 'rose'); await expect(rows(page)).toHaveCount(0);
  await run(page, "lib.seek(part, 'iris')"); await rows(page).first().click(); expect(await rows(page).first().getAttribute('aria-current')).toBeNull();
  await run(page, "part.removeEventListener('partchange', keep)"); await field(page).fill(''); await field(page).focus(); await page.waitForTimeout(170);
  await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeHidden();
});
test('a word that a phone writes as not finished is looked for too, and keys of such a keyboard are not ours', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test write as such a keyboard does');
  await open(page, 'find-all'); await field(page).focus();
  const keys = await page.context().newCDPSession(page);
  await keys.send('Input.imeSetComposition', { text: 'iris', selectionStart: 4, selectionEnd: 4 });
  await expect(rows(page)).toHaveCount(4);
  await run(page, "$el('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }))");
  await expect(field(page)).toHaveValue('iris');
});
test('at 320 px and with long words nothing is wider than the page, and each target has 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await open(page, 'find-all', { data: `{ examples: ['${long}'], filters: [{ id: 'k', name: '${long}', choices: [{ id: 'a', name: '${long}' }] }], find: () => ({ groups: [{ id: 'g', name: '${long}', total: 90, rows: [{ id: 1, title: '${long}', place: '${long}' }] }], lost: ['${long}'] }) }` });
  await page.locator('[data-filters] summary').click();
  for (const text of ['', 'x']) {
    await type(page, text);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.locator('[data-part="find-all"] *').evaluateAll(all => all.filter(e => e.checkVisibility() && !e.matches('[data-el="count"]') && e.getBoundingClientRect().right > 320.5).map(e => e.outerHTML.slice(0, 80)))).toEqual([]);
    expect(await page.locator('[data-part="find-all"] :is(button, summary, input)').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
  }
});
