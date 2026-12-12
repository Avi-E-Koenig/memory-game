import { formatTime } from '../../game/time';
import './Stats.css';

type Props = { elapsed: number; moves: number };

export function SoloStats({ elapsed, moves }: Props) {
  return (
    <dl className="stats stats--solo">
      <div className="stats__card">
        <dt className="stats__label">Time</dt>
        <dd className="stats__value">{formatTime(elapsed)}</dd>
      </div>
      <div className="stats__card">
        <dt className="stats__label">Moves</dt>
        <dd className="stats__value">{moves}</dd>
      </div>
    </dl>
  );
}
