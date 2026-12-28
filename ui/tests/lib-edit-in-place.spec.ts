// A value that is edited in its place, on the bare markup: Enter, the button and leaving save, Escape gives the old value back.
// Read: atlassian.design/components/inline-edit/usage
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const words = (page: Page) => page.getByRole('button', { name: /^Company .* Change$/ }), input = (page: Page) => page.getByRole('textbox', { name: 'Company' }), save = (page: Page) => page.getByRole('button', { name: 'Save', exact: true }), cancel = (page: Page) => page.getByRole('button', { name: 'Cancel', exact: true });
const line = (page: Page, name: string) => page.locator(`[data-el="${name}"]`), error = (page: Page) => page.getByRole('alert');
const says = async (page: Page, text: string) => { await expect(input(page)).toBeHidden(); await expect(words(page)).toBeVisible(); await expect(page.locator('[data-el="words"]')).toHaveText(text); };
/** What the app hears of a value, and nothing of a field that is right or wrong. */
const heard = async (page: Page) => (await told(page)).filter(e => !('valid' in e)).map(({ of, ...e }) => e);
/** The first of the two that the markup has: it is closed. */
const PART = bare('edit-in-place').split('\n<div data-part="edit-in-place"')[0];
const PAGE = `<h1 id="top">Bill 7</h1><button id="before">Before</button>${PART}<button id="after">After</button>`;
/** A write that the test ends: ends.push(...) */
const LATE = 'window.ends = []; root.addEventListener("partchange", e => { if ("value" in e.detail) e.detail.until = new Promise((yes, no) => ends.push({ yes, no })); });';
const AREA = PAGE.replace(/<input data-el="input"([^>]*) type="text" value="North Mill"([^>]*)>/, '<textarea data-el="input"$1 rows="3"$2>North Mill</textarea>');

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: the words have a name, Enter opens the field with its words picked, Enter saves, and the focus is on the words', async ({ page }) => {
    await open(page, PAGE, { shadow }); await page.getByRole('button', { name: 'Before' }).focus(); await page.keyboard.press('Tab'); await expect(words(page)).toBeFocused();
    await expect(words(page)).toHaveAccessibleName('Company North Mill Change'); await page.keyboard.press('Enter'); await expect(input(page)).toBeFocused(); await expect(words(page)).toBeHidden(); await expect(input(page)).toHaveAccessibleDescription('As it stands on the bill');
    await page.keyboard.type('South Mill'); expect(await heard(page)).toEqual([{ open: true }]); await page.keyboard.press('Enter');
    await says(page, 'South Mill'); await expect(words(page)).toBeFocused(); expect(await heard(page)).toEqual([{ value: 'South Mill', was: 'North Mill' }]);
    await page.keyboard.press('Space'); await expect(input(page)).toHaveValue('South Mill'); await page.keyboard.press('Tab'); await expect(save(page)).toBeFocused(); await page.keyboard.press('Tab'); await expect(cancel(page)).toBeFocused(); await page.keyboard.press('Enter'); await says(page, 'South Mill'); await expect(words(page)).toBeFocused();
  });
  test('Escape gives the old value back, also from a button of the field and also when what was typed is wrong', async ({ page }) => {
    await open(page, PAGE, { shadow });
    for (const wrong of [false, true]) {
      await words(page).click(); await input(page).fill(wrong ? '' : 'South Mill'); await told(page);
      if (wrong) { await page.keyboard.press('Enter'); await expect(error(page)).toBeVisible(); }
      await page.keyboard.press('Escape'); await says(page, 'North Mill'); await expect(words(page)).toBeFocused(); await expect(input(page)).toHaveCount(0); await expect(page.locator('#company')).toHaveValue('North Mill'); await expect(error(page)).toBeHidden();
      expect(await heard(page)).toEqual([{ open: false }]);
    }
    await words(page).click(); await input(page).fill('South Mill'); await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); await says(page, 'North Mill'); await expect(words(page)).toBeFocused();
    // and the button does the same
    await words(page).click(); await input(page).fill('South Mill'); await cancel(page).click(); await says(page, 'North Mill'); expect((await heard(page)).filter(e => 'value' in e)).toEqual([]);
  });
  test('Escape is for the field, and not for the dialog or the box round it', async ({ page }) => {
    await open(page, `<dialog id="d">${PART}</dialog><button popovertarget="b" id="opener">Box</button><div data-part="popover" id="b" popover aria-label="Box"></div>`, { shadow, app: 'await import("./popover.js"); root.getElementById("d").showModal();' });
    await words(page).click(); await input(page).fill('South Mill'); await page.keyboard.press('Escape'); await says(page, 'North Mill'); await expect(page.locator('#d')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeHidden();
    // in a box that hangs
    await page.evaluate(() => { const { root } = window as any; root.getElementById('b').append(root.querySelector('[data-part="edit-in-place"]')); }); await page.locator('#opener').click(); await words(page).click(); await input(page).fill('East Mill'); await told(page);
    await page.keyboard.press('Escape'); await says(page, 'North Mill'); await expect(page.locator('#b')).toBeVisible(); expect((await heard(page)).filter(e => 'value' in e)).toEqual([]); await page.keyboard.press('Escape'); await expect(page.locator('#b')).toBeHidden();
  });
  test('a wrong value is not taken: the error shows, the field stays open, and it goes while one types', async ({ page }) => {
    await open(page, PAGE, { shadow }); await words(page).click(); await input(page).fill(''); await expect(error(page)).toBeHidden(); await page.keyboard.press('Enter');
    await expect(error(page)).toHaveText('Write the name of the company'); await expect(input(page)).toBeFocused(); await expect(input(page)).toHaveAttribute('aria-invalid', 'true'); expect((await heard(page)).filter(e => 'value' in e)).toEqual([]);
    // also when one leaves it
    await page.locator('#after').click(); await expect(input(page)).toBeVisible(); await expect(page.locator('#after')).toBeFocused(); await input(page).fill('S'); await expect(error(page)).toBeHidden(); await input(page).press('Enter'); await says(page, 'S');
  });
  test('a write takes its time: the field is read only until the app has it, then it says Saved', async ({ page }) => {
    await open(page, PAGE, { shadow, app: LATE }); await words(page).click(); await input(page).fill('South Mill'); await page.keyboard.press('Enter');
    await expect(input(page)).toHaveJSProperty('readOnly', true); await expect(input(page)).toBeFocused(); await expect(save(page)).toHaveAttribute('aria-disabled', 'true'); await expect(cancel(page)).toHaveAttribute('aria-disabled', 'true'); await expect(line(page, 'start')).toBeVisible();
    // nothing happens twice, and nothing is thrown away while it is on its way
    await page.keyboard.press('Enter'); await page.keyboard.press('Escape'); await page.locator('#after').focus(); await page.waitForTimeout(50); await input(page).focus(); expect((await heard(page)).filter(e => 'value' in e)).toHaveLength(1); await expect(input(page)).toHaveValue('South Mill');
    await page.evaluate(() => (window as any).ends[0].yes()); await says(page, 'South Mill'); await expect(words(page)).toBeFocused(); await expect(line(page, 'said')).toHaveText(/Saved/); await expect(line(page, 'done')).toBeVisible(); await expect(line(page, 'start')).toBeHidden(); await expect(page.locator('#company')).toHaveJSProperty('readOnly', false);
    await words(page).click(); await expect(line(page, 'done')).toBeHidden();
  });
  test('a write that fails: it stays open with what was typed, says so, and can be sent again', async ({ page }) => {
    await open(page, PAGE, { shadow, app: LATE }); await words(page).click(); await input(page).fill('South Mill'); await page.keyboard.press('Enter'); await page.evaluate(() => (window as any).ends[0].no(new Error('no net')));
    await expect(line(page, 'failed')).toBeVisible(); await expect(input(page)).toHaveValue('South Mill'); await expect(input(page)).toBeFocused(); await expect(input(page)).toBeEditable(); await expect(save(page)).toHaveAttribute('aria-disabled', 'false');
    await page.keyboard.press('Enter'); await page.evaluate(() => (window as any).ends[1].yes(false)); await expect(line(page, 'failed')).toBeVisible(); await page.keyboard.type('s'); await expect(line(page, 'failed')).toBeHidden(); await page.keyboard.press('Escape'); await says(page, 'North Mill');
  });
});

