// For a test that asks if something is done in time. One number says as much of the machine as of the library: a runner that stands still for 100 ms is no slow list.
// So the acts are made one time on a new page, and when all are under the limit that is enough. When one is over, all of it is made again on five new pages, and the middle one of each act is judged,
// with the runner measured too, as for a swap (swap-judge.ts). What is slow is over in both, also what is slow only the first time in a page; a stall is not.
import type { Page } from '@playwright/test';
import { CAP, NORMAL, correction, fixedWork } from './swap-judge';

const AGAIN = 5, middle = (all: number[]) => [...all].sort((a, b) => a - b)[all.length >> 1];
/** first: the ms of each act. again: the same on new pages, and the fixed work, or null where nobody can measure it. slow: the acts that are over the limit in both. */
export function judgeSteady(first: number[], limit: number, again?: { rounds: number[][]; work: number | null }) {
  const { by, runner } = again?.work ? correction(again.work) : { by: 1, runner: 1 }, times = again ? first.map((_, i) => middle(again.rounds.map(round => round[i])) / by) : first;
  return { by, runner, times, slow: first.flatMap((t, i) => t >= limit && times[i] >= limit ? [i] : []) };
}
/** open(): the page, new each time. acts(): makes the acts one time and gives the ms of each. brake: how many times slower the processor is in the acts, in Chromium. Gives back `slow`, the numbers of the acts that are too slow, and `said`, a line for the log. The page is then as after one time. */
export async function steady(page: Page, limit: number, open: () => Promise<unknown>, acts: () => Promise<number[]>, brake = 1) {
  const cpu = page.context().browser()?.browserType().name() === 'chromium' ? await page.context().newCDPSession(page) : null, rate = (n: number) => cpu?.send('Emulation.setCPUThrottlingRate', { rate: n });
  const once = async () => { await open(); await rate(brake); const ms = await acts(); await rate(1); return ms; };
  // always at 6x, for which NORMAL is measured
  const runner = async () => { if (!cpu) return null; await rate(6); const ms = await fixedWork(page); await rate(1); return ms; };
  const show = (round: number[]) => round.map(t => t.toFixed(1)).join(' '), first = await once();
  let now = judgeSteady(first, limit), said = `${show(first)} ms`;
  if (now.slow.length) {
    const before = await runner(), rounds: number[][] = [];
    while (rounds.length < AGAIN) rounds.push(await once());
    const after = await runner(), work = before && after && (before + after) / 2;
    now = judgeSteady(first, limit, { rounds, work });
    said += `; over the limit of ${limit}, so again on ${AGAIN} new pages: the middle ${show(now.times)} ms, ${work ? `fixed work ${work.toFixed(1)} ms, normal ${NORMAL}, corrected by ${now.by.toFixed(2)}${now.runner > CAP ? `, and the runner is ${now.runner.toFixed(2)}x slower, beyond the cap: it can be the reason` : ''}` : 'not corrected'}; as measured ${rounds.map(show).join(' | ')}`;
  }
  return { slow: now.slow, said };
}
