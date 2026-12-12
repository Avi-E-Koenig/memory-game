import { expect, it } from 'vitest';
import { formatTime } from './time';

it.each([
  [0, '0:00'],
  [999, '0:00'],
  [9_000, '0:09'],
  [113_400, '1:53'],
  [3_725_000, '62:05'],
])('formats %i ms as %s', (ms, text) => {
  expect(formatTime(ms)).toBe(text);
});
