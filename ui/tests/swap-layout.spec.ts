// The board at each width: what a hand and an eye get. `python3 ui/gallery/board_build.py --one-file` first.
import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { DESK, FEW, FORM, LOOKS, MODES, PARTS as OLD, WHOLE } from './looks';
import { openLook, serveBoard } from './board-site';
import { controls } from './controls';
import { MORE, ROOM, read, settle } from './words';
import { drawnAfter, fontsHere } from './drawn';
import { otherWidth } from './other-width';
import { collectsOnOneThread, saysWhatStandsStill } from './stands-still';

// each look in two modes: a test that opens all of them reaches this limit on a slow machine, so the two longest are split by look
test.describe.configure({ timeout: 90_000 });
serveBoard();
// some times on GitHub the page stopped: a fault of Chromium, and this keeps the tests out of its way (docs/plans/tk-62/README.md)
collectsOnOneThread();
// if a page stops all the same, the log says where its script and its browser are. A page that hangs ends an expect.poll too, and then the test is red before its time is over
saysWhatStandsStill();
// the tiles that the page has from the build, as they stand: the groups of lib/groups.json, and in each the parts from A to Z, with the tiles of one part beside each other
const json = (file: string) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')), GROUPS: Record<string, string> = json('lib/groups.json'), OF: Record<string, string> = { 'text-field': 'field', 'typed-fields': 'field', 'fixed-fields': 'field', 'form-buttons': 'button' };
const partOf = (tile: string) => OF[tile] ?? tile, groupOf = (tile: string) => json(`lib/parts/${partOf(tile)}.json`).group;
const TILES = [...OLD, ...Object.keys(FORM), ...Object.keys(DESK)], IN = Object.fromEntries(Object.keys(GROUPS).map(g => [g, TILES.filter(t => groupOf(t) === g).sort((a, b) => partOf(a) < partOf(b) ? -1 : partOf(a) > partOf(b) ? 1 : 0)])), PARTS = Object.values(IN).flat();
// [width, height, tiles in the first row, in a full row]. On a phone there are two columns, and since AR-18.38 no two small tiles stand beside each other: `stars` came between `slider` and `switch`, and one that is alone takes the whole row. So the columns are asked of the grid
// and where the room for the words is asked too
const WORDS = [320, 360, 390, 768, 1440];
// a phone, and how wide half of a row is there
const HALF: Record<number, number> = { 360: 158, 390: 173 };
const SIZES: [number, number, number, number][] = [[320, 664, 1, 1], [360, 780, 1, 1], [390, 844, 1, 1], [768, 1024, 2, 2], [1024, 768, 3, 3], [1280, 800, 4, 4], [1440, 900, 4, 4], [1920, 1080, 6, 6]];

// Each look in each mode, in ten parts. Each part begins with the same look by day, which all the others are held against: one that waits with most parts, for it is laid out in every part; the four that draw them all are in four parts
const HELD = LOOKS[1], TENTHS = MODES.flatMap(mode => [0, 1, 2, 3, 4].map(q => [[HELD, MODES[0]], ...mode === MODES[0] || q ? [] : [[HELD, mode]], ...LOOKS.filter(look => look !== HELD).filter((_, i) => i % 5 === q).map(look => [look, mode])]));

