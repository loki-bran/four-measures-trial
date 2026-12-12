// Regenerates deck.js from deck.json, keeping everything after the array
// (the DECK_SCALE dial block). Run it after any card edit, then node test_engine.js.
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/deck.js', 'utf8');
const cut = src.indexOf('\n];\n');
if (cut < 0) throw new Error('deck.js: no "]\\n" array close to swap against');
const tail = src.slice(cut + 4);
const D = JSON.parse(fs.readFileSync(__dirname + '/deck.json', 'utf8'));
const out = 'var DECK = ' + JSON.stringify(D, null, 1) + ';\n' + tail;
fs.writeFileSync(__dirname + '/deck.js', out);
console.log('deck.js: ' + D.length + ' cards, ' + out.length + ' bytes');
