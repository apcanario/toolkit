import { expect, test } from 'vitest';
import { parse } from './settings.ts';

test('what was kept comes back, and damaged text gives the first value', () => {
  expect(parse('{"level":80}')).toEqual({ level: 80 });
  for (const text of [null, '', '{', 'null', '[]', '{"level":"80"}', '{"level":101}']) expect(parse(text), String(text)).toEqual({ level: 50 });
});
