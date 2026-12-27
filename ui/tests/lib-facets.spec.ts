// The full filter of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, and its time with 300 cards and 8 groups.
import { expect, test, type Page } from '@playwright/test';
import { CAP, NORMAL, fixedWork } from './swap-judge';
import { focused, GROUPS, ITEMS, open, run, told } from './tasks-page';
import { drawnAfter } from './drawn';

const WIDE = { width: 1000, height: 800 }, PHONE = { width: 390, height: 844 };
const item = (page: Page, group: string, value: string) => page.locator(`[data-group="${group}"] [data-el="item"][value="${value}"]`);
const counts = (page: Page, group: string) => page.locator(`[data-group="${group}"] [data-el="item"]`).evaluateAll(all => all.map(b => b.textContent).join(' '));
const line = (page: Page) => page.locator('[data-el="left"]'), chips = (page: Page) => page.locator('[data-off]').evaluateAll(all => all.map(b => b.getAttribute('aria-label')));
const ids = (page: Page) => run(page, 'lib.ids(part).join()');
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('several groups at once: the counts say what is left with each choice, one of a group is enough, in a group with `every` all are needed; one event with the whole state', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await open(page, 'facets', { shadow });
    expect([await counts(page, 'level'), await counts(page, 'place'), await counts(page, 'needs')]).toEqual(['Easy3 Medium3 Hard1', 'Any6 Kitchen4 Workshop2 Garden0', 'Water3 Fire3']);
    await expect(line(page)).toHaveText('6 of 6');
    await item(page, 'place', 'kitchen').click();
    expect([await counts(page, 'level'), await counts(page, 'place'), await counts(page, 'needs')]).toEqual(['Easy2 Medium2 Hard1', 'Any6 Kitchen4 Workshop2 Garden0', 'Water3 Fire2']);
    await item(page, 'level', 'easy').click(); await item(page, 'level', 'hard').click();
    expect(await ids(page)).toBe('1,5,6');
    expect([await counts(page, 'level'), await counts(page, 'needs'), await counts(page, 'place')], 'a thing that two groups send away is in no count').toEqual(['Easy2 Medium2 Hard1', 'Water2 Fire2', 'Any4 Kitchen3 Workshop1 Garden0']);
    await item(page, 'needs', 'water').click(); await item(page, 'needs', 'fire').click();
    expect(await ids(page)).toBe('1');
    await expect(line(page)).toHaveText('1 of 6');
    const all = await told(page);
    expect(all.length).toBe(5);
    expect(all[2]).toEqual({ phase: 'change', state: { level: ['easy', 'hard'], place: ['kitchen'] }, left: 3, ids: [1, 5, 6], group: 'level', choice: 'hard', on: true, by: 'hand' });
    await item(page, 'place', '').click();
    expect((await told(page)).at(-1)).toMatchObject({ state: { level: ['easy', 'hard'], needs: ['water', 'fire'] }, group: 'place', choice: null, on: false });
  });
  test('a choice that leads to nothing says so and does nothing; one that is on can always go', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await open(page, 'facets', { shadow });
    await expect(item(page, 'place', 'garden')).toHaveAttribute('aria-disabled', 'true');
    await expect(item(page, 'place', 'garden')).toHaveAttribute('aria-label', 'Garden, nothing left with it');
    await item(page, 'place', 'garden').click({ force: true });
    expect(await told(page)).toEqual([]);
    await run(page, "lib.choose(part, { place: 'garden', level: ['easy'] })");
    await expect(line(page)).toHaveText('Nothing fits. Take one of these away.');
    await expect(item(page, 'place', 'garden')).toHaveAttribute('aria-checked', 'true');
    expect(await item(page, 'place', 'garden').getAttribute('aria-disabled')).toBeNull();
    await expect(item(page, 'level', 'easy')).toHaveAttribute('aria-pressed', 'true');
    await item(page, 'level', 'easy').click();
    expect(await told(page)).toHaveLength(1);
  });
  test('what is on stands as chips: a tap takes one away and the focus goes to the next; "clear all" takes all away', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await open(page, 'facets', { shadow });
    await expect(page.locator('[data-el="chips"]')).toBeHidden();
    await item(page, 'level', 'medium').click(); await item(page, 'level', 'easy').click(); await item(page, 'needs', 'water').click();
    expect(await chips(page), 'in the order of the groups').toEqual(['Take away Level: Easy', 'Take away Level: Medium', 'Take away Needs: Water']);
    await page.getByRole('button', { name: 'Take away Level: Easy' }).focus();
    await page.keyboard.press('Enter');
    expect(await focused(page)).toBe('Take away Level: Medium');
    await expect(item(page, 'level', 'easy')).toHaveAttribute('aria-pressed', 'false');
    expect((await told(page)).at(-1)).toMatchObject({ state: { level: ['medium'], needs: ['water'] }, group: 'level', choice: 'easy', on: false, by: 'key' });
    await page.locator('[data-el="chips"] [data-clear]').click();
    expect((await told(page)).at(-1)).toMatchObject({ state: {}, group: null, left: 6 });
    await expect(page.locator('[data-el="chips"]')).toBeHidden();
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0);
    expect(await focused(page)).toContain('Level');
  });
  test('on a phone the groups are in a sheet that says how many are left; wide they stand beside the list, with the same elements and the same state', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, 'facets', { shadow });
    const opener = page.locator('[data-el="opener"]'), sheet = page.locator('dialog');
    await expect(item(page, 'level', 'easy')).toBeHidden();
    await opener.click();
    await expect(sheet).toBeVisible();
    await item(page, 'level', 'easy').click();
    await expect(page.locator('[data-el="close"]')).toHaveText('Show 3');
    await item(page, 'needs', 'fire').click();
    await expect(page.locator('[data-el="close"]')).toHaveText('Show 1');
    await page.locator('[data-el="close"]').click();
    await expect(sheet).toBeHidden();
    await expect(opener).toHaveAttribute('aria-label', 'Filter, 2 on');
    expect(await focused(page)).toBe('Filter, 2 on');
    expect(await chips(page)).toEqual(['Take away Level: Easy', 'Take away Needs: Fire']);
    await opener.click();
    await page.setViewportSize(WIDE);
    await expect(sheet).toBeHidden(); await expect(opener).toBeHidden();
    await expect(item(page, 'level', 'easy')).toBeVisible();
    await expect(item(page, 'level', 'easy')).toHaveAttribute('aria-pressed', 'true');
    await page.setViewportSize(PHONE);
    await expect(item(page, 'level', 'easy')).toBeHidden();
    await opener.click();
    await sheet.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.locator('[data-el="close"]')).toHaveText('Show 6');
    expect(await focused(page), 'the button that is off now had the focus').toContain('Level');
    expect((await told(page)).every((t: any) => t.phase === 'change'), 'one kind of event').toBe(true);
  });
  test('a search is a group: it waits for the end of a word, needs all words, and knows no accents and no capitals; Enter shows the list', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, 'facets', { shadow });
    await page.locator('[data-el="opener"]').click();
    await page.locator('input').pressSequentially('BEANS puree', { delay: 10 });
    await expect(page.locator('[data-el="close"]')).toHaveText('Show 1');
    expect((await told(page)).length, 'one event for the word, not one for each letter').toBeLessThanOrEqual(2);
    expect(await ids(page)).toBe('1');
    await page.keyboard.press('Enter');
    await expect(page.locator('dialog')).toBeHidden();
    expect(await chips(page)).toEqual(['Take away Search: “BEANS puree”']);
    await page.locator('[data-off]').click();
    await expect(page.locator('input')).toHaveValue('');
    await expect(line(page)).toHaveText('6 of 6');
  });
});

