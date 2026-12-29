// The judge of the tests that ask if something is done in time (steady.ts): one stall is forgiven, a slow list is found. With no page, for it is about numbers.
import { expect, test } from '@playwright/test';
import { judgeSteady } from './steady';
import { NORMAL } from './swap-judge';

const flat = (rounds: number, acts: number, ms: number) => Array.from({ length: rounds }, () => Array(acts).fill(ms) as number[]);
const stall = (rounds: number[][], ...at: [number, number, number][]) => rounds.map((round, r) => round.map((ms, i) => at.find(([y, x]) => y === r && x === i)?.[2] ?? ms));

test('the judge of the time: a stall in one round is no slow act, and a second measure is asked for only when the middle is over', () => {
  // toolkit 172: 174.9 ms at the most of eight letters, where nine other runs had 49 to 84
  expect(judgeSteady(stall(flat(3, 9, 60), [0, 3, 174.9]), 100)).toMatchObject({ slow: [], slowCold: false });
  expect(judgeSteady(stall(flat(3, 9, 60), [0, 3, 900], [1, 5, 900], [2, 0, 900]), 100), 'one in each round, each at another act').toMatchObject({ slow: [], slowCold: false });
  expect(judgeSteady(stall(flat(3, 9, 60), [0, 3, 175], [1, 3, 175]), 100).slow, 'the same act two times: it is measured again').toEqual([3]);
  expect(judgeSteady(stall(flat(3, 9, 60), [0, 3, 175], [1, 3, 175]), 100, { rounds: stall(flat(5, 9, 60), [0, 3, 175], [4, 3, 175]), work: NORMAL }).slow, 'and there it is not slow').toEqual([]);
  expect(judgeSteady([[60], [900], [60]], 100)).toMatchObject({ slow: [], slowCold: false });
});
test('the judge of the time: what is slow is found, also when it is slow only at first, and a slow runner is corrected by the cap at the most', () => {
  const again = (ms: number, work: number | null = NORMAL) => ({ rounds: flat(5, 9, ms), work });
  expect(judgeSteady(flat(3, 9, 100), 100, again(100)).slow, 'at the limit is over it').toHaveLength(9);
  const one = stall(flat(3, 9, 60), [0, 3, 120], [1, 3, 120], [2, 3, 120]);
  expect(judgeSteady(one, 100, { rounds: flat(5, 9, 60).map(round => round.with(3, 120)), work: NORMAL }).slow, 'one slow act of nine').toEqual([3]);
  expect(judgeSteady(flat(3, 9, 130), 100, again(130, NORMAL * 1.4)).slow, 'a runner that is 1.4 times slower').toEqual([]);
  expect(judgeSteady(flat(3, 9, 130), 100, again(130, NORMAL / 2)).slow, 'a quick runner has no other limit').toHaveLength(9);
  expect(judgeSteady(flat(3, 9, 160), 100, again(160, NORMAL * 3)).slow, 'beyond the cap').toHaveLength(9);
  expect(judgeSteady(flat(3, 9, 130), 100, again(130, null)).slow, 'WebKit, with no brake').toHaveLength(9);
  expect(judgeSteady([Array(9).fill(140), Array(9).fill(50), Array(9).fill(50)], 100, again(50)), 'the first round alone').toMatchObject({ slow: [], slowCold: true });
});
