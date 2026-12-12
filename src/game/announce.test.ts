import { describe, expect, it } from 'vitest';
import { announcement, tilePosition } from './announce';
import { type GameState, createGame, reducer } from './state';

const nameOf = (pair: number) => `#${pair}`;
const flip = (state: GameState, ...tiles: number[]) =>
  tiles.reduce((current, tile) => reducer(current, { type: 'flip', tile }), state);
const newGame = (players: number) => createGame({ deck: [1, 1, 2, 2], players });

describe('announcement', () => {
  it('is silent before the first move', () => {
    expect(announcement(newGame(1), nameOf)).toBe('');
  });

  it('reads what is on the first tile', () => {
    expect(announcement(flip(newGame(1), 2), nameOf)).toBe('#2.');
  });

  it('counts the pairs in a solo game', () => {
    expect(announcement(flip(newGame(1), 0, 1), nameOf)).toBe('#1. Match! 1 of 2 pairs found.');
    expect(announcement(flip(newGame(1), 0, 2), nameOf)).toBe('#2. No match.');
  });

  it('names the score and the next player in a multiplayer game', () => {
    expect(announcement(flip(newGame(2), 0, 1), nameOf)).toBe(
      '#1. Match! Player 1 has 1 pair. Player 2’s turn.',
    );
    expect(announcement(flip(newGame(2), 0, 2), nameOf)).toBe('#2. No match. Player 2’s turn.');
  });

  it('stays the same when the move settles, so it is read once', () => {
    const shown = flip(newGame(2), 0, 2);
    const settled = reducer(shown, { type: 'settle' });
    expect(announcement(settled, nameOf)).toBe(announcement(shown, nameOf));
  });

  it('leaves out the next turn once every pair is found', () => {
    const onePairLeft = reducer(flip(newGame(2), 0, 1), { type: 'settle' });
    expect(announcement(flip(onePairLeft, 2, 3), nameOf)).not.toContain('turn');
  });

  it('confirms a restart', () => {
    const restarted = reducer(flip(newGame(1), 0), { type: 'restart', deck: [1, 2, 1, 2] });
    expect(announcement(restarted, nameOf)).toBe('New game. All tiles are hidden.');
  });
});

describe('tilePosition', () => {
  it('counts rows and columns from 1 on both grids', () => {
    expect(tilePosition(15, 16)).toBe('Row 4, column 4');
    expect(tilePosition(6, 36)).toBe('Row 2, column 1');
  });
});
