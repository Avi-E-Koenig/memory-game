# Frontend Mentor - Memory game solution

This is a solution to the [Memory game challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/memory-game-vse4WFPvM). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [Component breakdown](#component-breakdown)
  - [State: one reducer, no Context](#state-one-reducer-no-context)
  - [How a move works](#how-a-move-works)
  - [How the CSS is organised](#how-the-css-is-organised)
  - [Keyboard and screen reader behaviour](#keyboard-and-screen-reader-behaviour)
  - [Where I changed the design](#where-i-changed-the-design)
  - [Decisions the brief left open](#decisions-the-brief-left-open)
  - [What tripped me up](#what-tripped-me-up)
  - [What I learned](#what-i-learned)
  - [Checks](#checks)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

## Overview

A memory game: flip two tiles at a time and find all the pairs, alone against the clock or with up to four players taking turns. Built in React as the fifth project of Frontend Mentor's JavaScript frameworks and libraries path. The rules are a pure, tested reducer; the components only render it.

### The challenge

Users should be able to:

- View the optimal layout for the game depending on their device's screen size
- See hover states for all interactive elements on the page
- Play the Memory game either solo or multiplayer (up to 4 players)
- Set the theme to use numbers or icons within the tiles
- Choose to play on either a 6x6 or 4x4 grid

### Screenshot

![A four-player game at 1440px: a 6x6 grid of round tiles where found pairs are light blue with navy icons, the two hearts just flipped are orange, and the rest are dark; below it four score cards, with Player 2's card in orange marked "Current turn"](./screenshots/desktop.jpg)

<img src="./screenshots/mobile.jpg" alt="The result of a solo game on a 375px phone: a dialog titled 'You did it!' with 0:13 elapsed, 16 moves taken, and the Restart and Setup New Game buttons" width="375">

### Links

- Solution URL: [My solution on Frontend Mentor](https://www.frontendmentor.io/solutions/memory-game-in-react-ts-usereducer-keyboard-and-screen-reader-play--tuy0EWMZD)
- Repository URL: [github.com/Avi-E-Koenig/memory-game](https://github.com/Avi-E-Koenig/memory-game)
- Live Site URL: [avi-e-koenig.github.io/memory-game](https://avi-e-koenig.github.io/memory-game/)

## My process

Colours, type sizes and spacing come from the Figma file's variables. The build was pixel-compared with the Figma frames at 375px, 768px and 1440px.

### Built with

- React 19 and TypeScript (strict), built with Vite
- `useReducer` for the game and `useState` for the settings (no state library, no Context)
- Plain CSS: one stylesheet imported per component, BEM class names, design tokens as custom properties, container query units for the tile faces
- The native `<dialog>` and native radio buttons
- Vitest and Testing Library (56 tests: the rules, the shuffle, the stopwatch, the screen reader texts, and whole games played through the app)
- oxlint, Stylelint (standard config) and Prettier
- Atkinson Hyperlegible, self-hosted through Fontsource
- GitHub Actions to build and deploy to GitHub Pages

### Running it locally

```bash
npm ci
npm run dev      # Vite dev server
npm test         # Vitest
npm run build    # tsc -b, then vite build into dist/
```

### Component breakdown

```text
App                       settings and current screen; moves the focus along with the screen
├─ GameScreen             owns the reducer, the stopwatch and the live region
│  ├─ Board               grid of tiles, arrow keys
│  │  └─ Tile             one button: hidden, up or found
│  │     └─ PairFace      a number or an icon
│  ├─ SoloStats           time and moves
│  ├─ PlayerStats         one card per player, current turn
│  ├─ MenuDialog          phones: Restart, New Game, Resume Game
│  └─ ResultDialog        solo stats or the player ranking
└─ StartScreen            the settings form
   └─ OptionGroup ×3      a fieldset of radio pills

Shared: Button, Dialog
```

The logic lives outside the components:

- [`src/game/deck.ts`](./src/game/deck.ts): the shuffled pairs
- [`src/game/state.ts`](./src/game/state.ts): the rules as a reducer, and everything derived from its state
- [`src/game/announce.ts`](./src/game/announce.ts): the screen reader texts
- [`src/hooks/useStopwatch.ts`](./src/hooks/useStopwatch.ts): the elapsed time

### State: one reducer, no Context

Flipping the second tile can change the tiles, the score, the number of moves and the turn at once. With separate `useState` calls those updates could get out of step, so a game is one object and one reducer with three actions: `flip`, `settle` and `restart`.

- **Nothing derived is stored.** Whether a tile is hidden, up or found, whether the game is over and the ranking are all computed from the deck, the flipped tiles and the pairs found.
- **The reducer stays pure.** Shuffling is random, so `restart` receives the new deck in the action instead of creating it. React calls reducers twice in Strict Mode, and a shuffle inside would give two different boards.
- **Props are enough.** The state goes down two levels, to `Board` and then `Tile`. Context would add indirection without removing anything.
- **Settings are separate.** `App` keeps the theme, players and grid size, because they outlive a game. `StartScreen` edits a draft and hands it over when you press Start Game.

### How a move works

1. The first `flip` shows a tile. In a solo game this also starts the clock.
2. The second `flip` counts the move and scores a match. Both tiles stay orange, and further clicks are ignored.
3. After a short pause (0.6s for a match, 1s for a miss) `settle` turns a miss back and passes the turn. As the brief asks, the turn passes after a match too.

The clock stops with the last pair, not when the result opens, and it pauses while the phone menu covers the board.

### How the CSS is organised

- [`src/styles/global.css`](./src/styles/global.css): design tokens, a small reset, the focus ring, `.visually-hidden` and reduced motion.
- Each component imports its own stylesheet, named with BEM after the component (`.tile--found`, `.stats__card--current`, `.result__row--winner`).
- Mobile first, with two breakpoints: 40em for Figma's tablet layout and 70em for the desktop score cards.
- **Tiles have no fixed size.** They share the board's width, and the numbers and icons are sized in `cqi`, a share of the tile, so the faces follow the tile on every screen.
- **The board also looks at the window's height** (`min()` with `100svh`), so a 6x6 game fits a 1440x900 laptop without scrolling.

### Keyboard and screen reader behaviour

- **Every tile is a button** with its position and state as its name: "Row 2, column 3, hidden", then "Row 2, column 3, anchor", then "…, anchor, found".
- **Tab reaches every tile that is still in play**, and found ones are skipped. The arrow keys move around the grid as an extra; nobody has to know about them.
- **A live region reads each move**: "anchor." and then "flask. No match. Player 2's turn." The message doesn't change when the tiles turn back, so it is read once.
- **Found tiles are `aria-disabled`, not `disabled`.** A disabled button loses the keyboard focus, and it would be the tile you just pressed.
- **The focus moves with the screen**: to the first tile when a game starts, and to the chosen theme on the start screen. The dialogs return it to where it was.
- **Colour is never the only sign**: the current player also has a pointer and the text "Current turn", which phones keep for screen readers.

### Where I changed the design

Much of the design's text is hard to read against its background. I kept all the backgrounds and darkened the text until it passes WCAG 1.4.3 (AA):

| Text                                               | Design                        | Changed to                       |
| -------------------------------------------------- | ----------------------------- | -------------------------------- |
| Numbers and icons on found tiles, unselected pills | white on light blue, 1.58:1   | navy `#152938`, 9.22:1           |
| Orange tiles, orange buttons, the active player    | white on orange, 1.98:1       | navy `#152938`, 7.36:1           |
| Labels such as "Time" and "Player 1"               | `#7191a5`, 2.67:1 to 3.25:1   | `#4d697b`, 4.63:1 to 5.65:1      |
| Hovered New Game button on phone-sized screens     | white on blue at 18px, 3.14:1 | navy, 4.64:1 (white from tablet) |

Two texts also differ: "Numbers of Players" became "Number of Players", as in the starter HTML, and a single pair reads "1 Pair" instead of "1 Pairs".

### Decisions the brief left open

- **The site opens on a solo 4x4 board**, not the start screen. The brief allows both, and this one matches the design preview. The clock waits for the first tile, so nothing is lost by looking around.
- **Restart is in the desktop result dialog for multiplayer games too.** Figma leaves it out there but shows it on tablet and phone.
- **Two or three players** get cards of the same size, centred. The design only shows four.
- **Esc closes the result** without starting a new game, so you can look at the finished board. Restart and New Game stay in the header, or in the menu on phones.
- **Eighteen icons**: the ten in the design plus eight more, because a 6x6 grid has 18 pairs.

### What tripped me up

**The radio buttons were invisible to one screen reader's reading commands.** I had hidden the inputs in the usual 1px box and styled the labels. With a keyboard they worked, but Orca skipped them when reading line by line, because it goes by what is on the screen. Now each input has `appearance: none` and covers its whole pill, which looks the same.

**Each move was read twice.** The live region said "Row 1, column 2: 6", right after the pressed tile had announced its own new name. The region now only adds what the tile can't say: the value, the result and whose turn it is.

**Large text pushed the result dialog sideways.** Its padding was in `rem`, so at 200% text size on a 320px phone the margins grew as well and left no room for the text. The side padding is now in `px` and the rows wrap.

### What I learned

**Keeping a move open makes the rest simple.** My reducer never hides a tile by itself: it waits for a `settle` action. The delay is then one small effect in the component, and every rule can be tested without timers:

```ts
case 'settle':
  if (!isSettling(state)) return state;
  // The turn passes after every move, match or not (the brief's rule).
  return { ...state, faceUp: [], turn: nextPlayer(state) };
```

**A random source as a parameter makes a shuffle testable.** `createDeck(gridSize, random = Math.random)` needs no mocking in its own tests, and the app tests pin `Math.random` once to play whole games on a known board.

**The effect type matters for `<dialog>`.** Calling `close()` in the cleanup of `useLayoutEffect` runs while the dialog is still in the page, so the browser can return the focus. A `useEffect` cleanup runs after React has removed it.

### Checks

- Pixel comparison with the Figma frames: layout within about 1px at all three widths. What differs is the darkened text and the contents of the board.
- axe-core (WCAG 2.2 A/AA): no violations on the board, with tiles flipped, on the start screen, or with the menu and the solo result open.
- Whole games with the keyboard alone in Chromium, Firefox and WebKit.
- A scripted run with the Orca screen reader: flipping tiles, the result of a move, the turn, restarting and the start screen.
- Widths from 320px to 1920px, landscape phones, 200% and 400% zoom, and 200% text size: no overflow.
- Lighthouse on the production build: 100 in performance, accessibility and best practices on mobile and desktop, with no layout shift.

### Continued development

- Keep a best time and lowest number of moves per grid size in `localStorage`.
- Let players enter their names, so "Player 3 Wins!" becomes personal.
- Save a running game, so a reload doesn't lose it.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose the first screen, darkening the text to AA while keeping the backgrounds, the reducer with props instead of Context, and the host. Claude read the values from the Figma file and drafted the components, styles, tests and this README.
- Scripted checks compared the screens with the Figma frames, ran axe-core, swept screen sizes, zoom and text size, played games in three browser engines and ran the Orca screen reader.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)

## Acknowledgments

The icons are from [Font Awesome Free](https://fontawesome.com/license/free) 5.15.4, licensed under CC BY 4.0.
