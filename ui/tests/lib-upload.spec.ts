// An upload on the bare markup: a native file input over a place for files, and a row for each file that says how far it is and what became of it.
// Read: carbondesignsystem.com/components/file-uploader/accessibility/ and design-system.service.gov.uk/components/file-upload/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { bare, open } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('filechooser', () => {}); }); // from the start: a listener that comes with the press is too late now and then, with a bare input too
test.afterEach(() => { expect(errors).toEqual([]); });

type Sent = { name: string; mimeType: string; buffer: Buffer };
const file = (name: string, size = 2000, mimeType = 'application/pdf'): Sent => ({ name, mimeType, buffer: Buffer.alloc(size) });
const input = (page: Page) => page.locator('#bills'), rows = (page: Page) => page.locator('[data-el="row"]:not([hidden])'), row = (page: Page, name: string) => rows(page).filter({ has: page.locator('[data-el="label"]', { hasText: name }) });
const names = (page: Page) => page.locator('[data-el="row"]:not([hidden]) [data-el="label"]').allTextContents();
const line = (page: Page, name: string, which: string) => row(page, name).locator(`[data-el="${which}"]`);
/** The markup with no file yet, and with room for three. */
const EMPTY = bare('upload').replace(/(<ul data-el="rows"[^>]*)>[^]*(<li data-el="row" hidden>[^]*?<\/li>)[^]*<\/ul>/, (_, list, row) => `${list} hidden>${row.repeat(3)}</ul>`).replaceAll('4 files', '3 files');
/** With room for one file: what goes away leaves its row to the next one. */
const single = (html: string) => html.replace(/(<li data-el="row" hidden>[^]*?<\/li>)[^]*<\/ul>/, '$1</ul>');
const PAGE = `<form id="f"><button type="button" id="before">Before</button>${EMPTY.replace('type="file"', 'type="file" required')}<button type="reset" id="reset">Reset</button></form>`, ONE = PAGE.replace(' multiple', '');
/** What goes with the form. */
const sent = (page: Page) => page.evaluate(() => [...new FormData((window as any).root.getElementById('f'))].map(([, v]) => (v as File).name));
/** window.log: what the app hears; window.job[name]: the item of a file. It says no when window.not is the word. */
const APP = `Object.assign(window, { log: [], job: {} }); const nameOf = i => i.file?.name ?? 'one of the page';
  root.addEventListener('partchange', e => { const d = e.detail; if (!d.what) return; for (const i of d.items ?? []) job[nameOf(i)] = i; log.push(d.what === 'add' ? 'add ' + d.items.map(nameOf).join('+') + (d.refused.length ? ' refused ' + d.refused.map(i => nameOf(i) + ':' + i.why).join('+') : '') + (d.left ? ' left ' + d.left : '') + (d.replaces.length ? ' for ' + d.replaces.map(nameOf) : '') : d.what + ' ' + nameOf(d.item)); if (window.not === d.what) e.preventDefault(); });
  for (const t of ['input', 'change']) root.getElementById('bills').addEventListener(t, e => { const words = [...e.target.files].map(f => f.name).join('+'); if (t === 'input') window.first = words; else log.push(words === first ? 'change ' + words : 'the two events differ'); });`;
