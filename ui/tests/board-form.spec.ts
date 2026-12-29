// The plain fields and buttons of the switchboard, and the parts of a form: they stand in the groups of their parts (board_build.py, groups()). How they are drawn is judged by ui/front-check.mjs.
// First: python3 ui/gallery/board_build.py --one-file --files
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { DESK, FORM as TILES, LOOKS, MODES } from './looks';
import { allDressed, drawn, drawnAfter } from './drawn';

const OUT = new URL('../gallery/out/', import.meta.url), FILE = new URL('switchboard.html', OUT).href;
const theme = (page: Page, name: string) => page.locator(`#themes [value="${name}"]`);
let noise: string[] = [];
test.beforeEach(({ page }) => { noise = []; page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); }); page.on('pageerror', e => noise.push(String(e))); });
test.afterEach(() => { expect(noise).toEqual([]); });
/** What the look put into the tile of the text field: its classes, or the place of a look that the base draws, which has no class. Two looks of the base have the same. */
const DRESS = `[...tile.querySelectorAll('[data-cell] *')].map(e => e.className + (e.dataset.place ?? '')).join('|')`;
const dress = (page: Page) => page.locator('#grid').evaluate((h, sign) => new Function('tile', `return ${sign}`)(h.shadowRoot!.querySelector('[data-item="text-field"]')) as string, DRESS);

