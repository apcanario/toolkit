// The glossary of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, and its time with 500 terms.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, run, TERMS, told } from './book-page';
import { CAP, NORMAL, fixedWork } from './swap-judge';
import { drawnAfter } from './drawn';

const PHONE = { width: 390, height: 844 }, WIDE = { width: 1000, height: 700 }, BOX = 'height: 420px';
const search = (page: Page) => page.locator('[data-el="search"]'), left = (page: Page) => page.locator('[data-el="left"]');
const shown = (page: Page) => page.locator('[data-term]').evaluateAll(all => all.filter(e => e.checkVisibility()).map(e => (e as HTMLElement).dataset.term));
const to = (page: Page, id: string) => page.locator(`[data-to="${id}"]`), current = (page: Page) => page.locator('[data-to][aria-current]').evaluateAll(all => all.map(b => (b as HTMLElement).dataset.to).join());
/** How far an element is under the line where a person reads: the foot of the head, or the top of the list. */
const under = (page: Page, selector: string) => page.evaluate(s => { const r = (window as any).root, list = r.querySelector('[data-el="list"]'), head = r.querySelector('[data-el="head"]').getBoundingClientRect(), el = r.querySelector(s).getBoundingClientRect(); return Math.round(el.top - (list.scrollHeight > list.clientHeight + 1 ? list.getBoundingClientRect().top : head.right > list.getBoundingClientRect().left + 1 ? head.bottom : Math.max(0, head.top))); }, selector);
let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); await page.setViewportSize(PHONE); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a term, its reading and its meaning, in the groups of the app; each has its own language', async ({ page }) => {
    await open(page, 'glossary', { shadow, box: BOX });
    await expect(left(page)).toHaveText('18 terms');
    expect(await page.locator('[data-heading]').allTextContents()).toEqual(['Saws', 'Planes', 'Joints']);
    const first = page.locator('[data-term="ryoba"]');
    await expect(first.locator('dt')).toHaveText('両刃鋸'); await expect(first.locator('dt > span')).toHaveAttribute('lang', 'ja');
    await expect(first.locator('[data-reading]')).toHaveAttribute('lang', 'ja-Latn');
    await expect(first.locator('[data-meaning]')).toHaveText('Saw with teeth on both sides');
    expect(await page.locator('[data-to]').allTextContents()).toEqual(['Saws2', 'Planes6', 'Joints10']);
    await expect(page.getByRole('radio', { name: 'Groups' })).toBeChecked();
  });
  for (const [name, box] of [['a box that scrolls', BOX], ['a page that scrolls', '']] as const) test(`in ${name}: a tap on a group goes to its name and hides nothing; the strip says where one reads, also after a scroll by hand; the last group, which is short, comes to the top too, and its empty room goes when one scrolls away`, async ({ page }) => {
    await open(page, 'glossary', { shadow, box, data: { ...TERMS, groups: [TERMS.groups[1], TERMS.groups[2], TERMS.groups[0]] } });
    expect(await current(page)).toBe('plane');
    await to(page, 'joint').click();
    expect(Math.abs(await under(page, '[data-section="joint"]'))).toBeLessThanOrEqual(2);
    expect(await current(page)).toBe('joint');
    expect((await shown(page)).length).toBe(18);
    expect(await focused(page), 'what one reads next begins at the name').toBe('Joints');
    await to(page, 'saw').click();
    expect(await current(page)).toBe('saw');
    expect(Math.abs(await under(page, '[data-section="saw"]'))).toBeLessThanOrEqual(2);
    await page.evaluate(() => { const list = (window as any).root.querySelector('[data-el="list"]'); (list.scrollHeight > list.clientHeight + 1 ? list : document.scrollingElement!).scrollTop = 0; });
    await expect.poll(() => current(page)).toBe('plane');
    expect(await page.locator('[data-el="list"]').evaluate(l => (l as HTMLElement).style.getPropertyValue('--finder-room'))).toBe('');
    expect((await told(page)).map(t => t.phase + t.to)).toEqual(['gojoint', 'gosaw']);
  });
  test('a search hides what does not fit, marks what does, says how many, and turns off the groups with nothing; the cross gives all back', async ({ page }) => {
    await open(page, 'glossary', { shadow, box: BOX });
    await to(page, 'joint').click();
    await search(page).fill('SAW stiff');
    await expect(left(page)).toHaveText('1 of 18 terms');
    expect(await shown(page)).toEqual(['dozuki']);
    expect(await page.locator('mark').allTextContents()).toEqual(['Saw', 'stiff']);
    await expect(to(page, 'joint')).toHaveAttribute('aria-disabled', 'true'); await expect(to(page, 'joint')).toHaveAttribute('aria-label', 'Joints, 0');
    expect(await current(page)).toBe('saw');
    expect((await told(page)).at(-1)).toEqual({ phase: 'find', text: 'SAW stiff', left: 1, ids: ['dozuki'] });
    await to(page, 'joint').click({ force: true });
    expect((await told(page)).at(-1).phase).toBe('find');
    await page.getByRole('button', { name: 'Empty the search' }).click();
    await expect(left(page)).toHaveText('18 terms');
    await expect(page.locator('mark')).toHaveCount(0); expect(await focused(page)).toBe('Term or meaning');
    await expect(page.getByRole('button', { name: 'Empty the search' })).toBeHidden();
  });
  test('nothing found is said, with a way back to all', async ({ page }) => {
    await open(page, 'glossary', { shadow, box: BOX });
    await search(page).fill('xyz');
    await expect(left(page)).toHaveText('Nothing for “xyz”'); await expect(left(page)).toHaveAttribute('role', 'status');
    await expect(page.locator('[data-hint]')).toBeVisible();
    await page.getByRole('button', { name: 'Show all 18 terms' }).click();
    await expect(left(page)).toHaveText('18 terms'); expect((await shown(page)).length).toBe(18); expect(await focused(page)).toBe('Term or meaning');
  });
  test('from A to Z: the same terms under their letters, those with a reading under the letter of the reading; what a person reads stays where it is', async ({ page }) => {
    await open(page, 'glossary', { shadow, box: BOX });
    await page.evaluate(() => { const r = (window as any).root, list = r.querySelector('[data-el="list"]'), el = r.querySelector('[data-term="t3"]'); list.scrollTop += el.getBoundingClientRect().top - list.getBoundingClientRect().top - 30; });
    const was = await under(page, '[data-term="t3"]');
    await page.getByRole('radio', { name: 'A to Z' }).click();
    expect(await page.locator('[data-heading]').allTextContents()).toEqual(['B', 'C', 'D', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'R', 'T']);
    expect(await page.locator('[data-section="D"] [data-term]').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.term))).toEqual(['t2', 'dozuki']);
    expect(Math.abs(await under(page, '[data-term="t3"]') - was)).toBeLessThanOrEqual(2);
    expect(await focused(page)).toBe('A to Z'); expect((await told(page)).at(-1)).toEqual({ phase: 'by', by: 'letter' });
    await to(page, 'K').click(); expect(await focused(page)).toBe('K');
  });
});

