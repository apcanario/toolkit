// Room for the words: in each look, mode and width, and in the view of one part, no word leaves its control, is cut, lies on another word,
// or comes nearer than 6 px to a side of a control that has a ground or an edge. With letters 15 % larger no word leaves its control.
import { expect, test, type Page } from '@playwright/test';
import { LOOKS, MODES, PARTS } from './looks';
import { otherWidth } from './other-width';

test.describe.configure({ timeout: 90_000 });
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const WIDTHS = [320, 360, 390, 768, 1440];
/** px to the side of a control; a look can ask for more of itself. */
const ROOM = 6, MORE: Record<string, number> = { grv: 8 };

/** Runs in the page. `roots`: the board, or each tile of the view of one part. */
const read = ({ look: board, room, more, view }: { look: string; room: number; more: Record<string, number>; view: boolean }) => {
  const found: string[] = [], near = .6;
  const roots: [string, ShadowRoot][] = view
    ? [...document.querySelectorAll('#compare-list > li')].map(li => [li.querySelector<HTMLButtonElement>('.name')!.value, li.querySelector('.one')!.shadowRoot!])
    : [[board, document.getElementById('grid')!.shadowRoot!]];
  const clear = (c: string) => c === 'transparent' || /(?:,|\/) ?0\)$/.test(c);
  // a rule between two rows (a background 1 to 3 px high, not repeated) is no ground: such a row has no side edge
  const rule = (s: CSSStyleDeclaration) => /^\S+ [123]px$/.test(s.backgroundSize) && s.backgroundRepeat.includes('no-repeat');
  const drawn = (e: Element) => [null, '::before'].some(p => { const s = getComputedStyle(e, p); return (!p || s.content !== 'none' && s.position === 'absolute' && s.opacity !== '0') && (!clear(s.backgroundColor) || !p && s.backgroundImage !== 'none' && !rule(s) || parseFloat(s.borderLeftWidth) > 0 && !clear(s.borderLeftColor) || s.boxShadow !== 'none'); });
  // a table scrolls in its own box: what is out of it is one stroke away (board-form.spec.ts)
  const texts = (root: ShadowRoot) => {
    const out: { node: Text; el: Element; cell: Element; control: Element | null; lines: DOMRect[] }[] = [];
    for (const cell of root.querySelectorAll('[data-cell]')) {
      const walk = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      for (let node; (node = walk.nextNode() as Text | null);) {
        const el = node.parentElement!;
        if (!node.data.trim() || el.closest('dialog, [popover], style, table') || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
        // the name of a file in the line of its row, the words of a count, the name of a thing that shows a picture alone: they are for the ear, and for the eye something stands in their place
        if (el.matches('[data-part="upload"] [data-el="of"], [data-part="count"] > [data-el="words"], [data-part="stars"] [data-el="words"], [data-el="mark"]:has(> [data-part="count"]) > [data-el="name"]')) continue;
        // the name of a face that stands alone is for the ear too
        if (el.closest('[data-part="person"][data-alone] [data-el="text"], [data-part="grey-forms"] > [data-el="said"] > :is([data-el="start"], [data-el="done"]), [data-part="used-space"][data-small] > [data-el="label"]')) continue;
        // a text that is cut on purpose, with a button for the rest: the front check opens it and asks for each word. The end of a name that is cut in the middle must be whole here too
        if (el.closest('[data-part="cut-words"]:not([data-open]) :is([data-el="start"], [data-el="words"]:not(:has(> [data-el="start"])))')) continue;
        // a picture of a row that stands wholly beside the ones in view is one step away, as what is out of a table. One that is cut, with a piece in view, stays in
        const item = el.closest('[data-part="picture-row"] [data-el="item"]'); if (item) { const a = item.getBoundingClientRect(), b = item.parentElement!.getBoundingClientRect(); if (Math.min(a.right, b.right) - Math.max(a.left, b.left) <= 5) continue; }
        const range = document.createRange(), at = node.data.search(/\S/);
        range.setStart(node, at); range.setEnd(node, node.data.trimEnd().length);
        out.push({ node, el, cell, control: el.closest('button, summary'), lines: [...range.getClientRects()].filter(r => r.width > 0) });
      }
    }
    return out;
  };
  const leaves = (t: ReturnType<typeof texts>[number], say: (s: string) => void) => {
    // the box of a line is higher than its letters: the letters are in the middle 60 %
    const box = (t.control ?? t.cell).getBoundingClientRect();
    for (const r of t.lines) {
      const out = Math.max(box.left - r.left, r.right - box.right, box.top - (r.top + r.height * .2), r.bottom - r.height * .2 - box.bottom);
      if (out > near) say(`leaves its ${t.control ? 'control' : 'tile'} by ${out.toFixed(1)} px`);
    }
  };
  for (const [look, root] of roots) {
    const all = texts(root), say = (t: { cell: Element; node: Text }, why: string) => found.push(`${look} ${(t.cell as HTMLElement).dataset.cell} "${t.node.data.trim().slice(0, 24)}" ${why}`);
    for (const t of all) {
      leaves(t, why => say(t, why));
      for (let up: Element | null = t.el; up && up !== t.cell; up = up.parentElement) {
        const s = getComputedStyle(up), b = up.getBoundingClientRect();
        if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
        for (const r of t.lines) if (Math.max(b.left - r.left, r.right - b.right, b.top - r.top - r.height * .2, r.bottom - r.height * .2 - b.bottom) > near) say(t, 'is cut');
      }
      if (t.control && drawn(t.control)) {
        const box = t.control.getBoundingClientRect(), side = Math.min(...t.lines.map(r => Math.min(r.left - box.left, box.right - r.right)));
        if (side >= -near && side < (more[look] ?? room) - .05) say(t, `has ${side.toFixed(1)} px to the side of its control`);
      }
    }
    all.forEach((a, i) => { for (const b of all.slice(i + 1)) if (a.cell === b.cell && a.lines.some(p => b.lines.some(q => Math.min(p.right, q.right) - Math.max(p.left, q.left) > near && Math.min(p.bottom - p.height * .2, q.bottom - q.height * .2) - Math.max(p.top + p.height * .2, q.top + q.height * .2) > near))) say(a, `lies on "${b.node.data.trim().slice(0, 24)}"`); });
    // larger letters, in the controls
    const own = new Map<HTMLElement, string>();
    for (const t of all) if (t.control) own.set(t.el as HTMLElement, `${parseFloat(getComputedStyle(t.el).fontSize) * 1.15}px`);
    for (const [el, size] of own) el.style.setProperty('font-size', size, 'important');
    for (const t of texts(root)) if (t.control) leaves(t, why => say(t, `15 % larger ${why}`));
    for (const el of own.keys()) el.style.removeProperty('font-size');
  }
  return [...new Set(found)];
};

