// The switchboard: `python3 ui/gallery/board_build.py --one-file` first, then `cd ui && npx playwright test swap`.
import { expect, test, type Page } from '@playwright/test';

const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const LIMIT = 200, RUNS = 21;
const LOOKS = ['esc', 'ram'], MODES = ['light', 'dark'];
const theme = (page: Page, name: string) => page.locator(`#themes input[value="${name}"]`);
const now = (page: Page) => new URL(page.url()).searchParams.get('theme');

let noise: string[] = [];
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page }) => {
  noise = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) noise.push(m.text()); });
  page.on('pageerror', e => noise.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith('data:') && r.url().split('?')[0] !== FILE) noise.push(`request ${r.url()}`); });
});
test.afterEach(() => { expect(noise, 'no console error, and no request that leaves the file').toEqual([]); });

test(`a swap at CPU 6x is under ${LIMIT} ms in ${RUNS} of ${RUNS} runs`, async ({ page, browserName }, info) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  await page.evaluate(() => document.fonts.ready);
  if (browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const { first, times } = await page.evaluate(async runs => {
    // the frame is made after the animation callbacks; the message comes after it
    const frame = () => new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
    // Nobody taps a page that is not painted yet. On a cold runner WebKit takes seconds for its own first frames, with no swap
    // (6.9 s one time, then 0.2 to 0.7 s in the next browsers): the runs begin when two frames in a row are quick.
    const open = performance.now();
    for (let quick = 0; quick < 2;) { const from = performance.now(); await frame(); quick = performance.now() - from < 50 ? quick + 1 : 0; }
    const first = performance.now() - open, times: number[] = [];
    for (let i = 0; i < runs; i++) {
      const off = document.querySelector<HTMLInputElement>('#themes input:not(:checked)')!;
      const from = performance.now();
      off.click();
      await frame();
      times.push(performance.now() - from);
      await new Promise(done => setTimeout(done, 60));
    }
    return { first, times };
  }, RUNS);
  const sorted = [...times].sort((a, b) => a - b), said = `swap, tap to frame: median ${sorted[RUNS >> 1].toFixed(0)} ms, worst ${sorted.at(-1)!.toFixed(0)} ms, ${RUNS} runs, ${info.project.name}; the page's first frames, before the runs: ${first.toFixed(0)} ms`;
  console.log(said);
  expect(times.filter(t => t >= LIMIT), said).toEqual([]);
});

test('the swap changes three sheets together, and the grid does not move', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  // the smallest phone too
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 664 });
    await theme(page, 'esc').click();
    const look = () => page.locator('#grid').evaluate(host => {
      const root = host.shadowRoot!;
      return {
        sheets: root.adoptedStyleSheets.length,
        cells: [...root.querySelectorAll('[data-cell]')].map(c => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }),
        over: [...root.querySelectorAll<HTMLElement>('[data-cell] > :not(dialog)')].filter(c => c.scrollWidth > c.clientWidth || c.scrollHeight > c.clientHeight).length,
        radius: getComputedStyle(root.querySelector('[data-el="button"]')!).borderRadius,
      };
    });
    const esc = await look();
    await theme(page, 'ram').click();
    const ram = await look();
    expect(esc.sheets).toBe(3);
    expect(ram.sheets).toBe(3);
    expect(ram.cells).toEqual(esc.cells);
    expect([esc.over, ram.over], 'a cell with content that does not fit').toEqual([0, 0]);
    expect([esc.radius, ram.radius]).toEqual(['99px', '0px']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('value, a pressed button and the focus stay, on the same nodes', async ({ page }) => {
  await page.goto(`${FILE}?theme=esc&mode=dark`);
  const range = page.getByRole('slider', { name: 'Background' }), repeat = page.getByRole('button', { name: 'Repeat' });
  await repeat.click();
  await range.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await range.evaluate(el => { (window as any).was = el; });
  // the change comes from code, so that the tap does not take the focus: what is tested is the move of the nodes
  await theme(page, 'ram').evaluate((el: HTMLInputElement) => { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(now(page)).toBe('ram');
  await expect(range).toBeFocused();
  await expect(range).toHaveValue('73');
  await expect(range).toHaveAttribute('aria-valuetext', '73 %');
  await expect(repeat).toHaveAttribute('aria-pressed', 'false');
  expect(await range.evaluate(el => (window as any).was === el)).toBe(true);
  await page.keyboard.press('ArrowRight');
  await expect(range).toHaveValue('74');
});

for (const way of ['moveBefore', 'insertBefore (the Safari path)']) {
  test(`an open sheet, its typed text and the caret stay: ${way}`, async ({ page }) => {
    if (way !== 'moveBefore') await page.addInitScript(() => { delete (Element.prototype as any).moveBefore; });
    await page.goto(`${FILE}?theme=esc&mode=light`);
    await page.getByRole('button', { name: 'Open sheet' }).click();
    const sheet = page.getByRole('dialog', { name: 'Settings' }), field = sheet.getByLabel('The words');
    await field.fill('Ring twice');
    await field.evaluate((el: HTMLInputElement) => el.setSelectionRange(4, 7));
    for (const look of ['ram', 'esc', 'ram']) {
      await theme(page, look).evaluate((el: HTMLInputElement) => { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); });
      expect(now(page)).toBe(look);
      expect(await sheet.evaluate((el: HTMLDialogElement) => el.open && el.matches(':modal'))).toBe(true);
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('Ring twice');
      expect(await field.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([4, 7]);
    }
    // and by a tap: the sheet has a switch of its own
    await sheet.getByRole('button', { name: 'Next look' }).click();
    expect(now(page)).toBe('esc');
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open sheet' })).toBeFocused();
  });
}

test('a page rule does not reach the grid', async ({ page }) => {
  await page.goto(`${FILE}?theme=ram&mode=light`);
  const paint = () => page.locator('#grid').evaluate(host => [...host.shadowRoot!.querySelectorAll('button, label, input, output, h2, p')].map(el => { const s = getComputedStyle(el); return [s.color, s.outline, s.font, s.letterSpacing, s.padding].join(); }));
  const before = await paint();
  await page.addStyleTag({ content: 'label, button { color: red !important } input { outline: 9px solid red !important } * { padding: 40px; letter-spacing: 9px }' });
  expect(await paint()).toEqual(before);
});

test('a second mount is refused, also from another copy of the library', async ({ page }) => {
  await page.goto(FILE);
  const said = await page.evaluate(() => {
    // the page is one script: the same text again is a second copy
    const copy = [...document.scripts].at(-1)!.textContent!, core = copy.slice(copy.indexOf('const $core'), copy.indexOf('const $button'));
    const { mount } = new Function(`${core}; return $core;`)();
    const refused = (root: Node) => { try { mount(root); return 'mounted'; } catch (e) { return String(e); } };
    const fresh = document.createElement('div').attachShadow({ mode: 'open' });
    return [refused(document), refused(document.getElementById('grid')!.shadowRoot!), refused(fresh), refused(fresh)];
  });
  expect(said).toEqual([expect.stringContaining('mounted already'), expect.stringContaining('mounted already'), 'mounted', expect.stringContaining('mounted already')]);
});

test('the address names the look and the mode; a wrong name falls back to the first look', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(`${FILE}?theme=nobody&mode=grey`);
  await expect(theme(page, 'esc')).toBeChecked();
  expect(new URL(page.url()).search).toBe('?theme=esc&mode=dark');
  await theme(page, 'ram').click();
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(new URL(page.url()).search).toBe('?theme=ram&mode=light');
  await page.reload();
  await expect(theme(page, 'ram')).toBeChecked();
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'light');
});

test('the switches: one tab stop, arrow keys, then the mode, then the grid', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab reaches buttons in Safari only with a system setting');
  await page.goto(`${FILE}?theme=esc&mode=light`);
  await page.keyboard.press('Tab');
  await expect(theme(page, 'esc')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  expect(now(page)).toBe('ram');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('#grid')).toHaveAttribute('data-mode', 'dark');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Start' })).toBeFocused();
});

