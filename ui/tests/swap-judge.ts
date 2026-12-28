// The limit of the swap is 200 ms on a phone that is six times slower than a normal runner. Runners are not equal, so the test measures the runner too:
// a fixed work of style, layout and paint, with no look in it, just before and just after the swaps, in the same page and at the same CPU rate.
import type { Page } from '@playwright/test';

export const LIMIT = 200, CAP = 1.5;
/** ms of the fixed work on a normal runner at CPU 6x. Source, 23 December 2026: five CI runs of step S14c had a median swap of 86, 111, 114, 119 and 138 ms, the middle
    is 114. They did not measure this work yet; two later runs did, and a swap takes 2.07 and 2.29 times as long as the work (77 to 37.1 ms, 163 to 71.2 ms). 114 / 2.18 = 52. */
export const NORMAL = 52;

/** The middle of `runs` rounds of the fixed work. Change nothing in it without a new NORMAL. */
export const fixedWork = (page: Page, runs = 15) => page.evaluate(async runs => {
  const frame = () => new Promise<void>(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
  host.style.cssText = 'position:fixed;inset:0;z-index:9;contain:strict;background:#fff';
  document.body.append(host);
  const sheet = (n: number) => { const s = new CSSStyleSheet(); s.replaceSync(`section{display:grid;grid-template-columns:repeat(${6 + n},1fr);gap:2px;font:${10 + n}px/1.2 sans-serif}` + Array.from({ length: 60 }, (_, i) => `section>div:nth-child(60n+${i}) b{color:hsl(${i * 6 + n * 90} 60% 30%);padding:${1 + (i + n) % 4}px;border-radius:${i % 9}px;background:linear-gradient(${i * 6}deg,#eee,hsl(${i * 6} 70% 80%));box-shadow:0 1px ${1 + i % 3}px #0004}`).join('')); return s; };
  const sheets = [sheet(0), sheet(1)], html = `<section>${'<div><b>word</b><i>two words</i></div>'.repeat(240)}</section>`, times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const from = performance.now();
    root.adoptedStyleSheets = [sheets[i % 2]];
    root.innerHTML = html;
    await frame();
    times.push(performance.now() - from);
    await new Promise(done => setTimeout(done, 30));
  }
  host.remove();
  return times.sort((a, b) => a - b)[runs >> 1];
}, runs);

/** The times of the five swaps that were made at once after a slow one, by the number of the slow one. */
export type Again = Record<number, number[]>;
export const MOST = 3;
const middle = (all: number[]) => [...all].sort((a, b) => a - b)[all.length >> 1];

/** runner: how much slower than normal this runner is, never under 1. by: what a time is divided by, the same number, but CAP at the most: more than that is not trusted.
    A time that is under the limit after the correction by CAP is under it with a larger one too, so a runner beyond the cap is still judged, and more strictly than with the full correction. */
export const correction = (measured: number, normal: number | null = NORMAL) => { const runner = normal ? Math.max(1, measured / normal) : 1; return { runner, by: Math.min(CAP, runner) }; };

/** again: the swaps over the limit after the correction; one of them can be a stall of a shared
    machine, so its pair is measured five times more. slow: those whose middle of the five is over the limit too, or that have no second look. tooMany: more than MOST needed one.
    tooSlow: the times are over the limit and the runner is beyond the cap, so nobody can say which of the two it is. It is red too, with a sentence of its own. */
export function judge(times: number[], measured: number, second: Again = {}, normal: number | null = NORMAL) {
  const { runner, by } = correction(measured, normal), over = (t: number) => t / by >= LIMIT;
  const again = times.flatMap((t, i) => over(t) ? [i] : []), slow = again.filter(i => !second[i]?.length || over(middle(second[i]))), tooMany = again.length > MOST;
  return { runner, by, tooSlow: runner > CAP && (slow.length > 0 || tooMany), again, slow, tooMany };
}
/** One measure of all looks with a part in view: the times of each look, one for each round, and the fixed work just before and just after them. */
export type Rounds = { rounds: number[][]; work: number };
/** For the tests with a part in view. The middle of three rounds is judged for each look; two stalls in three rounds put it over the limit with no slow look, and with 15 looks that is no rare thing.
    So when one is over, `again` measures all of it one time more, on a page that is opened new, in five rounds and with a runner of its own. A slow look is over in both measures, also one that is slow
    only until the page is warm; a stall is not, and another look over the limit in the second measure alone is another stall. A machine can be slow for some seconds, over many looks, so the number of
    them says nothing here (MOST is for the single swaps of the first test). The corrected time is rounded first, as these tests always did: 199.5 is over the limit.
    tooSlow: the runner was beyond the cap in both; one measure on a runner that can be judged is enough to call the look slow. */
export async function judgeRounds(first: Rounds, again: () => Promise<Rounds>, normal: number | null = NORMAL) {
  const look = ({ rounds, work }: Rounds) => { const times = rounds.map(middle), { runner, by } = correction(work, normal), slow = times.flatMap((t, i) => Math.round(t / by) >= LIMIT ? [i] : []); return { rounds, work, runner, by, times, slow }; };
  const one = look(first), two = one.slow.length ? look(await again()) : null, slow = one.slow.filter(i => two!.slow.includes(i)), runner = Math.min(one.runner, two?.runner ?? Infinity);
  return { one, two, slow, runner, tooSlow: runner > CAP && slow.length > 0 };
}
