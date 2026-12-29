// Choice, switch, tabs, disclosure, pager, field, toast, and what is true for all parts: in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { focused, open, PARTS, read, refuse, said } from './lib-page.ts';
import { drawnAfter } from './drawn';

const states = (page: Page, items: string, attr: string) => page.locator(items).evaluateAll((els, a) => els.map(e => e.getAttribute(a)), attr);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('choice, one of many: radios with a state, one tab stop, arrows move and choose, the app can refuse', async ({ page, browserName }) => {
    await open(page, 'choice', shadow);
    const one = page.getByRole('radiogroup', { name: 'Level' }), items = '[aria-label="Level"] [data-el="item"]';
    await expect(one).toMatchAriaSnapshot(`- radiogroup "Level":\n  - radio "Low"\n  - radio "Mid" [checked]\n  - radio "High"`);
    expect(await states(page, items, 'tabindex')).toEqual(['-1', '0', '-1']);
    await one.getByRole('radio', { name: 'Mid' }).focus();
    for (const [key, want] of [['ArrowRight', 'High'], ['ArrowDown', 'Low'], ['ArrowUp', 'High'], ['Home', 'Low'], ['End', 'High'], ['ArrowLeft', 'Mid']]) {
      await page.keyboard.press(key);
      expect(await focused(page), key).toBe(want);
      await expect(one.getByRole('radio', { name: want })).toBeChecked();
    }
    expect((await said(page)).map((d: any) => d.value)).toEqual(['high', 'low', 'high', 'low', 'high', 'mid']);
    await one.getByRole('radio', { name: 'Low' }).click();
    expect(await states(page, items, 'aria-checked')).toEqual(['true', 'false', 'false']);
    if (browserName !== 'webkit') { await page.keyboard.press('Tab'); expect(await focused(page), 'one tab stop').toBe('Rain'); }
    await refuse(page);
    await one.getByRole('radio', { name: 'High' }).click();
    expect(await states(page, items, 'aria-checked')).toEqual(['true', 'false', 'false']);
  });

  test('choice, many: pressed buttons, arrows move and do not press', async ({ page }) => {
    await open(page, 'choice', shadow);
    const many = page.getByRole('group', { name: 'Sounds' }), items = '[data-many] [data-el="item"]';
    await expect(many).toMatchAriaSnapshot(`- group "Sounds":\n  - button "Rain" [pressed]\n  - button "Wind"\n  - button "Sea" [pressed]`);
    await many.getByRole('button', { name: 'Rain' }).focus();
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('Wind');
    expect(await states(page, items, 'aria-pressed')).toEqual(['true', 'false', 'true']);
    await page.keyboard.press('Space');
    await many.getByRole('button', { name: 'Rain' }).click();
    expect(await states(page, items, 'aria-pressed')).toEqual(['false', 'true', 'true']);
    expect(await said(page)).toEqual([{ value: 'wind', on: true }, { value: 'rain', on: false }]);
  });

  test('choice: arrows pass over an item that is off; right to left turns them; an empty value is a value', async ({ page }) => {
    await open(page, 'choice', shadow, { html: `<div data-part="choice" aria-label="Pace" dir="rtl"><button data-el="item" value="" aria-checked="true">All</button><button data-el="item" disabled>Even</button><button data-el="item" value="fast">Fast</button><button data-el="item">Last</button></div>` });
    await page.getByRole('radio', { name: 'All' }).focus();
    await page.keyboard.press('ArrowLeft');
    expect(await focused(page)).toBe('Fast');
    await page.keyboard.press('ArrowRight');
    expect(await focused(page)).toBe('All');
    await page.keyboard.press('ArrowRight');
    expect(await said(page)).toEqual([{ value: 'fast', on: true }, { value: '', on: true }, { value: 'Last', on: true }]);
  });

  test('switch: role, state, a tap, Enter and Space, off, the app can refuse', async ({ page }) => {
    await open(page, 'switch', shadow);
    const motion = page.getByRole('switch', { name: 'Motion' });
    await expect(page.getByRole('switch', { name: 'Haptics' })).toBeChecked();
    await motion.click();
    await expect(motion).toBeChecked();
    await motion.press('Enter');
    await expect(motion).not.toBeChecked();
    await motion.press('Space');
    await expect(motion).toBeChecked();
    await expect(page.getByRole('switch', { name: 'Timer' })).toBeDisabled();
    expect(await said(page)).toEqual([{ on: true }, { on: false }, { on: true }]);
    await motion.evaluate(e => { e.setAttribute('aria-disabled', 'true'); (e as HTMLElement).click(); e.removeAttribute('aria-disabled'); });
    expect((await said(page)).length).toBe(3);
    await refuse(page);
    await motion.click();
    await expect(motion).toBeChecked();
  });

  test('tabs: roles, one tab stop, arrows, and the panel of the tab', async ({ page }) => {
    await open(page, 'tabs', shadow);
    await expect(page.getByRole('tablist')).toMatchAriaSnapshot(`- tablist "Views":\n  - tab "Day" [selected]\n  - tab "Week"\n  - tab "Year"`);
    await page.getByRole('tab', { name: 'Day' }).focus();
    for (const [key, want] of [['ArrowRight', 'Week'], ['ArrowLeft', 'Day'], ['ArrowLeft', 'Year'], ['Home', 'Day'], ['End', 'Year']]) {
      await page.keyboard.press(key);
      await expect(page.getByRole('tab', { name: want, selected: true })).toBeFocused();
      await expect(page.getByRole('tabpanel', { name: want })).toBeVisible();
      await expect(page.locator('[role="tabpanel"]:visible')).toHaveCount(1);
    }
    expect(await states(page, '[data-el="tab"]', 'tabindex')).toEqual(['-1', '-1', '0']);
    expect((await said(page)).map((d: any) => d.value)).toEqual(['week', 'day', 'year', 'day', 'year']);
    // up and down belong to the page
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('tab', { name: 'Year' })).toBeFocused();
    await refuse(page);
    await page.getByRole('tab', { name: 'Day' }).click();
    await expect(page.getByRole('tabpanel', { name: 'Year' })).toBeVisible();
  });

  test('tabs: some share one panel, and a panel that comes later gets its role, its name and hidden', async ({ page }) => {
    await open(page, 'tabs', shadow, { html: `<div data-part="tabs">${['a', 'b', 'c'].map(x => `<button data-el="tab" aria-controls="${x === 'c' ? 'p1' : `p${'ab'.indexOf(x) + 1}`}">${x}</button>`).join('')}</div>` });
    await page.evaluate(() => (window as any).box.firstElementChild.insertAdjacentHTML('afterend', '<section><div id="p1">one</div><div id="p2">two</div></section>'));
    await expect(page.getByRole('tabpanel', { name: 'a' })).toHaveText('one');
    await expect(page.locator('#p2')).toBeHidden();
    await page.getByRole('tab', { name: 'c' }).click();
    await expect(page.getByRole('tabpanel', { name: 'c' })).toHaveText('one');
    await page.getByRole('tab', { name: 'b' }).click();
    await expect(page.locator('#p1')).toBeHidden();
  });

  test('disclosure: opens by a tap and by key, one of a name at a time, the app can refuse', async ({ page }) => {
    await open(page, 'disclosure', shadow);
    const [sound, motion] = [0, 1].map(i => page.locator('details').nth(i));
    await motion.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(motion).toHaveJSProperty('open', true);
    await expect(sound).toHaveJSProperty('open', false);
    await page.keyboard.press('Space');
    await expect(motion.locator('[data-el="body"]')).toBeHidden();
    await sound.locator('summary').click();
    expect(await said(page)).toEqual([{ open: true }, { open: false }, { open: true }]);
    await refuse(page);
    await sound.locator('summary').click();
    await expect(sound).toHaveJSProperty('open', true);
  });

  test('pager: names, words, and an end that is off but keeps the focus', async ({ page }) => {
    await open(page, 'pager', shadow);
    const pager = page.getByRole('group', { name: 'Page' }), out = pager.locator('output'), next = pager.getByRole('button', { name: 'Page after' }), back = pager.getByRole('button', { name: 'Page before' });
    await next.focus();
    for (const want of ['3 of 5', '4 of 5', '5 of 5', '5 of 5']) { await page.keyboard.press('Enter'); await expect(out).toHaveText(want); await expect(next).toBeFocused(); }
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await back.click();
    expect(await said(page)).toEqual([{ at: 3 }, { at: 4 }, { at: 5 }, { at: 4 }]);
    await refuse(page);
    await back.click();
    await expect(out).toHaveText('4 of 5');
    // the app writes the place
    await pager.evaluate(e => e.setAttribute('data-at', '1'));
    await expect(out).toHaveText('1 of 5');
    await expect(back).toHaveAttribute('aria-disabled', 'true');
  });

  test('pager: the space bar turns a page as Enter does, one time for each press, and the page behind it does not scroll', async ({ page }) => {
    await open(page, 'pager', shadow);
    const out = page.getByRole('group', { name: 'Page' }).locator('output'), next = page.getByRole('button', { name: 'Page after' }), back = page.getByRole('button', { name: 'Page before' });
    await next.focus(); await page.keyboard.press('Space');
    await expect(out).toHaveText('3 of 5'); await expect(next).toBeFocused();
    await back.focus(); await page.keyboard.down('Space'); await page.keyboard.down('Space'); await page.keyboard.up('Space');
    await expect(out).toHaveText('2 of 5'); await expect(back).toBeFocused();
    expect(await said(page)).toEqual([{ at: 3 }, { at: 2 }]);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test('pager: with no pages, and with no last page', async ({ page }) => {
    const pager = (attrs: string) => `<div data-part="pager" ${attrs}><button data-step="-1">p</button><output data-el="output">words</output><button data-step="1">n</button></div>`;
    await open(page, 'pager', shadow, { html: pager('data-count="0" data-text="{at} of {count}"') + pager('data-text="{at} of {count}"') + pager('data-at="4" data-text="day {at}"') });
    expect(await page.locator('[data-part]').evaluateAll(all => all.map(e => [e.querySelector('output')!.textContent, ...[...e.querySelectorAll('button')].map(b => b.getAttribute('aria-disabled'))].join()))).toEqual(['0 of 0,true,true', 'words,true,false', 'day 4,false,false']);
  });

  test('field: name, hint, an error that waits until the person leaves and goes while they type', async ({ page }) => {
    await open(page, 'field', shadow);
    const day = page.getByRole('textbox', { name: 'Day' }), error = page.getByRole('alert');
    await expect(day).toHaveAccessibleDescription('1 to 31');
    await expect(day).toHaveAttribute('aria-invalid', 'false');
    await day.fill('99');
    await expect(error).toBeHidden();
    await day.blur();
    await expect(error).toHaveText('Write 1 to 31.');
    await expect(day).toHaveAttribute('aria-invalid', 'true');
    await expect(day).toHaveAccessibleDescription('1 to 31 Write 1 to 31.');
    await day.focus();
    await page.keyboard.press('Backspace');
    await expect(error).toBeHidden();
    await expect(day).toHaveAttribute('aria-invalid', 'false');
    await expect(day).toHaveValue('9');
    expect(await said(page)).toEqual([{ valid: false }, { valid: true }]);
    // a rule of the app
    await day.evaluate((e: HTMLInputElement) => { e.setCustomValidity('taken'); e.dispatchEvent(new Event('change', { bubbles: true })); });
    await expect(error).toBeVisible();
  });

  test('field: a label with no for, the words of the app stay in the description, a form that is sent and a reset', async ({ page }) => {
    await open(page, 'field', shadow, { html: `<form><p id="mine">Mine.</p><div data-part="field"><label data-el="label">Name</label><textarea data-el="input" aria-describedby="mine" required></textarea><p data-el="error" hidden>Write a name.</p></div><button>Send</button></form>` });
    const name = page.getByRole('textbox', { name: 'Name' });
    await expect(name).toHaveAccessibleDescription('Mine.');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(name).toHaveAccessibleDescription('Mine. Write a name.');
    await page.locator('form').evaluate((f: HTMLFormElement) => f.reset());
    await expect(page.locator('[data-el="error"]')).toBeHidden();
    await expect(name).toHaveAttribute('aria-invalid', 'false');
  });

  test('toast: a live region that is there first, and words that come into it', async ({ page }) => {
    await page.clock.install();
    await open(page, 'toast', shadow);
    const region = page.getByRole('status'), note = page.locator('[data-el="note"]'), save = page.getByRole('button', { name: 'Save' });
    await expect(region).toHaveCount(1);
    await expect(note).toBeHidden();
    await save.click();
    await expect(note).toBeVisible();
    await expect(region).toContainText('Saved to Friday');
    // it does not take the focus
    if (await focused(page)) expect(await focused(page)).toBe('Save');
    // the default time is 6 s
    await page.clock.runFor(5900);
    await expect(note).toBeVisible();
    await page.clock.runFor(200);
    await expect(note).toBeHidden();
    expect(await said(page)).toEqual([{ open: true, text: 'Saved to Friday' }, { open: false, why: 'time' }]);
  });

  test('toast: a note that comes in under a finger does not take the end of its tap, and hears the next one', async ({ page, browserName }) => {
    await open(page, 'toast', shadow, { html: `<button data-toasts="saved" data-text="Saved">Save</button> <button id="other" style="margin: 80px 0 0 80px">Other</button>${read('parts/toast.html').replace(/<button[^>]*data-toasts[^>]*>.*?<\/button>/s, '')}` });
    const note = page.locator('[data-el="note"]'), box = (await page.locator('#other').boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.evaluate(() => { const w = window as any; w.taps = []; w.root.addEventListener('click', (e: Event) => w.taps.push((e.composedPath()[0] as Element).id || (e.composedPath()[0] as Element).getAttribute('data-el')), true); });
    const over = (on: boolean) => note.evaluate((e, [on, x, y]) => { Object.assign(e.style, { margin: 0, inset: 'auto', left: `${on ? +x - 60 : 0}px`, top: `${on ? +y - 30 : 500}px`, width: '300px', height: '60px' }); }, [on, x, y] as const);
    const cdp = browserName === 'chromium' ? await page.context().newCDPSession(page) : null; // only Chromium has a door for a real touch
    const ways = [{ down: () => page.mouse.down(), up: () => page.mouse.up() }, ...cdp ? [{ down: () => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }), up: () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }] : []];
    for (const { down, up } of ways) {
      await over(false);
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(note).toBeVisible();
      await page.mouse.move(x, y);
      await page.evaluate(() => { (window as any).taps.length = 0; });
      await down();
      await over(true);
      await up();
      await expect.poll(() => page.evaluate(() => (window as any).taps)).toEqual(['other']);
      await page.locator('[data-el="close"]').click(); // the note is there for the next tap
      await expect(note).toBeHidden();
    }
    // a finger that goes down and gives no click: the note is not left out for good
    await over(false);
    await page.getByRole('button', { name: 'Save' }).click();
    await page.mouse.move(x, y);
    await page.mouse.down();
    expect(await note.evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none');
    await page.mouse.move(2, 2);
    await page.mouse.up();
    await expect(note).toHaveCSS('pointer-events', 'auto');
  });

  test('toast: the time stops while the focus or the pointer is in it, and begins again', async ({ page }) => {
    await page.clock.install();
    await open(page, 'toast', shadow);
    const note = page.locator('[data-el="note"]'), save = page.getByRole('button', { name: 'Save' }), undo = page.getByRole('button', { name: 'Undo' });
    await save.focus();
    await page.keyboard.press('Enter');
    await page.clock.runFor(4000);
    await undo.focus();
    await page.clock.runFor(60000);
    await expect(note).toBeVisible();
    // from one button to the next the focus is still in the note
    await page.getByRole('button', { name: 'Close' }).focus();
    await page.clock.runFor(60000);
    await expect(note).toBeVisible();
    await save.focus();
    await page.clock.runFor(5900);
    await expect(note).toBeVisible();
    await page.clock.runFor(200);
    await expect(note).toBeHidden();
    await page.keyboard.press('Enter');
    await note.hover();
    await page.clock.runFor(60000);
    await expect(note).toBeVisible();
    await page.mouse.move(0, 0);
    await page.clock.runFor(6100);
    await expect(note).toBeHidden();
  });

  test('toast: one at a time, Escape and the buttons close it, the focus goes back, the app can refuse', async ({ page }) => {
    await page.clock.install();
    await open(page, 'toast', shadow);
    const note = page.locator('[data-el="note"]'), save = page.getByRole('button', { name: 'Save' }), text = page.locator('[data-el="text"]');
    const show = (words: string) => page.evaluate(w => { const { root, lib } = window as any; lib.toast(root.getElementById('saved'), w); }, words);
    await show('First');
    await page.clock.runFor(4000);
    await show('Second');
    await expect(text).toHaveText('Second');
    await expect(page.locator(':popover-open')).toHaveCount(1);
    // the second one has its whole time
    await page.clock.runFor(4000);
    await expect(note).toBeVisible();
    for (const [name, key, why] of [['Close', 'Enter', 'close'], ['Undo', 'Enter', 'action'], ['Undo', 'Escape', 'close']]) {
      await save.press('Enter');
      await page.getByRole('button', { name }).press(key);
      await expect(note).toBeHidden();
      await expect(save).toBeFocused();
      expect((await said(page)).at(-1)).toEqual({ open: false, why });
    }
    // data-time="0": it stays
    await page.locator('#saved').evaluate(e => e.setAttribute('data-time', '0'));
    await show('Stays');
    await page.clock.runFor(600000);
    await expect(note).toBeVisible();
    await refuse(page);
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(note).toBeVisible();
  });

  for (const [part, item, state] of [['choice', 'item', 'aria-checked'], ['tabs', 'tab', 'aria-selected']]) for (const what of ['the items', 'the part'])
    test(`${part}: the app draws ${what} again in its listener: its state counts, the keys go on`, async ({ page }) => {
      await open(page, part, shadow, { html: '<div id="box"></div>' });
      await page.evaluate(([part, item, state, what]) => {
        const box = (window as any).root.getElementById('box'); let on = 'a';
        const items = () => ['a', 'b', 'c'].map(v => `<button data-el="${item}" value="${v}" ${state}="${v === on}">${v}</button>`).join('');
        const draw = () => { const g = box.firstElementChild; if (g && what === 'the items') g.innerHTML = items(); else box.innerHTML = `<div data-part="${part}" id="g">${items()}</div>`; };
        draw(); box.addEventListener('partchange', (e: CustomEvent) => { on = e.detail.value; draw(); });
      }, [part, item, state, what]);
      await expect(page.locator('#g > *').first()).toHaveAttribute('role', part === 'tabs' ? 'tab' : 'radio');
      await page.locator('#g > *').first().focus();
      for (const want of ['b', 'c', 'a']) {
        await page.keyboard.press('ArrowRight');
        expect(await focused(page)).toBe(want);
        expect(await states(page, '#g > *', state)).toEqual(['a', 'b', 'c'].map(v => String(v === want)));
      }
    });

  test('pager: the app draws it again in its listener; the button keeps the focus', async ({ page }) => {
    await open(page, 'pager', shadow, { html: '<div id="box"></div>' });
    await page.evaluate(() => { const box = (window as any).root.getElementById('box'); let at = 1;
      const draw = () => { box.innerHTML = `<div data-part="pager" id="g" data-at="${at}" data-count="3"><button data-step="-1">p</button><output data-el="output">${at}</output><button data-step="1">n</button></div>`; };
      draw(); box.addEventListener('partchange', (e: CustomEvent) => { at = e.detail.at; draw(); }); });
    await page.locator('[data-step="1"]').focus();
    for (const want of ['2', '3', '3']) { await page.keyboard.press('Enter'); await expect(page.locator('output')).toHaveText(want); expect(await focused(page)).toBe('n'); }
  });

  test('markup that comes later gets its roles, and state that the app writes moves the tab stop', async ({ page }) => {
    await open(page, 'choice', shadow);
    await page.evaluate(() => { const t = document.createElement('template'); t.innerHTML = '<div data-part="choice" id="new" aria-label="New"><button data-el="item" aria-checked="true">A</button><button data-el="item">B</button></div>'; (window as any).box.append(t.content); });
    await expect(page.getByRole('radiogroup', { name: 'New' }).getByRole('radio', { name: 'A' })).toBeChecked();
    await page.evaluate(() => { const [a, b] = (window as any).root.querySelectorAll('#new > *'); a.setAttribute('aria-checked', 'false'); b.setAttribute('aria-checked', 'true'); });
    await expect.poll(() => states(page, '#new > *', 'tabindex')).toEqual(['-1', '0']);
    await page.evaluate(() => { const b = document.createElement('button'); b.dataset.el = 'item'; b.textContent = 'C'; (window as any).root.querySelector('#new').replaceChildren(b); });
    await expect(page.locator('#new').getByRole('radio', { name: 'C' })).not.toBeChecked();
  });

  for (const part of PARTS) test(`${part}: with data-controlled the library writes no attribute, no text and no node, and sends partchange`, async ({ page }) => {
    // the app's own markup has the roles and the tab stops
    const html = read(`parts/${part}.html`).replaceAll(/data-part="(\w+)"/g, 'data-part="$1" data-controlled');
    await open(page, part, shadow, { html, late: true });
    await page.evaluate(() => {
      const w = window as any; w.writes = [];
      new MutationObserver(rs => { for (const r of rs) w.writes.push(`${r.type} ${r.attributeName ?? ''} ${(r.target as Element).outerHTML ?? r.target.nodeValue}`); }).observe(w.root, { subtree: true, childList: true, characterData: true, attributes: true });
      w.start();
    });
    // the opener is not in the part: aria-haspopup on it is the library's
    const own = async () => (await page.evaluate(() => (window as any).writes)).filter((x: string) => !x.startsWith('attributes aria-haspopup'));
    const range = page.getByRole('slider');
    if (part === 'slider') { await range.focus(); await page.keyboard.press('ArrowRight'); }
    if (part === 'field') { await page.locator('input').fill('99'); await page.locator('input').blur(); }
    if (part === 'select') { await page.locator('select').selectOption(''); await page.locator('select').selectOption('Sea'); }
    if (part === 'checkbox') await page.getByRole('checkbox').first().click();
    for (const el of await page.locator(':is(button, summary):not([disabled]):visible').all()) await el.click();
    if (part === 'choice' || part === 'tabs') { await page.locator('[data-part] > button').first().focus(); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe(part === 'tabs' ? 'Week' : 'Mid'); }
    await page.waitForTimeout(30);
    expect(await own()).toEqual([]);
    if (!['slider', 'card', 'row', 'radio', 'link', 'danger', 'alert'].includes(part)) expect((await said(page)).length).toBeGreaterThan(0);
  });

  for (const part of PARTS) test(`${part}: the library makes, moves and removes no node, sets no class and no style, and does not loop`, async ({ page }) => {
    await open(page, part, shadow, { late: true });
    await page.evaluate(() => {
      const w = window as any; w.nodes = () => { const t = document.createTreeWalker(w.box, NodeFilter.SHOW_ALL), out: Node[] = []; while (t.nextNode()) out.push(t.currentNode); return out; };
      w.before = w.nodes(); w.count = 0; w.bad = [];
      new MutationObserver(rs => { w.count += rs.length; for (const r of rs) if (r.attributeName === 'class' || (r.attributeName === 'style' && !/^--at: [\d.]+;$/.test((r.target as Element).getAttribute('style')!))) w.bad.push((r.target as Element).outerHTML); }).observe(w.root, { subtree: true, childList: true, characterData: true, attributes: true });
      w.start();
    });
    if (part === 'slider') { await page.getByRole('slider').focus(); await page.keyboard.press('ArrowRight'); }
    if (part === 'field') { await page.locator('input').fill('99'); await page.locator('input').blur(); }
    for (const el of await page.locator(':is(button, summary):not([disabled]):visible').all()) await el.click();
    await drawnAfter(page, 50);
    const count = await page.evaluate(() => (window as any).count);
    await drawnAfter(page, 100);
    // a table that is sorted has its rows in another order: the same ones
    expect(await page.evaluate(rows => { const w = window as any, now = w.nodes(); return { same: now.length === w.before.length && now.every((n: Node, i: number) => rows ? w.before.includes(n) : n === w.before[i]), bad: w.bad, count: w.count }; }, part === 'table')).toEqual({ same: true, bad: [], count });
  });

  test('sheet, controlled: the app opens and closes it; Escape, the scrim and the close button ask', async ({ page }) => {
    await open(page, 'sheet', shadow, { html: read('parts/sheet.html').replace('data-part="sheet"', 'data-part="sheet" data-controlled aria-label="Settings"') });
    await page.evaluate(() => { const w = window as any, sheet = w.root.getElementById('sheet'); w.let = false;
      sheet.addEventListener('partchange', (e: CustomEvent) => { if (e.detail.open) sheet.showModal(); else if (w.let) sheet.close(); }); });
    const sheet = page.getByRole('dialog', { name: 'Settings' });
    await page.getByRole('button', { name: 'Open sheet' }).click();
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await page.mouse.click(3, 3);
    await page.keyboard.press('Escape');
    await expect(sheet).toBeVisible();
    expect(await said(page)).toEqual([{ open: true }, { open: false }, { open: false }, { open: false }]);
    await page.evaluate(() => { (window as any).let = true; });
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open sheet' })).toBeFocused();
  });

  // from the review of the old kit (kit.spec.ts, E3 to C2)
  for (const [what, end] of [['a closed details that holds a button', '<details><summary id="last">more</summary><button>in</button></details>'], ['a button with visibility hidden', '<button id="last">y</button><button style="visibility:hidden">z</button>'],
    ['a button in a fieldset that is off', '<button id="last">y</button><fieldset disabled><button>z</button></fieldset>'], ['a button in an inert part', '<button id="last">y</button><div inert><button>z</button></div>'],
    ['a radio that is not the checked one', '<input type="radio" name="r" id="last" checked><input type="radio" name="r">']])
    test(`sheet: the focus stays in one that ends with ${what}`, async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'Tab reaches buttons in Safari only with a system setting');
      await open(page, 'sheet', shadow, { html: `<button data-opens="s">open</button><dialog data-part="sheet" id="s" aria-label="S"><button id="first">x</button>${end}</dialog>` });
      await page.getByRole('button', { name: 'open' }).click();
      await expect(page.locator('#first')).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(page.locator('#last')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('#first')).toBeFocused();
    });

  test('sheet: the value of its close button; a name when its heading comes later or is drawn again', async ({ page }) => {
    await open(page, 'sheet', shadow, { html: '<button data-opens="s">open</button><dialog data-part="sheet" id="s"></dialog>' });
    await page.locator('#s').evaluate(e => { e.innerHTML = '<div><h2 data-el="heading">First</h2></div><button data-el="close" value="done">x</button>'; });
    await page.getByRole('button', { name: 'open' }).click();
    await expect(page.getByRole('dialog', { name: 'First' })).toBeVisible();
    await page.locator('#s div').evaluate(e => { e.innerHTML = '<h2 data-el="heading">Second</h2>'; });
    await expect(page.getByRole('dialog', { name: 'Second' })).toBeVisible();
    await page.getByRole('button', { name: 'x' }).click();
    await expect(page.locator('#s')).toHaveJSProperty('returnValue', 'done');
  });

  test('from right to left an arrow goes to its own side, in a slider and in radios, and the app hears it once', async ({ page }) => {
    await open(page, 'slider', shadow, { html: `<div dir="rtl"><div data-part="slider"><input data-el="input" id="r" aria-label="Size" type="range" min="1" max="7" step="2" value="3"><output data-el="output"></output></div>
      <input type="radio" name="n" id="a" aria-label="A"><input type="radio" name="n" id="b" aria-label="B" checked><input type="radio" name="n" id="off" aria-label="Off" disabled><input type="radio" name="n" id="c" aria-label="C"></div>` });
    await page.evaluate(() => { const w = window as any; w.heard = []; for (const type of ['input', 'change']) w.box.addEventListener(type, (e: Event) => w.heard.push(`${type} ${(e.target as HTMLInputElement).id}`)); });
    const heard = () => page.evaluate(() => (window as any).heard.splice(0)), at = () => page.evaluate(() => (window as any).root.activeElement.id);
    await page.locator('#r').focus(); await page.keyboard.press('ArrowLeft'); await expect(page.locator('#r')).toHaveValue('5'); expect(await heard()).toEqual(['input r', 'change r']);
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await expect(page.locator('#r')).toHaveValue('1'); await heard(); await page.keyboard.press('ArrowRight'); await expect(page.locator('#r')).toHaveValue('1'); expect(await heard(), 'at its end').toEqual([]);
    await page.locator('#r').evaluate(e => { (e as HTMLInputElement).value = '3'; e.style.writingMode = 'vertical-lr'; }); await page.locator('#r').focus(); expect(await page.locator('#r').evaluate(e => e.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true, composed: true }))), 'one that stands upright is of the browser').toBe(true); await heard();
    await page.locator('#b').focus(); await page.keyboard.press('ArrowLeft'); expect(await at()).toBe('c'); await expect(page.locator('#c')).toBeChecked(); expect(await heard()).toEqual(['input c', 'change c']);
    await page.keyboard.press('ArrowLeft'); expect(await at(), 'and round').toBe('a'); await page.keyboard.press('ArrowRight'); expect(await at()).toBe('c');
  });

  test('slider: words that the app writes, an output with no words, a new max, a reset', async ({ page }) => {
    await open(page, 'slider', shadow, { html: `<form><div data-part="slider" data-text="{value} %"><label for="r">L</label><input data-el="input" id="r" type="range" value="50"><output data-el="output">50 %</output></div></form>
      <div data-part="slider"><input data-el="input" id="m" aria-label="Time" type="range" max="60" value="32"><output data-el="output">32 min</output></div><div data-part="slider"><input data-el="input" id="e" aria-label="E" type="range" value="30"><output data-el="output"></output></div>` });
    const at = () => page.locator('[data-part]').first().evaluate(e => (e as HTMLElement).style.getPropertyValue('--at'));
    await page.locator('#r').evaluate(e => e.setAttribute('max', '200'));
    await expect.poll(at).toBe('0.25');
    await page.locator('#r').press('Home');
    await expect(page.locator('output').first()).toHaveText('0 %');
    await page.locator('form').evaluate((f: HTMLFormElement) => f.reset());
    await expect(page.locator('output').first()).toHaveText('50 %');
    await page.evaluate(() => { const r = (window as any).root, m = r.getElementById('m'); m.nextElementSibling.firstChild.data = '33 min'; });
    await expect(page.locator('#m')).toHaveAttribute('aria-valuetext', '33 min');
    expect(await page.locator('#e').getAttribute('aria-valuetext')).toBeNull();
  });
});

