#!/usr/bin/env node
// The pictures of AR-18.3 from tag-pick.html, in rcl by day and by night: node docs/plans/ar-18/pictures-3.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each piece is whole, with the same margin at each side. The script stops when something is cut, or when a piece does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), EDGE = 16;
const must = (ok, says) => { if (!ok) throw new Error(says); }, shown = page => page.locator('[data-el="option"]:visible').count();
const DO = {
  tags: async page => { await page.locator('[data-value="late"] button').focus(); await page.keyboard.press('Tab'); },
  letters: async page => { await page.locator('#customer').pressSequentially('mill b'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); must(await shown(page) > 3, 'too few answers'); },
  picked: async page => { await page.locator('#customer').pressSequentially('mill bakery 2'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); must(await shown(page) === 500, 'not all answers are there'); },
  slow: async page => { await page.locator('#goods').pressSequentially('paper'); await page.locator('[data-asks] [data-el="wait"]').waitFor(); },
  none: async page => { await page.locator('#customer').pressSequentially('zebra'); await page.locator('#pick [data-el="none"]').first().waitFor(); },
  wrong: async page => { await page.locator('#customer').pressSequentially('zebra'); await page.keyboard.press('Tab'); await page.locator('#pick .wrong').first().waitFor(); },
  sent: async page => { for (const [id, text] of [['customer', 'mill bakery'], ['goods', 'ink, blue']]) { await page.locator(`#${id}`).pressSequentially(text); await page.waitForTimeout(400); await page.locator('[data-el="list"]:not([aria-busy]) [data-el="option"]:visible').first().waitFor(); /* the answer to the last letter */ await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); } await page.keyboard.press('Enter'); const said = await page.locator('#said').textContent(); must(said === 'Sent: customer=c32&goods=ink-blue', `it says "${said}"`); },
};
async function piece(what, wide, size, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`file://${HERE}tag-pick.html?size=${size}&mode=${mode}&wait=${what === 'slow' ? 1e6 : 10}`); await page.evaluate(() => document.fonts.ready);
  const own = what === 'tags' ? ['#tags'] : what === 'sent' ? ['#pick', '#said'] : ['#pick'];
  await page.evaluate(([own, edge]) => { const root = document.getElementById('host').shadowRoot, style = document.createElement('style'); style.textContent = `.page { padding: ${edge}px; } .page > :not(${own}) { display: none; }`; root.append(style); }, [own.join(), EDGE]);
  await DO[what](page); await page.waitForTimeout(400);
  const { clip, cut } = await page.evaluate(([own, edge]) => {
    const root = document.getElementById('host').shadowRoot, seen = [...root.querySelectorAll(own), ...root.querySelectorAll('[popover]')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect());
    const x = Math.min(...seen.map(b => b.left)) - edge, y = Math.min(...seen.map(b => b.top)) - edge, clip = { x, y, width: Math.max(...seen.map(b => b.right)) + edge - x, height: Math.max(...seen.map(b => b.bottom)) + edge - y };
    const out = [...root.querySelectorAll('h2, p, label, button, input:not([hidden]), [popover], [data-el="tag"]')].filter(e => e.checkVisibility()).filter(e => { const b = e.getBoundingClientRect(); return b.left < x + edge - .5 || b.top < y || b.right > x + clip.width - edge + .5 || b.bottom > y + clip.height || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { clip, cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`) };
  }, [own.join(), EDGE]);
  must(!cut.length && clip.x >= 0 && clip.y >= 0 && clip.x + clip.width <= wide && clip.y + clip.height <= 900, `${what}, ${wide}, ${size}, ${mode}: not whole: ${cut.join(', ') || JSON.stringify(clip)}`);
  const png = await page.screenshot({ clip }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
const both = async (what, wide, size) => (await Promise.all(['light', 'dark'].map(mode => piece(what, wide, size, mode)))).join('');
async function sheet(name, wide, rows, wideOf, size, most) {
  const html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${await both(what, wideOf, size)}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: name.startsWith('phone') ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${name.startsWith('phone') ? 25 : 20}px/1.2 sans-serif; color: #fff; ${name.startsWith('phone') ? '' : 'display: grid; grid-template-columns: 1fr 1fr; gap: 20px;'} } p { margin: 18px 0 10px; } section:first-child p { margin-top: 0; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  const high = await page.evaluate(() => document.documentElement.scrollHeight);
  must(!most || high <= most, `${name} is ${high} px high, not ${most} or less`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 }); await page.close();
  console.log(`${name}.jpg: ${wide} by ${high}`);
}
const ALL = [['Tags: a word, and three to take away', 'tags'], ['500 answers, some letters typed', 'letters'], ['Opened again: all 500, one is picked', 'picked'], ['A slow app', 'slow'], ['None found', 'none'], ['Left with words that are no answer', 'wrong'], ['Sent: the values go out', 'sent']];
await Promise.all([sheet('phone-3', 800, ALL.filter(([, what]) => ['tags', 'letters', 'slow', 'none', 'sent'].includes(what)), 390, 'finger', 2400), sheet('pick-390', 1640, ALL, 390, 'finger'), sheet('pick-dense', 1640, ALL, 452, 'dense')]);
await browser.close();
