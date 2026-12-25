// The five parts of step I11 in all looks, on the page docs/plans/i11/library.html: one behaviour, one place for each target, words that can be read, and states that differ with no colour.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from './looks';
import { PARTS, read } from './reading-page';
import { drawnAfter } from './drawn';

const PAGE = 'http://library.test/', HALVES = [LOOKS.slice(0, 7), LOOKS.slice(7)];
const host = (page: Page, look: string, kind: string) => page.locator(`.host[data-look="${look}"][data-kind="${kind}"]`);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
async function open(page: Page, { width = 390, height = 844, mode = 'light' as 'light' | 'dark' } = {}) {
  page.setDefaultTimeout(6000);
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
  await page.route(`${PAGE}**`, r => r.fulfill({ contentType: 'text/html', body: read('page') }));
  await page.goto(PAGE);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
}
/** One pixel picture of a place of the window, kept in the page as window.shot. */
const pixels = async (page: Page, clip: { x: number; y: number; width: number; height: number }) => {
  const shot = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async src => { const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!; c.drawImage(img, 0, 0); (window as any).shot = c.getImageData(0, 0, img.width, img.height); }, shot);
};
/** The scenes in which a part is looked at: what a person did before. */
const SCENES: [string, typeof PARTS[number], (at: Locator, page: Page) => Promise<unknown>][] = [
  ['a page', 'trail-reader', async at => { await at.evaluate(h => (h.shadowRoot!.querySelector('[data-el="link"]') as HTMLElement).click()); }],
  ['found', 'find-all', async at => { await at.evaluate(h => (h.shadowRoot!.querySelector('[data-el="row"]') as HTMLElement).click()); }],
  ['filters', 'find-all', async (at, page) => { await at.evaluate(h => { const r = h.shadowRoot!; (r.querySelector('[data-filters] > summary') as HTMLElement).click(); (r.querySelector('[data-el="item"]') as HTMLElement).click(); r.querySelector('[data-el="list"]')!.scrollTop = 0; }); await page.waitForTimeout(20); }],
  ['nothing', 'find-all', async (at, page) => { await at.locator('[data-el="input"]').fill('zebra iris'); await drawnAfter(page, 200); await at.evaluate(h => { h.shadowRoot!.querySelector('[data-el="list"]')!.scrollTop = 0; }); }],
  ['an answer', 'cited-answer', async () => {}],
  ['the log', 'line-in-place', async () => {}],
  ['what did not load', 'line-in-place', async at => { await at.evaluate(h => { h.shadowRoot!.querySelector('[data-el="trouble"]')!.textContent = 'It did not load. Try again.'; }); }],
  ['the steps', 'work-steps', async () => {}],
  ['at work', 'work-steps', async at => { await at.evaluate(h => (h.shadowRoot!.querySelector('[data-again]') as HTMLElement).click()); }],
];

test('all 14 looks are there, and the page asks for nothing', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('data:') && r.url() !== PAGE) asked.push(r.url()); });
  await open(page);
  for (const kind of PARTS) expect(await page.locator(`.host[data-kind="${kind}"]`).evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
  expect(asked).toEqual([]);
});

for (const width of [320, 390, 1440]) for (const [n, looks] of HALVES.entries()) test(`at ${width} px, ${n ? 'the other' : 'the first'} seven looks: each target is 44 px or more and takes the finger, no word is cut or out of its place, and all looks have the same targets in the same columns`, async ({ page }) => {
  test.slow();
  await open(page, { width });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const first: Record<string, number[]> = {};
  for (const look of [LOOKS[0], ...looks.filter(l => l !== LOOKS[0])]) for (const [scene, part, act] of SCENES) {
    const at = host(page, look, part);
    await at.scrollIntoViewIfNeeded(); await act(at, page);
    const found = await at.evaluate(h => {
      const root = h.shadowRoot!, box = h.getBoundingClientRect(), all = [...root.querySelectorAll<HTMLElement>('summary, button, input')].filter(e => e.checkVisibility() && !e.closest('dialog'));
      const name = (e: Element) => e.getAttribute('aria-label') ?? e.textContent!.slice(0, 30);
      const small = all.filter(e => { const r = e.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }).map(name);
      // the page behind the reader is scrolled free of it. Of a mark it is the number that must take the finger
      const missed = all.filter(e => { e.scrollIntoView({ block: 'center' }); const r = (e.matches('[data-el="mark"]') ? e.firstElementChild! : e).getBoundingClientRect(), hit = root.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !hit || !(e === hit || e.contains(hit)); }).map(name);
      const cut = [...root.querySelectorAll<HTMLElement>('span, p, b, a, h2, h3, button, em, small')].filter(e => { const r = e.getBoundingClientRect(); return e.checkVisibility() && !e.closest('dialog') && !e.matches('[role="status"], [data-el="now"] > *, [data-el="text"] > p') && r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5 || !/inline|contents/.test(getComputedStyle(e).display) && e.scrollWidth > e.clientWidth + 1); }).map(e => e.outerHTML.slice(0, 80));
      return { small, missed, cut, left: all.filter(e => !e.matches('[data-el="mark"], [data-el="stop"], [data-put], [data-el="item"]')).map(e => Math.round(e.getBoundingClientRect().left - box.left)) };
    });
    expect({ look, scene, small: found.small, missed: found.missed, cut: found.cut }).toEqual({ look, scene, small: [], missed: [], cut: [] });
    first[scene] ??= found.left;
    expect(found.left.length, `${look} ${scene}`).toBe(first[scene].length);
    if (found.left.length) expect(Math.max(...found.left.map((x, i) => Math.abs(x - first[scene][i]))), `${look} ${scene}`).toBeLessThanOrEqual(8);
  }
});