const measure = (page: Page) => page.locator('#grid').evaluate(host => {
  const root = host.shadowRoot!, box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(n => Math.round(n * 10) / 10); };
  // a part that waits for its drawing in this look: what says so fills the tile
  const says = (c: HTMLElement) => c.hasAttribute('data-board-waits') ? c.parentElement!.querySelector<HTMLElement>('[data-board-undrawn]') : null;
  // only what stands in a flex container shrinks. To ask the others too makes the browser lay out the page two times for each button
  const shrinks = (e: Element) => { let up = e.parentElement; while (up && getComputedStyle(up).display === 'contents') up = up.parentElement; return getComputedStyle(e).flexShrink !== '0' && (!up || /flex/.test(getComputedStyle(up).display)); };
  // WebKit gives each line a whole px: in portfolio the five lines of `page-head` are 3 px higher than their room at 1280 px, and in Chromium 1. A line of words more is 14 px at least
  const high = navigator.vendor.startsWith('Apple') ? 3 : 1;
  return {
    page: document.documentElement.scrollWidth,
    cells: Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-cell]')].map(c => [c.dataset.cell, box(c)])),
    // the front end's ground fills its tile
    grounds: Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-cell]')].map(c => [c.dataset.cell, box(says(c) ?? c.querySelector(':scope > :not(dialog, [popover], [data-part="toast"])')!)])),
    over: [...root.querySelectorAll<HTMLElement>('[data-cell] > :not(dialog), [data-cell] button, [data-cell] li')].filter(c => !c.closest('[data-cell="table"]')).filter(c => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + high).map(c => `${c.closest('[data-cell]')!.getAttribute('data-cell')}: ${c.localName}.${c.className} is ${c.scrollWidth - c.clientWidth} px too wide, ${c.scrollHeight - c.clientHeight} px too high`),
    // a flex column makes a control smaller than its look says, and no engine calls that an overflow
    squeezed: [...root.querySelectorAll<HTMLElement>('[data-cell] button')].filter(e => e.checkVisibility() && shrinks(e)).map(e => { const was = e.offsetHeight, own = e.style.flexShrink; e.style.flexShrink = '0'; const is = e.offsetHeight; e.style.flexShrink = own; return is - was > 1 ? `${e.closest('[data-cell]')!.getAttribute('data-cell')}: ${e.className} loses ${is - was} px` : ''; }).filter(Boolean),
    // the value of a pick in levels is an input that nobody sees and no key reaches; its button is measured
    small: [...root.querySelectorAll<HTMLElement>('[data-cell] :is(button, summary, input)')].filter(e => e.checkVisibility() && !e.matches('[data-part="pick-in-levels"] > [data-el="input"][aria-hidden="true"][tabindex="-1"]')).map(e => { const r = (e.closest('label') ?? e).getBoundingClientRect(); /* the words of a checkbox are its place to tap too */ return { name: e.textContent || e.ariaLabel || e.id, size: e.matches('[data-part="month"] [data-el="day"]') && r.width >= 36 ? r.height : Math.min(r.width, r.height) }; /* seven days stand in a row: in a tile of 288 px each has a seventh of it, and the full height */ }).filter(x => x.size < 44),
    // the item of a checkbox or a radio is a label: the whole line is its place to tap, and the front check measures its mark
    // the instruments too: each stands in a root of its own
    wide: [root, ...[...document.querySelectorAll('.played')].flatMap(p => [p.shadowRoot!, ...[...p.shadowRoot!.querySelectorAll('*')].flatMap(e => e.shadowRoot ?? [])])].flatMap(r => [...r.querySelectorAll('[data-el="button"], [data-el="item"]:not(label), [data-el="step"], [data-el="opener"]')]).map(e => e.getBoundingClientRect().width).filter(w => w > 330),
    bar: [...document.querySelectorAll('#bar button')].map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, Math.min(r.width, r.height)]; }),
  };
});

