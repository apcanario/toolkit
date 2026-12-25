// What an agent found that tried to break the four parts of step I10, each as a test: data that come in the middle of things, keyboards of phones, other letters, bars that stand still, a part that goes and comes back.
import { expect, test } from '@playwright/test';
import { FILM, focused, open, run, SIGNS, TERMS, told, WORDS } from './book-page';

const PH = { width: 390, height: 844 }, BOX = 'height: 500px', P = 'picture-dictionary' as const, L = 'language' as const, F = 'film' as const;
const BAR = '<div data-part="language" data-el="language" aria-label="x"><div data-el="bar"><div data-el="choices"></div><p data-el="said" role="status"></p></div></div>', lines = Array.from({ length: 30 }, (_, i) => `<p id="p${i}" data-t="p${i}">Line ${i}. Short.</p>`).join('');
const val = (p: any) => run(p, `part.querySelector('[data-el="search"]').value`);
for (const part of ['glossary', 'picture-dictionary'] as const) {
test(`${part} android composition`, async ({ page, browserName }) => {
  await open(page, part, { box: BOX }); await page.focus('[data-el="search"]');
  // in Chromium the keyboard of a phone itself; elsewhere the events that it makes
  const c = browserName === 'chromium' ? await page.context().newCDPSession(page) : null;
  for (const t of ['w', 'wa', 'wat', 'wate', 'water']) if (c) await c.send('Input.imeSetComposition', { text: t, selectionStart: t.length, selectionEnd: t.length }); else await run(page, `(() => { const at = part.querySelector('[data-el="search"]'); if (${t.length} === 1) at.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, composed: true })); at.dispatchEvent(new CompositionEvent('compositionupdate', { bubbles: true, composed: true, data: '${t}' })); at.value = '${t}'; at.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, isComposing: true, inputType: 'insertCompositionText', data: '${t}' })); })()`);
  await page.waitForTimeout(600);
  expect(await val(page)).toBe('water');
  expect(await page.textContent('[data-el="left"]')).toMatch(/of|Nothing/);
});
test(`${part} fill while search waits`, async ({ page }) => {
  await open(page, part, { box: BOX }); await page.focus('[data-el="search"]');
  await page.keyboard.type('water'); await run(page, `lib.fill(part, DATA)`);
  expect(await val(page)).toBe('water');
});
test(`${part} listener fills on find`, async ({ page }) => {
  await open(page, part, { box: BOX, script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'find') lib.fill(part, DATA); });` }); await page.focus('[data-el="search"]');
  await page.keyboard.type('water'); await page.waitForTimeout(300);
  expect(await val(page)).toBe('water'); expect(await page.textContent('[data-el="left"]')).toMatch(/of|Nothing/);
});
test(`${part} removed and put back: strip follows page`, async ({ page }) => {
  await page.setViewportSize(PH); await open(page, part, { after: '<div style="height:2000px"></div>' });
  await run(page, `window.up = part.parentElement; part.remove(); scrollTo(0, 10)`); await page.waitForTimeout(100);
  await run(page, `up.append(part); lib.fill(part, DATA); scrollTo(0, 0)`); await page.waitForTimeout(100);
  const sections = await run(page, `(() => { const s = [...part.querySelectorAll('[data-section]')].at(-1); scrollTo(0, scrollY + s.getBoundingClientRect().top - part.querySelector('[data-el="head"]').offsetHeight + 20); return s.dataset.section; })()`); await page.waitForTimeout(200);
  expect(await run(page, `part.querySelector('[aria-current]').dataset.to`)).toBe(sections);
});
test(`${part} hidden panel shown later`, async ({ page }) => {
  await open(page, part, { box: 'display:none' }); await run(page, `part.parentElement.style.display = 'block'`); await page.waitForTimeout(200);
  expect(await run(page, `part.querySelector('[aria-current]')?.dataset.to`)).toBe(await run(page, `part.querySelector('[data-to]').dataset.to`));
});
test(`${part} filled before it is in the page: one stop`, async ({ page }) => {
  await open(page, part, {}); await run(page, `(() => { const n = part.cloneNode(true); n.querySelector('[data-el="strip"]').replaceChildren(); n.querySelector('[data-el="list"]').replaceChildren(); lib.fill(n, DATA); part.replaceWith(n); window.n = n; })()`); await page.waitForTimeout(200);
  expect(await run(page, `[...n.querySelectorAll('[data-to]')].filter(b => b.tabIndex === 0).length`)).toBe(1);
});
test(`${part} rtl wide page: jump`, async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 }); await open(page, part, { before: '<div dir="rtl">', after: '</div><div style="height:2000px"></div>' });
  await page.click('[data-to]:nth-child(2)'); await page.waitForTimeout(100);
  expect(await run(page, `Math.round([...part.querySelectorAll('[data-section]')][1].getBoundingClientRect().top)`)).toBeLessThan(10);
});
if (part === 'glossary') test(`${part} scroll box in shadow root: strip follows`, async ({ page }) => {
  await page.setViewportSize(PH); await open(page, part, { shadow: true, box: '', before: '<div id="sc" style="height:600px;overflow:auto"><div id="in"></div></div>' });
  await run(page, `root.getElementById('in').append(part); lib.fill(part, DATA)`); await page.waitForTimeout(100);
  await run(page, `(() => { root.getElementById('sc').scrollTop = 1e6; })()`); await page.waitForTimeout(200);
  expect(await run(page, `part.querySelector('[aria-current]').dataset.to`)).not.toBe(await run(page, `part.querySelector('[data-to]').dataset.to`));
});
test(`${part} strip focus, one group left`, async ({ page }) => {
  await open(page, part, { box: BOX }); await page.focus('[data-to][tabindex="0"]');
  await run(page, `(() => { const k = DATA.terms ? 'terms' : 'signs', g = DATA.groups[0].id; lib.fill(part, { ...DATA, groups: [DATA.groups[0]], [k]: DATA[k].filter(x => x.group === g) }); })()`);
  expect(await focused(page)).not.toBe('');
});
test(`${part} refill keeps focus in list`, async ({ page }) => {
  await open(page, part, { box: BOX });
  if (part === 'glossary') { await page.focus('[data-to][tabindex="0"]'); await page.keyboard.press('Enter'); } else await page.focus('[data-sign="way2"]');
  expect(await focused(page)).not.toBe('');
  await run(page, `lib.fill(part, DATA)`);
  expect(await focused(page)).not.toBe('');
});
test(`${part} no obscured focus on shift tab`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 }); await open(page, part, { after: '<button id="end">e</button><div style="height:1000px"></div>' });
  await page.focus('#end'); const bad: any[] = [];
  for (let i = 0; i < 15; i++) { await page.keyboard.press('Shift+Tab'); const r = await run(page, `(() => { const a = document.activeElement, h = part.querySelector('[data-el="head"]'); if (h.contains(a)) return null; return [a.dataset.sign, a.getBoundingClientRect().bottom, h.getBoundingClientRect().bottom]; })()`); if (r && r[1] <= r[2]) bad.push(r); }
  expect(bad).toEqual([]);
});
test(`${part} zoom 400: head share`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 }); await open(page, part, {});
  await run(page, `scrollTo(0, 400)`); await page.waitForTimeout(100);
  expect(await run(page, `part.querySelector('[data-el="head"]').getBoundingClientRect().bottom / innerHeight`)).toBeLessThan(0.5);
});
test(`${part} empty data`, async ({ page }) => {
  await open(page, part, { data: { [part === 'glossary' ? 'terms' : 'signs']: [] } });
  expect(await run(page, `getComputedStyle(part.querySelector('[data-all]').parentElement).display + '|' + part.querySelector('[data-none]')?.innerText + '|' + part.querySelector('[data-el="left"]').textContent`)).toMatch(/^none/);
});
test(`${part} page: refill with the part lower on the page`, async ({ page }) => {
  await page.setViewportSize(PH); await open(page, part, { before: '<div style="height:600px">article</div>', after: '<div style="height:3000px"></div>' });
  await run(page, `lib.fill(part, DATA)`); expect(await run(page, 'scrollY')).toBe(0);
});
test(`${part} page: refill when reading under the part`, async ({ page }) => {
  await page.setViewportSize(PH); await open(page, part, { after: '<div style="height:3000px"></div>' });
  await run(page, `scrollTo(0, part.getBoundingClientRect().bottom + 500)`); const y = await run(page, 'scrollY');
  await run(page, `lib.fill(part, DATA)`); expect(await run(page, 'scrollY')).toBe(y);
});
}
test('same call again with by/text keeps', async ({ page }) => {
  await open(page, 'glossary', { box: BOX, data: { ...TERMS, by: 'group', text: '' } });
  await page.click('[data-by="letter"]'); await page.fill('[data-el="search"]', 'saw'); await page.waitForTimeout(200);
  await run(page, 'lib.fill(part, DATA)');
  expect([await run(page, `part.querySelector('[data-by][aria-checked=true]').dataset.by`), await val(page)]).toEqual(['letter', 'saw']);
});
test('choose by while typed', async ({ page }) => {
  await open(page, 'glossary', { box: BOX }); await page.focus('[data-el="search"]'); await page.keyboard.type('saw'); await run(page, `lib.choose(part, { by: 'letter' })`); await page.waitForTimeout(300);
  expect([await val(page), await page.textContent('[data-el="left"]')]).toEqual(['saw', '2 of 18 terms']);
});
test('swedish letters', async ({ page }) => {
  await open(page, 'glossary', { data: { lang: 'sv', terms: ['Öl', 'Penna', 'Zebra', 'Åka', 'Arm'].map(term => ({ term, meaning: 'x' })) } });
  expect(await run(page, `[...part.querySelectorAll('[data-heading]')].map(h => h.textContent).join('')`)).toBe('APZÅÖ');
});
test('turkish letters', async ({ page }) => {
  await open(page, 'glossary', { data: { lang: 'tr', terms: ['için', 'ısı'].map(term => ({ term, meaning: 'x' })) } });
  expect(await run(page, `[...part.querySelectorAll('[data-heading]')].map(h => h.textContent).join('')`)).toBe('Iİ');
});
for (const [q, t] of [['strasse', 'Straße'], ['ΟΔΟΣ', 'οδός'], ['كتاب', 'كِتَاب'], ['oresund', 'Øresund'], ['ISTANBUL', 'İstanbul'], ['ısı', 'ISI'], ['fi', 'ﬁn'], ['한', '한국'], ['👍', 'ok 👍🏽 yes'], ['lodz', 'Łódź']] as const) test(`find ${q} in ${t}`, async ({ page }) => {
  await open(page, 'glossary', { data: { terms: [{ term: t, meaning: 'x' }] } }); await page.fill('[data-el="search"]', q); await page.keyboard.press('Enter');
  const m = await run(page, `[...part.querySelectorAll('mark')].map(m => m.textContent)`); expect(m.length).toBeGreaterThan(0);
});
test('dbg', async ({ page }) => {
  await page.setViewportSize(PH); await open(page, 'glossary', { after: '<div style="height:3000px"></div>' });
  await run(page, `window.up = part.parentElement; part.remove(); scrollTo(0, 10)`); await page.waitForTimeout(200);
  await run(page, `up.append(part); scrollTo(0, 0)`); await page.waitForTimeout(200);
  await run(page, `(() => { const s = [...part.querySelectorAll('[data-section]')].at(-1); scrollTo(0, s.getBoundingClientRect().top + scrollY); })()`); await page.waitForTimeout(200);
  expect(await run(page, `part.querySelector('[aria-current]').dataset.to`)).toBe('joint');
});
test('mouse swipe released outside the window', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 }); await open(page, P, { box: BOX }); await page.click('[data-sign="way2"]');
  await page.mouse.move(500, 400); await page.mouse.down(); await page.mouse.move(300, 400, { steps: 5 }); await page.mouse.move(100, 400, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(100);
  expect(await run(page, `part.querySelector('dialog').open + part.querySelector('[data-el="about"] [data-name]').textContent`)).toBe('trueWay 4');
});
test('fill without the open sign: focus', async ({ page }) => {
  await open(page, P, { box: BOX }); await page.focus('[data-sign="way2"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(50);
  await run(page, `lib.fill(part, { ...DATA, signs: DATA.signs.filter(s => s.id !== 'way2') })`); await page.waitForTimeout(100);
  expect(await focused(page)).not.toBe('');
});
test('listener removes the part at open', async ({ page }) => {
  const errs: string[] = []; page.on('pageerror', e => errs.push(String(e)));
  await open(page, P, { box: BOX, script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'open') part.remove(); });` }); await page.click('[data-sign="way2"]'); await page.waitForTimeout(50);
  expect(errs).toEqual([]);
});
test('part moved while open', async ({ page }) => {
  await open(page, P, { box: BOX }); await page.click('[data-sign="way2"]'); await run(page, `(() => { const u = part.parentElement; part.remove(); u.append(part); })()`); await page.waitForTimeout(50);
  expect(await run(page, `(() => { const d = part.querySelector('dialog'); return [d.open, d.matches(':modal')].join() })()`)).toMatch(/true,true|false,false/);
});
test('320x256 picture in the large view', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 }); await open(page, P, {}); await run(page, `lib.show(part, 'way2')`);
  const b = await run(page, `(() => { const r = part.querySelector('[data-el="stage"] img').getBoundingClientRect(), f = part.querySelector('[data-el="foot"]').getBoundingClientRect(); return [r.height, f.bottom]; })()`);
  expect(b[0]).toBeGreaterThan(48);
});
test('swipe while zoomed', async ({ page, browser, browserName }) => {
  const ctx = await browser.newContext({ viewport: PH, hasTouch: true, isMobile: true }); page = await ctx.newPage();
  await open(page, P, { box: BOX }); await page.tap('[data-sign="way2"]'); const c = browserName === 'chromium' ? await ctx.newCDPSession(page) : null;
  // in Chromium a real page made larger and a real finger; elsewhere the page says so, and the events of a finger
  if (c) await c.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 }); else await run(page, `Object.defineProperty(visualViewport, 'scale', { get: () => 2 }), 0`);
  await page.waitForTimeout(100);
  expect(await run(page, 'visualViewport.scale')).toBeGreaterThan(1.5);
  const t = (type: string, x: number) => c ? c.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 400 }] }) : run(page, `part.querySelector('[data-el="stage"]').dispatchEvent(new PointerEvent('${{ touchStart: 'pointerdown', touchMove: 'pointermove', touchEnd: 'pointerup' }[type]}', { bubbles: true, composed: true, cancelable: true, isPrimary: true, pointerId: 7, pointerType: 'touch', clientX: ${x || 100}, clientY: 400 })), 0`);
  await t('touchStart', 300); for (let x = 290; x >= 100; x -= 20) await t('touchMove', x); await t('touchEnd', 0); await page.waitForTimeout(150);
  expect(await run(page, `part.querySelector('[data-el="about"] [data-name]').textContent`)).toBe('Way 3'); await ctx.close();
});
test('show in hidden panel blocks page', async ({ page }) => {
  await open(page, P, { box: 'display:none', after: '<button id="x" onclick="window.hit=1">x</button>' }); await run(page, `lib.show(part, 'way2')`);
  await page.mouse.click(10, 60); await page.click('#x', { timeout: 1000 }).catch(() => {}); expect(await run(page, 'window.hit')).toBe(1);
});
test('fill with the view open says it again', async ({ page }) => {
  await open(page, P, { box: BOX }); await page.click('[data-sign="way2"]');
  await run(page, `window.n = 0; new MutationObserver(r => n += r.length).observe(part.querySelector('[data-el="about"]'), { subtree: true, childList: true, characterData: true }); lib.fill(part, DATA)`); await page.waitForTimeout(50);
  expect(await run(page, 'n')).toBe(0);
});
test('gone picture, what one sees', async ({ page }) => {
  await open(page, P, { box: BOX, data: { signs: [{ id: 'a', name: 'A', looks: 'An arm', pictures: ['http://book.test/gone.svg'] }] } }); await page.click('[data-sign]'); await page.waitForTimeout(100);
  await expect(page.getByRole('img', { name: 'An arm' })).toHaveCount(1);
});
test('search pending when sign opened; close focus', async ({ page }) => {
  await open(page, P, { box: BOX }); await page.focus('[data-el="search"]'); // the last letter and the tap in one task: on a slow machine the search was over before the tap, and had hidden the sign
  await page.keyboard.type('w'); await run(page, `(() => { const s = part.querySelector('[data-el="search"]'); s.value = 'water'; s.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); part.querySelector('[data-sign="way0"]').click(); })()`); await expect(page.locator('[data-el="large"]')).toBeVisible(); await page.waitForTimeout(200);
  await page.keyboard.press('Escape'); await page.waitForTimeout(100); expect(await focused(page)).not.toBe('');
});

