// The four parts of step I10 in all looks, on the page docs/plans/i10/book.html: one behaviour, one place for each target, words that can be read, and states that differ with no colour.
import { fileURLToPath } from 'node:url';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { LOOKS } from './looks';

const PAGE = 'file://' + fileURLToPath(new URL('../../docs/plans/i10/book.html', import.meta.url));
const KINDS = ['glossary', 'picture-dictionary', 'film', 'language'], HALVES = [0, 4, 8, 11].map((from, i, all) => LOOKS.slice(from, all[i + 1])), NTH = ['first', 'second', 'third', 'fourth'];
const host = (page: Page, look: string, kind: string) => page.locator(`.host[data-look="${look}"][data-kind="${kind}"]:not([data-wide])`);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
async function open(page: Page, { width = 390, height = 844, mode = 'light' as 'light' | 'dark' } = {}) {
  page.setDefaultTimeout(6000);
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
  await page.goto(PAGE);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
}
/** What a person did before the picture: a search with a mark and groups that are off; the large view; a film that plays. */
const STATES: Record<string, (at: Locator) => Promise<unknown>> = {
  glossary: async at => { await at.locator('[data-el="search"]').fill('kick'); await expect(at.locator('mark').first()).toBeVisible(); },
  'nothing found': async at => { await at.locator('[data-el="search"]').fill('xyz'); await expect(at.locator('[data-hint]')).toBeVisible(); },
  'picture-dictionary': async () => {}, large: async at => { await at.locator('[data-sign="on"]').click(); }, film: async () => {}, 'film plays': async at => { await at.locator('[data-play]').click(); await expect(at.locator('[data-film]')).toHaveCount(1); }, language: async () => {},
};
const partOf = (state: string) => state === 'nothing found' ? 'glossary' : state === 'large' ? 'picture-dictionary' : state === 'film plays' ? 'film' : state;

test('all looks are there, and the page asks for nothing, also when each film plays', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { if (!/^(data|file|blob):/.test(r.url())) asked.push(r.url()); });
  await open(page);
  for (const kind of KINDS) expect(await page.locator(`.host[data-kind="${kind}"]:not([data-wide])`).evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
  for (const look of [LOOKS[0], LOOKS[13]]) { await STATES['film plays'](host(page, look, 'film')); await expect(host(page, look, 'film').locator('[data-el="said"]')).toContainText('The film plays'); }
  expect(asked).toEqual([]);
});

for (const width of [320, 390, 1440]) for (const [n, looks] of HALVES.entries()) test(`at ${width} px, the ${NTH[n]} looks: each target is 44 px or more and takes the finger, no control of a normal kind is higher than 56 px, no word is cut or out of its place, and all looks have the same targets in the same places`, async ({ page }) => {
  test.slow();
  await open(page, { width });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  let first: Record<string, number[][]> | undefined;
  for (const look of [LOOKS[0], ...looks.filter(l => l !== LOOKS[0])]) {
    const places: Record<string, number[][]> = {};
    for (const state of ['glossary', 'picture-dictionary', 'large', 'film', 'language']) {
      const at = host(page, look, partOf(state));
      await at.scrollIntoViewIfNeeded();
      if (state === 'large') await STATES.large(at);
      const found = await at.evaluate((h, large) => {
        const root = h.shadowRoot!, scope = large ? root.querySelector('dialog')! : root, box = (large ? scope as Element : h).getBoundingClientRect(), own = (e: Element) => e.checkVisibility() && (large || !e.closest('dialog'));
        const all = [...scope.querySelectorAll<HTMLElement>('button, a, input')].filter(own), size = all.map(e => e.getBoundingClientRect()), name = (e: Element) => (e.textContent || e.getAttribute('aria-label') || e.tagName).slice(0, 30);
        const small = all.filter((_, i) => size[i].width < 43.9 || size[i].height < 43.9).map(name), big = all.filter((e, i) => !e.matches('[data-sign], [data-play]') && size[i].height > 56.1).map(name);
        const left = size.map(r => [Math.round(r.left - box.left), Math.round(r.top - box.top)]);
        const missed = all.filter(e => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), hit = root.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !hit || !(e === hit || e.contains(hit)); }).map(name);
        for (const e of scope.querySelectorAll('[data-el="strip"], [data-el="list"], [data-el="page"], [data-el="beside"]')) e.scrollTo(0, 0);
        const cut = [...scope.querySelectorAll<HTMLElement>('span, p, b, a, h2, h3, li, button, dt, dd')].filter(e => { const r = e.getBoundingClientRect(); return own(e) && !e.closest('[data-el="strip"]') && !e.matches('[data-el="said"]') && r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5 || getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 1); }).map(e => e.outerHTML.slice(0, 80));
        return { small, big, missed, cut, left };
      }, state === 'large');
      expect({ look, state, small: found.small, big: found.big, missed: found.missed, cut: found.cut }).toEqual({ look, state, small: [], big: [], missed: [], cut: [] });
      places[state] = found.left;
      if (state === 'large') await page.keyboard.press('Escape');
    }
    first ??= places;
    for (const state of Object.keys(places)) expect(places[state].length, `${look} ${state}`).toBe(first[state].length);
    // a name is as wide as its face: what stands after another one in a line goes with it. The rest has one place
    for (const [state, take] of [['picture-dictionary', 1], ['large', 3]] as const) expect(Math.max(...places[state].slice(0, take).map(([x], i) => Math.abs(x - first![state][i][0]))), `${look} ${state}`).toBeLessThanOrEqual(8);
  }
});

