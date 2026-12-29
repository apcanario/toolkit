// For a test that asks if something is done in time. One number says as much of the machine as of the library: a runner that stands still for 100 ms is no slow list.
// So the same acts are made in three rounds, and the middle one of each act is judged. When one is over the limit all of it is measured again, in five rounds and with the runner
// measured too, as for a swap (swap-judge.ts). What is slow is over in both; a stall is not. The second measure is made only then, so a green test pays for two rounds more and no fixed work.
import type { Page } from '@playwright/test';
import { CAP, NORMAL, correction, fixedWork } from './swap-judge';

const middle = (all: number[]) => [...all].sort((a, b) => a - b)[all.length >> 1];
/** The middle of each act. rounds[r][i]: the ms of act i in round r. */
export const middles = (rounds: number[][]) => rounds[0].map((_, i) => middle(rounds.map(round => round[i])));
/** The acts that are over the limit in the first measure, and in the second after the correction. cold: the middle of all acts of the first round, for a list that is slow only until the page is warm; with fewer than three acts nobody can tell it from a stall. */
export function judgeSteady(first: number[][], limit: number, again?: { rounds: number[][]; work: number | null }) {
  const { by } = again?.work ? correction(again.work) : { by: 1 }, one = middles(first), two = again && middles(again.rounds).map(t => t / by), cold = first[0].length < 3 ? 0 : middle(first[0]) / by;
  return { by, times: two ?? one, cold, slow: one.flatMap((t, i) => t >= limit && (!two || two[i] >= limit) ? [i] : []), slowCold: cold >= limit };
}
/** measure(rounds): makes the acts so many times, and gives their ms. brake: how many times slower the processor is, in Chromium. Gives back `slow`, the acts that are too slow (-1: the first round), and `said`, a line for the log. */
export async function steady(page: Page, limit: number, measure: (rounds: number) => Promise<number[][]>, brake = 1) {
  const cpu = page.context().browser()?.browserType().name() === 'chromium' ? await page.context().newCDPSession(page) : null, rate = (n: number) => cpu?.send('Emulation.setCPUThrottlingRate', { rate: n });
  // the fixed work is always done at 6x, for which NORMAL is measured
  const runner = async () => { if (!cpu) return null; await rate(6); const ms = await fixedWork(page); await rate(brake); return ms; };
  if (brake > 1) await rate(brake);
  const first = await measure(3);
  let now = judgeSteady(first, limit), said = `the middle of three: ${now.times.map(t => t.toFixed(1)).join(' ')} ms, as measured ${first.map(round => round.map(t => Math.round(t)).join(' ')).join(' | ')}`;
  if (now.slow.length || now.slowCold) {
    const before = await runner(), rounds = await measure(5), after = await runner(), work = before && after && (before + after) / 2;
    now = judgeSteady(first, limit, { rounds, work });
    said += `; over the limit of ${limit}, so again, the middle of five, ${work ? `fixed work ${work.toFixed(1)} ms, normal ${NORMAL}, corrected by ${now.by.toFixed(2)} (${CAP} at the most)` : 'not corrected'}: ${now.times.map(t => t.toFixed(1)).join(' ')} ms, as measured ${rounds.map(round => round.map(t => Math.round(t)).join(' ')).join(' | ')}`;
  }
  if (brake > 1) await rate(1);
  return { slow: [...now.slowCold ? [-1] : [], ...now.slow], said };
}
