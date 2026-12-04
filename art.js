// All pictures are drawn by code. In a sprite, each letter is one pixel.
const INK = '#2b1a2f';
const PIXELS = { k: INK, w: '#fffaf0', s: '#f4c095', S: '#d9936b', h: '#8a4b2c', H: '#6a3520', c: '#f08a80', y: '#f9c440', Y: '#d99420', b: '#3f78c9', B: '#2c5699',
  g: '#6cc04a', G: '#3d8a38', r: '#e04a3f', R: '#a82b3a', o: '#f4913a', O: '#c9621a', p: '#ff6fa5', P: '#c93d78', v: '#8456b8', V: '#5b3688', n: '#f0d9b0', d: '#8f7a68' };

const SPRITES = {
  penny: ['...hhhhhhh....', '..hhhhhhhhh...', '.hhhhhhhhhhh..', '.hhhhhhsssshh.', '.Hhhhhssssss..', 'HHhhhsskssks..', 'HHhhhsskssks..', 'HH.hhscssssc..', 'Hp..hssssks...',
    '....yyssyy....', '...yyyyyyyy...', '...yybyybyy...', '...sbbbbbbs...', '....bbbbbb....', '....bBbbBb....'],
  bug: ['....GGGGGG....', '..GGggggggGG..', '.GggGgggGgggG.', '.gggggggggwwwg', 'GggGgggGggwkkG', 'GgggggggggwkkG', '.GGGGGGGGGGGG.'],
  bag: ['....kkkkkk....', '...k......k...', '.pppppppppppp.', '.pPppppppppPp.', '.ppwwwppwwwpp.', '.ppwkkppwkkpp.', '.ppwkkppwkkpp.', '.pppppppppppp.', '.ppkkkkkkkkpp.', '.ppkwkwkwkkpp.', '.pppkkkkkkppp.', '.PPPPPPPPPPPP.'],
  seed: ['..vvv..', '.vyyyv.', 'vyvvvyv', 'vvvvyvv', 'vvvyvvV', '.vvvvV.', '..vyV..'],
  apple: ['....H.gg.', '....Hgg..', '.rrrrrrr.', 'rrwrrrrrR', 'rwwrrrrrR', 'rrrrrrrrR', 'rrrrrrrRR', '.rrrrrRR.', '..rr.RR..'],
  boots: ['..rrr.....', '..rrr.....', '..rrr.....', '..rrrrr...', '..rrrrrrr.', '..kkkkkkk.'],
  magnet: ['.ww....ww.', '.ww....ww.', '.rr....rr.', '.rr....rr.', '.rrr..rrr.', '..rrrrrr..', '...rrrr...'],
  coat: ['..bb..bb..', '.bbbbbbbb.', 'bbbbyybbbb', 'b.bbyybb.b', 'b.bbyybb.b', '..bbbbbb..', '..bbbbbb..'],
  umbrella: ['.........rr.........', '.....rrwwwwwwrr.....', '...rrrrwwwwwwrrrr...', '..rrrrrwwwwwwrrrrr..', '.rrrrrwwwwwwwwrrrrr.', 'rr..rrr.wwww.rrr..rr'],
  sign: ['nnnnnnnnnnnnnnnnnnnnnnnn', 'nooooooooooooooooooooooO', 'noooooooooooookkoooooooO', 'noooookkkkkkkkkkkooooooO', 'noooookkkkkkkkkkkkoooooO', 'noooookkkkkkkkkkkooooooO', 'noooooooooooookkoooooooO', 'nooooooooooooooooooooooO', 'OOOOOOOOOOOOOOOOOOOOOOOO'].concat(Array(20).fill('...........HH...........')),
  hat: ['....y....', '...vvv...', '...ppp...', '..vvvvv..', '..ppppp..'], glasses: ['kkkkkkk', 'kkk.kkk'], cape: ['rrrr....', 'rrrrr...', 'rrrrrr..', 'rrrrrrr.', 'RrRrRrR.'],
};
// Mr. Fox is symmetrical, so only his left half is written down.
SPRITES.fox = ['......VVVVVV', '......VVVVVV', '......VVVVVV', '......yyyyyy', '...VVVVVVVVV', '.oo.oooooooo', 'ooooOooooooo', 'oRoooooooooo', '.ooowwwooooo', '.ooowkkooooo', '.ooowkkooooo', '.wwooooooooo', '..wwwwwooook', '...wwwwwwwkk', '....wwwkwwwk', '.....wwwkkkk',
  '....vvvvvvwr', '...vvvvvvvrr', '..vvvvvvvvvv', '..vvVvvvvvyv', '..ooVvvvvvvv', '.....vvvvvyv', '.....vvvvvvv', '.....HHH....', '....HHHH....'].map(half => half + [...half].reverse().join(''));

