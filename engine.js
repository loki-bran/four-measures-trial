(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BARS = ['people', 'food', 'faith'];
  const START = 50;
  const COIN0 = 500;
  const RUN = 8;

  // One printed point is one percentage point (Ella via Xenia, 2026-12-06: stay
  // true to the pointing system, 1pt = 1pt). There is no hidden multiplier on a
  // card: the number the card prints is what the bar moves. The deck itself was
  // re-written into smaller points the same night, because with the old
  // 10/20/40/50 cards a single draw moved half a bar and the reign ended on
  // draw 3. Keep this at 1; change the deck's numbers, not this constant.
  const CARD_SCALE = 1;
  const BIG_HIT = 15;        // the deck's largest single meter swing (gold pulse)
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const SEASON_DRAWS = 2; // each season lasts two draws; 8 draws = one full year

  // Xenia, 2026-12-05: the boon and the curse are applied at the start of the
  // reign, not on a later trigger. Poseidon starts you at 60% food and 400 coins.
  // Thirteen gods (Xenia, 2026-12-12): the Twelve Olympians plus Hades, because
  // he is one of the big three and he already shipped. Order is the canonical
  // Twelve; Hades sits last, the god who keeps his own table and never visits.
  //
  // The nine below Zeus/Poseidon/Hades are DRAFT stubs, Xenia's to overwrite:
  // names, text and numbers are mine until she replaces them, and each is
  // opening state only, one add applied in fresh() like the original three.
  // Ares' forward-only rule from the two-seat build has no target here yet
  // (this deck has no curse cards to strengthen against), so he reads as an
  // ordinary opening state until she says otherwise.
  const GODS = {
    zeus: {
      id: 'zeus', name: 'Zeus', domain: 'Sky, oath, the city', art: true,
      boon: { name: 'King\'s favor', text: 'Start: People +10%', add: { people: 10 } },
      curse: { name: 'Divine jealousy', text: 'Start: Faith -10%', add: { faith: -10 } }
    },
    hera: {
      id: 'hera', name: 'Hera', domain: 'Marriage, the household, the oath', art: true,
      boon: { name: 'The hearth\'s claim', text: 'Start: People +10%', add: { people: 10 } },
      curse: { name: 'The slight remembered', text: 'Start: Faith -10%', add: { faith: -10 } }
    },
    poseidon: {
      id: 'poseidon', name: 'Poseidon', domain: 'Sea, horses, the deep', art: true,
      boon: { name: 'Tide\'s bounty', text: 'Start: Food +10%', add: { food: 10 } },
      curse: { name: 'Salt tithe', text: 'Start: Coins -100', add: { coin: -100 } }
    },
    demeter: {
      id: 'demeter', name: 'Demeter', domain: 'Grain, harvest, the seasons', art: true,
      boon: { name: 'First fruits', text: 'Start: Food +15%', add: { food: 15 } },
      curse: { name: 'The barren year', text: 'Start: Faith -10%', add: { faith: -10 } }
    },
    athena: {
      id: 'athena', name: 'Athena', domain: 'Wisdom, craft, the wall', art: true,
      boon: { name: 'The clear plan', text: 'Start: Faith +10%', add: { faith: 10 } },
      curse: { name: 'The price of counsel', text: 'Start: Coins -100', add: { coin: -100 } }
    },
    apollo: {
      id: 'apollo', name: 'Apollo', domain: 'Light, music, the oracle', art: false,
      boon: { name: 'The oracle\'s light', text: 'Start: Faith +15%', add: { faith: 15 } },
      curse: { name: 'The plague arrow', text: 'Start: People -10%', add: { people: -10 } }
    },
    artemis: {
      id: 'artemis', name: 'Artemis', domain: 'The hunt, the wild, the moon', art: false,
      boon: { name: 'The kill in the wood', text: 'Start: Food +10%', add: { food: 10 } },
      curse: { name: 'The wild\'s distance', text: 'Start: People -10%', add: { people: -10 } }
    },
    ares: {
      id: 'ares', name: 'Ares', domain: 'War, the host, the blood price', art: false,
      boon: { name: 'The war host', text: 'Start: People +15%', add: { people: 15 } },
      curse: { name: 'The blood price', text: 'Start: Food -10%', add: { food: -10 } }
    },
    aphrodite: {
      id: 'aphrodite', name: 'Aphrodite', domain: 'Beauty, desire, the city\'s love', art: false,
      boon: { name: 'The city\'s love', text: 'Start: People +10%', add: { people: 10 } },
      curse: { name: 'The wandering heart', text: 'Start: Faith -10%', add: { faith: -10 } }
    },
    hephaestus: {
      id: 'hephaestus', name: 'Hephaestus', domain: 'Forge, fire, the made thing', art: true,
      boon: { name: 'The forge', text: 'Start: Coins +200', add: { coin: 200 } },
      curse: { name: 'The limp', text: 'Start: People -10%', add: { people: -10 } }
    },
    hermes: {
      id: 'hermes', name: 'Hermes', domain: 'Roads, trade, the message', art: true,
      boon: { name: 'The road', text: 'Start: Coins +150', add: { coin: 150 } },
      curse: { name: 'The trickster\'s fee', text: 'Start: Faith -10%', add: { faith: -10 } }
    },
    dionysus: {
      id: 'dionysus', name: 'Dionysus', domain: 'Wine, the vine, the revel', art: true,
      boon: { name: 'The vine', text: 'Start: Food +10%', add: { food: 10 } },
      curse: { name: 'The revel\'s cost', text: 'Start: People -10%', add: { people: -10 } }
    },
    hades: {
      id: 'hades', name: 'Hades', domain: 'Underworld, wealth, the dead', art: true,
      boon: { name: 'Quiet kingdom', text: 'Start: Faith +10%', add: { faith: 10 } },
      curse: { name: 'Grey harvest', text: 'Start: People -10%', add: { people: -10 } }
    }
  };
  const GOD_IDS = Object.keys(GODS);

  function fresh(godId) {
    const god = GODS[godId] || GODS.zeus;
    const state = {
      god: god.id,
      bars: { people: START, food: START, faith: START },
      coin: COIN0,
      draws: 0,
      over: false,
      alive: true,
      notes: [],
      history: []
    };
    applyAdd(state, god.boon.add, god.name + ' boon (start)');
    applyAdd(state, god.curse.add, god.name + ' curse (start)');
    return state;
  }

  function clone(s) {
    return {
      god: s.god,
      bars: { people: s.bars.people, food: s.bars.food, faith: s.bars.faith },
      coin: s.coin,
      draws: s.draws,
      over: s.over,
      alive: s.alive,
      notes: s.notes.slice(),
      history: s.history.slice()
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

  // A "-50%" on a meter means the meter is halved, not that fifty points come
  // off it. Those are different cards: fifty points kills a 50% bar, halving
  // leaves 25. Xenia's ruling, 12-05.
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
      if (d[b]) next.bars[b] += d[b];
    });
    applyMul(next.bars, opt.mul);
    if (d.coin) next.coin += d.coin;

    next.draws += 1;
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
    const normals = deck.filter(function (c) { return !c.season; });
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
    CARD_SCALE: CARD_SCALE, BIG_HIT: BIG_HIT,
    fresh: fresh, clone: clone, affordable: affordable, rawDeltas: rawDeltas, applyMul: applyMul,
    dead: dead, play: play, ending: ending, ENDINGS: ENDINGS,
    SEASONS: SEASONS, SEASON_DRAWS: SEASON_DRAWS, seasonOf: seasonOf, buildDeck: buildDeck
  };
}));
