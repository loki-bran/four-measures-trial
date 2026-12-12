# Priest of the Four — v3 rules (trial build)

Xenia's rulings 2026-12-05, with one change on 12-06: card points are honest
(1pt = 1 percentage point) and the deck was re-written smaller to match. v3 itself changes two things from v2: the god's
boon and curse are applied at the start of the reign instead of waiting for a trigger,
and the season turns every two draws with one season card per turn of the year.

## The board
- **People, Food, Faith** are percentage bars, each starting at **50%** before the god.
- Any bar reaching **0% or 100%** ends the run, and each wall has its own ending line.
- **Coin** is a purse, not a bar. Start at **500 coins**. An option you cannot afford is
  disabled, and hitting 0 coins does not end the run by itself.
- **Card points:** **one printed point is one percentage point** (Xenia, 2026-12-06,
  on Ella's suggestion: stay true to the pointing system, 1pt = 1pt). There is no
  hidden multiplier. The deck was re-written the same night from 10/20/40/50 down to
  **3/6/12/15**, because at the old sizes one draw moved half a bar and the reign ended
  on draw 3. Boons and curses are unchanged: **10 percentage points** or 100 coins, so
  a god's opening state now weighs up to three cards.
- **Relative changes:** a printed "-50%" on a meter means the meter is halved, not
  that fifty points come off it. Halving rounds down, so a 1% granary halved is empty.
  Relative cards ignore the scale; they are ratios, not points.
- **The gold pulse** fires when a bar takes the deck's biggest single hit
  (`E.BIG_HIT` = 15).
- **Run length:** **8 draws**. Seasons run two draws each, so a reign is one year:
  spring (draws 1-2), summer (3-4), autumn (5-6), winter (7-8).

## The god
The boon and the curse land on the opening state, before the first card:

Thirteen gods draw for the seat (Xenia, 2026-12-12): the Twelve Olympians plus
Hades, who is one of the big three and already shipped. The first three rows are
shipped and ruled; **the other ten are draft stubs, mine until Xenia overwrites them**,
numbers included.

| God | Boon (start) | Curse (start) |
|---|---|---|
| Zeus | People +10% | Faith -10% |
| Hera *(draft)* | People +10% | Faith -10% |
| Poseidon | Food +10% | Coins -100 |
| Demeter *(draft)* | Food +15% | Faith -10% |
| Athena *(draft)* | Faith +10% | Coins -100 |
| Apollo *(draft)* | Faith +15% | People -10% |
| Artemis *(draft)* | Food +10% | People -10% |
| Ares *(draft)* | People +15% | Food -10% |
| Aphrodite *(draft)* | People +10% | Faith -10% |
| Hephaestus *(draft)* | Coins +200 | People -10% |
| Hermes *(draft)* | Coins +150 | Faith -10% |
| Dionysus *(draft)* | Food +10% | People -10% |
| Hades | Faith +10% | People -10% |

So Poseidon opens at 60% food and 400 coins. The table prints the same two lines on
the god card, and the bars show the modified start before the first draw.
`node test_engine.js` prints all thirteen openings; the table above is that output.

**Ares open question.** In the two-seat build, an Ares yes strengthens you against
curses that come after it, never before. This deck has one curse per reign, applied
at the start, so there is nothing for a forward-only rule to act on. He reads as an
ordinary opening state here until Xenia rules otherwise.

The twelve gods also inherit the deck's weight, which is a separate dial from the
card count: see `DECK_SCALE` in `deck.js` and the table in `README.md`. At 1x, a
random priest finishes the year 98.5% of the time, so thirteen gods of opening states
change who you start as but not whether you can lose.

## Cards
- **Normal cards are god-neutral.** The god only changes the opening state.
- Each normal card has two swipe options, left = refuse, right = accept. Both options
  print their full effect under the choice, before you swipe.
- **Season cards** carry a season tag and are dealt only inside that season's two
  draws: one season card per season per reign.
- A paid rescue is an option with a negative coin delta. The player sees the price on
  the button, so the trap is not hidden information.

## Endings
Every run that ends prints a line for the meter and the wall it hit. The six lines live
in `engine.js` (`ENDINGS`) and are stubs that name the state plainly; Xenia writes the
real ones over them without changing any rule.

## What this buys
- The opening state is public and fixed, so the player can plan the first draw.
- The normal deck can still be solved by attention: every delta is visible.
- The threat has to come from a meter already sitting near a wall when a season card
  lands on it, not from hidden normal-card math.