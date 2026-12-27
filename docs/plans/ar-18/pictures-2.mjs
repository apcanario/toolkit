#!/usr/bin/env node
// The pictures of AR-18.2 from tools-form.html, in rcl by day and by night: node docs/plans/ar-18/pictures-2.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each piece is whole, with the same margin at each side: 16 px, and 8 px for a menu on a phone, for so near to the edge of a window a box goes. The script stops when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const DO = {
  tools: async page => { if (await page.locator('[data-el="more"]').isVisible()) throw new Error('not all tools fit here'); },
  menu: async page => { await page.locator('[data-el="tool"]').first().focus(); await page.keyboard.press('End'); await page.keyboard.press('ArrowDown'); await page.locator('#rest').waitFor(); },
  empty: async () => {},
  wrong: async page => { await page.locator('#firm').fill('Harbour School'); await page.locator('#mail').fill('harbour'); await page.keyboard.press('Enter'); const at = await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement.dataset.el); if (at !== 'errors') throw new Error(`the focus is on ${at}, and not on the list`); },
};
/** One piece of the page: `wide` is the window, `room` the box round the toolbar, when it is narrower. */
async function piece(what, wide, size, mode, room) {
  const page = await browser.newPage({ viewport: { width: wide, height: 1400 }, deviceScaleFactor: 2 }), edge = what === 'menu' && !room ? 8 : 16;
  await page.goto(`file://${HERE}tools-form.html?size=${size}&mode=${mode}`); await page.evaluate(() => document.fonts.ready);
  if (room) await page.evaluate(room => { document.getElementById('host').shadowRoot.getElementById('bar').style.width = `${room}px`; }, room);
  const own = ['tools', 'menu'].includes(what) ? '#bar' : '#long';
  await page.evaluate(([own, edge]) => { const root = document.getElementById('host').shadowRoot, style = document.createElement('style'); style.textContent = `.page { padding: ${edge}px; } .page > :not(${own}) { display: none; }`; root.append(style); }, [own, edge]);
  await page.waitForTimeout(200); await DO[what](page); await page.waitForTimeout(500); await page.evaluate(() => scrollTo(0, 0));
  const { clip, cut } = await page.evaluate(([own, edge]) => {
    const root = document.getElementById('host').shadowRoot, seen = [root.querySelector(own), ...root.querySelectorAll('[popover]')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect());
    const x = Math.min(...seen.map(b => b.left)) - edge, y = Math.min(...seen.map(b => b.top)) - edge, clip = { x, y, width: Math.max(...seen.map(b => b.right)) + edge - x, height: Math.max(...seen.map(b => b.bottom)) + edge - y };
    const all = [...root.querySelectorAll('h2, h3, p, a, label, legend, button, input, select, [popover], [data-el="errors"]')].filter(e => e.checkVisibility());
    // whole in the picture; its words whole in itself; and in the box that holds it
    const out = all.filter(e => { const b = e.getBoundingClientRect(); return b.left < x + edge - .5 || b.top < y || b.right > x + clip.width - edge + .5 || b.bottom > y + clip.height || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { clip, cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`) };
  }, [own, edge]);
  if (cut.length || clip.x < 0 || clip.y < 0 || clip.x + clip.width > wide || clip.y + clip.height > 1400) throw new Error(`${what}, ${wide}, ${size}, ${mode}: not whole: ${cut.join(', ') || JSON.stringify(clip)}`);
  const png = await page.screenshot({ clip }); await page.close();
  return { src: `data:image/png;base64,${png.toString('base64')}`, wide: clip.width };
}
const MODES = ['light', 'dark'];
async function sheet(name, wide, html, height) {
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: name === 'phone-2' ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 25px/1 sans-serif; color: #fff; } p { margin: 20px 0 12px; } p:first-child { margin-top: 0; } div { display: grid; gap: 12px; align-items: start; } .two { grid-template-columns: 1fr 1fr; } img { display: block; width: 100%; } .own { justify-content: start; } .own img { width: auto; }</style>${html}`);
  const high = await page.evaluate(() => document.documentElement.scrollHeight);
  if (height && high > height) throw new Error(`${name} is ${high} px high, not ${height} or less`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 }); await page.close();
  console.log(`${name}.jpg: ${wide} by ${high}`);
}
const both = async (what, wide, size, room) => (await Promise.all(MODES.map(mode => piece(what, wide, size, mode, room)))).map(({ src }) => `<img src="${src}">`).join('');
await sheet('toolbar-1280', 1312, `<p>All tools fit</p><div>${await both('tools', 1280, 'dense')}</div><p>In a box of 420 px</p><div class="two">${await both('menu', 1280, 'dense', 420)}</div>`);
await sheet('toolbar-390', 816, `<p>390 px, for a finger, the menu open</p><div class="two">${await both('menu', 390, 'finger')}</div>`);
await sheet('form-1280', 1820, `<p>Empty</p><div class="two">${await both('empty', 1280, 'dense')}</div><p>Sent wrong: the focus is on the list</p><div class="two">${await both('wrong', 1280, 'dense')}</div>`);
await sheet('form-390', 1640, `<div style="grid-template-columns: repeat(4, 1fr)">${await both('empty', 390, 'finger')}${await both('wrong', 390, 'finger')}</div>`);
await sheet('phone-2', 800, `<p>Toolbar: all tools fit</p><div>${await both('tools', 760, 'finger')}</div><p>No room: the rest is in the menu</p><div class="two">${await both('menu', 390, 'finger')}</div><p>Long form, sent wrong</p><div class="two">${await both('wrong', 390, 'finger')}</div>`, 2400);
await browser.close();