for (const [width, columns] of [[320, 1], [390, 1], [768, 2], [1440, 4]]) test(`${width} px: in ${columns} columns, one place in each look and mode, and each control is 44 px or more and in its tile`, async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width, height: 900 });
  await page.goto(FILE);
  await page.locator('#grid [data-item="text-field"]').evaluate(e => e.scrollIntoView());
  await expect(page.locator('#grid')).toBeInViewport();
  let first: unknown;
  for (const look of LOOKS) for (const mode of MODES) {
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    if (await page.locator('html').getAttribute('data-mode') !== mode) await page.locator('#mode').evaluate((e: HTMLElement) => e.click());
    await expect(page.locator('#grid')).toHaveAttribute('data-mode', mode);
    await allDressed(page);
    const m = await page.locator('#grid').evaluate(host => {
      const root = host.shadowRoot!, box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }, bad: string[] = [];
      for (const cell of root.querySelectorAll('[data-board-plain] > [data-cell]')) {
        const c = cell.getBoundingClientRect();
        for (const e of cell.querySelectorAll('input, textarea, button, select')) {
          // the words of a checkbox are its place too; a table scrolls in its own box
          const r = (e.closest('label') ?? e).getBoundingClientRect();
          if (e.closest('table') || e.matches('[data-part="month"] > [data-el="input"][hidden]')) continue; // the value of a month is in an input that nobody sees: its days are the buttons
          // what is in a closed box has no place, and so has a part that waits for its drawing in this look
          if (e.closest('[popover]:not(:popover-open), dialog:not([open])') || cell.hasAttribute('data-board-waits')) continue;
          // the value of a combobox: an input that nobody sees
          if (e.matches('[data-el="value"][hidden]')) continue;
          // the button for a new QR code: it comes when the code is too old. The front check measures it then
          if (e.matches('[data-part="qr-code"] [data-el="again"][hidden]')) continue;
          // the four ways over a picture come when it is nearer. The front check measures them then
          if (e.closest('[data-part="compare"] > [data-el="foot"] > [data-el="moves"][hidden]')) continue;
          // the value of a pick in levels: an input that nobody sees and no key reaches. The button in the same field is measured
          if (e.matches('[data-part="pick-in-levels"] > [data-el="input"][aria-hidden="true"][tabindex="-1"]')) continue;
          // a tool with no room in the row is in the menu
          if (e.hasAttribute('data-away')) continue;
          // a place of the numbers that a narrow row, or a short list, does not need
          if (e.matches('[data-part="pagination"] [data-el="page"][hidden]')) continue;
          // the tag of an answer that is not picked
          if (e.closest('[data-part="tag-field"] [data-part="tag"][hidden]')) continue;
          // the field of a column stands in its cell while that is open, and else it waits beside the table
          if (e.closest('[data-part="cells-to-edit"] > [data-el="fields"][hidden]')) continue;
          // a value that is edited, or is not: the other half has no place; and a file that did not fail has no button to try it again
          if (e.closest('[data-part="edit-in-place"] [hidden], [data-part="upload"] [data-el="row"][hidden]') || e.matches('[data-part="upload"] [data-el="again"][hidden]')) continue;
          // the fields of the steps where one is not: one step is there at a time
          if (e.closest('[data-part="form-steps"] [data-el="page"][hidden]')) continue;
          // the buttons that move a bar come with a bar in the hand. The front check measures them there
          if (e.closest('[data-part="plan"] [data-el="tools"][hidden]')) continue;
          // nothing here, and the button after a bad end: the work table shows them in their state
          if (e.closest('[data-part="work-table"] [hidden]')) continue;
          // the box that carries "all of the list", which nobody sees, and its button, which comes when the whole page is ticked
          if (e.matches('[data-el="entire"][hidden], [data-el="every"][hidden]')) continue;
          // the button for a first rule comes when there is none, and a test that asks for no value has no field
          if (e.matches('[data-part="filter-rules"] [hidden]')) continue;
          // the values that go with the form: an input that nobody sees
          if (e.matches('[data-part="two-lists"] > [data-el="value"][type="hidden"]')) continue;
          // the value of a text editor: a textarea that nobody sees; the area under it is what one writes in
          if (e.matches('[data-part="text-editor"] > [data-el="input"][aria-hidden="true"][tabindex="-1"]')) continue;
          // what is said about a write that is on its way or failed, and a list with nothing in it
          if (e.closest('[data-part="comments"] [hidden]')) continue;
          // the word "New" at a note that was seen, and the words for a list with none
          if (e.matches('[data-part="old-notes"] [hidden]')) continue;
          // the strip over the app shows one message at a time: the others wait
          if (e.closest('[data-part="app-message"] [data-el="message"][hidden]')) continue;
          // the button that closes the menu is there when it lies over the page
          if (e.matches('[data-part="side-nav"]:not([popover]) [data-el="close"]')) continue;
          if (r.height < 43.9 || r.width < 43.9) bad.push(`${(e as HTMLInputElement).id || e.textContent}: ${r.width} x ${r.height}`);
          if (r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom) bad.push(`${(e as HTMLInputElement).id || e.textContent}: out of its tile`);
        }
      }
      return { cells: [...root.querySelectorAll('[data-board-plain]')].map(box), bad };
    });
    expect(m.bad, `${look} ${mode}`).toEqual([]);
    expect(m.cells, `${look} ${mode}`).toEqual(first ??= m.cells);
    expect(new Set(m.cells.map(c => c[0])).size).toBe(columns);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the states are native, and a screen reader hears them', async ({ page }) => {
  await page.goto(FILE);
  const form = page.locator('#grid');
  expect(await form.locator('[data-board-plain]').count()).toBe(Object.keys(TILES).length + Object.keys(DESK).length);
  await expect(form.locator('[data-item="text-field"]').getByRole('textbox', { name: 'Name', exact: true })).toHaveValue('Slow water');
  await expect(form.getByRole('textbox', { name: 'Place' })).toHaveAttribute('placeholder', 'Town or beach');
  await expect(form.getByRole('textbox', { name: 'Password' })).toHaveAttribute('type', 'password');
  await expect(form.locator('[data-item="typed-fields"] [type="date"]')).toHaveValue('2026-12-24');
  await expect(form.getByRole('textbox', { name: 'Notes' })).toHaveJSProperty('localName', 'textarea');
  await expect(form.getByLabel('Number, read only')).not.toBeEditable();
  await expect(form.getByLabel('Code, disabled')).toBeDisabled();
  await expect(form.getByRole('button', { name: 'Saving' })).toHaveAttribute('aria-busy', 'true');
  await expect(form.locator('[data-item="form-buttons"]').getByRole('button', { name: 'Send' })).toBeDisabled();
  // the error is true: it goes when the address is right, and comes back when it is wrong and the person leaves the field
  const mail = form.getByLabel('Email'), error = page.getByText('Write an address with an @.');
  await expect(mail).toHaveAttribute('aria-invalid', 'true');
  await expect(mail).toHaveAccessibleDescription('Write an address with an @.');
  await mail.fill('sea@example.org');
  await expect(error).toBeHidden();
  await expect(mail).toHaveAttribute('aria-invalid', 'false');
  await mail.fill('sea');
  await expect(error).toBeHidden();
  await mail.blur();
  await expect(error).toBeVisible();
});

