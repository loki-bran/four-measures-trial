# Priest of the Four — rules v4

Xenia's rulings 2026-12-05 and 2026-12-06, plus the two of 2026-12-12: the reign
has no draw cap (the deck cycles until a wall), and Her Huntresses / Curse of
Celibacy join Artemis's pool. Everything here matches `engine.js`; if a line and
the code disagree, the code is the bug or the line is, and `node test_engine.js`
is how the argument gets settled.

## The board
- **People, Food, Faith** are percentage bars, each starting at **50%** before the god.
- Any bar reaching **0% or 100%** ends the reign, and each wall has its own ending line.
  There is no other ending: a reign is as long as it takes to hit a wall.
- **Coin** is a purse, not a bar. Start at **500 coins**. An option you cannot afford is
  disabled, and hitting 0 coins does not end the reign by itself. If a card has no
  affordable side at all, it passes unplayed and the log says the purse is empty.
- **Card points:** **one printed point is one percentage point** (Xenia, 2026-12-06,
  on Ella's suggestion). There is no hidden multiplier. The deck was re-written the
  same night from 10/20/40/50 down to **3/6/12/15**.
- **Relative changes:** a printed "-50%" on a meter means the meter is halved, not
  that fifty points come off it. Halving rounds down, so a 1% granary halved is empty.
  Relative cards ignore the scale; they are ratios, not points.
- **The gold pulse** fires when a bar takes the deck's biggest single hit
  (`E.BIG_HIT` = 15).
- **Run length:** no cap. Cards come in packs of eight (one card per season window,
  four normals), and when a pack runs out the board shuffles and deals the next one.
  Seasons run two draws each and cycle: spring, spring, summer, summer, autumn,
  autumn, winter, winter, spring again. At the authored dial a reign averages
  **30.9 draws** (median 26) with random play; see the README for the dial table.

## The god
A reign draws one god, then one boon and one curse from that god's pools. Four of
each per god, from Xenia's design conversation; Artemis carries six curses (her four
plus Her Huntresses and Curse of Celibacy, written by her 2026-12-12). Names and
effect text are hers.

**Her Huntresses** opens People at 30%. **Curse of Celibacy** halves every Population
gain (a +12 card gives +6).

**A trait the engine can enforce carries `fx`; one it cannot carries `needs` and is
never drawn.** Today 48 of 52 boons and 45 of 54 curses are live. The thirteen parked
traits are listed in the README with the missing system named. Nothing parked is drawn
and nothing drawn is inert.

Effect order on a play, once:
1. the card's base number (scaled by the dial);
2. tagged multipliers on rewards, then on losses (a tag is on the card or on the
   chosen option);
3. tagged flat additions (a military solution grants faith, a marriage costs one);
4. rolls that can cancel a loss (`preventLoss`) or the first tagged loss of a reign (`once`);
5. one reversed decision, when a `reverseEvery` curse says so;
6. the meter's own gain/loss multipliers and flat reductions, rounded down, and a loss
   never becomes a gain;
7. the card lands; then the coin tax, the per-draw rolls, the every-N-draw traits and
   ticks, the condition (Demeter's Mourning below 25 People) and the trigger
   (Charon's Toll: losing Population costs a coin).

**Numbers her text leaves open are mine and are named here:** "every few rounds" is 3
draws; Stormbringer's chance is 30%; Trickster's Debt is 20%; Earthshaker rolls one in
three each draw; Demeter's Mourning opens below 25 People; Madness of Dionysus reverses
every tenth decision. Each is a constant in `engine.js`.

**Resources.** This build keeps People/Food/Faith as 50-100 percentage bars and Money
as a 500-coin purse (Xenia, 2026-12-12: "coins stay as purse. Don't rebuild it"). The
design conversation asks for four 100-point resources with Money as a bar. That is a
different board, not a tweak, and it is not changed here without a ruling.

## Cards
- **Normal cards are god-neutral.** The god only changes the opening state.
- Each normal card has two swipe options, left = refuse, right = accept. Both options
  print their full effect under the choice, before you swipe.
- **Season cards** carry a season tag and are dealt only inside that season's window in
  each pack: one season card per season per pack.
- **A card carries themes** (`tags`) and an option can carry its own (a side that sends
  soldiers is `military`, a side that takes an orphan in is `peaceful`). The tag rules
  in the boons and curses read them; the table is `TAGS.md`. Tags are content: the list
  is mine, the decisions are Xenia's, and a wrong tag is one line to cross out.
- The deal is seeded: the same seed draws the same reign.

## Endings
Every reign that ends prints a line for the meter and the wall it hit. The six lines
live in `engine.js` (`ENDINGS`) and are stubs that name the state plainly; Xenia writes
the real ones over them without changing any rule.

## What this buys
- The opening state is public and fixed, so the player can plan the first draw.
- The normal deck can still be solved by attention: every delta is visible. The boon
  and curse are the only hidden arithmetic, and both are printed on the board.
- The threat comes from a meter sitting near a wall when any card lands, plus the
  curses that pull it there; the deck is long enough that a bad run of cards matters.

## Reaction cards (2026-12-12)

A card with a `when` gate is never dealt. Before each next draw the board asks whether
a gate is open on the meters as they stand; if it is, that card comes next. Each
reaction fires once a reign and is remembered in `state.fired`. It does not replace a
planned card.

The first one, `r01`, opens when Faith is 15 or below:

- text: "The people are turning their backs on your god."
- swipe left, "Pay 300 coins to win them back": Faith +50, purse -300. Greyed out when the purse is under 300.
- swipe right, "Let them go": Faith -3 (Xenia's correction, 2026-12-12).

`E.reactionFor(state, cards)` is a pure read of the state, and `E.gateOpen` takes
`{bars: {faith: {lte: 15}}}` (or `gte`).
