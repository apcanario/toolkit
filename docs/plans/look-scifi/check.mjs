// The wishes that a machine can measure, on page.html: node docs/plans/look-scifi/check.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('page.html', import.meta.url).href, faults = [], say = (ok, what) => { if (!ok) faults.push(what); };
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const LOOKS = ['glass', 'seam', 'metal'];
const paint = await browser.newPage();
// mean and worst light of a picture, in linear light (WCAG)
const light = png => paint.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, all = []; const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; for (let k = 0; k < d.length; k += 4) all.push(.2126 * f(d[k]) + .7152 * f(d[k + 1]) + .0722 * f(d[k + 2])); all.sort((a, b) => a - b); return { mean: all.reduce((a, b) => a + b, 0) / all.length, low: all[all.length * .05 | 0], high: all[all.length * .95 | 0] }; }, `data:image/png;base64,${png.toString('base64')}`);
const measured = await Promise.all(LOOKS.flatMap(look => ['light', 'dark'].map(async mode => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), page = await context.newPage(), name = `${look} ${mode}`;
  page.on('request', r => say(/^(file|data):/.test(r.url()), `${name}: a request to ${r.url()}`)); page.on('pageerror', e => say(false, `${name}: ${e.message}`));
  await page.goto(`${url}?look=${look}&mode=${mode}`); await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: '.bar { position: static !important }' });
  const set = page.locator(`section.set.${look}`), row = [name];
  // on is brighter than off
  for (const [what, on, off] of [['switch', '.sw .d >> nth=0', '.sw .d >> nth=1'], ['tab', '[role="tab"] >> nth=0', '[role="tab"] >> nth=1'], ['pad', '.grid button >> nth=0', '.grid button >> nth=1']]) {
    const a = (await light(await set.locator(on).screenshot())).mean, b = (await light(await set.locator(off).screenshot())).mean;
    row.push(`${what} ${(a / b).toFixed(1)}x`); say(a > b * 1.15, `${name}: ${what} on is not brighter than off (${a.toFixed(3)} and ${b.toFixed(3)})`);
  }
  // 44 to 56 px high
  for (const css of ['.btn', '.box', '.sw', '.run', '[role="tab"]', '.play', '.grid button']) for (const h of await set.locator(css).evaluateAll(all => all.filter(e => e.offsetParent).map(e => e.getBoundingClientRect().height))) say(h >= 44 && h <= 56, `${name}: ${css} is ${h} px high`);
  // words: 4.5 to 1, 3 to 1 from 24 px, against what is behind them
  let least = 99;
  const read = async css => {
  for (const word of await set.locator(css).all()) {
    if (!await word.isVisible()) continue;
    const own = await word.evaluate(e => { const c = getComputedStyle(e), m = c.color.match(/[\d.]+/g).map(Number), f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return { l: .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]), px: parseFloat(c.fontSize), what: e.textContent || e.value }; });
    await word.scrollIntoViewIfNeeded(); await word.evaluate(e => { e.style.setProperty('color', 'transparent', 'important'); }); const b = await word.boundingBox(), inside = await word.evaluate(e => e.tagName === 'INPUT') ? 12 : 0; // of a field only the middle, where the letters stand
    const under = await light(await page.screenshot({ clip: { x: b.x + inside, y: b.y + inside, width: b.width - 2 * inside, height: b.height - 2 * inside } })); await word.evaluate(e => { e.style.removeProperty('color'); });
    const r = Math.min(...[under.low, under.high].map(b => (Math.max(b, own.l) + .05) / (Math.min(b, own.l) + .05))); least = Math.min(least, r);
    say(r >= (own.px >= 24 ? 3 : 4.5), `${name}: "${own.what}" has ${r.toFixed(2)} to 1`);
  }
  };
  await read('.lab, b, output, h3, p, .panel strong, .panel span, .box input');
  // by touch
  const tap = async css => { const l = set.locator(css).first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); return l; };
  await tap('.sw >> nth=1'); say(await set.locator('.sw input').nth(1).isChecked(), `${name}: a tap does not turn the switch`);
  const tab = await tap('[role="tab"] >> nth=2'); say(await tab.getAttribute('aria-selected') === 'true', `${name}: a tap does not choose the tab`);
  const step = await tap('.grid button >> nth=1'); say(await step.getAttribute('aria-pressed') === 'true', `${name}: a tap does not turn the pad`);
  await tap('[data-sheet]'); say(await set.locator('dialog').isVisible(), `${name}: the sheet does not open`); await read('dialog :is(h3, p, b)'); await tap('[data-done]'); say(!await set.locator('dialog').isVisible(), `${name}: the sheet does not close`);
  for (const [css, d] of [[`section.set.${look} .dial`, -60], [`.four.${look} .fader`, -40], [`.four.${look} .scale`, -30]]) {
    const l = page.locator(css).first(); await l.scrollIntoViewIfNeeded(); const input = page.locator(css.replace('.scale', '.num')).first().locator('input'), was = await input.inputValue(), b = await l.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + d, { steps: 4 }); await page.mouse.up(); say(await input.inputValue() !== was, `${name}: ${css} does not move`);
  }
  for (const width of [360, 390, 768, 1440]) { await page.setViewportSize({ width, height: 844 }); const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); say(over <= 0, `${name}: ${over} px too wide at ${width}`); }
  row.push(`words ${least.toFixed(1)}:1`);
  await context.close(); return row.join('  ');
})));
await browser.close();
console.log(measured.join('\n')); console.log(faults.length ? `\n${faults.length} faults\n${faults.join('\n')}` : '\nno faults'); process.exitCode = faults.length ? 1 : 0;
