// The board at each width: what a hand and an eye get. `python3 ui/gallery/board_build.py --one-file` first.
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { LOOKS, MODES } from './looks';
import { drawnAfter } from './drawn';

// each look in two modes: a test that opens all of them reaches this limit on a slow machine, so the two longest are split by look
test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const PARTS = ['button', 'choice', 'switch', 'slider', 'tabs', 'sheet', 'disclosure', 'pager', 'field', 'card', 'row', 'toast'];
// [width, height, tiles in the first row, is the whole board on the first screen]
const SIZES: [number, number, number, boolean][] = [[320, 664, 1, false], [360, 780, 2, false], [390, 844, 2, false], [768, 1024, 3, false], [1024, 768, 4, true], [1280, 800, 4, true], [1440, 900, 4, true], [1920, 1080, 5, true]];

// the looks in two halves; each begins with the first look, which all the others are held against
const HALVES = [LOOKS.slice(0, Math.ceil(LOOKS.length / 2)), [LOOKS[0], ...LOOKS.slice(Math.ceil(LOOKS.length / 2))]];

const measure = (page: Page) => page.locator('#grid').evaluate(host => {
  const root = host.shadowRoot!, box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(n => Math.round(n * 10) / 10); };
  return {
    page: document.documentElement.scrollWidth,
    // the end of the board, with the edge that the page has on each side (step S9: the foundations of the look come after it)
    end: Math.round(host.getBoundingClientRect().bottom + scrollY + parseFloat(getComputedStyle(document.body).paddingBottom)),
    cells: Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-cell]')].map(c => [c.dataset.cell, box(c)])),
    // the front end's ground fills its tile
    grounds: Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-cell]')].map(c => [c.dataset.cell, box(c.querySelector(':scope > :not(dialog, [data-part="toast"])')!)])),
    over: [...root.querySelectorAll<HTMLElement>('[data-cell] > :not(dialog), [data-cell] button, [data-cell] li')].filter(c => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1).map(c => `${c.closest('[data-cell]')!.getAttribute('data-cell')}: ${c.localName}.${c.className} is ${c.scrollWidth - c.clientWidth} px too wide, ${c.scrollHeight - c.clientHeight} px too high`),
    // a flex column makes a control smaller than its look says, and no engine calls that an overflow
    squeezed: [...root.querySelectorAll<HTMLElement>('[data-cell] button')].filter(e => e.checkVisibility()).map(e => { const was = e.offsetHeight, own = e.style.flexShrink; e.style.flexShrink = '0'; const is = e.offsetHeight; e.style.flexShrink = own; return is - was > 1 ? `${e.closest('[data-cell]')!.getAttribute('data-cell')}: ${e.className} loses ${is - was} px` : ''; }).filter(Boolean),
    small: [...root.querySelectorAll<HTMLElement>('[data-cell] :is(button, summary, input)')].filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(); return { name: e.textContent || e.ariaLabel || e.id, size: Math.min(r.width, r.height) }; }).filter(x => x.size < 44),
    bar: [...document.querySelectorAll('#bar button')].map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, Math.min(r.width, r.height)]; }),
  };
});

for (const [width, height, first, whole] of SIZES) for (const [half, looks] of HALVES.entries()) test(`${width} x ${height}: no horizontal scroll, 12 full tiles in order, targets of 44 px, the same place in each look and mode, half ${half + 1} of the looks`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  let cells: unknown;
  for (const look of looks) for (const mode of MODES) {
    await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
    await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load()))); // the real fonts: another face is wider
    const m = await measure(page), at = `${look} ${mode}`;
    expect(m.page, at).toBe(width);
    expect(Object.keys(m.cells)).toEqual(PARTS);
    expect(m.grounds, `${at}: a tile that its look does not fill`).toEqual(m.cells);
    expect(m.over, `${at}: content that does not fit`).toEqual([]);
    expect(m.squeezed, `${at}: a control that its tile makes smaller`).toEqual([]);
    expect(m.small, `${at}: a small target`).toEqual([]);
    expect(m.cells, `${at}: a tile that moved`).toEqual(cells ??= m.cells);
    for (const [top, bottom, size] of m.bar) { expect(top).toBeGreaterThanOrEqual(0); expect(bottom).toBeLessThanOrEqual(height); expect(size).toBeGreaterThanOrEqual(44); }
    if (whole) expect(m.end, `${at}: the whole board is on the first screen`).toBe(height);
    // it goes on under the first screen, and a tile that is cut shows it; at 768 px all but the last captions are there
    else if (width === 768) expect(m.end).toBeLessThan(height + 24);
    else expect(Object.values(m.cells).some(([, y, , h]) => y < height && y + h > height - 77), at).toBe(true);
    const rows = Object.values(m.cells), top = rows.filter(r => r[1] === rows[0][1]);
    expect(top.length, 'tiles in the first row').toBe(first);
    expect(rows.every(([x, , w]) => x >= 0 && x + w <= width)).toBe(true);
  }
});

