import { describe, expect, it } from 'vitest';
import { createDeck } from './deck';

describe('createDeck', () => {
  it.each([
    [4, 8],
    [6, 18],
  ] as const)('holds every pair exactly twice on grid size %i (%i pairs)', (gridSize, pairs) => {
    const sorted = [...createDeck(gridSize)].sort((a, b) => a - b);
    expect(sorted).toEqual(Array.from({ length: pairs * 2 }, (_, i) => Math.floor(i / 2) + 1));
  });

  it('shuffles with the given random source', () => {
    // random() = 0 always swaps the last open tile with the first one
    expect(createDeck(4, () => 0)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 1]);
  });

  it('can leave every tile where it is', () => {
    expect(createDeck(4, () => 0.999)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]);
  });
});
