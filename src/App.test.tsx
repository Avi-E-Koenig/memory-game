import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  // Leaves the deck in order, so tiles 1 and 2 are a pair, 3 and 4 are the next, and so on.
  vi.spyOn(Math, 'random').mockReturnValue(0.999);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
const board = () => screen.getByRole('group', { name: /^Board/ });
const tiles = () => within(board()).getAllByRole('button');
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const button = (name: string) => screen.getByRole('button', { name });

/** Flips two tiles and waits until the move has settled. */
async function play(first: number, second: number) {
  await user.click(tiles()[first]);
  await user.click(tiles()[second]);
  wait(1000);
}

async function startGame({ players = '1', theme = 'Numbers', grid = '4x4' }) {
  await user.click(button('New Game'));
  await user.click(screen.getByRole('radio', { name: theme }));
  await user.click(screen.getByRole('radio', { name: players }));
  await user.click(screen.getByRole('radio', { name: grid }));
  await user.click(button('Start Game'));
}

async function findAllPairs() {
  for (let tile = 0; tile < tiles().length; tile += 2) await play(tile, tile + 1);
}

describe('solo game', () => {
  it('opens on a 4x4 board with the numbers hidden', () => {
    render(<App />);
    expect(tiles()).toHaveLength(16);
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, hidden');
    expect(screen.queryByText('8')).not.toBeInTheDocument();
  });

  it('turns a miss back and keeps a match', async () => {
    render(<App />);
    await play(0, 2);
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, hidden');
    await play(0, 1);
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, 1, found');
    expect(screen.getByText('Moves').nextElementSibling).toHaveTextContent('2');
  });

  it('starts the clock with the first tile', async () => {
    render(<App />);
    const time = screen.getByText('Time').nextElementSibling;
    wait(5000);
    expect(time).toHaveTextContent('0:00');
    await user.click(tiles()[0]);
    wait(3000);
    expect(time).toHaveTextContent('0:03');
  });

  it('shows the time and the moves once every pair is found', async () => {
    render(<App />);
    await findAllPairs();
    const dialog = screen.getByRole('dialog', { name: 'You did it!' });
    expect(within(dialog).getByText('8 Moves')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Restart' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, hidden');
    expect(screen.getByText('Time').nextElementSibling).toHaveTextContent('0:00');
  });

  it('closes the result on Esc and shows it again after the next game', async () => {
    render(<App />);
    await findAllPairs();
    // Esc fires a cancel event on a modal dialog. jsdom has no modal dialogs, so fire it here.
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, 1, found');

    await user.click(button('Restart'));
    await findAllPairs();
    expect(screen.getByRole('dialog', { name: 'You did it!' })).toBeInTheDocument();
  });

  it('reads the result of a move in the live region', async () => {
    render(<App />);
    await play(0, 2);
    const message = screen.getByText('2. No match.');
    expect(message).toHaveAttribute('aria-live', 'polite');
  });
});

describe('multiplayer game', () => {
  it('passes the turn after every move and scores the pairs', async () => {
    render(<App />);
    await startGame({ players: '2' });
    await play(0, 1);
    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('Player 11 pair');
    expect(second).toHaveTextContent('Current turn');
  });

  it('names the winner and ranks the players', async () => {
    render(<App />);
    await startGame({ players: '2' });
    await play(0, 2); // player 1 misses, so player 2 finds the odd pairs
    await play(0, 1);
    await play(2, 4);
    await play(2, 3);
    for (let tile = 4; tile < 16; tile += 2) await play(tile, tile + 1);

    const dialog = screen.getByRole('dialog', { name: 'Player 2 Wins!' });
    const rows = within(dialog).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual([
      'Player 2 (Winner!) 5 Pairs',
      'Player 1 3 Pairs',
    ]);
  });

  it.each([3, 4])('gives each of %i players a turn, then starts again', async (players) => {
    render(<App />);
    await startGame({ players: String(players) });
    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(players);
    for (let move = 0; move <= players; move++) {
      const current = cards.filter((card) => card.textContent?.includes('Current turn'));
      expect(current).toEqual([cards[move % players]]);
      await play(0, 2); // always a miss
    }
  });

  it.each([
    {
      players: 3,
      misses: [0, 1, 3, 4], // moves, counted from 0: players 1 and 2 miss twice
      title: 'Player 3 Wins!',
      rows: ['Player 3 (Winner!) 4 Pairs', 'Player 1 2 Pairs', 'Player 2 2 Pairs'],
    },
    {
      players: 4,
      misses: [0, 1, 2, 6], // player 3 misses twice
      title: 'Player 4 Wins!',
      rows: [
        'Player 4 (Winner!) 3 Pairs',
        'Player 1 2 Pairs',
        'Player 2 2 Pairs',
        'Player 3 1 Pair',
      ],
    },
  ])('ranks $players players', async ({ players, misses, title, rows }) => {
    render(<App />);
    await startGame({ players: String(players) });
    let tile = 0;
    for (let move = 0; tile < 16; move++) {
      if (misses.includes(move)) {
        await play(12, 14);
      } else {
        await play(tile, tile + 1);
        tile += 2;
      }
    }
    const dialog = screen.getByRole('dialog', { name: title });
    const ranked = within(dialog).getAllByRole('listitem');
    expect(ranked.map((row) => row.textContent)).toEqual(rows);
  });

  it('calls a shared first place a tie', async () => {
    render(<App />);
    await startGame({ players: '2' });
    await findAllPairs();
    expect(screen.getByRole('dialog', { name: 'It’s a tie!' })).toBeInTheDocument();
  });
});

describe('start screen', () => {
  it('starts a 6x6 icons game and keeps the choices for the next one', async () => {
    render(<App />);
    await startGame({ theme: 'Icons', grid: '6x6' });
    expect(tiles()).toHaveLength(36);
    await user.click(tiles()[0]);
    expect(tiles()[0]).toHaveAccessibleName('Row 1, column 1, anchor');

    await user.click(button('New Game'));
    expect(screen.getByRole('radio', { name: 'Icons' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '6x6' })).toBeChecked();
  });

  it('moves the focus along with the screens', async () => {
    render(<App />);
    expect(document.body).toHaveFocus();
    await user.click(button('New Game'));
    expect(screen.getByRole('radio', { name: 'Numbers' })).toHaveFocus();
    await user.click(button('Start Game'));
    expect(tiles()[0]).toHaveFocus();
  });
});

describe('keyboard', () => {
  it('moves between tiles with the arrow keys and stops at the edges', async () => {
    render(<App />);
    act(() => tiles()[0].focus());
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(tiles()[5]).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(tiles()[4]).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(tiles()[0]).toHaveFocus();
  });

  it('keeps the focus on a tile after it is found', async () => {
    render(<App />);
    await play(0, 1);
    expect(tiles()[1]).toHaveFocus();
  });
});

describe('phone menu', () => {
  it('pauses the clock while it is open', async () => {
    render(<App />);
    await user.click(tiles()[0]);
    wait(2000);
    await user.click(button('Menu'));
    wait(5000);
    await user.click(button('Resume Game'));
    expect(screen.getByText('Time').nextElementSibling).toHaveTextContent('0:02');
  });

  it('restarts the game', async () => {
    render(<App />);
    await play(0, 1);
    await user.click(button('Menu'));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Restart' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('New game. All tiles are hidden.')).toBeInTheDocument();
  });
});
