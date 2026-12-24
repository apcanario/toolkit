// Three strengths of glow on the built look, night: node docs/plans/look-scifi-2/glow.mjs   First: python3 ui/gallery/board_build.py --one-file
// Writes glow.png. 1 as it is; 2 a little, only on red that is on; 3 on blue and red. The look is not changed: the glow is put on in the page that is photographed.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), FILE = 'file://' + join(HERE, '../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const RED = '#ff4655', BLUE = '#3d8fff', NAMES = ['button', 'choice', 'switch', 'dial', 'radar', 'sphere'], ON = ':is([aria-pressed="true"], [aria-checked="true"])';
const red = (a, b) => `
  .hold${ON}::before, .hold${ON}::after { clip-path: none; box-shadow: 0 0 ${a}px ${RED}${b}, inset 0 0 ${a * .7}px ${RED}66; }
  ${ON} > .lamp .shut, .fan > g:not(.hand) .heavy { filter: drop-shadow(0 0 ${a / 2}px ${RED}); }
  .mk${ON} { filter: drop-shadow(0 0 ${a / 2}px ${RED}); }`;
const blue = `
  .hold:not(${ON}, :disabled)::before, .hold:not(${ON}, :disabled)::after { filter: drop-shadow(0 0 5px ${BLUE}); }
  .charge, .disc .heavy:not(.on), .v-arc .heavy, [aria-checked="false"]:not(:disabled) > .lamp .apart { filter: drop-shadow(0 0 4px ${BLUE}) drop-shadow(0 0 9px ${BLUE}); }
  .mk:not(${ON})::before { background: none; } .mk:not(${ON}) { filter: drop-shadow(0 0 4px ${BLUE}); }`;
const none = '.glow { display: none; }';
const LOOKS = [{ css: '', ink: {} }, { css: none + red(11, '99'), ink: { [RED]: 7 } }, { css: none + red(20, 'cc') + blue, ink: { [RED]: 13, [BLUE]: 11 } }];
const columns = [];
for (const look of LOOKS) {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 3 });
  // on a canvas the glow is the shadow of the line
  await page.addInitScript(ink => {
    const own = CanvasRenderingContext2D.prototype;
    for (const [draw, from] of [['stroke', 'strokeStyle'], ['fill', 'fillStyle']]) { const plain = own[draw]; own[draw] = function (...a) { const c = this[from], tail = ink['#3d8fff'] && draw === 'stroke' && typeof c === 'object', wide = ink[c] ?? (tail ? 9 : 0); if (!wide) return plain.apply(this, a); this.save(); this.shadowColor = tail ? '#3d8fff' : c; this.shadowBlur = wide * 2; plain.apply(this, a); this.restore(); }; }
  }, look.ink);
  await page.goto(`${FILE}?theme=scifi&mode=dark`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  const cells = await page.evaluateHandle(css => {
    const o = {}, sheet = new CSSStyleSheet(); sheet.replaceSync(css);
    const walk = r => { for (const e of r.querySelectorAll('*')) { if (e.shadowRoot) { e.shadowRoot.adoptedStyleSheets = [...e.shadowRoot.adoptedStyleSheets, sheet]; walk(e.shadowRoot); } if (e.matches('[data-cell]')) o[e.dataset.cell] = e; } }; walk(document);
    document.getElementById('bar').style.visibility = 'hidden'; return o;
  }, look.css);
  const shots = [];
  for (const name of NAMES) {
    const cell = (await cells.evaluateHandle((c, n) => c[n]?.querySelector('.air'), name)).asElement();
    if (!cell) throw new Error(`no part ${name}`);
    await cell.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(500);
    if (name === 'sphere') { await cell.evaluate(e => { const list = e.querySelector('[data-el="list"]'); list.focus({ preventScroll: true }); }); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await cell.evaluate(e => e.getRootNode().activeElement?.blur()); await page.waitForTimeout(1500); }
    shots.push('data:image/png;base64,' + (await cell.screenshot()).toString('base64'));
  }
  columns.push(shots);
  await page.close();
}
const page = await browser.newPage({ viewport: { width: 780, height: 900 }, deviceScaleFactor: 2 });
await page.setContent(`<body style="margin:0;background:#0a0a0c;color:#fff;font:600 30px sans-serif"><main style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px;padding:9px;align-items:start">${[1, 2, 3].map(n => `<b style="text-align:center">${n}</b>`).join('')}${NAMES.map((_, i) => columns.map(c => `<img style="width:100%;display:block" src="${c[i]}">`).join('')).join('')}</main>`);
await page.locator('main').screenshot({ path: join(HERE, 'glow.png') });
await browser.close();
