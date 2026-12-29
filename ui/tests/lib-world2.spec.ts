// All looks, on the page of step I8 (docs/plans/i8/world2.html): the rail, the two balls with their arcs and the card, tied by their events.
import { createRequire } from 'node:module';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { errorsOf, pause, tap } from './lib-bare';
import { LOOKS } from './looks';

const PAGE = new URL('../../docs/plans/i8/world2.html', import.meta.url).href;
const host = (page: Page, look: string, kind: string) => page.locator(`.host[data-look="${look}"][data-kind="${kind}"]`);
async function open(page: Page, { mode = 'light', width = 360, height = 800 } = {}) {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: mode as 'light' | 'dark' });
  await page.setViewportSize({ width, height });
  await page.goto(PAGE);
}
/** The figure of a look at the top of the window, with all that it draws. */
async function show(page: Page, look: string) { await page.locator(`figure[data-look="${look}"]`).evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 60)); await pause(page, 160); }
const choose = (page: Page, look: string, name: string) => host(page, look, 'sphere-swap').evaluate((h: any, name) => { const o = [...h.shadowRoot.querySelectorAll('[data-part="sphere"]:not([inert]) [role="option"]')].find((o: any) => o.textContent.startsWith(name)) as HTMLElement; o.click(); }, name);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = errorsOf(page); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('each look: a finger on a point brings the card, a tag goes on, the rail puts a group away, the small ball brings the other world, and the way back closes the card', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  for (const look of LOOKS) {
    const swap = host(page, look, 'sphere-swap'), card = host(page, look, 'picked-card'), rail = host(page, look, 'filter-rail'), name = card.locator('[data-el="name"]');
    await show(page, look);
    // the point is beside its name
    const first = swap.locator('[data-part="sphere"]:not([inert]) [data-el="names"] > *').first(), word = (await first.textContent())!, r = (await first.boundingBox())!, at = await page.evaluate(([look, word]) => { const { scenes } = (window as any).world2, ball = scenes.find((s: any) => s.look === look).balls[0], s = ball.querySelector('[data-el="stage"]').getBoundingClientRect(), n = [...ball.querySelectorAll('[data-el="names"] > *')].find((n: any) => n.textContent === word) as HTMLElement, b = n.getBoundingClientRect(); return { s: [s.x, s.y], id: n.dataset.id, side: b.x - s.x }; }, [look, word]);
    for (const x of [r.x - 9, r.x + r.width + 9]) { await tap(page, { x, y: r.y + r.height / 2 }); if (await name.isVisible()) break; }
    await expect(name, `${look} ${JSON.stringify(at)}`).toBeVisible();
    const chosen = await swap.evaluate((h: any) => h.shadowRoot.querySelector('[data-part="sphere"]').dataset.chosen);
    expect((await name.textContent())!.toLowerCase(), look).toBe(chosen);
    const next = card.locator('[data-el="tag"]:visible').first(), to = (await next.textContent())!;
    await next.click();
    await expect(name, `${look}: a tag goes on`).toHaveText(to);
    await expect(swap.locator('[data-part="sphere"]').first()).toHaveAttribute('data-chosen', to.toLowerCase());
    await rail.locator('[data-el="rail"]').click();
    await rail.locator('[data-item][value="herbs"]').click();
    await expect(rail.locator('[data-el="count"]'), look).toHaveText('4 of 5');
    await page.keyboard.press('Escape');
    await swap.locator('[data-el="swap"]').click();
    await expect(swap.locator('[data-el="to"]'), look).toHaveText('Garden');
    await expect(card.locator('[data-el="card"]'), `${look}: nothing is chosen in the other world`).toBeHidden();
    await expect(rail.locator('[data-el="count"]'), `${look}: the other world has all its groups`).toHaveText('All 5');
    await swap.locator('[data-el="swap"]').click();
    await expect(name, `${look}: the first world is as it was left`).toHaveText(to);
    await expect(rail.locator('[data-el="count"]')).toHaveText('4 of 5');
    await card.locator('[data-el="back"]').click();
    await expect(card.locator('[data-el="card"]')).toBeHidden();
    expect(await swap.evaluate((h: any) => h.shadowRoot.querySelector('[data-part="sphere"]').hasAttribute('data-chosen')), look).toBe(false);
  }
});

