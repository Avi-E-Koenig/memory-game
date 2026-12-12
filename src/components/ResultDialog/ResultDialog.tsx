import type { ReactNode } from 'react';
import { ranking } from '../../game/state';
import { formatTime } from '../../game/time';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import './ResultDialog.css';

type Props = {
  scores: readonly number[];
  moves: number;
  elapsed: number;
  onRestart: () => void;
  onNewGame: () => void;
  onClose: () => void;
};

/**
 * Esc closes the result, so the players can look at the finished board. Restart and New Game stay
 * available in the header (on phones in the menu).
 */
export function ResultDialog({ scores, moves, elapsed, onRestart, onNewGame, onClose }: Props) {
  const isSolo = scores.length === 1;
  return (
    <Dialog labelledBy="result-title" describedBy="result-lead result-details" onCancel={onClose}>
      <div className={`result result--${isSolo ? 'solo' : 'players'}`}>
        <h2 id="result-title" className="result__title">
          {isSolo ? 'You did it!' : winnerTitle(scores)}
        </h2>
        <p id="result-lead" className="result__lead">
          Game over! {isSolo ? 'Here’s how you got on…' : 'Here are the results…'}
        </p>
        {isSolo ? (
          <dl id="result-details" className="result__rows">
            <div className="result__row">
              <dt>Time Elapsed</dt>
              <dd className="result__value">{formatTime(elapsed)}</dd>
            </div>
            <div className="result__row">
              <dt>Moves Taken</dt>
              <dd className="result__value">{count(moves, 'Move')}</dd>
            </div>
          </dl>
        ) : (
          <PlayerRanking scores={scores} />
        )}
        <div className="result__actions">
          <Button variant="primary" onClick={onRestart}>
            Restart
          </Button>
          <Button variant="secondary" onClick={onNewGame}>
            Setup New Game
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function PlayerRanking({ scores }: { scores: readonly number[] }): ReactNode {
  return (
    <ol id="result-details" className="result__rows">
      {ranking(scores).map(({ player, pairs, isWinner }) => (
        <li key={player} className={`result__row${isWinner ? ' result__row--winner' : ''}`}>
          <span>
            Player {player + 1}
            {isWinner && ' (Winner!)'}
          </span>{' '}
          <span className="result__value">{count(pairs, 'Pair')}</span>
        </li>
      ))}
    </ol>
  );
}

function winnerTitle(scores: readonly number[]): string {
  const winners = ranking(scores).filter(({ isWinner }) => isWinner);
  return winners.length > 1 ? 'It’s a tie!' : `Player ${winners[0].player + 1} Wins!`;
}

function count(amount: number, noun: string): string {
  return `${amount} ${noun}${amount === 1 ? '' : 's'}`;
}
