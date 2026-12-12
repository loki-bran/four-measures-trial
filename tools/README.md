# tools/

`load_encounters.js` reads the encounter-card block format and emits deck entries
for `deck.json`, or refuses the file and names every bad card.

    node tools/load_encounters.js tools/fixtures/cards_ok.txt
    node tools/load_encounters.js tools/fixtures/cards_bad.txt   # exit 1

YES maps to `left` (help), NO to `right` (refuse). The loader prints that mapping
on every run so the renderer never guesses a side.

It refuses a card when: a side has no numbers, a resource is unknown, a delta is
outside 5..25, there are more than three overrides, an override names the visitor,
the same ASK appears twice, or both sides are free with no override carrying a
cost. It warns, without refusing, when a side has no sign, a favour track is for a
name it does not know, or YES is a free click because no override charges for it.

Both fixtures are the control: `cards_ok.txt` parses 3 of 3, `cards_bad.txt`
rejects 3 of 3 with the reason on each. A loader tested only on good input is a
loader nobody has seen fail.
