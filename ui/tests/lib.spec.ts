// The parts of ui/lib/ on their bare markup, with no front end: in the document and in a shadow root.
import { expect, test } from '@playwright/test';
import { open } from './lib-page.ts';

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('button: aria-pressed turns by a tap, Enter and Space; the app can keep the state', async ({ page }) => {
    await open(page, 'button', shadow);
    const repeat = page.getByRole('button', { name: 'Repeat' }), start = page.getByRole('button', { name: 'Start' });
    await repeat.click();
    await expect(repeat).toHaveAttribute('aria-pressed', 'false');
    await repeat.press('Enter');
    await expect(repeat).toHaveAttribute('aria-pressed', 'true');
    await repeat.press('Space');
    await expect(repeat).toHaveAttribute('aria-pressed', 'false');
    await start.click();
    expect(await start.getAttribute('aria-pressed')).toBeNull();
    await expect(page.getByRole('button', { name: 'Later' })).toBeDisabled();
    await page.evaluate(() => (window as any).root.addEventListener('partchange', (e: CustomEvent) => { (window as any).said = e.detail; e.preventDefault(); }));
    await repeat.click();
    await expect(repeat).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => (window as any).said)).toEqual({ on: true });
    // aria-disabled: the click stays native, the state stays
    await page.evaluate(() => { (window as any).log.length = 0; });
    await repeat.evaluate(el => { el.setAttribute('aria-disabled', 'true'); (el as HTMLElement).click(); });
    expect(await page.evaluate(() => (window as any).log)).toEqual(['click']);
  });

  test('sheet: name, focus inside, Escape and the scrim take one path, the focus goes back', async ({ page }) => {
    await open(page, 'sheet', shadow);
    const opener = page.getByRole('button', { name: 'Open sheet' }), sheet = page.getByRole('dialog', { name: 'Settings' });
    await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
    await opener.press('Enter');
    await expect(sheet).toBeVisible();
    const inside = () => page.evaluate(() => { const at = (window as any).root.activeElement; return at?.closest('dialog') ? at.dataset.el : 'out'; });
    for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) { await page.keyboard.press(key); expect(await inside(), key).not.toBe('out'); }
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(opener).toBeFocused();
    await expect.poll(() => page.evaluate(() => (window as any).log.filter((x: string) => x !== 'click'))).toEqual(['cancel', 'close']);
    // the scrim, and an app that refuses one time
    await opener.click();
    await page.evaluate(() => { (window as any).log.length = 0; (window as any).root.addEventListener('cancel', (e: Event) => e.preventDefault(), { capture: true, once: true }); });
    await page.mouse.click(3, 3);
    await expect(sheet).toBeVisible();
    await page.mouse.click(3, 3);
    await expect(sheet).toBeHidden();
    // a press that begins inside and ends on the scrim does not close
    await opener.click();
    const box = (await sheet.boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 30);
    await page.mouse.down();
    await page.mouse.move(3, 3);
    await page.mouse.up();
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    // the app drew the opener again while the sheet was open
    await opener.click();
    await page.evaluate(() => { const old = (window as any).root.querySelector('[data-opens]'); old.replaceWith(old.cloneNode(true)); });
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  });

  test('slider: --at, the words, code that sets the value, a reset, a part that comes later', async ({ page }) => {
    await open(page, 'slider', shadow);
    const range = page.getByRole('slider', { name: 'Background' }), part = page.locator('[data-part="slider"]').first();
    const at = () => part.evaluate(el => el.style.getPropertyValue('--at'));
    expect(await at()).toBe('0.7');
    await range.press('ArrowRight');
    expect(await at()).toBe('0.71');
    await expect(range).toHaveAttribute('aria-valuetext', '71 %');
    await expect(page.locator('output')).toHaveText('71 %');
    await range.press('End');
    expect(await at()).toBe('1');
    await range.evaluate((el: HTMLInputElement) => { el.value = '0'; (window as any).lib.sync(el.closest('[data-part]')); });
    expect(await at()).toBe('0');
    await part.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.style.removeProperty('--at'); copy.querySelector('input')!.value = '50'; el.replaceWith(copy); });
    await expect.poll(at).toBe('0.5');
    expect(await part.evaluate(el => [...el.querySelectorAll('*')].length)).toBe(3);
  });

  test('stop() ends the mount, and the root can be mounted again', async ({ page }) => {
    await open(page, 'button', shadow);
    const repeat = page.getByRole('button', { name: 'Repeat' });
    expect(await page.evaluate(() => { const w = window as any; try { w.lib.mount(w.root); return 'mounted'; } catch (e) { return String(e); } })).toContain('mounted already');
    await page.evaluate(() => (window as any).stop());
    await repeat.click();
    await expect(repeat).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => { const w = window as any; w.lib.mount(w.root); });
    await repeat.click();
    await expect(repeat).toHaveAttribute('aria-pressed', 'false');
  });
});

test('lib.css: the page does not scroll behind a sheet, and a field has 16 px', async ({ page }) => {
  await open(page, 'sheet', false);
  await page.getByRole('button', { name: 'Open sheet' }).click();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  expect(await page.locator('input').evaluate(el => getComputedStyle(el).fontSize)).toBe('16px');
});

test('sheet: a browser that knows the dialog and not `:modal` gets no error from a tap, and the sheet opens, holds the focus and closes', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS), matches = Element.prototype.matches;
    delete (Element.prototype as any).checkVisibility; // it came with `:modal`, or later
    CSS.supports = ((...a: [string, string]) => a[0].includes(':modal') ? false : supports(...a)) as typeof CSS.supports;
    Element.prototype.matches = function (s: string) { if (s.includes(':modal')) throw new DOMException(`'${s}' is not a valid selector.`, 'SyntaxError'); return matches.call(this, s); };
  });
  await open(page, 'sheet', false);
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await page.getByRole('button', { name: 'Open sheet' }).click(); await expect(sheet).toBeVisible();
  for (let i = 0; i < 5; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => !!document.activeElement!.closest('dialog'))).toBe(true); }
  await page.mouse.click(3, 3); await expect(sheet).toBeHidden();
  expect(errors).toEqual([]);
});
