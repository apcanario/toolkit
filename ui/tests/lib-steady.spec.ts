// The judge of the tests that ask if something is done in time (steady.ts): a stall is forgiven, what is slow is found. With no page, for it is about numbers.
import { expect, test } from '@playwright/test';
import { judgeSteady } from './steady';
import { NORMAL } from './swap-judge';

const acts = (ms: number, slow = ms) => [ms, ms, ms, slow, ms, ms, ms, ms, ms], five = (ms: number, slow = ms) => Array.from({ length: 5 }, () => acts(ms, slow));

test('the judge of the time: what is under the limit is asked one time, and a stall of the runner is no slow act', () => {
  expect(judgeSteady(acts(60, 99), 100).slow).toEqual([]);
  // toolkit 172: 174.9 ms at the most of eight letters, where nine other runs had 49 to 84
  expect(judgeSteady(acts(60, 174.9), 100).slow, 'so it is measured again').toEqual([3]);
  expect(judgeSteady(acts(60, 174.9), 100, { rounds: five(60), work: NORMAL }).slow).toEqual([]);
  expect(judgeSteady(acts(150), 100, { rounds: [acts(900), acts(60), acts(60, 900), acts(60), acts(60)], work: NORMAL }).slow, 'the whole first page, and two stalls after it').toEqual([]);
  expect(judgeSteady(acts(60, 175), 100, { rounds: five(175, 60), work: NORMAL }).slow, 'other acts in the second measure are other stalls').toEqual([]);
});
test('the judge of the time: what is slow is found, and a slow runner is corrected by the cap at the most', () => {
  expect(judgeSteady(acts(100), 100, { rounds: five(100), work: NORMAL }).slow, 'at the limit is over it').toHaveLength(9);
  expect(judgeSteady(acts(60, 120), 100, { rounds: five(60, 120), work: NORMAL }).slow, 'one slow act of nine').toEqual([3]);
  expect(judgeSteady(acts(130), 100, { rounds: five(130), work: NORMAL * 1.4 }).slow, 'a runner that is 1.4 times slower').toEqual([]);
  expect(judgeSteady(acts(130), 100, { rounds: five(130), work: NORMAL / 2 }).slow, 'a quick runner has no other limit').toHaveLength(9);
  expect(judgeSteady(acts(160), 100, { rounds: five(160), work: NORMAL * 3 }).slow, 'beyond the cap').toHaveLength(9);
  expect(judgeSteady(acts(130), 100, { rounds: five(130), work: null }).slow, 'WebKit, with no brake').toHaveLength(9);
});
