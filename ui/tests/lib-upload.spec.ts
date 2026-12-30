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
  root.addEventListener('partchange', e => { const d = e.detail; if (!d.what) return; for (const i of d.items ?? []) job[nameOf(i)] = i; log.push(d.what === 'add' ? 'add ' + d.items.map(nameOf).join('+') + (d.refused.length ? ' refused ' + d.refused.map(i => nameOf(i) + ':' + i.why).join('+') : '') + (d.left ? ' left ' + d.left : '') + (d.replaces.length ? ' for ' + d.replaces.map(nameOf) : '') : d.what + ' ' + (d.items ? d.items.map(nameOf).join('+') : nameOf(d.item))); if (window.not === d.what) e.preventDefault(); });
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

// ---- step AR-23.2: one file that fills the place, a paste, a progress outside of its row, and a function of the app that saves
const VIEW = '<div data-part="file-preview" data-el="preview"><div data-el="text"><span data-el="name"></span><span data-el="size"></span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" alt=""><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>';
const WAY = EMPTY.match(/<div data-part="progress"[^]*?<\/p>\s*<\/div>/)![0], ENDS = '<button type="button" data-el="again" aria-label="Try again" hidden></button><button type="button" data-el="remove" aria-label="Remove"></button>';
/** The rows stand in the area, with one row; its progress stands after the upload. */
const FILLS = PAGE.replace(' multiple', '').replace(/<ul data-el="rows"[^]*<\/ul>/, '').replace(/(<label data-el="call"[^]*?<\/label>)/, `$1<ul data-el="rows" aria-label="Files" hidden><li data-el="row" data-progress="way" hidden>${VIEW}${ENDS}</li></ul>`) + WAY.replace('data-part="progress"', 'data-part="progress" id="way"');
const SAVES = PAGE.replaceAll('<button type="button" data-el="again"', '<button type="button" data-el="save" aria-label="Save" hidden>Save</button><button type="button" data-el="again"').replace('</ul>', '</ul><button type="button" data-el="save-all">Save all</button>');
const svg = (name = 'boat.svg'): Sent => ({ name, mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><path d="M0 0h300v200H0z"/></svg>') });
const paste = (page: Page, selector: string, files: { name: string; type?: string }[]) => page.evaluate(([selector, files]) => { const data = new DataTransfer(); for (const f of files as any[]) data.items.add(new File(['x'], f.name, { type: f.type ?? 'application/pdf' })); const e = new ClipboardEvent('paste', { bubbles: true, composed: true, cancelable: true, clipboardData: data }); ((window as any).one(selector) ?? document.body).dispatchEvent(e); return e.defaultPrevented; }, [selector, files] as const);
/** What the app does with a file is held until the test says how it ends. window.calls: name -> { share, end, signal } */
const SAVER = `${APP} window.calls = {}; window.order = []; const hold = (name, share, signal) => new Promise((yes, no) => { order.push(name); calls[name] = { share, yes, no, signal }; });`, ONE_BY_ONE = `${SAVER} lib.upload.saves(one('[data-part="upload"]'), (item, share, signal) => hold(item.file.name, share, signal));`;
const end = (page: Page, name: string, how: 'yes' | 'no' | 'share', value?: unknown) => page.evaluate(async ([name, how, value]) => { (window as any).calls[name as string][how as string](value); await new Promise(done => setTimeout(done)); }, [name, how, value]), order = (page: Page) => page.evaluate(() => (window as any).order as string[]), stopped = (page: Page, name: string) => page.evaluate(n => (window as any).calls[n].signal.aborted as boolean, name);
const states = (page: Page) => page.locator('[data-el="row"]:not([hidden]) [data-part="progress"]').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.is ?? ''));

