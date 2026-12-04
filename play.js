// The adventure: keys, places, Penny with her umbrella, monsters and the boss.
// The village and its menus are in village.js, the drawing is in draw.js.
const TILE = 16, WIDE = 384, TALL = 216, GRAVITY = 960;
const byId = id => document.getElementById(id);
const card = byId('card'), pad = byId('pad');
const onPhone = navigator.maxTouchPoints > 0 && !matchMedia('(hover: hover)').matches;
const between = (low, value, high) => value < low ? low : value > high ? high : value;
const random = (from, to) => from + (to - from) * Math.random();

let game, place, penny;
let clock = 0, camera = 0, rise = 56, pause = 0, streak = 0, lastApple = 0, wobble = 0, curtain = null, dots = [], words = [], noteEnds = 0;

// ------------------------------------------------------------ keys and touch buttons
const ACTIONS = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['Space', 'ArrowUp', 'KeyW'], use: ['KeyE', 'ArrowDown', 'Enter'] };
const down = new Set(), asked = {};       // "asked" keeps the moment of the last press
const begin = action => { down.add(action); asked[action] = clock; Sound.start(); };
// True once for every press. A press stays valid for a moment, so jumping slightly too early works.
function wants(action) {
  if (!(clock - asked[action] < 0.13)) return false;
  delete asked[action];
  return true;
}
onkeydown = event => {
  Sound.start();
  if (card.open || event.ctrlKey || event.metaKey) return;
  if (event.code === 'KeyM') Sound.toggle();
  if (event.code === 'Escape' && !curtain) { event.preventDefault(); takeBreak(); }
  for (const action in ACTIONS) if (ACTIONS[action].includes(event.code)) { event.preventDefault(); if (!event.repeat) begin(action); }
};
onkeyup = event => { for (const action in ACTIONS) if (ACTIONS[action].includes(event.code)) down.delete(action); };
onblur = () => down.clear();
pad.addEventListener('pointerdown', event => { if (event.target.value) begin(event.target.value); });
for (const end of ['pointerup', 'pointercancel', 'pointerout']) pad.addEventListener(end, event => down.delete(event.target.value));

// ------------------------------------------------------------ places
// A place is a list of rectangles. "thin" ones can be jumped through from below.
function buildPlace(columns, plan) {
  place = { columns, width: columns * TILE, rects: [], apples: [], monsters: [], trampolines: [], tips: [], seeds: [], look: Math.min(game.season, 3) };
  const rect = (kind, x, y, w, h, extra) => { const r = { kind, x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE, ...extra }; place.rects.push(r); return r; };
  const monster = (kind, x, row, w, h, extra) => place.monsters.push({ kind, x: x * TILE + 8, y: row * TILE, start: x * TILE + 8, w, h, vx: 0, vy: 0, age: random(0, 3), ...extra });
  plan({
    g(x, w, row) { rect('ground', x, row, w, 17 - row); },
    p(x, w, row) { rect('plank', x, row, w, 0.5, { thin: true }); },
    thorn(x, w, row) { rect('thorn', x, row, w, 1); },
    gate(x) { place.gate = rect('gate', x, -10, 1, 24); },
    lift(x, row, w, dx, dy, seconds) { const r = rect('lift', x, row, w, 0.6, { thin: true, seconds, step: 0 }); r.from = [r.x, r.y]; r.way = [dx * TILE, dy * TILE]; },
    spring(x, row) { place.trampolines.push({ x: x * TILE + 8, y: row * TILE, used: -9 }); },
    c(x, row, count, arch) { for (let n = 0; n < count; n++) place.apples.push({ x: (x + n + 0.5) * TILE, y: (row + 0.5) * TILE - (arch ? 20 - 9 * Math.abs(n - (count - 1) / 2) : 0) }); },
    hint(x, words) { place.tips.push([x * TILE, words]); },
    bug(x, row) { monster('bug', x, row, 13, 10, { vx: -32 }); },
    bag(x, row) { monster('bag', x, row - 1, 14, 15); },
    fox(x, row) { monster('fox', x, row, 20, 26, { lives: 3, mood: 'watch', age: 0, safeUntil: 0 }); },
  });
  place.tips.sort((a, b) => b[0] - a[0]);
  place.picture = paintPlace(place, THEMES[place.look]);
  penny = { x: 40, y: 200, w: 10, h: 21, vx: 0, vy: 0, side: 1, stretch: 0, lastGround: 0, safeUntil: 0, dizzyUntil: 0, home: [40, 200] };
  camera = 0; rise = 56; dots = []; words = []; tell('');
}

