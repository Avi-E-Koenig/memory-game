// Text for the screen reader live region, derived from the game state.
import { type GameState, allFound, nextPlayer } from './state';

/** "Row 2, column 3" for a tile on the square board. */
export function tilePosition(tile: number, tileCount: number): string {
  const size = Math.sqrt(tileCount);
  return `Row ${Math.floor(tile / size) + 1}, column ${(tile % size) + 1}`;
}

export function pluralPairs(count: number): string {
  return `${count} ${count === 1 ? 'pair' : 'pairs'}`;
}

/** `nameOf` turns a pair id into what the theme shows, such as "7" or "anchor". */
export function announcement(state: GameState, nameOf: (pair: number) => string): string {
  const { deck, faceUp, lastMove } = state;
  // No position: the player has just pressed the tile.
  const reveal = (tile: number) => `${nameOf(deck[tile])}.`;

  if (faceUp.length === 1) return reveal(faceUp[0]);
  if (!lastMove) return state.restarted ? 'New game. All tiles are hidden.' : '';
  // Reads the same before and after the move settles, so it isn't announced twice.
  return `${reveal(lastMove.tile)} ${outcome(state)}${upNext(state)}`;
}

function outcome({ deck, found, scores, lastMove }: GameState): string {
  if (!lastMove?.matched) return 'No match.';
  if (scores.length === 1)
    return `Match! ${found.length} of ${pluralPairs(deck.length / 2)} found.`;
  return `Match! Player ${lastMove.player + 1} has ${pluralPairs(scores[lastMove.player])}.`;
}

function upNext(state: GameState): string {
  if (state.scores.length === 1 || !state.lastMove || allFound(state)) return '';
  return ` Player ${nextPlayer(state, state.lastMove.player) + 1}’s turn.`;
}
