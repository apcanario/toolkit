// The film of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root. The other host is a route of the test: each request to it is counted.
import { expect, test, type Page } from '@playwright/test';
import { FILM, focused, open, read, run, told } from './book-page';
import { drawnAfter } from './drawn';

const play = (page: Page) => page.locator('[data-play]').first(), stop = (page: Page) => page.locator('[data-stop]').first(), said = (page: Page) => page.locator('[data-el="said"]').first(), film = (page: Page) => page.locator('[data-film]');
const frame = async (page: Page) => (await page.locator('[data-el="frame"]').first().boundingBox())!;
let errors: string[] = [], asked: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = []; asked = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith('http://book.test/')) asked.push(r.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('http://films.test/**', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title><button>pause</button>' }));
});
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('first a still picture of the page itself, and the words that say so; nothing is asked of another host, also not by a hand that is near or by the focus; the tap brings the film into the same place', async ({ page }) => {
    await open(page, 'film', { shadow });
    await expect(page.locator('[data-still]')).toBeVisible(); await expect(said(page)).toHaveText('Plays from Films. Nothing loads from there before you tap.');
    await expect(page.getByRole('group', { name: 'How to tie it' })).toHaveCount(1); await expect(page.getByRole('button', { name: 'Play the film: How to tie it, 2:14' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Open it at Films' })).toHaveAttribute('href', 'http://films.test/42');
    await play(page).hover(); await play(page).focus(); await drawnAfter(page, 150);
    expect(asked).toEqual([]); expect(await page.evaluate(() => document.querySelectorAll('link[rel="preconnect"], link[rel="dns-prefetch"]').length)).toBe(0);
    const was = await frame(page), text = await page.locator('[data-el="text"]').boundingBox();
    expect(Math.abs(was.width / was.height - 16 / 9)).toBeLessThan(0.02);
    await play(page).click();
    await expect(said(page)).toHaveText("It plays from Films. If nothing shows, open it there.");
    expect(asked).toEqual(['http://films.test/embed/42?autoplay=1']);
    expect(await frame(page)).toEqual(was); expect(await film(page).boundingBox()).toEqual(was); expect(await page.locator('[data-el="text"]').boundingBox(), 'the text did not move').toEqual(text);
    await expect(film(page)).toHaveAttribute('title', 'How to tie it'); expect(await run(page, 'root.activeElement.tagName')).toBe('IFRAME');
    await expect(play(page)).toBeHidden();
    await stop(page).click();
    await expect(film(page)).toHaveCount(0); await expect(play(page)).toBeVisible(); expect(await focused(page)).toContain('Play the film'); expect(await frame(page)).toEqual(was);
    expect((await told(page)).map(t => [t.phase, t.by])).toEqual([['play', 'hand'], ['stop', 'hand']]);
  });
  test('with no network the place keeps its size, the words say so and the text is there; when the network is back the words say that, and nothing plays by itself', async ({ page, context }) => {
    await open(page, 'film', { shadow });
    const was = await frame(page);
    await context.setOffline(true);
    await play(page).click();
    await expect(said(page)).toHaveText('There is no network. The film plays when it is back. The text is here.');
    expect(await frame(page)).toEqual(was); await expect(page.locator('[data-el="text"]')).toContainText('It holds'); await expect(film(page)).toHaveCount(0); expect(asked).toEqual([]);
    expect((await told(page)).at(-1)).toEqual({ phase: 'fail', why: 'offline' });
    await context.setOffline(false);
    await expect(said(page)).toHaveText('The network is back. Tap Play.'); await expect(film(page)).toHaveCount(0);
    await play(page).click(); await expect(film(page)).toHaveCount(1); await expect(said(page)).toHaveText("It plays from Films. If nothing shows, open it there.");
  });
});
test('a player that does not answer: after some seconds the words say so, and the still is there again', async ({ page }) => {
  await page.clock.install();
  await page.route('http://films.test/**', () => { /* no answer */ });
  await open(page, 'film');
  const was = await frame(page);
  await play(page).click();
  await expect(said(page)).toHaveText('The film is on its way.');
  await page.clock.fastForward(16_000);
  await expect(said(page)).toHaveText('The film does not come. Try it again, or open it at Films.');
  await expect(film(page)).toHaveCount(0); expect(await frame(page)).toEqual(was); expect((await told(page)).at(-1)).toEqual({ phase: 'fail', why: 'late' });
  expect(await focused(page)).toContain('Play the film');
});
test('one film at a time: the second one stops the first; new words in another language stop nothing', async ({ page }) => {
  await open(page, 'film', { after: `<div id="two">${read('lib/instruments/film.html')}</div>` });
  await run(page, "lib.fill(document.querySelector('#two [data-part]'), { ...DATA, name: 'The other one', src: 'http://films.test/embed/43' })");
  await play(page).click(); await expect(film(page)).toHaveCount(1);
  await page.locator('#two [data-play]').click();
  await expect(film(page)).toHaveCount(1); await expect(film(page)).toHaveAttribute('title', 'The other one'); await expect(said(page)).toContainText('Nothing loads');
  const same = await film(page).elementHandle();
  await run(page, "lib.fill(document.querySelector('#two [data-part]'), { ...DATA, name: 'O outro', src: 'http://films.test/embed/43', lang: 'pt', words: { plays: 'O filme vem de {host}.' } })");
  expect(await same!.evaluate(f => f.isConnected)).toBe(true); await expect(page.locator('#two [data-el="said"]')).toHaveText('O filme vem de Films.');
  expect(asked.length).toBe(2);
});
test('a still of another host is refused, for it would load before a tap; so is an address that is no film', async ({ page }) => {
  await open(page, 'film');
  const why = (data: object) => run(page, `(() => { try { lib.fill(part, { ...DATA, ...${JSON.stringify(data)} }); } catch (e) { return e.message; } })()`);
  expect(await why({ still: 'http://pictures.test/42.jpg' })).toContain('is at pictures.test. Put a copy of it beside the page');
  expect(await why({ src: 'javascript:alert(1)' })).toContain('is no address of a film'); expect(await why({ page: 'javascript:alert(1)' })).toContain('is no address of a page'); expect(await why({ ratio: 'wide' })).toContain('is no ratio');
  expect(asked).toEqual([]);
});
test('a film file of the page itself plays in the video element of the browser; one that is broken says so; a still that does not come leaves the place', async ({ page }) => {
  await open(page, 'film', { data: { ...FILM, src: '/none.mp4', host: undefined, page: undefined, still: '/gone.svg', ratio: '9 / 16' } });
  await expect(said(page)).toHaveText('The film loads when you tap.'); await expect(page.locator('[data-still]')).toBeHidden(); await expect(page.locator('[data-page]')).toBeHidden();
  const was = await frame(page);
  expect(was.height).toBeLessThanOrEqual(844 * 0.68 + 1); expect(Math.abs(was.width / was.height - 9 / 16)).toBeLessThan(0.02);
  await play(page).click();
  await expect(said(page)).toHaveText('The film does not come. Try it again.'); expect(await frame(page)).toEqual(was);
});
test('from 640 px the text stands beside the film; at 320 px nothing is wider than the page and each target has 44 px or more', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await open(page, 'film');
  const place = await frame(page), text = (await page.locator('[data-el="beside"]').boundingBox())!;
  expect(text.x).toBeGreaterThanOrEqual(place.x + place.width - 1); expect(Math.abs(text.y - place.y)).toBeLessThan(2);
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, 'film', { data: { ...FILM, name: 'Donaudampfschifffahrtsgesellschaftskapitänsmütze'.repeat(2), host: 'a-host-with-a-very-long-name.example' } });
  await play(page).click(); await expect(film(page)).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.locator('button:visible, a:visible').evaluateAll(all => all.map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length)).toBe(0);
});
test('the app refuses a film; it plays and stops one itself', async ({ page }) => {
  await open(page, 'film');
  await run(page, "part.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await play(page).click(); await expect(film(page)).toHaveCount(0); expect(asked).toEqual([]);
  expect(await run(page, 'lib.play(part)')).toBe(true); await expect.poll(() => run(page, 'lib.state(part)')).toBe('plays');
  expect(await run(page, 'lib.stop(part)')).toBe(true); expect(await run(page, 'lib.state(part)')).toBe('rest');
});
