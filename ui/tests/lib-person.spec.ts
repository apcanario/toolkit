// A person on the bare markup: the picture, the letters when there is none, and the name that is always there.
// Read: www.w3.org/WAI/tutorials/images/decorative/, atlassian.design/components/avatar/usage and avatar-group/usage.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const DOT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Cpath fill='%23a00' d='M0 0h8v4H0z'/%3E%3C/svg%3E", CSS = '[data-el="face"] { width: 44px; height: 44px }';
const who = (name: string, { src = null as string | null, more = '' } = {}) => `<span data-part="person" data-el="person" id="one"${more}><span data-el="face" aria-hidden="true"><span data-el="letters"></span>${src === null ? '' : `<img data-el="picture" alt="" width="8" height="8" src="${src}">`}</span><span data-el="text"><span data-el="name">${name}</span></span></span>`;
/** What one sees in the face. */
const face = (page: Page) => page.locator('#one').evaluate(e => { const on = (s: string) => { const x = e.querySelector(s); return !!x && getComputedStyle(x).visibility === 'visible'; }; return `${on('[data-el="letters"]') ? e.querySelector('[data-el="letters"]')!.textContent : ''}${on('[data-el="picture"]') ? '+picture' : ''}`; });
const run = async (page: Page, f: string) => { await page.evaluate(f); await drawn(page); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`with no picture there are letters, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, who('Mill Bakery'), { shadow, css: CSS }); expect(await face(page)).toBe('MB');
  await run(page, `one('#one [data-el="face"]').insertAdjacentHTML('beforeend', \`<img data-el="picture" alt="" src="${DOT}">\`)`); await expect.poll(() => face(page), 'a picture that comes later').toBe('+picture');
  await run(page, "one('img').src = 'http://desk.test/none.png'"); await expect.poll(() => face(page), 'one that did not come').toBe('MB');
  await run(page, `one('img').src = "${DOT}"`); await expect.poll(() => face(page)).toBe('+picture'); await run(page, "one('img').removeAttribute('src')"); expect(await face(page), 'one with no address any more').toBe('MB');
  await run(page, `one('img').srcset = "${DOT.replaceAll(' ', '%20')} 1x"`); await expect.poll(() => face(page)).toBe('+picture'); await run(page, "one('img').srcset = 'http://desk.test/none.png 1x'"); await expect.poll(() => face(page), 'another size of it that did not come').toBe('MB');
  await run(page, "one('img').remove()"); expect(await face(page)).toBe('MB');
});
test('until the picture is there one sees the letters, and nothing moves when it comes', async ({ page }) => {
  let go = () => {}; const wait = new Promise<void>(done => { go = done; });
  await page.route('http://slow.test/**', async r => { await wait; await r.fulfill({ contentType: 'image/svg+xml', body: decodeURIComponent(DOT.split(',').slice(1).join(',')) }); });
  await open(page, who('Mill Bakery'), { css: CSS }); // the page waits for a picture that is in its markup
  await run(page, `one('#one [data-el="face"]').insertAdjacentHTML('beforeend', '<img data-el="picture" alt="" src="http://slow.test/a.svg">')`); expect(await face(page)).toBe('MB'); const was = await page.locator('#one').boundingBox();
  go(); await expect.poll(() => face(page)).toBe('+picture'); expect(await page.locator('#one').boundingBox()).toEqual(was);
});
test('another person in the same place: the picture of the one before is not the face of the new one', async ({ page }) => {
  await page.route('http://slow.test/**', () => {});
  await open(page, who('Mill Bakery', { src: DOT }), { css: CSS }); await expect.poll(() => face(page)).toBe('+picture');
  await run(page, "one('img').src = 'http://slow.test/b.svg'; one('[data-el=\"name\"]').textContent = 'Night Shift';"); expect(await face(page)).toBe('NS');
});
test('the letters: the first word and the last one, one word, signs, accents, other scripts, and those of the app', async ({ page }) => {
  await open(page, who('River and Sea Transport'), { css: CSS }); expect(await face(page)).toBe('RT');
  for (const [name, letters] of [['Bakery', 'B'], ['  night   shift ', 'NS'], ['"Mill" Bakery -', 'MB'], ['élan école', 'ÉÉ'], ['e\u0301lan Mill', 'E\u0301M'], ['7 Seas', '7S'], ['ßen mill', 'SM'], ['製粉所', '製'], ['Οδός Ήλιος', 'ΟΉ']]) { await run(page, `one('[data-el="name"]').textContent = ${JSON.stringify(name)}`); expect(await face(page), name).toBe(letters); }
  await run(page, "one('[data-el=\"name\"]').textContent = ''"); expect(await face(page), 'with no name no letters of the one before').toBe('');
  await run(page, "one('#one').dataset.letters = 'X2'; sync(one('#one'))"); expect(await face(page)).toBe('X2');
});
test('the letters are large in the way of the language, and a language that nobody knows breaks nothing', async ({ page }) => {
  await open(page, `<div lang="tr" id="lang">${who('inci ada')}</div>`, { css: CSS }); expect(await face(page)).toBe('İA');
  await run(page, "one('#lang').lang = 'no_such'; one('[data-el=\"name\"]').textContent = 'ink ada'"); expect(await face(page)).toBe('IA');
});
test('nobody has no letters, and an app that draws it itself is left alone', async ({ page }) => {
  await open(page, bare('person'), { css: CSS }); expect(await page.locator('[data-nobody] [data-el="face"]').textContent()).toBe('');
  await open(page, who('Mill Bakery', { src: DOT, more: ' data-controlled' }), { css: CSS }); await run(page, "new Promise(done => { const img = one('img'); img.addEventListener('load', done); img.src = img.src.replace('a00', '0a0'); })"); expect(await page.locator('#one').getAttribute('data-is')).toBeNull(); expect(await page.locator('[data-el="letters"]').textContent()).toBe('');
});
test('the name is heard one time, a face alone has it too, and it is no stop', async ({ page }) => {
  await open(page, `<a href="#a" id="link">${who('Mill Bakery', { src: DOT, more: ' data-alone' })}</a><button id="after">After</button>`, { css: CSS }); await expect(page.locator('#link')).toHaveAccessibleName('Mill Bakery');
  expect((await page.locator('[data-el="text"]').boundingBox())!.width).toBe(1); await page.locator('#link').focus(); await page.keyboard.press('Tab'); await expect(page.locator('#after')).toBeFocused(); expect(await told(page)).toEqual([]);
});
test('a long name breaks and the face keeps its size; +3 is +3 from right to left', async ({ page }) => {
  await open(page, `<div style="width: 140px">${who('Transportandstoragecompany of the river')}</div>`, { css: CSS }); expect((await page.locator('[data-el="face"]').boundingBox())!.width).toBe(44); expect((await page.locator('#one').boundingBox())!.width).toBeLessThanOrEqual(140);
  await open(page, bare('person'), { css: CSS, dir: 'rtl' }); expect(await page.locator('[data-el="rest"]').evaluate(e => { const r = document.createRange(), left = (i: number) => { r.setStart(e.firstChild!, i); r.setEnd(e.firstChild!, i + 1); return r.getBoundingClientRect().left; }; return left(0) < left(1); })).toBe(true);
});
test('axe finds nothing: with a picture, with letters, with nobody, and in a group', async ({ page }) => {
  await open(page, `<main><h1>Order</h1>${bare('person')}</main>`, { css: `${CSS} [data-el="face"] { background: #111; color: #fff }` }); expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]); await expect(page.getByRole('list', { name: 'On this order' }).getByRole('listitem')).toHaveCount(4);
});
