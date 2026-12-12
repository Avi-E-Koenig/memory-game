import { useEffect, useRef, useState } from 'react';
import { GameScreen } from './components/GameScreen/GameScreen';
import { StartScreen } from './components/StartScreen/StartScreen';
import type { Settings } from './game/deck';

/** The site opens on this board; New Game leads to the start screen. */
const defaultSettings: Settings = { theme: 'numbers', players: 1, gridSize: 4 };

export function App() {
  const [settings, setSettings] = useState(defaultSettings);
  const [screen, setScreen] = useState<'start' | 'game'>('game');
  const appRef = useRef<HTMLDivElement>(null);
  const shownScreen = useRef(screen);

  // Changing screens removes the button that was pressed, and the focus with it. Move the focus
  // to the first tile or the chosen theme instead. Skipped on page load.
  useEffect(() => {
    if (shownScreen.current === screen) return;
    shownScreen.current = screen;
    appRef.current
      ?.querySelector<HTMLElement>('[data-screen-focus] :is(button, input:checked)')
      ?.focus();
  }, [screen]);

  function start(chosen: Settings) {
    setSettings(chosen);
    setScreen('game');
  }

  return (
    <div ref={appRef}>
      {screen === 'game' ? (
        <GameScreen settings={settings} onNewGame={() => setScreen('start')} />
      ) : (
        <StartScreen settings={settings} onStart={start} />
      )}
    </div>
  );
}
