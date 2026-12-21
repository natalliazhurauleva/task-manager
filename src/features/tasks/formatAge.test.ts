import { expect, it } from 'vitest';

import { formatAge } from './formatAge';

it.each([
  [59_000, 'just now'],
  [60_000, '1 minute'],
  [7_200_000, '2 hours'],
  [86_400_000, '1 day'],
  [-5_000, 'just now'],
])('formats %i ms as "%s"', (elapsed, expected) => {
  expect(formatAge(1_000_000_000, 1_000_000_000 + elapsed)).toBe(expected);
});