// Turns letters into a picture with a dark edge. Every picture is made only once.
const album = new Map();
function sprite(name) {
  if (!album.has(name)) {
    const rows = SPRITES[name], tall = rows.length, wide = rows[0].length, page = document.createElement('canvas'), pen = page.getContext('2d');
    page.width = wide + 2; page.height = tall + 2;
    const letter = (x, y) => (rows[y] && rows[y][x] && rows[y][x] !== '.' ? rows[y][x] : '');
    for (let y = -1; y <= tall; y++) for (let x = -1; x <= wide; x++) {
      const color = letter(x, y) ? PIXELS[letter(x, y)] : letter(x - 1, y) || letter(x + 1, y) || letter(x, y - 1) || letter(x, y + 1) ? INK : '';
      if (color) { pen.fillStyle = color; pen.fillRect(x + 1, y + 1, 1, 1); }
    }
    album.set(name, page);
  }
  return album.get(name);
}
// x is the middle and y is the bottom of the picture.
function put(c, name, x, y, { flip = false, sx = 1, sy = 1 } = {}) {
  const s = sprite(name);
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(flip ? -sx : sx, sy); c.drawImage(s, -Math.floor(s.width / 2), -s.height); c.restore();
}

const THEMES = [   // spring morning, summer day, autumn sunset, winter night
  { sky: ['#4f7fe8', '#c79bf0', '#ffd0dc', '#fff0c2'], far: '#b99be0', mid: '#8fb7d8', near: '#66c28a', grass: '#4fbf5a', light: '#a6f06d', dirt: '#a9603f', dark: '#864631', leaf: '#ff86bd', leaf2: '#ffc1e0', air: '#ffd3e8', sun: '#fff2b0' },
  { sky: ['#0b6fe0', '#27a9f5', '#7fe3f5', '#e3fff0'], far: '#5fb4dc', mid: '#4cc0a6', near: '#2fa35f', grass: '#2fae4a', light: '#a2ec4b', dirt: '#b5713b', dark: '#8f532c', leaf: '#1f9150', leaf2: '#5fce62', air: '#fff7a8', sun: '#fff27a' },
  { sky: ['#45246f', '#b43c78', '#f9745a', '#ffd071'], far: '#8d4183', mid: '#a94a62', near: '#b8603c', grass: '#d08b2c', light: '#ffc94d', dirt: '#83432f', dark: '#653023', leaf: '#e8452c', leaf2: '#ff9a3c', air: '#ffb347', sun: '#ffe08a' },
  { sky: ['#0a1440', '#1d3278', '#3f6ab8', '#9fd6ee'], far: '#33529a', mid: '#5279b8', near: '#8db3da', grass: '#dcecf9', light: '#ffffff', dirt: '#645b94', dark: '#4c4477', leaf: '#b9d9f0', leaf2: '#ffffff', air: '#ffffff', sun: '#f4f7ff', night: true },
];
// Looks random, but gives the same answer every time.
const noise = n => { let h = Math.imul(Math.round(n * 1000) + 77, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32; };
const boxOn = c => (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
function disc(c, cx, cy, r, color) {
  c.fillStyle = color;
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y)); c.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); }
}