test('a word is found without its accents, with a hyphen, with a space too few, in any order, and by one more word of the app', async ({ page }) => {
  await open(page, 'glossary', { box: BOX });
  for (const [text, ids, marks] of [['ryoba', ['ryoba'], ['Ryōba']], ['dozuki-nokogiri', ['dozuki'], ['Dōzuki', 'nokogiri']], ['ryobanoko', ['ryoba'], ['Ryōba noko']], ['back stiff', ['dozuki'], ['stiff', 'back']], ['backsaw', ['dozuki'], []], ['鋸', ['ryoba', 'dozuki'], ['鋸', '鋸']]] as const) {
    await search(page).fill(text);
    await expect.poll(() => shown(page), { message: text }).toEqual(ids);
    await expect.poll(() => page.locator('[data-term]:not([hidden]) mark').allTextContents(), { message: text }).toEqual(marks);
  }
});
test('an accent that is a letter of its own is in the mark, and the words of a person are never markup', async ({ page }) => {
  await open(page, 'glossary', { box: BOX, data: { terms: [{ id: 'a', term: 'Cafe\u0301 au lait', meaning: '<b>not bold</b> & fine' }] } });
  await search(page).fill('cafe');
  await expect(page.locator('mark')).toHaveText('Cafe\u0301');
  await search(page).fill('<b>');
  await expect(page.locator('[data-meaning]')).toHaveText('<b>not bold</b> & fine'); await expect(page.locator('b')).toHaveCount(0);
});
test('with keys: the strip is one stop, arrows go over what is off, Enter goes there; the first Escape empties the field, the second one is for what is round the part', async ({ page }) => {
  await open(page, 'glossary', { box: BOX, script: "document.addEventListener('keydown', e => { if (e.key === 'Escape') window.out = true; });" });
  await search(page).fill('plane'); await expect(left(page)).toHaveText('1 of 18 terms');
  await search(page).press('Escape');
  await expect(left(page)).toHaveText('18 terms'); expect(await run(page, 'window.out')).toBeUndefined();
  await search(page).press('Escape'); expect(await run(page, 'window.out')).toBe(true);
  await page.keyboard.press('Tab'); expect(await focused(page)).toBe('Groups');
  await page.keyboard.press('Tab'); expect(await focused(page)).toBe('Saws, 2');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Joints, 10');
  await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Saws, 2');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter');
  expect(await focused(page)).toBe('Joints'); expect(await current(page)).toBe('joint');
  await search(page).fill('kanna'); await expect(left(page)).toHaveText('1 of 18 terms');
  await to(page, 'plane').focus(); await page.keyboard.press('End'); expect(await focused(page), 'the two others are off').toBe('Planes, 1');
});
test('the app: it can refuse, it shows a term that a search hides, and new data in another language keep the search, the order and the place', async ({ page }) => {
  await open(page, 'glossary', { box: BOX });
  await search(page).fill('plane'); await expect(left(page)).toHaveText('1 of 18 terms');
  expect(await run(page, "lib.show(part, 't9')")).toBe(true);
  await expect(left(page)).toHaveText('18 terms'); expect(await under(page, '[data-term="t9"]')).toBeGreaterThan(20); expect(await focused(page)).toContain('Haunch');
  expect(await run(page, "lib.show(part, 'no')")).toBe(false);
  const was = await under(page, '[data-term="t9"]');
  await run(page, "lib.fill(part, { ...DATA, lang: 'pt', groups: DATA.groups.map(g => ({ ...g, name: g.name + ' PT' })), terms: DATA.terms.map(t => ({ ...t, meaning: 'Uma palavra. '.repeat(1 + t.id.length * 4) })), words: { left: { one: '{n} termo', other: '{n} termos' }, group: 'Grupos' } })");
  expect(Math.abs(await under(page, '[data-term="t9"]') - was)).toBeLessThanOrEqual(2);
  await expect(left(page)).toHaveText('18 termos'); await expect(page.getByRole('radio', { name: 'Grupos' })).toBeChecked(); expect(await run(page, 'part.lang')).toBe('pt');
  await search(page).fill('kanna'); await expect(left(page)).toHaveText('1 of 18 terms'); await run(page, 'lib.fill(part, DATA)'); await expect(left(page), 'the search counts for the new data').toHaveText('1 of 18 terms'); await expect(search(page)).toHaveValue('kanna'); await search(page).fill(''); await expect(left(page)).toHaveText('18 terms');
  await run(page, 'lib.fill(part, { ...DATA, words: { group: "Grupos" } })');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
  await search(page).fill('x'); await expect(search(page)).toHaveValue('');
  await page.getByRole('radio', { name: 'A to Z' }).click(); await expect(page.getByRole('radio', { name: 'Grupos' })).toBeChecked();
});
test('no groups: the letters are the strip and there is no choice of order; a sign that is no letter comes last; data that do not fit are named', async ({ page }) => {
  await open(page, 'glossary', { data: { terms: ['zeta', 'Ångström', 'alpha', '3D', 'Élan'].map(term => ({ term, meaning: 'm' })) } });
  await expect(page.locator('[data-el="order"]')).toBeHidden();
  expect(await page.locator('[data-heading]').allTextContents()).toEqual(['A', 'E', 'Z', '#']);
  for (const [data, say] of [["{ terms: [{ term: 'a' }, { term: 'a' }] }", 'two terms have the id "a"'], ["{ groups: [{ id: 'g', name: 'G' }], terms: [{ term: 'a', group: 'x' }] }", 'is in the group "x"']]) expect(await run(page, `(() => { try { lib.fill(part, ${data}); } catch (e) { return e.message; } })()`)).toContain(say);
});
test('in a page that keeps html still and scrolls its body: a tap on a group goes to its name, and the strip follows a scroll by hand', async ({ page }) => {
  await open(page, 'glossary', { css: 'html { height: 100%; overflow: hidden } body { height: 100%; overflow: auto }' });
  await to(page, 'joint').click();
  expect(Math.abs(await under(page, '[data-section="joint"]'))).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => [document.body.scrollTop > 100, document.documentElement.scrollTop])).toEqual([true, 0]);
  await page.evaluate(() => { document.body.scrollTop = 0; });
  await expect.poll(() => current(page)).toBe('saw');
});

