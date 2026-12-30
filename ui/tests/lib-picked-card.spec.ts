// The picked card (ui/lib/instruments/picked-card.js), on the bare markup, in the document and in a shadow root; then beside a data sphere, tied by the events of the two.
import { expect, test, type Page } from '@playwright/test';
import { errorsOf, focused, middleOf, openBare, pause, read, run, tap } from './lib-bare';
import { drawnAfter } from './drawn';

const BARE = read('lib/instruments/picked-card.html');
const ROSE = `const ROSE = { id: 'rose', kind: 'Flowers', role: 2, name: 'Rose', line: 'Planted in May.', near: Array.from({ length: 8 }, (_, i) => ({ id: 'n' + i, name: 'Near ' + i, role: i % 5 + 1 })), actions: ['Keep', 'Note', 'Move', 'More'].map(name => ({ id: name.toLowerCase(), name })) }, OAK = { id: 'oak', kind: 'Trees', role: 1, name: 'Oak', near: [{ id: 'rose', name: 'Rose' }], actions: [] };`;
async function open(page: Page, { shadow = false, still = false, height = 340, width = 360 } = {}) {
  await openBare(page, { shadow, still, html: `<ul id="list"><li><button id="rose">Rose</button></li><li><button id="oak">Oak</button></li></ul><div class="box">${BARE}</div>`, styles: ['picked-card.css'], css: `.box { width: ${width}px; height: ${height}px; font: 14px sans-serif }`, script: `import * as card from './lib/instruments/picked-card.js';
    ${ROSE} const part = root.querySelector('[data-part]'); Object.assign(window, { card, part, ROSE, OAK });
    root.addEventListener('partchange', e => { told.push({ ...e.detail, same: inTask() }); });
    // an app with a list: it knows the card by its events alone
    for (const [id, thing] of [['rose', ROSE], ['oak', OAK]]) root.getElementById(id).addEventListener('click', () => card.show(part, thing));
    mount(root);` });
}
const q = (page: Page, name: string) => page.locator(`[data-el="${name}"]`);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = errorsOf(page); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('nothing is chosen: there is no card. Then its kind, name and line, six near things at the most and three actions; a thing with less has less', async ({ page }) => {
    await open(page, { shadow });
    await expect(q(page, 'card')).toBeHidden(); await expect(q(page, 'empty')).toBeVisible();
    await page.locator('#rose').click();
    await expect(q(page, 'card')).toBeVisible(); await expect(q(page, 'empty')).toBeHidden();
    expect(await page.evaluate(() => ['kind', 'name', 'line'].map(n => (window as any).part.querySelector(`[data-el="${n}"]`).textContent))).toEqual(['Flowers', 'Rose', 'Planted in May.']);
    const seen = (name: string) => q(page, name).evaluateAll(all => all.filter((e: any) => !e.hidden).map((e: any) => `${e.textContent} ${e.dataset.id} ${e.dataset.role ?? ''}`.trim()));
    expect(await seen('tag')).toEqual(['Near 0 n0 1', 'Near 1 n1 2', 'Near 2 n2 3', 'Near 3 n3 4', 'Near 4 n4 5', 'Near 5 n5 1']);
    expect(await seen('action')).toEqual(['Keep keep', 'Note note', 'Move move']);
    await page.locator('#oak').click();
    expect([await seen('tag'), await seen('action')]).toEqual([['Rose rose'], []]);
    await expect(q(page, 'line')).toBeHidden(); await expect(q(page, 'actions')).toBeHidden();
    expect(await run(page, "[part.dataset.chosen, card.shown(part), part.querySelector('[data-el=\"card\"]').dataset.role]")).toEqual(['oak', 'oak', '1']);
  });
  test('a choice gives the focus to the card, with its name and its words, and the page does not move; the way back closes it and gives the focus to where it came from', async ({ page }) => {
    await open(page, { shadow });
    await page.setViewportSize({ width: 400, height: 160 }); // the card is below the window
    await page.locator('#oak').focus(); await drawnAfter(page, 0); // WebKit scrolls to it a moment later
    const top = await run(page, 'scrollY');
    await page.keyboard.press('Enter');
    expect(await focused(page)).toBe('card');
    expect(await run(page, 'scrollY')).toBe(top);
    const card = page.getByRole('group', { name: 'Oak', exact: true });
    await expect(card).toHaveCount(1); await expect(card).toHaveAccessibleDescription('Trees');
    await page.keyboard.press('Escape');
    expect(await focused(page)).toBe('oak');
    expect(await run(page, 'scrollY')).toBe(top);
    await expect(q(page, 'card')).toBeHidden();
    expect(await run(page, 'told')).toEqual([{ phase: 'back', id: 'oak', by: 'key', same: true }]);
    expect(await run(page, 'card.shown(part)')).toBe(null);
  });
  test('a tag and an action only say what a hand wants; the app shows the next thing, the card has the focus again, and the way back still goes to the first place', async ({ page }) => {
    await open(page, { shadow });
    await page.setViewportSize({ width: 400, height: 900 });
    await run(page, "root.addEventListener('partchange', e => { if (e.detail.phase === 'go') card.show(part, OAK); })");
    await page.locator('#rose').click();
    await tap(page, await middleOf(page, '[data-el="tag"]:nth-of-type(3)'));
    expect(await run(page, 'told')).toEqual([{ phase: 'go', id: 'n2', from: 'rose', by: 'hand', same: true }]);
    await expect(q(page, 'name')).toHaveText('Oak');
    expect(await focused(page)).toBe('card');
    await page.locator('#rose').click();
    await q(page, 'action').nth(1).press('Enter');
    expect((await run(page, 'told')).at(-1)).toEqual({ phase: 'act', act: 'note', id: 'rose', by: 'key', same: true });
    await expect(q(page, 'name'), 'an action changes nothing by itself').toHaveText('Rose');
    await q(page, 'back').click();
    expect(await focused(page)).toBe('rose');
  });
});

