import './Stats.css';

type Props = { scores: readonly number[]; turn: number };

/** One card per player. The active one has a pointer and, on wide screens, "Current turn". */
export function PlayerStats({ scores, turn }: Props) {
  return (
    <ol className="stats stats--players">
      {scores.map((score, player) => {
        const isCurrent = player === turn;
        return (
          <li
            key={player} // players keep their seat for the whole game
            className={`stats__card${isCurrent ? ' stats__card--current' : ''}`}
          >
            <span className="stats__label">
              <span className="stats__short-name" aria-hidden="true">
                P{player + 1}
              </span>
              <span className="stats__full-name">Player {player + 1}</span>
            </span>
            <span className="stats__value">
              {score}
              <span className="visually-hidden"> {score === 1 ? 'pair' : 'pairs'}</span>
            </span>
            {isCurrent && <span className="stats__turn">Current turn</span>}
          </li>
        );
      })}
    </ol>
  );
}
