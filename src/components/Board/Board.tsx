import type { KeyboardEvent } from 'react';
import { tilePosition } from '../../game/announce';
import type { Settings } from '../../game/deck';
import { type GameState, tileStatus } from '../../game/state';
import { PairFace } from '../PairFace/PairFace';
import { pairName } from '../PairFace/pairName';
import { Tile } from '../Tile/Tile';
import './Board.css';

type Props = {
  game: GameState;
  theme: Settings['theme'];
  gridSize: Settings['gridSize'];
  onFlip: (tile: number) => void;
};

export function Board({ game, theme, gridSize, onFlip }: Props) {
  /** Arrow keys move between tiles; Tab still works, so nobody has to know about them. */
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const tiles = [...event.currentTarget.querySelectorAll('button')];
    const current = tiles.findIndex((tile) => tile === event.target);
    const column = current % gridSize;
    const next = {
      ArrowLeft: column > 0 ? current - 1 : current,
      ArrowRight: column < gridSize - 1 ? current + 1 : current,
      ArrowUp: current - gridSize,
      ArrowDown: current + gridSize,
    }[event.key];
    if (next === undefined || current === -1) return;
    event.preventDefault(); // the arrows would scroll the page
    tiles[next]?.focus();
  }

  return (
    <div
      className={`board board--${gridSize}`}
      role="group"
      aria-label={`Board, ${gridSize} by ${gridSize} tiles`}
      onKeyDown={moveFocus}
    >
      {game.deck.map((pair, tile) => (
        <Tile
          key={tile} // tiles never move, so the index identifies them
          status={tileStatus(game, tile)}
          position={tilePosition(tile, game.deck.length)}
          name={pairName(theme, pair)}
          onFlip={() => onFlip(tile)}
        >
          <PairFace theme={theme} pair={pair} />
        </Tile>
      ))}
    </div>
  );
}