test('a screen reader hears a new thing one time: by the focus, or by the live region when the focus stays, and never by both', async ({ page }) => {
  await open(page);
  // what is said: a focus that goes to the card, and each new text of the live region
  await run(page, `(() => { window.heard = []; const c = part.querySelector('[data-el="card"]'), said = part.querySelector('[data-el="said"]'); c.addEventListener('focus', () => heard.push('focus ' + part.querySelector('[data-el="name"]').textContent)); let was = said.textContent; new MutationObserver(() => { if (said.textContent.trim() && said.textContent !== was) heard.push('live ' + said.textContent); was = said.textContent; }).observe(said, { childList: true, characterData: true, subtree: true }); })()`);
  const heard = async () => { await pause(page, 30); const all = await run(page, 'heard'); await run(page, 'heard.length = 0'); return all; };
  expect(await page.locator('[data-el="said"]').getAttribute('role')).toBe('status');
  await page.locator('#rose').click(); expect(await heard()).toEqual(['focus Rose']);
  await run(page, 'card.show(part, OAK)'); expect(await heard(), 'the card has the focus already').toEqual(['live Trees, Oak']);
  await page.locator('#after').focus();
  await run(page, 'card.show(part, ROSE, { focus: false })'); expect(await heard()).toEqual(['live Flowers, Rose, Planted in May.']);
  expect(await focused(page)).toBe('after');
  await run(page, 'card.show(part, OAK)'); expect(await heard()).toEqual(['focus Oak']);
  expect(await run(page, `part.querySelectorAll('[aria-live], [role="status"], [role="alert"]').length`)).toBe(1);
});
test('the way back is refused by the app; close() has no event; a person who is elsewhere keeps the focus', async ({ page }) => {
  await open(page);
  await page.locator('#rose').click();
  await run(page, "root.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await page.keyboard.press('Escape');
  await expect(q(page, 'card')).toBeVisible();
  await page.locator('#after').focus();
  await run(page, 'card.close(part)');
  await expect(q(page, 'card')).toBeHidden();
  expect([await focused(page), (await run(page, 'told')).length]).toEqual(['after', 1]);
  // what had the focus is gone from the page by now: no error, and nothing else gets it
  await page.locator('#oak').click(); await run(page, "document.getElementById('oak').remove()");
  await q(page, 'back').click();
  await expect(q(page, 'card')).toBeHidden();
  // `from`: the app says where it goes back to
  await run(page, "card.show(part, ROSE, { from: document.getElementById('before') })"); await page.keyboard.press('Escape');
  expect(await focused(page)).toBe('before');
});
test('the way back of a phone closes the card, where the browser says it', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'CloseWatcher is of Chromium: elsewhere the app calls close()');
  await open(page);
  await page.locator('#rose').click();
  await page.locator('#after').focus();
  await page.keyboard.press('Escape'); // with the focus elsewhere it is the same signal as the way back
  await expect(q(page, 'card')).toBeHidden();
  expect((await run(page, 'told')).map((t: any) => [t.phase, t.by])).toEqual([['back', 'back']]);
  // an example that the app put there from the start is not closed by it
  await run(page, 'card.fill(part, OAK)'); await page.keyboard.press('Escape');
  await expect(q(page, 'card')).toBeVisible();
});
for (const width of [320, 360, 768]) test(`the targets have 44 px or more at ${width} px, and all of the card is in the part, or it scrolls in itself`, async ({ page }) => {
  await open(page, { width, height: 330 });
  await page.locator('#rose').click();
  const seen = await page.evaluate(() => { const { part } = window as any, box = part.getBoundingClientRect(), card = part.querySelector('[data-el="card"]'), r = card.getBoundingClientRect(); return { small: [...part.querySelectorAll('button')].filter((b: any) => !b.hidden).map((b: any) => b.getBoundingClientRect()).filter((b: any) => Math.min(b.width, b.height) < 44).length, inside: r.top >= box.top && r.bottom <= box.bottom && r.left >= box.left && r.right <= box.right, foot: Math.round(box.bottom - r.bottom), wide: card.scrollWidth <= card.clientWidth }; });
  expect(seen).toEqual({ small: 0, inside: true, foot: 12, wide: true });
});