test('at 320 px and with long words nothing is wider than the part, each target has 44 px or more; from 680 px the head stands beside the list and stays there', async ({ page }) => {
  const long = 'Donaudampfschifffahrtsgesellschaftskapitänsmütze';
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, 'glossary', { data: { ...TERMS, terms: TERMS.terms.map(t => ({ ...t, term: t.term + long, meaning: long + long })) } });
  await search(page).fill(long); await expect(page.locator('mark').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('button:visible, input').evaluateAll(all => all.map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
  await page.setViewportSize(WIDE);
  await open(page, 'glossary');
  await to(page, 'plane').click();
  const [head, list] = await Promise.all(['head', 'list'].map(n => page.locator(`[data-el="${n}"]`).boundingBox()));
  expect(head!.x + head!.width).toBeLessThanOrEqual(list!.x + 1); expect(head!.y).toBe(0);
  expect(Math.abs(await under(page, '[data-section="plane"]'))).toBeLessThanOrEqual(2);
});

test('300 terms: each has its words as soon as the data are there, and a term that the app shows stays at its place', async ({ page }) => {
  await open(page, 'glossary', { box: BOX });
  const [empty, at] = await run(page, `(() => { lib.fill(part, { terms: Array.from({ length: 300 }, (_, i) => ({ id: i, term: 'Term ' + i, reading: 'Reading ' + i, meaning: 'What it means, in more words than one line of a phone can hold' })) }); const empty = [...part.querySelectorAll('[data-word], [data-reading], [data-meaning]')].filter(e => !e.textContent).length; lib.show(part, 250); return [empty, part.querySelector('[data-term="250"]').getBoundingClientRect().top]; })()`);
  expect(empty).toBe(0);
  await drawnAfter(page, 400);
  expect(Math.abs(await page.locator('[data-term="250"]').evaluate(e => e.getBoundingClientRect().top) - at)).toBeLessThanOrEqual(1);
});

const LIMIT = 200; // ms from the last letter to the new list, on a processor six times slower, without the time that it waits for the next letter
// Each search is made in three rounds and the middle one counts: one stall of the machine is no search. The first round, with a cold page, has a limit of its own for its middle. In Chromium the runner is measured too, as for a swap (swap-judge.ts), and corrected by CAP at the most.
// WebKit has no brake: there it is the plain time of the machine. It finds work that grows with the list (443 ms on a runner, before the fix), and says nothing about a slow phone.
test(`500 terms on a phone, CPU 6x: a search shows its terms in under ${LIMIT} ms`, async ({ page, browserName }) => {
  const terms = Array.from({ length: 500 }, (_, i) => ({ id: i, term: `Term ${i} ${TERMS.terms[i % 18].term}`, reading: `Reading ${i * 7 % 500}`, meaning: 'What it means, in some words that a person reads', group: `g${i % 8}` }));
  await open(page, 'glossary', { box: 'height: 700px', data: { lang: 'en', groups: Array.from({ length: 8 }, (_, i) => ({ id: `g${i}`, name: `Group ${i}` })), terms } });
  const brake = browserName === 'chromium';
  if (brake) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const rest = () => drawnAfter(page, 600); // the marks that come later are not in the measure of the runner
  await rest();
  const before = brake ? await fixedWork(page) : 0;
  const rounds: number[][] = await page.evaluate(async () => {
    const input = part.querySelector<HTMLInputElement>('[data-el="search"]')!, all: number[][] = [];
    // Enter asks at once
    for (let round = 0; round < 3; round++) { const out: number[] = []; for (const text of ['term', 'reading 7', 'kerf', 'e', '', 'some words', 'saw', 'xyz', '']) { input.value = text; const from = performance.now(); input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); part.getBoundingClientRect(); await new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })); out.push(performance.now() - from); } all.push(out); }
    return all;
  });
  await rest();
  const by = brake ? Math.min(CAP, Math.max(1, (before + await fixedWork(page)) / 2 / NORMAL)) : 1, times = rounds[0].map((_, i) => rounds.map(r => r[i]).sort((a, b) => a - b)[1] / by), sorted = [...times].sort((a, b) => a - b);
  console.log(`500 terms, ${brake ? `CPU 6x, the runner ${by.toFixed(2)}x slower than normal` : 'no brake on the processor'}, ms to the new list, corrected, the middle of three: ${times.map(t => Math.round(t)).join(', ')}; as measured: ${rounds.map(r => r.map(t => Math.round(t)).join(' ')).join(' | ')}`);
  expect(sorted[4]).toBeLessThan(LIMIT);
  expect(sorted[8]).toBeLessThan(2 * LIMIT);
  expect([...rounds[0]].sort((a, b) => a - b)[4] / by, 'the first round').toBeLessThan(2 * LIMIT);
});
declare const part: HTMLElement;
