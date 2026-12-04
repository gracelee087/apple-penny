// Draws one picture of the game, about 60 times per second.
const paper = byId('pixels').getContext('2d'), letters = byId('letters').getContext('2d');
const fill = boxOn(paper);

function write(words, x, y, size, color = '#fff') {   // the upper canvas is sharper than the game picture
  const zoom = 1440 / WIDE;
  Object.assign(letters, { font: `${size * zoom}px Jersey`, textAlign: 'center', lineWidth: size, strokeStyle: INK, fillStyle: color, lineJoin: 'round' });
  letters.strokeText(words, x * zoom, (y - rise) * zoom); letters.fillText(words, x * zoom, (y - rise) * zoom);
}

// The bank is an open storehouse: every apple you save is lying there.
function storehouse(x) {
  fill(x - 63, 118, 126, 90, INK); fill(x - 61, 120, 122, 88, '#3f78c9'); fill(x - 61, 120, 122, 5, '#7fb2f0');
  for (let row = 0; row < 30; row++) fill(x - 72 + row * 1.6, 119 - row, 144 - row * 3.2, 1, row % 7 ? '#ffd45e' : INK);
  fill(x - 53, 142, 106, 66, INK); fill(x - 51, 144, 102, 64, '#5b3a4e');
  for (let n = 0; n < 5; n++) fill(x - 51, 155 + n * 12, 102, 1, '#744b62');
  for (let n = 0; n < Math.min(game.bank, 77); n++) { const row = Math.floor(n / 11); put(paper, 'apple', x - 46 + (n % 11) * 9 + (row % 2) * 2, 209 - row * 8); }
  fill(x - 27, 122, 54, 17, INK); fill(x - 25, 124, 50, 13, '#fff3d1');
}

function house(x, wall, roof) {
  fill(x - 43, 136, 86, 72, INK); fill(x - 41, 138, 82, 70, wall); fill(x - 41, 200, 82, 8, '#b9a58a');
  for (let row = 0; row < 26; row++) fill(x - 51 + row * 1.5, 138 - row, 102 - row * 3, 1, row % 6 ? roof : INK);
  fill(x - 13, 170, 26, 38, INK); fill(x - 11, 172, 22, 36, '#8a4b2c'); fill(x + 6, 190, 2, 3, '#f9c440');
  for (const side of [-34, 20]) { fill(x + side, 170, 14, 15, INK); fill(x + side + 2, 172, 10, 11, '#ffe9a0'); fill(x + side + 6, 172, 2, 11, INK); }
  fill(x - 30, 145, 60, 18, INK); fill(x - 28, 147, 56, 14, '#fff3d1');
}

function drawVillage(theme) {
  storehouse(BANK_X); house(SHOP_X, '#f2b8a0', '#e04a3f');
  for (let n = 0; n < 8; n++) fill(SHOP_X - 40 + n * 10, 164, 10, 5, n % 2 ? '#fffaf0' : '#e04a3f');
  for (let x = 372; x < 552; x += 12) { fill(x, 190, 4, 18, INK); fill(x + 1, 191, 2, 17, '#fff3d1'); }
  fill(372, 195, 172, 3, '#fff3d1');
  drawTreehouse(paper, TREE_X, 208, total(game) / game.price, theme);
}

function drawPatches() {
  game.plots.forEach((plot, n) => {
    const x = patchX(n);
    fill(x - 17, 206, 34, 8, INK); fill(x - 16, 207, 32, 6, '#6b3f2a'); fill(x - 14, 208, 28, 1, '#8b5638');
    if (plot) appleTree(paper, x, 208, Math.min(19, 7 + plot.value * 0.35), plot.value / 3, THEMES[place.look]);
  });
}

const DRAW = {
  bug(m) { for (const leg of [-5, 0, 4]) fill(m.x + leg, m.y - 3 + (Math.floor(m.age * 10 + leg) & 1), 2, 3, INK); put(paper, 'bug', m.x, m.y - 1, { flip: m.vx < 0 }); },
  bag(m) { put(paper, 'bag', m.x, m.y, { sy: 1 + Math.sin(m.age * 6) * 0.06 }); },
  fox(m) {
    const resting = m.mood === 'rest';
    put(paper, 'fox', m.x, m.y, { sy: (m.floor ? (resting ? 0.9 : 1) : 1.12) + Math.sin(m.age * 8) * 0.03 });
    if (resting) for (const star of [0, 2.1, 4.2]) fill(m.x + Math.cos(clock * 5 + star) * 15, m.y - 32 + Math.sin(clock * 5 + star) * 4, 3, 3, '#ffe27a');
  },
};

