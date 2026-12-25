// The language switch of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, PAGE, run, told, WORDS } from './book-page';
import { drawnAfter } from './drawn';

const to = (page: Page, id: string) => page.locator(`[data-to="${id}"]`), BAR = '<div data-part="language" data-el="language"><div data-el="bar"><div data-el="choices"></div><p data-el="said" role="status"></p></div></div>';
/** The line that a person reads: the first one that begins under the bar, and where it is. */
const line = (page: Page, from = 44) => page.evaluate(from => { const all = [...(window as any).root.querySelectorAll('p[id]')] as HTMLElement[], e = all.find(p => p.getBoundingClientRect().top >= from)!; return [e.id, Math.round(e.getBoundingClientRect().top)] as const; }, from);
const topOf = (page: Page, id: string) => page.evaluate(id => Math.round((window as any).root.getElementById(id).getBoundingClientRect().top), id);
let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); await page.setViewportSize({ width: 390, height: 700 }); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a tap changes all words at once, those in attributes too, and `lang`; each button has its own name in its own language; a screen reader hears it in the new one', async ({ page }) => {
    await open(page, 'language', { shadow, box: 'height: 500px' });
    expect(await page.getByRole('radio').evaluateAll(all => all.map(b => [b.textContent, b.lang]))).toEqual([['English', 'en'], ['Português', 'pt-PT'], ['العربية', 'ar']]);
    await expect(page.getByRole('radiogroup')).toHaveAccessibleName('Language');
    await to(page, 'pt-PT').click();
    const scope = page.locator('[data-el="page"]');
    await expect(scope).toHaveAttribute('lang', 'pt-PT'); await expect(scope.locator('h1')).toHaveText('A loja'); await expect(scope.locator('input')).toHaveAttribute('placeholder', 'Procurar'); await expect(scope.locator('input')).toHaveAttribute('aria-label', 'Procurar');
    await expect(page.getByRole('radiogroup')).toHaveAccessibleName('Língua'); await expect(to(page, 'pt-PT')).toBeChecked(); expect(await focused(page)).toBe('Português');
    const said = page.locator('[data-el="said"]'); await expect(said).toHaveText('A página está em português.'); await expect(said).toHaveAttribute('lang', 'pt-PT'); await expect(said).toHaveAttribute('role', 'status');
    expect((await told(page)).map(t => [t.phase, t.lang, t.from, t.by])).toEqual([['change', 'pt-PT', 'en', 'hand'], ['changed', 'pt-PT', 'en', 'hand']]);
    expect(await page.evaluate(() => document.documentElement.lang), 'only the place changes').toBe('en');
  });
  test('a word that a language does not have stays in the one that has it, and says in which; it goes when the language has it', async ({ page }) => {
    await open(page, 'language', { shadow, box: 'height: 500px' });
    await to(page, 'pt-PT').click();
    const only = page.locator('[data-t="only"]');
    await expect(only).toHaveText('Only here'); await expect(only).toHaveAttribute('lang', 'en');
    await to(page, 'en').click(); expect(await only.getAttribute('lang')).toBeNull();
    await to(page, 'ar').click(); await expect(page.locator('[data-el="page"]')).toHaveAttribute('dir', 'rtl'); await expect(page.locator('#p3')).toHaveAttribute('lang', 'en');
    await to(page, 'en').click(); await expect(page.locator('[data-el="page"]')).toHaveAttribute('dir', 'ltr');
  });
  test('in a box that scrolls the line that a person reads stays where it is, there and back; at the start of the page one stays at the start', async ({ page }) => {
    await open(page, 'language', { shadow, box: 'height: 500px' });
    await page.locator('[data-el="page"]').evaluate(e => { e.scrollTop = 500; });
    const [id, top] = await line(page, 62);
    for (const lang of ['pt-PT', 'en', 'pt-PT']) { await to(page, lang).click(); expect(Math.abs(await topOf(page, id) - top), lang).toBeLessThanOrEqual(2); }
    await page.locator('[data-el="page"]').evaluate(e => { e.scrollTop = 0; }); await to(page, 'en').click();
    expect(await page.locator('[data-el="page"]').evaluate(e => e.scrollTop)).toBe(0);
  });
});