const WORDS = 'span, p, b, a, h2, h3, button, li, mark, dt, dd';
for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, the ${NTH[n]} looks: each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, also a word that is marked, a group with nothing in it and the words in the empty field`, async ({ page }) => {
  test.slow();
  await open(page, { mode });
  const poor: string[] = [];
  for (const look of looks) for (const state of Object.keys(STATES)) {
    const at = host(page, look, partOf(state));
    await at.evaluate(h => h.scrollIntoView({ block: 'center' }));
    await STATES[state](at);
    const large = state === 'large', words = await at.evaluate((h, [WORDS, large]) => {
      const root = h.shadowRoot!, scope = large ? root.querySelector('dialog')! : root, box = h.getBoundingClientRect(), out: any[] = [], c = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
      const ink = (color: string) => { c.clearRect(0, 0, 1, 1); c.fillStyle = color; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data; };
      const seen = (e: Element) => { let see = 1; for (let up: Element | null = e; up; up = up.parentElement) see *= Number(getComputedStyle(up).opacity); return see; };
      const put = (text: string, r: DOMRect, s: CSSStyleDeclaration, see: number) => { const [red, green, blue, alpha] = ink(s.color), size = parseFloat(s.fontSize); out.push({ text, x: r.x, y: r.y, w: r.width, h: r.height, ink: [red, green, blue], see: see * alpha / 255, large: size >= 24 || size >= 18.66 && Number(s.fontWeight) >= 700 }); };
      for (const e of scope.querySelectorAll<HTMLElement>(WORDS as string)) {
        const text = [...e.childNodes].find(x => x.nodeType === 3 && x.textContent!.trim());
        if (!text || !e.checkVisibility() || !large && e.closest('dialog') || e.matches('[data-el="said"]') && e.clientWidth < 2) continue;
        const range = document.createRange(); range.selectNodeContents(text); const r = range.getClientRects()[0], inner = (e.closest('[data-el="list"], [data-el="page"], [data-el="beside"]') ?? h).getBoundingClientRect();
        // what is off in the large view has no rule, as in WCAG
        if (!r || r.width < 3 || e.closest('[data-el="foot"] > [aria-disabled="true"]') || !large && (r.top < inner.top || r.bottom > Math.min(inner.bottom, box.bottom) || r.left < box.left || r.right > box.right)) continue;
        put(`${e.textContent!.slice(0, 24)} <${e.tagName.toLowerCase()}>`, r, getComputedStyle(e), seen(e));
      }
      const input = !large && root.querySelector<HTMLInputElement>('[data-el="search"]');
      if (input && !input.value) { const r = input.getBoundingClientRect(), s = getComputedStyle(input, '::placeholder'); put('the empty field', new DOMRect(r.x + 48, r.y + 12, 90, 24), s, Number(s.opacity)); }
      const clear = new CSSStyleSheet(); clear.replaceSync(`${WORDS}, input, input::placeholder { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } li::marker { color: transparent !important; }`); root.adoptedStyleSheets = [...root.adoptedStyleSheets, clear];
      return out;
    }, [WORDS, large] as const);
    expect(words.length, `${look} ${state}`).toBeGreaterThan(3);
    const shot = (await page.screenshot()).toString('base64');
    poor.push(...await page.evaluate(async ([src, words, name]) => {
      const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!; c.drawImage(img, 0, 0);
      const { data, width } = c.getImageData(0, 0, img.width, img.height), light = (c: number[]) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return (words as any[]).flatMap(w => {
        const all: number[] = [];
        for (let y = Math.ceil(w.y + w.h * 0.2); y < w.y + w.h * 0.85; y += 2) for (let x = Math.ceil(w.x); x < w.x + w.w; x += 2) { const i = (y * width + x) * 4, back = [data[i], data[i + 1], data[i + 2]]; if (!(i + 2 < data.length)) continue; const ink = back.map((b, k) => b + (w.ink[k] - b) * w.see), a = light(back), b = light(ink); all.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)); }
        all.sort((a, b) => a - b); const worst = all[Math.floor(all.length / 10)];
        return worst < (w.large ? 3 : 4.5) ? [`${name}: ${w.text} ${worst.toFixed(2)}`] : [];
      });
    }, [shot, words, `${look} ${state}`] as const));
    await at.evaluate(h => { const r = h.shadowRoot!; r.adoptedStyleSheets = r.adoptedStyleSheets.slice(0, -1); });
    if (large) await page.keyboard.press('Escape');
    if (partOf(state) === 'glossary') await at.locator('[data-el="search"]').fill('');
  }
  expect(poor).toEqual([]);
});

for (const mode of ['light', 'dark'] as const) for (const [n, looks] of HALVES.entries()) test(`${mode}, the ${NTH[n]} looks: with no colour one still sees where one reads, a group with nothing in it, a mark, the language that is on, an end of the way, the focus and a finger`, async ({ page }) => {
  test.slow();
  await open(page, { mode });
  const same: string[] = [];
  /** The grey of a place on the screen. The words are away, so that only the drawing counts. */
  const grey = async (at: Locator, w: number, h: number, left = false) => { await at.evaluate(e => e.scrollIntoView({ block: 'nearest' })); const b = (await at.boundingBox())!, shot = (await page.screenshot({ clip: { x: left ? b.x : b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - h / 2, width: w, height: h } })).toString('base64'); return page.evaluate(async src => { const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode(); const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!; c.drawImage(img, 0, 0); const { data } = c.getImageData(0, 0, img.width, img.height); return Array.from({ length: data.length / 4 }, (_, i) => Math.round(data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11)); }, shot); };
  const differ = (a: number[], b: number[]) => a.filter((v, i) => Math.abs(v - b[i]) > 40).length;
  const blank = (at: Locator) => at.evaluate(h => { const s = new CSSStyleSheet(); s.replaceSync(':is([data-to], [data-by], [data-word], mark) { -webkit-text-fill-color: transparent !important; } [data-el="strip"] > [data-to], [data-el="choices"] > [data-to] { flex: none; width: 120px !important; } [data-to] > * { visibility: hidden; }'); h.shadowRoot!.adoptedStyleSheets = [...h.shadowRoot!.adoptedStyleSheets, s]; });
  for (const look of looks) {
    const book = host(page, look, 'glossary');
    await book.evaluate(h => h.scrollIntoView({ block: 'center' }));
    await blank(book);
    const on = await grey(book.locator('[data-to="stand"]'), 120, 44), free = await grey(book.locator('[data-to="punch"]'), 120, 44);
    await book.locator('[data-to="stand"]').focus(); await page.keyboard.press('ArrowRight');
    const focus = await grey(book.locator('[data-to="punch"]'), 120, 44);
    const by = book.locator('[data-by]'), order = [await grey(by.nth(0), 60, 44, true), await grey(by.nth(1), 60, 44, true)], word = book.locator('[data-term="mae-geri"] [data-reading]');
    await book.locator('[data-to="kick"]').click(); await word.evaluate(e => { (e as HTMLElement).style.webkitTextFillColor = 'transparent'; });
    const plain = await grey(word, 70, 24, true);
    await book.locator('[data-el="search"]').fill('maeger'); await expect(book.locator('mark')).toHaveCount(1);
    const off = await grey(book.locator('[data-to="stand"]'), 120, 44), mark = await grey(word, 70, 24, true);
    for (const [name, a, b, most] of [['on', free, on, 60], ['off', free, off, 60], ['off and on', on, off, 60], ['focus', free, focus, 100], ['order', order[0], order[1], 60], ['mark', plain, mark, 12]] as const) if (differ(a, b) < most) same.push(`${look} ${name}: ${differ(a, b)}`);
    const words = host(page, look, 'language');
    await words.evaluate(h => h.scrollIntoView({ block: 'center' })); await blank(words);
    const two = [await grey(words.locator('[data-to="en"]'), 100, 44), await grey(words.locator('[data-to="pt"]'), 100, 44)];
    if (differ(two[0], two[1]) < 60) same.push(`${look} language: ${differ(two[0], two[1])}`);
    const signs = host(page, look, 'picture-dictionary');
    await signs.evaluate(h => h.scrollIntoView({ block: 'center' })); await signs.locator('[data-sign="on"]').click(); await blank(signs);
    const end = await grey(signs.locator('[data-el="before"]'), 160, 52), way = await signs.locator('[data-el="after"]').click().then(() => signs.locator('[data-el="close"]').focus()).then(() => page.mouse.move(1, 1)).then(() => grey(signs.locator('[data-el="before"]'), 160, 52));
    if (differ(end, way) < 60) same.push(`${look} an end: ${differ(end, way)}`);
    await page.keyboard.press('Escape');
    const film = host(page, look, 'film').locator('[data-play]');
    await film.evaluate(e => e.scrollIntoView({ block: 'center' }));
    await host(page, look, 'film').locator('[data-page]').focus(); await page.keyboard.press('Shift+Tab'); const near = await grey(film, 350, 194), wide = await film.evaluate(e => (e as HTMLElement).blur()).then(() => grey(film, 350, 194));
    if (differ(near, wide) < 400) same.push(`${look} the focus of the film: ${differ(near, wide)}`);
    const b = (await film.boundingBox())!; const up = await grey(film, 320, 180); await page.mouse.move(b.x + 150, b.y + 60); await page.mouse.down(); const down = await grey(film, 320, 180); await page.mouse.move(1, 1); await page.mouse.up();
    if (up.filter((v, i) => Math.abs(v - down[i]) > 4).length < 100) same.push(`${look} a finger on the film: ${up.filter((v, i) => Math.abs(v - down[i]) > 4).length}`);
  }
  expect(same).toEqual([]);
});

test('a plate is light by day and by night, so a picture in black ink can be seen; what a person does in one look does not change the other', async ({ page }) => {
  await open(page, { mode: 'dark' });
  const dark = await page.locator('[data-sign="on"] [data-plate]').evaluateAll(all => all.map(p => { const c = new OffscreenCanvas(1, 1).getContext('2d')!; c.fillStyle = getComputedStyle(p).backgroundColor; c.fillRect(0, 0, 1, 1); return Math.min(...c.getImageData(0, 0, 1, 1).data.slice(0, 3)); }).filter(v => v < 200).length);
  expect(dark).toBe(0);
  await host(page, 'wado', 'glossary').locator('[data-el="search"]').fill('kick'); await expect(host(page, 'wado', 'glossary').locator('[data-el="left"]')).toHaveText('6 of 42 terms');
  await expect(host(page, 'ram', 'glossary').locator('[data-el="left"]')).toHaveText('42 terms');
  await host(page, 'wado', 'language').locator('[data-to="pt"]').click(); await expect(host(page, 'wado', 'language').locator('h2')).toHaveText('Passeio na maré baixa'); await expect(host(page, 'ram', 'language').locator('h2')).toHaveText('Out at low tide');
});