for (const width of [360, 768, 1440]) test(`one layout in all looks at ${width} px: the rail, the small ball, the card and its targets are at the same place; targets have 44 px, and no word is cut`, async ({ page }) => {
  await open(page, { width, height: 900 });
  for (const look of LOOKS) { await show(page, look); await choose(page, look, 'Rose'); }
  const seen = await page.evaluate(() => [...document.querySelectorAll('figure')].map((f: any) => {
    const root = (k: string) => f.querySelector(`[data-kind="${k}"]`), of = (k: string, n: string) => { const h = root(k).getBoundingClientRect(), r = root(k).shadowRoot.querySelector(`[data-el="${n}"]`).getBoundingClientRect(); return [r.x + r.width / 2 - h.x, r.y - h.y, r.height].map(Math.round); }, part = root('picked-card').shadowRoot.querySelector('[data-part]');
    const buttons = ['filter-rail', 'sphere-swap', 'picked-card'].flatMap(k => [...root(k).shadowRoot.querySelectorAll('button')].filter((b: any) => b.checkVisibility() && !b.closest('[popover]'))) as HTMLElement[];
    const edge = parseFloat(getComputedStyle(part).borderTopWidth), card = part.querySelector('[data-el="card"]');
    return { look: f.dataset.look, edge, rail: of('filter-rail', 'rail'), swap: of('sphere-swap', 'swap'), card: of('picked-card', 'card')[0], foot: Math.round(part.getBoundingClientRect().bottom - card.getBoundingClientRect().bottom), small: buttons.filter(b => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height) < 43.9; }).map(b => b.outerHTML.slice(0, 80)), cut: [...buttons, ...part.querySelectorAll('[data-el="kind"], [data-el="name"], [data-el="line"]')].filter((b: any) => b.scrollWidth > b.clientWidth + 1).map((b: any) => b.textContent), scrolls: card.scrollHeight - card.clientHeight, ink: [...new Set([...part.querySelectorAll('[data-el="tag"]:not([hidden]) > i')].map((i: any) => Math.round(i.getBoundingClientRect().height)))] };
  }));
  expect(seen.map(s => s.look)).toEqual(LOOKS);
  for (const s of seen) {
    expect([s.small, s.cut], s.look).toEqual([[], []]);
    expect(s.scrolls, `${s.look}: the card has room`).toBeLessThanOrEqual(1);
    expect(s.rail[2], s.look).toBe(44);
    expect(s.ink, `${s.look}: a small thing has small ink; in two looks a tag has no box`).toEqual(['portfolio', 'minimal'].includes(s.look) ? [] : [34]);
    const far = Math.max(...s.rail.map((v, i) => Math.abs(v - seen[0].rail[i])), ...s.swap.map((v, i) => Math.abs(v - seen[0].swap[i])), Math.abs(s.card - seen[0].card), Math.abs(s.foot - seen[0].foot));
    expect(far, `${s.look} ${JSON.stringify([s.rail, s.swap, s.card, s.foot])}`).toBeLessThanOrEqual(3 + 2 * s.edge);
  }
});

