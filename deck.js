var DECK = [
 {
  "id": "n01",
  "text": "The grain stores will not last the winter.",
  "left": {
   "t": "Open the granaries",
   "fx": {
    "people": 12,
    "food": -12
   }
  },
  "right": {
   "t": "Ration by rank",
   "fx": {
    "food": 6,
    "people": -12,
    "faith": -6
   }
  },
  "tags": [
   "harvest"
  ]
 },
 {
  "id": "n02",
  "text": "A widow asks the temple to forgive her dead husband's debt.",
  "left": {
   "t": "Forgive it",
   "fx": {
    "faith": 6,
    "people": 6
   },
   "coins": -200
  },
  "right": {
   "t": "Collect it",
   "fx": {
    "faith": -6,
    "people": -6
   },
   "coins": 200
  },
  "tags": [
   "law"
  ]
 },
 {
  "id": "n03",
  "text": "Pilgrims arrive during the year the walls are cracked.",
  "left": {
   "t": "House them in the temple",
   "fx": {
    "faith": 12,
    "people": 6,
    "food": -6
   },
   "tags": [
    "peaceful"
   ]
  },
  "right": {
   "t": "Turn them back at the gate",
   "fx": {
    "faith": -6,
    "people": -6
   },
   "coins": 100
  },
  "tags": [
   "morale"
  ]
 },
 {
  "id": "n04",
  "text": "Bandits hold the road the grain comes along.",
  "left": {
   "t": "Send soldiers",
   "fx": {
    "food": 12,
    "people": -6
   },
   "coins": -200,
   "tags": [
    "military"
   ]
  },
  "right": {
   "t": "Pay the bandits' toll",
   "fx": {
    "food": 6,
    "faith": -6
   },
   "coins": -100,
   "tags": [
    "military_refusal"
   ]
  },
  "tags": [
   "trade"
  ]
 },
 {
  "id": "n05",
  "text": "A merchant offers a cut of his sales to place his statue in the temple.",
  "left": {
   "t": "Take the offer",
   "fx": {
    "faith": -6
   },
   "coins": 200
  },
  "right": {
   "t": "Refuse him",
   "fx": {
    "faith": 6
   },
   "coins": -200
  },
  "tags": [
   "trade"
  ]
 },
 {
  "id": "n06",
  "text": "The river is rising and the lower district is flooding.",
  "left": {
   "t": "Divert the water to the fields",
   "fx": {
    "food": 12,
    "people": -6
   },
   "coins": -100
  },
  "right": {
   "t": "Build the city's dike",
   "fx": {
    "people": 12,
    "food": -6
   },
   "tags": [
    "building"
   ]
  },
  "tags": [
   "flood"
  ]
 },
 {
  "id": "n07",
  "text": "A child is born with a mark the people call an omen.",
  "left": {
   "t": "Declare it a blessing",
   "fx": {
    "faith": 6,
    "people": 6
   }
  },
  "right": {
   "t": "Keep the child behind temple walls",
   "fx": {
    "faith": -6,
    "people": 6
   },
   "coins": 100
  },
  "tags": [
   "children",
   "family",
   "birth"
  ]
 },
 {
  "id": "n08",
  "text": "A festival is due and the treasury is thin.",
  "left": {
   "t": "Hold it anyway",
   "fx": {
    "faith": 12
   },
   "coins": -200,
   "tags": [
    "reckless"
   ]
  },
  "right": {
   "t": "Cancel the year",
   "fx": {
    "faith": -12,
    "food": 6
   },
   "coins": 100,
   "tags": [
    "refusal"
   ]
  },
  "tags": [
   "festival"
  ]
 },
 {
  "id": "n09",
  "text": "A plague has reached the docks.",
  "left": {
   "t": "Pay 200 coins to quarantine the docks and feed the dockworkers",
   "fx": {
    "faith": 6,
    "food": -6
   },
   "coins": -200
  },
  "right": {
   "t": "Keep the trade open",
   "fx": {
    "people": -12
   },
   "coins": 200
  },
  "tags": [
   "plague",
   "trade"
  ]
 },
 {
  "id": "n10",
  "text": "Cracks appear in the temple's own foundation.",
  "left": {
   "t": "Spend on the repairs",
   "fx": {
    "faith": 6
   },
   "coins": -200
  },
  "right": {
   "t": "Let it stand",
   "fx": {
    "faith": -6
   },
   "coins": 100
  },
  "tags": [
   "building"
  ]
 },
 {
  "id": "n11",
  "text": "An old woman says the god speaks through her.",
  "left": {
   "t": "Let her speak",
   "fx": {
    "faith": 12,
    "people": 6
   },
   "coins": -100
  },
  "right": {
   "t": "Silence her",
   "fx": {
    "faith": -6,
    "people": -6
   },
   "coins": 100,
   "tags": [
    "disrespect"
   ]
  },
  "tags": [
   "morale"
  ]
 },
 {
  "id": "n12",
  "text": "A neighbouring city sends a gift and a request for soldiers.",
  "left": {
   "t": "Accept",
   "fx": {
    "people": -6,
    "faith": -6
   },
   "coins": 200
  },
  "right": {
   "t": "Refuse",
   "fx": {
    "faith": 6
   },
   "coins": -100
  },
  "tags": [
   "trade",
   "military"
  ]
 },
 {
  "id": "n13",
  "text": "The harvest is good and the people expect a feast.",
  "left": {
   "t": "Feast them",
   "fx": {
    "food": -12,
    "people": 12,
    "faith": 6
   }
  },
  "right": {
   "t": "Store it",
   "fx": {
    "food": 12,
    "people": -6
   }
  },
  "tags": [
   "harvest",
   "festival"
  ]
 },
 {
  "id": "n14",
  "text": "A priest of the old rites is preaching in the square.",
  "left": {
   "t": "Debate him in public",
   "fx": {
    "faith": 12,
    "people": -6
   },
   "coins": -100
  },
  "right": {
   "t": "Have him removed",
   "fx": {
    "faith": -6,
    "people": 6
   },
   "coins": 100
  },
  "tags": [
   "law",
   "morale"
  ]
 },
 {
  "id": "n15",
  "text": "Orphans sleep in the temple portico.",
  "left": {
   "t": "Take them in",
   "fx": {
    "people": 12,
    "food": -6
   },
   "coins": -100,
   "tags": [
    "peaceful"
   ]
  },
  "right": {
   "t": "Drive them out",
   "fx": {
    "people": -12,
    "food": 6
   },
   "tags": [
    "innocent"
   ]
  },
  "tags": [
   "children",
   "family"
  ]
 },
 {
  "id": "n16",
  "text": "A soldier asks the temple to bless a war he thinks is wrong.",
  "left": {
   "t": "Bless the war",
   "fx": {
    "faith": -6
   },
   "coins": 200,
   "tags": [
    "military"
   ]
  },
  "right": {
   "t": "Refuse the blessing",
   "fx": {
    "faith": 6,
    "people": -6
   },
   "coins": -200,
   "tags": [
    "peaceful",
    "military_refusal"
   ]
  },
  "tags": [
   "military"
  ]
 },
 {
  "id": "n17",
  "text": "A well has gone salt in the north quarter.",
  "left": {
   "t": "Dig a new one",
   "fx": {
    "people": 12
   },
   "coins": -200,
   "tags": [
    "building"
   ]
  },
  "right": {
   "t": "Ration the water",
   "fx": {
    "people": -6,
    "food": 6
   },
   "coins": 100
  }
 },
 {
  "id": "n18",
  "text": "A rich family offers to fund a new roof if their name is carved above the door.",
  "left": {
   "t": "Take the money",
   "fx": {
    "faith": -6
   },
   "coins": 200
  },
  "right": {
   "t": "Refuse the name",
   "fx": {
    "faith": 6,
    "people": 6
   },
   "coins": -200
  },
  "tags": [
   "building",
   "trade"
  ]
 },
 {
  "id": "n19",
  "text": "The tithe collector is taking more than the temple allows.",
  "left": {
   "t": "Shame him publicly",
   "fx": {
    "people": 12,
    "faith": 6
   },
   "coins": -100
  },
  "right": {
   "t": "Let it pass",
   "fx": {
    "people": -12
   },
   "coins": 200
  },
  "tags": [
   "law",
   "trade"
  ]
 },
 {
  "id": "n20",
  "text": "A popular general is buried and the whole city comes.",
  "left": {
   "t": "Preside over the funeral",
   "fx": {
    "faith": 12,
    "food": -6
   }
  },
  "right": {
   "t": "Stay inside the temple",
   "fx": {
    "faith": -6,
    "people": -6
   },
   "coins": 100
  },
  "tags": [
   "military",
   "death"
  ]
 },
 {
  "id": "n21",
  "text": "A fire takes half the market.",
  "left": {
   "t": "Rebuild from the temple's purse",
   "fx": {
    "people": 12
   },
   "coins": -200
  },
  "right": {
   "t": "Let the merchants rebuild",
   "fx": {
    "people": -6
   },
   "coins": 100
  },
  "tags": [
   "fire",
   "trade"
  ]
 },
 {
  "id": "n22",
  "text": "A hostage from a rival city is held in the temple cells.",
  "left": {
   "t": "Set him free",
   "fx": {
    "faith": 6,
    "people": 6
   },
   "coins": -200
  },
  "right": {
   "t": "Sell him back",
   "fx": {
    "faith": -6
   },
   "coins": 200
  },
  "tags": [
   "law",
   "military"
  ]
 },
 {
  "id": "n23",
  "text": "An eclipse darkens the sky for a full minute.",
  "left": {
   "t": "Call it the god's warning",
   "fx": {
    "faith": 6,
    "people": -6
   }
  },
  "right": {
   "t": "Say it is only the moon",
   "fx": {
    "people": 6,
    "faith": -6
   },
   "tags": [
    "disrespect"
   ]
  },
  "tags": [
   "morale"
  ]
 },
 {
  "id": "n24",
  "text": "The games are due and the stadium needs a purse.",
  "left": {
   "t": "Fund them",
   "fx": {
    "people": 12
   },
   "coins": -200
  },
  "right": {
   "t": "Skip the year",
   "fx": {
    "people": -6,
    "faith": -6
   },
   "coins": 100,
   "tags": [
    "refusal"
   ]
  },
  "tags": [
   "festival",
   "military"
  ]
 },
 {
  "id": "n25",
  "text": "A runaway slave begs at the temple door.",
  "left": {
   "t": "Shelter him",
   "fx": {
    "people": 6,
    "faith": 6
   },
   "coins": -100,
   "tags": [
    "peaceful"
   ]
  },
  "right": {
   "t": "Return him",
   "fx": {
    "people": -6
   },
   "coins": 200
  },
  "tags": [
   "law"
  ]
 },
 {
  "id": "n26",
  "text": "A drought kills half the herd.",
  "left": {
   "t": "Slaughter the rest to feed the city",
   "fx": {
    "food": 12,
    "people": 6
   },
   "coins": -200
  },
  "right": {
   "t": "Keep the herd",
   "fx": {
    "food": -12
   },
   "coins": 100,
   "tags": [
    "ignore"
   ]
  },
  "tags": [
   "harvest",
   "hunting"
  ]
 },
 {
  "id": "n27",
  "text": "A young mason asks to marry the temple's ward.",
  "left": {
   "t": "Bless the marriage",
   "fx": {
    "people": 12,
    "faith": -6
   }
  },
  "right": {
   "t": "Forbid it",
   "fx": {
    "faith": 6,
    "people": -6
   }
  },
  "tags": [
   "marriage",
   "family",
   "romance"
  ]
 },
 {
  "id": "n28",
  "text": "A ship limps in with a cargo of sick men.",
  "left": {
   "t": "Pay 200 coins to burn the cargo and save the crew",
   "fx": {
    "people": 6,
    "faith": 6,
    "food": -6
   },
   "coins": -200
  },
  "right": {
   "t": "Sell it cheap",
   "fx": {
    "people": -12
   },
   "coins": 200
  },
  "tags": [
   "plague",
   "trade",
   "sea"
  ]
 },
 {
  "id": "n29",
  "text": "The census will show fewer hands than last year.",
  "left": {
   "t": "Hide the numbers",
   "fx": {
    "faith": 6,
    "people": 6
   },
   "coins": -100
  },
  "right": {
   "t": "Report them",
   "fx": {
    "faith": -6,
    "people": -6
   },
   "coins": 100
  },
  "tags": [
   "law"
  ]
 },
 {
  "id": "n30",
  "text": "A relic has gone missing from the temple.",
  "left": {
   "t": "Blame the rival temple",
   "fx": {
    "people": 12,
    "faith": 6
   },
   "coins": -100
  },
  "right": {
   "t": "Say it walked away",
   "fx": {
    "faith": 6,
    "people": -6
   },
   "coins": 100
  },
  "tags": [
   "morale",
   "law"
  ]
 },
 {
  "id": "n31",
  "season": "spring",
  "text": "Spring. The fields are ready and the people want a planting they can trust.",
  "left": {
   "t": "Seed the common fields",
   "fx": {
    "food": 6,
    "people": 3
   }
  },
  "right": {
   "t": "Seed only the temple's land",
   "fx": {
    "food": 3,
    "faith": 3,
    "people": -3
   }
  },
  "tags": [
   "harvest"
  ]
 },
 {
  "id": "n32",
  "season": "summer",
  "text": "Summer. The heat takes more water than the wells can give.",
  "left": {
   "t": "Dig a new well",
   "fx": {
    "people": -3,
    "food": 6
   },
   "coins": -200
  },
  "right": {
   "t": "Ration the water",
   "fx": {
    "people": -6,
    "faith": 3
   }
  },
  "tags": [
   "harvest"
  ]
 },
 {
  "id": "n33",
  "season": "autumn",
  "text": "Autumn. The harvest is in, and the temple asks for its share first.",
  "left": {
   "t": "Give the temple the first cut",
   "fx": {
    "food": -6,
    "faith": 6
   },
   "coins": 100
  },
  "right": {
   "t": "Feed the city first",
   "fx": {
    "food": 6,
    "faith": -6
   }
  },
  "tags": [
   "harvest"
  ]
 },
 {
  "id": "n34",
  "season": "winter",
  "text": "Winter. The people are asking for food.",
  "left": {
   "t": "Say no",
   "fx": {
    "people": -6
   },
   "mul": {
    "food": 0.5
   },
   "tags": [
    "ignore"
   ]
  },
  "right": {
   "t": "Say yes, buy grain",
   "fx": {
    "food": 15
   },
   "coins": -100
  },
  "tags": [
   "harvest"
  ]
 },
 {
  "id": "r01",
  "when": {
   "bars": {
    "faith": {
     "lte": 15
    }
   }
  },
  "text": "The people are turning their backs on your god.",
  "left": {
   "t": "Pay 300 coins to win them back",
   "fx": {
    "faith": 50
   },
   "coins": -300
  },
  "right": {
   "t": "Let them go",
   "fx": {
    "faith": -3
   }
  }
 }
];
// Xenia's dial (2026-12-12). The numbers written above are the authored pool
// (deck.json), and they are what the cards print. This one constant multiplies
// every percentage point on every card, so changing it changes both what a card
// prints and what its bars move: 1pt = 1pt stays true at any scale.
// Measured, 400 reigns per god, random policy: 1x 98.5% survive the year,
// 2x 48.5%, 3x 12.4%. At 1x nothing kills; at 2x a policy that always picks the
// worst side wins 8-39%, the first setting where the choice matters.
// Coin costs are NOT scaled (they are a purse gate, not a bar, and the ruler
// above was measured without them). "mul" ratios are not scaled either.
var DECK_SCALE = 1;

DECK = DECK.map(function (c) {
  const o = JSON.parse(JSON.stringify(c));
  const k = DECK_SCALE;
  ['left', 'right'].forEach(function (side) {
    if (o[side] && o[side].fx) {
      Object.keys(o[side].fx).forEach(function (b) { o[side].fx[b] = o[side].fx[b] * k; });
    }
  });
  return o;
});

if (typeof window !== "undefined") window.DECK = DECK;
if (typeof module !== "undefined") module.exports = DECK;