// A page is opened one time for all widths: opening it takes ten times as long as all that is asked of it. Each look and mode begins at the next width, so each width is one that a page was opened with too.
// A tile that is far from the screen hears of a new width when it comes near (content-visibility). So after the first width, which is asked as the page came, all of them are laid out.
for (const [tenth, looks] of TENTHS.entries()) test(`each width: no horizontal scroll, full tiles in order, targets of 44 px, room for the words, the same place in each look and mode, part ${tenth + 1} of ${TENTHS.length} of the looks`, async ({ page }) => {
  const places: Record<number, unknown> = {}, words: string[] = [], plain = [...Object.keys(FORM), ...Object.keys(DESK)];
  let turn = tenth;
  for (const [look, mode] of looks) { const from = turn++ % SIZES.length; for (const [n, [width, height, first, full]] of [...SIZES.slice(from), ...SIZES.slice(0, from)].entries()) {
    await page.setViewportSize({ width, height });
    if (!n) { await openLook(page, look, mode); await fontsHere(page); } // the real fonts: another face is wider
    else await otherWidth(page);
    const m = await measure(page), at = `${look} ${mode}, ${width} x ${height}`;
    expect(await controls(page), `${at}: a control that is small or leaves its tile`).toEqual([]);
    expect(m.page, at).toBe(width);
    expect(Object.keys(m.cells)).toEqual(PARTS);
    expect(m.grounds, `${at}: a tile that its look does not fill`).toEqual(m.cells);
    expect(m.over, `${at}: content that does not fit`).toEqual([]);
    expect(m.squeezed, `${at}: a control that its tile makes smaller`).toEqual([]);
    expect(m.small, `${at}: a small target`).toEqual([]);
    expect(m.cells, `${at}: a tile that moved`).toEqual(places[width] ??= m.cells);
    for (const [top, bottom, size] of m.bar) { expect(top).toBeGreaterThanOrEqual(0); expect(bottom).toBeLessThanOrEqual(height); expect(size).toBeGreaterThanOrEqual(44); }
    // it goes on under the first screen, and a tile that is cut shows it: at the edge of the window, or at that of the bar at its foot
    const bar = Math.min(...m.bar.map(b => b[0])), edge = width < 720 ? bar : height;
    expect(Object.values(m.cells).some(([, y, , h]) => y < edge && y + h > edge - (width < 720 ? 0 : 77)), at).toBe(true);
    // a wide screen: the tiles have one width, and a control does not grow with its tile
    if (width === 1280 || width === 1920) { expect(new Set(Object.values(m.cells).map(c => Math.round(c[2]))).size, `${at}: one width`).toBe(1); expect(m.wide, `${at}: a control as wide as its tile`).toEqual([]); }
    const rows = Object.values(m.cells), top = rows.filter(r => r[1] === rows[0][1]);
    expect(top.length, 'tiles in the first row').toBe(first);
    expect(Math.max(...rows.map(r => rows.filter(o => o[1] === r[1]).length)), 'tiles in a full row').toBe(full);
    expect(new Set(plain.map(n => Math.round(m.cells[n][0]))).size, 'columns of the tiles of a form and of a desktop app').toBe(full);
    if (width === 360 || width === 390) expect(await page.locator('#grid [data-board-tiles]').first().evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length), 'columns on a phone').toBe(2);
    expect(rows.every(([x, , w]) => x >= 0 && x + w <= width)).toBe(true);
    if (!WORDS.includes(width)) continue;
    // the room for the words (words.ts), at rest: with less motion, and also of the tiles that are not near the screen
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (!n) await otherWidth(page);
    await settle(page);
    const ask = async (where: string) => { words.push(...(await page.evaluate(read, { look, room: ROOM, more: MORE, view: false })).map(f => `${f} (${mode}, ${where})`)); };
    await ask(`${width} px`);
    // a small tile shares its row when another small one comes beside it: today none does on the board, so each is asked as half of a row too (TK-58). A mode changes no width
    if (width in HALF && mode === MODES[0]) {
      const small = page.locator('#grid [data-board-tiles] > [data-item]:not([data-board-plain])'), alone = await small.evaluateAll(all => all.map(e => { const was = e.hasAttribute('data-board-wide'); e.removeAttribute('data-board-wide'); return was; }));
      const half = await small.evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().width)));
      expect(half, `${at}: the small tiles as half of a row`).toEqual(OLD.map(() => HALF[width]));
      await settle(page);
      await ask(`${width} px, half of a row`);
      expect((await measure(page)).small, `${at}: a small target, half of a row`).toEqual([]);
      await small.evaluateAll((all, alone) => all.forEach((e, i) => e.toggleAttribute('data-board-wide', alone[i])), alone);
    }
    await page.emulateMedia({ reducedMotion: null });
  } }
  expect(words, 'room for the words').toEqual([]);
});

