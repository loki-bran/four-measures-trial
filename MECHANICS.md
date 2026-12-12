# Priest of the Four — v3 rules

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
A reign draws one god, then one boon and one curse from that god's pools. Four of
each per god, from Xenia's design conversation; names and effect text are hers.

| God | Boon pool | Curse pool |
|---|---|---|
| Zeus | King's Favor · Thunderous Wealth · Divine Authority · Stormbringer | Wrath of Olympus · Unstable Skies · Pride of the King · Divine Jealousy |
| Hera | Blessing of Family · Sacred Union · Queen's Protection · Mother's Grace | Broken Vows · Jealous Queen · Barren Harvest of the Cradle · Family Feuds |
| Poseidon | Bounty of the Sea · Merchant's Tide · Calm Waters · Earth's Guardian | Wrath of the Sea · Earthshaker · Drowned Trade · Unforgiving Tides |
| Demeter | Golden Harvest · Fertile Earth · Mother's Blessing · Endless Spring | Winter's Grief · Withered Fields · Forgotten Harvest · Demeter's Mourning |
| Athena | Wisdom of Athena · Strategic Mind · City's Guardian · Gift of Knowledge | Overthinking · Hubris · Unending War · Cold Logic |
| Apollo | Oracle's Vision · Healing Light · Golden Music · Sun's Blessing | Plague of Apollo · Silence of the Muses · False Prophecy · Divine Disfavor |
| Artemis | Hunter's Gift · Wild Abundance · Protector of the Young · Moonlit Hunt | Sacred Wrath · Empty Forests · Moonless Nights · Artemis' Anger |
| Ares | Blood of Warriors · Conqueror's Spoils · Unbreakable Army · War Fever | Bloodlust · Endless Conflict · Hunger of War · Ares' Pride |
| Aphrodite | Charm of Aphrodite · Love is in the Air · Golden Beauty · Heart's Desire | Unrequited Love · Jealous Hearts · Forbidden Desire · Vanity |
| Hephaestus | Golden Forge · Master's Craft · Divine Engineering · Eternal Flame | Broken Anvil · Forge Accident · Smoldering Fields · The Lame Smith's Burden |
| Hermes | Merchant's Blessing · Golden Tongue · Swift Messenger · Lucky Traveler | Sticky Fingers · Mischievous Messenger · Broken Roads · Trickster's Debt |
| Dionysus | Festival of Plenty · Wine of the Gods · Divine Revelry · Joyful People | Madness of Dionysus · Endless Celebration · Drunken Treasury · Divine Frenzy |
| Hades | Lord of Riches · Wealth Beneath the Earth · Keeper of Souls · The Miser's Protection | Debt to the Dead · Charon's Toll · Shadow of the Underworld · Stolen Souls |

**Only traits with `fx` are drawn.** A trait whose effect needs something the board
does not have yet (card themes, god relationships, a timer, a chance roll, a reroll,
a preview) is marked `needs` and stays out of the draw until that system exists. The
live split is printed by `node test_engine.js`: 26 of 52 boons and 16 of 52 curses
today. Artemis currently has no live curse and the board says so by name.

Effect order, once: the card's base number, then `gain` multipliers on rewards, then
`loss` multipliers and `lossFlat` on losses (rounded down, and a loss never becomes a
gain), then periodic `tick`s after the card lands on their own draw count.

**"Every few rounds"** appears in several curses without a number. Where the engine
enforces one, the interval is 3 draws, and that 3 is mine, not hers.

**Resources.** This build keeps Faith/People/Food as 50-100 percentage bars and Money
as a 500-coin purse. The design conversation asks for four 100-point resources,
Money included as a bar. That is a different board, not a tweak, and it is not
changed here without a ruling.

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
## Reaction cards (2026-12-12)

A card with a `when` gate is never dealt, so the eight draws are unchanged. Before
each next draw the board asks whether a gate is open on the meters as they stand;
if it is, that card comes next and the last planned card of the reign never shows.
Each reaction fires once a reign and is remembered in `state.fired`.

The first one, `r01`, opens when Faith is 15 or below:

- text: "The people are turning their backs on your god."
- swipe left, "Pay 300 coins to win them back": Faith +50, purse -300. Greyed out when the purse is under 300.
- swipe right, "Let them go": nothing moves.

`E.reactionFor(state, cards)` is a pure read of the state, and `E.gateOpen` takes
`{bars: {faith: {lte: 15}}}` (or `gte`).
