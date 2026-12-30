// Find-all of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, told } from './reading-page';
import { drawnAfter } from './drawn';

const field = (page: Page) => page.locator('[data-el="input"]'), rows = (page: Page) => page.locator('[data-el="row"]'), heads = (page: Page) => page.locator('[data-el="group"] > summary').evaluateAll(all => all.map(h => h.textContent)), line = (page: Page) => page.locator('[data-el="say"]'), said = (page: Page) => page.locator('[data-el="count"]');
const type = async (page: Page, text: string) => { await field(page).fill(text); await drawnAfter(page, 170); };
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
    await more.focus(); await drawnAfter(page, 0); const top = await list.evaluate(l => l.scrollTop); expect(top).toBeGreaterThan(500);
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
    await run(page, "part.parentElement.style.display = 'none'"); await drawnAfter(page, 50);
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
    await page.locator('[data-group="plants"] > summary').click(); await expect(page.locator('[data-group="plants"] [data-el="row"]')).toHaveCount(0);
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
  await expect(said(page)).toHaveAttribute('role', 'status'); await drawnAfter(page, 700); await run(page, 'heard.length = 0');
  for (const text of ['i', 'ir', 'iri', 'iris']) { await field(page).fill(text); await drawnAfter(page, 200); }
  await expect(rows(page)).toHaveCount(4); expect(await run(page, 'heard')).toEqual([]);
  await expect(said(page)).toHaveText('2 plants, 1 Letters, 1 Days'); await drawnAfter(page, 300);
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
  await run(page, "part.removeEventListener('partchange', keep)"); await field(page).fill(''); await field(page).focus(); await drawnAfter(page, 170);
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

