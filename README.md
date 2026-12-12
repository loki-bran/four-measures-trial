# Four Measures (trial)

A playable card game prototype. **Trial copy** of `loki-bran/four-measures` at `abd6c95`: the original stays as it is, and this copy is where the twelve Olympian gods get added. Three gods answer for now. The board is three percentage meters — People, Food,
Faith — and a coin purse. Any meter at 0% or 100% ends the reign with its own ending
line. Eight draws, four seasons, two draws each.

## Play

Four pages, in order:

1. `index.html` — **Temple of**, with **Meet your God** below it.
2. `gods.html` — the card row. A god is drawn at random and its photo card is lit;
   **Start the reign** opens the game. The god labels live on the art, not in text.
3. `game.html?god=<id>` — the board itself.
4. `ending.html` — the ending line for the wall that ended the reign, and **Play again**
   back to page 1.

The card art on page 2 is one image per god, resized to a 640px square from the set
Xenia generated (ChatGPT, 2026-12-05). Three gods answer for now — Zeus, Poseidon,
Hades. There is no route back from the game to the carousel, so a drawn reign cannot
be rerolled.

Swipe the card left or right. Each choice prints its own deltas one per line, and the
swipe heading is the largest word in the panel because the gesture is the instruction.

## Files

- `index.html` — title screen and door to the carousel
- `gods.html` — the god carousel and the draw
- `game.html` — the board and card dealing; hands the ending to page 4
- `ending.html` — the ending page and Play again
- `engine.js` — game state, opening boons/curses, season ladder, endings
- `deck.js` — 34-card pool (30 normal + 4 season cards) for the browser
- `deck.json` — the same pool for tests
- `test_engine.js` — Node check of the core rules
- `img/zeus.jpg`, `img/poseidon.jpg`, `img/hades.jpg` — the god cards, names in the art
- `img/gods-poster.jpg` — the older five-god row, kept for reference, no longer loaded
- `MECHANICS.md` — the current rules draft

## Run checks

```bash
node test_engine.js
```

## Rules in one line

The god sets your opening state; meters move in 20% steps, coin is a spendable purse,
and eight draws must end with every meter strictly between 0% and 100%.