test('leaving saves, by key and by mouse, and a value that did not change is not sent', async ({ page }) => {
  await open(page, PAGE); await words(page).click(); await input(page).fill('A'); await page.locator('#top').click(); await says(page, 'A'); await expect(words(page)).not.toBeFocused(); expect(await heard(page)).toEqual([{ open: true }, { value: 'A', was: 'North Mill' }]);
  await words(page).click(); await input(page).fill('B'); for (let i = 0; i < 3; i++) await page.keyboard.press('Tab'); await expect(page.locator('#after')).toBeFocused(); await says(page, 'B'); await expect(page.locator('#after')).toBeFocused();
  await words(page).click(); await input(page).press('Shift+Tab'); await says(page, 'B'); await expect(page.locator('#before')).toBeFocused(); expect((await heard(page)).filter(e => 'value' in e)).toEqual([{ value: 'B', was: 'A' }]);
});
test('the save button, the label and a press beside the field keep the focus in it; when the window loses the focus nothing is saved', async ({ page }) => {
  await open(page, PAGE, { css: '[data-el="edit"] { padding: 20px }' }); await page.getByText('Company', { exact: true }).click(); await expect(input(page)).toBeFocused(); await input(page).fill('C');
  await page.getByText('Company', { exact: true }).click(); await page.locator('[data-el="hint"]').click(); await line(page, 'edit').click({ position: { x: 4, y: 4 } }); await expect(input(page)).toBeFocused();
  await input(page).evaluate(e => e.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))); await page.waitForTimeout(50); await expect(input(page)).toBeVisible();
  expect((await heard(page)).filter(e => 'value' in e)).toEqual([]); await save(page).click(); await says(page, 'C'); await expect(words(page)).toBeFocused();
});
test('a textarea: Enter is a new line, Ctrl and Enter saves, and the caret begins at the end', async ({ page }) => {
  await open(page, AREA); await words(page).click(); await page.keyboard.type(' and'); await page.keyboard.press('Enter'); await page.keyboard.type('Sons'); await expect(input(page)).toHaveValue('North Mill and\nSons'); await page.keyboard.press('Control+Enter'); await expect(input(page)).toBeHidden(); expect(await line(page, 'words').textContent()).toBe('North Mill and\nSons');
});
test('in a form Enter saves and sends nothing; a key that is held does not open and close it; words that an input method makes are not saved', async ({ page }) => {
  await open(page, `<form id="f">${PAGE}</form>`, { app: 'window.sent = 0; root.addEventListener("submit", e => { e.preventDefault(); sent++; });' }); await words(page).focus(); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await expect(input(page)).toBeFocused(); await page.keyboard.up('Enter'); expect(await heard(page)).toEqual([{ open: true }]);
  await input(page).fill('D'); await input(page).evaluate(e => e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }))); await input(page).evaluate(e => e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, composed: true }))); await expect(input(page)).toHaveValue('D');
  await page.keyboard.press('Enter'); await says(page, 'D'); expect(await page.evaluate(() => (window as any).sent)).toBe(0);
});
test('the app says no: to opening, to the way back, and to a value with an error of its own that goes while one types', async ({ page }) => {
  await open(page, PAGE); await page.evaluate(() => { (window as any).no = (d: any) => d.open === true; }); await words(page).click(); await expect(input(page)).toBeHidden();
  await page.evaluate(() => { const w = window as any; w.no = (d: any) => { if (d.value === 'East Mill') { w.one('#company').setCustomValidity('taken'); return true; } return d.open === false; }; }); await words(page).click(); await page.keyboard.press('Escape'); await expect(input(page)).toBeVisible();
  await input(page).fill('East Mill'); await page.keyboard.press('Enter'); await expect(error(page)).toBeVisible(); await expect(input(page)).toHaveValue('East Mill'); await page.keyboard.type('s'); await expect(error(page)).toBeHidden(); await page.keyboard.press('Enter'); await says(page, 'East Mills');
  // and thrown away with the words
  await words(page).click(); await input(page).fill('East Mill'); await page.keyboard.press('Enter'); await expect(error(page)).toBeVisible(); await page.evaluate(() => { (window as any).no = null; }); await page.keyboard.press('Escape'); await says(page, 'East Mills'); await expect(error(page)).toBeHidden(); expect(await page.locator('#company').evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(true);
});
test('a write that fails with an error of the app shows that error and not two', async ({ page }) => {
  await open(page, PAGE, { app: LATE }); await words(page).click(); await input(page).fill('East Mill'); await page.keyboard.press('Enter'); await page.evaluate(() => { const w = window as any; w.one('#company').setCustomValidity('taken'); w.ends[0].yes(false); }); await expect(error(page)).toBeVisible(); await expect(line(page, 'failed')).toBeHidden();
});
test('no value has words of its own, and data-text stands round the value', async ({ page }) => {
  await open(page, PAGE.replace(' required', '').replace('data-el="edit-in-place"', 'data-el="edit-in-place" data-text="{value} Ltd"')); await expect(line(page, 'words')).toHaveText('North Mill Ltd'); await words(page).click(); await input(page).fill(''); await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Company No company yet Change' })).toBeFocused(); await expect(line(page, 'none')).toBeVisible();
  // the app writes a value, one with a sign in it too
  await page.evaluate(() => { const w = window as any; w.one('#company').value = 'A $& B'; w.sync(w.one('[data-part="edit-in-place"]')); }); await expect(line(page, 'words')).toHaveText('A $& B Ltd'); await expect(line(page, 'none')).toBeHidden();
});
test('off: nothing opens; open in the markup: Escape gives back what it was', async ({ page }) => {
  await open(page, PAGE.replace('data-el="show"', 'data-el="show" aria-disabled="true"')); await words(page).focus(); await page.keyboard.press('Enter'); await page.getByText('Company', { exact: true }).click(); await expect(input(page)).toBeHidden();
  await open(page, PAGE.replace('data-el="show"', 'data-el="show" hidden').replace('data-el="edit" hidden', 'data-el="edit"')); await input(page).fill('X'); await page.keyboard.press('Escape'); await says(page, 'North Mill');
});
test('the app draws the state: it opens, closes and writes, and the library moves the focus', async ({ page }) => {
  await open(page, PAGE.replace('data-el="edit-in-place"', 'data-el="edit-in-place" data-controlled').replace('data-el="show"', 'data-el="show" aria-label="Company North Mill Change"'), { app: 'root.addEventListener("partchange", ({ detail: d }) => { if ("valid" in d || window.keeps) return; const on = d.open === true; if (d.open === false) one("#company").value = one("[data-el=words]").textContent; if ("value" in d) one("[data-el=words]").textContent = d.value; one("[data-el=edit]").hidden = !on; one("[data-el=show]").hidden = on; });' });
  await words(page).click(); await expect(input(page)).toBeFocused(); await input(page).fill('Y'); await page.keyboard.press('Escape'); await expect(words(page)).toBeFocused(); await expect(line(page, 'words')).toHaveText('North Mill');
  await page.keyboard.press('Enter'); await input(page).fill('Z'); await page.evaluate(() => { (window as any).keeps = true; }); await page.keyboard.press('Enter'); await page.waitForTimeout(30); await expect(input(page)).toBeFocused(); await page.evaluate(() => { (window as any).keeps = false; }); await page.keyboard.press('Enter'); await expect(words(page)).toBeFocused(); await expect(line(page, 'words')).toHaveText('Z');
});
test('the app draws the state, and late: after its write it closes, the focus follows, and it can be opened again', async ({ page }) => {
  await open(page, PAGE.replace('data-el="edit-in-place"', 'data-el="edit-in-place" data-controlled').replace('data-el="show"', 'data-el="show" aria-label="Company North Mill Change"'), { app: 'root.addEventListener("partchange", ({ detail: d }) => { if ("valid" in d) return; const on = d.open === true, draw = () => { if ("value" in d) one("[data-el=words]").textContent = d.value; one("[data-el=edit]").hidden = !on; one("[data-el=show]").hidden = on; }; setTimeout(draw, 80); });' });
  await words(page).click(); await expect(input(page)).toBeFocused(); await input(page).fill('Y'); await page.keyboard.press('Enter'); await expect(input(page)).toBeHidden(); await expect(words(page)).toBeFocused(); expect(await heard(page)).toEqual([{ open: true }, { value: 'Y', was: 'North Mill' }]);
  // left by mouse: the focus stays where the person went
  await words(page).click(); await input(page).fill('Z'); await page.locator('#after').click(); await expect(input(page)).toBeHidden(); await expect(page.locator('#after')).toBeFocused(); expect(await heard(page)).toEqual([{ open: true }, { value: 'Z', was: 'Y' }]);
  await words(page).click(); await expect(input(page)).toBeFocused();
  // thrown away, and left before the app has closed it
  await told(page); await input(page).fill('Q'); await page.keyboard.press('Escape'); await page.locator('#after').click(); await expect(input(page)).toBeHidden(); expect(await heard(page)).toEqual([{ open: false }]);
  // the app does not close it: what is typed after that is sent
  await words(page).click(); await expect(input(page)).toBeFocused(); await page.evaluate(() => { const w = window as any; w.root.addEventListener('partchange', (e: Event) => e.stopImmediatePropagation(), true); }); await page.keyboard.press('Escape'); await input(page).fill('R'); await page.evaluate(() => { const w = window as any; w.save = 0; const go = EventTarget.prototype.dispatchEvent; EventTarget.prototype.dispatchEvent = function (e: Event) { if (e.type === 'partchange' && 'value' in (e as CustomEvent).detail) w.save++; return go.call(this, e); }; }); await page.locator('#after').click(); await expect.poll(() => page.evaluate(() => (window as any).save)).toBe(1);
});
test('the app draws the state with new nodes: the part follows them', async ({ page }) => {
  await open(page, PAGE.replace('data-el="edit-in-place"', 'data-el="edit-in-place" data-controlled').replace('data-el="show"', 'data-el="show" aria-label="Company North Mill Change"'), { app: 'root.addEventListener("partchange", ({ target: t, detail: d }) => { if ("valid" in d) return; const on = d.open === true; setTimeout(() => { const next = t.cloneNode(true); next.querySelector("[data-el=edit]").hidden = !on; next.querySelector("[data-el=show]").hidden = on; if ("value" in d) next.querySelector("[data-el=words]").textContent = d.value; t.innerHTML = next.innerHTML; }, 40); });' });
  await words(page).click(); await expect(input(page)).toBeFocused(); await input(page).fill('X'); await page.keyboard.press('Enter'); await expect(words(page)).toBeFocused(); await expect(line(page, 'words')).toHaveText('X'); expect(await heard(page)).toEqual([{ open: true }, { value: 'X', was: 'North Mill' }]);
});
test('what is no number is wrong also where there was no value', async ({ page }) => {
  await open(page, PAGE.replace('type="text" value="North Mill" required', 'type="number" value=""')); await page.getByText('Company', { exact: true }).click(); const field = page.locator('#company'); await expect(field).toBeFocused(); await page.keyboard.type('5e'); await page.keyboard.press('Enter'); await expect(error(page)).toBeVisible(); await expect(field).toBeFocused(); await page.keyboard.press('Escape'); await expect(field).toBeHidden(); await expect(error(page)).toBeHidden(); expect(await field.evaluate((e: HTMLInputElement) => e.validity.badInput)).toBe(false);
});
for (const shadow of [false, true]) test(`while a write runs a form is reset: the words are those that were sent${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, `<form id="f">${PAGE}</form>`, { shadow, app: LATE }); await words(page).click(); await input(page).fill('X'); await page.keyboard.press('Enter'); await page.locator('#f').evaluate((e: HTMLFormElement) => e.reset()); await page.waitForTimeout(20); await page.evaluate(() => (window as any).ends[0].yes()); await says(page, 'X');
});
test('while a write runs the app takes the part out: nothing breaks, and the words are those that were sent', async ({ page }) => {
  await open(page, `<form id="f">${PAGE}</form>`, { app: LATE });
  for (const [i, kept] of [[0, true], [1, false]] as const) {
    await words(page).click(); await input(page).fill(`Y${i}`); await page.keyboard.press('Enter'); await page.evaluate(([i, kept]) => { const w = window as any; w.part = w.one('[data-part="edit-in-place"]'); w.part.remove(); w.ends[i as number].yes(kept); }, [i, kept] as const); await page.waitForTimeout(20); await page.evaluate(() => { const w = window as any; w.one('#f').append(w.part); });
    if (kept) await says(page, 'Y0'); else { await expect(input(page)).toHaveValue('Y1'); await expect(input(page)).toBeEditable(); await input(page).press('Escape'); await says(page, 'Y0'); }
  }
  // the words for no value have no name yet, and out of the page nothing can get one
  await open(page, PAGE.replace(' required', ''), { app: LATE }); await words(page).click(); await input(page).fill(''); await page.keyboard.press('Enter'); await page.evaluate(() => { const w = window as any; w.part = w.one('[data-part="edit-in-place"]'); w.part.remove(); w.ends[0].yes(); }); await page.waitForTimeout(20); await page.evaluate(() => (window as any).root.body.append((window as any).part)); await expect(page.getByRole('button', { name: 'Company No company yet Change' })).toBeVisible();
});
test('an app that draws the part again when it hears the value: the focus is on the new words', async ({ page }) => {
  await open(page, PAGE.replace('data-el="edit-in-place"', 'data-el="edit-in-place" id="part"'), { app: 'root.addEventListener("partchange", ({ detail: d }) => { if (!("value" in d)) return; const old = one("#part"), next = old.cloneNode(true); next.querySelector("[data-el=edit]").hidden = true; next.querySelector("[data-el=show]").hidden = false; next.querySelector("#company").value = d.value; old.replaceWith(next); });' });
  await words(page).click(); await input(page).fill('New'); await page.keyboard.press('Enter'); await says(page, 'New'); await expect(words(page)).toBeFocused();
});
test('the field takes the room that its two buttons leave, in the row of the words, from right to left too', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, PAGE, { dir, css: '#host { width: 280px } input { box-sizing: border-box; height: 44px } button { box-sizing: border-box; min-width: 44px; height: 44px; margin: 0; border: 0; padding: 0 }' }); const top = (await words(page).boundingBox())!; await words(page).click();
    const [i, s, c] = await Promise.all([input(page), save(page), cancel(page)].map(async one => (await one.boundingBox())!)); expect([i.y, s.y, c.y, i.width + s.width + c.width]).toEqual([top.y, top.y, top.y, top.width]); expect(dir ? c.x < s.x && s.x < i.x : i.x < s.x && s.x < c.x).toBe(true);
  }
});
test('axe finds nothing: at rest, open, wrong, on its way and failed', async ({ page }) => {
  await open(page, `<main>${PAGE}</main>`, { app: LATE }); const clean = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await clean(); await words(page).click(); await clean(); await input(page).fill(''); await page.keyboard.press('Enter'); await clean(); await input(page).fill('S'); await page.keyboard.press('Enter'); await expect(line(page, 'start')).toBeVisible(); await clean(); await page.evaluate(() => (window as any).ends[0].no()); await expect(line(page, 'failed')).toBeVisible(); await clean();
});