test('one file fills the place: its picture, its name and its size; a press picks another one and a drop takes its place; taken away, the place is empty again', async ({ page }) => {
  await open(page, FILLS, { app: APP, css: '[data-el="area"] { width: 300px; min-height: 260px } button { min-width: 44px; min-height: 44px }' }); const area = page.locator('[data-el="area"]'), call_ = page.locator('[data-el="call"]'), seen = async () => (await call_.boundingBox())!.width > 2; expect(await seen()).toBe(true);
  await page.locator('#before').focus(); await page.keyboard.press('Tab'); await pick(page, 'Enter', svg()); const tile = area.locator('[data-part="file-preview"]'); await expect(tile).toHaveAttribute('data-is', 'picture'); await expect(tile.locator('[data-el="name"]')).toHaveText('boat.svg'); await expect(tile.locator('[data-el="size"]')).toHaveText(/byte/); expect(await seen()).toBe(false); await expect(input(page)).toHaveAccessibleName(/Choose files/); expect(await sent(page)).toEqual(['boat.svg']);
  const a = (await area.boundingBox())!, v = (await tile.locator('[data-el="view"]').boundingBox())!; expect(v.width).toBeCloseTo(a.width, 0); for (const [x, y] of [[150, 60], [10, a.height - 20]]) { const chooser = page.waitForEvent('filechooser'); await page.mouse.click(a.x + x, a.y + y); await chooser; }
  await drag(page, '#bills', [{ name: 'june.pdf' }]); await expect(tile.locator('[data-el="name"]')).toHaveText('june.pdf'); await expect(tile).toHaveAttribute('data-is', 'none'); expect(await sent(page)).toEqual(['june.pdf']);
  await page.keyboard.press('Tab'); const remove = page.getByRole('button', { name: 'Remove june.pdf' }); await expect(remove).toBeFocused(); await page.keyboard.press('Enter'); await expect(area.locator('[data-el="rows"]')).toBeHidden(); expect(await seen()).toBe(true); await expect(input(page)).toBeFocused(); expect(await sent(page)).toEqual(['']); await expect(tile.locator('[data-el="name"]')).toHaveText('');
});
test('a file that is refused never fills the place: the line under it says why, and the one that is there stays; the app says no, and it stays too', async ({ page }) => {
  await open(page, FILLS, { app: APP }); const full = page.locator('[data-el="full"]'), name = page.locator('[data-part="file-preview"] [data-el="name"]'); await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); await expect(page.locator('[data-el="rows"]')).toBeHidden(); await expect(full).toHaveText('x.txt: This is no PDF and no picture');
  await input(page).setInputFiles([svg()]); await expect(full).toHaveText(''); await input(page).setInputFiles([file('y.txt', 5, 'text/plain')]); await expect(name).toHaveText('boat.svg'); await expect(full).toHaveText('y.txt: This is no PDF and no picture');
  await call(page, 'went', 'boat.svg', .4); await page.evaluate(() => { (window as any).not = 'add'; }); await input(page).setInputFiles([file('june.pdf')]); await expect(name).toHaveText('boat.svg'); await expect(page.locator('[data-part="file-preview"]')).toHaveAttribute('data-is', 'picture'); await expect(page.locator('#way [data-el="value"]')).toHaveText('40%'); await expect(page.locator('#way')).toBeVisible(); expect(await sent(page)).toEqual(['boat.svg']);
});
test('a progress that stands outside of its row: it comes and goes with the file, says each end, and has the reason', async ({ page }) => {
  await open(page, FILLS, { app: APP }); const way = page.locator('#way'); await expect(way).toBeHidden(); await input(page).setInputFiles([svg()]); await expect(way).toBeVisible(); await call(page, 'went', 'boat.svg', .4); await expect(page.getByRole('progressbar', { name: 'boat.svg' })).toHaveAttribute('aria-valuetext', '40%'); expect(await way.evaluate(e => (e as HTMLElement).style.getPropertyValue('--at'))).toBe('0.4');
  await call(page, 'failed', 'boat.svg', 'No space'); await expect(way.locator('[data-el="failed"]')).toHaveText('boat.svg No space'); await expect(way.locator('[data-el="failed"]')).toBeVisible(); expect(await sent(page)).toEqual(['']); await page.getByRole('button', { name: 'Try again boat.svg' }).click(); expect((await heard(page)).at(-1)).toBe('again boat.svg'); await call(page, 'arrived', 'boat.svg'); await expect(way.locator('[data-el="done"]')).toBeVisible();
  await page.getByRole('button', { name: 'Remove boat.svg' }).click(); await expect(way).toBeHidden(); await expect(way).not.toHaveAttribute('data-is'); await input(page).setInputFiles([file('b.pdf')]); await expect(way).toBeVisible(); await page.locator('#reset').click(); await expect(way).toBeHidden();
});
test('a paste: with the focus in the part, from anywhere in the page, and never where one writes or from behind a dialog; without data-paste nothing is new', async ({ page }) => {
  const more = '<input id="words"><div id="rich" contenteditable="true">x</div><p id="text">Text</p><dialog id="box"><button id="in">In</button></dialog>', with_ = (value: string) => PAGE.replace('data-el="upload"', `data-el="upload" ${value}`) + more, one = [{ name: 'may.pdf' }];
  await open(page, with_(''), { app: APP }); expect(await paste(page, '#bills', one)).toBe(false); expect(await names(page)).toEqual([]); await page.unrouteAll();
  await open(page, with_('data-paste'), { app: APP }); expect(await paste(page, '#text', one)).toBe(false); expect(await paste(page, '#bills', one)).toBe(true); expect(await names(page)).toEqual(['may.pdf']); expect(await sent(page)).toEqual(['may.pdf']); expect(await heard(page)).toEqual(['add may.pdf', 'change may.pdf']); expect(await paste(page, '#bills', [])).toBe(false);
  expect(await paste(page, '#bills', [{ name: 'x.txt', type: 'text/plain' }])).toBe(true); await expect(line(page, 'x.txt', 'why')).toHaveText('This is no PDF and no picture'); await input(page).evaluate((e: HTMLInputElement) => { e.disabled = true; }); expect(await paste(page, '#bills', [{ name: 'b.pdf' }])).toBe(false); await page.unrouteAll();
  await open(page, with_('data-paste="page"'), { app: APP }); for (const s of ['#words', '#rich']) expect(await paste(page, s, one), s).toBe(false); expect(await names(page)).toEqual([]); expect(await paste(page, 'no such thing', one)).toBe(true); expect(await names(page)).toEqual(['may.pdf']);
  await page.evaluate(() => (window as any).one('#box').showModal()); expect(await paste(page, '#in', [{ name: 'b.pdf' }])).toBe(false); await page.evaluate(() => (window as any).one('#box').close()); await page.locator('[data-part="upload"]').evaluate(e => { (e as HTMLElement).style.display = 'none'; }); expect(await paste(page, '#text', [{ name: 'b.pdf' }])).toBe(false); expect(await names(page)).toEqual(['may.pdf']);
});
test('a real paste by key, of a picture that was copied', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium gives a test its clipboard');
  // a page with a lock may write the clipboard, so another page copies the picture
  const context = page.context(), other = await context.newPage(); await context.grantPermissions(['clipboard-read', 'clipboard-write']); await other.route('https://copy.test/**', r => r.fulfill({ contentType: 'text/html', body: '<p>Copy</p>' })); await other.goto('https://copy.test/');
  await other.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d')!.fillRect(0, 0, 8, 8); const blob = await new Promise<Blob>(done => c.toBlob(b => done(b!))); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); }); await other.close();
  await open(page, PAGE.replace('data-el="upload"', 'data-el="upload" data-paste'), { app: APP }); await page.bringToFront(); await input(page).focus(); await page.keyboard.press('ControlOrMeta+V'); await expect.poll(() => names(page)).toEqual(['image.png']); expect(await sent(page)).toEqual(['image.png']); await expect(input(page)).toBeFocused();
});
test('save each one, by key: on its way, there; one that fails is tried again by the same function, and the focus goes along', async ({ page }) => {
  await open(page, SAVES, { app: ONE_BY_ONE }); const all = page.getByRole('button', { name: 'Save all' }); await expect(all).toHaveAttribute('aria-disabled', 'true'); await input(page).setInputFiles([file('a.pdf'), file('b.pdf'), file('x.txt', 5, 'text/plain')]); await expect(all).toHaveAttribute('aria-disabled', 'false'); await expect(page.getByRole('button', { name: /^Save [abx]\./ })).toHaveCount(2);
  const a = page.getByRole('button', { name: 'Save a.pdf' }); await a.focus(); await page.keyboard.press('Enter'); expect(await order(page)).toEqual(['a.pdf']); expect(await states(page)).toEqual(['work', '', 'failed']); await expect(a).toBeFocused(); await expect(a).toHaveAttribute('aria-disabled', 'true'); await page.keyboard.press('Enter'); expect(await order(page)).toHaveLength(1);
  await end(page, 'a.pdf', 'share', .3); await expect(line(page, 'a.pdf', 'value')).toHaveText('30%'); await end(page, 'a.pdf', 'no', new Error('no network')); await expect(line(page, 'a.pdf', 'failed')).toHaveText('a.pdf Did not arrive. Try it again'); await expect(a).toBeHidden(); const again = page.getByRole('button', { name: 'Try again a.pdf' }); await expect(again).toBeFocused();
  await page.keyboard.press('Space'); expect(await order(page)).toEqual(['a.pdf', 'a.pdf']); await end(page, 'a.pdf', 'yes'); expect(await states(page)).toEqual(['done', '', 'failed']); await expect(page.getByRole('button', { name: 'Remove a.pdf' })).toBeFocused(); expect(await sent(page)).toEqual(['a.pdf', 'b.pdf']);
});
test('save all: one after the other, one that fails does not stop the others, what was taken away is left out, and the button waits', async ({ page }) => {
  await open(page, SAVES, { app: ONE_BY_ONE }); await input(page).setInputFiles(['a', 'b', 'c'].map(n => file(`${n}.pdf`))); await heard(page); const all = page.getByRole('button', { name: 'Save all' }); await all.click(); expect(await order(page)).toEqual(['a.pdf']); await expect(all).toHaveAttribute('aria-busy', 'true'); await expect(all).toHaveAttribute('aria-disabled', 'true'); await all.click({ force: true }); expect(await order(page)).toHaveLength(1);
  await page.getByRole('button', { name: 'Remove b.pdf' }).click(); await end(page, 'a.pdf', 'yes', false); expect(await order(page)).toEqual(['a.pdf', 'c.pdf']); await end(page, 'c.pdf', 'yes'); expect(await states(page)).toEqual(['failed', 'done']); await expect(all).not.toHaveAttribute('aria-busy'); await expect(all).toHaveAttribute('aria-disabled', 'false');
  await all.click(); expect(await order(page), 'only the one that failed').toEqual(['a.pdf', 'c.pdf', 'a.pdf']); await end(page, 'a.pdf', 'yes'); await expect(all).toHaveAttribute('aria-disabled', 'true'); expect(await states(page)).toEqual(['done', 'done']);
});
test('nothing moves under the finger: a second press on the place of "Save all" is on it too, and not on "Save" of a file, also when the line "On its way" has come', async ({ page }) => {
  await open(page, SAVES, { app: ONE_BY_ONE }); await input(page).setInputFiles(['a', 'b', 'c'].map(n => file(`${n}.pdf`))); const all = page.getByRole('button', { name: 'Save all' }), places = () => page.locator('[data-el="row"]:not([hidden]), [data-el="save-all"]').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [r.top, r.height].map(Math.round); })), rest = await places(), { x, y, width, height } = (await all.boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2); expect(await order(page)).toEqual(['a.pdf']); expect(await places(), 'at once').toEqual(rest); await expect(line(page, 'a.pdf', 'start')).toBeVisible(); expect(await places(), 'the line is there').toEqual(rest); await page.mouse.click(x + width / 2, y + height / 2); expect(await order(page)).toEqual(['a.pdf']);
  // a file that did not get in has no way: its reason stands right under its name
  await page.getByRole('button', { name: 'Remove c.pdf' }).click(); await input(page).setInputFiles([file('x.txt', 5, 'text/plain')]); await expect(line(page, 'x.txt', 'why')).toBeVisible(); expect(await row(page, 'x.txt').locator('[data-part="progress"]').evaluate(e => getComputedStyle(e, '::after').content)).toBe('none');
});
test('save all with a function for all of them: one call, one share; it is stopped when the last one is taken away', async ({ page }) => {
  await open(page, SAVES, { app: `${SAVER} lib.upload.saves(one('[data-part="upload"]'), (item, share, signal) => hold(item.file.name, share, signal), (items, share, signal) => hold(items.map(i => i.file.name).join('+'), share, signal));` }); const all = page.getByRole('button', { name: 'Save all' });
  await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); await all.click(); expect(await order(page)).toEqual(['a.pdf+b.pdf']); await end(page, 'a.pdf+b.pdf', 'share', .5); await expect(page.locator('[data-el="value"]:visible')).toHaveText(['50%', '50%']); await page.getByRole('button', { name: 'Remove a.pdf' }).click(); expect(await stopped(page, 'a.pdf+b.pdf')).toBe(false); await page.getByRole('button', { name: 'Remove b.pdf' }).click(); expect(await stopped(page, 'a.pdf+b.pdf')).toBe(true); await end(page, 'a.pdf+b.pdf', 'yes');
  await input(page).setInputFiles([file('c.pdf')]); expect(await states(page)).toEqual(['']); await page.getByRole('button', { name: 'Save c.pdf' }).click(); expect((await order(page)).at(-1)).toBe('c.pdf'); await page.locator('#reset').click(); await expect.poll(() => stopped(page, 'c.pdf')).toBe(true); await end(page, 'c.pdf', 'yes');
});
test('the app settles a file itself, says no to a save, or does it in its listener; a run that is over says nothing about the next one', async ({ page }) => {
  await open(page, SAVES, { app: ONE_BY_ONE }); await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); await page.evaluate(() => { (window as any).not = 'save'; }); await page.getByRole('button', { name: 'Save a.pdf' }).click(); expect(await order(page)).toEqual([]); expect(await states(page)).toEqual(['', '']); await page.evaluate(() => { (window as any).not = ''; });
  await page.getByRole('button', { name: 'Save a.pdf' }).click(); await page.evaluate(() => { const w = window as any; w.first = w.calls['a.pdf']; }); await call(page, 'failed', 'a.pdf', 'No space'); await page.getByRole('button', { name: 'Try again a.pdf' }).click(); await page.evaluate(async () => { (window as any).first.yes(); (window as any).first.share(.9); await new Promise(done => setTimeout(done)); }); expect(await states(page), 'the second run is still on its way').toEqual(['work', '']); await expect(line(page, 'a.pdf', 'value')).toHaveText('0%'); await end(page, 'a.pdf', 'yes'); expect(await states(page)).toEqual(['done', '']);
  await page.unrouteAll(); await open(page, SAVES, { app: `${APP} root.addEventListener('partchange', e => { if (e.detail.what === 'save') for (const i of e.detail.items) lib.upload.went(i, .2); });` }); await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); await heard(page); await page.getByRole('button', { name: 'Save all' }).click(); expect(await heard(page)).toContain('save a.pdf+b.pdf'); expect(await states(page)).toEqual(['work', 'work']);
});
test('one that fills the place saves too, and another file over it stops the first one', async ({ page }) => {
  await open(page, FILLS, { app: `${ONE_BY_ONE} root.addEventListener('partchange', e => { if (e.detail.what === 'add') setTimeout(() => lib.upload.saveAll(one('[data-part="upload"]'))); });` }); await input(page).setInputFiles([svg()]); await expect.poll(() => order(page)).toEqual(['boat.svg']); await input(page).setInputFiles([file('b.pdf')]); expect(await stopped(page, 'boat.svg')).toBe(true); await end(page, 'boat.svg', 'yes'); await expect(page.locator('#way [data-el="label"]')).toHaveText('b.pdf'); await expect(page.locator('#way')).not.toHaveAttribute('data-is', 'done');
});
test('one that is outside: Remove takes a press of a finger in the place, and a progress outside of its row, and is not hidden in the markup, is hidden while there is no file', async ({ page }) => {
  await open(page, FILLS, { css: 'button { min-width: 44px; min-height: 44px }' }); await expect(page.locator('#way')).toHaveAttribute('hidden', ''); await input(page).setInputFiles([svg()]); await page.getByRole('button', { name: 'Remove boat.svg' }).click(); await expect(page.locator('[data-el="rows"]')).toBeHidden();
});
test('files that are there already, and one can save: only what is new has the button', async ({ page }) => {
  await open(page, `<form id="f">${bare('upload').replaceAll('<button type="button" data-el="again"', '<button type="button" data-el="save" aria-label="Save" hidden>Save</button><button type="button" data-el="again"')}</form>`, { app: ONE_BY_ONE }); await expect(page.locator('[data-el="save"]:visible')).toHaveCount(0); await input(page).setInputFiles([file('a.pdf')]); await expect(page.getByRole('button', { name: 'Save a.pdf' })).toBeVisible(); await expect(page.locator('[data-el="save"]:visible')).toHaveCount(1);
});
test('an app that does not look at the signal: the file on its way is taken away and the others go on; after a reset the button is free', async ({ page }) => {
  await open(page, SAVES, { app: ONE_BY_ONE }); const all = page.getByRole('button', { name: 'Save all' }); await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); await all.click(); await page.getByRole('button', { name: 'Remove a.pdf' }).click(); await expect.poll(() => order(page)).toEqual(['a.pdf', 'b.pdf']); await end(page, 'a.pdf', 'no', new Error('late')); expect(await states(page)).toEqual(['work']);
  await page.locator('#reset').click(); await expect(rows(page)).toHaveCount(0); await expect(all).not.toHaveAttribute('aria-busy'); await input(page).setInputFiles([file('c.pdf')]); await expect(all).toHaveAttribute('aria-disabled', 'false'); await all.click(); expect((await order(page)).at(-1)).toBe('c.pdf');
});
test('the app asks for all while it is at work: what came in follows, and what has just failed does not go again', async ({ page }) => {
  for (const app of [ONE_BY_ONE, `${SAVER} lib.upload.saves(one('[data-part="upload"]'), null, (items, share, signal) => hold(items.map(i => i.file.name).join('+'), share, signal));`]) {
    await open(page, SAVES, { app }); const ask = () => page.evaluate(() => { const w = window as any; w.lib.upload.saveAll(w.one('[data-part="upload"]')); }); await input(page).setInputFiles([file('a.pdf')]); await ask(); await input(page).setInputFiles([file('b.pdf')]); await ask(); expect(await order(page)).toEqual(['a.pdf']);
    await end(page, 'a.pdf', 'yes', false); expect(await order(page)).toEqual(['a.pdf', 'b.pdf']); await end(page, 'b.pdf', 'yes'); expect(await states(page)).toEqual(['failed', 'done']); expect(await order(page)).toHaveLength(2); await page.unrouteAll();
  }
});
test('data-controlled: the app hears "Save" and "Save all" with the rows that are not saved', async ({ page }) => {
  await open(page, `<form id="f">${bare('upload').replace('data-el="upload"', 'data-el="upload" data-controlled').replace('</ul>', '</ul><button type="button" data-el="save-all">Save all</button>')}</form>`, { app: APP }); await page.getByRole('button', { name: 'Save all' }).click(); expect(await heard(page), 'one is there, one is on its way, one failed').toEqual(['save one of the page']); expect(await states(page)).toEqual(['done', 'work', 'failed']);
});
test('axe finds nothing: a file in the place, on its way and failed, and files to save', async ({ page }) => {
  const clean = async (say: string) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id), say).toEqual([]);
  await open(page, `<main><h1>Cover</h1>${FILLS}</main>`, { app: APP }); await clean('empty'); await input(page).setInputFiles([svg()]); await call(page, 'went', 'boat.svg', .4); await clean('on its way'); await call(page, 'failed', 'boat.svg'); await clean('failed'); await page.unrouteAll();
  await open(page, `<main><h1>Bills</h1>${SAVES}</main>`, { app: ONE_BY_ONE }); await input(page).setInputFiles([file('a.pdf'), file('b.pdf')]); await clean('to save'); await page.getByRole('button', { name: 'Save all' }).click(); await clean('saving');
});
