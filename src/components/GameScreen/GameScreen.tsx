import { useEffect, useReducer, useState } from 'react';
import { announcement } from '../../game/announce';
import { type Settings, createDeck } from '../../game/deck';
import { allFound, createGame, hasStarted, isSettling, reducer } from '../../game/state';
import { useStopwatch } from '../../hooks/useStopwatch';
import { Board } from '../Board/Board';
import { Button } from '../Button/Button';
import { MenuDialog } from '../MenuDialog/MenuDialog';
import { pairName } from '../PairFace/pairName';
import { ResultDialog } from '../ResultDialog/ResultDialog';
import { PlayerStats } from '../Stats/PlayerStats';
import { SoloStats } from '../Stats/SoloStats';
import './GameScreen.css';

type Props = { settings: Settings; onNewGame: () => void };

/** How long both tiles of a move stay up. A miss gets longer, to memorise the second tile. */
const MATCH_MS = 600;
const MISS_MS = 1000;

export function GameScreen({ settings, onNewGame }: Props) {
  const { theme, players, gridSize } = settings;
  // Lazy initialiser: shuffle once, on the first render.
  const [game, dispatch] = useReducer(reducer, null, () =>
    createGame({ deck: createDeck(gridSize), players }),
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isResultClosed, setIsResultClosed] = useState(false);

  const isSolo = players === 1;
  const isComplete = allFound(game);
  const stopwatch = useStopwatch(isSolo && hasStarted(game) && !isComplete && !isMenuOpen);

  const settling = isSettling(game);
  const settleMs = game.lastMove?.matched ? MATCH_MS : MISS_MS;
  useEffect(() => {
    if (!settling) return;
    const timer = setTimeout(() => dispatch({ type: 'settle' }), settleMs);
    return () => clearTimeout(timer);
  }, [settling, settleMs]);

  function restart() {
    dispatch({ type: 'restart', deck: createDeck(gridSize) });
    stopwatch.reset();
    setIsMenuOpen(false);
    setIsResultClosed(false);
  }

  return (
    <div className="game">
      <header className="game__header">
        <h1 className="game__title">memory</h1>
        <div className="game__actions">
          <Button variant="primary" className="game__restart" onClick={restart}>
            Restart
          </Button>
          <Button variant="secondary" onClick={onNewGame}>
            New Game
          </Button>
        </div>
        <Button
          variant="primary"
          className="game__menu"
          aria-haspopup="dialog"
          onClick={() => setIsMenuOpen(true)}
        >
          Menu
        </Button>
      </header>

      <main className="game__main" data-screen-focus>
        <div className="game__board">
          <Board
            game={game}
            theme={theme}
            gridSize={gridSize}
            onFlip={(tile) => dispatch({ type: 'flip', tile })}
          />
        </div>
        {isSolo ? (
          <SoloStats elapsed={stopwatch.elapsed} moves={game.moves} />
        ) : (
          <PlayerStats scores={game.scores} turn={game.turn} />
        )}
        {/* Not role="status": Orca doesn't read text changes in it */}
        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          {announcement(game, (pair) => pairName(theme, pair))}
        </p>
      </main>

      {isMenuOpen && (
        <MenuDialog
          onRestart={restart}
          onNewGame={onNewGame}
          onResume={() => setIsMenuOpen(false)}
        />
      )}
      {isComplete && !settling && !isResultClosed && (
        <ResultDialog
          scores={game.scores}
          moves={game.moves}
          elapsed={stopwatch.elapsed}
          onRestart={restart}
          onNewGame={onNewGame}
          onClose={() => setIsResultClosed(true)}
        />
      )}
    </div>
  );
}
