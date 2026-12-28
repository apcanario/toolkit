import type { Page } from '@playwright/test';

type Said = string;
const within = (work: Promise<unknown>, ms = 4000): Promise<Said> => { let t: ReturnType<typeof setTimeout>; return Promise.race([work.then(v => `yes (${JSON.stringify(v)})`, e => `no: ${String(e).split('\n')[0]}`), new Promise<Said>(r => { t = setTimeout(() => r(`no answer in ${ms} ms`), ms); })]).finally(() => clearTimeout(t)); };
const frame = () => new Promise<string>(done => { const from = performance.now(); requestAnimationFrame(() => done(`${Math.round(performance.now() - from)} ms`)); });
/** A test that ran out of its time while a page stood still: what stood still? No script and no frame here: a script of the page spins. The script and no frame here: the browser draws no more for this page, or, when a second page has none either, for all. All of them: it was slow, or the test waited for something else. In an afterEach, for a red test alone; it changes no result. */
export async function standsStill(page: Page) {
  const other = async () => { const second = await page.context().newPage(); try { return await second.evaluate(frame); } finally { void second.close().catch(() => {}); } };
  const [script, drawn, beside] = await Promise.all([within(page.evaluate(() => document.visibilityState)), within(page.evaluate(frame)), within(other(), 8000)]);
  return `what stands still? The script of the page answers: ${script}. The page gets a frame: ${drawn}. A second page of this browser gets one: ${beside}.`;
}
