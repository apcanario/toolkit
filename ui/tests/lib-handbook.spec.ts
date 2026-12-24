// The four parts of step I9 in all looks, on the page docs/plans/i9/handbook.html: one behaviour, one place for each target, words that can be read, and states that differ with no colour.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from './looks';
import { read } from './tasks-page';

const PAGE = 'http://handbook.test/';
const HALVES = [LOOKS.slice(0, 7), LOOKS.slice(7)];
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
/** One pixel picture, in the page. */
const pixels = async (page: Page, at: Locator, clip?: { x: number; y: number; width: number; height: number }) => {
  const shot = (clip ? await page.screenshot({ clip }) : await at.screenshot()).toString('base64');
  return page.evaluate(async src => { const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!; c.drawImage(img, 0, 0); (window as any).shot = c.getImageData(0, 0, img.width, img.height); }, shot);
};

test('all 14 looks are there, and the page asks for nothing', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('data:') && r.url() !== PAGE) asked.push(r.url()); });
  await open(page);
  for (const kind of ['facets', 'ladder', 'role-rows']) expect(await page.locator(`.host[data-kind="${kind}"]`).evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
  expect(asked).toEqual([]);
});

for (const width of [320, 390, 1440]) for (const [n, looks] of HALVES.entries()) test(`at ${width} px, ${n ? 'the other' : 'the first'} seven looks: each target is 44 px or more and takes the finger, no word is cut or out of its place, and all looks have the same targets in the same columns`, async ({ page }) => {
  test.slow();
  await open(page, { width });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  let first: Record<string, number[]> | undefined;
  for (const look of [LOOKS[0], ...looks.filter(l => l !== LOOKS[0])]) {
    const columns: Record<string, number[]> = {};
    for (const kind of ['facets', 'ladder', 'role-rows', 'sheet']) {
      const at = host(page, look, kind === 'sheet' ? 'facets' : kind);
      await at.scrollIntoViewIfNeeded();
      if (kind === 'facets') await at.locator('[data-card="belt"] > details > summary').click();
      if (kind === 'ladder') await at.locator('[data-stage="wheel"] > details > summary').click();
      if (kind === 'sheet') { await at.locator('[data-el="opener"]').click(); await at.locator('dialog details').evaluateAll(all => { for (const d of all) (d as HTMLDetailsElement).open = true; }); }
      const found = await at.evaluate((h, sheet) => {
        const root = h.shadowRoot!, box = (sheet ? root.querySelector('dialog')! : h).getBoundingClientRect(), all = [...(sheet ? root.querySelector('dialog')! : root).querySelectorAll<HTMLElement>('summary, button, a, input')].filter(e => e.checkVisibility() && (sheet || !e.closest('dialog')));
        const small = all.filter(e => { const r = e.getBoundingClientRect(); return r.width < 43.9 || r.height < 43.9; }).map(e => e.textContent!.slice(0, 30));
        const missed = all.filter(e => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), hit = root.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !hit || !(e === hit || e.contains(hit)); }).map(e => e.textContent!.slice(0, 30));
        const cut = [...(sheet ? root.querySelector('dialog')! : root).querySelectorAll<HTMLElement>('span, p, b, a, h2, button')].filter(e => { const r = e.getBoundingClientRect(); return e.checkVisibility() && !e.matches('[data-picked], [data-el="told"]') && r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5 || getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 1); }).map(e => e.outerHTML.slice(0, 80));
        return { small, missed, cut, left: all.map(e => Math.round(e.getBoundingClientRect().left - box.left)) };
      }, kind === 'sheet');
      expect({ look, kind, small: found.small, missed: found.missed, cut: found.cut }).toEqual({ look, kind, small: [], missed: [], cut: [] });
      columns[kind] = found.left;
      if (kind === 'sheet') await at.locator('[data-el="close"]').click();
    }
    first ??= columns;
    // a choice stands after the one before it, and a word is as wide as its face: the heads, the buttons and the cards have one place
    for (const kind of ['facets', 'ladder', 'role-rows']) expect(columns[kind].length, `${look} ${kind}`).toBe(first[kind].length);
    for (const kind of ['facets', 'role-rows']) expect(Math.max(...columns[kind].map((x, i) => Math.abs(x - first![kind][i]))), `${look} ${kind}`).toBeLessThanOrEqual(8);
  }
});

