// TEMPORARY, TK-31: opens the toast and the sheet of the board again and again, by turns with modal() and with the sheet from before it, and says what stands still when it hangs. It goes away before the row is ready.
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium, expect, test, type CDPSession, type Page } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { drawnAfter } from './drawn';
import { LOOKS, MODES } from './looks';

const MIN = +(process.env.PROBE_MIN ?? 14), HERE = new URL('../gallery/out/', import.meta.url), exe = process.env.VERIFY_CHROMIUM;
const PAGES = { with: new URL('switchboard.html', HERE), without: new URL('switchboard-old.html', HERE) }, WORD = "define('sheet', modal('sheet'));";
type Ends<T> = { value?: T; error?: string; late?: true };
const within = <T>(work: Promise<T>, ms: number): Promise<Ends<T>> => { let t: NodeJS.Timeout; return Promise.race([work.then(value => ({ value }), e => ({ error: String(e).slice(0, 400) })), new Promise<Ends<T>>(r => { t = setTimeout(() => r({ late: true }), ms); })]).finally(() => clearTimeout(t)); };
const ask = async (cdp: CDPSession, expression: string, ms = 4000) => { const r = await within(cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }), ms); return r.value ? JSON.stringify(r.value.result.value) : JSON.stringify(r); };
const FRAME = 'new Promise(d => { const t = performance.now(); requestAnimationFrame(() => d(Math.round(performance.now() - t))); })';
const STATE = `(() => { const r = document.getElementById('grid').shadowRoot, d = r.querySelector('dialog'); return { seen: document.visibilityState, ms: Math.round(performance.now()), sheet: d.open, note: !!r.querySelector('[data-el="note"]:popover-open'), copy: !!document.querySelector('body > div[inert][aria-hidden]'), motions: r.getAnimations().length }; })()`;

for (let w = 0; w < 8; w++) test(`probe ${w}`, async () => {
  test.setTimeout((MIN + 3) * 60_000);
  const html = readFileSync(PAGES.with, 'utf8');
  if (html.split(WORD).length !== 2) throw new Error('the page has another sheet');
  const old = new URL(`switchboard-old-${w}.html`, HERE); writeFileSync(old, html.replace(WORD, () => readFileSync(new URL('fixtures/probe-old-sheet.js', import.meta.url), 'utf8')));
  const count = { with: { opens: 0, hangs: 0, errors: 0 }, without: { opens: 0, hangs: 0, errors: 0 } }, end = Date.now() + MIN * 60_000;
  // as Playwright does it: one browser, a new context for each test
  const launch = () => chromium.launch(exe ? { executablePath: exe } : {}), tab = async (browser: Awaited<ReturnType<typeof launch>>) => { const context = await browser.newContext(), page: Page = await context.newPage(); return { browser, page, cdp: await context.newCDPSession(page) }; };
  let now = await tab(await launch()), longest = 0; console.log(w, now.browser.version());
  for (let i = w * 7; Date.now() < end; i++) {
    const kind = i % 2 ? 'with' : 'without', look = LOOKS[(i >> 1) % LOOKS.length], { page, cdp } = now, c = count[kind], t = Date.now(), FILE = kind === 'with' ? PAGES.with : old; let at = '', mode = '';
    page.setDefaultTimeout(80_000);
    const r = await within((async () => {
      // the body of the red test, line by line
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (mode of MODES) for (const open of [false, true]) {
        at = `load, open ${open}`; await page.goto(`${FILE}?theme=${look}&mode=${mode}`);
        at = `music, open ${open}`; await page.locator('#group-music').evaluate(e => e.scrollIntoView());
        await expect.poll(() => page.locator('.played [data-cell]').evaluateAll(all => [all.every(c => !!c.firstElementChild!.className), all.flatMap(c => (c.getRootNode() as ShadowRoot).getAnimations()).length].join()), { timeout: 30_000 }).toBe('true,0');
        await page.evaluate(() => scrollTo(0, 0));
        if (open) {
          at = 'field'; await page.getByRole('textbox', { name: 'Day' }).fill('99');
          at = 'toast'; await page.locator('[data-toasts]').click();
          at = 'sheet'; await page.locator('[data-opens="sheet"]').click();
          at = 'rest'; await expect.poll(() => page.locator('dialog[open]').evaluate(e => [getComputedStyle(e).opacity, e.getAnimations({ subtree: true }).length].join()), { timeout: 30_000 }).toBe('1,0');
          at = 'frames'; await drawnAfter(page, 400);
          await page.locator('#group-inputs').evaluate(e => e.scrollIntoView({ behavior: 'instant' }));
        }
        at = `axe, open ${open}`; await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
        await page.evaluate(async () => (await (window as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.length);
      }
    })(), 45_000);
    c.opens++; longest = Math.max(longest, r.late ? 0 : Date.now() - t);
    if (r.error) { c.errors++; console.log(w, `ERROR ${kind} ${look} ${mode} at ${at}: ${r.error}`); }
    if (r.late) {
      c.hangs++; const top = () => execSync('top -b -n 2 -d 1 -w 200 -c | grep -E "type=|headless" | tail -n 25 | cut -c1-190').toString(), busy = top();
      const say = [`script ${await ask(cdp, '1 + 1')}`, `state ${await ask(cdp, STATE)}`, `frame ${await ask(cdp, FRAME)}`];
      if (say[0] !== 'script 2') { cdp.on('Debugger.paused', e => say.push('stack ' + e.callFrames.slice(0, 8).map(f => `${f.functionName}:${f.location.lineNumber}`).join(' < '))); await within(cdp.send('Debugger.enable'), 3000); await within(cdp.send('Debugger.pause'), 3000); await new Promise(d => setTimeout(d, 1000)); }
      const key = { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 };
      say.push(`Escape ${JSON.stringify(await within(cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...key }).then(() => cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key })), 4000))}`, `state ${await ask(cdp, STATE)}`);
      say.push(`close by script ${await ask(cdp, `document.getElementById('grid').shadowRoot.querySelector('dialog').close()`)}`, `state ${await ask(cdp, STATE)}`, `frame ${await ask(cdp, FRAME)}`);
      // is it this page, or the browser? A second page of the same browser, and a picture
      const other = await within((async () => { const p = await now.browser.newPage(); await p.goto('data:text/html,<p>x'); return p.evaluate(FRAME); })(), 6000);
      say.push(`a second page of this browser, frame ${JSON.stringify(other)}`, `picture ${(await within(cdp.send('Page.captureScreenshot'), 6000)).late ? 'does not come' : 'comes'}`, `frame ${await ask(cdp, FRAME)}`);
      console.log(w, `HANG ${kind} ${look} ${mode} at ${at}, open ${c.opens}\n   ${say.join('\n   ')}\n${busy}`);
    }
    if (r.late || r.error) { await within(now.browser.close(), 5000); now = await tab(await launch()); } else { await now.page.context().close(); now = await tab(now.browser); }
  }
  await within(now.browser.close(), 5000);
  console.log(w, 'COUNT', JSON.stringify(count), `longest that did not hang ${longest} ms`);
});
