// At name on the bare markup: a sign opens the list, a name is picked by key and by press, stands in the text, and its value goes with the form.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const PART = bare('at-name').replace('The oven is ready at six. @Night Shift ', ''), HTML = `<form id="form"><input id="before" aria-label="Before">${PART}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const CSS = 'form { padding: 0 20px } [data-el="option"] { min-height: 28px } textarea, input { font: 16px/1.4 sans-serif }', SENT = "window.sent = 0; root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); window.sent++; });";
const input = (page: Page) => page.locator('#note'), box = (page: Page) => page.locator('#named'), marked = (page: Page) => page.locator('[data-now] [data-el="name"]');
const text = (page: Page) => input(page).inputValue(), named = (page: Page) => page.evaluate(() => (window as any).one('[data-el="value"]').value), sent = (page: Page) => page.evaluate(() => (window as any).sent);
const seen = (page: Page) => page.locator('[data-el="option"]:visible [data-el="name"]').allTextContents();
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.id || e?.dataset.el; });
const caret = (page: Page, n: number) => input(page).evaluate((e, n) => (e as HTMLTextAreaElement).setSelectionRange(n, n), n);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: the sign opens the list, the letters make it shorter, the arrows go round, Enter puts the name in and sends nothing`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS, app: SENT }); await page.locator('#before').focus(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('note');
  await page.keyboard.type('Call '); await expect(box(page)).toBeHidden(); await page.keyboard.type('@'); await expect(box(page)).toBeVisible(); expect(await seen(page)).toEqual(['Front Desk', 'Mill Bakery', 'Night Shift', 'Pedro']); await expect(marked(page)).toHaveText('Front Desk'); expect(await at(page), 'the focus stays').toBe('note');
  await page.keyboard.press('ArrowDown'); await expect(marked(page)).toHaveText('Mill Bakery'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await expect(marked(page)).toHaveText('Pedro'); await page.keyboard.press('ArrowDown'); await expect(marked(page)).toHaveText('Front Desk');
  await page.keyboard.type('n'); await expect(marked(page), 'the first that begins with it').toHaveText('Night Shift'); await page.keyboard.press('Backspace'); await page.keyboard.type('mil'); expect(await seen(page)).toEqual(['Mill Bakery']); await told(page); await page.keyboard.press('Enter');
  expect(await text(page)).toBe('Call @Mill Bakery '); expect(await told(page)).toContainEqual({ of: 'at-name', value: 'mill', words: 'Mill Bakery', sign: '@' }); await expect(box(page)).toBeHidden(); expect(await named(page)).toBe('mill'); expect(await sent(page)).toBe(0);
  await page.keyboard.type('at once'); expect(await text(page)).toBe('Call @Mill Bakery at once'); await expect(box(page)).toBeHidden(); await page.keyboard.press('Enter'); expect(await text(page), 'a new line again').toBe('Call @Mill Bakery at once\n');
});
test('Tab takes the marked name; Escape keeps the text and stays closed for this sign, and then Tab goes on', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await page.keyboard.type('@pe'); await page.keyboard.press('Tab'); expect(await text(page)).toBe('@Pedro '); expect(await at(page)).toBe('note');
  await page.keyboard.type('and @mi'); await expect(box(page)).toBeVisible(); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); expect(await text(page)).toBe('@Pedro and @mi'); await page.keyboard.type('l'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('note');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('send'); await input(page).focus(); await page.keyboard.press('End'); await page.keyboard.type(' @'); await expect(box(page), 'another sign').toBeVisible();
  await page.keyboard.press('Shift+Tab'); expect(await at(page), 'back, and nothing is taken').toBe('before'); await expect(box(page)).toBeHidden(); expect(await text(page)).toBe('@Pedro and @mil @');
});
test('two signs: each has its own list, and its names', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await page.keyboard.type('See #'); expect(await seen(page)).toEqual(['1042', '1043']); await expect(page.getByRole('listbox', { name: 'Orders' })).toBeVisible(); await expect(page.getByRole('listbox', { name: 'People' })).toHaveCount(0);
  await page.keyboard.type('spelt'); expect(await seen(page), 'the second word is searched too').toEqual(['1043']); await page.keyboard.press('Enter'); await page.keyboard.type('@ni'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('See #1043 @Night Shift '); expect(await named(page)).toBe('order-1043\nnight');
  expect(await page.evaluate(() => (window as any).lib['at-name'].namesIn((window as any).one('[data-part="at-name"]')))).toEqual([{ value: 'order-1043', words: '1043', sign: '#', from: 4, to: 9 }, { value: 'night', words: 'Night Shift', sign: '@', from: 10, to: 22 }]);
});
test('what is no name: a sign in a word, one with a space after it, a sentence; and a name that is done', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus();
  for (const words of ['pedro@mill', 'six @ 5', '@Pedro ', '@Mill Bakery is open', '@front please', '#1 p']) { await input(page).fill(''); await page.keyboard.type(words); await expect(box(page), words).toBeHidden(); await page.keyboard.press('Enter'); expect(await text(page), `Enter is a new line after "${words}"`).toBe(`${words}\n`); }
  await input(page).fill(''); await page.keyboard.type('(@mill b'); expect(await seen(page), 'a name with a space').toEqual(['Mill Bakery']); await page.keyboard.press('Enter'); await page.keyboard.type(')'); expect(await text(page)).toBe('(@Mill Bakery )');
  await input(page).fill(''); await page.keyboard.type('@pez'); await expect(page.getByText('Nobody has these letters')).toBeVisible(); await page.keyboard.press('Enter'); expect(await text(page), 'with no answer Enter is of the text').toBe('@pez\n'); await expect(box(page)).toBeHidden();
});
test('"Mill" and "Mill Bakery": with the space the longer one can still come, unless the short one was picked', async ({ page }) => {
  await open(page, HTML.replace('<li data-el="option" data-value="mill">', '<li data-el="option" data-value="m"><span data-el="name">Mill</span></li><li data-el="option" data-value="mill">'), { css: CSS }); await input(page).focus();
  await page.keyboard.type('@mill '); expect(await seen(page)).toEqual(['Mill Bakery']); expect(await named(page)).toBe('m'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@Mill Bakery '); expect(await named(page), 'the longest name wins').toBe('mill');
  await page.keyboard.type('@mill'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@Mill Bakery @Mill '); await page.keyboard.type('b'); await expect(box(page), 'Mill was picked').toBeHidden(); expect(await named(page)).toBe('mill\nm');
});
test('in the middle of a text: the letters after the point go, a space is not doubled, and one goes on writing after it', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).fill('Ask @Pedro now'); await input(page).focus(); await caret(page, 7); await page.keyboard.type('e'); await page.keyboard.press('Backspace'); await expect(box(page)).toBeVisible(); await page.keyboard.press('Enter'); expect(await text(page)).toBe('Ask @Pedro now'); await page.keyboard.type('x'); expect(await text(page)).toBe('Ask @Pedro xnow');
  await input(page).fill('hello'); await caret(page, 0); await page.keyboard.type('@'); await page.keyboard.press('Enter'); expect(await text(page), 'a word that is not of the name stays').toBe('@Front Desk hello');
  await input(page).fill('Is it ?'); await caret(page, 6); await page.keyboard.type('@pe'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('Is it @Pedro?');
});
test('one Ctrl Z takes the name back, and the app hears input and change as if it was typed', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: "window.heard = []; root.querySelector('#note').addEventListener('input', e => heard.push(e.target.value)); root.querySelector('#note').addEventListener('change', e => heard.push('change'));" });
  await input(page).focus(); await page.keyboard.type('@pe'); await page.keyboard.press('Enter'); await page.keyboard.press('Control+z'); expect(await text(page)).toBe('@pe'); await expect(box(page), 'the way back opens nothing').toBeHidden(); expect(await named(page)).toBe(''); await page.keyboard.press('Control+Shift+z'); expect(await text(page)).toBe('@Pedro '); expect(await named(page)).toBe('pedro');
  await page.locator('#before').focus(); expect(await page.evaluate(() => (window as any).heard)).toEqual(['@', '@p', '@pe', '@Pedro ', '@pe', '@Pedro ', 'change']);
});
test('a name counts while it stands there whole', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await input(page).fill('@pedro, @Night Shift and @Pedro'); expect(await named(page), 'typed, with small letters, one time each').toBe('pedro\nnight'); await input(page).fill('@Pedros @Night Shif pedro x@Pedro'); expect(await named(page)).toBe('');
});
test('two with one name: typed it is nobody, picked it is that one', async ({ page }) => {
  await open(page, HTML.replace('rows="3"></textarea>', 'rows="3">Hello</textarea>').replace('<li data-el="option" data-value="mill">', '<li data-el="option" data-value="front-2"><span data-el="name">Front Desk</span> <span data-el="more">Lisbon</span></li><li data-el="option" data-value="mill">'), { css: CSS }); await input(page).focus(); await input(page).fill('@Front Desk'); expect(await named(page)).toBe('');
  await input(page).fill(''); await page.keyboard.type('@lis'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@Front Desk '); expect(await named(page)).toBe('front-2');
  await page.locator('#reset').click(); await expect.poll(() => named(page)).toBe('');
  // the browser empties the field at once, and the part forgets who was picked one task later: no hand writes in between, and a test does
  await page.evaluate(() => new Promise(done => setTimeout(done))); await input(page).fill('@Front Desk'); expect(await named(page), 'after a reset nobody is picked').toBe('');
  await input(page).fill(''); await page.keyboard.type('@lis'); await page.keyboard.press('Enter'); expect(await named(page)).toBe('front-2'); await page.evaluate(() => { const w = window as any; w.one('#note').value = ''; w.sync(w.one('[data-part="at-name"]')); }); await input(page).fill('@Front Desk'); expect(await named(page), 'and after it was sent').toBe('');
});
test('by press: the focus stays in the text, and one that is off is not taken', async ({ page }) => {
  await open(page, HTML.replace('data-value="front"', 'data-value="front" aria-disabled="true"'), { css: CSS, app: "window.left = 0; root.querySelector('#note').addEventListener('blur', () => window.left++);" }); await input(page).focus(); await page.keyboard.type('@'); await expect(marked(page), 'the first that can be taken').toHaveText('Mill Bakery'); await page.getByText('Front Desk').click(); await expect(box(page)).toBeVisible(); expect(await text(page)).toBe('@');
  await page.getByText('Night Shift').click(); expect(await text(page)).toBe('@Night Shift '); expect(await at(page)).toBe('note'); expect(await page.evaluate(() => (window as any).left), 'also for no moment').toBe(0); await expect(box(page)).toBeHidden();
});
test('the list hangs on the field, as wide as it is, and closes when one goes to another place in the text or in the page', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await page.keyboard.type('One @p'); const [f, b] = [await input(page).boundingBox(), await box(page).boundingBox()]; expect([Math.round(b!.x), Math.round(b!.width)]).toEqual([Math.round(f!.x), Math.round(f!.width)]); expect(b!.y).toBeGreaterThanOrEqual(f!.y + f!.height);
  await page.keyboard.press('ArrowLeft'); await expect(box(page), 'the whole list, for no letter stands before the point').toBeVisible(); expect((await seen(page)).length).toBe(4); await page.keyboard.press('ArrowLeft'); await expect(box(page)).toBeHidden(); await page.keyboard.press('End'); await expect(box(page), 'to go there opens nothing').toBeHidden();
  await page.keyboard.type('e'); await expect(box(page)).toBeVisible(); await page.keyboard.press('Home'); await expect(box(page)).toBeHidden(); await page.keyboard.press('End'); await page.keyboard.type('d'); await expect(box(page)).toBeVisible(); await page.locator('#before').click(); await expect(box(page)).toBeHidden();
});
test('at the foot of the window the list stands over the field, and stays there when it gets shorter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 }); await open(page, `<div style="height: 300px"></div>${HTML}`, { css: CSS }); await input(page).focus(); await page.keyboard.type('@'); const over = async () => (await box(page).boundingBox())!.y + (await box(page).boundingBox())!.height <= (await input(page).boundingBox())!.y; expect(await over()).toBe(true); await page.keyboard.type('ped'); await expect.poll(async () => (await seen(page)).length).toBe(1); expect(await over()).toBe(true); await page.keyboard.press('Escape'); await expect(box(page)).not.toHaveAttribute('data-side');
});
test('a chat that sends with Enter does not hear the one that takes a name, also when it is held', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: "window.sent = 0; root.querySelector('#note').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); window.sent++; } });" }); await input(page).focus(); await page.keyboard.type('@pe');
  for (let i = 0; i < 3; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await text(page)).toBe('@Pedro '); expect(await sent(page)).toBe(0); await page.keyboard.press('Enter'); expect(await sent(page)).toBe(1);
  await page.keyboard.type('@pe'); await page.keyboard.press('Shift+Enter'); expect(await text(page), 'a new line').toBe('@Pedro @pe\n');
});
test('in a line of one input: Enter takes the name, and the next one sends the form', async ({ page }) => {
  await open(page, HTML.replace(/<textarea data-el="input"[^>]*><\/textarea>/, '<input data-el="input" type="text" id="note" name="note">'), { css: CSS, app: SENT }); await input(page).focus(); await page.keyboard.type('@pe'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@Pedro '); expect(await sent(page)).toBe(0); await page.keyboard.press('Enter'); expect(await sent(page)).toBe(1);
});
test('the app finds the names: it is asked when one rests, an older question is taken back, and what nobody has is not asked twice', async ({ page }) => {
  const app = `window.asked = []; root.addEventListener('partchange', e => { if (e.detail.text === undefined) return; const { text, sign, signal } = e.detail; asked.push(sign + text); signal.addEventListener('abort', () => asked.push('no ' + sign + text));
    window.answer = names => { const list = window.one('[data-sign="@"]'); list.innerHTML = names.map(n => '<li data-el="option" data-value="' + n + '"><span data-el="name">' + n + '</span></li>').join(''); list.removeAttribute('aria-busy'); }; });`;
  await open(page, HTML.replace('data-el="at-name"', 'data-el="at-name" data-asks').replace(/(<ul data-el="list" data-sign="@"[^>]*>).*?<\/ul>/s, '$1</ul>'), { css: CSS, app }); const asked = () => page.evaluate(() => (window as any).asked.splice(0)), answer = (...names: string[]) => page.evaluate(n => (window as any).answer(n), names);
  await input(page).focus(); await page.keyboard.type('@'); await expect(page.getByText('Looking for names…')).toBeVisible(); await expect.poll(asked).toEqual(['@']); await answer('Pedro', 'Mill Bakery'); await expect(marked(page)).toHaveText('Pedro'); await expect(page.getByText('Looking for names…')).toBeHidden();
  await page.keyboard.type('m'); await page.waitForTimeout(60); await page.keyboard.type('i'); await expect(marked(page), 'the old ones that fit stay for the time').toHaveText('Mill Bakery'); await page.waitForTimeout(260); expect(await asked()).toEqual(['no @', '@mi']); await page.keyboard.type('l'); expect(await asked()).toEqual(['no @mi']); await page.waitForTimeout(260); await answer('Mill Bakery', 'Old Mill'); await expect.poll(() => seen(page)).toEqual(['Mill Bakery', 'Old Mill']); expect(await asked()).toEqual(['@mil']);
  await page.keyboard.type('x'); await page.waitForTimeout(260); await answer(); await expect(page.getByText('Nobody has these letters')).toBeVisible(); await page.keyboard.type('y and more'); await page.waitForTimeout(260); await expect(box(page)).toBeHidden(); expect((await asked()).filter((x: string) => !x.startsWith('no '))).toEqual(['@milx']);
  await input(page).fill(''); await page.keyboard.type('six @'); await page.waitForTimeout(100); await page.keyboard.type(' 5'); await page.waitForTimeout(260); expect((await asked()).filter((x: string) => !x.startsWith('no ')), 'the sign alone asks, and " 5" does not').toEqual(['@']);
});
test('names that the app offered before still count, and one that was picked too', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await page.keyboard.type('@pe'); await page.keyboard.press('Enter'); await page.evaluate(() => { (window as any).one('[data-sign="@"]').innerHTML = ''; }); await page.keyboard.type('and'); expect(await named(page)).toBe('pedro');
});
test('a saved note whose names the app has not offered yet: its values stay, also when one writes on, and go when the text is another one', async ({ page }) => {
  const saved = HTML.replace('data-el="at-name"', 'data-el="at-name" data-asks').replace(/(<ul data-el="list" data-sign="@"[^>]*>).*?<\/ul>/s, '$1</ul>').replace('rows="3"></textarea>', 'rows="3">Ready. @Old Friend </textarea>').replace('name="named" hidden></textarea>', 'name="named" hidden>friend</textarea>');
  await open(page, saved, { css: CSS }); expect(await named(page)).toBe('friend'); await input(page).focus(); await page.keyboard.press('Control+End'); await page.keyboard.type('See you'); await page.keyboard.press('Control+Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.type('x'); expect(await named(page), 'before the name and after it').toBe('friend'); await input(page).fill('Nobody'); expect(await named(page)).toBe('');
  await page.locator('#reset').click(); await expect.poll(() => named(page)).toBe('friend');
  await page.evaluate(() => { const w = window as any; w.one('#note').value = '@New Friend'; w.one('[data-el="value"]').value = 'new'; w.sync(w.one('[data-part="at-name"]')); }); expect(await named(page), 'the app loads another note').toBe('new');
});
test('a saved note for one of two with one name: the value of the app says which one', async ({ page }) => {
  await open(page, HTML.replace('<li data-el="option" data-value="mill">', '<li data-el="option" data-value="front-2"><span data-el="name">Front Desk</span></li><li data-el="option" data-value="mill">').replace('rows="3"></textarea>', 'rows="3">Ask @Front Desk</textarea>').replace('name="named" hidden></textarea>', 'name="named" hidden>front-2</textarea>'), { css: CSS });
  expect(await named(page)).toBe('front-2'); await input(page).fill('Now ask @Front Desk'); expect(await named(page)).toBe('front-2');
});
test('a name that has no room is not cut: it is not put in, and the words say so', async ({ page }) => {
  await open(page, HTML.replace('rows="3"', 'rows="3" maxlength="10"').replace('<p data-el="none"', '<p data-el="full" hidden>No room for this name</p><p data-el="none"'), { css: CSS }); await input(page).focus(); await page.keyboard.type('@mi'); await page.keyboard.press('Enter'); await page.waitForTimeout(60); expect(await text(page)).toBe('@mi'); await expect(page.getByText('No room for this name')).toBeVisible();
  await page.keyboard.press('Backspace'); await expect(page.getByText('No room for this name')).toBeHidden(); await page.keyboard.press('Backspace'); await page.keyboard.type('pe'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@Pedro ');
});
test('the app says no, or draws it: the text stays', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.evaluate(() => { (window as any).no = (d: any) => d.value; }); await input(page).focus(); await page.keyboard.type('@pe'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@pe'); await expect(box(page)).toBeHidden();
  await page.unrouteAll(); await open(page, HTML.replace('data-el="at-name"', 'data-el="at-name" data-controlled'), { css: CSS }); await input(page).focus(); await page.keyboard.type('@pe'); await expect(box(page)).toBeVisible(); expect((await seen(page)).length, 'the app hides them').toBe(4); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); expect(await text(page)).toBe('@pe'); expect(await named(page)).toBe(''); expect(await told(page)).toContainEqual({ of: 'at-name', value: 'front', words: 'Front Desk', sign: '@' });
});
test('off and read only: no list, and the value of a field that is off does not go out', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await input(page).focus(); await page.keyboard.type('@'); await expect(box(page)).toBeVisible(); await input(page).evaluate(e => { (e as HTMLTextAreaElement).readOnly = true; (window as any).sync((window as any).one('[data-part="at-name"]')); }); await expect(box(page)).toBeHidden();
  await input(page).evaluate(e => { (e as HTMLTextAreaElement).disabled = true; }); await expect(page.locator('[data-el="value"]')).toBeDisabled();
});
test('a reset, also outside the form: the first text comes back, and those who are named in it', async ({ page }) => {
  const first = PART.replace('rows="3"></textarea>', 'rows="3">Ask @Pedro</textarea>'); await open(page, `<form id="form">${first}<button type="reset" id="reset">Reset</button></form>`, { css: CSS }); expect(await named(page)).toBe('pedro'); await input(page).fill('@Night Shift'); expect(await named(page)).toBe('night'); await page.locator('#reset').click(); expect(await text(page)).toBe('Ask @Pedro'); await expect.poll(() => named(page)).toBe('pedro');
  await page.unrouteAll(); await open(page, `<form id="form"><button type="reset" id="reset">Reset</button></form>${first.replaceAll('<textarea', '<textarea form="form"')}`, { css: CSS }); await input(page).fill('@Night Shift'); await page.locator('#reset').click(); await expect.poll(() => named(page)).toBe('pedro');
});
test('what a screen reader hears, and axe finds nothing: closed, open, and with no answer', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  const field = page.getByRole('textbox', { name: 'Note for the team' }); expect(await axe()).toEqual([]); await field.focus(); await page.keyboard.type('@'); const list = page.getByRole('listbox', { name: 'People' }); await expect(list.getByRole('option')).toHaveCount(4); await expect(list.getByRole('option', { selected: true })).toHaveText('Front Desk Team');
  expect(await field.getAttribute('aria-activedescendant')).toBeTruthy(); expect(await field.getAttribute('aria-activedescendant')).toBe(await page.locator('[data-now]').getAttribute('id')); expect(await field.getAttribute('aria-controls')).toBe(await list.getAttribute('id')); await expect(page.locator('[data-el="told"]')).toHaveText('4 names. Arrows go through them, Enter takes one'); expect(await axe()).toEqual([]);
  await page.keyboard.type('ped'); await expect(page.locator('[data-el="told"]')).toHaveText('1 name. Enter takes it'); await page.keyboard.type('x'); await expect(page.locator('[data-el="told"]')).toHaveText(''); await expect(page.getByRole('status').filter({ hasText: 'Nobody has these letters' })).toBeVisible(); expect(await axe()).toEqual([]); await page.keyboard.press('Escape'); await expect(field).not.toHaveAttribute('aria-activedescendant');
});
test('the app takes the part away while the list is open: no key is kept', async ({ page }) => {
  await open(page, `${HTML}<textarea id="other" aria-label="Other"></textarea>`, { css: CSS }); await input(page).focus(); await page.keyboard.type('@'); await page.evaluate(() => (window as any).one('[data-part="at-name"]').remove()); await page.locator('#other').focus(); await page.keyboard.type('a'); await page.keyboard.press('Enter'); await page.keyboard.type('b'); expect(await page.locator('#other').inputValue()).toBe('a\nb');
});