test('disclosure: the mark is not in its name, and its state is said', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'reads the accessibility tree of Chromium');
  await open(page, 'disclosure', false);
  const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree');
  const said = nodes.filter(n => String(n.role?.value).startsWith('DisclosureTriangle')).map(n => [n.name!.value, n.properties!.find(p => p.name === 'expanded')!.value.value]);
  expect(said).toEqual([['Sound', true], ['Motion', false]]);
});

test('lib.css: hidden hides each part, also when a front end sets display; a larger size of a field wins', async ({ page }) => {
  await open(page, 'all', false, { html: PARTS.map(p => read(`parts/${p}.html`)).join('\n') });
  await page.addStyleTag({ content: '[data-part], [data-el] { display: flex; } #day { font-size: 20px; }' });
  // stop(): the tabs show the panel of the chosen tab again
  await page.evaluate(() => { (window as any).stop(); });
  await page.evaluate(() => document.querySelectorAll('[data-part], [data-el]').forEach(e => e.setAttribute('hidden', '')));
  expect(await page.locator('[data-part], [data-el]').evaluateAll(all => [...new Set(all.map(e => getComputedStyle(e).display))])).toEqual(['none']);
  expect(await page.locator('#day').evaluate(e => getComputedStyle(e).fontSize)).toBe('20px');
});