test('the numbers in a text move no line, in each look: a paragraph with them is as many whole lines high as it has', async ({ page }) => {
  await open(page);
  for (const look of LOOKS) expect(await host(page, look, 'cited-answer').evaluate(h => [...h.shadowRoot!.querySelectorAll('[data-el="text"] > p')].map(p => { const q = document.createElement('p'); q.innerHTML = 'x<br>x<br>x<br>x'; p.before(q); const line = q.getBoundingClientRect().height / 4; q.remove(); const n = p.getBoundingClientRect().height / line; return Math.abs(n - Math.round(n)) < 0.03; })), look).toEqual([true, true, true]);
});

const WORDS = 'span, p, b, a, h2, h3, button, em, small, mark, li, input';
for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, ${n ? 'the other' : 'the first'} seven looks: each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, in each scene and in the sheet of a source`, async ({ page }) => {
  test.slow();
  await open(page, { mode, height: 1000 });
  const poor: string[] = [];
  for (const look of looks) for (const [scene, part, act] of [...SCENES, ['a source', 'cited-answer', async (at: Locator) => { await at.locator('[data-el="mark"]').first().click(); }]] as typeof SCENES) {
    const at = host(page, look, part), sheet = scene === 'a source';
    await at.scrollIntoViewIfNeeded(); await act(at, page);
    const words = await at.evaluate((h, [WORDS, sheet]) => {
      const root = h.shadowRoot!, scope = sheet ? root.querySelector('dialog')! : root, box = (sheet ? scope as Element : h).getBoundingClientRect(), out: any[] = [], c = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
      (root.activeElement as HTMLElement | null)?.blur();
      for (const e of scope.querySelectorAll<HTMLElement>(WORDS as string)) {
        const text = [...e.childNodes].filter(x => x.nodeType === 3 && x.textContent!.trim()), field = e.matches('input');
        if (!text.length && !field || !e.checkVisibility() || !sheet && e.closest('dialog') || e.matches('[role="status"]') || e.closest('[role="status"]')) continue;
        const range = document.createRange(); if (!field) range.selectNodeContents(text[0]);
        const r = field ? new DOMRect(e.getBoundingClientRect().x + 16, e.getBoundingClientRect().y + 14, 30, 20) : range.getClientRects()[0], cut = e.closest('[data-el="beside"], [data-el="body"], [data-el="list"], [data-el="scroll"], [data-el="page"]')?.getBoundingClientRect() ?? box;
        if (!r || r.width < 3 || r.top < Math.max(cut.top, 0) || r.bottom > Math.min(cut.bottom, innerHeight)) continue;
        const hit = root.elementFromPoint(r.x + r.width / 2, r.bottom - 1); if (!hit || !(e === hit || e.contains(hit) || hit.contains(e))) continue; // the reader stands over it
        if (!e.closest('[data-part="trail-reader"]') && hit.closest('[data-part="trail-reader"]')) continue;
        const s = getComputedStyle(e); let see = 1; for (let up: Element | null = e; up; up = up.parentElement) see *= Number(getComputedStyle(up).opacity);
        c.clearRect(0, 0, 1, 1); c.fillStyle = s.color; c.fillRect(0, 0, 1, 1); const [red, green, blue, alpha] = c.getImageData(0, 0, 1, 1).data, size = parseFloat(s.fontSize);
        out.push({ text: `${(e.textContent || 'the field').slice(0, 24)} <${e.dataset.el ?? e.parentElement!.outerHTML.match(/data-[\w-]+(?:="[\w-]*")?/)?.[0]}>`, x: r.x, y: r.y, w: Math.min(r.width, (e.parentElement!.getBoundingClientRect().right) - r.x), h: r.height, ink: [red, green, blue], see: see * alpha / 255, large: size >= 24 || size >= 18.66 && Number(s.fontWeight) >= 700 });
      }
      const clear = new CSSStyleSheet(); clear.replaceSync(`${WORDS}, li::before { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }`); root.adoptedStyleSheets = [...root.adoptedStyleSheets, clear];
      return out;
    }, [WORDS, sheet] as const);
    expect(words.length, `${look} ${scene}`).toBeGreaterThan(scene === 'at work' ? 1 : 3);
    await pixels(page, { x: 0, y: 0, width: 390, height: 1000 });
    poor.push(...await page.evaluate(([words, name]) => {
      const { data, width } = (window as any).shot as ImageData, light = (c: number[]) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return (words as any[]).flatMap(w => {
        const all: number[] = [];
        for (let y = Math.ceil(w.y + w.h * 0.2); y < w.y + w.h * 0.85; y += 2) for (let x = Math.ceil(w.x); x < w.x + w.w; x += 2) { const i = (y * width + x) * 4, back = [data[i], data[i + 1], data[i + 2]], ink = back.map((b, k) => b + (w.ink[k] - b) * w.see), a = light(back), b = light(ink); all.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)); }
        all.sort((a, b) => a - b); const worst = all[Math.floor(all.length / 10)];
        return worst < (w.large ? 3 : 4.5) ? [`${name}: ${w.text} ${worst.toFixed(2)}`] : [];
      });
    }, [words, `${look} ${scene}`] as const));
    await at.evaluate(h => { const r = h.shadowRoot!; r.adoptedStyleSheets = r.adoptedStyleSheets.slice(0, -1); });
    if (sheet) await at.locator('[data-el="close"]').click();
  }
  expect(poor).toEqual([]);
});

for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, ${n ? 'the other' : 'the first'} seven looks: with no colour and no word one still sees the found line, a number and one whose source is gone, a filter that is on, the row that was opened, that there is no way back, and the focus`, async ({ page }) => {
  test.slow();
  await open(page, { mode });
  const same: string[] = [];
  for (const look of looks) {
    /** How many dots of two pictures of the same size differ in grey. */
    const grey = async (at: Locator, w = 0, h = 0, left = false) => { await at.evaluate(e => e.scrollIntoView({ block: 'center' })); const b = (await at.boundingBox())!; w ||= Math.floor(b.width); h ||= Math.floor(b.height); await pixels(page, { x: left ? b.x : b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - h / 2, width: w, height: h }); return page.evaluate(() => { const { data } = (window as any).shot as ImageData; return Array.from({ length: data.length / 4 }, (_, i) => Math.round(data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11)); }); };
    const differ = (name: string, a: number[], b: number[], least: number) => { const n = a.filter((v, i) => Math.abs(v - b[i]) > 40).length; if (n < least) same.push(`${look} ${name}: ${n}`); };
    const quiet = (at: Locator, css: string) => at.evaluate((h, css) => { const s = new CSSStyleSheet(); s.replaceSync(css); h.shadowRoot!.adoptedStyleSheets = [...h.shadowRoot!.adoptedStyleSheets, s]; }, css);
    const line = host(page, look, 'line-in-place'), found = line.locator('[aria-current="true"]');
    await line.scrollIntoViewIfNeeded(); await quiet(line, '[data-el="line"] > * { visibility: hidden !important; }');
    const on = await grey(found, 14, 40, true);
    await found.evaluate(l => l.removeAttribute('aria-current'));
    differ('found line', on, await grey(line.locator('[data-el="line"]').nth(3), 14, 40, true), 60);
    const cited = host(page, look, 'cited-answer');
    await cited.scrollIntoViewIfNeeded(); await quiet(cited, '[data-el="text"] { color: transparent !important; } [data-ink] { -webkit-text-fill-color: transparent !important; }');
    const mark = cited.locator('[data-el="mark"] > [data-ink]'), number = await grey(mark.nth(0), 26, 26);
    differ('number and none', number, await grey(cited.locator('[data-gone] > [data-ink]'), 26, 26), 30);
    differ('number and plain ground', number, number.map(() => number[0]), 24);
    await mark.nth(0).locator('..').focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
    const held = await grey(mark.nth(0), 32, 32);
    await mark.nth(0).locator('..').evaluate(m => (m as HTMLElement).blur());
    differ('focus of a number', held, await grey(mark.nth(0), 32, 32), 60);
    const find = host(page, look, 'find-all');
    await find.scrollIntoViewIfNeeded(); await quiet(find, '[data-el="item"] { -webkit-text-fill-color: transparent !important; width: 110px !important; } [data-el="row"] > * { visibility: hidden !important; }');
    const row = find.locator('[data-el="row"]').nth(0), free = await grey(row);
    await row.evaluate(r => (r as HTMLElement).click()); differ('opened row', free, await grey(row), 60);
    await find.locator('[data-el="input"]').focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    differ('focus of a row', free, await grey(find.locator('[data-el="row"]').nth(1)), 300);
    await find.locator('[data-filters] > summary').click();
    const item = find.locator('[data-el="item"]').nth(1), off = await grey(item, 110, 44);
    await item.click(); await page.mouse.move(1, 1); await item.evaluate(b => (b as HTMLElement).blur());
    differ('filter', off, await grey(item, 110, 44), 40);
    // waiting: the list of older words, a button that was tapped, a source that is on its way
    const list = find.locator('[data-el="list"]'), rest = await grey(list, 300, 40).then(() => list.evaluate(l => { l.scrollTop = 0; const r = l.getBoundingClientRect(); return { x: r.x, y: r.y, width: Math.floor(r.width), height: 12 }; }));
    const strip = async () => { await pixels(page, rest); return page.evaluate(() => Array.from({ length: (window as any).shot.data.length / 4 }, (_, i) => Math.round((window as any).shot.data[i * 4] * 0.3 + (window as any).shot.data[i * 4 + 1] * 0.59 + (window as any).shot.data[i * 4 + 2] * 0.11))); };
    const still = await strip(); await list.evaluate(l => l.setAttribute('aria-busy', 'true')); differ('a list that waits', still, await strip(), 200); await list.evaluate(l => l.removeAttribute('aria-busy'));
    const more = line.locator('[data-el="more"]'), ready = await grey(more);
    await more.evaluate(b => b.setAttribute('aria-disabled', 'true')); differ('a button that waits', ready, await grey(more), 200);
    const trail = host(page, look, 'trail-reader'), back = trail.locator('[data-el="back"]');
    await trail.scrollIntoViewIfNeeded();
    const none = await grey(back, 24, 24);
    await trail.locator('[data-el="link"]').first().evaluate(a => (a as HTMLElement).click());
    differ('way back', none, await grey(back, 24, 24), 12);
  }
  expect(same).toEqual([]);
});

