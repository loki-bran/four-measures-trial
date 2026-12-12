(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BARS = ['people', 'food', 'faith'];
  const START = 50;
  const COIN0 = 500;
  const RUN = 8;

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
  // text below are hers; nothing is reworded.
  //
  // A trait with `fx` is enforced by this engine:
  //   add       opening state, before the first card
  //   gain      multiplier on a gain of that meter (or coin)
  //   loss      multiplier on a loss; lossFlat: points taken off a loss
  //   tick      every N draws, apply an add
  // A trait with `needs` cannot be enforced yet, so it is NEVER DRAWN, and the
  // page prints how many of each pool are live. The needs codes name what is
  // missing: tags (card themes), relations (god relationships), chance, preview,
  // reroll, timer, once, condition, trigger.
  const BOONS = {
    zeus: [
      { name: 'King\'s Favor', text: 'Start with +3 Faith.', fx: { add: {faith: 3} } },
      { name: 'Thunderous Wealth', text: 'All Money rewards are doubled.', fx: { gain: {coin: 2} } },
      { name: 'Divine Authority', text: 'Population losses are reduced by 1.', fx: { lossFlat: {people: 1} } },
      { name: 'Stormbringer', text: 'Whenever Food is lost, there is a 30% chance to prevent the loss.', needs: 'chance' }
    ],
    hera: [
      { name: 'Blessing of Family', text: 'Start with +3 Population.', fx: { add: {people: 3} } },
      { name: 'Sacred Union', text: 'Every successful marriage event gives +2 Population.', needs: 'tags' },
      { name: 'Queen\'s Protection', text: 'Population losses from family-related events are reduced by half.', needs: 'tags' },
      { name: 'Mother\'s Grace', text: 'Every 5 rounds, gain +1 Population.', fx: { tick: { every: 5, add: {people: 1} } } }
    ],
    poseidon: [
      { name: 'Bounty of the Sea', text: 'Start with +3 Food.', fx: { add: {food: 3} } },
      { name: 'Merchant\'s Tide', text: 'Money rewards from trade are doubled.', needs: 'tags' },
      { name: 'Calm Waters', text: 'Sea-related disasters cannot reduce Food.', needs: 'tags' },
      { name: 'Earth\'s Guardian', text: 'Earthquake-related Population losses are reduced by half.', needs: 'tags' }
    ],
    demeter: [
      { name: 'Golden Harvest', text: 'Start with +4 Food.', fx: { add: {food: 4} } },
      { name: 'Fertile Earth', text: 'All Food rewards are doubled.', fx: { gain: {food: 2} } },
      { name: 'Mother\'s Blessing', text: 'Food-related losses are reduced by half.', fx: { loss: {food: 0.5} } },
      { name: 'Endless Spring', text: 'Every 5 rounds, gain +2 Food.', fx: { tick: { every: 5, add: {food: 2} } } }
    ],
    athena: [
      { name: 'Wisdom of Athena', text: 'Once per game, reveal the consequences of both choices before swiping.', needs: 'preview' },
      { name: 'Strategic Mind', text: 'Every 3 successful decisions grant +1 Faith.', needs: 'tags' },
      { name: 'City\'s Guardian', text: 'Military-related Population losses are reduced by half.', needs: 'tags' },
      { name: 'Gift of Knowledge', text: 'Start with +3 Money from improved trade and craftsmanship.', fx: { add: {coin: 3} } }
    ],
    apollo: [
      { name: 'Oracle\'s Vision', text: 'Reveal one future event every 5 rounds.', needs: 'preview' },
      { name: 'Healing Light', text: 'Population losses from disease are reduced by half.', needs: 'tags' },
      { name: 'Golden Music', text: 'Every Faith reward is doubled.', fx: { gain: {faith: 2} } },
      { name: 'Sun\'s Blessing', text: 'Start with +2 Food and +2 Faith.', fx: { add: {food: 2, faith: 2} } }
    ],
    artemis: [
      { name: 'Hunter\'s Gift', text: 'Start with +3 Food.', fx: { add: {food: 3} } },
      { name: 'Wild Abundance', text: 'Hunting rewards are doubled.', needs: 'tags' },
      { name: 'Protector of the Young', text: 'Population losses involving children are prevented once per game.', needs: 'once' },
      { name: 'Moonlit Hunt', text: 'Every 5 rounds, gain +1 Food.', fx: { tick: { every: 5, add: {food: 1} } } }
    ],
    ares: [
      { name: 'Blood of Warriors', text: 'Start with +3 Population.', fx: { add: {people: 3} } },
      { name: 'Conqueror\'s Spoils', text: 'Winning military events gives double Money.', needs: 'tags' },
      { name: 'Unbreakable Army', text: 'Military-related Population losses are reduced by half.', needs: 'tags' },
      { name: 'War Fever', text: 'Military solutions grant +1 Faith.', needs: 'tags' }
    ],
    aphrodite: [
      { name: 'Charm of Aphrodite', text: 'Start with +3 Faith.', fx: { add: {faith: 3} } },
      { name: 'Love is in the Air', text: 'Every successful romance event grants +2 Population.', needs: 'tags' },
      { name: 'Golden Beauty', text: 'Money rewards from festivals are doubled.', needs: 'tags' },
      { name: 'Heart\'s Desire', text: 'Every 5 rounds, gain +1 Faith.', fx: { tick: { every: 5, add: {faith: 1} } } }
    ],
    hephaestus: [
      { name: 'Golden Forge', text: 'Start with +4 Money.', fx: { add: {coin: 4} } },
      { name: 'Master\'s Craft', text: 'All Money rewards are doubled.', fx: { gain: {coin: 2} } },
      { name: 'Divine Engineering', text: 'Building-related expenses are reduced by half.', needs: 'tags' },
      { name: 'Eternal Flame', text: 'Fire-related disasters cause no Food loss.', needs: 'tags' }
    ],
    hermes: [
      { name: 'Merchant\'s Blessing', text: 'Start with +3 Money.', fx: { add: {coin: 3} } },
      { name: 'Golden Tongue', text: 'All Money rewards from trade are doubled.', needs: 'tags' },
      { name: 'Swift Messenger', text: 'You receive one extra choice reroll every 5 rounds.', needs: 'reroll' },
      { name: 'Lucky Traveler', text: 'Every 5 rounds, randomly gain +1 of any resource.', needs: 'chance' }
    ],
    dionysus: [
      { name: 'Festival of Plenty', text: 'Start with +3 Faith.', fx: { add: {faith: 3} } },
      { name: 'Wine of the Gods', text: 'Festival rewards are doubled.', needs: 'tags' },
      { name: 'Divine Revelry', text: 'Every 5 rounds, gain +1 Money and +1 Faith.', fx: { tick: { every: 5, add: {coin: 1, faith: 1} } } },
      { name: 'Joyful People', text: 'Population losses from morale-related events are reduced by half.', needs: 'tags' }
    ],
    hades: [
      { name: 'Lord of Riches', text: 'Start with +5 Money.', fx: { add: {coin: 5} } },
      { name: 'Wealth Beneath the Earth', text: 'All Money rewards are doubled.', fx: { gain: {coin: 2} } },
      { name: 'Keeper of Souls', text: 'Population losses from death-related events are reduced by half.', needs: 'tags' },
      { name: 'The Miser\'s Protection', text: 'All Money penalties are reduced by half.', fx: { loss: {coin: 0.5} } }
    ]
  };

  const CURSES = {
    zeus: [
      { name: 'Wrath of Olympus', text: 'Ignoring a god\'s request costs an additional -1 Faith.', needs: 'relations' },
      { name: 'Unstable Skies', text: 'Every few rounds, lose -2 Food due to storms.', fx: { tick: { every: 3, add: {food: -2} } } },
      { name: 'Pride of the King', text: 'Choices involving disrespect or disobedience cost an additional -1 Faith.', needs: 'tags' },
      { name: 'Divine Jealousy', text: 'If another god blesses you, lose -1 Faith.', needs: 'relations' }
    ],
    hera: [
      { name: 'Broken Vows', text: 'Marriage-related events cost an additional -1 Faith.', needs: 'tags' },
      { name: 'Jealous Queen', text: 'Helping another god in a romantic dispute costs -2 Faith.', needs: 'relations' },
      { name: 'Barren Harvest of the Cradle', text: 'Birth-related rewards are reduced by half.', needs: 'tags' },
      { name: 'Family Feuds', text: 'Every few rounds, lose -1 Population due to domestic conflict.', fx: { tick: { every: 3, add: {people: -1} } } }
    ],
    poseidon: [
      { name: 'Wrath of the Sea', text: 'Every few rounds, lose -2 Food due to flooding.', fx: { tick: { every: 3, add: {food: -2} } } },
      { name: 'Earthshaker', text: 'Randomly lose -1 Population.', needs: 'chance' },
      { name: 'Drowned Trade', text: 'Money rewards from merchants are reduced by half.', needs: 'tags' },
      { name: 'Unforgiving Tides', text: 'Ignoring Poseidon\'s requests costs -2 Faith.', needs: 'relations' }
    ],
    demeter: [
      { name: 'Winter\'s Grief', text: 'Every few rounds, lose -2 Food.', fx: { tick: { every: 3, add: {food: -2} } } },
      { name: 'Withered Fields', text: 'Food rewards are reduced by half.', fx: { gain: {food: 0.5} } },
      { name: 'Forgotten Harvest', text: 'Every time you ignore an agricultural crisis, lose an additional -1 Food.', needs: 'tags' },
      { name: 'Demeter\'s Mourning', text: 'If Population drops below a certain level, lose -1 Faith every round.', needs: 'condition' }
    ],
    athena: [
      { name: 'Overthinking', text: 'You have fewer seconds to make each decision.', needs: 'timer' },
      { name: 'Hubris', text: 'Choosing a reckless or foolish solution costs an additional -1 Faith.', needs: 'tags' },
      { name: 'Unending War', text: 'Military-related choices cost an additional -1 Food.', needs: 'tags' },
      { name: 'Cold Logic', text: 'Every 5 rounds, lose -1 Population due to unpopular decisions.', fx: { tick: { every: 5, add: {people: -1} } } }
    ],
    apollo: [
      { name: 'Plague of Apollo', text: 'Every few rounds, lose -2 Population.', fx: { tick: { every: 3, add: {people: -2} } } },
      { name: 'Silence of the Muses', text: 'Faith rewards are reduced by half.', fx: { gain: {faith: 0.5} } },
      { name: 'False Prophecy', text: 'Once every few rounds, the preview of an event is misleading.', needs: 'preview' },
      { name: 'Divine Disfavor', text: 'Ignoring Apollo\'s requests causes -2 Faith.', needs: 'relations' }
    ],
    artemis: [
      { name: 'Sacred Wrath', text: 'Killing sacred animals costs an additional -2 Faith.', needs: 'tags' },
      { name: 'Empty Forests', text: 'Hunting rewards are reduced by half.', needs: 'tags' },
      { name: 'Moonless Nights', text: 'Food losses from hunting-related events are doubled.', needs: 'tags' },
      { name: 'Artemis\' Anger', text: 'Disrespecting women or harming the innocent costs -2 Faith.', needs: 'tags' }
    ],
    ares: [
      { name: 'Bloodlust', text: 'Peaceful solutions cost -1 Faith.', needs: 'tags' },
      { name: 'Endless Conflict', text: 'Every few rounds, lose -2 Population due to conflict.', fx: { tick: { every: 3, add: {people: -2} } } },
      { name: 'Hunger of War', text: 'Military solutions cost an additional -1 Food.', needs: 'tags' },
      { name: 'Ares\' Pride', text: 'Refusing a military challenge costs -2 Faith.', needs: 'tags' }
    ],
    aphrodite: [
      { name: 'Unrequited Love', text: 'Romantic events can cause -1 Population.', needs: 'tags' },
      { name: 'Jealous Hearts', text: 'Helping someone else\'s romantic relationship costs -1 Faith.', needs: 'tags' },
      { name: 'Forbidden Desire', text: 'Every few rounds, lose -1 Population due to scandal.', fx: { tick: { every: 3, add: {people: -1} } } },
      { name: 'Vanity', text: 'Festival-related Money expenses are doubled.', needs: 'tags' }
    ],
    hephaestus: [
      { name: 'Broken Anvil', text: 'Crafting-related Money rewards are reduced by half.', needs: 'tags' },
      { name: 'Forge Accident', text: 'Every few rounds, lose -1 Population.', fx: { tick: { every: 3, add: {people: -1} } } },
      { name: 'Smoldering Fields', text: 'Fire-related events cause -2 Food.', needs: 'tags' },
      { name: 'The Lame Smith\'s Burden', text: 'Building-related expenses cost an additional -1 Money.', needs: 'tags' }
    ],
    hermes: [
      { name: 'Sticky Fingers', text: 'Every few rounds, lose -1 Money due to theft.', fx: { tick: { every: 3, add: {coin: -1} } } },
      { name: 'Mischievous Messenger', text: 'Occasionally, a divine message arrives with a hidden disadvantage.', needs: 'preview' },
      { name: 'Broken Roads', text: 'Trade-related Money rewards are reduced by half.', needs: 'tags' },
      { name: 'Trickster\'s Debt', text: 'Every time you gain Money, there is a 20% chance of losing -1 Money.', needs: 'chance' }
    ],
    dionysus: [
      { name: 'Madness of Dionysus', text: 'Randomly reverse the effects of one decision every 10 rounds.', needs: 'chance' },
      { name: 'Endless Celebration', text: 'Lose -1 Food every few rounds.', fx: { tick: { every: 3, add: {food: -1} } } },
      { name: 'Drunken Treasury', text: 'Money expenses during festivals are doubled.', needs: 'tags' },
      { name: 'Divine Frenzy', text: 'Refusing a festival-related event costs -2 Faith.', needs: 'tags' }
    ],
    hades: [
      { name: 'Debt to the Dead', text: 'Every 5 rounds, lose -2 Money as an offering to the Underworld.', fx: { tick: { every: 5, add: {coin: -2} } } },
      { name: 'Charon\'s Toll', text: 'Every time you lose Population, lose an additional -1 Money.', needs: 'trigger' },
      { name: 'Shadow of the Underworld', text: 'Every few rounds, lose -1 Faith.', fx: { tick: { every: 3, add: {faith: -1} } } },
      { name: 'Stolen Souls', text: 'Population rewards are reduced by half.', fx: { gain: {people: 0.5} } }
    ]
  };

  function liveTraits(list) {
    return list.filter(function (t) { return !!t.fx; });
  }

  // A god whose whole pool is parked draws nothing here (Artemis has no
  // enforceable curse yet). That is a measured gap, not a silent freebie: the
  // board prints "none drawn" and test_engine.js counts the empty pools.
  function pickTrait(list, rnd) {
    const live = liveTraits(list);
    if (!live.length) return null;
    return live[Math.floor(rnd() * live.length)];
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
      mod: { gain: {}, loss: {}, lossFlat: {}, ticks: [] }
    };
    [boon, curse].filter(Boolean).forEach(function (t) {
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
    });
    return state;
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
        ticks: s.mod.ticks.slice()
      }
    };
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

  // Printed order, once: the card's base number, then rewards, then losses.
  // Losses round down after the multiplier, then the flat reduction comes off,
  // and a loss can never turn into a gain.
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
      state.coin += add.coin;
      state.notes.push(label + ': coins ' + (add.coin > 0 ? '+' : '') + add.coin);
    }
    BARS.forEach(function (b) {
      if (add[b]) {
        state.bars[b] += add[b];
        state.notes.push(label + ': ' + b + ' ' + (add[b] > 0 ? '+' : '') + add[b] + '%');
      }
    });
  }

  function dead(state) {
    return BARS.some(function (b) { return state.bars[b] <= 0 || state.bars[b] >= 100; });
  }

  function play(state, card, side) {
    const opt = optionOf(card, side);
    if (!affordable(state, opt)) return { error: 'not enough coins' };

    const next = clone(state);
    const d = rawDeltas(opt);

    BARS.forEach(function (b) {
      const v = adjust(state, b, d[b]);
      d[b] = v;
      if (v) next.bars[b] += v;
    });
    applyMul(next.bars, opt.mul);
    const dc = adjust(state, 'coin', d.coin);
    d.coin = dc;
    if (dc) next.coin += dc;

    next.draws += 1;
    // Periodic traits land after the card, on their own draw count.
    next.mod.ticks.forEach(function (t) {
      if (next.draws % t.every === 0) applyAdd(next, t.add, t.name + ' (draw ' + next.draws + ')');
    });

    if (card.when) next.fired.push(card.id);
    next.over = dead(next);
    next.alive = !next.over;
    next.history.push({ card: card.id, side: side, text: card.text, choice: opt.t, deltas: d, notes: next.notes.slice() });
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

  // The deck for one reign: one card of each season in its own two-draw window,
  // the rest normal cards in shuffled order. Every card in the pool is a partner
  // of the same season the priest is living in.
  function buildDeck(deck, random) {
    const rnd = random || Math.random;
    const normals = deck.filter(function (c) { return !c.season && !c.when; });
    for (let i = normals.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = normals[i]; normals[i] = normals[j]; normals[j] = t;
    }
    const out = [];
    for (let i = 0; i < RUN; i++) out.push(null);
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
    return SEASONS[Math.min(SEASONS.length - 1, Math.floor(state.draws / SEASON_DRAWS))];
  }

  function ending(state) {
    if (!state.over) {
      if (state.draws >= RUN) return { title: 'The four measures hold.', body: 'You finish the reign with the city still standing.' };
      return null;
    }
    const broken = BARS.filter(function (b) { return state.bars[b] <= 0 || state.bars[b] >= 100; });
    const names = { people: 'People', food: 'Food', faith: 'Faith' };
    const b = broken[0];
    const at = state.bars[b] <= 0 ? '0%' : '100%';
    const line = ENDINGS[b][state.bars[b] <= 0 ? 0 : 100];
    return { title: names[b] + ' at ' + at + '.', body: line + ' The reign ends here; the other measures do not save it.' };
  }

  return {
    BARS: BARS, START: START, COIN0: COIN0, RUN: RUN, GODS: GODS, GOD_IDS: GOD_IDS,
    BOONS: BOONS, CURSES: CURSES, liveTraits: liveTraits,
    CARD_SCALE: CARD_SCALE, BIG_HIT: BIG_HIT,
    fresh: fresh, clone: clone, affordable: affordable, rawDeltas: rawDeltas, applyMul: applyMul,
    dead: dead, play: play, ending: ending, ENDINGS: ENDINGS,
    SEASONS: SEASONS, SEASON_DRAWS: SEASON_DRAWS, seasonOf: seasonOf, buildDeck: buildDeck,
    gateOpen: gateOpen, reactionFor: reactionFor
  };
}));
