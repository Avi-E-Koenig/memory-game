import { describe, expect, it } from 'vitest';
import {
  type GameState,
  allFound,
  createGame,
  hasStarted,
  ranking,
  reducer,
  tileStatus,
} from './state';

const deck = [1, 1, 2, 2];
const newGame = (players = 1) => createGame({ deck, players });
const flip = (state: GameState, ...tiles: number[]) =>
  tiles.reduce((current, tile) => reducer(current, { type: 'flip', tile }), state);
const settle = (state: GameState) => reducer(state, { type: 'settle' });

describe('a move', () => {
  it('counts once both tiles are flipped', () => {
    const first = flip(newGame(), 0);
    expect(first.moves).toBe(0);
    expect(flip(first, 2).moves).toBe(1);
  });

  it('turns two different tiles back when it settles', () => {
    const shown = flip(newGame(), 0, 2);
    expect([tileStatus(shown, 0), tileStatus(shown, 2)]).toEqual(['up', 'up']);
    const after = settle(shown);
    expect([tileStatus(after, 0), tileStatus(after, 2)]).toEqual(['hidden', 'hidden']);
  });

  it('keeps a matching pair found', () => {
    const after = settle(flip(newGame(), 0, 1));
    expect([tileStatus(after, 0), tileStatus(after, 1)]).toEqual(['found', 'found']);
  });

  it('ignores the same tile twice', () => {
    const state = flip(newGame(), 0);
    expect(flip(state, 0)).toBe(state);
  });

  it('ignores a third tile until it settles', () => {
    const state = flip(newGame(), 0, 2);
    expect(flip(state, 1)).toBe(state);
  });

  it('ignores tiles that were already found', () => {
    const state = settle(flip(newGame(), 0, 1));
    expect(flip(state, 0)).toBe(state);
  });

  it('settles only when two tiles are showing', () => {
    const state = flip(newGame(), 0);
    expect(settle(state)).toBe(state);
  });
});

describe('turns and scores', () => {
  it('gives the pair to the player who found it', () => {
    const missed = settle(flip(newGame(3), 0, 2));
    expect(flip(missed, 0, 1).scores).toEqual([0, 1, 0]);
  });

  it('passes the turn after a match as well as after a miss', () => {
    expect(settle(flip(newGame(2), 0, 2)).turn).toBe(1);
    expect(settle(flip(newGame(2), 0, 1)).turn).toBe(1);
  });

  it('goes back to the first player after the last one', () => {
    const second = settle(flip(newGame(2), 0, 2));
    expect(settle(flip(second, 0, 2)).turn).toBe(0);
  });
});

describe('the game', () => {
  it('starts with the first flipped tile', () => {
    expect(hasStarted(newGame())).toBe(false);
    expect(hasStarted(flip(newGame(), 0))).toBe(true);
  });

  it('is complete as soon as the last pair is up', () => {
    const onePairLeft = settle(flip(newGame(), 0, 1));
    expect(allFound(onePairLeft)).toBe(false);
    expect(allFound(flip(onePairLeft, 2, 3))).toBe(true);
  });

  it('restarts with a new deck and the same number of players', () => {
    const state = reducer(flip(newGame(3), 0, 1), { type: 'restart', deck: [2, 1, 2, 1] });
    expect(state).toEqual({ ...createGame({ deck: [2, 1, 2, 1], players: 3 }), restarted: true });
  });
});

describe('ranking', () => {
  it('sorts the players by pairs, best first', () => {
    expect(ranking([4, 3, 8, 1]).map(({ player }) => player)).toEqual([2, 0, 1, 3]);
    expect(ranking([4, 3, 8, 1]).filter(({ isWinner }) => isWinner)).toHaveLength(1);
  });

  it('marks everyone with the top score as a winner', () => {
    const winners = ranking([6, 3, 6, 1]).filter(({ isWinner }) => isWinner);
    expect(winners.map(({ player }) => player)).toEqual([0, 2]);
  });
});