test('390 px: six live parts and the switches are on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(FILE);
  const { cells, bar } = await measure(page), foot = Math.min(...bar.map(b => b[0]));
  expect(PARTS.filter(p => cells[p][1] + cells[p][3] <= foot)).toEqual(PARTS.slice(0, 6));
});

test('a wide screen: the slider is wide and low, the sheet is tall, a control does not grow with its tile', async ({ page }) => {
  for (const [width, height] of [[1280, 800], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto(FILE);
    const { cells } = await measure(page);
    expect(cells.slider[2]).toBeGreaterThan(cells.slider[3] * 2);
    expect(cells.sheet[3]).toBeGreaterThan(cells.sheet[2] * 1.5);
    for (const look of LOOKS) {
      await page.goto(`${FILE}?theme=${look}`);
      // the item of a checkbox or a radio is a label: the whole line is its place to tap, and the front check measures its mark
      const wide = await page.locator('[data-el="button"], [data-el="item"]:not(label), [data-el="step"], [data-el="opener"]').evaluateAll(all => all.map(e => e.getBoundingClientRect().width).filter(w => w > 330));
      expect(wide, `${look} ${width}`).toEqual([]);
    }
  }
});

test('every control shows the focus, and the controls of the page show a hover', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const look of LOOKS) {
    await page.goto(`${FILE}?theme=${look}`);
    for (const inside of ['', 'toast', 'dialog']) {
      if (inside) await page.locator(inside === 'toast' ? '[data-toasts]' : '[data-opens="sheet"]').click();
      const at = page.locator(inside === 'dialog' ? 'dialog[open] :is(button, input)' : inside ? '#grid [data-el="note"] button' : '#grid [data-cell] > :not(dialog, [data-part="toast"]) :is(button, input, summary)');
      await drawnAfter(page, 400);
      // a note or a sheet can open by growing: its controls have their size when it is at rest, and a busy browser begins late
      if (inside) await expect.poll(() => page.locator(inside === 'toast' ? '#grid [data-el="note"]' : 'dialog[open]').evaluate(e => e.getAnimations({ subtree: true }).filter(a => 'transitionProperty' in a).length), { message: `${look}: the ${inside} is at rest` }).toBe(0);
      await page.keyboard.press('Shift'); // the last input is the keyboard, so focus() shows the mark
      expect(await at.count()).toBeGreaterThan(1);
      for (const el of await at.all()) {
        const said = await el.evaluate((e: HTMLInputElement) => { e.focus(); const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { off: e.disabled, own: s.outlineStyle, w: r.width, h: r.height, name: e.id || e.textContent || e.ariaLabel }; });
        expect(Math.min(said.w, said.h), `${look} ${said.name}`).toBeGreaterThanOrEqual(44);
        // the esc slider has its mark on the thumb, which the browser does not tell: the shot below holds it
        if (!said.off && !(look === 'esc' && said.name === 'level')) expect(said.own, `${look} ${said.name}`).toBe('solid');
      }
    }
  }
  await page.goto(`${FILE}?theme=esc`);
  const range = page.locator('#grid').getByRole('slider'), rest = await range.screenshot();
  await range.focus();
  await page.keyboard.press('End');
  await range.evaluate((e: HTMLInputElement) => { e.value = '70'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  expect((await range.screenshot()).equals(rest)).toBe(false);
  for (const control of [page.locator('#themes [aria-checked="false"]').first(), page.locator('#mode')]) {
    const look = () => control.evaluate(e => { const s = getComputedStyle(e); return s.color + s.boxShadow; }), before = await look();
    await control.hover();
    expect(await look()).not.toBe(before);
  }
});

for (const look of LOOKS) test(`${look}: axe finds no fault in any mode, with the sheet, the toast and an error open too`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of MODES) for (const open of [false, true]) {
    await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
    // the instrument gets its look when a person comes near: axe reads it when it is dressed and at rest, not in the middle of that
    await page.locator('#instruments').evaluate(e => e.scrollIntoView());
    await expect.poll(() => page.locator('#played [data-cell]').evaluateAll(all => [all.every(c => !!c.firstElementChild!.className), all.flatMap(c => (c.getRootNode() as ShadowRoot).getAnimations()).length].join()), { message: `${look} ${mode}: the instrument is dressed and at rest` }).toBe('true,0');
    await page.evaluate(() => scrollTo(0, 0));
    if (open) {
      await page.getByRole('textbox', { name: 'Day' }).fill('99');
      await page.locator('[data-toasts]').click();
      await page.locator('[data-opens="sheet"]').click();
      // axe reads the colours of a sheet that is all there: a fade begins late in a browser that is busy, so a fixed time is not enough
      await expect.poll(() => page.locator('dialog[open]').evaluate(e => [getComputedStyle(e).opacity, e.getAnimations({ subtree: true }).length].join()), { message: `${look} ${mode}: the sheet is open and at rest` }).toBe('1,0');
      await drawnAfter(page, 400);
    }
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
    const found = await page.evaluate(async () => (await (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.flat().join(' ')).join(' | ')}`));
    expect(found, `${look} ${mode}${open ? ', open' : ''}`).toEqual([]);
  }
});