test('with keys: the arrows choose in a group that takes one and step over what leads to nothing; in a group of many each choice is a stop', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets');
  await item(page, 'place', '').focus();
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  expect((await told(page)).map((t: any) => t.state.place?.[0] ?? null)).toEqual(['kitchen', 'workshop', null]);
  await item(page, 'level', 'easy').focus();
  await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.keyboard.press('Space');
  expect((await told(page)).at(-1)).toMatchObject({ state: { level: ['easy', 'medium'] }, by: 'key' });
});
test('the state goes into an address and back; what the groups do not have is left away', async ({ page }) => {
  await open(page, 'facets');
  const to = (text: string) => run(page, `lib.read(DATA.groups, ${JSON.stringify(text)})`);
  await run(page, "lib.choose(part, { needs: ['fire', 'water'], level: 'easy', q: ' beans & co ' })");
  const words = await run(page, 'lib.write(lib.state(part))');
  expect(words).toBe('level=easy&needs=water&needs=fire&q=beans+%26+co');
  expect(await to(`?${words}`)).toEqual({ level: ['easy'], needs: ['water', 'fire'], q: 'beans & co' });
  expect(await to('#level=easy&level=easy&level=toString&place=kitchen&place=garden&x=1&__proto__=2')).toEqual({ level: ['easy'], place: ['kitchen'] });
  await run(page, "lib.state(part).level.push('hard')");
  expect(await run(page, 'lib.state(part).level'), 'the app has a copy').toEqual(['easy']);
  expect(await told(page)).toEqual([]);
});
test('an app that counts itself: until it says how many, the line says that it counts; with the number in the listener there is no wait; the app can refuse', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets', { data: { groups: GROUPS, left: 9000, all: 9000, counts: { level: { easy: 4000, medium: 5000, hard: 0 } } } });
  await expect(line(page)).toHaveText('9,000 of 9,000');
  await expect(item(page, 'level', 'hard')).toHaveAttribute('aria-disabled', 'true');
  await item(page, 'level', 'easy').click();
  await expect(line(page)).toHaveAttribute('aria-busy', 'true'); await expect(line(page)).toHaveText('Counting');
  await run(page, 'lib.count(part, { left: 4000, all: 9000, counts: { level: { easy: 4000 } } })');
  await expect(line(page)).toHaveText('4,000 of 9,000'); expect(await line(page).getAttribute('aria-busy')).toBeNull();
  await run(page, "part.addEventListener('partchange', () => lib.count(part, { left: 7, all: 9000 }), { once: true })");
  await item(page, 'needs', 'fire').click();
  await expect(line(page)).toHaveText('7 of 9,000');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
  await item(page, 'needs', 'water').click();
  await expect(item(page, 'needs', 'water')).toHaveAttribute('aria-pressed', 'false');
  await expect(line(page)).toHaveText('7 of 9,000');
  await page.locator('input').fill('x'); await expect(page.locator('input'), 'a refused word goes').toHaveValue('');
});
test('the words are those of the app, with the plural of its language', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets', { data: { groups: GROUPS, items: ITEMS, words: { lang: 'pt-PT', left: { one: '{n} receita', other: '{n} receitas de {all}' }, any: 'Todos', clear: 'Limpar tudo' } } });
  await expect(line(page)).toHaveText('6 receitas de 6');
  await item(page, 'level', 'hard').click();
  await expect(line(page)).toHaveText('1 receita');
  await expect(page.locator('[data-el="chips"] [data-clear]')).toHaveText('Limpar tudo');
});
test('at 320 px and with long words nothing is wider than the sheet, and each target has 44 px or more', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await open(page, 'facets', { data: { groups: GROUPS.map(g => ({ ...g, name: `${g.name} ${long}`, choices: g.choices?.map(c => ({ ...c, name: c.name + long })) })), items: ITEMS, state: { level: ['easy'] } } });
  await page.locator('[data-el="opener"]').click();
  for (let round = 0; round < 2; round++) {
    expect(await page.locator('[data-part="facets"] :is(span, p, b, button, label)').evaluateAll(all => all.filter(e => e.checkVisibility() && !e.matches('[data-picked], [data-el="told"]') && (e.getBoundingClientRect().right > 320.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')).map(e => e.outerHTML.slice(0, 90)))).toEqual([]);
    expect(await page.locator('summary, input, button').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
    if (!round) await page.locator('[data-el="close"]').click();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

const LIMIT = 200; // ms from the finger to the new list, on a processor six times slower
// Three rounds, the middle one of each tap counts, and in Chromium the runner is measured too: as in lib-glossary.spec.ts. WebKit has no brake: there it is the plain time of the machine.
test(`300 cards and 8 groups on a phone, CPU 6x: from a tap to the new list under ${LIMIT} ms`, async ({ page, browserName }) => {
  await page.setViewportSize(PHONE);
  const names = ['Kind', 'Level', 'Time', 'Place', 'People', 'Season', 'Tools', 'Tags'], groups = names.map((name, g) => ({ id: name.toLowerCase(), name, choices: Array.from({ length: 4 + g }, (_, i) => ({ id: `${i}`, name: `${name} ${i + 1}` })) }));
  const tasks = Array.from({ length: 300 }, (_, i) => ({ id: i, name: `Task ${i + 1} with a name of some words`, length: `${5 + i % 50} min`, level: 1 + i % 3, tags: [`Tag ${i % 7}`, `Tag ${i % 11}`], text: 'What it is for.', steps: ['One.', 'Two.', 'Three.', 'Four.', 'Five.'], roles: [{ name: 'Lead', does: 'Calls.', at: 1 + i % 5 }, { name: 'Second', does: 'Holds.', at: 1 + i % 4 }] }));
  const items = tasks.map((t, i) => ({ id: t.id, text: t.name, in: Object.fromEntries(groups.map((g, k) => [g.id, k === 7 ? [`${i % 11}`, `${i % 5}`] : `${(i * (k + 3) + (i >> 3)) % (4 + k)}`])) }));
  await open(page, 'facets', { data: { groups, items }, script: `const list = document.createElement('div'); list.dataset.part = list.dataset.el = 'task-cards'; list.innerHTML = '<ul data-el="cards"></ul>'; part.querySelector('[data-el="results"]').append(list);
    cards.fill(list, { tasks: ${JSON.stringify(tasks)}, levels: ['a', 'b', 'c'], scale: ['1', '2', '3', '4', '5'] }); window.times = [];
    part.addEventListener('partchange', e => { if (e.detail.phase !== 'change') return; const from = window.event?.timeStamp || performance.now(); cards.show(list, e.detail.ids); requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => times.push(performance.now() - from); c.port2.postMessage(0); }); });` });
  await expect(page.locator('[data-card]')).toHaveCount(300);
  const brake = browserName === 'chromium';
  if (brake) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const before = brake ? await fixedWork(page) : 0;
  await page.locator('[data-el="opener"]').click();
  for (let round = 1; round <= 3; round++) {
    for (const [group, value] of [['kind', '0'], ['kind', '1'], ['level', '2'], ['level', '1'], ['time', '3'], ['time', '3'], ['level', '1'], ['level', '2']]) { const n = (await run(page, 'times.length')); await item(page, group, value).click(); await expect.poll(() => run(page, 'times.length')).toBe(n + 1); }
    await page.locator('dialog').getByRole('button', { name: 'Clear all' }).click();
    await expect.poll(() => run(page, 'times.length')).toBe(9 * round);
  }
  const all: number[] = await run(page, 'times');
  expect(await page.locator('[data-card]:not([hidden])').count()).toBe(300);
  await page.locator('[data-el="close"]').click();
  const by = brake ? Math.min(CAP, Math.max(1, (before + await fixedWork(page)) / 2 / NORMAL)) : 1, times = Array.from({ length: 9 }, (_, i) => [all[i], all[i + 9], all[i + 18]].sort((a, b) => a - b)[1] / by), sorted = [...times].sort((a, b) => a - b);
  console.log(`300 cards, 8 groups, ${brake ? `CPU 6x, the runner ${by.toFixed(2)}x slower than normal` : 'no brake on the processor'}, ms from the tap to the new list, corrected, the middle of three: ${times.map(t => Math.round(t)).join(', ')}; the middle ${Math.round(sorted[4])}; as measured: ${all.map(t => Math.round(t)).join(' ')}`);
  expect(sorted[4]).toBeLessThan(LIMIT);
  expect(sorted[8]).toBeLessThan(2 * LIMIT);
  expect(all.slice(0, 9).sort((a, b) => a - b)[4] / by, 'the first round').toBeLessThan(2 * LIMIT);
});

test('the change from sheet to side comes in the frame after the size is told, so no browser says "ResizeObserver loop"; at the start it is there at once', async ({ page }) => {
  await page.addInitScript(() => { const Own = ResizeObserver, wide = () => document.querySelectorAll('[data-wide]').length; (window as any).inside = 0; (window as any).calls = 0; window.ResizeObserver = class extends Own { constructor(call: ResizeObserverCallback) { super((...all) => { const was = wide(); call(...all); (window as any).calls++; if (wide() !== was) (window as any).inside++; }); } }; });
  await page.setViewportSize(PHONE);
  await open(page, 'facets');
  for (const size of [WIDE, PHONE, WIDE]) { await page.setViewportSize(size); await expect(page.locator('[data-part="facets"][data-wide]')).toHaveCount(+(size === WIDE)); }
  expect(await page.evaluate(() => [(window as any).calls > 2, (window as any).inside])).toEqual([true, 0]);
  await page.setViewportSize(WIDE);
  await open(page, 'facets', { script: 'queueMicrotask(() => { window.first = part.hasAttribute("data-wide"); });' });
  expect(await page.evaluate(() => (window as any).first)).toBe(true);
});

test('what a person writes is never lost: a tap right after a word takes the word with it in one event', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await page.clock.install();
  await open(page, 'facets');
  // the part waits 120 ms for the next letter, and on a slow machine the tap came later than that: so the clock of the page stands still, and goes on by 100 ms
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 60_000); // a jump, and no wait
  await page.locator('input').pressSequentially('beans', { delay: 5 });
  await page.clock.runFor(100);
  await item(page, 'level', 'easy').click();
  expect(await told(page)).toEqual([expect.objectContaining({ state: { level: ['easy'], q: 'beans' }, left: 1, group: 'level' })]);
  await expect(page.locator('input')).toHaveValue('beans');
  await page.clock.resume();
  await drawnAfter(page, 200);
  expect(await told(page), 'the word is not told a second time').toHaveLength(1);
});

// with the real clock: under page.clock the late count comes only when the typing is over
test('what a person writes is never lost: a late count of the app, in the middle of the typing, writes nothing in the field', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets', { data: { groups: GROUPS, left: 9, all: 9 }, script: "part.addEventListener('partchange', e => setTimeout(() => lib.count(part, { left: 5, all: 9, state: e.detail.state }), 150));" });
  await page.locator('input').pressSequentially('soup', { delay: 5 }); await drawnAfter(page, 160);
  await page.locator('input').pressSequentially(' with bread', { delay: 25 });
  await expect(page.locator('input')).toHaveValue('soup with bread');
  await expect.poll(async () => (await told(page)).at(-1).state).toEqual({ q: 'soup with bread' });
  await expect(line(page)).toHaveText('5 of 9');
  await expect(page.locator('input')).toHaveValue('soup with bread');
});
test('a word that a phone writes as not finished yet is searched too', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test write as such a keyboard does');
  await page.setViewportSize(WIDE);
  await open(page, 'facets');
  await page.locator('input').focus();
  const keys = await page.context().newCDPSession(page);
  await keys.send('Input.imeSetComposition', { text: 'bean', selectionStart: 4, selectionEnd: 4 });
  await expect(line(page)).toHaveText('2 of 6');
  await keys.send('Input.insertText', { text: 'beans' });
  await expect(page.locator('input')).toHaveValue('beans');
  await item(page, 'level', 'easy').click();
  await expect(page.locator('input')).toHaveValue('beans');
  await expect(line(page)).toHaveText('1 of 6');
});
test('an app that counts itself: the old counts are not used for the new state, and an answer that comes too late is left away', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await open(page, 'facets', { data: { groups: GROUPS, left: 10, all: 10, counts: { level: { easy: 5, medium: 5, hard: 0 } } } });
  await page.locator('[data-el="opener"]').click();
  await item(page, 'level', 'easy').click();
  expect(await item(page, 'level', 'hard').getAttribute('aria-disabled'), 'nobody knows yet').toBeNull();
  await item(page, 'level', 'medium').click();
  await run(page, "lib.count(part, { left: 3, all: 10, state: { level: ['easy', 'medium'] } })");
  await run(page, "lib.count(part, { left: 8, all: 10, state: { level: ['easy'] } })");
  await expect(line(page)).toHaveText('3 of 10');
  await expect(page.locator('dialog [role="status"]'), 'the sheet hides the line from a screen reader').toHaveText('3 of 10');
  await run(page, "lib.choose(part, { level: ['hard'] })");
  await expect(line(page)).toHaveText('Counting');
  await page.locator('input').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('dialog'), 'Enter shows the list, also while the app counts').toBeHidden();
});
test('a listener that brings other data or another state: that one wins, the tap is not lost, and the focus stays', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets');
  await run(page, "part.addEventListener('partchange', () => lib.fill(part, { ...DATA, words: { clear: 'Away' } }), { once: true })");
  await item(page, 'level', 'easy').click();
  await expect(line(page)).toHaveText('3 of 6'); await expect(item(page, 'level', 'easy')).toBeFocused();
  await run(page, "part.addEventListener('partchange', () => lib.choose(part, { place: 'garden' }), { once: true })");
  await item(page, 'level', 'medium').click();
  expect(await run(page, 'lib.state(part)')).toEqual({ place: ['garden'] });
});
test('task cards with their own data stand in the results, and ids are numbers, or have a line in them', async ({ page }) => {
  await page.setViewportSize(WIDE);
  const odd = [{ id: 7, name: 'A', choices: [{ id: 1, name: 'one' }, { id: 'a\nb', name: 'two' }] }];
  await open(page, 'facets', { data: { groups: odd, items: [{ id: 'x', in: { 7: [1, 1] } }, { id: 'y', in: { 7: 'a\nb' } }] }, script: `const list = document.createElement('div'); list.dataset.part = 'task-cards'; list.innerHTML = '<ul data-el="cards"></ul><script type="application/json" data-el="data">{ "tasks": [{ "id": 1, "name": "Soup" }] }<\\/script>'; part.querySelector('[data-el="results"]').append(list);` });
  await expect(page.locator('[data-card]')).toHaveCount(1);
  expect(await counts(page, '7'), 'a value two times counts one time').toBe('one1 two1');
  await page.locator('[data-el="item"]').nth(1).click();
  await page.locator('[data-off]').click();
  expect((await told(page)).map((t: any) => t.state)).toEqual([{ 7: ['a\nb'] }, {}]);
  await run(page, 'lib.fill(part, { groups: DATA.groups, items: [], state: {} })');
  await expect(line(page)).toHaveText('There is nothing here');
});
test('an arrow after a tap is told as a key; a sheet that goes because the place gets wide leaves the focus in the groups', async ({ page }) => {
  await page.setViewportSize(WIDE);
  await open(page, 'facets');
  await item(page, 'place', 'kitchen').click(); await page.keyboard.press('ArrowRight');
  expect((await told(page)).map((t: any) => t.by)).toEqual(['hand', 'key']);
  await page.setViewportSize(PHONE);
  await page.locator('[data-el="opener"]').click(); await page.locator('[data-el="close"]').focus();
  await page.setViewportSize(WIDE);
  await expect.poll(() => focused(page)).toContain('Level');
});
