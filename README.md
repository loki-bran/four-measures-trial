# Four Measures

A playable card game. `loki-bran/four-measures` is the three-god trial (Zeus, Poseidon, Hades); this repo is the full game. Thirteen gods answer: the Twelve Olympians plus Hades (Xenia, 2026-12-12: he is one of the big three, and he already shipped).

The board is three percentage meters (People, Food, Faith) and a coin purse. The deck keeps cycling until one of the meters reaches **0% or 100%**; that wall ends the reign with its own ending line (Xenia, 2026-12-12: "It can continue cycling until one of the bars reach 0% or 100%"). There is no draw cap to survive by holding still.

## Play

Four pages, in order:

1. `index.html` — **Temple of**, with **Meet your God** below it.
2. `gods.html` — the card row. A god is drawn at random and its photo card is lit; **Start the reign** opens the game. The god labels live on the art, not in text.
3. `game.html?god=<id>` — the board itself.
4. `ending.html` — the ending line for the wall that ended the reign, and **Play again** back to page 1.

The card art on page 2 is one image per god, resized to a 640px square from the set Xenia generated (ChatGPT). A god with no art yet is drawn as a name tile instead: the name and domain on the card space, marked "art pending". No borrowed face stands in for a missing one. `art: true/false` in `engine.js` is the switch, and `img/<id>.jpg` is the file it looks for.

Swipe the card left or right. Each choice prints its own deltas one per line, and the swipe heading is the largest word in the panel because the gesture is the instruction. If the purse cannot open either door on a card, the card passes unplayed and the log says so; there is no free debt and no negative purse.

## Files

- `index.html` — title screen and door to the carousel
- `gods.html` — the god carousel and the draw
- `game.html` — the board and card dealing; hands the ending to page 4
- `ending.html` — the ending page and Play again
- `engine.js` — game state, opening boons/curses, tag rules, the season ladder, endings
- `deck.js` — 35-card pool (30 normal + 4 season + 1 reaction card) for the browser
- `deck.json` — the same pool for tests
- `build_deck.js` — regenerates `deck.js` from `deck.json`, keeping the dial block
- `test_engine.js` — Node check of every rule, each mechanism run on a real card and printed
- `img/<id>.jpg` — the god cards that have art, 640px square, names in the art
- `sim_lib.js`, `sim_gods.js`, `sim_sweep.js`, `sim_control.js` — the reign measurements (below)
- `MECHANICS.md` — the current rules draft
- `TAGS.md` — the card themes the tag rules read, for Xenia to cross out

## Run checks

```bash
node test_engine.js
```

The test prints the thirteen gods with their live counts, every parked trait and why, the tags the deck carries, and each tag rule's own before/after on a real card. A rule that never fires would show up as a parked trait, not as a silent green line.

## The deck dial

`DECK_SCALE` at the top of `deck.js` is one number, and it multiplies every percentage point on every card, so the card still prints exactly what its bars move. Measured with `sim_sweep.js`, 200 reigns per god (2,600 reigns), random policy:

| scale | mean draws to a wall | median | ended by draw 8 | by draw 12 | walls People/Food/Faith |
|---|---|---|---|---|---|
| 1x (as authored) | 30.9 | 26 | 1% | 9% | 1,186 / 831 / 583 |
| 2x | 10.6 | 9 | 48% | 76% | 866 / 1,115 / 619 |
| 3x | 5.6 | 5 | 87% | 97% | 923 / 970 / 707 |

A reign at 1x is about four packs long, so most of the 34 cards appear once before they repeat. Measured with `sim_control.js`, 200 reigns per god at 1x: random play lasts 30.9 draws, a policy that always picks the worst side lasts 13.4 (and dies at the low walls, 2,507 of 2,600), and a policy that always picks the best side lasts 21.8 (and dies at the high walls, 2,553 of 2,600). The choice matters, and pushing every meter up is its own way to lose.

Coin costs and `mul` ratios are not scaled.

## Boons and curses

Every god has four boons and four curses (Xenia's design conversation, ChatGPT "Design Olympian Boons"); Artemis carries six curses: her four from that document plus **Her Huntresses** and **Curse of Celibacy**, which Xenia wrote on 2026-12-12. A reign draws exactly one boon and one curse, so the same god plays differently every time. The names and effect text are hers.

A trait the engine can enforce carries `fx`. `node test_engine.js` prints the split today: **48 of 52 boons and 45 of 54 curses live.** Thirteen traits stay parked, and each one is printed with its reason:

| parked because | count | traits |
|---|---|---|
| `relations` — needs a second god at the table | 5 | Zeus Wrath of Olympus, Zeus Divine Jealousy, Hera Jealous Queen, Poseidon Unforgiving Tides, Apollo Divine Disfavor |
| `preview` — needs a reveal screen | 4 | Athena Wisdom of Athena, Apollo Oracle's Vision, Apollo False Prophecy, Hermes Mischievous Messenger |
| `reroll` — needs a reroll button | 1 | Hermes Swift Messenger |
| `timer` — needs a turn clock | 1 | Athena Overthinking |
| `no-card` — the theme has no card yet | 2 | Poseidon Earth's Guardian (earthquake), Artemis Sacred Wrath (sacred animals) |

The first four groups are screen features, not arithmetic. The last two want one new card each; the tag table in `TAGS.md` is where that decision sits.

The enforced `fx` forms:

| fx | meaning |
|---|---|
| `add` | opening state, before the first card |
| `gain`, `loss`, `lossFlat` | multiplier or flat points on that meter (or coin) |
| `tick` | every N draws, apply an add |
| `tagGain`, `tagLoss` | multiplier on this play's positive or negative deltas when a card or an option carries the tag |
| `tagPlay` | flat points on the play when the tag is on it; `all` requires every tag listed |
| `playEvery` | every N draws, apply an add |
| `preventLoss` | on a loss of that meter, a p roll cancels it |
| `coinTax` | on a coin gain, a p roll takes extra coin |
| `rollPlay` | every draw, a p roll applies an add |
| `reverseEvery` | every N draws, the play's bar deltas are negated |
| `once` | the first tagged loss of that meter in a reign is cancelled |
| `trigger` | on a loss of that meter, apply an add |
| `condition` | every draw while the state holds, apply an add |

Where her text has no number, the number is mine: "every few rounds" is 3 draws, `preventLoss` is 30%, `coinTax` is 20%, `rollPlay` is a one-in-three roll, and Demeter's Mourning opens below 25 People. Each of those is a constant in `engine.js`, not a rule dressed as hers.

## Rules in one line

The god sets your opening state; the deck keeps dealing, cards carry themes the boons and curses read, and the reign ends only when a meter touches 0% or 100%.
