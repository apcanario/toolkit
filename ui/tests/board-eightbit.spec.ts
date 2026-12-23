// The limits of the machine of the look `eightbit`, on its pixels: each dot is 2 by 2 px and stands on one grid, and a tile has four of the six colours.
// The files are read by ui/test_eightbit.py. First: python3 ui/gallery/board_build.py --one-file
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { MODES, PARTS } from './looks';

const FILE = new URL('../gallery/out/switchboard.html', import.meta.url).href;
const TOKENS = JSON.parse(readFileSync(new URL('../concepts/eightbit/design/tokens.json', import.meta.url), 'utf8')).sets.light.primitive;
const SIX = ['ink', 'bone', 'lamp', 'rust', 'verdigris', 'lilac'].map(n => TOKENS[n].$value.hex as string);

for (const mode of MODES) for (const [w, h] of [[172, 184], [264, 222], [540, 246]]) test(`eightbit, ${mode}, a tile of ${w} by ${h} px: whole dots, four colours`, async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 500 });
  await page.goto(`${FILE}?theme=eightbit&mode=${mode}`);
  await page.evaluate(async ([w, h]) => {
    const css = new CSSStyleSheet();
    css.replaceSync(`[data-grid] { display: block !important; } [data-item] { display: none !important; } [data-item][data-now] { display: block !important; position: fixed !important; z-index: 9; left: 0; top: 0; width: ${w}px; height: ${h}px; content-visibility: visible !important; } [data-now] > [data-cell] { width: ${w}px; height: ${h}px; }`);
    const root = document.getElementById('grid')!.shadowRoot!;
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, css];
    await document.fonts.ready;
  }, [w, h]);
  for (const part of PARTS) {
    await page.locator('#grid').evaluate((host, part) => { for (const el of host.shadowRoot!.querySelectorAll('[data-item]')) el.toggleAttribute('data-now', el.getAttribute('data-item') === part); }, part);
    await page.waitForTimeout(60);
    const png = (await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).toString('base64');
    const seen = await page.evaluate(async ([png, w, h]) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const at = new OffscreenCanvas(w as number, h as number).getContext('2d')!; at.drawImage(image, 0, 0);
      const px = new Uint32Array(at.getImageData(0, 0, w as number, h as number).data.buffer), count = new Map<string, number>();
      let split = 0;
      for (let y = 0; y < (h as number); y += 2) for (let x = 0; x < (w as number); x += 2) {
        const i = y * (w as number) + x, one = px[i];
        if (px[i + 1] !== one || px[i + (w as number)] !== one || px[i + (w as number) + 1] !== one) split++;
        const hex = '#' + [one & 255, one >> 8 & 255, one >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join('');
        count.set(hex, (count.get(hex) ?? 0) + 1);
      }
      return { split, colours: [...count.keys()] };
    }, [png, w, h] as const);
    expect.soft(seen.colours.filter(c => !SIX.includes(c)), `${part}: colours that the machine does not have`).toEqual([]);
    expect.soft(seen.colours.length, `${part}: colours in the tile`).toBeLessThanOrEqual(4);
    expect.soft(seen.split, `${part}: dots that are not whole`).toBe(0);
  }
});
