# Card themes (tags)

The boons and curses that say "military-related", "trade", "marriage event" or
"fire-related" read these labels. A label on a card applies to both sides; a label in
the option columns applies only to that swipe. The list is mine (12-12), and it is the
only content here that is not Xenia's: cross out anything wrong and the engine follows.

How to read it: a play carries the card's tags plus the chosen option's tags. A trait
like *War Fever* ("Military solutions grant +1 Faith") fires only on plays where
`military` is in that set, so `n04` sending soldiers counts and `n04` paying the toll
does not.

| card | text | card tags | left option | right option |
|---|---|---|---|---|
| n01 | The grain stores will not last the winter. | harvest | | |
| n02 | A widow asks the temple to forgive her dead husband's debt. | law | | |
| n03 | Pilgrims arrive during the year the walls are cracked. | morale | peaceful | |
| n04 | Bandits hold the road the grain comes along. | trade | military | military_refusal |
| n05 | A merchant offers a cut of his sales to place his statue in the temple. | trade | | |
| n06 | The river is rising and the lower district is flooding. | flood | | building |
| n07 | A child is born with a mark the people call an omen. | children, family, birth | | |
| n08 | A festival is due and the treasury is thin. | festival | reckless | refusal |
| n09 | A plague has reached the docks. | plague, trade | | |
| n10 | Cracks appear in the temple's own foundation. | building | | |
| n11 | An old woman says the god speaks through her. | morale | | disrespect |
| n12 | A neighbouring city sends a gift and a request for soldiers. | trade, military | | |
| n13 | The harvest is good and the people expect a feast. | harvest, festival | | |
| n14 | A priest of the old rites is preaching in the square. | law, morale | | |
| n15 | Orphans sleep in the temple portico. | children, family | peaceful | innocent |
| n16 | A soldier asks the temple to bless a war he thinks is wrong. | military | military | peaceful, military_refusal |
| n17 | A well has gone salt in the north quarter. | | building | |
| n18 | A rich family offers to fund a new roof if their name is carved above the door. | building, trade | | |
| n19 | The tithe collector is taking more than the temple allows. | law, trade | | |
| n20 | A popular general is buried and the whole city comes. | military, death | | |
| n21 | A fire takes half the market. | fire, trade | | |
| n22 | A hostage from a rival city is held in the temple cells. | law, military | | |
| n23 | An eclipse darkens the sky for a full minute. | morale | | disrespect |
| n24 | The games are due and the stadium needs a purse. | festival, military | | refusal |
| n25 | A runaway slave begs at the temple door. | law | peaceful | |
| n26 | A drought kills half the herd. | harvest, hunting | | ignore |
| n27 | A young mason asks to marry the temple's ward. | marriage, family, romance | | |
| n28 | A ship limps in with a cargo of sick men. | plague, trade, sea | | |
| n29 | The census will show fewer hands than last year. | law | | |
| n30 | A relic has gone missing from the temple. | morale, law | | |
| n31 | Spring. The fields are ready and the people want a planting they can trust. | harvest | | |
| n32 | Summer. The heat takes more water than the wells can give. | harvest | | |
| n33 | Autumn. The harvest is in, and the temple asks for its share first. | harvest | | |
| n34 | Winter. The people are asking for food. | harvest | ignore | |
| r01 | The people are turning their backs on your god. | (reaction card, no tags) | | |

## What each theme turns on

| theme | traits that read it |
|---|---|
| military | City's Guardian, Conqueror's Spoils, Unbreakable Army, War Fever, Unending War, Hunger of War |
| military_refusal | Ares' Pride |
| peaceful | Bloodlust |
| refusal | Divine Frenzy (with festival) |
| reckless | Hubris |
| disrespect | Pride of the King |
| innocent | Artemis' Anger |
| ignore | Forgotten Harvest (with harvest) |
| marriage | Sacred Union, Broken Vows |
| family | Queen's Protection |
| children | Protector of the Young |
| birth | Barren Harvest of the Cradle |
| romance | Love is in the Air, Unrequited Love, Jealous Hearts |
| trade | Merchant's Tide, Golden Tongue, Drowned Trade, Broken Roads |
| harvest | Forgotten Harvest |
| festival | Golden Beauty, Wine of the Gods, Vanity, Drunken Treasury, Divine Frenzy |
| building | Divine Engineering, Broken Anvil, The Lame Smith's Burden |
| fire | Eternal Flame, Smoldering Fields |
| plague | Healing Light |
| sea | Calm Waters |
| hunting | Wild Abundance, Empty Forests, Moonless Nights |
| death | Keeper of Souls |
| morale | Joyful People |
| law | (none yet) |
| flood | (none yet) |

## Themes with no card

`earthquake` and `sacred` have no card in the pool, so Poseidon's Earth's Guardian and
Artemis's Sacred Wrath stay parked rather than firing into nothing. One card each
would turn both on; that is a content decision, and the two lines are in
`engine.js` as `needs: 'no-card'`.
