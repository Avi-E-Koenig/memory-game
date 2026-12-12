// One game as a pure reducer: every rule can be tested without rendering.
import type { Deck } from './deck';

export type Move = {
  /** The player who made the move, from 0. */
  player: number;
  /** The second tile flipped. */
  tile: number;
  matched: boolean;
};

export type GameState = {
  deck: Deck;
  /** Pairs found per player; its length is the number of players. */
  scores: readonly number[];
  /** Whose turn it is, from 0. */
  turn: number;
  /** Tiles of the current move: none, one, or two until the move is settled. */
  faceUp: readonly number[];
  /** Pair ids found so far. */
  found: readonly number[];
  /** Two flipped tiles make one move. */
  moves: number;
  /** The last completed move, kept for the screen reader message. */
  lastMove: Move | null;
  /** This game replaced another one through Restart. */
  restarted: boolean;
};

export type Action =
  | { type: 'flip'; tile: number }
  /** Ends a move after both tiles have been shown for a moment. */
  | { type: 'settle' }
  /** The caller shuffles: a reducer has to return the same state for the same action. */
  | { type: 'restart'; deck: Deck };

export function createGame({ deck, players }: { deck: Deck; players: number }): GameState {
  return {
    deck,
    scores: Array.from({ length: players }, () => 0),
    turn: 0,
    faceUp: [],
    found: [],
    moves: 0,
    lastMove: null,
    restarted: false,
  };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'flip':
      return flip(state, action.tile);
    case 'settle':
      if (!isSettling(state)) return state;
      // The turn passes after every move, match or not (the brief's rule).
      return { ...state, faceUp: [], turn: nextPlayer(state) };
    case 'restart':
      return {
        ...createGame({ deck: action.deck, players: state.scores.length }),
        restarted: true,
      };
  }
}

function flip(state: GameState, tile: number): GameState {
  if (isSettling(state) || tileStatus(state, tile) !== 'hidden') return state;
  if (state.faceUp.length === 0) return { ...state, faceUp: [tile] };

  const pair = state.deck[tile];
  const matched = state.deck[state.faceUp[0]] === pair;
  return {
    ...state,
    faceUp: [...state.faceUp, tile],
    moves: state.moves + 1,
    found: matched ? [...state.found, pair] : state.found,
    scores: state.scores.map((score, player) =>
      matched && player === state.turn ? score + 1 : score,
    ),
    lastMove: { player: state.turn, tile, matched },
  };
}

/** Both tiles of a move are showing; clicks wait until it is settled. */
export function isSettling(state: GameState): boolean {
  return state.faceUp.length === 2;
}

export function nextPlayer(state: GameState, player = state.turn): number {
  return (player + 1) % state.scores.length;
}

/** The first tile has been flipped. */
export function hasStarted(state: GameState): boolean {
  return state.moves > 0 || state.faceUp.length > 0;
}

export function allFound(state: GameState): boolean {
  return state.found.length * 2 === state.deck.length;
}

export type TileStatus = 'hidden' | 'up' | 'found';

export function tileStatus(state: GameState, tile: number): TileStatus {
  if (state.faceUp.includes(tile)) return 'up';
  return state.found.includes(state.deck[tile]) ? 'found' : 'hidden';
}

export type Ranking = { player: number; pairs: number; isWinner: boolean };

/** Players by pairs found, best first. Ties keep the seating order and share the win. */
export function ranking(scores: readonly number[]): Ranking[] {
  const best = Math.max(...scores);
  return scores
    .map((pairs, player) => ({ player, pairs, isWinner: pairs === best }))
    .sort((a, b) => b.pairs - a.pairs);
}
