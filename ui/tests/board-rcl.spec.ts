// The type of rcl (AR-20): no text under 14 px, and none lighter than 400 under 18 px, in each part, by day and by night, for a finger and dense, at 390 and 1440 px.
// It reads what the browser gives to each text, with the words that CSS writes, those of a closed box, and those that an instrument of the board writes when it is used. The literals in the files: ui/test_rcl.py. First: python3 ui/gallery/board_build.py --one-file
import { expect, test } from '@playwright/test';
import { WHOLE } from './looks';

const at = (path: string) => new URL(path, import.meta.url).href;
/** Between them these pages show each part that rcl draws; the parts of a desktop app stand in the last six in their own frame. */
const PAGES = [`${WHOLE}?theme=rcl`, ...['lib-em/ten', 'lib-shop/shop', 'lib-learn/reading', ...['desk', 'tools-form', 'tag-pick', 'many-bar', 'side-crumbs', 'waiting'].map(n => `ar-18/${n}`)].map(n => `../../docs/plans/${n}.html#look=rcl`)];

for (const path of PAGES) for (const width of [390, 1440]) test(`rcl, ${path.match(/([\w-]+)\.html/)![1]} at ${width} px: each text has 14 px, and 400 under 18 px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(at(path)); await page.evaluate(() => document.fonts.ready);
  // the board dresses an instrument when it comes near: one that is not dressed has the letters of the browser, and that is red here
  for (const group of await page.locator('.played').all()) for (const tile of await group.locator('> *').all()) { await tile.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.evaluate(() => new Promise(done => requestAnimationFrame(() => setTimeout(done)))); }
  if (path.includes('switchboard')) { // what a part writes only when it is used: its tile is in view, the hand, and then the words are there
    type Tile = ReturnType<typeof page.locator>;
    const use = async (name: string, hand: (tile: Tile) => Promise<unknown>, ...words: string[]) => {
      const tile = page.locator(`[data-cell="${name}"]`);
      await tile.evaluate(cell => (cell.getRootNode() as ShadowRoot).host.parentElement!.scrollIntoView({ block: 'center' }));
      await hand(tile);
      for (const one of words) await expect(tile.locator(one).first(), `${name}: ${one}`).toContainText(/\S/);
    };
    await use('thread', t => t.locator('[data-open]').first().dispatchEvent('click'), '[data-month]', '[data-item]');
    await use('glossary', t => t.locator('[data-el="search"]').fill('the', { force: true }), 'mark');
    await use('find-all', t => t.locator('[data-el="input"]').fill('zzqq', { force: true }), '[data-el="say"] > p');
    await use('sphere', async t => { const list = t.locator('[data-el="list"]'); await list.focus(); await list.press('Home'); await list.press('Enter'); }, '[data-el="names"] > *');
    await use('picture-dictionary', async t => { await t.locator('[data-el="search"]').fill('t', { force: true }); await t.locator('[data-sign]').first().dispatchEvent('click'); }, '[data-el="about"] [data-name]'); // the last one: it is modal, and nothing beside it can be used
  }
  for (const size of ['', 'dense']) for (const mode of ['light', 'dark']) {
    const { seen, small } = await page.evaluate(([size, mode]) => {
      const roots: ShadowRoot[] = [], small = new Set<string>(); let seen = 0;
      const into = (root: Document | ShadowRoot) => { for (const e of root.querySelectorAll('*')) if (e.shadowRoot) { roots.push(e.shadowRoot); into(e.shadowRoot); } };
      into(document);
      // a page with all looks says at each host which one it is
      const mine = roots.filter(r => !(r.host as HTMLElement).dataset.look || (r.host as HTMLElement).dataset.look === 'rcl');
      for (const { host } of mine) { host.setAttribute('data-mode', mode); if (size) host.setAttribute('data-size', size); else host.removeAttribute('data-size'); }
      for (const root of mine) for (const e of root.querySelectorAll<HTMLElement>('*')) {
        if (e.matches('style, script, title, canvas, option')) continue;
        const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()), field = e.matches('textarea, select, input:not([type="range"], [type="checkbox"], [type="radio"], [type="hidden"])');
        const wear: [string, boolean][] = [['', own || field], ['::placeholder', field && !!(e as HTMLInputElement).placeholder], ...['::before', '::after', '::marker'].map(p => { const said = getComputedStyle(e, p).content; return [p, !!said.replace(/\s*\/.*/, '').match(/"[^"]*\S[^"]*"|counter|attr/)] as [string, boolean]; })];
        for (const [pseudo, has] of wear) {
          if (!has) continue;
          const s = getComputedStyle(e, pseudo || undefined), px = parseFloat(s.fontSize), w = +s.fontWeight; seen++;
          if (px < 14 || px < 18 && w < 400) small.add(`${e.closest('[data-part]')?.getAttribute('data-part') ?? '-'} ${e.dataset.el ?? e.className ?? e.localName}${pseudo}: ${px} px, ${w}`);
        }
      }
      return { seen, small: [...small].sort() };
    }, [size, mode]);
    expect(seen, 'there are words to read').toBeGreaterThan(5);
    expect(small, `${mode}${size && `, ${size}`}`).toEqual([]);
  }
});