test('out of view a tile waits: a change of look dresses it when it comes near, or when no other change comes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  await drawnAfter(page, 100);
  const own = await dress(page);
  // the change, what the far tile is directly after it, and what it is when it comes near before the pause is over
  const swap = (look: string, near: boolean) => page.evaluate(async ([look, near, sign]) => {
    const grid = document.getElementById('grid')!.shadowRoot!, tile = grid.querySelector('[data-item="text-field"]')!, of = new Function('tile', `return ${sign}`), say = () => [of(tile), tile.querySelector<HTMLElement>('[data-cell]')!.style.contentVisibility];
    document.querySelector<HTMLElement>(`#themes [value="${look}"]`)!.click();
    const first = say(), from = performance.now();
    if (near) tile.scrollIntoView();
    while (say()[1] && performance.now() - from < 5000) await new Promise(requestAnimationFrame);
    return { first, then: say(), seen: near || tile.getBoundingClientRect().top > innerHeight };
  }, [look, near, DRESS] as const);
  const rest = await swap(LOOKS[1], false);
  expect(rest.seen, 'it is out of view').toBe(true);
  expect(rest.first, 'far below: it waits, and nobody sees the look before').toEqual([own, 'hidden']);
  expect(rest.then[0], 'no other change came').not.toBe(own);
  expect(rest.then[1]).toBe('');
  const came = await swap(LOOKS[0], true);
  expect(came.first).toEqual([rest.then[0], 'hidden']);
  expect(came.then, 'it came near').toEqual([own, '']);
});

test('a change of look keeps what a person typed, the focus and the caret; a field that nobody sees is dressed too', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  const form = page.locator('#grid');
  const [first, second, third] = LOOKS, own = await dress(page);
  await theme(page, second).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', /./);
  await page.locator('#grid [data-item="text-field"]').evaluate(e => e.scrollIntoView());
  await expect.poll(() => dress(page)).not.toBe(own);
  const place = form.getByRole('textbox', { name: 'Place' });
  await place.fill('Aljezur and back');
  await place.evaluate((e: HTMLInputElement) => { e.focus(); e.setSelectionRange(3, 5); });
  await form.getByRole('textbox', { name: 'Notes' }).fill('Two lines\nof words');
  await place.focus();
  await place.evaluate((e: HTMLInputElement) => e.setSelectionRange(3, 5));
  for (const look of [third, first, ...LOOKS.slice(-2)]) {
    const was = await dress(page);
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    await expect.poll(() => dress(page), look).not.toBe(was);
    await expect(place).toBeFocused();
    expect(await place.evaluate((e: HTMLInputElement) => [e.value, e.selectionStart, e.selectionEnd]), look).toEqual(['Aljezur and back', 3, 5]);
    await expect(form.getByRole('textbox', { name: 'Notes' })).toHaveValue('Two lines\nof words');
  }
});

test('one tile in all looks: a tap on its name, the word of each look, and the way back to the tile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  for (const [name, word] of Object.entries(TILES)) {
    await page.getByRole('button', { name: `${word} in all looks`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`part=${name}`));
    await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length);
    expect(await page.locator('.one').evaluateAll(all => all.filter(b => { const c = b.shadowRoot!.querySelector('[data-cell]')!, r = c.getBoundingClientRect(); return [...c.querySelectorAll('input, textarea, button, p')].some(e => { const q = e.getBoundingClientRect(); return !e.closest('table') && q.height && (q.bottom > r.bottom + 1 || q.right > r.right + 1); }); }).length), `${name}: out of its tile`).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: `${word} in all looks`, exact: true })).toBeFocused();
  }
});

