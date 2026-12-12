(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BARS = ['people', 'food', 'faith'];
  const START = 50;
  const COIN0 = 500;

  // A pack is eight cards: four season windows of two draws each, one season
  // card in its own window, the rest normal cards in shuffled order. The reign
  // itself has no cap (Xenia, 2026-12-12: the deck keeps cycling until a bar
  // reaches 0% or 100%). When a pack runs out the board deals a new one.
  const PACK = 8;
  const RUN = PACK;

  // One printed point is one percentage point (Ella via Xenia, 2026-12-06).
  // Change the deck's numbers, not this constant.
  const CARD_SCALE = 1;
  const BIG_HIT = 15;
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const SEASON_DRAWS = 2;

  // Thirteen gods (Xenia, 2026-12-12): the Twelve Olympians plus Hades, who is
  // one of the big three and already shipped. Order is the canonical Twelve
  // with Dionysus holding the last Olympian seat (Hestia is the swap); Hades
  // sits after them, the god who keeps his own table and never visits.
  // art:false means the page draws a name tile instead of a photo.
  const GODS = {
    zeus:       { id: 'zeus',       name: 'Zeus',       domain: 'Sky, oath, the city',                  art: true },
    hera:       { id: 'hera',       name: 'Hera',       domain: 'Marriage, the household, the oath',     art: true },
    poseidon:   { id: 'poseidon',   name: 'Poseidon',   domain: 'Sea, horses, the deep',                 art: true },
    demeter:    { id: 'demeter',    name: 'Demeter',    domain: 'Grain, harvest, the seasons',           art: true },
    athena:     { id: 'athena',     name: 'Athena',     domain: 'Wisdom, craft, the wall',               art: true },
    apollo:     { id: 'apollo',     name: 'Apollo',     domain: 'Light, music, the oracle',              art: true },
    artemis:    { id: 'artemis',    name: 'Artemis',    domain: 'The hunt, the wild, the moon',          art: true },
    ares:       { id: 'ares',       name: 'Ares',       domain: 'War, the host, the blood price',        art: true },
    aphrodite:  { id: 'aphrodite',  name: 'Aphrodite',  domain: 'Beauty, desire, the city\'s love',      art: true },
    hephaestus: { id: 'hephaestus', name: 'Hephaestus', domain: 'Forge, fire, the made thing',           art: true },
    hermes:     { id: 'hermes',     name: 'Hermes',     domain: 'Roads, trade, the message',             art: true },
    dionysus:   { id: 'dionysus',   name: 'Dionysus',   domain: 'Wine, the vine, the revel',             art: true },
    hades:      { id: 'hades',      name: 'Hades',      domain: 'Underworld, wealth, the dead',          art: true }
  };
  const GOD_IDS = Object.keys(GODS);

  // Boons and curses come from Xenia's design conversation (ChatGPT, "Design
  // Olympian Boons"): four of each per god, and the priest draws exactly one of
  // each so the same god plays differently every reign. The names and effect
  // text are hers; nothing is reworded. Artemis carries six curses: her four
  // from that document plus two she wrote on 2026-12-12 (Her Huntresses,
  // Curse of Celibacy), so that pool is six until she trims it.
  //
  // fx forms the engine enforces:
  //   add        opening state, before the first card
  //   gain       multiplier on a gain of that meter (or coin)
  //   loss       multiplier on a loss; lossFlat: points taken off a loss
  //   tick       every N draws, apply an add
  //   tagGain    multiplier on this play's positive deltas, when a card or
  //              option carries the tag (meter 'all' or one bar/coin)
  //   tagLoss    the same for negative deltas
  //   tagPlay    flat points added to the play when the tag is on it; `all`
  //              requires every tag in the list
  //   playEvery  every N draws, apply an add (random:true picks one meter)
  //   preventLoss  on a loss of that meter, a p roll cancels it
  //   coinTax    on a coin gain, a p roll takes extra coin
  //   rollPlay   on every draw, a p roll applies an add
  //   reverseEvery  every N draws, the play's bar deltas are negated
  //   once       first loss of that meter on a tagged play is cancelled
  //   trigger    on a loss of that meter, apply an add (once per play)
  //   condition  every draw while the state holds, apply an add
  //
  // needs: park codes name what is still missing: relations (a second god at
  // the table), preview/reroll/timer (a screen feature), no-card (the theme
  // has no card yet). A parked trait is NEVER DRAWN.
  const BOONS = {
    zeus: [
      { name: 'King\'s Favor', text: 'Start with +3 Faith.', fx: { add: { faith: 3 } } },
      { name: 'Thunderous Wealth', text: 'All Money rewards are doubled.', fx: { gain: { coin: 2 } } },
      { name: 'Divine Authority', text: 'Population losses are reduced by 1.', fx: { lossFlat: { people: 1 } } },
      { name: 'Stormbringer', text: 'Whenever Food is lost, there is a 30% chance to prevent the loss.', fx: { preventLoss: { meter: 'food', p: 0.3 } } }
    ],
    hera: [
      { name: 'Blessing of Family', text: 'Start with +3 Population.', fx: { add: { people: 3 } } },
      { name: 'Sacred Union', text: 'Every successful marriage event gives +2 Population.', fx: { tagPlay: [{ tags: ['marriage'], add: { people: 2 } }] } },
      { name: 'Queen\'s Protection', text: 'Population losses from family-related events are reduced by half.', fx: { tagLoss: [{ tags: ['family'], meter: 'people', mul: 0.5 }] } },
      { name: 'Mother\'s Grace', text: 'Every 5 rounds, gain +1 Population.', fx: { tick: { every: 5, add: { people: 1 } } } }
    ],
    poseidon: [
      { name: 'Bounty of the Sea', text: 'Start with +3 Food.', fx: { add: { food: 3 } } },
      { name: 'Merchant\'s Tide', text: 'Money rewards from trade are doubled.', fx: { tagGain: [{ tags: ['trade'], meter: 'coin', mul: 2 }] } },
      { name: 'Calm Waters', text: 'Sea-related disasters cannot reduce Food.', fx: { tagLoss: [{ tags: ['sea'], meter: 'food', mul: 0 }] } },
      { name: 'Earth\'s Guardian', text: 'Earthquake-related Population losses are reduced by half.', needs: 'no-card' }
    ],
    demeter: [
      { name: 'Golden Harvest', text: 'Start with +4 Food.', fx: { add: { food: 4 } } },
      { name: 'Fertile Earth', text: 'All Food rewards are doubled.', fx: { gain: { food: 2 } } },
      { name: 'Mother\'s Blessing', text: 'Food-related losses are reduced by half.', fx: { loss: { food: 0.5 } } },
      { name: 'Endless Spring', text: 'Every 5 rounds, gain +2 Food.', fx: { tick: { every: 5, add: { food: 2 } } } }
    ],
    athena: [
      { name: 'Wisdom of Athena', text: 'Once per game, reveal the consequences of both choices before swiping.', needs: 'preview' },
      { name: 'Strategic Mind', text: 'Every 3 successful decisions grant +1 Faith.', fx: { playEvery: { every: 3, add: { faith: 1 } } } },
      { name: 'City\'s Guardian', text: 'Military-related Population losses are reduced by half.', fx: { tagLoss: [{ tags: ['military'], meter: 'people', mul: 0.5 }] } },
      { name: 'Gift of Knowledge', text: 'Start with +3 Money from improved trade and craftsmanship.', fx: { add: { coin: 3 } } }
    ],
    apollo: [
      { name: 'Oracle\'s Vision', text: 'Reveal one future event every 5 rounds.', needs: 'preview' },
      { name: 'Healing Light', text: 'Population losses from disease are reduced by half.', fx: { tagLoss: [{ tags: ['plague'], meter: 'people', mul: 0.5 }] } },
      { name: 'Golden Music', text: 'Every Faith reward is doubled.', fx: { gain: { faith: 2 } } },
      { name: 'Sun\'s Blessing', text: 'Start with +2 Food and +2 Faith.', fx: { add: { food: 2, faith: 2 } } }
    ],
    artemis: [
      { name: 'Hunter\'s Gift', text: 'Start with +3 Food.', fx: { add: { food: 3 } } },
      { name: 'Wild Abundance', text: 'Hunting rewards are doubled.', fx: { tagGain: [{ tags: ['hunting'], meter: 'all', mul: 2 }] } },
      { name: 'Protector of the Young', text: 'Population losses involving children are prevented once per game.', fx: { once: [{ tags: ['children'], meter: 'people' }] } },
      { name: 'Moonlit Hunt', text: 'Every 5 rounds, gain +1 Food.', fx: { tick: { every: 5, add: { food: 1 } } } }
    ],
    ares: [
      { name: 'Blood of Warriors', text: 'Start with +3 Population.', fx: { add: { people: 3 } } },
      { name: 'Conqueror\'s Spoils', text: 'Winning military events gives double Money.', fx: { tagGain: [{ tags: ['military'], meter: 'coin', mul: 2 }] } },
      { name: 'Unbreakable Army', text: 'Military-related Population losses are reduced by half.', fx: { tagLoss: [{ tags: ['military'], meter: 'people', mul: 0.5 }] } },
      { name: 'War Fever', text: 'Military solutions grant +1 Faith.', fx: { tagPlay: [{ tags: ['military'], add: { faith: 1 } }] } }
    ],
    aphrodite: [
      { name: 'Charm of Aphrodite', text: 'Start with +3 Faith.', fx: { add: { faith: 3 } } },
      { name: 'Love is in the Air', text: 'Every successful romance event grants +2 Population.', fx: { tagPlay: [{ tags: ['romance'], add: { people: 2 } }] } },
      { name: 'Golden Beauty', text: 'Money rewards from festivals are doubled.', fx: { tagGain: [{ tags: ['festival'], meter: 'coin', mul: 2 }] } },
      { name: 'Heart\'s Desire', text: 'Every 5 rounds, gain +1 Faith.', fx: { tick: { every: 5, add: { faith: 1 } } } }
    ],
    hephaestus: [
      { name: 'Golden Forge', text: 'Start with +4 Money.', fx: { add: { coin: 4 } } },
      { name: 'Master\'s Craft', text: 'All Money rewards are doubled.', fx: { gain: { coin: 2 } } },
      { name: 'Divine Engineering', text: 'Building-related expenses are reduced by half.', fx: { tagLoss: [{ tags: ['building'], meter: 'coin', mul: 0.5 }] } },
      { name: 'Eternal Flame', text: 'Fire-related disasters cause no Food loss.', fx: { tagLoss: [{ tags: ['fire'], meter: 'food', mul: 0 }] } }
    ],
    hermes: [
      { name: 'Merchant\'s Blessing', text: 'Start with +3 Money.', fx: { add: { coin: 3 } } },
      { name: 'Golden Tongue', text: 'All Money rewards from trade are doubled.', fx: { tagGain: [{ tags: ['trade'], meter: 'coin', mul: 2 }] } },
      { name: 'Swift Messenger', text: 'You receive one extra choice reroll every 5 rounds.', needs: 'reroll' },
      { name: 'Lucky Traveler', text: 'Every 5 rounds, randomly gain +1 of any resource.', fx: { playEvery: { every: 5, random: true, add: { bar: 1 } } } }
    ],
    dionysus: [
      { name: 'Festival of Plenty', text: 'Start with +3 Faith.', fx: { add: { faith: 3 } } },
      { name: 'Wine of the Gods', text: 'Festival rewards are doubled.', fx: { tagGain: [{ tags: ['festival'], meter: 'all', mul: 2 }] } },
      { name: 'Divine Revelry', text: 'Every 5 rounds, gain +1 Money and +1 Faith.', fx: { tick: { every: 5, add: { coin: 1, faith: 1 } } } },
      { name: 'Joyful People', text: 'Population losses from morale-related events are reduced by half.', fx: { tagLoss: [{ tags: ['morale'], meter: 'people', mul: 0.5 }] } }
    ],
    hades: [
      { name: 'Lord of Riches', text: 'Start with +5 Money.', fx: { add: { coin: 5 } } },
      { name: 'Wealth Beneath the Earth', text: 'All Money rewards are doubled.', fx: { gain: { coin: 2 } } },
      { name: 'Keeper of Souls', text: 'Population losses from death-related events are reduced by half.', fx: { tagLoss: [{ tags: ['death'], meter: 'people', mul: 0.5 }] } },
      { name: 'The Miser\'s Protection', text: 'All Money penalties are reduced by half.', fx: { loss: { coin: 0.5 } } }
    ]
  };

  const CURSES = {
    zeus: [
      { name: 'Wrath of Olympus', text: 'Ignoring a god\'s request costs an additional -1 Faith.', needs: 'relations' },
      { name: 'Unstable Skies', text: 'Every few rounds, lose -2 Food due to storms.', fx: { tick: { every: 3, add: { food: -2 } } } },
      { name: 'Pride of the King', text: 'Choices involving disrespect or disobedience cost an additional -1 Faith.', fx: { tagPlay: [{ tags: ['disrespect'], add: { faith: -1 } }] } },
      { name: 'Divine Jealousy', text: 'If another god blesses you, lose -1 Faith.', needs: 'relations' }
    ],
    hera: [
      { name: 'Broken Vows', text: 'Marriage-related events cost an additional -1 Faith.', fx: { tagPlay: [{ tags: ['marriage'], add: { faith: -1 } }] } },
      { name: 'Jealous Queen', text: 'Helping another god in a romantic dispute costs -2 Faith.', needs: 'relations' },
      { name: 'Barren Harvest of the Cradle', text: 'Birth-related rewards are reduced by half.', fx: { tagGain: [{ tags: ['birth'], meter: 'all', mul: 0.5 }] } },
      { name: 'Family Feuds', text: 'Every few rounds, lose -1 Population due to domestic conflict.', fx: { tick: { every: 3, add: { people: -1 } } } }
    ],
    poseidon: [
      { name: 'Wrath of the Sea', text: 'Every few rounds, lose -2 Food due to flooding.', fx: { tick: { every: 3, add: { food: -2 } } } },
      { name: 'Earthshaker', text: 'Randomly lose -1 Population.', fx: { rollPlay: { p: 1 / 3, add: { people: -1 } } } },
      { name: 'Drowned Trade', text: 'Money rewards from merchants are reduced by half.', fx: { tagGain: [{ tags: ['trade'], meter: 'coin', mul: 0.5 }] } },
      { name: 'Unforgiving Tides', text: 'Ignoring Poseidon\'s requests costs -2 Faith.', needs: 'relations' }
    ],
    demeter: [
      { name: 'Winter\'s Grief', text: 'Every few rounds, lose -2 Food.', fx: { tick: { every: 3, add: { food: -2 } } } },
      { name: 'Withered Fields', text: 'Food rewards are reduced by half.', fx: { gain: { food: 0.5 } } },
      { name: 'Forgotten Harvest', text: 'Every time you ignore an agricultural crisis, lose an additional -1 Food.', fx: { tagPlay: [{ tags: ['harvest', 'ignore'], all: true, add: { food: -1 } }] } },
      { name: 'Demeter\'s Mourning', text: 'If Population drops below a certain level, lose -1 Faith every round.', fx: { condition: { meter: 'people', lt: 25, add: { faith: -1 } } } }
    ],
    athena: [
      { name: 'Overthinking', text: 'You have fewer seconds to make each decision.', needs: 'timer' },
      { name: 'Hubris', text: 'Choosing a reckless or foolish solution costs an additional -1 Faith.', fx: { tagPlay: [{ tags: ['reckless'], add: { faith: -1 } }] } },
      { name: 'Unending War', text: 'Military-related choices cost an additional -1 Food.', fx: { tagPlay: [{ tags: ['military'], add: { food: -1 } }] } },
      { name: 'Cold Logic', text: 'Every 5 rounds, lose -1 Population due to unpopular decisions.', fx: { tick: { every: 5, add: { people: -1 } } } }
    ],
    apollo: [
      { name: 'Plague of Apollo', text: 'Every few rounds, lose -2 Population.', fx: { tick: { every: 3, add: { people: -2 } } } },
      { name: 'Silence of the Muses', text: 'Faith rewards are reduced by half.', fx: { gain: { faith: 0.5 } } },
      { name: 'False Prophecy', text: 'Once every few rounds, the preview of an event is misleading.', needs: 'preview' },
      { name: 'Divine Disfavor', text: 'Ignoring Apollo\'s requests causes -2 Faith.', needs: 'relations' }
    ],
    artemis: [
      { name: 'Sacred Wrath', text: 'Killing sacred animals costs an additional -2 Faith.', needs: 'no-card' },
      { name: 'Empty Forests', text: 'Hunting rewards are reduced by half.', fx: { tagGain: [{ tags: ['hunting'], meter: 'all', mul: 0.5 }] } },
      { name: 'Moonless Nights', text: 'Food losses from hunting-related events are doubled.', fx: { tagLoss: [{ tags: ['hunting'], meter: 'food', mul: 2 }] } },
      { name: 'Artemis\' Anger', text: 'Disrespecting women or harming the innocent costs -2 Faith.', fx: { tagPlay: [{ tags: ['innocent'], add: { faith: -2 } }] } },
      { name: 'Her Huntresses', text: 'Start with 30% of the people.', fx: { add: { people: -20 } } },
      { name: 'Curse of Celibacy', text: 'Whenever Population goes up, it only goes up by 50%.', fx: { gain: { people: 0.5 } } }
    ],
    ares: [
      { name: 'Bloodlust', text: 'Peaceful solutions cost -1 Faith.', fx: { tagPlay: [{ tags: ['peaceful'], add: { faith: -1 } }] } },
      { name: 'Endless Conflict', text: 'Every few rounds, lose -2 Population due to conflict.', fx: { tick: { every: 3, add: { people: -2 } } } },
      { name: 'Hunger of War', text: 'Military solutions cost an additional -1 Food.', fx: { tagPlay: [{ tags: ['military'], add: { food: -1 } }] } },
      { name: 'Ares\' Pride', text: 'Refusing a military challenge costs -2 Faith.', fx: { tagPlay: [{ tags: ['military_refusal'], add: { faith: -2 } }] } }
    ],
    aphrodite: [
      { name: 'Unrequited Love', text: 'Romantic events can cause -1 Population.', fx: { tagPlay: [{ tags: ['romance'], add: { people: -1 } }] } },
      { name: 'Jealous Hearts', text: 'Helping someone else\'s romantic relationship costs -1 Faith.', fx: { tagPlay: [{ tags: ['romance'], add: { faith: -1 } }] } },
      { name: 'Forbidden Desire', text: 'Every few rounds, lose -1 Population due to scandal.', fx: { tick: { every: 3, add: { people: -1 } } } },
      { name: 'Vanity', text: 'Festival-related Money expenses are doubled.', fx: { tagLoss: [{ tags: ['festival'], meter: 'coin', mul: 2 }] } }
    ],
    hephaestus: [
      { name: 'Broken Anvil', text: 'Crafting-related Money rewards are reduced by half.', fx: { tagGain: [{ tags: ['building'], meter: 'coin', mul: 0.5 }] } },
      { name: 'Forge Accident', text: 'Every few rounds, lose -1 Population.', fx: { tick: { every: 3, add: { people: -1 } } } },
      { name: 'Smoldering Fields', text: 'Fire-related events cause -2 Food.', fx: { tagPlay: [{ tags: ['fire'], add: { food: -2 } }] } },
      { name: 'The Lame Smith\'s Burden', text: 'Building-related expenses cost an additional -1 Money.', fx: { tagPlay: [{ tags: ['building'], add: { coin: -1 } }] } }
    ],
    hermes: [
      { name: 'Sticky Fingers', text: 'Every few rounds, lose -1 Money due to theft.', fx: { tick: { every: 3, add: { coin: -1 } } } },
      { name: 'Mischievous Messenger', text: 'Occasionally, a divine message arrives with a hidden disadvantage.', needs: 'preview' },
      { name: 'Broken Roads', text: 'Trade-related Money rewards are reduced by half.', fx: { tagGain: [{ tags: ['trade'], meter: 'coin', mul: 0.5 }] } },
      { name: 'Trickster\'s Debt', text: 'Every time you gain Money, there is a 20% chance of losing -1 Money.', fx: { coinTax: { p: 0.2, add: { coin: -1 } } } }
    ],
    dionysus: [
      { name: 'Madness of Dionysus', text: 'Randomly reverse the effects of one decision every 10 rounds.', fx: { reverseEvery: { every: 10 } } },
      { name: 'Endless Celebration', text: 'Lose -1 Food every few rounds.', fx: { tick: { every: 3, add: { food: -1 } } } },
      { name: 'Drunken Treasury', text: 'Money expenses during festivals are doubled.', fx: { tagLoss: [{ tags: ['festival'], meter: 'coin', mul: 2 }] } },
      { name: 'Divine Frenzy', text: 'Refusing a festival-related event costs -2 Faith.', fx: { tagPlay: [{ tags: ['festival', 'refusal'], all: true, add: { faith: -2 } }] } }
    ],
    hades: [
      { name: 'Debt to the Dead', text: 'Every 5 rounds, lose -2 Money as an offering to the Underworld.', fx: { tick: { every: 5, add: { coin: -2 } } } },
      { name: 'Charon\'s Toll', text: 'Every time you lose Population, lose an additional -1 Money.', fx: { trigger: [{ on: 'barLoss', meter: 'people', add: { coin: -1 } }] } },
      { name: 'Shadow of the Underworld', text: 'Every few rounds, lose -1 Faith.', fx: { tick: { every: 3, add: { faith: -1 } } } },
      { name: 'Stolen Souls', text: 'Population rewards are reduced by half.', fx: { gain: { people: 0.5 } } }
    ]
  };

  function liveTraits(list) {
    return list.filter(function (t) { return !!t.fx; });
  }

  // A god whose whole pool is parked draws nothing (no god is in that state
  // today). That is a measured gap, not a silent freebie: the board prints
  // "none drawn" and test_engine.js counts the empty pools.
  function pickTrait(list, rnd) {
    const live = liveTraits(list);
    if (!live.length) return null;
    return live[Math.floor(rnd() * live.length)];
  }

  function tagsOf(card, opt) {
    const t = [];
    (card && card.tags ? card.tags : []).forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); });
    (opt && opt.tags ? opt.tags : []).forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); });
    return t;
  }

  function tagMatch(want, have, all) {
    if (!want || !want.length) return false;
    if (all) return want.every(function (t) { return have.indexOf(t) >= 0; });
    return want.some(function (t) { return have.indexOf(t) >= 0; });
  }

  function emptyMod() {
    return {
      gain: {}, loss: {}, lossFlat: {}, ticks: [],
      tagGain: [], tagLoss: [], tagPlay: [],
      playEvery: [], preventLoss: [], coinTax: [], rollPlay: [],
      reverseEvery: null, once: [], trigger: [], condition: []
    };
  }

  function fresh(godId, rnd) {
    const god = GODS[godId] || GODS.zeus;
    const r = typeof rnd === 'function' ? rnd : Math.random;
    const boon = pickTrait(BOONS[god.id], r);
    const curse = pickTrait(CURSES[god.id], r);
    const state = {
      god: god.id,
      boon: boon,
      curse: curse,
      bars: { people: START, food: START, faith: START },
      coin: COIN0,
      draws: 0,
      fired: [],
      over: false,
      alive: true,
      notes: [],
      history: [],
      mod: emptyMod()
    };
    [boon, curse].filter(Boolean).forEach(function (t) { applyTrait(state, t); });
    return state;
  }

  // Registers one trait on a state: opening numbers now, the rest as rules the
  // play step reads. Exported so a test can bring in exactly one trait.
  function applyTrait(state, t) {
      const fx = t.fx || {};
      if (fx.add) applyAdd(state, fx.add, t.name + ' (start)');
      ['gain', 'loss'].forEach(function (kind) {
        if (!fx[kind]) return;
        Object.keys(fx[kind]).forEach(function (k) {
          state.mod[kind][k] = (state.mod[kind][k] || 1) * fx[kind][k];
        });
      });
      if (fx.lossFlat) {
        Object.keys(fx.lossFlat).forEach(function (k) {
          state.mod.lossFlat[k] = (state.mod.lossFlat[k] || 0) + fx.lossFlat[k];
        });
      }
      if (fx.tick) state.mod.ticks.push({ every: fx.tick.every, add: fx.tick.add, name: t.name });
      ['tagGain', 'tagLoss', 'tagPlay'].forEach(function (k) {
        if (fx[k]) fx[k].forEach(function (rule) { state.mod[k].push(Object.assign({ name: t.name }, rule)); });
      });
      if (fx.playEvery) state.mod.playEvery.push(Object.assign({ name: t.name }, fx.playEvery));
      if (fx.preventLoss) state.mod.preventLoss.push(Object.assign({ name: t.name }, fx.preventLoss));
      if (fx.coinTax) state.mod.coinTax.push(Object.assign({ name: t.name }, fx.coinTax));
      if (fx.rollPlay) state.mod.rollPlay.push(Object.assign({ name: t.name }, fx.rollPlay));
      if (fx.reverseEvery) state.mod.reverseEvery = Object.assign({ name: t.name }, fx.reverseEvery);
      if (fx.once) fx.once.forEach(function (o) { state.mod.once.push(Object.assign({ name: t.name }, o)); });
      if (fx.trigger) fx.trigger.forEach(function (o) { state.mod.trigger.push(Object.assign({ name: t.name }, o)); });
      if (fx.condition) state.mod.condition.push(Object.assign({ name: t.name }, fx.condition));
  }

  function clone(s) {
    return {
      god: s.god,
      boon: s.boon,
      curse: s.curse,
      bars: { people: s.bars.people, food: s.bars.food, faith: s.bars.faith },
      coin: s.coin,
      draws: s.draws,
      fired: s.fired.slice(),
      over: s.over,
      alive: s.alive,
      notes: s.notes.slice(),
      history: s.history.slice(),
      mod: {
        gain: Object.assign({}, s.mod.gain),
        loss: Object.assign({}, s.mod.loss),
        lossFlat: Object.assign({}, s.mod.lossFlat),
        ticks: s.mod.ticks.slice(),
        tagGain: s.mod.tagGain.slice(),
        tagLoss: s.mod.tagLoss.slice(),
        tagPlay: s.mod.tagPlay.slice(),
        playEvery: s.mod.playEvery.slice(),
        preventLoss: s.mod.preventLoss.slice(),
        coinTax: s.mod.coinTax.slice(),
        rollPlay: s.mod.rollPlay.slice(),
        reverseEvery: s.mod.reverseEvery,
        once: s.mod.once.slice(),
        trigger: s.mod.trigger.slice(),
        condition: s.mod.condition.slice()
      }
    };
  }

  // Which sides can be played on this card right now. Zero sides means the
  // purse cannot open either door; the board passes the card rather than
  // freezing (there is no free debt and no negative purse).
  function sidesFor(state, card) {
    const sides = ['left', 'right'].filter(function (sd) { return affordable(state, card[sd]); });
    return { sides: sides, any: sides.length > 0 };
  }

  function optionOf(card, side) {
    if (side !== 'left' && side !== 'right') throw new Error('side must be left or right');
    return card[side];
  }

  function affordable(state, opt) {
    const cost = opt.coins || 0;
    return cost >= 0 || state.coin + cost >= 0;
  }

  function rawDeltas(opt) {
    const k = CARD_SCALE;
    return {
      people: opt.fx && opt.fx.people ? opt.fx.people * k : 0,
      food: opt.fx && opt.fx.food ? opt.fx.food * k : 0,
      faith: opt.fx && opt.fx.faith ? opt.fx.faith * k : 0,
      coin: opt.coins || 0,
      mul: opt.mul || {}
    };
  }

  // Printed order, once: the card's base number, then tagged multipliers
  // (rewards then losses), then tagged flat additions, then the meter's own
  // gain/loss multipliers and flat reductions, rounded down. A loss never
  // turns into a gain.
  function adjust(state, key, v) {
    if (!v) return 0;
    if (v > 0) {
      const g = state.mod.gain[key];
      return g ? Math.floor(v * g) : v;
    }
    const l = state.mod.loss[key];
    let out = l ? -Math.floor(-v * l) : v;
    const flat = state.mod.lossFlat[key] || 0;
    if (flat) out = Math.min(0, out + flat);
    return out;
  }

  // A "-50%" on a meter means the meter is halved, not that fifty points come
  // off it (Xenia, 12-05).
  function applyMul(bars, mul) {
    if (!mul) return;
    BARS.forEach(function (b) {
      if (mul[b]) bars[b] = Math.floor(bars[b] * mul[b]);
    });
  }

  function applyAdd(state, add, label) {
    if (add.coin) {
      state.coin = Math.max(0, state.coin + add.coin);
      state.notes.push(label + ': coins ' + (add.coin > 0 ? '+' : '') + add.coin);
    }
    BARS.forEach(function (b) {
      if (add[b]) {
        state.bars[b] += add[b];
        state.notes.push(label + ': ' + b + ' ' + (add[b] > 0 ? '+' : '') + add[b] + '%');
      }
    });
  }

  function addDelta(d, add) {
    if (!add) return;
    BARS.forEach(function (b) { if (add[b]) d[b] += add[b]; });
    if (add.coin) d.coin += add.coin;
  }

  function logNote(state, text) {
    state.notes.push(text);
  }

  function dead(state) {
    return BARS.some(function (b) { return state.bars[b] <= 0 || state.bars[b] >= 100; });
  }

  function play(state, card, side, rnd) {
    const opt = optionOf(card, side);
    if (!affordable(state, opt)) return { error: 'not enough coins' };
    const roll = typeof rnd === 'function' ? rnd : Math.random;

    const next = clone(state);
    const tags = tagsOf(card, opt);
    const d = rawDeltas(opt);

    // 1. tagged multipliers: rewards first, then losses.
    BARS.forEach(function (b) {
      if (d[b] > 0) next.mod.tagGain.forEach(function (g) {
        if ((g.meter === 'all' || g.meter === b) && tagMatch(g.tags, tags)) d[b] = Math.floor(d[b] * g.mul);
      });
      if (d[b] < 0) next.mod.tagLoss.forEach(function (g) {
        if (g.meter === b && tagMatch(g.tags, tags)) d[b] = -Math.floor(-d[b] * g.mul);
      });
    });
    if (d.coin > 0) next.mod.tagGain.forEach(function (g) {
      if (g.meter === 'coin' && tagMatch(g.tags, tags)) d.coin = Math.floor(d.coin * g.mul);
    });
    if (d.coin < 0) next.mod.tagLoss.forEach(function (g) {
      if (g.meter === 'coin' && tagMatch(g.tags, tags)) d.coin = -Math.floor(-d.coin * g.mul);
    });

    // 2. tagged flat additions (a military solution grants faith, etc.)
    next.mod.tagPlay.forEach(function (p) {
      if (tagMatch(p.tags, tags, p.all)) addDelta(d, p.add);
    });

    // 3. rolls that can cancel a loss
    next.mod.preventLoss.forEach(function (p) {
      if (d[p.meter] < 0 && roll() < p.p) {
        logNote(next, p.name + ': prevented a loss of ' + p.meter);
        d[p.meter] = 0;
      }
    });
    next.mod.once.forEach(function (o) {
      const key = 'once:' + o.name;
      if (d[o.meter] < 0 && tagMatch(o.tags, tags) && next.fired.indexOf(key) < 0) {
        next.fired.push(key);
        logNote(next, o.name + ': prevented a loss of ' + o.meter);
        d[o.meter] = 0;
      }
    });

    // 4. Madness: one reversed decision every N draws.
    if (next.mod.reverseEvery && (next.draws + 1) % next.mod.reverseEvery.every === 0) {
      BARS.forEach(function (b) { d[b] = -d[b]; });
      logNote(next, next.mod.reverseEvery.name + ': this decision is reversed');
    }

    // 5. meter multipliers, then the bars move.
    BARS.forEach(function (b) { d[b] = adjust(next, b, d[b]); if (d[b]) next.bars[b] += d[b]; });
    applyMul(next.bars, opt.mul);
    d.coin = adjust(next, 'coin', d.coin);
    if (d.coin) next.coin = Math.max(0, next.coin + d.coin);

    next.draws += 1;

    // 6. after the card lands
    next.mod.coinTax.forEach(function (c) {
      if (d.coin > 0 && roll() < c.p) {
        next.coin = Math.max(0, next.coin + c.add.coin);
        logNote(next, c.name + ': coins ' + c.add.coin);
      }
    });
    next.mod.rollPlay.forEach(function (c) {
      if (roll() < c.p) {
        applyAdd(next, c.add, c.name + ' (draw ' + next.draws + ')');
      }
    });
    next.mod.playEvery.forEach(function (p) {
      if (next.draws % p.every !== 0) return;
      if (p.random) {
        const b = BARS[Math.floor(roll() * BARS.length)];
        const add = {};
        add[b] = p.add.bar;
        applyAdd(next, add, p.name + ' (draw ' + next.draws + ')');
      } else {
        applyAdd(next, p.add, p.name + ' (draw ' + next.draws + ')');
      }
    });
    next.mod.ticks.forEach(function (t) {
      if (next.draws % t.every === 0) applyAdd(next, t.add, t.name + ' (draw ' + next.draws + ')');
    });
    next.mod.condition.forEach(function (c) {
      if (next.bars[c.meter] < c.lt) applyAdd(next, c.add, c.name + ' (draw ' + next.draws + ')');
    });
    next.mod.trigger.forEach(function (t) {
      if (t.on === 'barLoss' && d[t.meter] < 0) applyAdd(next, t.add, t.name + ' (draw ' + next.draws + ')');
    });

    if (card.when) next.fired.push(card.id);
    next.over = dead(next);
    next.alive = !next.over;
    next.history.push({ card: card.id, side: side, text: card.text, choice: opt.t, tags: tags, deltas: d, notes: next.notes.slice() });
    return { state: next, option: opt, deltas: d };
  }

  // Stub endings. Xenia is writing the real ones; each line names what the
  // state actually is, so a placeholder can be swapped without changing rules.
  const ENDINGS = {
    people: {
      0: 'The city empties. What is left of it walks out through the gate, and the altar fire goes with them.',
      100: 'Overcrowded. The walls hold more people than the fields can feed, and the grain runs out before the patience does.'
    },
    food: {
      0: 'The granaries are bare. Hunger takes the weakest first and the rule of the city last.',
      100: 'The granaries burst. The surplus rots where it stands, rats and damp take it, and the city is left celebrating a harvest it can no longer eat.'
    },
    faith: {
      0: 'The fire on the altar is out. No one swears an oath now, and a city without an oath is only a crowd inside a wall.',
      100: 'The city becomes a temple. Every hour goes to the altar, the fields go untended, and the walls stand over a congregation with nothing under it.'
    }
  };

  // One pack: one card of each season in its own two-draw window, the rest
  // normal cards in shuffled order. draw() reuses the season ladder across
  // packs, so pack two opens in spring again after winter.
  function buildDeck(deck, random) {
    const rnd = random || Math.random;
    const normals = deck.filter(function (c) { return !c.season && !c.when; });
    for (let i = normals.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = normals[i]; normals[i] = normals[j]; normals[j] = t;
    }
    const out = [];
    for (let i = 0; i < PACK; i++) out.push(null);
    SEASONS.forEach(function (name, si) {
      const sc = deck.filter(function (c) { return c.season === name; });
      if (!sc.length) return;
      out[si * SEASON_DRAWS + Math.floor(rnd() * SEASON_DRAWS)] = sc[0];
    });
    let n = 0;
    for (let i = 0; i < out.length; i++) if (!out[i]) out[i] = normals[n++];
    return out;
  }

  // A reaction card is not dealt: it is checked before the next draw and only
  // comes if its gate is open (Xenia, 2026-12-12: "if the faith of the people
  // are on 15% can a card appear ..."). `when: {bars: {faith: {lte: 15}}}`.
  // Each reaction fires at most once a reign (state.fired).
  function gateOpen(state, when) {
    if (!when || !when.bars) return false;
    return Object.keys(when.bars).every(function (b) {
      const g = when.bars[b] || {}, v = state.bars[b];
      if (typeof g.lte === 'number' && !(v <= g.lte)) return false;
      if (typeof g.gte === 'number' && !(v >= g.gte)) return false;
      return true;
    });
  }

  function reactionFor(state, cards) {
    if (!state || state.over) return null;
    const list = cards || [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (!c || !c.when) continue;
      if (state.fired.indexOf(c.id) >= 0) continue;
      if (gateOpen(state, c.when)) return c;
    }
    return null;
  }

  function seasonOf(state) {
    return SEASONS[Math.floor(state.draws / SEASON_DRAWS) % SEASONS.length];
  }

  // Only a wall ends a reign. There is no draw cap to win by holding still.
  function ending(state) {
    if (!state.over) return null;
    const broken = BARS.filter(function (b) { return state.bars[b] <= 0 || state.bars[b] >= 100; });
    const names = { people: 'People', food: 'Food', faith: 'Faith' };
    const b = broken[0];
    const at = state.bars[b] <= 0 ? '0%' : '100%';
    const line = ENDINGS[b][state.bars[b] <= 0 ? 0 : 100];
    return { title: names[b] + ' at ' + at + '.', body: line + ' The reign ends here; the other measures do not save it.' };
  }

  // Which tags does a deck actually carry? A trait whose tags no card carries
  // is parked as no-card, so this is the print that keeps the promise honest.
  function tagCoverage(deck) {
    const have = {};
    (deck || []).forEach(function (c) {
      (c.tags || []).forEach(function (t) { have[t] = (have[t] || 0) + 1; });
      ['left', 'right'].forEach(function (s) {
        ((c[s] && c[s].tags) || []).forEach(function (t) { have[t] = (have[t] || 0) + 1; });
      });
    });
    return have;
  }

  return {
    BARS: BARS, START: START, COIN0: COIN0, PACK: PACK, RUN: RUN, GODS: GODS, GOD_IDS: GOD_IDS,
    BOONS: BOONS, CURSES: CURSES, liveTraits: liveTraits,
    CARD_SCALE: CARD_SCALE, BIG_HIT: BIG_HIT,
    fresh: fresh, clone: clone, affordable: affordable, rawDeltas: rawDeltas, applyMul: applyMul,
    dead: dead, play: play, ending: ending, ENDINGS: ENDINGS,
    SEASONS: SEASONS, SEASON_DRAWS: SEASON_DRAWS, seasonOf: seasonOf, buildDeck: buildDeck,
    gateOpen: gateOpen, reactionFor: reactionFor, tagsOf: tagsOf, tagCoverage: tagCoverage,
    sidesFor: sidesFor, applyTrait: applyTrait
  };
}));
