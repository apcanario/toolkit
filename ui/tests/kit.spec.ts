// What a keyboard and a screen reader get from each component, on its fixture page.
import { test as base, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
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

// Each of these broke the kit in the review of step G6, in the way that the test does it.
test.describe('from the review', () => {
  const put = (page: Page, html: string) => page.evaluate(h => { document.querySelector('main')!.innerHTML = h; }, html);
  const chips = (page: Page, state: string) => page.locator('#g > *').evaluateAll((c, s) => c.map(x => `${x.textContent}=${x.getAttribute(s)}`), state);

  test('E1: hidden hides each of the ten components', async ({ page, open }) => {
    await open('button');
    await put(page, `<button class="k-button" hidden>x</button><div class="k-card" hidden>x</div><dialog class="k-sheet" open hidden>x</dialog><div class="k-choice" hidden>x</div>
      <div class="k-choice k-seg" hidden>x</div><button class="k-chip" hidden>x</button><div class="k-tabs" hidden>x</div><button class="k-tab" hidden>x</button><div class="k-row" hidden>x</div><details class="k-more" hidden>x</details>
      <div class="k-more-body" hidden>x</div><div class="k-pager" hidden>x</div><div class="k-slider" hidden>x</div><input class="k-field" hidden><textarea class="k-field" hidden></textarea>`);
    expect(await page.locator('main > *').evaluateAll(e => e.map(x => getComputedStyle(x).display))).toEqual(Array(15).fill('none'));
  });
  test('E1: cards as tab panels: one shows', async ({ page, open }) => {
    await open('tabs');
    await put(page, `<div class="k-tabs"><button class="k-tab" aria-controls="p1">a</button><button class="k-tab" aria-controls="p2">b</button></div><div class="k-card" id="p1">one</div><div class="k-card" id="p2">two</div>`);
    await expect(page.locator('#p1')).toBeVisible(); await expect(page.locator('#p2')).toBeHidden();
    await page.getByRole('tab', { name: 'b' }).click(); await expect(page.locator('#p2')).toBeVisible(); await expect(page.locator('#p1')).toBeHidden();
  });
  for (const way of ['innerHTML', 'replaceChildren']) for (const [kind, item, state] of [['k-choice', 'k-chip', 'aria-checked'], ['k-tabs', 'k-tab', 'aria-selected']])
    test(`E2: ${kind}: the app draws its items again with ${way} in its k-change listener`, async ({ page, open }) => {
      await open('choice');
      await put(page, `<div class="${kind}" id="g"></div>`);
      await page.evaluate(([way, item, state]) => { const g = document.querySelector('#g')!; let on = 'a';
        const draw = () => { const html = ['a', 'b', 'c'].map(v => `<button class="${item}" value="${v}" ${state}="${v === on}">${v}</button>`).join('');
          if (way === 'innerHTML') g.innerHTML = html; else { const t = document.createElement('template'); t.innerHTML = html; g.replaceChildren(t.content); } };
        draw(); g.addEventListener('k-change', e => { on = (e as CustomEvent).detail.value; draw(); }); }, [way, item, state]);
      await page.locator('#g > *').nth(1).click();
      await expect.poll(() => chips(page, state)).toEqual(['a=false', 'b=true', 'c=false']);
      await page.locator('#g > *').nth(1).focus(); await page.keyboard.press('ArrowRight');
      expect(await chips(page, state)).toEqual(['a=false', 'b=false', 'c=true']); expect(await focused(page)).toBe('c');
      await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('a');
    });
  for (const [what, end] of [['a closed details that holds a button', '<details><summary id="last">more</summary><button>in</button></details>'], ['a button with visibility hidden', '<button id="last">y</button><button style="visibility:hidden">z</button>'],
    ['a button in a fieldset that is off', '<button id="last">y</button><fieldset disabled><button>z</button></fieldset>'], ['a button in an inert part', '<button id="last">y</button><div inert><button>z</button></div>'],
    ['a radio that is not the checked one', '<input type="radio" name="r" id="last" checked><input type="radio" name="r">']])
    test(`E3: the focus stays in a sheet that ends with ${what}`, async ({ page, open }) => {
      await open('sheet');
      await put(page, `<button data-k-open="s">open</button><dialog class="k-sheet" id="s" aria-label="S"><button id="first">x</button>${end}</dialog>`);
      await page.getByRole('button', { name: 'open' }).click(); await expect(page.locator('#first')).toBeFocused();
      await page.keyboard.press('Shift+Tab'); await expect(page.locator('#last')).toBeFocused();
      await page.keyboard.press('Tab'); await expect(page.locator('#first')).toBeFocused();
    });
  test('E4: a sheet keeps a name when its heading is drawn again, and gets one when its content comes later', async ({ page, open }) => {
    await open('sheet');
    await put(page, '<button data-k-open="s">open</button><dialog class="k-sheet" id="s"></dialog>');
    await page.evaluate(() => { document.querySelector('#s')!.innerHTML = '<div><h2>First</h2></div><button data-k-close>x</button>'; });
    await page.getByRole('button', { name: 'open' }).click(); await expect(page.getByRole('dialog', { name: 'First' })).toBeVisible();
    await page.evaluate(() => { document.querySelector('#s div')!.innerHTML = '<h2>Second</h2>'; });
    await expect(page.getByRole('dialog', { name: 'Second' })).toBeVisible();
  });
  test('E5: words that the app writes into the text node reach the screen reader, with no loop', async ({ page, open }) => {
    await open('slider');
    await put(page, '<div class="k-slider"><label for="r">Time</label><input id="r" type="range" min="0" max="60" value="32"><output>32 min</output></div>');
    await page.evaluate(() => { (window as any).changes = 0; const r = document.querySelector<HTMLInputElement>('#r')!, text = document.querySelector('output')!.firstChild as Text;
      new MutationObserver(m => { (window as any).changes += m.length; }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
      document.addEventListener('input', () => queueMicrotask(() => { text.data = `${r.value} min`; })); });
    await page.locator('#r').focus(); await page.keyboard.press('ArrowRight');
    await expect(page.locator('#r')).toHaveAttribute('aria-valuetext', '33 min');
    const count = await page.evaluate(() => (window as any).changes); await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as any).changes)).toBe(count); expect(count).toBeLessThan(8);
  });
  for (const attr of ['aria-pressed="true"', 'aria-current="page"']) test(`E6: a selected card is legible in high contrast mode: ${attr}`, async ({ page, open }) => {
    await page.emulateMedia({ forcedColors: 'active' }); await open('card');
    await put(page, `<button class="k-card" ${attr}>x</button><p style="forced-color-adjust:none;color:HighlightText;background:Highlight">x</p>`);
    const look = (s: string) => page.locator(s).evaluate(e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.backgroundImage]; });
    expect(await look('.k-card')).toEqual(await look('main p'));
  });
  test('S6: a panel that comes after its tabs gets its role, name and hidden', async ({ page, open }) => {
    await open('tabs');
    await put(page, '<div class="k-tabs"><button class="k-tab" aria-controls="p1">a</button><button class="k-tab" aria-controls="p2">b</button></div>');
    await page.evaluate(() => document.querySelector('main')!.insertAdjacentHTML('beforeend', '<section><div id="p1">one</div><div id="p2">two</div></section>'));
    await expect(page.getByRole('tabpanel', { name: 'a' })).toHaveText('one'); await expect(page.locator('#p2')).toBeHidden();
  });
  test('S7: a pager with no pages, and one with no last page', async ({ page, open }) => {
    await open('pager');
    const pager = (attrs: string) => put(page, `<div class="k-pager" ${attrs}><button data-k-step="-1">p</button><output>words</output><button data-k-step="1">n</button></div>`);
    const state = () => page.locator('.k-pager').evaluate(e => [e.querySelector('output')!.textContent, ...[...e.querySelectorAll('button')].map(b => b.getAttribute('aria-disabled'))]);
    await pager('data-k-count="0" data-k-text="{at} of {count}"'); await expect.poll(state).toEqual(['0 of 0', 'true', 'true']);
    await pager('data-k-text="{at} of {count}"'); await expect.poll(state).toEqual(['words', 'true', 'false']);
    await pager('data-k-at="4" data-k-text="day {at}"'); await expect.poll(state).toEqual(['day 4', 'false', 'false']);
  });
  test('S8: a chip with an empty value sends the empty value', async ({ page, open }) => {
    await open('choice'); await events(page);
    await put(page, '<div class="k-choice"><button class="k-chip" value="">All</button></div>');
    await page.getByRole('radio', { name: 'All' }).click(); expect(await seen(page)).toEqual([{ value: '', on: true }]);
  });
  test('M1: the focus goes to the opener that the app drew again', async ({ page, open }) => {
    await open('sheet');
    await put(page, '<p><button data-k-open="s">open</button></p><dialog class="k-sheet" id="s" aria-label="S"><button>x</button></dialog>');
    await page.getByRole('button', { name: 'open' }).click();
    await page.evaluate(() => { document.querySelector('main p')!.innerHTML = '<button data-k-open="s">open</button>'; });
    await page.keyboard.press('Escape'); await expect(page.getByRole('button', { name: 'open' })).toBeFocused();
  });
  test('M2: right to left: the arrow goes where it points, and the slider fills from the right', async ({ page, open }) => {
    await open('choice'); await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await page.locator('#one .k-chip').first().focus(); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Weekend');
    await put(page, '<div class="k-slider"><label for="r">L</label><input id="r" type="range" value="30"><output>30</output></div>');
    expect(await page.locator('#r').evaluate(e => getComputedStyle(e).getPropertyValue('--_line'))).toContain('to left');
  });
  test('M3: a new max and a form reset reach the fill and the words', async ({ page, open }) => {
    await open('slider');
    await put(page, '<form><div class="k-slider" data-k-text="{value} %"><label for="r">L</label><input id="r" type="range" value="50"><output>50 %</output></div></form>');
    const at = () => page.locator('#r').evaluate(e => (e as HTMLElement).style.getPropertyValue('--_at'));
    await expect.poll(at).toBe('0.5');
    await page.locator('#r').evaluate(e => e.setAttribute('max', '200')); await expect.poll(at).toBe('0.25');
    await page.locator('#r').focus(); await page.keyboard.press('Home'); await expect(page.locator('output')).toHaveText('0 %');
    await page.locator('form').evaluate(f => (f as HTMLFormElement).reset()); await expect(page.locator('output')).toHaveText('50 %');
  });

  test('B1: a hidden summary is hidden', async ({ page, open }) => {
    await open('disclosure');
    await put(page, '<details class="k-more" open><summary hidden>x</summary><div class="k-more-body">y</div></details>');
    expect(await page.locator('summary').evaluate(e => getComputedStyle(e).display)).toBe('none');
  });
  test('B2: the line of the README makes hidden win over a display rule of the app', async ({ page, open }) => {
    await open('tabs');
    const line = (await readFile(`${root}README.md`, 'utf8')).match(/`(\[hidden\] \{[^`]+\})`/)![1];
    await put(page, `<div class="k-tabs"><button class="k-tab" aria-controls="p1">a</button><button class="k-tab" aria-controls="p2">b</button></div><div class="view" id="p1">one</div><div class="view" id="p2">two</div>`);
    await page.addStyleTag({ content: '.view { display: flex; }' });
    await expect(page.locator('#p2')).toHaveAttribute('hidden', ''); await expect(page.locator('#p2')).toBeVisible();
    await page.addStyleTag({ content: line }); await expect(page.locator('#p2')).toBeHidden(); await expect(page.locator('#p1')).toBeVisible();
  });
  // the usual redraw: the listener draws the element of the component itself again
  for (const place of ['the page', 'an open sheet']) for (const [kind, item, state] of [['k-choice', 'k-chip', 'aria-checked'], ['k-tabs', 'k-tab', 'aria-selected']])
    test(`B3: ${kind} in ${place}: the group is drawn again; arrow keys go on`, async ({ page, open }) => {
      await open('choice');
      await put(page, place === 'the page' ? '<div id="box"></div>' : '<dialog class="k-sheet" aria-label="S"><div id="box"></div><button>end</button></dialog>');
      await page.evaluate(([kind, item, state]) => { const box = document.querySelector('#box')!; let on = 'a';
        const draw = () => { box.innerHTML = `<div class="${kind}" id="g">${['a', 'b', 'c'].map(v => `<button class="${item}" value="${v}" ${state}="${v === on}">${v}</button>`).join('')}</div>`; };
        draw(); box.addEventListener('k-change', e => { on = (e as CustomEvent).detail.value; draw(); }); document.querySelector('dialog')?.showModal(); }, [kind, item, state]);
      await page.locator('#g > *').first().focus();
      for (const want of ['b', 'c', 'a']) { await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe(want); expect(await chips(page, state)).toContain(`${want}=true`); }
    });
  test('B3: the pager is drawn again; the button keeps the focus', async ({ page, open }) => {
    await open('pager');
    await put(page, '<div id="box"></div>');
    await page.evaluate(() => { const box = document.querySelector('#box')!; let at = 1;
      const draw = () => { box.innerHTML = `<div class="k-pager" id="g" data-k-at="${at}" data-k-count="3"><button data-k-step="-1">p</button><output>${at}</output><button data-k-step="1">n</button></div>`; };
      draw(); box.addEventListener('k-change', e => { at = (e as CustomEvent).detail.at; draw(); }); });
    await page.locator('#g [data-k-step="1"]').focus();
    for (const want of ['2', '3', '3']) { await page.keyboard.press('Enter'); await expect(page.locator('#g output')).toHaveText(want); expect(await focused(page)).toBe('n'); }
    await expect(page.locator('#g [data-k-step="1"]')).toHaveAttribute('aria-disabled', 'true');
  });
  test('C1: an app can refuse a tap on the scrim, as it can refuse Escape', async ({ page, open }) => {
    await open('sheet');
    await page.evaluate(() => document.querySelector('#sheet')!.addEventListener('cancel', e => { if (!(window as any).let) e.preventDefault(); }));
    await page.getByRole('button', { name: 'Open settings' }).click();
    await page.mouse.click(200, 20); await expect(page.locator('#sheet')).toHaveJSProperty('open', true);
    await page.evaluate(() => { (window as any).let = true; }); await page.mouse.click(200, 20); await expect(page.locator('#sheet')).toHaveJSProperty('open', false);
  });
  test('C2: an empty output gives no empty words to a screen reader', async ({ page, open }) => {
    await open('slider');
    await put(page, '<div class="k-slider"><label for="r">L</label><input id="r" type="range" value="30"><output></output></div>');
    await expect.poll(() => page.locator('#r').evaluate(e => (e as HTMLElement).style.getPropertyValue('--_at'))).toBe('0.3');
    expect(await page.locator('#r').getAttribute('aria-valuetext')).toBeNull();
  });
});
