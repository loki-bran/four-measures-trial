# Four Measures (trial)

A playable card game prototype. **Trial copy** of `loki-bran/four-measures` at `abd6c95`: the original stays as it is, and this copy is where the full pantheon gets added. Thirteen gods answer: the Twelve Olympians plus Hades (Xenia, 2026-12-12: he is one of the big three, and he already shipped). The board is three percentage meters — People, Food,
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
Xenia generated (ChatGPT). A god with no art yet is drawn as a name tile instead:
the name and domain on the card space, marked "art pending". No borrowed face stands
in for a missing one. `art: true/false` in `engine.js` is the switch, and
`img/<id>.jpg` is the file it looks for. There is no route back from the game to the
carousel, so a drawn reign cannot be rerolled.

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
- `img/<id>.jpg` — the god cards that have art, 640px square, names in the art
- `sim_gods.js`, `sim_sweep.js`, `sim_control.js` — the deck measurements (below)
- `img/gods-poster.jpg` — the older five-god row, kept for reference, no longer loaded
- `MECHANICS.md` — the current rules draft

## Run checks

```bash
node test_engine.js
```

`test_engine.js` ends by printing the thirteen opening states, so the boon/curse
table in `MECHANICS.md` has a run behind it.

## The deck dial

`DECK_SCALE` at the top of `deck.js` is one number, and it multiplies every
percentage point on every card, so the card still prints exactly what its bars move.
Measured with `sim_sweep.js`, 400 reigns per god, random policy:

| scale | survive the year |
|---|---|
| 1x (as authored) | 98.5% |
| 2x | 52.0% |
| 3x | 14.5% |
| 4x | 4.5% |
| 5x | 0.8% |

Measured across all thirteen gods, 400 reigns each, with the drawn boon and curse
in force. At 1x the game cannot kill anyone; at 5x it kills almost everyone, which
is the old draw-3 defect returning and it calibrates the ruler. At 2x a policy that
always picks the worst side wins 15.0% (Apollo) to 22.5% (Zeus) per god, so the
choice starts to matter. Coin costs and `mul` ratios are not scaled.

## Boons and curses

Every god has four of each (Xenia's design conversation, ChatGPT "Design Olympian
Boons": *Design Olympian Boons*), and a reign draws exactly one boon and one curse,
so the same god plays differently every time. The names and effect text are hers.

A trait the engine can enforce carries `fx`, and there are five kinds:

| fx | meaning |
|---|---|
| `add` | opening state, before the first card |
| `gain` | multiplier on a gain of that meter (or coin) |
| `loss` | multiplier on a loss |
| `lossFlat` | points taken off a loss |
| `tick` | every N draws, apply an add |

A trait the engine cannot enforce yet carries `needs` instead, names what is missing
(`tags`, `relations`, `chance`, `preview`, `reroll`, `timer`, `once`, `condition`,
`trigger`), and **is never drawn**. `node test_engine.js` prints the live count per
god; today that is **26 of 52 boons and 16 of 52 curses**. Artemis has no enforceable
curse, and her card says "none drawn" rather than pretending.

The parked majority is not a puzzle about the text: most of those traits say "from
trade", "military-related", "marriage event", "festival" or "when another god blesses
you". The first needs tags on the 30 normal cards; the second needs the divine
relationship system. Both are next, and the tag list is a content decision, not one
I make alone.

## Rules in one line

The god sets your opening state; meters move in 20% steps, coin is a spendable purse,
and eight draws must end with every meter strictly between 0% and 100%.