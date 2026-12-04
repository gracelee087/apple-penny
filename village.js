// The village: bank, shop, apple trees and treehouse. Here the player decides what to do with the apples.
const BANK_X = 135, SHOP_X = 275, TREE_X = 650, patchX = n => 400 + n * 40;

function enterVillage() {
  buildPlace(54, build => build.g(0, 54, 13));
  place.village = true; place.exit = 815; place.arriving = 0.7;   // a short look at the village before the season report
}

// ------------------------------------------------------------ menus
// Shows a card and waits. The answer is the value of the button that closed it.
function ask(html) {
  const opened = Date.now();
  card.innerHTML = `<form method="dialog">${html}</form>`;
  card.firstChild.onsubmit = event => { if (Date.now() - opened < 250) event.preventDefault(); };   // a jump must not press a button by accident
  for (const icon of card.querySelectorAll('canvas')) put(icon.getContext('2d'), icon.id, 7, 14);
  card.returnValue = ''; down.clear(); pad.hidden = true; card.showModal();
  return new Promise(answer => { card.onclose = () => { pad.hidden = !onPhone; answer(card.returnValue); }; });
}
const ware = (id, title, about, off) => `<button value="${id}" ${off ? 'disabled' : ''}><canvas id="${id}" width="14" height="14"></canvas><span><b>${title}</b>${about}</span></button>`;
const takeBreak = () => ask('<h2>Time for a break</h2><p>Press M while playing to turn the sound on or off.</p><button class="main">Keep playing</button>');

// ------------------------------------------------------------ walking around
// Every spot: where it is, what the player can do there, and the action.
function spots() {
  const list = [[BANK_X, 'go to the bank', bank], [SHOP_X, 'go to the shop', shop]];
  if (canBuild(game)) list.push([TREE_X, 'build the treehouse!', finish]);
  game.plots.forEach((plot, n) => {
    if (plot) list.push([patchX(n), plot.value ? `pick ${plot.value} apples` : 'clear away', () => pick(n)]);
    else if (game.season < 4) list.push([patchX(n), `plant a tree for ${SEED_COST}`, () => sow(n)]);
  });
  return list;
}
function lookAround(dt) {
  if (place.over) {
    place.offer = '';
    if (canBuild(game) && Math.random() < dt * 6) sprinkle(camera + random(40, 340), rise + random(25, 110), 45, ['#ffd84a', '#ff5d8f', '#7df5c0', '#8fc8ff'][Math.floor(random(0, 4))], 130);
    return;
  }
  if (place.arriving > 0) { place.arriving -= dt; if (place.arriving <= 0 && game.season) return report(); }
  const here = spots().find(([x], n) => Math.abs(penny.x - x) < (n < 2 || x === TREE_X ? 30 : 17));
  place.offer = here ? `${onPhone ? 'USE' : 'E'}: ${here[1]}` : '';
  if (wants('use') && here) here[2]();
}

async function bank() {
  for (let amount = 1; amount;) {
    const { basket, bank: kept } = game, choice = (n, label) => `<button value="${n}" ${!n || -n > kept || n > basket ? 'disabled' : ''}>${label}</button>`;
    amount = +await ask(`<h2>Apple bank</h2><p>In your basket: ${basket}. In the bank: ${kept}.</p>
      <p>Every season you get 1 extra apple for every 3 apples you keep here. That is called interest.</p>
      ${choice(5, 'Put in 5')}${choice(basket, 'Put in all')}${choice(-5, 'Take out 5')}${choice(-kept, 'Take out all')}<p></p><button class="main" value="">Bye!</button>`);
    if (amount) { deposit(game, amount); Sound.play('apple'); }
  }
}

async function shop() {
  for (let item = 'look'; item;) {
    const wares = Object.keys(SHOP).map(id => ware(id, `${SHOP[id].name}: ${SHOP[id].cost}`, owns(game, id) ? 'You have it!' : SHOP[id].about, owns(game, id) || game.basket < SHOP[id].cost));
    item = await ask(`<h2>Village shop</h2><p>You have ${game.basket} apples in your basket. Is it worth it?</p><div class="shelf">${wares.join('')}</div><button class="main" value="">Bye!</button>`);
    if (item && buy(game, item)) Sound.play('plant');
  }
}

function sow(n) {
  if (!plant(game, n)) return tell(`A new tree costs ${SEED_COST} apples. Your basket is too empty.`);
  sprinkle(patchX(n), 205, 14, '#a5683f'); Sound.play('plant');
}
function pick(n) { float(`+${harvest(game, n)}`, patchX(n), 178); sprinkle(patchX(n), 200, 12, '#f9c440'); Sound.play('apple'); }

// ------------------------------------------------------------ the end of a season
const HARVEST = { great: 'A great harvest! Apple trees doubled their apples.', good: 'A good harvest. Apple trees grew a little.', worms: 'Oh no, worms! Apple trees lost half of their apples.' };
// Penny asks about something that just happened: question, answers, number of the right one, explanation.
const THINK = [
  ['The treehouse got more expensive. What happens if all our apples just wait in the basket?', ['They can buy less and less', 'They grow by themselves', 'Nothing changes'], 0, 'Right! When prices rise, the same apples buy less. That is called inflation. So let us use the village!'],
  ['We have apples. What is a clever plan?', ['Put everything into trees', 'Spend it all today', 'Split them: some to save, some to plant, some to spend'], 2, 'Right! Then one bad season does not spoil everything, and there is still something for fun.'],
  ['Mr. Fox promises to triple our apples for sure. What do we do?', ['Give him everything, fast', 'Stop and ask a grown-up', 'Tell all our friends to join'], 1, 'Right! Nobody can promise that. Let us go and tell Mr. Fox!'],
];

