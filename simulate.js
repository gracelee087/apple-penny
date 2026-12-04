// Plays the money part of the game many times with simple plans, to check that the lessons hold up.
// Run: node simulate.js
const G = require('./rules.js'), { LEVELS } = require('./levels.js');

// Count the apples in every season (a bug drops 1 apple, Mr. Fox drops 15).
const applesIn = LEVELS.map(level => {
  let n = 0;
  level.make(new Proxy({}, { get: (_, what) => (x, row, count) => { n += { c: count, bug: 1, fox: 15 }[what] || 0; } }));
  return n;
});

// Each plan: how many trees to plant, and whether the rest goes to the bank.
const plans = {
  'Keep everything in the basket': [0, false],
  'Everything in the bank': [0, true],
  '4 trees, rest in the basket': [4, false],
  'Split: 2 trees, rest in the bank': [2, true],
};

function play([trees, bank], share) {
  const g = G.newGame();
  for (const apples of applesIn) {
    G.startSeason(g); G.earn(g, Math.round(apples * share)); G.endSeason(g);
    if (g.season === 2) G.payBill(g, 10);
    if (G.canBuild(g)) return true;
    for (let i = 0; i < trees; i++) G.plant(g, i);
    if (bank) G.deposit(g, g.basket);
  }
  return false;
}

console.log('Apples in each season:', applesIn.join(', '));
for (const share of [0.7, 0.85, 1]) {
  console.log(`\nPlayer keeps ${share * 100}% of the apples:`);
  for (const [name, plan] of Object.entries(plans)) {
    let wins = 0;
    for (let i = 0; i < 20000; i++) wins += play(plan, share);
    console.log(`  ${name.padEnd(34)} builds the treehouse ${(wins / 200).toFixed(0)}%`);
  }
}