/** The contrast of each word with what is under it: the words go, and a picture says what is there. */
async function contrast(page: Page, places: Locator[]) {
  const list: any[] = [];
  for (const place of places) list.push(...await place.evaluateAll(all => all.filter((e: any) => e.checkVisibility() && e.textContent.trim()).map((e: any) => { const range = document.createRange(), text = [...e.childNodes].find((n: any) => n.nodeType === 3 && n.data.trim()) as Text, s = getComputedStyle(e); range.selectNodeContents(text ?? e); const r = range.getBoundingClientRect(), b = e.getBoundingClientRect(); let a = 1; for (let up = e; up; up = up.parentElement) a *= +getComputedStyle(up).opacity; return { name: `${e.dataset.el ?? e.className ?? ''} ${e.textContent.trim()}`, size: parseFloat(s.fontSize), bold: +s.fontWeight >= 700, color: s.color, alpha: a, x: Math.max(r.x, b.x), y: r.y, w: Math.min(r.right, b.right) - Math.max(r.x, b.x), h: r.height }; })));
  const inside = list.filter(l => l.w > 2 && l.y >= 0 && l.y + l.h <= page.viewportSize()!.height);
  const hide = (on: boolean) => page.evaluate(on => { for (const h of document.querySelectorAll('.host') as any) { if (!on) { h.shadowRoot.adoptedStyleSheets = []; continue; } const s = new CSSStyleSheet(); s.replaceSync('* { color: transparent !important; text-decoration-color: transparent !important; transition: none !important }  i, i::before, button::before, button::after, [data-el="kind"]::before { color: transparent !important }'); h.shadowRoot.adoptedStyleSheets = [s]; } }, on);
  await hide(true); await pause(page, 30);
  const shot = (await page.screenshot({ scale: 'css' })).toString('base64');
  await hide(false);
  return page.evaluate(async ([shot, list]) => {
    const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
    const light = (...rgb: number[]) => rgb.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
    return (list as any[]).map(({ name, size, bold, color, alpha, x, y, w, h }) => { const dot = new OffscreenCanvas(1, 1).getContext('2d')!; dot.fillStyle = color; dot.fillRect(0, 0, 1, 1); const k = dot.getImageData(0, 0, 1, 1).data, a = k[3] / 255 * alpha, d = c.getImageData(Math.max(0, Math.floor(x)), Math.floor(y + 2), Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h - 4))).data, all: number[] = []; for (let j = 0; j < d.length; j += 4) { const back = light(d[j], d[j + 1], d[j + 2]), word = light(...[0, 1, 2].map(n => k[n] / (k[3] / 255 || 1) * a + d[j + n] * (1 - a))); all.push((Math.max(back, word) + 0.05) / (Math.min(back, word) + 0.05)); } return { name, need: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, contrast: all.sort((a, b) => a - b)[all.length >> 1] }; });
  }, [shot, inside] as const);
}
for (const mode of ['light', 'dark'] as const) test(`${mode}: each word has 4.5:1, one of 24 px 3:1: on the card, on the plates of the arcs, on the rail, under the small ball, and in the list on and off`, async ({ page }) => {
  test.setTimeout(150_000);
  await open(page, { mode, height: 900 });
  await pause(page, 1000); // esc changes its colours in one step after 0.7 s
  for (const look of LOOKS) {
    const swap = host(page, look, 'sphere-swap'), card = host(page, look, 'picked-card'), rail = host(page, look, 'filter-rail');
    await show(page, look);
    const empty = await contrast(page, [card.locator('[data-el="empty"]')]);
    await choose(page, look, 'Apple'); await pause(page, 160);
    expect(await swap.locator('[data-word]').count(), `${look}: a word on an arc`).toBeGreaterThan(0);
    const first = await contrast(page, [swap.locator('[data-word]'), swap.locator('[data-el="to"]'), ...['kind', 'name', 'line', 'tag', 'action', 'back'].map(n => card.locator(`[data-el="${n}"]`)), rail.locator('[data-el="count"]')]);
    expect(first.length).toBeGreaterThan(9);
    await rail.locator('[data-el="rail"]').click();
    for (const id of ['flowers', 'fruit']) await rail.locator(`[data-item][value="${id}"]`).click();
    await page.mouse.move(1, 1); await pause(page, 750);
    const list = await contrast(page, ['[data-name]', '[data-all]', '[data-item] > span', '[data-item] > b', '[data-item] > em'].map(s => rail.locator(s)));
    expect(list.length).toBeGreaterThan(20);
    expect.soft([...empty, ...first, ...list].filter(f => f.contrast < f.need).map(f => `${look} ${f.name}: ${f.contrast.toFixed(2)}`)).toEqual([]);
    for (const id of ['flowers', 'fruit']) await rail.locator(`[data-item][value="${id}"]`).click();
    await page.keyboard.press('Escape');
  }
});

