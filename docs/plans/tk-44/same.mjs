// Two builds of the board, pixel by pixel, after a change of look: node docs/plans/tk-44/same.mjs <old page> <new page> [width] [looks, by comma]
// Then the tools of each toolbar for each width of its tile, as the two builds put them in the row and in the menu.
import { chromium } from '@playwright/test';

const [old, fresh, width = '390', looks = 'esc,portfolio,rcl,grv'] = process.argv.slice(2), browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const open = async file => {
  const page = await browser.newPage({ viewport: { width: +width, height: 3000 }, reducedMotion: 'reduce' });
  page.on('pageerror', e => { console.log(`error in ${file}: ${e}`); process.exitCode = 1; });
  await page.goto(`${file}?theme=tube&mode=light&seed=1`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  await page.addStyleTag({ content: '.played { opacity: 0 }' });
  await page.waitForTimeout(1500);
  return page;
};
const pages = await Promise.all([open(old), open(fresh)]);
let screens = 0, moved = 0, tools = 0; const differ = [];
for (const look of looks.split(',')) for (const mode of ['light', 'dark']) {
  await Promise.all(pages.map(async page => {
    await page.evaluate(look => document.querySelector(`#themes [value="${look}"]`).click(), look);
    if (await page.locator('#grid').getAttribute('data-mode') !== mode) await page.evaluate(() => document.getElementById('mode').click());
    await page.waitForTimeout(1500);
  }));
  // screen by screen; only in one that differs each tile by itself. What plays has a motion of its own, and is not in the picture
  const high = await pages[1].evaluate(() => document.documentElement.scrollHeight);
  for (let top = 0; top < high; top += 2900) {
    const [a, b] = await Promise.all(pages.map(async page => { await page.evaluate(top => scrollTo(0, top), top); await page.waitForTimeout(150); return page.screenshot(); }));
    screens++;
    if (a.equals(b)) continue;
    // something may still be on its way in one of the two: a difference that is there to stay is there a second later too
    await pages[0].waitForTimeout(1000);
    const [again, too] = await Promise.all(pages.map(page => page.screenshot()));
    if (again.equals(too)) { moved++; continue; }
    const names = await pages[1].evaluate(() => [...document.getElementById('grid').shadowRoot.querySelectorAll('[data-item]')].filter(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight; }).map(e => e.dataset.item)), was = differ.length;
    for (const name of names) { const [c, d] = await Promise.all(pages.map(page => page.locator(`#grid [data-item="${name}"]`).screenshot())); if (!c.equals(d)) differ.push(`${look} ${mode} ${name}`); }
    if (differ.length === was) differ.push(`${look} ${mode} the screen at ${top}`);
  }
  if (mode === 'dark') continue; // the room of a tool is the same in both
  const rows = await Promise.all(pages.map(page => page.evaluate(async () => {
    const said = [], root = document.getElementById('grid').shadowRoot, frames = async () => { for (let i = 0; i < 3; i++) await new Promise(done => requestAnimationFrame(() => setTimeout(done))); };
    for (const bar of root.querySelectorAll('[data-part="toolbar"]')) {
      const cell = bar.closest('[data-cell]'), was = cell.style.cssText;
      for (let wide = 90; wide < 700; wide += 29) { cell.style.width = `${wide}px`; await frames(); said.push(`${cell.dataset.cell} ${wide}: ${[...bar.querySelectorAll('[data-el]')].map(e => `${e.dataset.el[0]}${e.hasAttribute('data-away') ? '-' : ''}${e.hidden ? 'h' : ''}${e.getAttribute('tabindex') ?? ''}`).join(' ')}`); }
      cell.style.cssText = was; await frames();
    }
    return said;
  })));
  tools += rows[0].length;
  rows[0].forEach((one, i) => { if (one !== rows[1][i]) differ.push(`${look} ${mode} toolbar ${one} | ${rows[1][i]}`); });
}
await browser.close();
console.log(`${width} px: ${screens} pairs of screens (${moved} the same only a second later) and ${tools} rows of tools, ${differ.length} differ${differ.map(d => `\n  ${d}`).join('')}`);
if (differ.length || !screens) process.exitCode = 1;