test('the library leaves a canvas and its touches alone', async ({ page }) => {
  await open(page, 'choice', false);
  expect(await page.evaluate(() => { const c = document.createElement('canvas'); document.querySelector('main')!.append(c);
    const before = c.outerHTML, stopped = ['pointerdown', 'pointermove', 'touchstart', 'click', 'keydown'].map(t => { const x = new Event(t, { bubbles: true, cancelable: true }); c.dispatchEvent(x); return x.defaultPrevented; });
    return [stopped.some(Boolean), before === c.outerHTML]; })).toEqual([false, true]);
});

test('each part has a contract file, and its markup has the elements that the file names', () => {
  for (const part of PARTS) {
    const c = JSON.parse(read(`parts/${part}.json`)), markup = read(`parts/${part}.html`);
    expect(c.part).toBe(part);
    for (const key of ['elements', 'states', 'events', 'sets', 'front_draws', 'library_never']) expect(c[key], `${part}: ${key}`).toBeTruthy();
    for (const el of Object.keys(c.elements)) expect(markup, `${part}: ${el}`).toContain(`data-el="${el}"`);
    expect(markup, part).toContain(`data-part="${part}"`);
    expect(markup, `${part}: bare markup has no class and no style`).not.toMatch(/\s(class|style)=/);
  }
});
