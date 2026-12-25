// What the first real app asked of the library: a tap on the scrim on iOS, a word outside its slider, work only for what changed, a fold before a close.
import { expect, test, type Page } from '@playwright/test';
import { open, refuse, said } from './lib-page.ts';
import { drawnAfter } from './drawn';

/** The rule of iOS: an element gets a click only when it, or one above it but not the document, listens for clicks, or is a control. */
const likeIos = (page: Page) => page.addInitScript(() => {
  const heard = new WeakSet<EventTarget>(), add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type: string, ...rest: any[]) { if (type === 'click') heard.add(this); return (add as any).call(this, type, ...rest); };
  add.call(window, 'click', e => { const path = e.composedPath().filter(x => x instanceof Element) as Element[]; if (!path.some(x => heard.has(x) || x.matches('button, a[href], input, label, summary'))) e.stopImmediatePropagation(); }, true);
  delete (HTMLDialogElement.prototype as any).closedBy; // Safari has no closedby: the library hears the tap itself
});

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  for (const controlled of [false, true]) test(`sheet${controlled ? ', controlled' : ''}: a tap on the scrim closes it where only an element that listens gets a click`, async ({ page }) => {
    await likeIos(page);
    await open(page, 'sheet', shadow, { html: `<button data-opens="s">open</button><dialog data-part="sheet" ${controlled ? 'data-controlled' : ''} closedby="none" id="s" aria-label="S"><p>words</p></dialog>` });
    if (controlled) await page.locator('#s').evaluate((s: HTMLDialogElement) => s.addEventListener('partchange', (e: any) => { if (e.detail.open) s.showModal(); else s.close(); }));
    await page.getByRole('button', { name: 'open' }).click();
    await page.getByText('words').click();
    await expect(page.locator('#s')).toBeVisible();
    await page.mouse.click(3, 3);
    await expect(page.locator('#s')).toBeHidden();
  });

  test('sheet: an opener that is drawn later is named as one, alone or in a part', async ({ page }) => {
    await open(page, 'sheet', shadow, { html: '<div data-part="card" id="card"></div><dialog data-part="sheet" id="s" aria-label="S"></dialog>' });
    await page.evaluate(() => { const { root, box } = window as any; for (const at of [box, root.getElementById('card')]) at.append(Object.assign(document.createElement('button'), { textContent: 'open' })); });
    await page.evaluate(() => { const { box } = window as any; for (const b of box.querySelectorAll('button')) { const copy = b.cloneNode(true); copy.dataset.opens = 's'; b.replaceWith(copy); } });
    for (const i of [0, 1]) await expect(page.getByRole('button', { name: 'open' }).nth(i)).toHaveAttribute('aria-haspopup', 'dialog');
  });

  test('slider: the words of an output outside the part, also when the app writes them or draws them again', async ({ page }) => {
    const slider = (id: string, inside = '') => `<div data-part="slider" ${inside && 'data-text="{value} %"'}><input data-el="input" id="${id}" type="range" value="70" aria-label="${id}">${inside}</div>`;
    await open(page, 'slider', shadow, { html: `<h3 id="head">background · <output for="bg">present</output></h3>${slider('bg')}
      <output for="both">outside</output>${slider('both', '<output data-el="output">70 %</output>')}<output for="a b">a sum</output>${slider('a')}${slider('b')}` });
    const words = (id: string) => page.locator(`#${id}`);
    await expect(words('bg')).toHaveAttribute('aria-valuetext', 'present');
    // the range says its own words
    await expect(page.locator('output').first()).toHaveAttribute('aria-live', 'off');
    // the app writes the word later: as text, and as a new element
    await page.locator('output').first().evaluate(o => { o.textContent = 'faint'; });
    await expect(words('bg')).toHaveAttribute('aria-valuetext', 'faint');
    await page.locator('output').first().evaluate(o => { o.firstChild!.nodeValue = 'soft'; });
    await expect(words('bg')).toHaveAttribute('aria-valuetext', 'soft');
    await page.locator('#head').evaluate(h => { h.innerHTML = 'background · <output for="bg">full</output>'; });
    await expect(words('bg')).toHaveAttribute('aria-valuetext', 'full');
    // the one in the part comes first; a result of two sliders is the word of neither
    await expect(words('both')).toHaveAttribute('aria-valuetext', '70 %');
    expect(await words('a').getAttribute('aria-valuetext')).toBeNull();
  });

  test('slider: data-text fills an output outside the part; an app that writes aria-valuetext itself keeps it', async ({ page }) => {
    await open(page, 'slider', shadow, { html: `<output for="v">70 %</output><div data-part="slider" data-text="{value} %"><input data-el="input" id="v" type="range" value="70" aria-label="V"></div>
      <span>present</span><div data-part="slider"><input data-el="input" id="own" type="range" value="70" aria-label="Own" aria-valuetext="present"></div>` });
    await page.locator('#v').press('ArrowRight');
    await expect(page.locator('output')).toHaveText('71 %');
    await expect(page.locator('#v')).toHaveAttribute('aria-valuetext', '71 %');
    await page.locator('#own').press('ArrowRight');
    await expect(page.locator('#own')).toHaveAttribute('aria-valuetext', 'present');
  });

  test('core: a word that the app writes in a sheet makes it look at no other part of it', async ({ page }) => {
    const rows = Array.from({ length: 12 }, (_, i) => `<div data-part="choice" aria-label="r${i}"><button data-el="item" aria-checked="true">a</button><button data-el="item">b</button></div>`).join('');
    await open(page, 'choice', shadow, { html: `<dialog data-part="sheet" id="s" aria-label="S"><h3>pace · <span id="word">still</span></h3>${rows}</dialog>` });
    const looks = (what: string) => page.evaluate(async what => {
      const { root } = window as any, ask = Element.prototype.querySelectorAll; let n = 0;
      Element.prototype.querySelectorAll = function (s: string) { if (s === '[data-el="item"]') n++; return ask.call(this, s); } as any;
      if (what === 'word') root.getElementById('word').firstChild.data = 'moving'; else root.querySelector('[data-el="item"]').setAttribute('aria-checked', 'false');
      await new Promise(r => setTimeout(r, 50));
      Element.prototype.querySelectorAll = ask;
      return n;
    }, what);
    expect(await looks('word')).toBe(0);
    // what did change is looked at: its row, and once more for the tab stop that the look itself wrote at most
    expect(await looks('state')).toBeGreaterThan(0);
    expect(await looks('state')).toBeLessThan(3);
  });

  test('disclosure: a close waits for the fold of the app; a tap while it folds opens it again', async ({ page }) => {
    await open(page, 'disclosure', shadow, { html: '<details data-part="disclosure" open><summary>More</summary><div data-el="body">words</div></details>' });
    const more = page.locator('details'), tap = () => page.locator('summary').click(), end = (how: string) => page.evaluate(h => (window as any)[h](), how);
    await more.evaluate(el => el.addEventListener('partchange', (e: any) => { if (!e.detail.open) e.detail.until = new Promise((ok, no) => Object.assign(window, { ok, no })); }));
    await tap();
    await drawnAfter(page, 50);
    await expect(more).toHaveJSProperty('open', true);
    await end('ok');
    await expect(more).toHaveJSProperty('open', false);
    await tap();
    await expect(more).toHaveJSProperty('open', true);
    // open again while it folds: the end of the old fold closes nothing
    await tap(); await tap();
    await end('ok');
    await drawnAfter(page, 50);
    await expect(more).toHaveJSProperty('open', true);
    expect((await said(page)).map((d: any) => d.open)).toEqual([false, true, false, true]);
    // a fold that is broken off closes too
    await tap();
    await end('no');
    await expect(more).toHaveJSProperty('open', false);
    // an app that refuses is still heard
    await tap(); await refuse(page); await tap(); await end('ok');
    await drawnAfter(page, 50);
    await expect(more).toHaveJSProperty('open', true);
  });
});