test('the board has the groups of lib/groups.json in their order, each part of it in the group of its contract, and the switch of the sound where parts sound', async ({ page }) => {
  await page.goto(WHOLE);
  const seen = await page.evaluate(() => [...document.getElementById('grid')!.shadowRoot!.querySelectorAll<HTMLElement>('[data-board-group]')].map(section => {
    const g = section.dataset.boardGroup!, head = document.getElementById(`group-${g}`)!, played = document.querySelector(`.played[slot="played-${g}"]`);
    return { group: g, name: head.querySelector('h2')!.textContent!, y: head.getBoundingClientRect().top, sound: !!head.querySelector('.sound'), tiles: [...section.querySelectorAll<HTMLElement>('[data-cell]')].map(c => c.dataset.cell!),
      played: [...played?.shadowRoot!.querySelectorAll('div') ?? []].flatMap(d => { const c = d.shadowRoot?.querySelector<HTMLElement>('[data-cell]'); return c ? [[c.dataset.cell!, c.querySelector<HTMLElement>('[data-part]')!.dataset.part!]] : []; }) };
  }));
  expect(seen.map(s => [s.group, s.name])).toEqual(Object.entries(GROUPS));
  expect(seen.map(s => s.y)).toEqual(seen.map(s => s.y).sort((a, b) => a - b));
  expect(seen.map(s => s.tiles)).toEqual(Object.values(IN));
  for (const s of seen) { const parts = s.played.map(p => p[1]); expect(parts, `${s.group}: from A to Z`).toEqual([...parts].sort()); for (const [name, part] of s.played) expect(json(`lib/instruments/${part}.json`).group, name).toBe(s.group); }
  expect(seen.flatMap(s => s.played).length).toBe(json('gallery/board.json').instruments.length);
  expect(seen.filter(s => s.sound).map(s => s.group)).toEqual(['inputs', 'music']);
  // the way to each of them
  expect(await page.locator('#jumps a').allTextContents()).toEqual(Object.values(GROUPS));
  await page.locator('#jumps a').last().click();
  await expect(page.locator('#group-music')).toBeInViewport();
  await expect(page).toHaveURL(/#group-music$/);
  // one sound: each switch says what is on
  await page.locator('#group-music .sound').click();
  await expect(page.locator('#group-inputs .sound')).toHaveAttribute('aria-pressed', 'true');
});

test('390 px: the first group is on the first screen with the switches, and it goes on', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(WHOLE);
  const { cells, bar } = await measure(page), foot = Math.min(...bar.map(b => b[0]));
  // the group grows with the parts of a desktop app: its first three are there, and the page goes on
  expect(PARTS.filter(p => cells[p][1] < foot)).toEqual(IN.actions.slice(0, 3));
  expect(cells.button[1] + cells.button[3]).toBeLessThanOrEqual(foot);
});