const heard = (page: Page) => page.evaluate(() => (window as any).log.splice(0) as string[]);
const call = (page: Page, what: 'went' | 'arrived' | 'failed', name: string, ...rest: unknown[]) => page.evaluate(([what, name, rest]) => (window as any).lib.upload[what as string]((window as any).job[name as string], ...rest as unknown[]) as boolean, [what, name, rest]);
/** Files that are dragged over an element and dropped there: the events that a browser sends. */
const drag = (page: Page, selector: string, files: { name: string; type?: string; size?: number }[], types = ['dragenter', 'dragover', 'drop']) => page.evaluate(([selector, files, types]) => {
  const data = new DataTransfer(); for (const f of files as any[]) data.items.add(new File([new Uint8Array(f.size ?? 2000)], f.name, { type: f.type ?? 'application/pdf' }));
  return (types as string[]).map(type => { const e = new DragEvent(type, { bubbles: true, composed: true, cancelable: true, dataTransfer: data }); (window as any).one(selector).dispatchEvent(e); return e.defaultPrevented; });
}, [selector, files, types] as const);
const pick = async (page: Page, key: string, ...files: Sent[]) => { const window = page.waitForEvent('filechooser'); await page.keyboard.press(key); await (await window).setFiles(files); };

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: pick files, one fails, try it again, take one away, and the focus goes on', async ({ page }) => {
    await open(page, PAGE, { shadow, app: APP }); await expect(page.locator('[data-el="rows"]')).toBeHidden(); await page.getByRole('button', { name: 'Before' }).focus(); await page.keyboard.press('Tab'); await expect(input(page)).toBeFocused();
    await expect(input(page)).toHaveAccessibleName('Bills Choose files, or drop them here'); await expect(input(page)).toHaveAccessibleDescription('PDF or picture, up to 5 MB. At most 3 files');
    await pick(page, 'Enter', file('may.pdf'), file('june.pdf')); await expect(input(page)).toBeFocused(); expect(await names(page)).toEqual(['may.pdf', 'june.pdf']); expect(await heard(page)).toEqual(['add may.pdf+june.pdf', 'change may.pdf+june.pdf']);
    await pick(page, 'Space', file('july.png', 1500, 'image/png')); expect(await names(page)).toEqual(['may.pdf', 'june.pdf', 'july.png']); expect(await sent(page)).toEqual(['may.pdf', 'june.pdf', 'july.png']); expect(await heard(page)).toEqual(['add july.png', 'change may.pdf+june.pdf+july.png']);
    // the app sends them: one arrives, one does not
    await call(page, 'went', 'may.pdf', .4); await expect(page.getByRole('progressbar', { name: 'may.pdf' })).toHaveAttribute('aria-valuetext', '40%'); await expect(line(page, 'may.pdf', 'value')).toHaveText('40%'); await expect(line(page, 'may.pdf', 'start')).toBeVisible();
    await call(page, 'arrived', 'may.pdf'); await expect(line(page, 'may.pdf', 'done')).toHaveText('may.pdf Is here'); await expect(line(page, 'may.pdf', 'done')).toBeVisible(); await expect(line(page, 'may.pdf', 'start')).toBeHidden();
    await call(page, 'went', 'june.pdf', .7); await call(page, 'failed', 'june.pdf'); await expect(line(page, 'june.pdf', 'failed')).toHaveText('june.pdf Did not arrive. Try it again'); await expect(line(page, 'june.pdf', 'failed')).toBeVisible(); expect(await sent(page)).toEqual(['may.pdf', 'july.png']);
    await expect(page.getByRole('button', { name: /^Try again/ })).toHaveCount(1);
    await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: 'Remove may.pdf' })).toBeFocused(); await page.keyboard.press('Tab'); const again = page.getByRole('button', { name: 'Try again june.pdf' }); await expect(again).toBeFocused();
    await page.keyboard.press('Enter'); expect(await heard(page)).toEqual(['again june.pdf']); await expect(again).toBeFocused(); await expect(again).toHaveAttribute('aria-disabled', 'true'); await page.keyboard.press('Enter'); expect(await heard(page)).toEqual([]); await expect(line(page, 'june.pdf', 'value')).toHaveText('0%');
    await call(page, 'arrived', 'june.pdf'); await expect(again).toHaveCount(0); await expect(page.getByRole('button', { name: 'Remove june.pdf' })).toBeFocused(); expect(await sent(page)).toEqual(['may.pdf', 'june.pdf', 'july.png']);
    // away: the next one, the one before, and then the place for the files
    await page.keyboard.press('Space'); await expect(page.getByRole('button', { name: 'Remove july.png' })).toBeFocused(); expect(await names(page)).toEqual(['may.pdf', 'july.png']); expect(await heard(page)).toEqual(['remove june.pdf', 'change may.pdf+july.png']);
    await page.keyboard.press('Enter'); await expect(page.getByRole('button', { name: 'Remove may.pdf' })).toBeFocused(); await page.keyboard.press('Enter'); await expect(input(page)).toBeFocused(); await expect(page.locator('[data-el="rows"]')).toBeHidden(); expect(await sent(page)).toEqual(['']);
  });
  test('a wrong type and a file that is too large do not get in: a row says why, with no bar, and goes when the next files come', async ({ page }) => {
    await open(page, PAGE, { shadow, app: APP }); await input(page).setInputFiles([file('notes.txt', 20, 'text/plain'), file('film.pdf', 5_000_001), file('may.pdf', 5_000_000)]);
    expect(await names(page)).toEqual(['notes.txt', 'film.pdf', 'may.pdf']); await expect(line(page, 'notes.txt', 'failed')).toHaveText('notes.txt This is no PDF and no picture'); await expect(line(page, 'notes.txt', 'failed')).toBeVisible(); await expect(line(page, 'film.pdf', 'failed')).toHaveText('film.pdf Larger than 5 MB'); await expect(line(page, 'may.pdf', 'failed')).toBeHidden();
    expect(await heard(page)).toEqual(['add may.pdf refused notes.txt:type+film.pdf:size', 'change may.pdf']); expect(await sent(page)).toEqual(['may.pdf']); await expect(page.locator('progress:visible')).toHaveCount(0); await expect(page.getByRole('button', { name: /^Try again/ })).toHaveCount(0); await expect(rows(page).first()).toHaveAttribute('data-refused', '');
    await drag(page, '#bills', [{ name: 'june.PDF', type: '' }]); expect(await names(page)).toEqual(['may.pdf', 'june.PDF']); expect(await sent(page)).toEqual(['may.pdf', 'june.PDF']); // the type is not known, and the end of the name is
    await expect(page.getByRole('alert')).toBeHidden();
  });
  test('dropped files get in as picked ones, the place says that they are over it, and beside it the browser does not open them', async ({ page }) => {
    await open(page, PAGE, { shadow, app: APP }); const area = page.locator('[data-el="area"]'), one = [{ name: 'may.pdf' }];
    await drag(page, '#bills', one, ['dragenter']); await expect(area).toHaveAttribute('data-over', ''); await drag(page, '#bills', one, ['dragleave']); await expect(area).not.toHaveAttribute('data-over', '');
    expect(await drag(page, '#bills', one, ['dragenter', 'dragover', 'drop'])).toEqual([false, true, true]); await expect(area).not.toHaveAttribute('data-over', ''); expect(await names(page)).toEqual(['may.pdf']); expect(await sent(page)).toEqual(['may.pdf']); expect(await heard(page)).toEqual(['add may.pdf', 'change may.pdf']);
    expect(await drag(page, '#before', [{ name: 'june.pdf' }])).toEqual([false, true, true]); expect(await names(page)).toEqual(['may.pdf']);
    // off: it takes nothing
    await input(page).evaluate((e: HTMLInputElement) => { e.disabled = true; }); await drag(page, '#bills', [{ name: 'june.pdf' }]); expect(await names(page)).toEqual(['may.pdf']); await expect(page.getByRole('button', { name: 'Remove may.pdf' })).toHaveAttribute('aria-disabled', 'true'); await page.getByRole('button', { name: 'Remove may.pdf' }).click({ force: true }); expect(await names(page)).toEqual(['may.pdf']);
  });
  test('more files than there are rows: those that fit get in, and it says how many did not', async ({ page }) => {
    await open(page, PAGE, { shadow, app: APP }); await input(page).setInputFiles(['a', 'b', 'c', 'd', 'e'].map(n => file(`${n}.pdf`))); expect(await names(page)).toEqual(['a.pdf', 'b.pdf', 'c.pdf']); await expect(page.getByText('There is room for 3 files. Left out: 2')).toBeVisible(); expect(await heard(page)).toEqual(['add a.pdf+b.pdf+c.pdf left 2', 'change a.pdf+b.pdf+c.pdf']);
    await page.getByRole('button', { name: 'Remove a.pdf' }).click(); await expect(page.locator('[data-el="full"]')).toHaveText(''); await input(page).setInputFiles([file('d.pdf')]); expect(await names(page)).toEqual(['b.pdf', 'c.pdf', 'd.pdf']);
    // a wrong one takes no place from a right one
    await page.getByRole('button', { name: 'Remove b.pdf' }).click(); await input(page).setInputFiles([file('x.txt', 5, 'text/plain'), file('e.pdf')]); expect(await names(page)).toEqual(['c.pdf', 'd.pdf', 'e.pdf']); await expect(page.locator('[data-el="full"]')).toHaveText('x.txt: This is no PDF and no picture');
  });
});

