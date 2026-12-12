/** The choices made on the start screen. */
export type Settings = {
  theme: 'numbers' | 'icons';
  players: 1 | 2 | 3 | 4;
  gridSize: 4 | 6;
};

/**
 * One entry per tile, holding the id of its pair (1 to 8, or 1 to 18 on the 6x6 grid).
 * The board turns an id into a number or an icon, so the rules don't know about themes.
 */
export type Deck = readonly number[];

/** Every pair twice, in random order (Fisher-Yates, so each order is equally likely). */
export function createDeck(gridSize: Settings['gridSize'], random = Math.random): Deck {
  const pairs = gridSize ** 2 / 2;
  const deck = Array.from({ length: pairs * 2 }, (_, index) => Math.floor(index / 2) + 1);
  for (let last = deck.length - 1; last > 0; last -= 1) {
    const pick = Math.floor(random() * (last + 1));
    [deck[last], deck[pick]] = [deck[pick], deck[last]];
  }
  return deck;
}