const MANY = `(() => { window.asked = []; return { find(words, filters, limit) { asked.push(limit); const make = (id, n) => ({ id, name: id, total: n, rows: Array.from({ length: Math.min(n, limit) }, (_, i) => ({ id: id + i, title: id + ' ' + i })), ...id === 'c' && window.shut && { folded: true } }); return { groups: [make('a', 120), make('b', 40), make('c', 3)] }; } }; })()`;
const each = (page: Page) => page.locator('[data-el="group"]').evaluateAll(all => all.map(g => g.querySelectorAll('[data-el="row"]').length));
test('no group stands empty under a large one: each has its first rows at once, and more goes to them in their order', async ({ page }) => {
  await open(page, 'find-all', { data: MANY });
  await type(page, 'x');
  expect(await each(page)).toEqual([22, 5, 3]);
  await page.locator('[data-el="more"]').click(); expect(await each(page)).toEqual([52, 5, 3]);
  await expect(said(page), 'how many came, and not the counts again').toHaveText('30 more');
  for (const n of [90, 100]) { await page.locator('[data-el="more"]').click(); await expect(rows(page)).toHaveCount(n); }
  expect(await each(page)).toEqual([92, 5, 3]);
});
test('a group that is folded takes no place of the others, and has its rows when it opens; that says no counts', async ({ page }) => {
  await open(page, 'find-all', { data: MANY });
  await type(page, 'x');
  await page.locator('[data-group="a"] > summary').click(); expect(await each(page)).toEqual([0, 27, 3]);
  await expect(page.locator('[data-el="more"]')).toHaveText('13 more');
  await drawnAfter(page, 600); const was = await said(page).textContent();
  await page.locator('[data-group="a"] > summary').click(); expect(await each(page)).toEqual([22, 5, 3]);
  await drawnAfter(page, 600); expect(await said(page).textContent()).toBe(was);
  await rows(page).nth(3).click(); await page.locator('[data-group="a"] > summary').click(); await run(page, 'lib.back(part)');
  expect(await focused(page), 'the way back opens the group').toContain('a 3');
});
test('30 more that do not come: the rows, the scroll and the focus stay, the sentence stands beside the button, and a second tap brings them', async ({ page }) => {
  await open(page, 'find-all', { box: 'height: 420px', data: `(() => { const d = ${MANY}, find = d.find; d.find = (w, f, limit) => window.broken ? Promise.reject(new Error()) : find(w, f, limit); return d; })()` });
  await type(page, 'x');
  const more = page.locator('[data-el="more"]'), list = page.locator('[data-el="list"]');
  await run(page, 'window.broken = true'); await more.focus(); await drawnAfter(page, 0); const top = await list.evaluate(l => l.scrollTop);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-el="trouble"]')).toHaveText('It did not load. Try again.'); await expect(rows(page)).toHaveCount(30); await expect(more).toBeFocused(); expect(await list.evaluate(l => l.scrollTop)).toBe(top);
  await run(page, 'window.broken = false'); await page.keyboard.press('Enter');
  await expect(rows(page)).toHaveCount(60); await expect(page.locator('[data-el="trouble"]')).toBeEmpty();
});
test('the arrow down while an answer is on its way waits for it, and does not go to a row of older words', async ({ page }) => {
  await open(page, 'find-all', { data: "{ find(words) { return new Promise(ok => { (window.doors ??= {})[words] = () => ok({ groups: [{ id: 'g', name: 'G', total: 1, rows: [{ id: words, title: words }] }] }); }); } }" });
  await type(page, 'ab'); await run(page, 'doors.ab()'); await expect(rows(page)).toHaveText(['ab']);
  await field(page).fill('abd'); await field(page).focus(); await page.keyboard.press('ArrowDown');
  await expect(field(page)).toBeFocused();
  await run(page, 'doors.abd()'); await expect(rows(page).first()).toBeFocused(); expect(await focused(page)).toBe('abd');
});
test('new data while a row has the focus: it keeps it, also when a row over it went; one quote alone is nothing typed; an answer with nothing in it is no error', async ({ page }) => {
  await open(page, 'find-all');
  await type(page, 'iris'); await rows(page).nth(1).focus();
  await run(page, "lib.fill(part, { ...DATA, find: (...a) => { const got = DATA.find(...a); got.groups[0].rows.shift(); return got; } })");
  expect(await focused(page)).toContain('Yellow iris');
  await type(page, '"'); await expect(line(page)).toContainText('Type a word');
  await run(page, 'lib.fill(part, { find: () => ({}) })'); await type(page, 'x'); await expect(line(page)).toHaveText('Nothing here. Fewer words, or no filter, find more.');
  await run(page, 'lib.fill(part, { find: async () => null })'); await type(page, 'y'); await expect(line(page)).toHaveText('It did not load. Try again.'); expect(await page.locator('[data-el="list"]').getAttribute('aria-busy')).toBeNull();
  await run(page, "lib.fill(part, { find: () => ({ groups: [], lost: ['Letters'] }) })"); await type(page, 'z'); await expect(line(page)).toHaveText('Letters did not load. The rest has nothing.');
});
test('while the data loads a screen reader hears it one time, and then what was found', async ({ page }) => {
  await open(page, 'find-all', { empty: true, script: "window.heard = []; new MutationObserver(() => { const t = $('count').textContent; if (t) heard.push(t); }).observe($('count'), { childList: true, characterData: true, subtree: true });" });
  await run(page, 'lib.fill(part, { ...DATA, ready: 0.2 })'); await field(page).fill('iris');
  for (const n of [0.3, 0.5, 0.8]) { await drawnAfter(page, 600); await run(page, `lib.ready(part, ${n})`); }
  await run(page, 'lib.ready(part, 1)'); await expect(said(page)).toHaveText('2 plants, 1 Letters, 1 Days');
  expect(await run(page, 'heard')).toHaveLength(2);
});
test('the cross that empties the field is 44 px wide and has the ink of the words', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the browser has its own place for it elsewhere');
  await open(page, 'find-all');
  await field(page).evaluate(e => { e.style.cssText = 'border: 1px solid; padding: 0 12px; color: rgb(200, 0, 0)'; });
  await field(page).fill('iris');
  const box = (await field(page).boundingBox())!, clip = { x: box.x + box.width - 34, y: box.y + box.height / 2 - 10, width: 20, height: 20 };
  const png = (await page.screenshot({ clip })).toString('base64');
  const red = await page.evaluate(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const g = new OffscreenCanvas(i.width, i.height).getContext('2d')!; g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height).data; let red = 0, blue = 0; for (let k = 0; k < d.length; k += 4) { if (d[k] > 150 && d[k + 1] < 60 && d[k + 2] < 60) red++; if (d[k + 2] > d[k] + 60) blue++; } return { red, blue }; }, png);
  expect(red.red).toBeGreaterThan(25); expect(red.blue).toBe(0);
  await page.mouse.click(box.x + box.width - 41, box.y + box.height / 2);
  await expect(field(page)).toHaveValue('');
});
test('with the colours of the system (high contrast) the cross is still seen', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium has them here');
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page, 'find-all');
  await field(page).fill('iris');
  const shot = async () => { const b = (await field(page).boundingBox())!; return (await page.screenshot({ clip: { x: b.x + b.width - 50, y: b.y + 8, width: 44, height: b.height - 16 } })).toString('base64'); };
  const full = await shot(); await field(page).fill(''); expect(await shot()).not.toBe(full);
});