test('a real drag of a file from the device', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'only Chromium can be told to drag a file');
  await open(page, PAGE, { app: APP }); mkdirSync(info.outputDir, { recursive: true }); const path = info.outputPath('may.pdf'); writeFileSync(path, 'x'); const client = await page.context().newCDPSession(page), b = (await input(page).boundingBox())!, data = { items: [], files: [path], dragOperationsMask: 1 };
  for (const type of ['dragEnter', 'dragOver'] as const) await client.send('Input.dispatchDragEvent', { type, x: b.x + 9, y: b.y + 9, data });
  await expect(page.locator('[data-el="area"]')).toHaveAttribute('data-over', ''); await client.send('Input.dispatchDragEvent', { type: 'drop', x: b.x + 9, y: b.y + 9, data }); await expect(rows(page)).toHaveCount(1); expect(await sent(page)).toEqual(['may.pdf']); await expect(page.locator('[data-el="area"]')).not.toHaveAttribute('data-over', '');
});
test('a file that is there already is not added twice; a file that is picked anew after it failed is', async ({ page }) => {
  await open(page, PAGE, { app: APP }); const may = { ...file('may.pdf') }; await drag(page, '#bills', [{ name: 'a.pdf' }]);
  await page.evaluate(() => { const w = window as any, f = w.one('#bills').files[0], data = new DataTransfer(); data.items.add(f); data.items.add(new File(['x'], 'b.pdf', { type: 'application/pdf' })); w.one('#bills').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data })); }); expect(await names(page)).toEqual(['a.pdf', 'b.pdf']);
  await call(page, 'failed', 'b.pdf', 'No space'); await expect(line(page, 'b.pdf', 'why')).toHaveText('No space'); await input(page).setInputFiles([may]); expect(await names(page)).toEqual(['a.pdf', 'b.pdf', 'may.pdf']); expect(await sent(page)).toEqual(['a.pdf', 'may.pdf']);
});
test('one file: a new one takes the place of the old one, and a wrong one does not', async ({ page }) => {
  await open(page, ONE, { app: APP }); await input(page).setInputFiles([file('may.pdf')]); await heard(page); await input(page).setInputFiles([file('june.pdf')]); expect(await names(page)).toEqual(['june.pdf']); expect(await heard(page)).toEqual(['add june.pdf for may.pdf', 'change june.pdf']); expect(await sent(page)).toEqual(['june.pdf']);
  await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); expect(await names(page)).toEqual(['june.pdf', 'x.txt']); expect(await sent(page)).toEqual(['june.pdf']);
  await drag(page, '#bills', [{ name: 'a.pdf' }, { name: 'b.pdf' }]); expect(await names(page)).toEqual(['a.pdf']); await expect(page.locator('[data-el="full"]')).toContainText('Left out: 1');
});
test('one file: the app says no to the new one, and the old one is there as it was; with one row a wrong one says why', async ({ page }) => {
  await open(page, single(ONE), { app: APP }); await input(page).setInputFiles([file('may.pdf')]); await call(page, 'went', 'may.pdf', .4); await page.evaluate(() => { (window as any).not = 'add'; }); await input(page).setInputFiles([file('june.pdf')]);
  expect(await names(page)).toEqual(['may.pdf']); expect(await sent(page)).toEqual(['may.pdf']); await expect(line(page, 'may.pdf', 'value')).toHaveText('40%'); await expect(line(page, 'may.pdf', 'start')).toBeVisible(); expect(await line(page, 'may.pdf', 'bar').evaluate((e: HTMLProgressElement) => e.position)).toBeCloseTo(.4); expect(await call(page, 'arrived', 'may.pdf')).toBe(true); await heard(page);
  await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); expect(await names(page)).toEqual(['may.pdf']); await expect(page.locator('[data-el="full"]')).toHaveText('x.txt: This is no PDF and no picture'); expect((await heard(page))[0]).toBe('add  refused x.txt:type');
  // the row with the focus goes: the focus is on the place
  await page.evaluate(() => { (window as any).not = ''; }); await page.getByRole('button', { name: 'Remove may.pdf' }).focus(); await drag(page, '#bills', [{ name: 'a.pdf' }]); expect(await names(page)).toEqual(['a.pdf']); await expect(input(page)).toBeFocused();
});
test('the error goes when a file that failed arrives after all; a listener can call sync(); a row that the app took out is no more', async ({ page }) => {
  await open(page, PAGE, { app: `${APP} root.addEventListener('partchange', () => sync(root));` }); const error = page.getByText('Add at least one bill'); await input(page).setInputFiles([file('a.pdf')]); await call(page, 'failed', 'a.pdf'); await input(page).evaluate((e: HTMLInputElement) => e.checkValidity()); await expect(error).toBeVisible(); await call(page, 'arrived', 'a.pdf'); await expect(error).toBeHidden();
  await input(page).setInputFiles([file('b.pdf')]); expect(await names(page)).toEqual(['a.pdf', 'b.pdf']); await row(page, 'b.pdf').evaluate(e => e.remove()); expect([await call(page, 'went', 'b.pdf', .5), await call(page, 'arrived', 'b.pdf'), await call(page, 'failed', 'b.pdf')]).toEqual([false, false, false]);
});
test('the field hears it: a missing file is an error, and it goes when one is there', async ({ page }) => {
  await open(page, PAGE); const error = page.getByText('Add at least one bill'); await expect(error).toBeHidden(); await input(page).evaluate((e: HTMLInputElement) => e.checkValidity()); await expect(error).toBeVisible();
  // only a wrong one: still nothing is there
  await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); await expect(error).toBeVisible(); await drag(page, '#bills', [{ name: 'a.pdf' }]); await expect(error).toBeHidden(); await page.getByRole('button', { name: 'Remove a.pdf' }).click(); await expect(error).toBeVisible();
});
test('the app says no: to files, to taking one away, to trying again', async ({ page }) => {
  await open(page, PAGE, { app: APP }); const no = (what: string) => page.evaluate(w => { (window as any).not = w; }, what); await no('add'); await input(page).setInputFiles([file('a.pdf'), file('x.txt', 5, 'text/plain')]); expect(await names(page)).toEqual(['x.txt']); expect(await sent(page)).toEqual(['']);
  await no('remove'); await input(page).setInputFiles([file('b.pdf')]); await page.getByRole('button', { name: 'Remove b.pdf' }).click(); expect(await names(page)).toEqual(['b.pdf']); await no('again'); await call(page, 'failed', 'b.pdf'); await page.getByRole('button', { name: 'Try again b.pdf' }).click(); await expect(line(page, 'b.pdf', 'failed')).toBeVisible();
});
test('a listener can say at once how far it is; what comes late for a file that is gone does nothing to the next one', async ({ page }) => {
  await open(page, single(PAGE), { app: `${APP} root.addEventListener('partchange', e => { for (const i of e.detail.items ?? []) if (i.file.name === 'a.pdf') lib.upload.went(i, .25); });` }); await input(page).setInputFiles([file('a.pdf')]); await expect(line(page, 'a.pdf', 'value')).toHaveText('25%'); await expect(line(page, 'a.pdf', 'start')).toBeVisible();
  await page.getByRole('button', { name: 'Remove a.pdf' }).click(); await input(page).setInputFiles([file('b.pdf')]); expect([await call(page, 'went', 'a.pdf', .9), await call(page, 'arrived', 'a.pdf'), await call(page, 'failed', 'a.pdf'), await call(page, 'went', 'b.pdf')]).toEqual([false, false, false, true]); expect(await names(page)).toEqual(['b.pdf']); expect(await sent(page)).toEqual(['b.pdf']);
  // nobody knows how much there is
  expect(await line(page, 'b.pdf', 'bar').evaluate((e: HTMLProgressElement) => e.position)).toBe(-1); await expect(line(page, 'b.pdf', 'value')).toHaveText(''); await call(page, 'went', 'b.pdf', 7); await expect(line(page, 'b.pdf', 'value')).toHaveText('100%'); expect(await page.evaluate(() => (window as any).lib.upload.itemsOf((window as any).one('[data-part="upload"]')).map((i: any) => i.file.name))).toEqual(['b.pdf']);
});
test('what a line says is heard: it comes after its row, and not with it', async ({ page }) => {
  await open(page, PAGE, { app: 'window.seen = []; new MutationObserver(all => { for (const r of all) if (!r.target.hidden) seen.push([r.target.dataset.el, performance.now()]); }).observe(root, { subtree: true, attributes: true, attributeFilter: ["hidden"] });' }); await input(page).setInputFiles([file('a.pdf')]); await page.getByRole('button', { name: 'Remove a.pdf' }).click(); await page.waitForTimeout(150); await page.evaluate(() => { (window as any).seen = []; });
  await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); await expect(line(page, 'x.txt', 'failed')).toBeVisible(); const seen: [string, number][] = await page.evaluate(() => (window as any).seen), when = (name: string) => seen.find(([el]) => el === name)![1]; expect(when('failed') - when('row')).toBeGreaterThan(80);
});
test('size and percent are written as in the language of the page', async ({ page }) => {
  await open(page, PAGE.replace('<form ', '<form lang="de" '), { app: APP }); await input(page).setInputFiles([file('a.pdf', 2_400_000), file('b.pdf', 81_500), file('c.pdf', 12)]); const size = (name: string) => line(page, name, 'size').evaluate(e => e.textContent!.replace(/\s/g, ' ')); expect([await size('a.pdf'), await size('b.pdf'), await size('c.pdf')]).toEqual(['2,4 MB', '82 kB', '12 Byte']);
  await call(page, 'went', 'a.pdf', .5); expect((await line(page, 'a.pdf', 'value').textContent())!.replace(/\s/g, ' ')).toBe('50 %');
});
for (const shadow of [false, true]) test(`a reset empties the list; files that the app puts in get their rows${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, PAGE, { shadow }); await input(page).setInputFiles([file('a.pdf'), file('x.txt', 5, 'text/plain')]); await page.locator('#reset').click(); await expect(rows(page)).toHaveCount(0); await expect(page.locator('[data-el="rows"]')).toBeHidden(); expect(await sent(page)).toEqual(['']);
  await page.evaluate(() => { const w = window as any, d = new DataTransfer(); d.items.add(new File(['x'], 'old.pdf', { type: 'application/pdf' })); w.one('#bills').files = d.files; w.sync(w.one('[data-part="upload"]')); }); expect(await names(page)).toEqual(['old.pdf']); expect(await sent(page)).toEqual(['old.pdf']);
  await page.evaluate(() => { const w = window as any; w.one('#bills').value = ''; w.sync(w.one('[data-part="upload"]')); }); await expect(rows(page)).toHaveCount(0);
});
test('a folder does not get in, and another file input of the page keeps its files', async ({ page }) => {
  await open(page, `${PAGE}<input type="file" id="other"><p id="own">Own place</p>`, { app: `${APP} DataTransferItem.prototype.webkitGetAsEntry = function () { return { isDirectory: this.getAsFile().name === 'folder.pdf' }; }; root.getElementById('own').addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'link'; window.kept = () => e.dataTransfer.dropEffect; });` });
  await drag(page, '#bills', [{ name: 'folder.pdf' }]); expect(await heard(page)).toEqual(['add  refused folder.pdf:folder']); await expect(line(page, 'folder.pdf', 'size')).toHaveText(''); expect(await drag(page, '#other', [{ name: 'a.pdf' }])).toEqual([false, false, false]);
});
test('the input lies over the whole place, and nobody sees it', async ({ page }) => {
  await open(page, PAGE, { css: '[data-el="area"] { width: 300px; height: 90px }' }); const a = await page.locator('[data-el="area"]').boundingBox(); expect(await input(page).boundingBox()).toEqual(a); await expect(input(page)).toHaveCSS('opacity', '0');
  for (const [x, y] of [[4, 4], [150, 45], [296, 86]]) { const window = page.waitForEvent('filechooser'); await page.mouse.click(a!.x + x, a!.y + y); await window; }
});
test('from right to left a size and a name are read in their own way', async ({ page }) => {
  await open(page, PAGE, { dir: 'rtl' }); await input(page).setInputFiles([file('a.pdf', 2_400_000)]); for (const name of ['size', 'label']) await expect(line(page, 'a.pdf', name)).toHaveCSS('unicode-bidi', 'plaintext');
  // the number is at the left of its unit
  expect(await line(page, 'a.pdf', 'size').evaluate(e => { const at = (from: number, to: number) => { const r = document.createRange(); r.setStart(e.firstChild!, from); r.setEnd(e.firstChild!, to); return r.getBoundingClientRect().x; }; return at(0, 3) < at(4, 6); })).toBe(true);
});
test('the app draws the state: it hears what was picked, and the library writes no row', async ({ page }) => {
  await open(page, PAGE.replace('data-el="upload"', 'data-el="upload" data-controlled'), { app: APP }); await input(page).setInputFiles([file('a.pdf'), file('x.txt', 5, 'text/plain')]); expect(await heard(page)).toEqual(['add a.pdf refused x.txt:type', 'change a.pdf+x.txt']); await expect(rows(page)).toHaveCount(0); await drag(page, '#bills', [{ name: 'b.pdf' }]); expect(await heard(page)).toEqual(['add b.pdf']);
  // the rows are of the app, and so are their buttons
  await page.evaluate(() => { const w = window as any, row = w.one('[data-el="row"]'); w.one('[data-el="rows"]').hidden = row.hidden = false; row.querySelector('[data-el="again"]').hidden = false; row.querySelector('[data-el="again"]').click(); row.querySelector('[data-el="remove"]').click(); });
  expect(await heard(page)).toEqual(['again one of the page', 'remove one of the page']); await expect(rows(page)).toHaveCount(1);
});
test('files that are there already stand in the page: they are counted and can be taken away, and they do not go with the form', async ({ page }) => {
  await open(page, `<form id="f">${bare('upload')}</form>`, { app: APP }); expect(await names(page)).toEqual(['may.pdf', 'june.pdf', 'july.png']); await expect(line(page, 'july.png', 'again')).toBeVisible(); expect(await sent(page)).toEqual(['']);
  await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); expect(await names(page)).toEqual(['may.pdf', 'june.pdf', 'july.png', 'a.pdf']); await expect(page.locator('[data-el="full"]')).toContainText('Left out: 1'); expect(await sent(page)).toEqual(['a.pdf']);
  await page.evaluate(() => { const w = window as any; w.root.addEventListener('partchange', (e: any) => { if (e.detail.what === 'remove') w.gone = [e.detail.item.file, e.detail.item.row.querySelector('[data-el="label"]').textContent]; }); }); await page.getByRole('button', { name: 'Remove june.pdf' }).click(); expect(await page.evaluate(() => (window as any).gone)).toEqual([null, 'june.pdf']); expect(await names(page)).toEqual(['may.pdf', 'july.png', 'a.pdf']); expect(await sent(page)).toEqual(['a.pdf']);
});
test('axe finds nothing: empty, wrong, with files in each state', async ({ page }) => {
  await open(page, `<main><h1>Bills</h1>${PAGE}</main>`, { app: APP }); const clean = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await clean(); await input(page).evaluate((e: HTMLInputElement) => e.checkValidity()); await clean(); await input(page).setInputFiles([file('a.pdf'), file('b.pdf'), file('x.txt', 5, 'text/plain')]); await call(page, 'went', 'a.pdf', .3); await call(page, 'failed', 'b.pdf'); await expect(line(page, 'x.txt', 'failed')).toBeVisible(); await clean(); await call(page, 'arrived', 'a.pdf'); await expect(line(page, 'a.pdf', 'done')).toBeVisible(); await clean();
});