// Soft light around things. The picture of each light is made only once.
const lights = new Map();
function glow(c, x, y, size, color, strength = 0.5) {
  if (!lights.has(color)) {
    const page = document.createElement('canvas'), pen = page.getContext('2d'); page.width = page.height = 64;
    const soft = pen.createRadialGradient(32, 32, 0, 32, 32, 32); soft.addColorStop(0, color); soft.addColorStop(1, color + '00');
    pen.fillStyle = soft; pen.fillRect(0, 0, 64, 64); lights.set(color, page);
  }
  c.globalAlpha = strength; c.drawImage(lights.get(color), x - size, y - size, size * 2, size * 2); c.globalAlpha = 1;
}

function appleTree(c, x, y, r, apples, t) {
  const box = boxOn(c), top = y - 12 - r; r = Math.round(r);
  box(x - 3, top, 7, y - top, INK); box(x - 2, top, 5, y - top, '#8a5636');
  disc(c, x, top, r + 1, INK); disc(c, x, top, r, t.leaf); disc(c, x - r * 0.25, top - r * 0.3, Math.round(r * 0.6), t.leaf2);
  for (let n = 0; n < Math.min(apples, 12); n++) { const a = n * 2.4, d = r * (0.25 + 0.06 * n); box(x + Math.cos(a) * d - 1, top + Math.sin(a) * d - 1, 4, 4, INK); box(x + Math.cos(a) * d, top + Math.sin(a) * d, 2, 2, '#ff4d42'); }
}

function drawSky(c, t, cam, time) {
  const box = boxOn(c), sky = c.createLinearGradient(0, 0, 0, 175);
  t.sky.forEach((color, n) => sky.addColorStop(n / 3, color));
  c.fillStyle = sky; c.fillRect(0, 0, 384, 216);
  if (t.night) {
    for (let n = 0; n < 60; n++) box(noise(n) * 384, noise(n + 99) * 110, 1, 1, Math.sin(time * 2 + n) > 0 ? '#ffffff' : '#8fb0ea');
    for (let x = 0; x < 384; x += 3) for (const [color, high, pace] of [['#5dffb0', 34, 0.5], ['#a97bff', 52, 0.35]]) {   // northern lights
      c.globalAlpha = 0.16 + 0.1 * Math.sin(x / 19 + time * pace * 3); box(x, high + Math.sin(x / 47 + time * pace) * 15, 3, 34 + Math.sin(x / 11) * 8, color);
    }
    c.globalAlpha = 1;
  }
  const sunX = 296 - cam * 0.01, sunY = 48;
  glow(c, sunX, sunY, 95, t.sun, 0.75);
  c.save(); c.translate(sunX, sunY); c.rotate(time * 0.06); c.fillStyle = t.sun; c.globalAlpha = t.night ? 0.05 : 0.16;
  for (let n = 0; n < 10; n++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(480, -35); c.lineTo(480, 35); c.fill(); }
  c.restore(); disc(c, sunX, sunY, 17, '#ffffff'); disc(c, sunX, sunY, 15, t.sun);
  for (let n = 0; n < 5; n++) {
    const x = ((n * 103 + time * 6 - cam * 0.06) % 500 + 500) % 500 - 70, y = 26 + noise(n + 5) * 46; c.globalAlpha = 0.85;
    disc(c, x + 12, y, 8, '#fff'); disc(c, x + 26, y - 5, 12, '#fff'); disc(c, x + 42, y, 8, '#fff'); box(x + 8, y, 38, 9, '#fff'); box(x + 8, y + 7, 38, 2, t.sky[2]); c.globalAlpha = 1;
  }
  const hills = (pace, base, big, small, color, edge) => { for (let x = 0; x < 384; x += 2) { const a = x + cam * pace, y = Math.round(base - Math.abs(Math.sin(a / big)) * 34 - Math.sin(a / small) * 6); box(x, y, 2, 216 - y, color); box(x, y, 2, 2, edge); } };
  hills(0.08, 136, 70, 17, t.far, t.sky[2]);
  hills(0.18, 152, 96, 29, t.mid, t.sky[3]);
  for (let n = Math.floor(cam * 0.38 / 58) - 1; n < cam * 0.38 / 58 + 8; n++) appleTree(c, n * 58 + noise(n) * 26 - cam * 0.38, 186, 14 + noise(n + 3) * 8, 5, t);
  hills(0.38, 184, 120, 41, t.near, t.light);
}

