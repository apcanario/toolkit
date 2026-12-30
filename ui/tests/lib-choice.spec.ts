// A choice of many with a picture in each item, in each theme of the base.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { BASED, DRAWN, clean, example, openTaken } from './taken';

const PHOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="900"><path fill="#777" d="M0 0h300v900H0z"/></svg>');
const HARD = `<div data-part="choice" data-el="choice" data-many aria-label="Hard"><button type="button" data-el="item" value="a" aria-pressed="true"><img data-el="picture" src="${PHOTO}" alt=""><span data-el="name">Donaudampfschifffahrtsgesellschaft</span></button><button type="button" data-el="item" value="b" disabled><img data-el="picture" src="${PHOTO}" alt=""><span data-el="name">Off</span></button></div>`;
test.afterAll(clean);

test('a tap and a key turn a picture on and off, and the tick is there with the state', async ({ page }) => {
  await openTaken(page, 'rcl', ['choice'], example('parts/choice.pictures.html'));
  const wind = page.getByRole('button', { name: 'Wind' }), tick = () => wind.evaluate(el => getComputedStyle(el, '::after').content);
  await expect(wind).toHaveAttribute('aria-pressed', 'false'); expect(await tick()).toBe('none');
  await wind.click(); await expect(wind).toHaveAttribute('aria-pressed', 'true'); expect(await tick()).toBe('""'); await expect(page.locator('p')).toHaveText('3 on');
  await page.keyboard.press('ArrowRight'); await expect(page.getByRole('button', { name: 'Sea' })).toBeFocused();
  await page.keyboard.press('Space'); await expect(page.locator('p')).toHaveText('2 on');
});

for (const theme of BASED) test(`${theme}: pictures stand in equal cells, and a word stays in its cell`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const mode of ['light', 'dark']) for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await openTaken(page, theme, ['choice'], `<main>${example('parts/choice.pictures.html')}${HARD}</main>`, { mode });
    const got = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-el="item"]')].map(b => { const r = b.getBoundingClientRect(), p = b.querySelector('[data-el="picture"]')!.getBoundingClientRect(), n = b.querySelector('[data-el="name"]')!; return { wide: Math.round(r.width), form: +(p.width / p.height).toFixed(1), in: p.right <= r.right + .5 && n.scrollWidth <= n.clientWidth && n.getBoundingClientRect().bottom <= r.bottom + .5 }; }));
    const say = `${mode} ${width} ${JSON.stringify(got)}`;
    expect(new Set(got.slice(0, 3).map(g => g.wide)).size, say).toBe(1);
    expect(got.every(g => g.in && g.form === 1.3 && g.wide >= 88), say).toBe(true);
    if (width === 390) expect((await new AxeBuilder({ page }).analyze()).violations.filter(v => !['page-has-heading-one', 'region'].includes(v.id)).map(v => `${v.id} ${v.nodes[0].html}`)).toEqual([]);
  }
});

for (const theme of DRAWN) test(`${theme}: the tick stands on a ground of its own, on a dark picture and a pale one, and with forced colours`, async ({ page }) => {
  for (const [mode, forcedColors] of [['light', 'none'], ['dark', 'none'], ['light', 'active']] as const) {
    await page.emulateMedia({ forcedColors });
    await openTaken(page, theme, ['choice'], example('parts/choice.pictures.html'), { mode });
    const signs = (name: string) => page.getByRole('button', { name }).evaluate(el => ['::before', '::after'].map(p => { const s = getComputedStyle(el, p); return { wide: s.width, colour: s.backgroundColor, content: s.content }; }));
    const [box, tick] = await signs('Rain'), [empty, none] = await signs('Wind');
    expect(box.wide, mode).toBe('22px'); expect(tick.content).toBe('""'); expect(tick.colour).not.toBe(box.colour);
    expect(none.content).toBe('none'); expect(empty.colour, 'a ground that no picture is seen through').toMatch(/^rgb\(|^(color|oklch|oklab)\([^/]*\)$/);
  }
});