test('the first screen at 390 px holds the title, the grid and the switches; what an app does not have is marked', async ({ page }) => {
  for (const look of LOOKS) for (const mode of MODES) {
    await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([390, 844]);
    const marks = await page.locator('.cap span').allTextContents();
    const drawn = look === 'esc' ? (mode === 'light' ? [1, 1, 1] : [0, 0, 0]) : (mode === 'dark' ? [1, 1, 1] : [0, 0, 1]);
    expect(marks.map(m => +/new for the gallery/.test(m)), `${look} ${mode}`).toEqual(drawn);
  }
});

test('every control has a hit area of 44 px and a focus mark', async ({ page }) => {
  for (const look of LOOKS) {
    await page.goto(`${FILE}?theme=${look}&mode=light`);
    for (const inside of [false, true]) {
      if (inside) await page.locator('[data-opens]').click();
      const at = page.locator(inside ? 'dialog :is(button, input)' : '[data-cell] > :not(dialog) :is(button, input)');
      await page.waitForTimeout(400);
      await page.keyboard.press('Shift'); // the last input is the keyboard, so focus() shows the mark
      for (const el of await at.all()) {
        const said = await el.evaluate((e: HTMLInputElement) => {
          const r = e.getBoundingClientRect();
          e.focus();
          const own = getComputedStyle(e).outlineStyle, thumb = getComputedStyle(e, '::-webkit-slider-thumb').outlineStyle;
          return { w: r.width, h: r.height, off: e.disabled, own, thumb, name: e.id || e.textContent || e.ariaLabel };
        });
        expect(Math.min(said.w, said.h), `${look} ${said.name}`).toBeGreaterThanOrEqual(44);
        // the esc slider has its mark on the thumb, which the browser does not tell: the shot below holds it
        if (!said.off && !(look === 'esc' && said.name === 'level')) expect(said.own, `${look} ${said.name}`).toBe('solid');
      }
    }
  }
  await page.goto(`${FILE}?theme=esc&mode=light`);
  const range = page.getByRole('slider'), rest = await range.screenshot();
  await range.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('End');
  await range.evaluate((e: HTMLInputElement) => { e.value = '70'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  expect((await range.screenshot()).equals(rest)).toBe(false);
});

test('reduced motion: no slide, no spring, no fade of the palette', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const look of LOOKS) {
    await page.goto(`${FILE}?theme=${look}&mode=light`);
    await page.locator('[data-opens]').click();
    const moving = await page.locator('#grid').evaluate(host => host.shadowRoot!.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p)));
    expect(moving, look).toEqual([]);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Dark' }).click();
    expect(await page.evaluate(() => document.getAnimations().map(a => (a as CSSTransition).transitionProperty).filter(p => !['opacity', 'display', 'overlay'].includes(p))), look).toEqual([]);
  }
});
