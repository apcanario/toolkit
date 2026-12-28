// Comments on the bare markup: say, answer, change and take away; what the app hears, a write that takes time or fails, and where the focus is.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const HTML = `<button type="button" id="before">Before</button>${bare('comments').replace('data-el="comments"', 'data-el="comments" id="part"')}<button type="button" id="after">After</button>`;
/** window.write: "wait" holds each write until good() or bad(); else each one is good, with the id that comes next. */
const APP = `let last = 3; window.write = ''; root.addEventListener('partchange', e => { if (e.detail.does === 'open') return; e.detail.until = window.write === 'wait' ? new Promise((good, bad) => { window.good = v => good(v ?? 'c' + ++last); window.bad = bad; }) : Promise.resolve(window.write === 'no' ? false : 'c' + ++last); });`;
const of = (page: Page, value: string) => page.locator(`[data-value="${value}"]`), main = (page: Page) => page.getByLabel('Say something');
const wait = (page: Page) => page.evaluate(() => { (window as any).write = 'wait'; }), run = (page: Page, code: string) => page.evaluate(code);
/** What has the focus: its element, and the comment that it is in. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? `${e.dataset.el ?? e.id} ${e.closest('[data-el="comment"]')?.dataset.value ?? ''}`.trim() : ''; });
/** Each comment that one sees: how deep, and its words. */
const all = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="comment"]')].map((c: any) => `${c.closest('[data-el="answers"]') ? '- ' : ''}${c.querySelector('[data-el="words"]').textContent}`));
const RYE = 'Can the rye come before six? The oven is full from seven on.', YES = '- Yes. It leaves here at five.', DOOR = 'The back door is the one that opens at that hour.';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: say something, answer, change it and take it away; the focus is never lost`, async ({ page }) => {
  await open(page, HTML, { shadow, app: APP }); await main(page).focus(); await page.keyboard.type('Is it cut?'); await page.keyboard.press('Enter'); await page.keyboard.type('We need it whole.'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('send'); await page.keyboard.press('Enter');
  await expect.poll(() => at(page), 'on the new one').toBe('comment c4'); expect(await all(page)).toEqual([RYE, YES, DOOR, 'Is it cut?\nWe need it whole.']); await expect(main(page)).toHaveValue(''); expect(await told(page)).toEqual([{ of: 'part', does: 'send', text: 'Is it cut?\nWe need it whole.' }]);
  await page.getByRole('button', { name: 'Answer Mill Bakery' }).focus(); await page.keyboard.press('Enter'); expect(await at(page)).toBe('field c1'); await expect(page.getByLabel('Answer to Mill Bakery')).toBeFocused(); await page.keyboard.type('At five.'); await page.keyboard.press('Control+Enter');
  await expect.poll(() => at(page)).toBe('comment c5'); expect(await all(page), 'under the thread, at its end').toEqual([RYE, YES, '- At five.', DOOR, 'Is it cut?\nWe need it whole.']); await expect(of(page, 'c1').locator('form')).toHaveCount(0);
  expect(await told(page)).toEqual([{ of: 'part', does: 'open', form: 'answer', value: 'c1' }, { of: 'part', does: 'answer', text: 'At five.', value: 'c1' }]);
  await of(page, 'c5').getByRole('button', { name: 'Change' }).focus(); await page.keyboard.press('Space'); await expect(page.getByLabel('Your words')).toHaveValue('At five.'); await expect(of(page, 'c5').locator('[data-el="words"]')).toBeHidden(); await page.keyboard.type(' Sharp.'); await page.keyboard.press('Control+Enter');
  await expect.poll(() => at(page)).toBe('change c5'); expect((await all(page))[2]).toBe('- At five. Sharp.'); await expect(of(page, 'c5').locator('[data-el="edited"]')).toBeVisible();
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('remove c5'); await page.keyboard.press('Enter'); await expect.poll(() => at(page), 'the one before').toBe('comment c2'); expect(await all(page)).toEqual([RYE, YES, DOOR, 'Is it cut?\nWe need it whole.']);
});
test('a write that takes time: the words stay, nothing is sent two times, and it is said after a moment', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await main(page).fill('Hello'); await page.keyboard.press('Control+Enter'); await expect(main(page)).toHaveValue('Hello'); await expect(main(page)).toHaveJSProperty('readOnly', true); expect(await all(page)).toHaveLength(3);
  await page.keyboard.press('Control+Enter'); await page.getByRole('button', { name: 'Add comment' }).click({ force: true }); expect((await told(page)).length).toBe(1); await expect(page.locator('form > [data-el="said"]').last()).toHaveText('On its way', { useInnerText: true }); await expect(page.getByRole('button', { name: 'Add comment' })).toHaveAttribute('aria-busy', 'true');
  await run(page, 'good()'); await expect.poll(() => at(page)).toBe('comment c4'); await expect(main(page)).toHaveJSProperty('readOnly', false); await expect(page.getByRole('button', { name: 'Add comment' })).toHaveAttribute('aria-disabled', 'false');
});
test('a write that fails: the words are still there, it says so, and they go out the next time', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await page.getByRole('button', { name: 'Answer Night Shift' }).click(); await page.keyboard.type('Which one?'); await page.keyboard.press('Control+Enter'); await run(page, 'bad()');
  const said = of(page, 'c3').locator('[data-el="failed"]'); await expect(said).toBeVisible(); expect(await at(page)).toBe('field c3'); await expect(page.getByLabel('Answer to Night Shift')).toHaveValue('Which one?'); expect(await all(page)).toHaveLength(3);
  await page.keyboard.type('!'); await expect(said, 'gone with the next letter').toBeHidden(); await page.evaluate(() => { (window as any).write = 'no'; }); await page.keyboard.press('Control+Enter'); await expect(said, 'false is a bad end too').toBeVisible(); await page.evaluate(() => { (window as any).write = ''; }); await page.keyboard.press('Control+Enter'); await expect.poll(() => all(page)).toEqual([RYE, YES, DOOR, '- Which one?!']);
});
test('a person who went on to another place stays there', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await main(page).fill('Hello'); await page.keyboard.press('Control+Enter'); await page.locator('#before').focus(); await run(page, 'good()'); await expect.poll(async () => (await all(page)).length).toBe(4); expect(await at(page)).toBe('before');
});
test('nothing, and spaces alone, are not sent: the browser says so', async ({ page }) => {
  await open(page, HTML, { app: APP }); await page.getByRole('button', { name: 'Add comment' }).click(); expect(await at(page)).toBe('field'); await page.keyboard.type('  \n '); await page.keyboard.press('Control+Enter'); await expect(main(page)).toHaveValue(''); expect(await main(page).evaluate((e: any) => e.validity.valueMissing)).toBe(true); expect(await told(page)).toEqual([]);
});
test('Escape closes a field with nothing new in it, and takes no word away, also in a dialog', async ({ page }) => {
  await open(page, `<dialog id="box">${HTML}</dialog>`, { app: APP }); await page.evaluate(() => (window as any).one('#box').showModal());
  await of(page, 'c2').getByRole('button', { name: 'Change' }).click(); await page.keyboard.press('Escape'); expect(await at(page)).toBe('change c2'); await expect(of(page, 'c2').locator('[data-el="words"]')).toBeVisible();
  await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('Half'); await page.keyboard.press('Escape'); await expect(page.getByLabel('Answer to Mill Bakery')).toHaveValue('Half'); await expect(page.locator('#box')).toBeVisible();
  await of(page, 'c1').getByRole('button', { name: 'Answer' }).first().click(); await expect(of(page, 'c1').locator('form'), 'one field, and not two').toHaveCount(1); await expect(page.getByLabel('Answer to Mill Bakery')).toBeFocused(); await page.getByRole('button', { name: 'Cancel' }).click(); await expect(of(page, 'c1').locator('form')).toHaveCount(0); expect(await at(page)).toBe('answer c1');
});
test('words that did not change are not sent', async ({ page }) => {
  await open(page, HTML, { app: APP }); await of(page, 'c2').getByRole('button', { name: 'Change' }).click(); await told(page); await page.getByRole('button', { name: 'Save' }).click(); expect(await told(page), 'it closes, and nothing is written').toEqual([{ of: 'part', does: 'close', form: 'change', value: 'c2' }]); expect(await at(page)).toBe('change c2');
});
test('one that has answers leaves a line, and that goes with its last answer', async ({ page }) => {
  await open(page, HTML.replace('</button></div>\n</article>\n<ol data-el="answers" role="list" aria-label="Answers">', '</button><button type="button" data-el="remove">Take away</button></div>\n</article>\n<ol data-el="answers" role="list" aria-label="Answers">'), { app: APP });
  await of(page, 'c1').getByRole('button', { name: 'Take away' }).click(); await expect.poll(() => at(page)).toBe('comment c1'); expect(await all(page)).toEqual(['These words were taken away', YES, DOOR]); await expect(of(page, 'c1').locator('button:visible')).toHaveCount(0);
  await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await expect.poll(() => all(page)).toEqual([DOOR]); expect(await at(page)).toBe('comment c3');
});
test('one that does not go: it is there, it says so, and it can go the next time', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); const go = of(page, 'c2').getByRole('button', { name: 'Take away' }); await go.click(); await expect(of(page, 'c2')).toHaveAttribute('aria-busy', 'true'); await expect(of(page, 'c2').locator('[data-el="start"]')).toBeVisible(); await go.click({ force: true }); expect((await told(page)).length).toBe(1);
  await run(page, 'bad()'); await expect(of(page, 'c2').locator('[data-el="failed"]')).toBeVisible(); await expect(of(page, 'c2')).toHaveAttribute('aria-busy', 'false'); await go.click(); await run(page, 'good()'); await expect(of(page, 'c2')).toHaveCount(0); await expect(page.locator('[data-el="answers"]:not([hidden])')).toHaveCount(0); await expect.poll(() => at(page), 'the one above').toBe('comment c1');
});
test('none is there: it says so, and the first one takes that away; after the last one went the focus is in the field', async ({ page }) => {
  await open(page, HTML.replace(/(<ol data-el="list" role="list">)[\s\S]*?\n<\/ol>\n<form/, '$1</ol>\n<form'), { app: APP }); await expect(page.locator('[data-el="none"]')).toBeVisible(); await main(page).fill('First'); await page.keyboard.press('Control+Enter'); await expect.poll(() => all(page)).toEqual(['First']); await expect(page.locator('[data-el="none"]')).toBeHidden();
  await page.getByRole('button', { name: 'Take away' }).click(); await expect(page.locator('[data-el="none"]')).toBeVisible(); expect(await at(page)).toBe('field');
});
test('an answer to an answer stands at the end of the same thread, one level lower in the headings', async ({ page }) => {
  await open(page, HTML, { app: APP }); await of(page, 'c2').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('Good'); await page.keyboard.press('Control+Enter'); await expect.poll(() => all(page)).toEqual([RYE, YES, '- Good', DOOR]); await expect(of(page, 'c4').getByRole('heading')).toHaveAttribute('aria-level', '4'); await expect(page.locator('[data-el="answers"] [data-el="answers"]')).toHaveCount(0);
});
test('words come in as text and never as HTML', async ({ page }) => {
  await open(page, HTML, { app: APP }); await main(page).fill('<img src=x onerror=alert(1)> {name} $&'); await page.keyboard.press('Control+Enter'); await expect.poll(async () => (await all(page)).at(-1)).toBe('<img src=x onerror=alert(1)> {name} $&'); await expect(page.locator('[data-el="words"] *')).toHaveCount(0);
});
test('an app that draws the new one itself: there are not two, and the focus is on it', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await main(page).fill('Mine'); await page.keyboard.press('Control+Enter'); await page.evaluate(() => { const w = window as any, li = w.one('[data-value="c3"]').closest('li').cloneNode(true); li.querySelector('[data-el="comment"]').dataset.value = 'c9'; li.querySelector('[data-el="words"]').textContent = 'Mine'; w.one('[data-el="list"]').append(li); w.good('c9'); });
  await expect.poll(() => at(page)).toBe('comment c9'); expect(await all(page)).toEqual([RYE, YES, DOOR, 'Mine']);
});
test('the app says no: nothing opens, goes out or goes away; with data-controlled the library writes nothing', async ({ page }) => {
  await open(page, HTML); await page.evaluate(() => { (window as any).no = () => true; }); await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await expect(of(page, 'c1').locator('form')).toHaveCount(0); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await main(page).fill('Hello'); await page.keyboard.press('Control+Enter'); await expect(main(page)).toHaveValue('Hello'); expect(await all(page)).toHaveLength(3); expect((await told(page)).map(t => t.does)).toEqual(['open', 'remove', 'send']);
  await page.unrouteAll(); await open(page, HTML.replace('id="part"', 'id="part" data-controlled')); const html = () => page.locator('#part').evaluate(e => e.outerHTML), was = await html(); await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await page.getByLabel('Comments on').locator('textarea').last().fill('Hello'); await page.keyboard.press('Control+Enter'); expect(await html()).toBe(was); expect((await told(page)).map(t => t.does)).toEqual(['open', 'remove', 'send']);
});
test('what a screen reader hears: a heading for each, whom one answers, which words go, and the line that is on its way', async ({ page }) => {
  await open(page, HTML, { app: APP }); await expect(page.getByRole('heading', { level: 3, name: 'Mill Bakery Customer' })).toBeVisible(); await expect(page.getByRole('heading', { name: 'Pedro The shop' })).toHaveAttribute('aria-level', '4'); await expect(page.getByRole('article', { name: 'Night Shift The shop' })).toBeVisible();
  await expect(of(page, 'c2').getByRole('button', { name: 'Take away' })).toHaveAccessibleDescription('Yes. It leaves here at five.'); await expect(page.getByRole('list', { name: 'Answers' }).first()).toBeVisible(); await expect(page.locator('form [data-el="said"]').last()).toHaveAttribute('role', 'status');
});
/** All comments are drawn again by the app: the same words and values, other nodes. */
const again = (page: Page) => run(page, `(() => { const list = one('[data-el="list"]'); list.innerHTML = list.innerHTML; for (const form of list.querySelectorAll('form')) form.remove(); })()`);
test('in a shadow root too: a person who went on to a place outside it stays there', async ({ page }) => {
  await open(page, HTML, { shadow: true, app: APP + `document.body.insertAdjacentHTML('beforeend', '<input id="outside">');` }); await wait(page); await main(page).fill('Hello'); await page.keyboard.press('Control+Enter'); await page.locator('#outside').focus(); await run(page, 'good()'); await expect.poll(async () => (await all(page)).length).toBe(4); expect(await page.evaluate(() => document.activeElement!.id)).toBe('outside');
});
test('an app that draws the list again while a write is on its way: the answer is in its thread, a change is there, and what goes is gone', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('At five'); await page.keyboard.press('Control+Enter'); await again(page); await run(page, 'good()'); await expect.poll(() => all(page)).toEqual([RYE, YES, '- At five', DOOR]); await expect.poll(() => at(page)).toBe('comment c4');
  await of(page, 'c4').getByRole('button', { name: 'Change' }).click(); await page.keyboard.type('!'); await page.keyboard.press('Control+Enter'); await again(page); await run(page, 'good()'); await expect.poll(() => all(page)).toEqual([RYE, YES, '- At five!', DOOR]);
  await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await again(page); await run(page, 'good()'); await expect.poll(() => all(page)).toEqual([RYE, '- At five!', DOOR]); expect(await at(page)).toBe('comment c4');
});
test('an answer whose comment went meanwhile stays in the thread, and with no thread it is not put on top', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await of(page, 'c2').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('Reply'); await page.keyboard.press('Control+Enter'); await run(page, `one('[data-value="c2"]').closest('li').remove(); good()`); await expect.poll(() => all(page)).toEqual([RYE, '- Reply', DOOR]);
  await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('Late'); await page.keyboard.press('Control+Enter'); await run(page, `one('[data-value="c1"]').closest('li').remove(); good()`); await page.waitForTimeout(100); expect(await all(page)).toEqual([DOOR]);
});
test('a field for an answer closes, and the change beside it stays open', async ({ page }) => {
  await open(page, HTML, { app: APP }); await of(page, 'c2').getByRole('button', { name: 'Answer' }).click(); await run(page, `one('[data-value="c2"] [data-el="change"]').click()`); await page.keyboard.type(' More'); await of(page, 'c2').locator('form[data-for="answer"]').getByRole('button', { name: 'Cancel' }).click();
  await expect(of(page, 'c2').locator('[data-el="words"]')).toBeHidden(); await expect(of(page, 'c2').locator('[data-el="acts"]')).toBeHidden(); await expect(page.getByLabel('Your words')).toHaveValue('Yes. It leaves here at five. More'); expect(await at(page)).toBe('field c2');
});
test('one with new words in a field under it does not go: the focus is on that field', async ({ page }) => {
  await open(page, HTML, { app: APP }); await of(page, 'c2').getByRole('button', { name: 'Answer' }).click(); await page.keyboard.type('Long'); await told(page); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); expect(await told(page)).toEqual([]); expect(await at(page)).toBe('field c2'); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await expect(of(page, 'c2')).toHaveCount(0);
});
test('what goes takes an empty field with it before it is on its way, so nobody types into it; and one that was drawn again meanwhile says that it did not go', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await of(page, 'c2').getByRole('button', { name: 'Answer' }).click(); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await expect(of(page, 'c2').locator('form')).toHaveCount(0); await again(page); await run(page, 'bad()'); await expect(of(page, 'c2').locator('[data-el="failed"]')).toBeVisible(); expect(await at(page)).toBe('comment c2');
});
test('Escape with new words in the first field does not close a dialog round it; with none it does', async ({ page }) => {
  await open(page, `<dialog id="box">${HTML}</dialog>`, { app: APP }); await page.evaluate(() => (window as any).one('#box').showModal()); await main(page).fill('Long text'); await page.keyboard.press('Escape'); await expect(page.locator('#box')).toBeVisible(); await expect(main(page)).toHaveValue('Long text'); await main(page).fill(''); await page.keyboard.press('Escape'); await expect(page.locator('#box')).toBeHidden();
});
test('keys: Ctrl and Enter send from the field alone, and a held Enter writes no line into the field that it opened', async ({ page }) => {
  await open(page, HTML, { app: APP }); await of(page, 'c1').getByRole('button', { name: 'Answer' }).focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(page.getByLabel('Answer to Mill Bakery')).toHaveValue(''); await page.keyboard.type('Half'); await told(page);
  await page.getByRole('button', { name: 'Cancel' }).focus(); await run(page, 'window.no = () => true'); await page.keyboard.press('Control+Enter'); expect((await told(page)).filter(t => t.does === 'answer')).toEqual([]);
});
test('a button that the app has off is off after a write too, and with no field the focus after the last one is on the part', async ({ page }) => {
  await open(page, HTML, { app: APP }); await wait(page); await run(page, `one('[data-value="c2"] [data-el="change"]').setAttribute('aria-disabled', 'true')`); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await run(page, 'bad()'); await expect(of(page, 'c2')).toHaveAttribute('aria-busy', 'false'); await expect(of(page, 'c2').getByRole('button', { name: 'Change' })).toHaveAttribute('aria-disabled', 'true'); await expect(of(page, 'c2').getByRole('button', { name: 'Take away' })).toHaveAttribute('aria-disabled', 'false');
  await run(page, `for (const v of ['c1', 'c3']) if (v === 'c3') one('[data-value="c3"]').closest('li').remove(); one('#part > form').remove(); one('[data-value="c1"]').closest('li').replaceWith(one('[data-value="c2"]').closest('li'))`); await of(page, 'c2').getByRole('button', { name: 'Take away' }).click(); await run(page, 'good()'); await expect.poll(() => at(page)).toBe('comments');
});
test('with data-controlled the fields of the app stay as they are, and it hears that one wants to close', async ({ page }) => {
  await open(page, HTML.replace('id="part"', 'id="part" data-controlled').replace('It leaves here at five.</p>', 'It leaves here at five.</p><form data-el="write" data-for="change" data-is="failed"><textarea data-el="field">Yes. It leaves here at five.</textarea><button data-el="send">Save</button><button type="button" data-el="cancel">Cancel</button></form>'));
  const form = of(page, 'c2').locator('form'), field = form.locator('textarea'), closes = [{ of: 'part', does: 'close', form: 'change', value: 'c2' }]; await form.getByRole('button', { name: 'Cancel' }).click(); expect(await told(page)).toEqual(closes); await form.getByRole('button', { name: 'Save' }).click(); expect(await told(page)).toEqual(closes); await field.focus(); await page.keyboard.press('Escape'); expect(await told(page)).toEqual(closes); await field.fill('  '); await form.getByRole('button', { name: 'Save' }).click(); await expect(field).toHaveValue('  '); await expect(form).toHaveAttribute('data-is', 'failed'); await expect(form).toHaveCount(1);
});
for (const dir of ['ltr', 'rtl']) test(`from ${dir === 'ltr' ? 'left to right' : 'right to left'}: the answers stand one step further in, on a phone too`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 }); await open(page, HTML, { dir }); const step = () => page.evaluate(d => { const w = window as any, a = w.one('[data-value="c1"]').getBoundingClientRect(), b = w.one('[data-value="c2"]').getBoundingClientRect(); return d === 'ltr' ? b.left - a.left : a.right - b.right; }, dir);
  expect(await step()).toBe(24); await page.setViewportSize({ width: 1000, height: 800 }); expect(await step()).toBe(56); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('axe finds nothing: at rest, with two fields open, on its way and failed', async ({ page }) => {
  await open(page, HTML, { app: APP }); const look = async () => expect((await new AxeBuilder({ page }).include('#part').analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html.slice(0, 120)}`)).toEqual([]);
  await look(); await of(page, 'c1').getByRole('button', { name: 'Answer' }).click(); await of(page, 'c2').getByRole('button', { name: 'Change' }).click(); await look(); await wait(page); await main(page).fill('Hello'); await page.keyboard.press('Control+Enter'); await look(); await run(page, 'bad()'); await look();
});
