import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useStopwatch } from './useStopwatch';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const render = (running: boolean) =>
  renderHook((isRunning: boolean) => useStopwatch(isRunning), { initialProps: running });

it('counts only while running', () => {
  const { result, rerender } = render(false);
  wait(5000);
  expect(result.current.elapsed).toBe(0);

  rerender(true);
  wait(2000);
  expect(result.current.elapsed).toBe(2000);
});

it('leaves out the time spent paused', () => {
  const { result, rerender } = render(true);
  wait(2000);
  rerender(false);
  wait(10_000);
  rerender(true);
  wait(1000);
  expect(result.current.elapsed).toBe(3000);
});

it('starts from zero after a reset', () => {
  const { result, rerender } = render(true);
  wait(2000);
  act(() => result.current.reset());
  rerender(false);
  rerender(true);
  wait(1000);
  expect(result.current.elapsed).toBe(1000);
});
