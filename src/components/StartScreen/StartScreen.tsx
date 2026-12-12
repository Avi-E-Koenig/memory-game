import { type SubmitEvent, useState } from 'react';
import type { Settings } from '../../game/deck';
import { Button } from '../Button/Button';
import { OptionGroup } from '../OptionGroup/OptionGroup';
import './StartScreen.css';

type Props = { settings: Settings; onStart: (settings: Settings) => void };

const themes = [
  { value: 'numbers', label: 'Numbers' },
  { value: 'icons', label: 'Icons' },
] as const;
const playerCounts = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
] as const;
const gridSizes = [
  { value: 4, label: '4x4' },
  { value: 6, label: '6x6' },
] as const;

/** Opens with the settings of the last game selected. */
export function StartScreen({ settings, onStart }: Props) {
  const [draft, setDraft] = useState(settings);

  function start(event: SubmitEvent) {
    event.preventDefault();
    onStart(draft);
  }

  return (
    <main className="start">
      <h1 className="start__title">memory</h1>
      <form className="start__form" onSubmit={start} data-screen-focus>
        <OptionGroup
          legend="Select Theme"
          name="theme"
          options={themes}
          selected={draft.theme}
          onSelect={(theme) => setDraft({ ...draft, theme })}
        />
        <OptionGroup
          legend="Number of Players"
          name="players"
          options={playerCounts}
          selected={draft.players}
          onSelect={(players) => setDraft({ ...draft, players })}
        />
        <OptionGroup
          legend="Grid Size"
          name="grid-size"
          options={gridSizes}
          selected={draft.gridSize}
          onSelect={(gridSize) => setDraft({ ...draft, gridSize })}
        />
        <Button variant="primary" type="submit" className="start__button">
          Start Game
        </Button>
      </form>
    </main>
  );
}