/** How much two pictures are not the same in grey, in dots of the window. */
const unlike = (page: Page, a: Buffer, b: Buffer) => page.evaluate(async ([a, b]) => { const get = async (s: string) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }, [p, q] = [await get(a), await get(b)]; let n = 0; for (let j = 0; j < p.length; j += 4) if (Math.abs([0, 1, 2].reduce((s, k) => s + (p[j + k] - q[j + k]) * [0.3, 0.59, 0.11][k], 0)) > 28) n++; return n; }, [a.toString('base64'), b.toString('base64')]);
test('each look, light and dark: the four states of a point are four forms, also in grey; and so is a mark, and a row of the list, that is on and off', async ({ browser }) => {
  test.setTimeout(150_000);
  // most of it waits until the page is at rest: so four pages, each with half of the looks in one mode, wait at the same time
  const half = Math.ceil(LOOKS.length / 2), four = (['light', 'dark'] as const).flatMap(mode => [[mode, LOOKS.slice(0, half)], [mode, LOOKS.slice(half)]] as const);
  await Promise.all(four.map(async ([mode, looks]) => {
    const page = await browser.newPage(), wrong = errorsOf(page);
    await open(page, { mode, height: 900 });
    await pause(page, 800);
    for (const look of looks) {
      await show(page, look);
      const rail = host(page, look, 'filter-rail'), button = rail.locator('[data-el="rail"]'), marks = (await rail.locator('[data-el="marks"]').boundingBox())!;
      const on = await page.screenshot({ clip: { ...marks }, scale: 'css' });
      await button.click();
      const row = rail.locator('[data-item][value="trees"]'), full = await row.screenshot({ scale: 'css' });
      await page.locator('body').evaluate(() => 0);
      for (const id of ['trees', 'flowers', 'herbs', 'fruit', 'roots']) await rail.locator(`[data-item][value="${id}"]`).evaluate((b: any) => b.click());
      await pause(page, 650);
      expect.soft(await unlike(page, full, await row.screenshot({ scale: 'css' })), `${look} ${mode}: a row on and off`).toBeGreaterThan(24);
      await rail.locator('[data-all="groups"]').evaluate((b: any) => b.click());
      await page.keyboard.press('Escape');
      for (const id of ['trees', 'flowers', 'herbs', 'fruit', 'roots']) await rail.locator(`[data-item][value="${id}"]`).evaluate((b: any) => b.click());
      await page.evaluate(() => (document.activeElement as any)?.blur()); await page.mouse.move(1, 1); await pause(page, 650);
      expect.soft(await unlike(page, on, await page.screenshot({ clip: { ...marks }, scale: 'css' })), `${look} ${mode}: five marks on and off`).toBeGreaterThan(40);
      // one point of each state at the front, alone on the ball
      const shots: Buffer[] = [];
      for (const state of ['full', 'ring', 'dashed', 'hole']) {
        await page.evaluate(([look, state]) => { const { scenes, sphere } = (window as any).world2, ball = scenes.find((s: any) => s.look === look).balls[0]; sphere.fill(ball, { points: [{ id: 'one', name: ' ', group: 'g', named: true, size: 9, state }], links: [], groups: [{ id: 'g', name: 'G', role: 2 }] }); sphere.focus(ball, 'one'); }, [look, state]);
        await pause(page, 120);
        const stage = (await host(page, look, 'sphere-swap').locator('[data-el="stage"]').first().boundingBox())!;
        shots.push(await page.screenshot({ clip: { x: stage.x + stage.width / 2 - 20, y: stage.y + stage.height / 2 - 28, width: 40, height: 40 }, scale: 'css' }));
      }
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect.soft(await unlike(page, shots[a], shots[b]), `${look} ${mode}: state ${a} and ${b}`).toBeGreaterThanOrEqual(6);
    }
    expect(wrong).toEqual([]);
    await page.close();
  }));
});
test('each look draws the quiet arcs, those behind the ball weaker than those in front, and all of them weaker than a strong one', async ({ page }) => {
  await open(page);
  for (const look of LOOKS) {
    await show(page, look);
    // the drawing of the look on a canvas that writes down how strong each arc is: its width, times how much of its colour is there
    const seen = await page.evaluate(look => {
      const { scenes, sphere, looks } = (window as any).world2, ball = scenes.find((s: any) => s.look === look).balls[0], out: Record<string, number> = {};
      return new Promise<Record<string, number>>(done => {
        const off = sphere.wear(ball, { ...looks[look], frame(part: any, b: any, still: boolean, now: number) {
          const g = b.g, { quiet, bow } = b; let what = '', pieces = 0;
          const stroke = g.stroke, fill = g.fillRect, begin = g.beginPath, note = (v: number) => { if (what) out[what] = Math.max(out[what] ?? 0, v); };
          g.beginPath = function () { what = ''; return begin.call(this); };
          g.stroke = function (...a: any[]) { note(this.globalAlpha * this.lineWidth); return stroke.apply(this, a as any); };
          g.fillRect = function (...a: number[]) { if (what) { pieces++; out[what] = (out[what] ?? 0) + this.globalAlpha * a[2] * a[3] / 1000; } return fill.apply(this, a as any); };
          b.quiet = (p: any, front: boolean) => { what = front ? 'front' : 'behind'; quiet(p, front); if (p !== g) what = ''; };
          b.bow = (p: any, l: any, front: boolean) => { if (front) what = 'strong'; bow(p, l, front); if (p !== g) { what = ''; out.strong = 1; } };
          const more = looks[look].frame(part, b, still, now);
          delete g.stroke; delete g.fillRect; delete g.beginPath; b.quiet = quiet; b.bow = bow;
          if (out.strong === undefined && sphere.chosen(ball) === null && out.front !== undefined) { setTimeout(() => sphere.select(ball, 'apple')); } else if (out.strong !== undefined) setTimeout(() => { off(); sphere.wear(ball, looks[look]); done(out); });
          return more;
        } });
      });
    }, look);
    expect(seen.behind, `${look}: behind`).toBeGreaterThan(0);
    expect(seen.behind, `${look} ${JSON.stringify(seen)}`).toBeLessThan(seen.front * 0.75);
    if (!['rlx', 'eightbit'].includes(look)) expect(seen.front, `${look} ${JSON.stringify(seen)}`).toBeLessThan(seen.strong * 0.75); // these two draw dots, many arcs in one number
  }
});
test('nothing is wider than a phone, no request leaves the page, and axe finds no fault, with the card and with the list open', async ({ page }) => {
  const asked: string[] = []; page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); });
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
  for (const state of ['rest', 'card', 'list']) {
    if (state === 'card') for (const look of LOOKS) await choose(page, look, 'Rose');
    if (state === 'list') await host(page, 'rcl', 'filter-rail').locator('[data-el="rail"]').click();
    expect(await page.evaluate(async () => (await (window as any).axe.run('main', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'], rules: { 'color-contrast': { enabled: false } } })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => `${n.target.flat().join(' ')} ${n.failureSummary}`).join(' | ')}`)), state).toEqual([]);
  }
  expect(asked).toEqual([]);
});
