import { useEffect, useRef, useState } from 'react';

const TICK_MS = 200;

/**
 * Milliseconds spent with `running` true. Each tick reads the clock instead of counting ticks,
 * because browsers slow timers down in background tabs.
 */
export function useStopwatch(running: boolean) {
  const [elapsed, setElapsed] = useState(0);
  const total = useRef(0); // survives a pause, so the next run continues from it

  useEffect(() => {
    if (!running) return;
    const startedAt = performance.now() - total.current;
    const timer = setInterval(() => {
      total.current = performance.now() - startedAt;
      setElapsed(total.current);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  function reset() {
    total.current = 0;
    setElapsed(0);
  }

  return { elapsed, reset };
}