for (const look of LOOKS) test(`${look}: every control shows the focus`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openLook(page, look, '', { few: true });
  for (const inside of ['', 'toast', 'dialog']) {
    if (inside) await page.locator(inside === 'toast' ? '[data-toasts]' : '[data-opens="sheet"]').click();
    const at = page.locator(inside === 'dialog' ? 'dialog[open] :is(button, input)' : inside ? '#grid [data-cell="toast"] [data-el="note"] button' : '#grid [data-item]:not([data-board-plain]) > [data-cell] > :not(dialog, [data-part="toast"]) :is(button, input, summary)');
    await drawnAfter(page, 400);
    // a note or a sheet can open by growing: its controls have their size when it is at rest, and a busy browser begins late
    if (inside) await expect.poll(() => page.locator(inside === 'toast' ? '#grid [data-cell="toast"] [data-el="note"]' : 'dialog[open]').evaluate(e => e.getAnimations({ subtree: true }).filter(a => 'transitionProperty' in a).length), { message: `${look}: the ${inside} is at rest` }).toBe(0);
    await page.keyboard.press('Shift'); // the last input is the keyboard, so focus() shows the mark
    expect(await at.count()).toBeGreaterThan(1);
    for (const el of await at.all()) {
      const said = await el.evaluate((e: HTMLInputElement) => { e.focus(); const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { off: e.disabled, own: s.outlineStyle, w: r.width, h: r.height, name: e.id || e.textContent || e.ariaLabel }; });
      expect(Math.min(said.w, said.h), `${look} ${said.name}`).toBeGreaterThanOrEqual(44);
      // the esc slider has its mark on the thumb, which the browser does not tell: the shot below holds it
      if (!said.off && !(look === 'esc' && said.name === 'level')) expect(said.own, `${look} ${said.name}`).toBe('solid');
    }
  }
});

test('the esc slider shows the focus on its thumb, and the controls of the page show a hover', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${FEW}?theme=esc`);
  const range = page.locator('#grid #level'), rest = await range.screenshot();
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
    if (!open) await openLook(page, look, mode); // one time: the three open on the page that was read closed
    // the instrument gets its look when a person comes near: axe reads it when it is dressed and at rest, not in the middle of that
    await page.locator('#group-music').evaluate(e => e.scrollIntoView());
    await expect.poll(() => page.locator('.played [data-cell]').evaluateAll(all => [all.every(c => c.firstElementChild!.matches('[class]:not([class=""]), [data-place]') /* drawn by hand, or by the base */), all.flatMap(c => (c.getRootNode() as ShadowRoot).getAnimations()).filter(a => a.playState !== 'finished' /* of a tile out of view Chromium keeps one that has ended in this list */).length].join()), { message: `${look} ${mode}: the instrument is dressed and at rest` }).toBe('true,0');
    await page.evaluate(() => scrollTo(0, 0));
    if (open) {
      await page.getByRole('textbox', { name: 'Day', exact: true }).fill('99');
      await page.locator('[data-toasts]').click();
      await page.locator('[data-opens="sheet"]').click();
      // axe reads the colours of a sheet that is all there: a fade begins late in a browser that is busy, so a fixed time is not enough
      await expect.poll(() => page.locator('dialog[open]').evaluate(e => [getComputedStyle(e).opacity, e.getAnimations({ subtree: true }).length].join()), { message: `${look} ${mode}: the sheet is open and at rest` }).toBe('1,0');
      await drawnAfter(page, 400);
      // the note lies over the foot of the window: the group with the error begins under the bar, and no name of a tile is under the note
      await page.locator('#group-inputs').evaluate(e => e.scrollIntoView({ behavior: 'instant' }));
    }
    if (!open) await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
    // All of the page is read while all is closed. With the three open the rest is the same page, so there the sheet, the note and the field with its error are read, what opened them, and the bar over the page
    const found = await page.evaluate(async open => {
      const grid = document.getElementById('grid')!.shadowRoot!, three = ['dialog[open]', '[data-el="note"]:popover-open', '[data-cell="field"]:has([data-el="error"]:not([hidden]))'].map(s => grid.querySelector(s)), lost = three.findIndex(e => !e);
      if (open && lost >= 0) return [`not open: ${['the sheet', 'the note', 'the error'][lost]}`];
      return (await (window as any).axe.run(open ? { include: [...three, ...grid.querySelectorAll('[data-opens], [data-toasts]'), document.getElementById('bar')] } : document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.flat().join(' ')).join(' | ')}`);
    }, open);
    expect(found, `${look} ${mode}${open ? ', open' : ''}`).toEqual([]);
  }
});
