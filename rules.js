// Money rules: bank, trees, shop, harvests and prices. No drawing and no jumping in this file.

const SEED_COST = 10;
const INTEREST = 1 / 3;  // the bank adds 1 apple for every 3 apples, every season
const PRICE_RISE = 15;  // the treehouse gets this much more expensive every season
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

// How the harvest of a season changes an apple tree: 1 means "twice as many apples", -0.5 means "loses half".
const TREE = { great: 1, good: 0.4, worms: -0.5 };

const SHOP = {
  boots:  { name: 'Bouncy boots', cost: 12, about: 'Jump higher.' },
  magnet: { name: 'Apple magnet',  cost: 12, about: 'Apples fly to you.' },
  coat:   { name: 'Thick coat',   cost: 6,  about: 'Lose fewer apples when you get hurt.' },
  hat:    { name: 'Party hat',    cost: 8,  about: 'Does nothing. Looks great.' },
};

function newGame(random = Math.random) {
  return {
    random, season: 0, harvest: 'great', price: 75, basket: 10, bank: 0, plots: Array(4).fill(null),
    basketOnly: 10,   // what you would have if every apple had stayed in the basket
    gear: [], bought: [], planted: 0, spent: 0, interest: 0, saved: false, soldEarly: false,
  };
}

const total = g => g.basket + g.bank + g.plots.reduce((sum, p) => sum + (p ? p.value : 0), 0);
const canBuild = g => total(g) >= g.price;

// Apples found, lost or spent.
function earn(g, n) {
  const change = Math.max(n, -g.basket);
  g.basket += change; g.basketOnly += change;
  return change;
}
function spend(g, cost) { g.spent += -earn(g, -cost); }

// A minus number takes apples out of the bank.
function deposit(g, n) {
  const amount = Math.max(-g.bank, Math.min(n, g.basket));
  g.basket -= amount; g.bank += amount;
  if (amount > 0) g.saved = true;
}

const owns = (g, item) => g.gear.includes(item) || g.bought.includes(item);
function buy(g, item) {
  if (owns(g, item) || g.basket < SHOP[item].cost) return false;
  spend(g, SHOP[item].cost);
  (item === 'hat' ? g.bought : g.gear).push(item);
  return true;
}

function plant(g, i) {
  if (g.plots[i] || g.basket < SEED_COST) return false;
  g.basket -= SEED_COST;
  g.plots[i] = { value: SEED_COST, change: 0 };
  g.planted += 1;
  return true;
}
function harvest(g, i) {
  const value = g.plots[i].value;
  g.basket += value; g.plots[i] = null;
  return value;
}

function startSeason(g) {
  const r = g.random();
  g.harvest = r < 0.4 ? 'great' : r < 0.8 ? 'good' : 'worms';
}
function endSeason(g) {
  for (const p of g.plots) {
    if (!p) continue;
    const before = p.value;
    p.value = Math.round(before * (1 + TREE[g.harvest]));
    p.change = p.value - before;
  }
  g.interest = Math.floor(g.bank * INTEREST);
  g.bank += g.interest;
  g.price += PRICE_RISE;
  g.season += 1;
}

// A surprise bill must be paid: first from the basket, then from the bank, then by picking a tree early.
function payBill(g, cost) {
  let sold = false;
  deposit(g, -Math.max(0, Math.min(g.bank, cost - g.basket)));
  while (g.basket < cost) {
    const i = g.plots.reduce((best, p, j) => p && p.value && (best < 0 || p.value < g.plots[best].value) ? j : best, -1);
    if (i < 0) break;
    harvest(g, i); sold = g.soldEarly = true;
  }
  earn(g, -cost);
  return sold;
}

if (typeof module !== 'undefined') module.exports = { SEED_COST, newGame, total, canBuild, earn, deposit, plant, harvest, startSeason, endSeason, payBill };