test('a part of the page changes alone, in a shadow root on a page that is scrolled: the switch stays under the finger', async ({ page }) => {
  await open(page, 'language', { shadow: true, before: '<div style="height: 900px"></div>', box: 'height: 400px', after: '<div style="height: 900px"></div>' });
  await page.evaluate(() => scrollTo(0, 700));
  const was = await to(page, 'pt-PT').boundingBox();
  await to(page, 'pt-PT').click(); await expect(page.locator('h1')).toHaveText('A loja');
  expect((await to(page, 'pt-PT').boundingBox())!.y).toBe(was!.y);
});
for (const own of [true, false]) test(`the whole page, ${own ? 'its words by the switch' : 'drawn again by the app with other nodes'}: the language of the document, its title, and the place under a bar that stays`, async ({ page }) => {
  const draw = `const draw = lang => { const w = DATA.words[lang]; document.getElementById('text').innerHTML = Object.entries(w).filter(([k]) => /^p/.test(k)).map(([k, t]) => '<p id="' + k + '">' + t + '</p>').join(''); };`;
  await open(page, 'language', { bare: `<div style="position: sticky; top: 0; background: white">${BAR}</div>`, box: 'display: contents', after: `<div id="text">${PAGE}</div>`, data: own ? WORDS : { ...WORDS, words: WORDS.words }, script: own ? '' : `${draw} part.addEventListener('partchange', e => { if (e.detail.phase === 'change') draw(e.detail.lang); }); lib.fill = (f => (p, d) => f(p, { ...d, words: null }))(lib.fill);`.replace('lib.fill = (f => (p, d) => f(p, { ...d, words: null }))(lib.fill);', 'delete DATA.words.ar;') });
  if (!own) await run(page, 'lib.fill(part, { languages: DATA.languages.slice(0, 2), at: "en" })');
  await page.evaluate(() => scrollTo(0, 700));
  const [id, top] = await line(page);
  await to(page, 'pt-PT').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT'); if (own) expect(await page.title()).toBe('A loja');
  await expect(page.locator(`#${id}`)).toContainText('Linha');
  expect(Math.abs(await topOf(page, id) - top)).toBeLessThanOrEqual(2); expect(await page.evaluate(() => scrollY)).toBeGreaterThan(900);
  await to(page, 'en').click(); expect(Math.abs(await topOf(page, id) - top)).toBeLessThanOrEqual(2);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
test('a switch in a shadow root with no `page`: all in that root changes and its host has the language; the document stays as it is', async ({ page }) => {
  await open(page, 'language', { shadow: true, bare: `<div style="position: sticky; top: 0; background: white">${BAR}</div>`, box: 'display: contents', after: PAGE });
  await page.evaluate(() => scrollTo(0, 500));
  const [id, top] = await line(page);
  await to(page, 'pt-PT').click();
  await expect(page.locator('h1')).toHaveText('A loja'); await expect(page.locator('#host')).toHaveAttribute('lang', 'pt-PT'); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(Math.abs(await topOf(page, id) - top)).toBeLessThanOrEqual(2);
});
test('nodes with no id, drawn again: the same place in the structure is held', async ({ page }) => {
  await open(page, 'language', { bare: `<div style="position: sticky; top: 0; background: white">${BAR}</div>`, box: 'display: contents', after: '<div id="text"></div>', script: `const draw = lang => { document.getElementById('text').innerHTML = '<ol>' + Object.entries(DATA.words[lang]).filter(([k]) => /^p/.test(k)).map(([, t]) => '<li>' + t + '</li>').join('') + '</ol>'; }; draw('en'); part.addEventListener('partchange', e => { if (e.detail.phase === 'change') draw(e.detail.lang); });` });
  await page.evaluate(() => scrollTo(0, 200));
  const at = () => page.evaluate(() => { const all = [...document.querySelectorAll('li')], i = all.findIndex(p => p.getBoundingClientRect().top >= 50); return [i, Math.round(all[i].getBoundingClientRect().top)]; });
  const [i, top] = await at();
  await to(page, 'pt-PT').click();
  expect(Math.abs(await page.locator('li').nth(i).evaluate(e => e.getBoundingClientRect().top) - top)).toBeLessThanOrEqual(2);
});
test('a switch that goes with the text stays under the finger', async ({ page }) => {
  await open(page, 'language', { before: PAGE, bare: BAR, after: PAGE.replace(/id="p/g, 'id="q') });
  await to(page, 'pt-PT').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, 200));
  const was = await to(page, 'pt-PT').boundingBox();
  await to(page, 'pt-PT').click();
  expect(Math.abs((await to(page, 'pt-PT').boundingBox())!.y - was!.y)).toBeLessThanOrEqual(1);
});
test('words that come later: the page stays whole in the old language until they are here; when they do not come it stays there and says so; the last tap wins', async ({ page }) => {
  await open(page, 'language', { box: 'height: 500px', script: `window.gates = {}; part.addEventListener('partchange', e => { if (e.detail.phase === 'change') e.detail.until = new Promise((yes, no) => { gates[e.detail.lang] = { yes, no }; }); });` });
  const title = page.locator('h1'), scope = page.locator('[data-el="page"]');
  await to(page, 'pt-PT').click();
  await expect(to(page, 'pt-PT')).toHaveAttribute('aria-busy', 'true'); await expect(title).toHaveText('The shop'); await expect(scope).toHaveAttribute('lang', 'en'); await expect(to(page, 'en')).toBeChecked();
  await run(page, "gates['pt-PT'].yes({ title: 'A loja nova' })");
  await expect(title).toHaveText('A loja nova'); await expect(scope).toHaveAttribute('lang', 'pt-PT'); expect(await to(page, 'pt-PT').getAttribute('aria-busy')).toBeNull();
  await to(page, 'en').click(); await run(page, 'gates.en.no(new Error("no network"))');
  await expect.poll(async () => (await told(page)).at(-1)).toEqual({ phase: 'fail', lang: 'en', from: 'pt-PT', by: 'hand' });
  await expect(title).toHaveText('A loja nova'); await expect(to(page, 'pt-PT')).toBeChecked();
  await to(page, 'en').click(); await to(page, 'ar').click();
  await run(page, 'gates.ar.yes()'); await expect(scope).toHaveAttribute('lang', 'ar'); await run(page, 'gates.en.yes()'); await drawnAfter(page, 50); await expect(scope).toHaveAttribute('lang', 'ar');
});
test('with keys: one stop, the arrows choose; the app can refuse; a language that is not there is an error', async ({ page }) => {
  await open(page, 'language', { box: 'height: 500px' });
  await page.keyboard.press('Tab'); expect(await focused(page)).toBe('English');
  await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Português'); await expect(page.locator('h1')).toHaveText('A loja');
  await page.keyboard.press('Home'); await expect(page.locator('h1')).toHaveText('The shop'); expect((await told(page)).every(t => t.by === 'key')).toBe(true);
  await run(page, "part.addEventListener('partchange', e => e.preventDefault())");
  await to(page, 'pt-PT').click(); await expect(page.locator('h1')).toHaveText('The shop'); await expect(to(page, 'en')).toBeChecked(); expect(await page.locator('[tabindex="0"]').evaluateAll(all => all.map(b => b.textContent))).toEqual(['English']);
  expect(await run(page, "lib.change(part, 'xx').then(() => '', e => e.message)")).toContain('"xx" is not one of en, pt-PT, ar');
  expect(await run(page, "(() => { try { lib.fill(part, { languages: [{ id: 'en', name: 'English' }] }); } catch (e) { return e.message; } })()")).toContain('two languages or more');
});
test('words go into words: markup in a word is text, a link keeps its place in a sentence, an address is no attribute for words', async ({ page }) => {
  await open(page, 'language', { box: 'height: 500px' });
  await page.locator('[data-el="page"]').evaluate(p => { p.innerHTML = '<p data-t="a">x</p><p data-t="b">See <a href="#x" data-t="c">here</a></p>'; });
  await run(page, "lib.fill(part, { ...DATA, words: { en: { a: '<img src=x onerror=alert(1)>', b: 'See ', c: 'here' }, 'pt-PT': { b: 'Veja ', c: 'aqui' } } })");
  await expect(page.locator('p[data-t="a"]')).toHaveText('<img src=x onerror=alert(1)>'); await expect(page.locator('img')).toHaveCount(0);
  await to(page, 'pt-PT').click(); await expect(page.locator('p[data-t="b"]')).toHaveText('Veja aqui'); await expect(page.locator('p a')).toHaveAttribute('href', '#x');
  await page.locator('[data-el="page"]').evaluate(p => { p.innerHTML = '<a data-t-attr="href:a">x</a>'; });
  expect(await run(page, "(() => { try { lib.fill(part, DATA); } catch (e) { return e.message; } })()")).toContain('"href" is no attribute with words');
});
test('best(): what the app remembers, then what the person speaks, then the first one', async ({ page }) => {
  await open(page, 'language', { box: 'height: 500px' });
  expect(await run(page, "[lib.best(['en', 'pt-PT'], ['fr', 'pt-BR', 'en']), lib.best(['en', 'pt-PT'], ['pt-PT'], 'en'), lib.best(['en', 'de'], ['ja']), lib.best(['zh-Hant', 'en'], ['EN-gb'])]")).toEqual(['pt-PT', 'en', 'en', 'en']);
});