async function report() {
  const n = game.season - 1, think = THINK[n], kept = game.bank;
  game.plots.forEach((p, i) => p && p.change && float(`${p.change > 0 ? '+' : '−'}${Math.abs(p.change)}`, patchX(i), 178, p.change > 0 ? '#fff' : '#ffb3a8', 3));
  let bill = '';
  if (n === 1) {
    const sold = payBill(game, 10);
    bill = `<p>Oh no, the wind blew our fence down! The repair costs 10 apples. ${sold ? 'We had to pick a plant early to pay for it.' : game.bank < kept ? 'Luckily we had savings in the bank.' : 'Luckily we had apples in the basket.'}</p>`;
  }
  await ask(`<h2>${SEASONS[n]} is over</h2><p>${HARVEST[game.harvest]}</p>${game.interest ? `<p>The bank gave you <b>${game.interest}</b> extra apples.</p>` : ''}${bill}
    <p>The treehouse now costs <b>${game.price}</b> apples. You have <b>${total(game)}</b> in total.</p><button class="main">${think ? 'Think with Penny' : 'To the village'}</button>`);
  if (think) {
    const done = ask(`<h2>Penny wonders…</h2><p>${think[0]}</p>${think[1].map(answer => `<button type="button">${answer}</button>`).join('')}<p id="reply"></p><button class="main" id="on" hidden>To the village</button>`);
    [...card.querySelectorAll('[type=button]')].forEach((button, n) => button.onclick = () => {
      byId('reply').textContent = n === think[2] ? think[3] : 'Hmm, think about it once more.';
      if (n === think[2]) { button.className = 'main'; byId('on').hidden = false; byId('on').focus(); Sound.play('apple'); }
    });
    await done;
  }
  tell(canBuild(game) ? 'We have enough apples! Walk to the tree.' : n > 2 ? 'Follow the sign to see how the year went.' : 'Save at the bank, buy at the shop or plant a tree. You decide! Then follow the sign.', 7);
}

function lessons() {
  const { planted, bought, gear, saved, soldEarly } = game, out = [];
  if (saved) out.push('You used the bank. Savings grow slowly, but they keep growing.');
  if (planted) out.push('You planted trees. They can win more than the bank, but they can also lose. That is investing.');
  if (planted && saved) out.push('You split your apples, so one bad season hurt less.');
  if (!saved && !planted) out.push('Your apples stayed in the basket, and the price ran away from them.');
  if (gear.length) out.push('You bought things that helped you on the way. Spending can be clever, too.');
  if (soldEarly) out.push('A surprise bill came when you had no spare apples. Savings help with that.');
  if (bought.length) out.push(`You got ${bought.map(b => TREATS[b]).join(', ')}. Was it worth it?`);
  return out;
}

async function finish() {
  const mine = total(game), ok = canBuild(game);
  if (place.over) return;
  place.over = true;
  if (ok) { Sound.play('win'); await new Promise(done => setTimeout(done, 3000)); }   // time for fireworks
  const heap = (label, n) => `<div class="heap"><span>${label}: ${n}</span>${'<i></i>'.repeat(Math.round(n / 10))}</div>`;
  await ask(`<h2>${ok ? 'You built the treehouse!' : `${game.price - mine} apples short. Try another plan!`}</h2>
    ${heap('Your apples', mine)}${heap('With only a basket', game.basketOnly)}${heap('Treehouse price', game.price)}
    <p>One square is 10 apples. Basket ${game.basket}, bank ${game.bank}, trees ${mine - game.basket - game.bank}. You spent ${game.spent}.</p>
    <ul>${lessons().map(t => `<li>${t}</li>`).join('')}</ul><button class="main">Play again</button>`);
  welcome();
}

async function welcome() {
  game = newGame(); enterVillage(); place.title = true;
  while (await ask(`<h1>Apple Penny</h1><p>In Penny’s village, apples are money. Penny dreams of a treehouse! Run, glide and collect apples through four seasons. Then decide in the village: save, plant or spend them?</p>
    <p>${onPhone ? 'Use the buttons on the screen. Hold your phone sideways.' : 'Move: arrow keys. Jump: SPACE, twice for a double jump, hold it to glide. Use: E.'}</p>
    <button class="main" value="">Play</button><button value="adults">For parents and teachers</button>`))
    await ask(`<h2>What children practise</h2><table>
      <tr><td>Bank</td><td>Saving and interest</td></tr><tr><td>Apple trees</td><td>Investing, risk, and not putting everything in one place</td></tr>
      <tr><td>Shop and SALE monsters</td><td>Needs, wants and useful spending</td></tr><tr><td>The rising treehouse price</td><td>Inflation</td></tr><tr><td>Mr. Fox</td><td>Offers that are too good to be true</td></tr></table>
      <p>Talk about it: How did you split your apples? What would you change next year?</p>
      <p>Apples grow much faster here than in real life. This is a game, not financial advice. No account, no ads, no real money.</p><button class="main">Back</button>`);
  change(enterSeason);
}
