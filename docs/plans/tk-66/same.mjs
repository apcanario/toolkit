// The markup that was there before TK-66, drawn by the commit before and by this one: each picture must be the same, pixel by pixel.
//   node docs/plans/tk-66/same.mjs [the commit before]
import { chromium } from 'playwright';
import { BASED, bareOf, clean, openTaken } from '../../../ui/tests/taken.ts';

const BEFORE = process.argv[2] ?? '5a088ac3', PARTS = ['row', 'choice', 'breath-ring', 'handpan', 'gallery', 'grouped-list'];
const BODY = ['parts/row.html', 'parts/row.day.html', 'parts/choice.html', 'parts/gallery.html', 'parts/grouped-list.html', 'instruments/breath-ring.html', 'instruments/handpan.html'].map(f => `<div style="${f.startsWith('i') ? 'height:340px;container-type:size' : ''}">${bareOf(f)}</div>`).join('');
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ reducedMotion: 'reduce' });
let other = 0, all = 0;
for (const theme of BASED) for (const mode of ['light', 'dark']) for (const width of [390, 1440]) {
  await page.setViewportSize({ width, height: 900 }); const shots = [];
  for (const at of [BEFORE, '']) { await openTaken(page, theme, PARTS, BODY, { mode, at }); shots.push(await page.screenshot({ fullPage: true })); }
  all++; if (!shots[0].equals(shots[1])) { other++; console.log(`other: ${theme} ${mode} ${width}`); }
}
console.log(`${all - other} of ${all} pictures are the same`); process.exitCode = other ? 1 : 0;
await browser.close(); clean();
