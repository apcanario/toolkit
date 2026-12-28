#!/usr/bin/env node
// The pictures of AR-18.35 from talk-pictures.html, in rcl by day and by night, and one of each other theme: node docs/plans/ar-18/pictures-35.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the words that a picture is about are not seen, when the large picture has another size than the title says, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window, 0 for all of the page; does: what a person does then; says: words that must be seen; size: what stands between smaller and larger; to: the part that is scrolled to the top. */
async function piece({ ask = '', wide, high, does, says, size, to }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high || 900 }, deviceScaleFactor: wide > 900 ? 1.5 : 2, reducedMotion: 'reduce', ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}talk-pictures.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (does) { await does(page); await page.waitForTimeout(500); }
  if (to) await page.evaluate(id => { const r = document.getElementById('host').shadowRoot.getElementById(id).getBoundingClientRect(); scrollTo(0, scrollY + r.top - 16); }, to);
  await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement?.blur()); // a picture wants no mark of the focus
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0, texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    return { words: texts.map(e => e.textContent.trim()).join(' | '), size: root.querySelector('dialog').open && root.querySelector('[data-el="size"]').textContent, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); if (says) must(is.words.includes(says), `${name}: "${says}" is not seen`); if (size) must(is.size === size, `${name}: the picture has ${is.size}, not ${size}`);
  const png = await page.screenshot({ fullPage: !high }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.map(l => piece({ ...what, ask: `${what.ask}&look=${l}` }, 'light')) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
const press = (id, keys = '') => async page => { await page.locator(`#${id}`).click(); await page.waitForTimeout(150); for (const key of keys.split(' ').filter(Boolean)) await page.keyboard.press(key); };
const answer = async page => { await page.getByRole('button', { name: 'Answer Mill Bakery' }).click(); await page.keyboard.type('We are there at five.'); }, send = async page => { await page.getByLabel('Say something').fill('Is the rye cut? We need it whole.'); await page.keyboard.press('Control+Enter'); await page.waitForTimeout(900); };
await Promise.all([
  sheet('phone-35', 800, [['Before, at 390 px: a list of words, and links to the files', at(390, 760, 'old=1')], ['After: small pictures that open, and an answer under its question', at(390, 0, '', { says: 'Yes. It leaves here at five.' })], ['A picture over the whole page', at(390, 760, '', { does: press('label'), size: '100 %' })], ['Nearer: the red frame says which piece one sees', at(390, 760, '', { does: press('label', '+ + + ArrowDown'), size: '300 %' })], ['A note that was scanned on its side, turned with one press', at(390, 760, '', { does: press('note', 'r'), size: '100 %' })], ['An answer', at(390, 700, '', { does: answer, says: 'Answer to Mill Bakery', to: 'talk' })], ['It did not go out: the words are still there', at(390, 0, 'write=fault', { does: send, says: 'Your words are still here' })], ['The large file did not come', at(390, 760, 'file=fault', { does: press('yard'), says: 'The large picture did not come' })], ['From right to left', at(390, 0, 'dir=rtl')]]),
  sheet('desktop-35', 1500, [['Before, at 1440 px', at(1440, 620, 'old=1'), true], ['After, at 1440 px, for a mouse, and one that was sent just now', at(1440, 760, 'size=dense', { does: send, says: 'Just now' }), true], ['The small print on the plan, at 1440 px', at(1440, 760, 'size=dense', { does: press('yard', '+ + + ArrowRight ArrowDown'), size: '300 %' }), true], ['At 1024 px, for a finger', at(1024, 0, '')]]),
  sheet('themes-35', 1500, [['The same page in esc, portfolio and grv: 1440 px', { ...at(1440, 760, 'size=dense', { does: answer }), looks: ['esc', 'portfolio', 'grv'] }, true], ['The picture, nearer', { ...at(390, 700, '', { does: press('label', '+ + + ArrowDown'), size: '300 %' }), looks: ['esc', 'portfolio', 'grv'] }], ['390 px', { ...at(390, 0, ''), looks: ['esc', 'portfolio', 'grv'] }]]),
]);
await browser.close();
