// The limits of the machine of the look `eightbit`, on its pixels: each dot is 2 by 2 px and stands on one grid, and a tile has four of the six colours.
// The files are read by ui/test_eightbit.py. First: python3 ui/gallery/board_build.py --one-file
import { readFileSync } from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
import { MODES, PARTS } from './looks';

// Some machines draw text with coloured parts of a pixel (a font setting for LCD screens). That is the machine's, not the drawing: it is off here.
const test = base.extend<{}, {}>({
  launchOptions: [async ({ launchOptions, browserName }, use) => { await use(browserName === 'chromium' ? { ...launchOptions, args: [...launchOptions.args ?? [], '--disable-lcd-text'] } : launchOptions); }, { scope: 'worker' }],
});
// the tile stands on the grid of dots, away from the corner of the window
const AT = 40;
const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const TOKENS = JSON.parse(readFileSync(new URL('../concepts/eightbit/design/tokens.json', import.meta.url), 'utf8')).sets.light.primitive;
const SIX = ['ink', 'bone', 'lamp', 'rust', 'verdigris', 'lilac'].map(n => TOKENS[n].$value.hex as string);

const css = (n: number) => `rgb(${n * 16 + 15} 0 255)`;

/** The tile at rest: two pictures in a row are the same, and the mark in the corner of the page says that the frame is of this part.
    WebKit can give the frame before, when its first page is slow. */
async function still(page: Page, n: number, w: number, h: number) {
  const shot = async () => (await page.screenshot({ clip: { x: 0, y: 0, width: AT + w, height: AT + h } })).toString('base64');
  const drawn = (png: string) => page.evaluate(async png => {
    const at = new OffscreenCanvas(4, 4).getContext('2d')!; at.drawImage(await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), 0, 0);
    const [r, g, b] = at.getImageData(2, 2, 1, 1).data; return `rgb(${r} ${g} ${b})`;
  }, png);
  for (let before = await shot(), i = 0; i < 40; i++) { const now = await shot(); if (now === before && await drawn(now) === css(n)) return now; before = now; }
  throw new Error('the tile does not come to rest');
}

// the first page of a cold browser is slow: it is not in the time of a test
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await page.goto(`${FILE}?theme=eightbit`); await page.screenshot(); await page.close(); });

for (const mode of MODES) for (const [w, h] of [[172, 184], [264, 222], [540, 246]]) test(`eightbit, ${mode}, a tile of ${w} by ${h} px: whole dots, four colours`, async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 640, height: 520 });
  await page.goto(`${FILE}?theme=eightbit&mode=${mode}`);
  await page.evaluate(async ([w, h, at]) => {
    // one frame after a change of look board.js writes the list of sheets again: a sheet that is added before that is lost, and a slow browser is late with the frame
    await new Promise(done => requestAnimationFrame(() => setTimeout(done)));
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`[data-grid] { display: block !important; } [data-item] { display: none !important; } [data-item][data-now] { display: block !important; position: fixed !important; z-index: 9; left: ${at}px; top: ${at}px; width: ${w}px; height: ${h}px; content-visibility: visible !important; } [data-now] > [data-cell] { width: ${w}px; height: ${h}px; }`);
    const root = document.getElementById('grid')!.shadowRoot!;
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    root.append(Object.assign(document.createElement('i'), { id: 'mark', style: 'position: fixed; z-index: 9; inset: 0 auto auto 0; width: 8px; height: 8px' }));
    await document.fonts.ready;
  }, [w, h, AT]);
  for (const [n, part] of PARTS.entries()) {
    await page.locator('#grid').evaluate((host, [part, mark]) => { host.shadowRoot!.getElementById('mark')!.style.background = mark; for (const el of host.shadowRoot!.querySelectorAll('[data-item]')) el.toggleAttribute('data-now', el.getAttribute('data-item') === part); }, [part, css(n)]);
    const png = await still(page, n, w, h);
    const seen = await page.evaluate(async ([png, w, h, off]) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const at = new OffscreenCanvas(w as number, h as number).getContext('2d')!; at.drawImage(image, -off, -off);
      const px = new Uint32Array(at.getImageData(0, 0, w as number, h as number).data.buffer), count = new Map<string, number>();
      const split: string[] = [];
      for (let y = 0; y < (h as number); y += 2) for (let x = 0; x < (w as number); x += 2) {
        const i = y * (w as number) + x, one = px[i];
        if (px[i + 1] !== one || px[i + (w as number)] !== one || px[i + (w as number) + 1] !== one) split.push(`${x},${y}`);
        const hex = '#' + [one & 255, one >> 8 & 255, one >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join('');
        count.set(hex, (count.get(hex) ?? 0) + 1);
      }
      return { split: split.slice(0, 5), colours: [...count.keys()] };
    }, [png, w, h, AT] as const);
    expect.soft(seen.colours.filter(c => !SIX.includes(c)), `${part}: colours that the machine does not have`).toEqual([]);
    expect.soft(seen.colours.length, `${part}: colours in the tile`).toBeLessThanOrEqual(4);
    expect.soft(seen.split, `${part}: dots that are not whole, the first five`).toEqual([]);
  }
});

/** What is clear between the words of the danger button and its inner frame: the border has 4 px and the frame in it 4 px. A line of words is as high as the line, and not as its ink. */
for (const mode of MODES) test(`eightbit, ${mode}: the words of the danger button keep off its inner frame, in one line, two and three`, async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 520 });
  await page.goto(`${FILE}?theme=eightbit&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready);
  const seen = await page.locator('#grid').evaluate(host => [172, 220, 264, 292, 540].map(wide => {
    const item = host.shadowRoot!.querySelector<HTMLElement>('[data-item="danger"]')!, act = item.querySelector<HTMLElement>('[data-el="act"]')!;
    item.style.cssText = `position: fixed; left: 0; top: 0; width: ${wide}px; content-visibility: visible`;
    const range = document.createRange(), box = act.getBoundingClientRect(), style = getComputedStyle(act), high = parseFloat(style.lineHeight);
    range.selectNodeContents(act);
    const rows = [...new Set([...range.getClientRects()].map(r => (r.top + r.bottom) / 2))], words = range.getBoundingClientRect(), FRAME = 8;
    return { wide, lines: rows.length, over: Math.min(...rows) - high / 2 - box.top - FRAME, under: box.bottom - FRAME - Math.max(...rows) - high / 2, left: words.left - box.left - FRAME, right: box.right - FRAME - words.right };
  }));
  expect([...new Set(seen.map(s => s.lines))].sort(), 'the test sees one line, two and three').toEqual([1, 2, 3]);
  for (const s of seen) {
    for (const side of ['over', 'under', 'left', 'right'] as const) expect(s[side], `${side}, in a tile of ${s.wide} px with ${s.lines} lines`).toBeGreaterThanOrEqual(6);
    expect(Math.abs(s.over - s.under), `over and under the same, ${s.wide} px`).toBeLessThan(.1);
    expect(Math.abs(s.left - s.right), `left and right the same, ${s.wide} px`).toBeLessThan(.1);
  }
});
