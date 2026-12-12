import type { Settings } from '../../game/deck';
import { icons } from './icons';
import './PairFace.css';

type Props = { theme: Settings['theme']; pair: number };

/** The number or icon on a face-up tile. The tile's label already names it, so it's hidden. */
export function PairFace({ theme, pair }: Props) {
  if (theme === 'numbers') {
    return (
      <span className="pair-face" aria-hidden="true">
        {pair}
      </span>
    );
  }
  const { width, path } = icons[pair - 1];
  return (
    <svg className="pair-face pair-face--icon" viewBox={`0 0 ${width} 512`} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