// Petals, sparks, leaves or snow floating in front of everything
function drawAir(c, t, cam, time) {
  for (let n = 0; n < 34; n++) {
    const x = ((noise(n) * 440 - cam * (0.6 + noise(n + 7)) - time * 14 + Math.sin(time + n) * 12) % 420 + 420) % 420 - 18, y = (noise(n + 50) * 230 + time * (8 + n % 9)) % 230 - 8;
    glow(c, x, y, 5, t.air, 0.4); c.fillStyle = t.air; c.fillRect(Math.round(x), Math.round(y), n % 3 ? 2 : 3, 2);
  }
}

// The whole place is painted once and then only moved.
function paintPlace(place, t) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), box = boxOn(x), wide = place.columns;
  c.width = place.width; c.height = 272;
  const codes = { ground: 1, plank: 3, thorn: 4 }, map = {};
  for (const r of place.rects) for (let X = r.x; X < r.x + r.w; X += 16) for (let Y = r.y; Y < r.y + r.h; Y += 16) if (codes[r.kind]) map[`${X / 16} ${Y / 16}`] = codes[r.kind];
  const at = (i, j) => map[`${i} ${j}`] || 0;
  for (let i = 0; i < wide; i++) for (let j = 0; j < 17; j++) {
    const k = at(i, j), X = i * 16, Y = j * 16, n = noise(i * 7 + j * 131);
    if (k === 1) {
      box(X, Y, 16, 16, t.dirt);
      for (let s = 0; s < 3; s++) box(X + Math.floor(noise(n * 99 + s) * 13), Y + 4 + Math.floor(noise(n * 55 + s) * 9), 3, 2, t.dark);
      if (j && at(i, j - 1) !== 1) {
        box(X, Y, 16, 5, t.grass); box(X, Y, 16, 2, t.light);
        for (let s = 0; s < 4; s++) box(X + s * 4 + 1, Y + 5, 2, 1 + Math.floor(noise(n * 33 + s) * 3), t.grass);
        if (n > 0.8) { box(X + 7, Y - 5, 1, 5, '#3d8a38'); box(X + 6, Y - 8, 3, 3, ['#ff6fa5', '#fffaf0', '#f9c440'][i % 3]); box(X + 7, Y - 7, 1, 1, '#f4913a'); }
        else if (n < 0.25) for (const [dx, h] of [[3, 4], [5, 6], [8, 3]]) box(X + dx, Y - h, 1, h, t.grass);
      }
      if (i && !at(i - 1, j)) box(X, Y, 1, 16, INK); if (i < wide - 1 && !at(i + 1, j)) box(X + 15, Y, 1, 16, INK);
      if (j && at(i, j - 1) !== 1) box(X, Y - 1, 16, 1, INK);
    } else if (k === 3) { box(X, Y, 16, 8, INK); box(X, Y + 1, 16, 6, '#c98a4b'); box(X, Y + 1, 16, 2, '#e8b36c'); box(X + 7, Y + 1, 1, 6, '#8f5a2c'); }
    else if (k === 4) for (let s = 0; s < 4; s++) { box(X + s * 4, Y + 8 - (s % 2) * 3, 3, 8 + (s % 2) * 3, INK); box(X + s * 4 + 1, Y + 9 - (s % 2) * 3, 1, 7 + (s % 2) * 3, '#b04a7a'); }
  }
  return c;
}