const hosts = async (page: any, handler?: any) => { const seen: string[] = []; page.on('request', (r: any) => { if (!r.url().startsWith('http://book.test')) seen.push(r.url()); }); await page.route('http://films.test/**', handler ?? ((r: any) => r.fulfill({ contentType: 'text/html', body: '<button>p</button>' }))); return seen; };
test('host refuses', async ({ page, browserName }) => {
  await hosts(page, (r: any) => r.abort('connectionrefused')); await open(page, F); await page.click('[data-play]');
  // Chromium tells the page that a frame has loaded also when the host refuses; WebKit says nothing, so the part waits its 15 s and says that the film does not come
  await expect(page.locator('[data-el="said"]')).toHaveText(browserName === 'webkit' ? /The film does not come/ : /If nothing shows/, { timeout: 20_000 });
});
test('base href', async ({ page }) => {
  const seen = await hosts(page, (r: any) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' })); 
  await open(page, F, { script: `const b = document.createElement('base'); b.href = 'http://films.test/'; document.head.append(b);` }).catch(() => {}); await page.waitForTimeout(300);
  expect(seen).toEqual([]);
});
test('fill another src while playing: focus on stop', async ({ page }) => {
  await hosts(page); await open(page, F); await page.click('[data-play]'); await page.focus('[data-stop]'); await run(page, `lib.fill(part, { ...DATA, src: 'http://films.test/embed/43' })`); expect(await focused(page)).not.toBe('');
});
test('text of the former film', async ({ page }) => {
  await hosts(page); await open(page, F); await run(page, `lib.fill(part, { name: 'Other', src: 'http://films.test/embed/43' })`); expect(await page.textContent('[data-el="text"]')).toBe('');
});
test('fail with focus on Stop', async ({ page }) => {
  await open(page, F, { data: { ...FILM, src: 'http://films.test/a.mp4' } }); await page.route('http://films.test/**', async r => { await new Promise(f => setTimeout(f, 600)); await r.abort().catch(() => {}); });
  await page.click('[data-play]'); await page.focus('[data-stop]'); await page.waitForTimeout(1200); expect(await run(page, `lib.state(part)`)).toBe('late'); expect(await focused(page)).not.toBe('');
});
const two = `const two = part.parentElement.cloneNode(true); part.parentElement.after(two); window.b = two.querySelector('[data-part]'); lib.fill(b, { ...DATA, name: 'Two', src: 'http://films.test/embed/2' });`;
test('removed while playing, other plays, put back', async ({ page }) => {
  await hosts(page); await open(page, F, { script: two }); await run(page, 'lib.play(part); window.up = part.parentElement; part.remove(); lib.play(b); up.append(part);'); await page.waitForTimeout(200);
  expect(await run(page, `document.querySelectorAll('iframe').length`)).toBe(1);
});
test('put back plays by itself', async ({ page }) => {
  const seen = await hosts(page); await open(page, F); await run(page, 'lib.play(part)'); await page.waitForTimeout(200); await run(page, 'window.up = part.parentElement; part.remove()'); await page.waitForTimeout(100); const n = seen.length; await run(page, 'up.append(part)'); await page.waitForTimeout(200); expect(seen.length).toBe(n);
});
test('same src, other still', async ({ page }) => { await hosts(page); await open(page, F); await run(page, `lib.fill(part, { ...DATA, still: '/other.svg' })`); expect(await run(page, `part.querySelector('[data-still]').getAttribute('src')`)).toContain('other'); });
test('back online while away', async ({ page, context }) => {
  await hosts(page); await open(page, F); await context.setOffline(true); await page.click('[data-play]'); await run(page, 'window.up = part.parentElement; part.remove()'); await context.setOffline(false); await page.waitForTimeout(200); await run(page, 'up.append(part)');
  expect(await page.textContent('[data-el="said"]')).not.toContain('no network');
});
test('other play with focus on Stop of the first', async ({ page }) => { await hosts(page); await open(page, F, { script: two }); await page.locator('[data-play]').first().click(); await page.locator('[data-stop]').first().focus(); await run(page, 'lib.play(b)'); expect(await focused(page)).not.toBe(''); });
test('listener of stop-other fills this one', async ({ page }) => {
  await hosts(page); await open(page, F, { script: two + `part.addEventListener('partchange', e => { if (e.detail.phase === 'stop') lib.fill(b, { ...DATA, src: 'http://films.test/embed/3' }); });` });
  await run(page, 'lib.play(part)'); await run(page, 'lib.play(b)'); await page.waitForTimeout(200); expect(await run(page, `[!!b.querySelector('iframe'), !b.querySelector('[data-stop]').hidden, lib.state(b)].join()`)).toMatch(/true,true,(waits|plays)|false,false,rest/);
  await run(page, 'lib.stop(b)'); expect(await run(page, `b.querySelectorAll('iframe').length`)).toBe(0);
});
test('autoplay param rewrites', async ({ page }) => { const seen = await hosts(page); await open(page, F, { data: { ...FILM, src: 'http://films.test/e?list=a%20b&rel' } }); await page.click('[data-play]'); await page.waitForTimeout(200); expect(seen[0]).toContain('list=a%20b&rel'); });
const { at: _, ...NOAT } = WORDS;
const go = (l: string) => `lib.change(part, '${l}')`;
test('same call again keeps', async ({ page }) => { await open(page, L, { box: 'height:400px' }); await run(page, go('pt-PT')); await run(page, 'lib.fill(part, DATA)'); expect(await run(page, 'lib.at(part)')).toBe('pt-PT'); });
test('refill keeps focus', async ({ page }) => { await open(page, L, { box: 'height:400px', data: NOAT }); await page.focus('[data-to="en"]'); await run(page, 'lib.fill(part, DATA)'); expect(await focused(page)).not.toBe(''); });
test('fill in changed listener', async ({ page }) => { await open(page, L, { box: 'height:400px', data: NOAT, script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'changed') lib.fill(part, DATA); });` }); await page.focus('[data-to="en"]'); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Português'); });
test('fill while a promise waits', async ({ page }) => {
  await open(page, L, { box: 'height:400px', data: NOAT, script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'change') e.detail.until = new Promise(r => window.done = r); });` });
  await page.click('[data-to="pt-PT"]'); await run(page, 'lib.fill(part, DATA); done()'); await page.waitForTimeout(100); expect(await run(page, 'lib.at(part)')).toBe('pt-PT');
});
test('words by until are lost at refill', async ({ page }) => {
  const { 'pt-PT': pt, ...rest } = WORDS.words as any;
  await open(page, L, { box: 'height:400px', data: { ...NOAT, words: rest }, script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'change') e.detail.until = Promise.resolve(${JSON.stringify(pt)}); });` });
  await page.click('[data-to="pt-PT"]'); await page.waitForTimeout(100); await run(page, 'lib.fill(part, DATA)'); expect([await run(page, 'lib.at(part)'), await page.textContent('h1')]).toEqual(['pt-PT', 'A loja']);
});
test('overflow-anchor after two quick changes', async ({ page }) => { await open(page, L, { box: 'height:400px' }); await run(page, `${go('pt-PT')}; ${go('en')}`); await page.waitForTimeout(300); expect(await run(page, `document.documentElement.style.overflowAnchor`)).toBe(''); });
test('overflow-anchor after until', async ({ page }) => { await open(page, L, { box: 'height:400px', script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'change') e.detail.until = Promise.resolve(); });` }); await page.click('[data-to="pt-PT"]'); await page.waitForTimeout(300); expect(await run(page, `document.documentElement.style.overflowAnchor`)).toBe(''); });
test('until gives a function that throws', async ({ page }) => { await open(page, L, { box: 'height:400px', script: `part.addEventListener('partchange', e => { if (e.detail.phase === 'change') e.detail.until = Promise.resolve(() => { throw new Error('no'); }); });` }); await page.click('[data-to="pt-PT"]'); await page.waitForTimeout(300); expect([await page.locator('[aria-busy]').count(), (await told(page)).at(-1).phase]).toEqual([0, 'fail']); });
const held = async (page: any, id: string, l = 'pt-PT') => { const a = await run(page, `document.getElementById('${id}').getBoundingClientRect().top`); await run(page, go(l)); await page.waitForTimeout(100); const b = await run(page, `document.getElementById('${id}').getBoundingClientRect().top`); return Math.abs(a - b); };
test('sticky site header with h1, switch in a fixed bar at the foot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page, L, { bare: BAR, box: 'position:fixed;bottom:0;left:0;right:0;background:white', before: `<header style="position:sticky;top:0;background:white;height:56px"><h2 style="margin:0">Shop</h2></header>${lines}` });
  await run(page, `document.getElementById('p12').scrollIntoView(); scrollBy(0, -70)`); expect(await held(page, 'p12')).toBeLessThan(2);
});
test('sticky nav at the side, switch in sticky bar', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await open(page, L, { bare: BAR, box: 'position:fixed;bottom:0;left:0;right:0;background:white', before: `<div style="display:grid;grid-template-columns:200px 1fr"><nav style="position:sticky;top:0;align-self:start"><ul><li>One</li><li>Two</li></ul></nav><div>${lines}</div></div>` });
  await run(page, `document.getElementById('p12').scrollIntoView(); scrollBy(0, -10)`); expect(await held(page, 'p12')).toBeLessThan(2);
});
test('the same, the switch in the sticky header, side nav under it', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await open(page, L, { bare: BAR, box: 'display:contents', before: `<div style="position:sticky;top:0;background:white;z-index:2" id="hd">`, after: `</div><div style="display:grid;grid-template-columns:200px 1fr"><nav style="position:sticky;top:60px;align-self:start"><ul><li>One</li><li>Two</li></ul></nav><div>${lines}</div></div>` });
  await run(page, `document.getElementById('p12').scrollIntoView(); scrollBy(0, -70)`); expect(await held(page, 'p12')).toBeLessThan(2);
});
test('two sticky bars, the switch in the second', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page, L, { bare: BAR, box: 'position:sticky;top:120px;background:white', before: `<header style="position:sticky;top:0;background:white;height:120px">Shop</header>`, after: lines });
  await run(page, `document.getElementById('p12').scrollIntoView(); scrollBy(0, -175)`); expect(await held(page, 'p12')).toBeLessThan(2);
});
test('nested scroll boxes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page, L, { box: 'height:500px', script: `const pg = part.querySelector('[data-el="page"]'); pg.innerHTML = '<div style="height:100px"></div><div class="inner" style="height:200px;overflow:auto">' + pg.innerHTML + '</div><p id="below">fixed text</p><div style="height:900px"></div>';` });
  await run(page, `(() => { const pg = part.querySelector('[data-el="page"]'), i = pg.querySelector('.inner'); pg.scrollTop = 90; i.scrollTop = 600; })()`); await page.waitForTimeout(100);
  const s = await run(page, `[part.querySelector('[data-el="page"]').scrollTop, part.querySelector('.inner').scrollTop].join()`);
  const d = await held(page, 'below'); expect(d).toBeLessThan(2);
});
test('two switches on one page', async ({ page }) => {
  await open(page, L, { bare: BAR, after: lines, script: `const c = part.parentElement.cloneNode(true); document.body.append(c); window.b = c.querySelector('[data-part]'); queueMicrotask(() => lib.fill(b, DATA));` });
  await page.locator('[data-to="pt-PT"]').first().click(); expect(await run(page, `[document.documentElement.lang, b.querySelector('[aria-checked=true]').dataset.to].join()`)).toBe('pt-PT,pt-PT');
  await page.locator('[data-to="en"]').last().click(); expect(await run(page, `document.documentElement.lang`)).toBe('en');
});
test('second switch cannot go back', async ({ page }) => {
  await open(page, L, { bare: BAR, after: lines, script: `const c = part.parentElement.cloneNode(true); document.body.append(c); window.b = c.querySelector('[data-part]'); queueMicrotask(() => lib.fill(b, DATA));` });
  await page.locator('[data-to="pt-PT"]').first().click(); await page.locator('[data-to="en"]').last().click(); expect(await run(page, `document.documentElement.lang`)).toBe('en');
});
test('author lang kept', async ({ page }) => { await open(page, L, { bare: BAR, after: '<p id="j" lang="ja" data-t="only">x</p>', data: { ...WORDS, words: { ...WORDS.words, ar: { only: 'z' } } } }); await run(page, go('pt-PT')); await run(page, go('ar')); expect(await page.getAttribute('#j', 'lang')).toBe('ja'); });
test('sticky bar not stuck yet', async ({ page }) => { await page.setViewportSize({ width: 390, height: 700 }); await open(page, L, { bare: BAR, box: 'position:sticky;top:0;background:white', before: `<div>${lines.slice(0, lines.indexOf('<p id="p10"'))}</div>`, after: `<div style="height:3000px"></div>` }); await run(page, 'scrollTo(0, 60)'); const t = `part.querySelector('[data-el="choices"]').getBoundingClientRect().top`; const a = await run(page, t); await run(page, go('pt-PT')); const b = await run(page, t); expect(Math.abs(a - b)).toBeLessThan(2); });
test('ar-Latn', async ({ page }) => { await open(page, L, { data: { languages: [{ id: 'en', name: 'E' }, { id: 'ar-Latn', name: 'A' }], at: 'en', words: { en: {}, 'ar-Latn': {} } } }); await run(page, go('ar-Latn')); expect(await run(page, `part.querySelector('[data-el=page]').dir`)).not.toBe('rtl'); });
test('changing with data-t child of focus etc: input kept', async ({ page }) => { await open(page, L, { bare: BAR, after: '<button id="b" data-t="title">x</button>' }); await page.focus('#b'); await run(page, go('pt-PT')); expect(await focused(page)).toBe('A loja'); });
for (const [n, from, to] of [['stage at the first sign, to the right', [500, 400], [1100, 400]], ['down', [500, 400], [500, 890]]] as const) test(`drag ${n}, released outside`, async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 }); await open(page, P, { box: BOX }); await page.click('[data-sign="way0"]');
  await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(100);
  expect(await run(page, `part.querySelector('dialog').open`)).toBe(true);
});
test('select text released outside', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 }); await open(page, P, { box: BOX }); await page.click('[data-sign="way0"]');
  const b = (await page.locator('[data-el="about"] [data-meaning]').boundingBox())!; await page.mouse.move(b.x + 40, b.y + 8); await page.mouse.down(); await page.mouse.move(100, b.y + 8, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(100);
  expect(await run(page, `part.querySelector('dialog').open`)).toBe(true);
});
test('swipe back at first sign w touch cancel leaves nothing', async ({ page }) => { await open(page, P, { box: BOX }); await page.click('[data-sign="way0"]'); await page.mouse.move(200, 200); await page.mouse.down(); await page.mouse.move(250, 200); await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(100); expect(await run(page, `part.querySelector('dialog').open`)).toBe(false); });
for (const part of ['glossary', P] as const) test(`${part} strange ids`, async ({ page }) => {
  const errs: string[] = []; page.on('pageerror', e => errs.push(String(e))); const ids = ['__proto__', 'constructor', 'a "b" c\'', 7];
  await open(page, part, { box: 'height:300px', data: { groups: ids.map(id => ({ id, name: `G ${id}` })), [part === 'glossary' ? 'terms' : 'signs']: ids.map(id => ({ id, term: `T ${id}`, name: `T ${id}`, meaning: '{n} $& <b>', group: id, pictures: ['http://book.test/pictures/1.svg'] })) } });
  for (let i = 1; i <= 4; i++) { await page.click(`[data-to]:nth-child(${i})`); expect(await run(page, `part.querySelector('[aria-current]').dataset.to`)).toBe(String(ids[i - 1])); }
  for (const id of ids) { expect(await run(page, `lib.show(part, ${JSON.stringify(id)})`)).toBe(true); } expect(errs).toEqual([]);
});
for (const [n, before, box] of [['control: no nav', `<div>${lines}</div>`, 'position:fixed;bottom:0;left:0;right:0;background:white']] as const) test(`${n}`, async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 }); await open(page, L, { bare: BAR, box, before }); await run(page, `document.getElementById('p12').scrollIntoView(); scrollBy(0, -10)`);
  const t = `document.getElementById('p12').getBoundingClientRect().top`, a = await run(page, t); await run(page, `lib.change(part, 'pt-PT')`); expect(Math.abs(await run(page, t) - a)).toBeLessThan(2);
});
test('control: inner not scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page, L, { box: 'height:500px', script: `const pg = part.querySelector('[data-el="page"]'); pg.innerHTML = '<div style="height:100px"></div><div class="inner" style="height:200px;overflow:auto">' + pg.innerHTML + '</div><p id="below">fixed text</p><div style="height:900px"></div>';` });
  await run(page, `part.querySelector('[data-el="page"]').scrollTop = 90`); const t = `document.getElementById('below').getBoundingClientRect().top`, a = await run(page, t); await run(page, `lib.change(part, 'pt-PT')`); expect(Math.abs(await run(page, t) - a)).toBeLessThan(2);
});
test('list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await open(page, P, { after: '<button id="end">e</button><div style="height:1000px"></div>' });
  await page.focus('#end'); const all: any[] = [];
  for (let i = 0; i < 15; i++) { await page.keyboard.press('Shift+Tab'); all.push(await run(page, `(() => { const a = document.activeElement, h = part.querySelector('[data-el="head"]').getBoundingClientRect().bottom, r = a.getBoundingClientRect(); return [a.dataset.sign, Math.round(r.top), Math.round(r.bottom), Math.round(h)].join('/'); })()`)); } expect(all.filter(x => { const [, , b, h] = x.split('/').map(Number); return b <= h; })).toEqual([]);
});
test('X language refills a glossary lower on the page', async ({ page }) => {
  await page.setViewportSize(PH); await open(page, 'glossary', { before: `<div style="height:900px"><p id="read" style="margin-top:300px">I read this</p></div>`, after: '<div style="height:3000px"></div>' });
  await run(page, 'scrollTo(0, 200)'); await run(page, `lib.fill(part, { ...DATA, lang: 'pt' })`); expect(await run(page, 'scrollY')).toBe(200);
});
test('short list in a box, tap on a group: the page stays', async ({ page }) => {
  await page.setViewportSize(PH); await open(page, 'glossary', { box: 'height:600px', before: '<div style="height:300px">x</div>', after: '<div style="height:2000px"></div>', data: { ...TERMS, terms: TERMS.terms.slice(0, 3), groups: TERMS.groups.slice(0, 2) } });
  await page.click('[data-to="plane"]'); expect(await run(page, 'scrollY')).toBe(0);
});
test('room then refill: place', async ({ page }) => {
  await page.setViewportSize(PH); await open(page, 'glossary', { box: 'height:900px' }); await page.setViewportSize({ width: 390, height: 1000 }); await page.click('[data-to="joint"]'); await page.waitForTimeout(100);
  const t = `part.querySelector('[data-section="joint"]').getBoundingClientRect().top`; const a = await run(page, t), s = await run(page, `part.querySelector('[data-el="list"]').getAttribute('style')`); await run(page, 'lib.fill(part, DATA)'); const b = await run(page, t); expect(Math.abs(a - b)).toBeLessThan(2);
});
