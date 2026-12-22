// What a keyboard and a screen reader get from each component, on its fixture page.
import { test as base, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { serve } from '../../verify/dist/index.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const test = base.extend<{ open: (name: string) => Promise<void>; errors: void }, { origin: string }>({
  origin: [async ({}, use) => { const s = await serve(root); await use(s.origin); s.close(); }, { scope: 'worker' }],
  open: async ({ page, origin }, use) => use(async name => { await page.goto(`${origin}/tests/fixtures/${name}.html`); }),
  errors: [async ({ page }, use) => { const seen: string[] = []; page.on('pageerror', e => seen.push(e.message)); await use(); expect(seen).toEqual([]); }, { auto: true }],
});
const events = (page: Page) => page.evaluate(() => { (window as any).seen = [];
  document.addEventListener('k-change', e => { const { item, ...d } = (e as CustomEvent).detail; (window as any).seen.push(d); }); });
const seen = (page: Page) => page.evaluate(() => (window as any).seen);
const focused = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).textContent!.trim());
const near = (value: string, want: number) => expect(Math.abs(parseFloat(value) - want)).toBeLessThan(1);

test('button: role, name, off state, target size, works without the script', async ({ page, open }) => {
  await page.route('**/kit.js', r => r.abort());
  await open('button');
  await expect(page.locator('.g-state').first()).toMatchAriaSnapshot(`- paragraph: rest\n- button "Again"`);
  await expect(page.getByRole('button', { name: 'Again', disabled: true })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Read more' })).toHaveClass(/k-button/);
  const box = (await page.locator('.k-button').first().boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(page.locator('.k-button').first()).toBeFocused();
  expect(await page.locator('.k-button').first().evaluate(e => getComputedStyle(e).outlineStyle)).toBe('solid');
});

test('button: an accent on one element reaches that element only', async ({ page, open }) => {
  await open('button');
  const bg = (i: number) => page.locator('.k-primary').nth(i).evaluate(e => getComputedStyle(e).backgroundColor);
  expect(await bg(0)).toBe('rgb(29, 91, 214)'); expect(await bg(1)).toBe('rgb(122, 63, 181)'); expect(await bg(2)).toBe(await bg(0));
});

test('card: a selected card is a pressed button', async ({ page, open }) => {
  await open('card');
  await expect(page.getByRole('button', { name: 'Fall asleep', pressed: true })).toBeVisible();
  const look = (s: string) => page.locator(s).first().evaluate(e => getComputedStyle(e).borderTopColor);
  expect(await look('[aria-pressed=true]')).not.toBe(await look('.k-card'));
});

test.describe('sheet', () => {
  test('is a modal dialog with a name; the focus goes in, stays in and comes back', async ({ page, open }) => {
    await open('sheet');
    const opener = page.getByRole('button', { name: 'Open settings' }), sheet = page.locator('#sheet');
    await expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
    await opener.focus(); await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    expect(await sheet.evaluate(e => e.matches(':modal'))).toBe(true);
    await expect(page.locator('#sheet-name')).toBeFocused();
    await page.keyboard.press('Tab'); await expect(sheet.getByRole('button', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Tab'); await expect(page.locator('#sheet-name')).toBeFocused();
    await page.keyboard.press('Shift+Tab'); await expect(sheet.getByRole('button', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden(); await expect(opener).toBeFocused();
  });
  test('a tap on the scrim closes it; a tap in its padding or a drag out of it does not', async ({ page, open }) => {
    await open('sheet');
    const opener = page.getByRole('button', { name: 'Open settings' }), sheet = page.locator('#sheet');
    await opener.click();
    await expect.poll(async () => { const b = (await sheet.boundingBox())!; return Math.round(b.y + b.height); }).toBe(page.viewportSize()!.height);
    const box = (await sheet.boundingBox())!;
    await page.mouse.click(box.x + 4, box.y + 40); await expect(sheet).toHaveJSProperty('open', true);
    await page.mouse.move(box.x + 60, box.y + 40); await page.mouse.down(); await page.mouse.move(box.x + 60, 20); await page.mouse.up();
    await expect(sheet).toHaveJSProperty('open', true);
    await page.mouse.click(box.x + 60, 20);
    await expect(sheet).toBeHidden(); await expect(opener).toBeFocused();
  });
  test('a close button closes it and gives its value', async ({ page, open }) => {
    await open('sheet');
    await page.getByRole('button', { name: 'Open settings' }).click();
    await page.locator('#sheet').getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('#sheet')).toBeHidden();
    expect(await page.locator('#sheet').evaluate(e => (e as HTMLDialogElement).returnValue)).toBe('done');
  });
});

test.describe('choice', () => {
  test('one of many: radios with a state, one tab stop, arrows move and select', async ({ page, open }) => {
    await open('choice'); await events(page);
    await expect(page.locator('#one')).toMatchAriaSnapshot(`- radiogroup "Preset":\n  - radio "Weekday" [checked]\n  - radio "Weekend"\n  - radio "Trip"`);
    expect(await page.locator('#one .k-chip').evaluateAll(c => c.map(x => (x as HTMLElement).tabIndex))).toEqual([0, -1, -1]);
    await page.locator('#one .k-chip').first().focus();
    await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Weekend');
    await expect(page.getByRole('radio', { name: 'Weekend' })).toBeChecked(); await expect(page.locator('#one').getByRole('radio', { name: 'Weekday' })).not.toBeChecked();
    await page.keyboard.press('End'); expect(await focused(page)).toBe('Trip');
    await page.keyboard.press('ArrowDown'); expect(await focused(page)).toBe('Weekday');
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('Home'); expect(await focused(page)).toBe('Weekday');
    expect((await seen(page)).map((d: any) => d.value)).toEqual(['weekend', 'trip', 'weekday', 'trip', 'weekday']);
    await page.keyboard.press('Tab'); expect(await focused(page)).toBe('Play');
  });
  test('many: pressed buttons, each a tab stop; arrows move and do not press', async ({ page, open }) => {
    await open('choice'); await events(page);
    await expect(page.locator('#many')).toMatchAriaSnapshot(`- group "Sounds":\n  - button "Rain" [pressed]\n  - button "Waves"\n  - button "Birds" [pressed]`);
    await page.locator('#many .k-chip').first().focus();
    await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Waves');
    await expect(page.locator('#many .k-chip').nth(1)).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Space'); await expect(page.locator('#many .k-chip').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#many .k-chip').first().click(); await expect(page.locator('#many .k-chip').first()).toHaveAttribute('aria-pressed', 'false');
    expect(await seen(page)).toEqual([{ value: 'waves', on: true }, { value: 'rain', on: false }]);
  });
  test('arrows pass over a chip that is off', async ({ page, open }) => {
    await open('choice');
    await page.locator('#off .k-chip').first().focus(); await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Fast');
  });
  test('preventDefault on k-change leaves the state to the app', async ({ page, open }) => {
    await open('choice');
    await page.evaluate(() => document.addEventListener('k-change', e => e.preventDefault()));
    await page.locator('#one').getByRole('radio', { name: 'Trip' }).click();
    await expect(page.locator('#one').getByRole('radio', { name: 'Weekday' })).toBeChecked();
  });
});

test.describe('tab bar', () => {
  test('roles, one tab stop, arrows, and the panel of the tab', async ({ page, open }) => {
    await open('tabs'); await events(page);
    await expect(page.locator('#tabs')).toMatchAriaSnapshot(`- tablist "Views":\n  - tab "Today" [selected]\n  - tab "Plan"\n  - tab "Parked"`);
    await expect(page.getByRole('tabpanel', { name: 'Today' })).toBeVisible(); await expect(page.locator('#panel-plan')).toBeHidden();
    await page.locator('#tabs .k-tab').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Plan', selected: true })).toBeFocused();
    await expect(page.getByRole('tabpanel', { name: 'Plan' })).toBeVisible(); await expect(page.locator('#panel-today')).toBeHidden();
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await expect(page.locator('#panel-parked')).toBeVisible();
    expect((await seen(page)).map((d: any) => d.value)).toEqual(['plan', 'today', 'parked']);
    expect(await page.locator('#tabs .k-tab').evaluateAll(c => c.map(x => (x as HTMLElement).tabIndex))).toEqual([-1, -1, 0]);
  });
  test('tabs that share one panel give it their name', async ({ page, open }) => {
    await open('tabs');
    await page.locator('#tabs .k-tab').evaluateAll(t => t.forEach(x => x.setAttribute('aria-controls', 'panel-today')));
    await page.locator('#tabs').getByRole('tab', { name: 'Parked' }).click();
    await expect(page.getByRole('tabpanel', { name: 'Parked' })).toHaveText('Four items for today.');
  });
});

test('list row: a list of items, a button, 44 px', async ({ page, open }) => {
  await open('row');
  await expect(page.getByRole('list')).toMatchAriaSnapshot(`- list:\n  - listitem: Water the plants 08:00\n  - listitem: Long run, 18 km 18:30`);
  await expect(page.getByRole('button', { name: 'Read chapter four' }).first()).toBeEnabled();
  expect((await page.locator('.k-row').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('disclosure: opens by key, says its state, and the mark is not in its name', async ({ page, open }) => {
  await open('disclosure');
  const more = page.locator('#more'), body = more.locator('.k-more-body');
  await expect(body).toBeHidden();
  await more.locator('summary').focus(); await page.keyboard.press('Enter');
  await expect(more).toHaveJSProperty('open', true); await expect(body).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const node = nodes.find(n => n.role?.value === 'DisclosureTriangle')!;
  expect(node.name!.value).toBe('More settings');
  expect(node.properties!.find(p => p.name === 'expanded')!.value.value).toBe(true);
});

test('pager: names, words, and an end that is off but keeps the focus', async ({ page, open }) => {
  await open('pager'); await events(page);
  const pager = page.locator('#pager'), next = pager.getByRole('button', { name: 'Later day' }), out = pager.locator('output');
  await expect(page.getByRole('group', { name: 'Day' })).toBeVisible();
  await next.focus(); await page.keyboard.press('Enter');
  await expect(out).toHaveText('3 of 3'); await expect(next).toHaveAttribute('aria-disabled', 'true'); await expect(next).toBeFocused();
  await page.keyboard.press('Enter'); await expect(out).toHaveText('3 of 3');
  await pager.getByRole('button', { name: 'Earlier day' }).click(); await pager.getByRole('button', { name: 'Earlier day' }).click();
  await expect(out).toHaveText('1 of 3'); await expect(pager.getByRole('button', { name: 'Earlier day' })).toBeDisabled();
  expect(await seen(page)).toEqual([{ at: 3 }, { at: 2 }, { at: 1 }]);
});

test('slider: role, name, words, keys and fill', async ({ page, open }) => {
  await open('slider');
  const range = page.getByRole('slider', { name: 'Level' });
  await expect(range).toHaveAttribute('aria-valuetext', '70 %');
  await range.focus(); await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slider output')).toHaveText('71 %'); await expect(range).toHaveAttribute('aria-valuetext', '71 %');
  await page.keyboard.press('End'); await expect(page.locator('#slider output')).toHaveText('100 %');
  expect(await range.evaluate(e => e.style.getPropertyValue('--_at'))).toBe('1');
  near(await page.getByRole('slider', { name: 'Tempo' }).evaluate(e => String(+e.style.getPropertyValue('--_at') * 100)), 30);
  // set in code: no event, so the app calls sync
  await page.evaluate(async () => { const { sync } = await import(new URL('../../kit.js', location.href).href);
    (document.querySelector('#level') as HTMLInputElement).value = '10'; sync(document.querySelector('#slider')); });
  await expect(page.locator('#slider output')).toHaveText('10 %');
});

test('text field: name, reason of an error, at least 16 px', async ({ page, open }) => {
  await open('field');
  await expect(page.getByRole('textbox', { name: 'What to park' }).first()).toBeVisible();
  await expect(page.locator('#bad')).toHaveAccessibleDescription('Write a number from 1 to 31.');
  await expect(page.locator('#bad')).toHaveAttribute('aria-invalid', 'true');
  const size = () => page.locator('#park').evaluate(e => getComputedStyle(e).fontSize);
  expect(await size()).toBe('16px');
  await page.addStyleTag({ content: ':root { --k-control-size: 12px; }' }); expect(await size()).toBe('16px');
  await page.addStyleTag({ content: ':root { --k-control-size: 20px; }' }); expect(await size()).toBe('20px');
});

test.describe('the rules of the kit', () => {
  const all = ['button', 'card', 'sheet', 'choice', 'tabs', 'row', 'disclosure', 'pager', 'slider', 'field'];
  for (const name of all) test(`${name}: under reduced motion nothing moves and a press does not scale`, async ({ page, open }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await open(name);
    const moving = await page.locator('main, main *').evaluateAll(els => els.filter(e => [null, '::backdrop'].some(p => {
      const c = getComputedStyle(e, p); return parseFloat(c.transitionDuration) > 0 || c.animationName !== 'none'; })).length);
    expect(moving).toBe(0);
    const item = page.locator('.k-button, .k-chip, .k-tab, button.k-card').first();
    if (await item.count()) { await item.hover(); await page.mouse.down(); expect(await item.evaluate(e => getComputedStyle(e).scale)).toBe('none'); await page.mouse.up(); }
  });
  test('a press scales when motion is wanted', async ({ page, open }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' }); await open('button');
    const item = page.locator('.k-button').first();
    await item.hover(); await page.mouse.down(); expect(await item.evaluate(e => getComputedStyle(e).scale)).toBe('0.97');
  });
  for (const name of all) test(`${name}: the script makes, moves and removes no node`, async ({ page, open, origin }) => {
    const nodes = () => page.evaluate(() => { const w = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_ALL), out: Node[] = [];
      for (let n: Node | null = w.nextNode(); n; n = w.nextNode()) out.push(n); return ((window as any).before ??= out).length === out.length && out.every((n, i) => n === (window as any).before[i]); });
    let text = ''; await page.route('**/kit.js', async r => { text = await (await r.fetch()).text(); await r.fulfill({ contentType: 'text/javascript', body: '' }); });
    await open(name); await nodes(); await page.unroute('**/kit.js');
    await page.evaluate(u => import(u), `${origin}/kit.js?late`);
    for (const el of await page.locator('main :is(.k-chip, .k-tab, [data-k-step], summary):not([disabled])').all()) if (await el.isVisible() && await el.getAttribute('aria-disabled') !== 'true') await el.click();
    for (const el of await page.locator('main input[type=range]:not([disabled])').all()) { await el.focus(); await page.keyboard.press('ArrowRight'); }
    expect(await nodes()).toBe(true);
  });
  test('markup that comes later, or that the app draws again, gets its roles', async ({ page, open }) => {
    await open('choice');
    await page.evaluate(() => { const old = document.querySelector('#one')!, copy = document.createElement('template');
      copy.innerHTML = '<div class="k-choice" id="new" aria-label="New"><button class="k-chip" aria-checked="true">A</button><button class="k-chip">B</button></div>';
      old.replaceWith(copy.content); });
    await expect(page.getByRole('radiogroup', { name: 'New' }).getByRole('radio', { name: 'A' })).toBeChecked();
    // the app sets the state itself, as Preact does
    await page.evaluate(() => { const [a, b] = document.querySelectorAll('#new .k-chip'); a.setAttribute('aria-checked', 'false'); b.setAttribute('aria-checked', 'true'); });
    await expect.poll(() => page.locator('#new .k-chip').evaluateAll(c => c.map(x => (x as HTMLElement).tabIndex))).toEqual([-1, 0]);
    // and draws the chips of the group again
    await page.evaluate(() => { const g = document.querySelector('#new')!, c = document.createElement('button'); c.className = 'k-chip'; c.textContent = 'C'; g.replaceChildren(c); });
    await expect(page.locator('#new').getByRole('radio', { name: 'C' })).not.toBeChecked();
  });
  test('the CSS of the app wins with no !important, also when it loads first', async ({ page, open }) => {
    await open('button');
    await page.evaluate(() => { const s = document.createElement('style'); s.textContent = '.k-button { border-radius: 3px; }'; document.head.prepend(s); });
    expect(await page.locator('.k-button').first().evaluate(e => getComputedStyle(e).borderTopLeftRadius)).toBe('3px');
  });
  test('an unlayered reset breaks a button, and the same reset in kit.reset does not', async ({ page, open }) => {
    await open('button');
    const pad = () => page.locator('.k-button').first().evaluate(e => getComputedStyle(e).paddingLeft);
    const reset = '* { margin: 0; padding: 0 } button { border: 0 }';
    const tag = await page.addStyleTag({ content: `@layer kit.reset { ${reset} }` }); expect(await pad()).toBe('16px');
    await tag.evaluate((e, r) => { e.textContent = r; }, reset); expect(await pad()).toBe('0px');
  });
  test('the kit leaves a canvas and its touches alone', async ({ page, open }) => {
    await open('choice');
    const hit = await page.evaluate(() => { const c = document.createElement('canvas'); document.querySelector('main')!.append(c);
      const before = c.outerHTML, e = ['pointerdown', 'pointermove', 'touchstart', 'click', 'keydown'].map(t => { const x = new Event(t, { bubbles: true, cancelable: true }); c.dispatchEvent(x); return x.defaultPrevented; });
      return { prevented: e.some(Boolean), same: before === c.outerHTML }; });
    expect(hit).toEqual({ prevented: false, same: true });
  });
  test('in high contrast mode a selected chip still differs', async ({ page, open }) => {
    await page.emulateMedia({ forcedColors: 'active' }); await open('choice');
    const bg = (i: number) => page.locator('#one .k-chip').nth(i).evaluate(e => getComputedStyle(e).backgroundColor);
    expect(await bg(0)).not.toBe(await bg(1));
  });
});