const WORDS = 'span, p, b, a, h2, button, label';
for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, ${n ? 'the other' : 'the first'} seven looks: each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, also on a choice that is on and on one that leads to nothing`, async ({ page }) => {
  test.slow();
  await open(page, { mode, height: 1000 });
  const poor: string[] = [];
  for (const look of looks) for (const kind of ['facets', 'ladder', 'role-rows', 'sheet']) {
    const at = host(page, look, kind === 'sheet' ? 'facets' : kind);
    await at.scrollIntoViewIfNeeded();
    if (kind === 'facets') { await at.evaluate(h => { (h as HTMLElement).style.height = '960px'; }); await at.scrollIntoViewIfNeeded(); await at.locator('[data-card="belt"] > details > summary').click(); await expect(at.locator('[data-opening]')).toHaveCount(0); }
    if (kind === 'role-rows') await at.locator('summary').click();
    // on, and leading to nothing: a kind that is chosen, and the level that it does not have
    if (kind === 'sheet') { await at.locator('[data-el="opener"]').click(); for (const v of ['kind"] [value="move', 'level"] [value="3', 'place"] [value="in']) await at.locator(`[data-group="${v}"]`).evaluate(b => { (b.closest('details') as HTMLDetailsElement).open = true; (b as HTMLElement).click(); }); await at.locator('dialog').evaluate(d => { d.querySelector('[data-el="groups"]')!.scrollTop = 0; }); }
    const words = await at.evaluate((h, [WORDS, sheet]) => {
      const root = h.shadowRoot!, scope = sheet ? root.querySelector('dialog')! : root, box = h.getBoundingClientRect(), cut = scope.querySelector(sheet ? '[data-el="groups"]' : '[data-el="cards"], [data-el="scroll"]')!.getBoundingClientRect();
      const out: any[] = [], c = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
      for (const e of scope.querySelectorAll<HTMLElement>(WORDS as string)) {
        const text = [...e.childNodes].filter(x => x.nodeType === 3 && x.textContent!.trim());
        if (!text.length || !e.checkVisibility() || !sheet && e.closest('dialog') || e.matches(':disabled, [data-el="told"]')) continue;
        const range = document.createRange(); range.selectNodeContents(text[0]); const r = range.getClientRects()[0], inner = e.closest('[data-el="groups"], [data-el="cards"], [data-el="scroll"]') ? cut : sheet ? { top: 0, bottom: innerHeight } : box;
        if (!r || r.top < inner.top || r.bottom > Math.min(inner.bottom, innerHeight) || r.width < 3) continue;
        const s = getComputedStyle(e); let see = 1; for (let up: Element | null = e; up; up = up.parentElement) see *= Number(getComputedStyle(up).opacity);
        c.clearRect(0, 0, 1, 1); c.fillStyle = s.color; c.fillRect(0, 0, 1, 1); const [red, green, blue, alpha] = c.getImageData(0, 0, 1, 1).data, size = parseFloat(s.fontSize);
        out.push({ text: `${e.textContent!.slice(0, 24)} <${e.parentElement!.outerHTML.match(/data-[\w-]+(?:="[\w-]*")?/)?.[0]}>`, x: r.x, y: r.y, w: r.width, h: r.height, ink: [red, green, blue], see: see * alpha / 255, large: size >= 24 || size >= 18.66 && Number(s.fontWeight) >= 700 });
      }
      const clear = new CSSStyleSheet(); clear.replaceSync(`${WORDS} { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }`); root.adoptedStyleSheets = [...root.adoptedStyleSheets, clear];
      return out;
    }, [WORDS, kind === 'sheet'] as const);
    expect(words.length, `${look} ${kind}`).toBeGreaterThan(8);
    await pixels(page, at, { x: 0, y: 0, width: 390, height: 1000 });
    poor.push(...await page.evaluate(([words, name]) => {
      const { data, width } = (window as any).shot as ImageData, light = (c: number[]) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return (words as any[]).flatMap(w => {
        const all: number[] = [];
        for (let y = Math.ceil(w.y + w.h * 0.2); y < w.y + w.h * 0.85; y += 2) for (let x = Math.ceil(w.x); x < w.x + w.w; x += 2) { const i = (y * width + x) * 4, back = [data[i], data[i + 1], data[i + 2]], ink = back.map((b, k) => b + (w.ink[k] - b) * w.see), a = light(back), b = light(ink); all.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)); }
        all.sort((a, b) => a - b); const worst = all[Math.floor(all.length / 10)];
        return worst < (w.large ? 3 : 4.5) ? [`${name}: ${w.text} ${worst.toFixed(2)}`] : [];
      });
    }, [words, `${look} ${kind}`] as const));
    await at.evaluate(h => { const r = h.shadowRoot!; r.adoptedStyleSheets = r.adoptedStyleSheets.slice(0, -1); });
    if (kind === 'sheet') await at.locator('[data-el="close"]').click();
  }
  expect(poor).toEqual([]);
});

for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, ${n ? 'the other' : 'the first'} seven looks: with no colour and no word one still sees a step of the scale, a stage that is done, now, next or later, a choice that is on or leads to nothing, a card that is open, and the focus`, async ({ page }) => {
  test.slow();
  await open(page, { mode });
  const same: string[] = [];
  for (const look of looks) {
    /** How many dots of two pictures of the same size differ in grey. */
    const grey = async (at: Locator, w: number, h: number) => { await at.evaluate(e => e.scrollIntoView({ block: 'center' })); const b = (await at.boundingBox())!; await pixels(page, at, { x: b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - h / 2, width: w, height: h }); return page.evaluate(() => { const { data } = (window as any).shot as ImageData; return Array.from({ length: data.length / 4 }, (_, i) => Math.round(data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11)); }); };
    const differ = (a: number[], b: number[]) => a.filter((v, i) => Math.abs(v - b[i]) > 40).length;
    const ladder = host(page, look, 'ladder');
    await ladder.scrollIntoViewIfNeeded();
    for (const [at, w, h, most, sel] of [['rung', 34, 34, 40, '[data-is="IS"] [data-rung]'], ['way', 24, 28, 20, '[data-way] > [data-is="IS"]']] as const) {
      const four = [] as number[][];
      for (const is of ['done', 'now', 'next', 'later']) four.push(await grey(ladder.locator(sel.replace('IS', is)).last(), w, h));
      for (let i = 0; i < 4; i++) for (let k = i + 1; k < 4; k++) if (differ(four[i], four[k]) < most) same.push(`${look} ${at} ${i}/${k}: ${differ(four[i], four[k])}`);
    }
    const rows = host(page, look, 'role-rows');
    await rows.scrollIntoViewIfNeeded();
    const pip = rows.locator('[data-row]').first().locator('[data-pip]').nth(1), full = await grey(pip, 16, 20);
    await pip.evaluate(e => e.removeAttribute('data-on'));
    const empty = await grey(pip, 16, 20);
    if (differ(full, empty) < 12) same.push(`${look} pip: ${differ(full, empty)}`);
    const facets = host(page, look, 'facets');
    await facets.scrollIntoViewIfNeeded();
    await facets.locator('[data-el="opener"]').click();
    await facets.evaluate(h => { const s = new CSSStyleSheet(); s.replaceSync('[data-el="item"] :is([data-name], [data-count]) { visibility: hidden !important; } [data-el="item"] { width: 110px !important; }'); h.shadowRoot!.adoptedStyleSheets = [...h.shadowRoot!.adoptedStyleSheets, s]; });
    const level = facets.locator('[data-group="level"] [data-el="item"]'), free = await grey(level.nth(1), 110, 44);
    await level.nth(1).click(); await page.mouse.move(1, 1); await level.nth(1).evaluate(e => (e as HTMLElement).blur());
    const on = await grey(level.nth(1), 110, 44);
    await level.nth(1).click(); await level.nth(1).evaluate(e => (e as HTMLElement).blur());
    await level.nth(1).evaluate(e => e.setAttribute('aria-disabled', 'true'));
    const none = await grey(level.nth(1), 110, 44);
    for (const [name, a, b] of [['on', free, on], ['nothing', free, none]] as const) if (differ(a, b) < 40) same.push(`${look} ${name}: ${differ(a, b)}`);
    await level.nth(1).evaluate(e => { e.removeAttribute('aria-disabled'); });
    await level.nth(0).focus(); await page.keyboard.press('Tab');
    const focus = await grey(level.nth(1), 110, 44);
    if (differ(free, focus) < 100) same.push(`${look} focus: ${differ(free, focus)}`);
    await page.keyboard.press('Escape');
  }
  expect(same).toEqual([]);
});

test('what a person does in the page: the filter shows its tasks, an open card stays open in the list, and one look does not change the other', async ({ page }) => {
  await open(page);
  const wado = host(page, 'wado', 'facets'), ram = host(page, 'ram', 'facets');
  await wado.locator('[data-card="belt"] > details > summary').click();
  await wado.locator('[data-el="opener"]').click();
  await wado.locator('[data-group="kind"] [value="mend"]').click();
  await expect(wado.locator('[data-el="close"]')).toHaveText('Show 3 tasks');
  await wado.locator('[data-el="close"]').click();
  await expect(wado.locator('[data-card]:not([hidden])')).toHaveCount(3);
  await expect(wado.locator('[data-card="belt"] [data-body]')).toBeVisible();
  await expect(ram.locator('[data-card]:not([hidden])')).toHaveCount(16);
});