function enterSeason() {
  startSeason(game);
  const level = LEVELS[game.season];
  buildPlace(level.w, level.make);
  place.exit = level.exit * TILE;
  if (game.season) tell(`${SEASONS[game.season]}! The sun is shining. Collect apples for the village.`, 4);
}

// ------------------------------------------------------------ moving and touching
const meets = (body, r) => body.x + body.w / 2 > r.x && body.x - body.w / 2 < r.x + r.w && body.y > r.y && body.y - body.h < r.y + r.h;
const bodyRect = b => ({ x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h });

function travel(body, dt) {
  const walls = place.rects.filter(r => r.kind !== 'thorn' && Math.abs(r.x + r.w / 2 - body.x) < r.w / 2 + 40);
  body.bumped = false; body.floor = null;
  body.x = between(body.w / 2, body.x + body.vx * dt, place.width - body.w / 2);
  for (const r of walls) if (!r.thin && meets(body, r)) {
    body.x = body.x < r.x + r.w / 2 ? r.x - body.w / 2 : r.x + r.w + body.w / 2;
    body.bumped = true;
  }
  const feet = body.y;
  body.y += body.vy * dt;
  for (const r of walls) {
    if (!meets(body, r)) continue;
    if (body.vy >= 0 && feet <= r.y + 3) { body.y = r.y; body.vy = 0; body.floor = r; }
    else if (body.vy < 0 && !r.thin) { body.y = r.y + r.h + body.h; body.vy = 0; }
  }
}
const groundAt = (x, y) => place.rects.some(r => r.kind === 'ground' && x > r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
const thornAt = (x, y) => place.rects.some(r => r.kind === 'thorn' && x > r.x - 4 && x < r.x + r.w + 4 && y > r.y + 4 && y <= r.y + r.h + 1);

function tell(message, seconds = 5) { byId('note').textContent = message; noteEnds = clock + seconds; }
const float = (word, x, y, color = '#fff', life = 1) => words.push({ word, x, y, color, life });
function sprinkle(x, y, count, color, power = 100) {
  while (count--) dots.push({ x, y, vx: random(-power, power), vy: random(-power * 1.3, power * 0.4), life: random(0.2, 0.6), color });
}
function spill(x, y, count) {   // loose apples can be collected again
  while (count--) place.apples.push({ x, y: y - 12, w: 6, h: 6, vx: random(-80, 80), vy: random(-250, -150), from: clock + 0.5, until: clock + 8 });
}

// ------------------------------------------------------------ Penny
function ouch(awayFrom, most = 3) {
  if (clock < penny.safeUntil) return;
  const lost = -earn(game, -(game.gear.includes('coat') ? 1 : most));
  if (lost) { spill(penny.x, penny.y, lost); float(`−${lost}`, penny.x, penny.y - 30, '#ffb3a8'); }
  penny.safeUntil = clock + 1.4; penny.dizzyUntil = clock + 0.25;
  penny.vx = penny.x < awayFrom ? -150 : 150; penny.vy = -200;
  wobble = 5; Sound.play('hurt');
}

function movePenny(dt) {
  const awake = clock > penny.dizzyUntil, way = awake ? down.has('right') - down.has('left') : 0;
  if (way) penny.side = way;
  penny.vx += (way * 130 - penny.vx) * Math.min(1, dt * (awake ? 11 : 2));
  penny.vy += GRAVITY * dt;
  const onGround = clock - penny.lastGround < 0.1;
  if (onGround) penny.jumpsLeft = 1;                     // one more jump in the air
  if (awake && (onGround || penny.jumpsLeft) && wants('jump')) {
    if (!onGround) penny.jumpsLeft = 0;
    penny.vy = game.gear.includes('boots') ? -415 : -372; penny.lastGround = -1; penny.cut = true; penny.stretch = 0.25;
    sprinkle(penny.x, penny.y, 5, '#fff', 40); Sound.play('jump');
  }
  if (penny.cut && penny.vy < -220 && !down.has('jump')) { penny.vy = -220; penny.cut = false; }   // a short press is a small jump
  penny.gliding = awake && penny.vy > 0 && down.has('jump');                                       // the umbrella opens
  penny.vy = Math.min(penny.vy, penny.gliding ? 68 : 400);

  const speed = penny.vy;
  travel(penny, dt);
  penny.stretch *= 1 - Math.min(1, dt * 10);
  if (penny.floor) {
    if (speed > 170) { penny.stretch = -0.22; sprinkle(penny.x, penny.y, 4, '#fff', 40); }
    penny.lastGround = clock;
    if (penny.floor.kind === 'lift') penny.x += penny.floor.step;
    if (penny.floor.kind === 'ground' && [-18, 18].every(d => groundAt(penny.x + d, penny.y + 1) && !thornAt(penny.x + d, penny.y))) penny.home = [penny.x, penny.y];
  }
  for (const t of place.trampolines) if (speed >= 0 && Math.abs(penny.x - t.x) < 13 && Math.abs(penny.y - t.y + 4) < 7) { penny.vy = -545; penny.cut = false; penny.stretch = 0.35; t.used = clock; Sound.play('jump'); }
  if (thornAt(penny.x, penny.y)) ouch(penny.x + penny.side);
  if (penny.y > 310) { [penny.x, penny.y] = penny.home; penny.safeUntil = 0; ouch(penny.x + 1, 1); penny.vx = 0; }
  if (penny.x > place.exit && !place.over) leave();
}

// ------------------------------------------------------------ monsters
const TREATS = { hat: 'a party hat', glasses: 'cool sunglasses', cape: 'a hero cape' };

const MOVES = {
  bug(m, dt) {
    travel(m, dt);
    const front = m.x + Math.sign(m.vx) * 9;
    if (m.bumped || !groundAt(front, m.y + 1) || thornAt(front, m.y)) { m.vx = -m.vx; m.x += Math.sign(m.vx) * 2; }
  },
  bag(m, dt) {
    const gap = penny.x - m.x;
    if (Math.abs(gap) < 130 && Math.abs(gap) > 2) m.x = between(m.start - 70, m.x + Math.sign(gap) * 30 * dt, m.start + 70);
    m.y += Math.cos(m.age * 3) * 14 * dt;
  },
  // Mr. Fox watches, hops closer, throws seeds and then rests. Resting is the time to jump on him.
  fox(m, dt) {
    m.vy += GRAVITY * dt; travel(m, dt); m.x = between(74 * TILE, m.x, 94 * TILE);
    if (m.floor) m.vx = 0;
    const next = (mood, after) => { if (m.age > after) { m.mood = mood; m.age = 0; return true; } };
    if (m.mood === 'watch') { if (Math.abs(penny.x - m.x) > 230) m.age = 0; if (next('hop', 0.9)) { m.vy = -300; m.vx = between(-95, penny.x - m.x, 95); tell('Mr. Fox: “Triple your apples! Trust me! Only today!”', 2.5); } }
    else if (m.mood === 'hop') { if (m.floor && next('throw', 0.2)) { m.ammo = 3; wobble = 3; } }
    else if (m.mood === 'throw') { if (!m.ammo) next('rest', 0.3); else if (next('throw', 0.4)) { m.ammo--; place.seeds.push({ x: m.x, y: m.y - 18, w: 6, h: 6, vx: (penny.x - m.x) * 0.8 + random(-30, 30), vy: -260 }); Sound.play('plant'); } }
    else next('watch', 2.2);
  },
};
const COLORS = { bug: '#6cc04a', bag: '#ff6fa5', fox: '#f4913a' };

function meetMonster(m) {
  if (clock < m.safeUntil || !meets(penny, bodyRect(m))) return;
  if (penny.vy > 10 && penny.y < m.y - m.h / 3) {       // Penny landed on top
    penny.vy = -280; penny.cut = false; pause = 0.05; wobble = 3;
    sprinkle(m.x, m.y - m.h / 2, 14, COLORS[m.kind]); Sound.play('stomp');
    if (m.kind === 'fox') return beatFox(m);
    m.gone = true;
    if (m.kind === 'bug') spill(m.x, m.y, 1); else float('No, thank you!', m.x, m.y - 18, '#fff', 1.4);
    return;
  }
  const treat = m.kind === 'bag' && Object.keys(TREATS).find(t => !game.bought.includes(t));
  if (!treat || game.basket < 8) return ouch(m.x);
  if (clock < penny.safeUntil) return;
  spend(game, 8); game.bought.push(treat); m.gone = true; penny.safeUntil = clock + 1;
  float('−8', penny.x, penny.y - 30, '#ffb3a8'); Sound.play('apple');
  tell(`Oops, you bought ${TREATS[treat]} for 8 apples! Did you need it, or just want it?`);
}

function beatFox(m) {
  m.lives--; m.safeUntil = clock + 1.2; m.mood = 'watch'; m.age = 0;
  if (m.lives) return float(m.lives === 2 ? 'Two more!' : 'One more!', m.x, m.y - 34);
  m.gone = true; place.seeds = []; wobble = 9;
  place.rects = place.rects.filter(r => r !== place.gate); place.gate = null;
  sprinkle(m.x, m.y - 14, 50, '#f9c440', 180); spill(m.x, m.y, 15); Sound.play('win');
  tell('You did it! If it sounds too good to be true, it usually is.');
}

function gotApple(apple) {
  earn(game, 1); Sound.play('apple');
  streak = clock - lastApple < 1.2 ? streak + 1 : 1; lastApple = clock;
  for (const color of ['#ff5d5d', '#ffd84a', '#ffffff']) sprinkle(apple.x, apple.y, 3, color, 80);
  if (streak % 5 === 0) { float(`${streak} in a row!`, penny.x, penny.y - 34, '#ffe27a'); sprinkle(penny.x, penny.y - 12, 24, '#ffd84a', 150); }
}

// ------------------------------------------------------------ one moment of the game
function moment(dt) {
  clock += dt;
  for (const r of place.rects) if (r.kind === 'lift') {
    const swing = 0.5 - 0.5 * Math.cos(clock * 2 * Math.PI / r.seconds), x = r.from[0] + r.way[0] * swing;
    r.step = x - r.x; r.x = x; r.y = r.from[1] + r.way[1] * swing;
  }
  movePenny(dt);
  if (curtain) return;
  for (const m of place.monsters) { m.age += dt; MOVES[m.kind](m, dt); meetMonster(m); }
  for (const apple of place.apples) {
    if (apple.until) { apple.vy += 700 * dt; travel(apple, dt); if (apple.floor) apple.vx = 0; apple.gone = clock > apple.until; }
    const dx = penny.x - apple.x, dy = penny.y - 11 - apple.y, way = Math.hypot(dx, dy);
    if (clock < apple.from) continue;
    if (game.gear.includes('magnet') && way < 62) { apple.x += dx / way * 210 * dt; apple.y += dy / way * 210 * dt; }
    if (way < 16) { apple.gone = true; gotApple(apple); }
  }
  for (const seed of place.seeds) {
    seed.vy += 500 * dt; seed.x += seed.vx * dt; seed.y += seed.vy * dt;
    if (meets(penny, bodyRect(seed))) { ouch(seed.x); seed.gone = true; }
    if (seed.y > 224) { sprinkle(seed.x, 224, 6, '#8456b8'); seed.gone = true; }
  }
  for (const list of ['monsters', 'apples', 'seeds']) place[list] = place[list].filter(thing => !thing.gone);
  if (place.tips.length && penny.x > place.tips.at(-1)[0]) tell(place.tips.pop()[1], 6);
  if (place.village) lookAround(dt);
  for (const d of dots) { d.life -= dt; d.vy += 300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
  for (const w of words) { w.life -= dt; w.y -= 16 * dt; }
  dots = dots.filter(d => d.life > 0); words = words.filter(w => w.life > 0);
  if (clock > noteEnds) byId('note').textContent = '';
  wobble = Math.max(0, wobble - 20 * dt);
  camera += (between(0, penny.x - 150 - (penny.side < 0 ? 70 : 0), place.width - WIDE) - camera) * Math.min(1, dt * 5);
  rise += (between(0, penny.y - 130, 56) - rise) * Math.min(1, dt * 5);
}

// A curtain closes, the place changes, the curtain opens.
function change(action) { if (!curtain) { curtain = { part: 0, action }; tell(''); } }
function leave() {
  if (!place.village) change(() => { endSeason(game); enterVillage(); });
  else if (game.season < 4) change(enterSeason);
  else finish();
}