function drawAll() {
  const theme = THEMES[place.look], left = Math.round(camera + random(-wobble, wobble) / 2), floor = place.village ? 208 : 224;
  drawSky(paper, theme, camera, clock);
  paper.save(); paper.translate(-left, -Math.round(rise));
  if (place.village) drawVillage(theme);
  paper.drawImage(place.picture, 0, 0);
  if (place.village) drawPatches();
  if (place.gate) for (let y = 0; y < 224; y += 16) { fill(place.gate.x, y, 16, 16, INK); fill(place.gate.x + 2, y + 1, 12, 14, '#8456b8'); fill(place.gate.x + 5, y + 4, 6, 8, '#5b3688'); }
  put(paper, 'sign', place.exit + 1, floor + 1);
  for (const t of place.trampolines) { const low = clock - t.used > 0.3 ? 4 : 0; fill(t.x - 11, t.y - 12 + low, 22, 7, INK); fill(t.x - 10, t.y - 11 + low, 20, 5, '#ff6fa5'); fill(t.x - 5, t.y - 5 + low, 10, 5 - low, '#8f7a68'); }
  for (const r of place.rects) if (r.kind === 'lift') { fill(r.x, r.y, r.w, 10, INK); fill(r.x + 1, r.y + 1, r.w - 2, 8, '#f9c440'); fill(r.x + 1, r.y + 6, r.w - 2, 3, '#d99420'); }
  for (const apple of place.apples) glow(paper, apple.x, apple.y, 15 + Math.sin(clock * 4 + apple.x) * 2, '#ff8a5c');
  for (const apple of place.apples) if (!(apple.until - clock < 2 && clock * 10 & 1)) put(paper, 'apple', apple.x, apple.y + 6 + (apple.until ? 0 : Math.sin(clock * 4 + apple.x / 18) * 2.5));
  for (const seed of place.seeds) put(paper, 'seed', seed.x, seed.y);
  for (const m of place.monsters) if (!(clock < m.safeUntil && clock * 16 & 1)) DRAW[m.kind](m);
  if (!place.title && !(clock < penny.safeUntil && clock * 16 & 1)) drawPenny(paper, penny, clock, game.bought);
  for (const d of dots) fill(d.x, d.y, 2, 2, d.color);
  paper.restore();
  drawAir(paper, theme, camera, clock);

  letters.clearRect(0, 0, 1440, 810);
  byId('hud').hidden = place.title || !!curtain;
  byId('hud').style.visibility = byId('hud').hidden ? 'hidden' : '';
  if (curtain) {   // striped curtain in the colours of the season
    const closed = 1 - Math.abs(1 - curtain.part);
    for (let n = 0; n < 12; n++) fill(n * 32, n % 2 ? TALL - TALL * closed : 0, 32, TALL * closed + 1, n % 2 ? theme.grass : theme.light);
  } else if (!place.title) {
    if (place.village) {
      write('BANK', BANK_X - left, 135, 14, '#fff3d1'); write('SHOP', SHOP_X - left, 159, 14, '#fff3d1'); write('APPLE TREES', patchX(1.5) - left, 158, 14, '#fff3d1');
      game.plots.forEach((plot, n) => plot && plot.value && write(plot.value, patchX(n) - left, 227, 14));
      if (place.offer && !card.open) write(place.offer, between(80, penny.x - left, WIDE - 80), penny.y - 34, 16, '#ffe27a');
    }
    for (const w of words) write(w.word, w.x - left, w.y, 16, w.color);
    byId('purse').innerHTML = `<b>Basket ${game.basket}</b><b>Bank ${game.bank}</b><b>Trees ${total(game) - game.basket - game.bank}</b>`;
    byId('goal').textContent = `Treehouse ${total(game)} / ${game.price}`;
  }
}

let before = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - before) / 1000), parts = Math.ceil(dt / 0.007);
  before = now;
  if (curtain) {
    const half = curtain.part < 1;
    curtain.part += dt * 2.2;
    if (half && curtain.part >= 1) curtain.action();
    if (curtain.part >= 2) curtain = null;
  } else if (card.open) clock += dt;
  else if (pause > 0) pause -= dt;
  else for (let n = 0; n < parts && !curtain && !card.open; n++) moment(dt / parts);
  drawAll();
  requestAnimationFrame(tick);
}

document.fonts.load('20px Jersey').finally(() => { begin('none'); welcome(); requestAnimationFrame(tick); });
