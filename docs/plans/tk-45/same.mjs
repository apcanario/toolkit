// The tile of the thread in two builds of the board, pixel by pixel: node docs/plans/tk-45/same.mjs <old page> <new page> [width]
// Each look and mode, at the first year and further down; in the new one also with the years out of view left out, as they are in the frame of a change.
import { chromium } from '@playwright/test';

const [old, fresh, width = '390'] = process.argv.slice(2), browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const open = async file => {
  const page = await browser.newPage({ viewport: { width: +width, height: 844 }, reducedMotion: 'reduce' });
  page.on('pageerror', e => { console.log(`error in ${file}: ${e}`); process.exitCode = 1; });
  await page.goto(`${file}?theme=esc&mode=dark&seed=1`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  await page.locator('.played [data-cell="thread"]').evaluate(c => c.getRootNode().host.parentElement.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
  return page;
};
const pages = await Promise.all([open(old), open(fresh)]), cell = page => page.locator('.played [data-cell="thread"]'), looks = await pages[1].evaluate(() => [...document.querySelectorAll('#themes [value]')].map(e => e.value));
const shot = async page => { const { x, y, width, height } = await cell(page).boundingBox(); return page.screenshot({ clip: { x: x - 8, y: y - 8, width: width + 16, height: height + 16 } }); };
/** How many dots differ, and by how many steps of 255 at the most. */
const far = (a, b) => pages[0].evaluate(async two => { const [p, q] = await Promise.all(two.map(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; })); let n = 0, most = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(...[0, 1, 2].map(k => Math.abs(p[i + k] - q[i + k]))); if (d) n++; most = Math.max(most, d); } return `${n} dots, by ${most} of 255 at the most`; }, [a, b].map(x => x.toString('base64')));
let pictures = 0; const differ = [];
for (const look of looks) for (const mode of ['light', 'dark']) for (const top of [0, 1200]) {
  await Promise.all(pages.map(async page => {
    await page.evaluate(({ look, mode }) => { document.querySelector(`#themes [value="${look}"]`).click(); if ((document.getElementById('mode').getAttribute('aria-pressed') === 'true') !== (mode === 'dark')) document.getElementById('mode').click(); }, { look, mode });
    await cell(page).evaluate((c, top) => { c.querySelector('[data-el="years"]').scrollTop = top; }, top);
    await page.waitForTimeout(900);
  }));
  const [a, b] = await Promise.all(pages.map(shot));
  const left = await cell(pages[1]).evaluate(c => { const out = [...c.querySelectorAll('[data-view="out"]')]; for (const li of out) li.style.contentVisibility = 'hidden'; return out.length; }), c = await shot(pages[1]);
  await cell(pages[1]).evaluate(c => { for (const li of c.querySelectorAll('[data-view]')) li.style.contentVisibility = ''; });
  if (left < 20) differ.push(`${look} ${mode} ${top}: only ${left} years are left out`);
  pictures += 2;
  if (!a.equals(b)) differ.push(`${look} ${mode} ${top}: the two builds, ${await far(a, b)}`);
  if (!b.equals(c)) differ.push(`${look} ${mode} ${top}: with the years left out`);
}
await browser.close();
console.log(`${pictures} pairs of pictures at ${width} px, ${differ.length} differ${differ.map(d => `\n  ${d}`).join('')}`);
if (differ.length) process.exitCode = 1;