// Penny: moving legs, body, umbrella, and everything she has bought
const STEPS = [[-5, 4, 3, 4], [-2, 5, 0, 5], [2, 4, -4, 4], [-2, 5, 0, 5]];
function drawPenny(c, p, clock, bought) {
  const box = boxOn(c), x = Math.round(p.x), y = Math.round(p.y), frame = Math.floor(clock * 11) % 4, running = p.floor && Math.abs(p.vx) > 15;
  const [a, la, b, lb] = !p.floor ? [-4, 3, 2, 5] : running ? STEPS[frame] : [-4, 5, 1, 5], up = running ? frame % 2 : 0, flip = p.side < 0;
  for (const [leg, long] of [[a, la], [b, lb]]) { const X = x + (flip ? -leg - 3 : leg); box(X - 1, y - 6, 5, long + 1, INK); box(X, y - 6, 3, long - 2, '#2c5699'); box(X, y - 8 + long, 3, 2, '#e04a3f'); }
  if (bought.includes('cape')) put(c, 'cape', x - p.side * 7, y - 5 - up, { flip });
  if (p.gliding) { box(x + p.side * 6, y - 34, 1, 24, INK); put(c, 'umbrella', x + p.side * 6, y - 31); }
  put(c, 'penny', x, y - 4 - up, { flip, sx: 1 - p.stretch, sy: 1 + p.stretch });
  if (bought.includes('glasses')) put(c, 'glasses', x + p.side * 3, y - 11 - up);
  if (bought.includes('hat')) put(c, 'hat', x, y - 18 - up);
}

// The share of the treehouse you can already afford is built. The rest is a chalk outline.
function drawTreehouse(c, x, y, progress, t) {
  const box = boxOn(c);
  box(x - 8, y - 125, 17, 125, INK); box(x - 7, y - 125, 15, 125, '#8a5636'); box(x - 7, y - 125, 4, 125, '#a56d46');
  for (const [dx, dy, r] of [[0, -138, 35], [-31, -122, 22], [31, -122, 22]]) disc(c, x + dx, y + dy, r + 1, INK);
  for (const [dx, dy, r] of [[0, -138, 35], [-31, -122, 22], [31, -122, 22]]) disc(c, x + dx, y + dy, r, t.leaf);
  disc(c, x - 10, y - 148, 15, t.leaf2); disc(c, x + 30, y - 128, 9, t.leaf2);
  const built = y - 46 - Math.round(62 * Math.min(1, progress));
  for (let Y = y - 108; Y < y - 46; Y++) {
    const roof = Y < y - 84, half = roof ? Math.round((Y - (y - 108)) * 1.6) + 2 : 31;
    if (Y >= built) { box(x - half - 1, Y, half * 2 + 2, 1, INK); box(x - half, Y, half * 2, 1, roof ? ((Y - y + 108) % 6 < 5 ? '#e04a3f' : '#a82b3a') : ((y - Y) % 8 ? '#e0a65c' : '#b4783b')); }
    else if (Y % 4 < 2) { box(x - half, Y, 1, 1, '#fff'); box(x + half, Y, 1, 1, '#fff'); }
  }
  if (progress > 0.55) { box(x + 5, y - 76, 18, 15, INK); box(x + 7, y - 74, 14, 11, '#ffe27a'); box(x + 13, y - 74, 2, 11, INK); }
  if (progress > 0.4) { box(x - 22, y - 70, 15, 24, INK); box(x - 20, y - 68, 11, 22, '#8a4b2c'); }
  for (const dx of [-21, -10]) box(x + dx, y - 46, 2, 46, '#6a3520'); for (let Y = y - 41; Y < y; Y += 7) box(x - 21, Y, 13, 2, '#6a3520');
  if (progress >= 1) { box(x, y - 130, 2, 23, INK); box(x + 2, y - 130, 17, 10, INK); box(x + 2, y - 129, 16, 8, '#f9c440'); }
}