const settle = (page: Page) => page.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(e => { if (!f.family.includes('stand-in')) throw e; }))); await new Promise(done => requestAnimationFrame(() => setTimeout(done))); });

// a page is opened one time for all widths: opening it takes longer than reading it. The looks begin at one width after the other, so each width is one that a page was opened with too
for (const look of LOOKS) test(`room for the words in ${look}, each width and mode`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const faults: string[] = [], from = LOOKS.indexOf(look);
  for (const [m, mode] of MODES.entries()) for (let i = 0; i < WIDTHS.length; i++) {
    await page.setViewportSize({ width: WIDTHS[(from + m + i) % WIDTHS.length], height: 900 });
    if (!i) {
      await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
      // all tiles are laid out, also those that are not near the screen
      await page.locator('#grid').evaluate(host => { for (const e of host.shadowRoot!.querySelectorAll<HTMLElement>('[data-item]')) e.style.contentVisibility = 'visible'; });
    }
    else await otherWidth(page);
    await settle(page);
    faults.push(...(await page.evaluate(read, { look, room: ROOM, more: MORE, view: false })).map(f => `${f} (${mode}, ${page.viewportSize()!.width} px)`));
  }
  expect(faults).toEqual([]);
});

// the view of one part, at a phone and at a wide screen, in the same way
for (const mode of MODES) test(`room for the words in the view of one part, ${mode}, at 390 and 1440 px`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const faults: string[] = [];
  for (const [n, part] of PARTS.entries()) for (const [i, width] of (n % 2 ? [390, 1440] : [1440, 390]).entries()) {
    await page.setViewportSize({ width, height: 900 });
    if (!i) { await page.goto(`${FILE}?part=${part}&mode=${mode}`); await expect(page.locator('#compare-list > li')).toHaveCount(LOOKS.length); }
    await settle(page);
    faults.push(...(await page.evaluate(read, { look: '', room: ROOM, more: MORE, view: true })).map(f => `${f} (${mode}, ${width} px)`));
  }
  expect(faults).toEqual([]);
});
