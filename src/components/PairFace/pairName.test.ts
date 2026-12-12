import { expect, it } from 'vitest';
import { icons } from './icons';
import { pairName } from './pairName';

it('has a different icon for each of the 18 pairs on the largest grid', () => {
  expect(new Set(icons.map(({ name }) => name)).size).toBe(18);
  expect(new Set(icons.map(({ path }) => path)).size).toBe(18);
});

it('names a pair by its number or its icon', () => {
  expect(pairName('numbers', 18)).toBe('18');
  expect(pairName('icons', 1)).toBe('anchor');
  expect(pairName('icons', 18)).toBe('umbrella');
});