test('what a person does in the page: from page to page and back, more of the log, the helper stopped; one look does not change the other', async ({ page }) => {
  await open(page);
  const wado = host(page, 'wado', 'trail-reader'), ram = host(page, 'ram', 'trail-reader');
  await wado.locator('[data-el="link"]').first().click();
  await expect(wado.getByRole('heading')).toHaveText('Leaven'); await expect(ram.getByRole('heading')).toHaveText('White bread');
  await wado.locator('[data-el="close"]').click(); await expect(wado.locator('aside')).toBeHidden();
  await wado.getByRole('button', { name: 'The oven' }).click(); await expect(wado.locator('aside')).toHaveAttribute('aria-label', 'The oven');
  await host(page, 'wado', 'line-in-place').locator('[data-el="more"]').click(); await expect(host(page, 'wado', 'line-in-place').locator('[data-el="line"]')).toHaveCount(27);
  const work = host(page, 'wado', 'work-steps');
  await work.getByRole('button', { name: 'Ask again' }).click(); await expect(work.locator('[data-el="now"]')).toContainText('river maps');
  await work.getByRole('button', { name: 'Stop' }).click(); await expect(work.locator('summary')).toHaveText('Stopped after 1 step');
});
test('in a wide place the reader stands at the side of its list, and the list can be used beside it', async ({ page }) => {
  await open(page, { width: 1440 });
  for (const look of ['wado', 'portfolio', 'scifi']) {
    const at = host(page, look, 'wide');
    await at.scrollIntoViewIfNeeded();
    expect(await at.evaluate(h => { const s = h.shadowRoot!.querySelector<HTMLElement>('[data-el="stage"]')!, a = s.querySelector('aside')!; return [a.offsetWidth, s.clientWidth - a.offsetLeft - a.offsetWidth, a.offsetTop, s.clientHeight - a.offsetHeight]; }), look).toEqual([440, 0, 0, 0]);
    await at.getByRole('button', { name: 'Pancakes' }).click(); await expect(at.locator('aside')).toHaveAttribute('aria-label', 'Pancakes');
  }
});
