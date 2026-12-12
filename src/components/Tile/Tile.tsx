import type { ReactNode } from 'react';
import type { TileStatus } from '../../game/state';
import './Tile.css';

type Props = {
  status: TileStatus;
  /** "Row 1, column 2" */
  position: string;
  /** What the face shows, such as "7" or "anchor". */
  name: string;
  onFlip: () => void;
  children: ReactNode;
};

/**
 * A found tile is aria-disabled, not disabled: that would drop the keyboard focus on the very tile
 * that was just flipped. The reducer ignores clicks on it.
 */
export function Tile({ status, position, name, onFlip, children }: Props) {
  const isHidden = status === 'hidden';
  const description = { hidden: 'hidden', up: name, found: `${name}, found` }[status];
  return (
    <button
      type="button"
      className={`tile tile--${status}`}
      aria-label={`${position}, ${description}`}
      aria-disabled={status === 'found'}
      tabIndex={status === 'found' ? -1 : 0}
      onClick={onFlip}
    >
      {!isHidden && children}
    </button>
  );
}