test('beside a data sphere, tied by events alone: a finger on a point gives the card the focus, a tag chooses the next point, and the way back gives the ball the keys', async ({ page }) => {
  await openBare(page, { still: true, html: `<div style="width:360px;height:420px">${read('lib/instruments/sphere.html').replace('data-part="sphere"', 'data-part="sphere" data-arcs').replace('data-el="title"', 'data-el="title" aria-live="off"').replace('data-el="note"', 'data-el="note" aria-live="off"')}</div><div class="box">${BARE}</div>`, styles: ['sphere.css', 'picked-card.css'], css: '.box { width: 360px; height: 300px }', script: `import * as sphere from './lib/instruments/sphere.js';
    import * as card from './lib/instruments/picked-card.js';
    const ball = root.querySelector('[data-part="sphere"]'), part = root.querySelector('[data-part="picked-card"]'), names = { a: 'Ash', b: 'Birch', c: 'Clover' };
    Object.assign(window, { sphere, card, ball, part });
    const thing = id => ({ id, kind: 'Trees', name: names[id], near: Object.keys(names).filter(k => k !== id).map(id => ({ id, name: names[id] })) });
    mount(root); sphere.fill(ball, { points: Object.entries(names).map(([id, name]) => ({ id, name, group: 'one', named: true })), links: [['a', 'b', 2, 'feeds'], ['a', 'c', 1, 'shades']] }); sphere.wear(ball, { frame(p, b) { window.world = b; } });
    ball.addEventListener('partchange', e => { if (e.detail.phase === 'choose') card.show(part, thing(e.detail.id)); else if (e.detail.phase === 'back') card.close(part); });
    part.addEventListener('partchange', e => { if (e.detail.phase === 'go') { sphere.select(ball, e.detail.id); card.show(part, thing(e.detail.id)); } else if (e.detail.phase === 'back') sphere.select(ball, null); });` });
  await page.waitForFunction(() => (window as any).world);
  await run(page, "sphere.focus(ball, 'a')"); await expect.poll(() => run(page, 'world.z[0]')).toBeGreaterThan(0.99);
  const stage = await middleOf(page, '[data-el="stage"]'), [x, y] = await run(page, '[world.x[0], world.y[0]]');
  await tap(page, { x: stage.x + x, y: stage.y + y });
  await expect(q(page, 'name')).toHaveText('Ash');
  expect(await focused(page)).toBe('card');
  await q(page, 'tag').filter({ hasText: 'Clover' }).click();
  expect(await run(page, 'sphere.chosen(ball)')).toBe('c');
  await expect(q(page, 'name')).toHaveText('Clover');
  await page.keyboard.press('Escape');
  expect(await run(page, 'sphere.chosen(ball)')).toBe(null);
  expect(await focused(page), 'the list of the ball').toBe('list');
  // from the keys: Enter on the ball, then the ball's own way back closes the card too
  await page.keyboard.press('Home'); await page.keyboard.press('Enter');
  expect(await focused(page)).toBe('card');
  await run(page, `ball.querySelector('[data-el="list"]').focus()`); await page.keyboard.press('Escape');
  await expect(q(page, 'card')).toBeHidden();
  expect(await run(page, 'sphere.chosen(ball)')).toBe(null);
});

