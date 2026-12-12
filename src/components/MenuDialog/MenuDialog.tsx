import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import './MenuDialog.css';

type Props = { onRestart: () => void; onNewGame: () => void; onResume: () => void };

/** The phone version of the header buttons. Esc resumes the game. */
export function MenuDialog({ onRestart, onNewGame, onResume }: Props) {
  return (
    <Dialog label="Menu" onCancel={onResume}>
      <div className="menu-dialog">
        <Button variant="primary" onClick={onRestart}>
          Restart
        </Button>
        <Button variant="secondary" onClick={onNewGame}>
          New Game
        </Button>
        <Button variant="secondary" onClick={onResume}>
          Resume Game
        </Button>
      </div>
    </Dialog>
  );
}