test('with no script the fields are there, in the look of their page', async ({ browser }) => {
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), still = await plain.newPage();
  for (const look of [LOOKS[1], LOOKS.at(-1)]) {
    await still.goto(new URL(`site/${look}/index.html`, OUT).href);
    await expect(still.getByLabel('Email')).toBeVisible();
    expect((await still.getByRole('textbox', { name: 'Name', exact: true }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await plain.close();
});

test('the button that empties the search is over the input, also while the input has the focus: in each look', async ({ page }) => {
  await page.goto(FILE);
  await page.locator('#grid [data-item="text-field"]').evaluate(e => e.scrollIntoView());
  for (const look of LOOKS) {
    await theme(page, look).evaluate((e: HTMLElement) => e.click());
    const search = page.locator('#grid [data-item="search"] [data-part="search"]'), input = search.locator('[data-el="input"]');
    await input.fill('rain');
    await expect(input).toBeFocused();
    // the click waits for two frames, and in WebKit with no graphics card one alone came after 4 s: the 3 s are for a button that something covers
    await drawn(page);
    await search.locator('[data-el="clear"]').click({ timeout: 3000 });
    await expect(input, look).toHaveValue('');
  }
});

test('the sign of a date follows the look and not the device: it is dark by day and light by night', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const mode of ['light', 'dark']) {
    await page.goto(`${FILE}?theme=portfolio&mode=${mode}`);
    // a page round it that takes both from the device, as an app or a site can
    await page.evaluate(() => { document.head.append(Object.assign(document.createElement('meta'), { name: 'color-scheme', content: 'light dark' })); });
    await page.locator('#grid [data-item="text-field"]').evaluate(e => e.scrollIntoView());
    await expect(page.locator('#grid')).toHaveAttribute('data-mode', mode);
    expect(await page.locator('#grid [data-item="typed-fields"] [type="date"]').evaluate(e => getComputedStyle(e).colorScheme), mode).toBe(mode);
  }
});

test('esc by day on a dark device: the group comes in its light and does not fade to it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => { const seen: string[] = (window as any).seen = []; (window as any).drawn = 0; const look = () => { const h = document.getElementById('grid'); if (h?.dataset.mode === 'light') { (window as any).drawn++; const c = getComputedStyle(h).getPropertyValue('--b1'); if (seen.at(-1) !== c) seen.push(c); } requestAnimationFrame(look); }; look(); });
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await page.locator('#grid [data-item="text-field"]').evaluate(e => e.scrollIntoView());
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'light');
  // 400 ms, and 24 frames in them or after them: on a busy machine WebKit draws none for a while, and then there is no colour to ask for
  await drawnAfter(page, 400); await page.waitForFunction(() => (window as any).drawn >= 24);
  expect(await page.evaluate(() => (window as any).seen), 'one colour from the first frame').toHaveLength(1);
  // a hand on the switch, with the group in view, still gets the fade of the look
  // asked in the frames right after it, and not by a second question: where a frame takes 1 s the fade is over by then
  expect(await page.locator('#grid').evaluate(async h => { document.getElementById('mode')!.click(); let most = 0; for (let i = 0; i < 4; i++) { most = Math.max(most, h.getAnimations().length); await new Promise(requestAnimationFrame); } return most; })).toBeGreaterThan(0);
});

test('the search counts what it finds', async ({ page }) => {
  await page.goto(FILE);
  const search = page.locator('#grid [data-item="search"] [data-part="search"]'), input = search.locator('[data-el="input"]'), found = search.locator('[data-el="found"]');
  await expect(found).toHaveText('2 of 14 recordings');
  for (const [words, said] of [['Choir', '2 of 14 recordings'], ['take', '2 of 14 recordings'], ['the', '5 of 14 recordings'], ['zz', '0 of 14 recordings'], ['', '14 recordings'], ['rain', '2 of 14 recordings']]) { await input.fill(words); await expect(found, words).toHaveText(said); }
  await search.locator('[data-el="clear"]').click();
  await expect(found).toHaveText('14 recordings');
});

test('the parts of a desktop app: a look that does not draw one says so in its tile, in the view of one part too; one that does opens it, and a change of look keeps the size of the page', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto(`${FILE}?theme=ram`); await allDressed(page);
  const seen = () => page.locator('#grid .undrawn').evaluateAll(all => all.filter(e => e.getClientRects().length).map(e => (e as HTMLElement).slot));
  const high = () => page.evaluate(() => document.getElementById('grid')!.getBoundingClientRect().height);
  expect((await seen()).sort()).toEqual((JSON.parse(readFileSync(new URL('../lib/undrawn.json', import.meta.url), 'utf8')).looks.ram as string[]).filter(n => !n.startsWith('*')).map(n => `undrawn-${n}`).sort());
  await expect(page.locator('#grid [data-item="message-to-close"] button').first()).not.toBeVisible(); await expect(page.locator('#grid [data-item="select"] select').first()).toBeVisible();
  const was = await high();
  await theme(page, 'rcl').evaluate((e: HTMLElement) => e.click()); await allDressed(page);
  expect(await seen()).toEqual([]); expect(await high()).toBe(was);
  const opener = page.locator('#grid [data-item="menu"] [data-el="opener"]'), menu = page.locator('#grid #actions');
  await opener.click(); await expect(menu).toBeVisible(); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await expect(page.locator('#grid #send-to')).toBeVisible();
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await expect(menu).not.toBeVisible();
  // the level below stands right after its item, as the pattern says, also where a look has dressed it
  expect(await page.locator('#grid #send-to').evaluate(e => e.previousElementSibling!.getAttribute('popovertarget'))).toBe('send-to');
  await page.goto(`${FILE}?theme=rcl&part=menu`);
  const tiles = page.locator('#compare-list > li'); await expect(tiles).toHaveCount(LOOKS.length);
  await expect(tiles.filter({ hasText: 'Not drawn yet.' })).toHaveCount(LOOKS.length - 4); // the base draws it in four
});