test('a card with no room is as high as its place, and scrolls in itself', async ({ page }) => {
  await open(page, { height: 190 });
  await page.locator('#rose').click();
  expect(await page.evaluate(() => { const { part } = window as any, box = part.getBoundingClientRect(), card = part.querySelector('[data-el="card"]'), r = card.getBoundingClientRect(); return [r.top >= box.top, r.bottom <= box.bottom, card.scrollHeight > card.clientHeight + 20]; })).toEqual([true, true, true]);
});
// ---- what the review of step I8 broke ----
test('ids that are numbers stay numbers, 0 too', async ({ page }) => {
  await open(page);
  await run(page, "card.show(part, { id: 0, name: 'Zero', near: [{ id: 1, name: 'One' }, { id: 0, name: 'Nought' }], actions: [{ id: 0, name: 'Keep' }] })");
  await q(page, 'tag').nth(0).click(); await q(page, 'tag').nth(1).click(); await q(page, 'action').nth(0).click();
  expect((await run(page, 'told')).map((t: any) => [t.phase, t.phase === 'go' ? t.id : t.act, t.phase === 'go' ? t.from : t.id])).toEqual([['go', 1, 0], ['go', 0, 0], ['act', 0, 0]]);
});
test('a card that is out of the page does not take the way back from what is there, and takes it again when it is back', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'CloseWatcher is of Chromium');
  await open(page);
  await run(page, `(() => { document.body.insertAdjacentHTML('beforeend', '<dialog><button id="in">in</button></dialog>'); document.getElementById('after').onclick = () => document.querySelector('dialog').showModal(); document.getElementById('in').onclick = () => card.show(part, ROSE); })()`);
  await page.locator('#after').click(); await page.locator('#in').click(); expect(await run(page, 'card.shown(part)')).toBe('rose');
  await run(page, `(() => { window.box = part.parentElement; part.remove(); })()`); await pause(page, 100);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  expect(await run(page, 'told')).toEqual([]);
  await run(page, 'box.append(part)'); await pause(page, 100); await page.locator('#after').focus();
  await page.keyboard.press('Escape'); await expect(q(page, 'card')).toBeHidden();
});
test('focus: false while the focus is on a tag that goes: the card has it. A card in a box that is not seen says the thing by the live region', async ({ page }) => {
  await open(page);
  await page.locator('#rose').click(); await q(page, 'tag').nth(3).focus();
  await run(page, 'card.show(part, OAK, { focus: false })');
  expect(await focused(page)).toBe('card'); expect(await run(page, "part.querySelector('[data-el=\"said\"]').textContent")).toBe(' ');
  await page.locator('#after').focus();
  await run(page, "part.parentElement.style.display = 'none'"); await run(page, 'card.show(part, ROSE)');
  expect(await run(page, "part.querySelector('[data-el=\"said\"]').textContent")).toBe('Flowers, Rose, Planted in May.');
});
test('it can be filled before it is in the page: its name comes with it', async ({ page }) => {
  await open(page);
  expect(await run(page, `(() => { try { const fresh = part.cloneNode(true); for (const el of [fresh, ...fresh.querySelectorAll('*')]) for (const a of ['id', 'aria-labelledby', 'aria-describedby']) el.removeAttribute(a); card.fill(fresh, OAK); part.replaceWith(fresh); return 'no error'; } catch (e) { return String(e); } })()`)).toBe('no error');
  await expect(page.getByRole('group', { name: 'Oak', exact: true })).toHaveCount(1);
});
test('beside a data sphere: a mouse that closes the card leaves the ball as it was, with no mark and no strong arc; a key brings the mark', async ({ page }) => {
  await openBare(page, { html: `<div style="width:360px;height:420px">${read('lib/instruments/sphere.html').replace('data-part="sphere"', 'data-part="sphere" data-arcs data-turn="off"')}</div><div class="box">${BARE}</div>`, styles: ['sphere.css', 'picked-card.css'], css: '.box { width: 360px; height: 300px }', script: `import * as sphere from './lib/instruments/sphere.js';
    import * as card from './lib/instruments/picked-card.js';
    const ball = root.querySelector('[data-part="sphere"]'), part = root.querySelector('[data-part="picked-card"]'); Object.assign(window, { sphere, card, ball, part });
    mount(root); sphere.fill(ball, { points: ['Ash', 'Birch', 'Clover', 'small'].map((name, i) => ({ id: i, name, group: 'one', named: i < 3 })), links: [[0, 1, 2, 'feeds'], [3, 1, 1, 'shades']] }); sphere.wear(ball, { frame(p, b) { window.world = b; } });
    ball.addEventListener('partchange', e => { if (e.detail.phase === 'choose') card.show(part, { id: e.detail.id, name: e.detail.point.name }); });
    part.addEventListener('partchange', e => { if (e.detail.phase === 'back') sphere.select(ball, null); });` });
  await page.waitForFunction(() => (window as any).world);
  await run(page, 'sphere.focus(ball, 3)'); await expect.poll(() => run(page, 'world.z[3]')).toBeGreaterThan(0.99);
  const stage = await middleOf(page, '[data-el="stage"]'), [x, y] = await run(page, '[world.x[3], world.y[3]]');
  await page.mouse.click(stage.x + x, stage.y + y); await expect(q(page, 'name')).toHaveText('small');
  await pause(page, 1500); await q(page, 'back').click(); await pause(page, 900);
  expect(await focused(page)).toBe('list');
  expect(await run(page, "[ball.hasAttribute('data-focus'), world.links.length, world.z[3] > 0.99]")).toEqual([false, 0, true]);
  await page.keyboard.press('ArrowDown');
  expect(await run(page, "ball.hasAttribute('data-focus')")).toBe(true);
});

test('a finger that begins on the card scrolls the page; a card with more than its room scrolls first, and at its end the page goes on', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium takes the events of a finger from a test');
  for (const [height, own] of [[340, false], [150, true]] as const) {
    await open(page, { height });
    await page.setViewportSize({ width: 400, height: 500 });
    await run(page, "document.body.style.paddingBottom = '2000px'");
    await page.locator('#rose').click();
    expect(await q(page, 'card').evaluate(e => e.scrollHeight > e.clientHeight), `${height} px`).toBe(own);
    const cdp = await page.context().newCDPSession(page), at = await middleOf(page, '[data-el="card"]'), send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: y === undefined ? [] : [{ x: at.x, y }] });
    const swipe = async () => { await send('touchStart', at.y); for (let i = 1; i <= 8; i++) { await send('touchMove', at.y - 16 * i); await page.waitForTimeout(16); } await send('touchEnd'); };
    if (own) { await swipe(); await expect.poll(() => q(page, 'card').evaluate(e => e.scrollTop), 'first the card').toBeGreaterThan(0); expect(await run(page, 'scrollY')).toBe(0); await q(page, 'card').evaluate(e => { e.scrollTop = e.scrollHeight; }); await drawnAfter(page, 300); }
    await swipe();
    await expect.poll(() => run(page, 'scrollY'), `${height} px: the page`).toBeGreaterThan(60);
  }
});
