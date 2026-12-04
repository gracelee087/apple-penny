// The four seasons. Numbers are tiles: x, width, row (row 0 is the top, the ground is usually row 14).
// g ground, p platform, c apples (last number: curve), bug, bag (sale monster), thorn, spring, lift (moves by dx, dy), fox (boss)
const LEVELS = [
  { w: 106, exit: 101, make(b) { // Spring
    b.g(0, 20, 14); b.hint(0, 'Use the ARROW KEYS to run and SPACE to jump. Press SPACE again in the air for a double jump, or hold it to glide!');
    b.c(7, 12, 4); b.p(13, 3, 11); b.c(13, 10, 3); b.bug(17, 14); b.hint(11, 'Nibble bugs eat apples. Jump on them!');
    b.c(20, 10, 4, 1); b.g(24, 18, 14); b.p(28, 4, 11); b.p(33, 4, 8); b.c(33, 7, 4); b.bug(37, 14);
    b.g(42, 11, 12); b.bag(49, 12); b.hint(40, 'A SALE monster! If it touches you, you buy something. Jump on it to say "No, thank you!"');
    b.c(53, 10, 4, 1); b.g(57, 19, 14); b.thorn(63, 2, 13); b.p(62, 4, 10); b.c(62, 9, 4); b.bug(69, 14);
    b.spring(73, 14); b.p(75, 5, 6); b.c(75, 5, 5); b.g(76, 30, 14); b.bug(86, 14); b.bag(93, 14);
  } },
  { w: 105, exit: 100, make(b) { // Summer
    b.g(0, 12, 14); b.c(4, 12, 3); b.spring(9, 14); b.p(12, 4, 8); b.c(12, 7, 4); b.p(18, 4, 10); b.c(19, 9, 2);
    b.g(23, 10, 14); b.bug(28, 14); b.bag(31, 14); b.p(36, 3, 12); b.p(41, 3, 12); b.c(36, 10, 5); b.g(46, 14, 13); b.thorn(50, 3, 12); b.c(50, 8, 3); b.bug(57, 13);
    b.g(62, 3, 11); b.g(67, 3, 9); b.g(72, 3, 11); b.c(62, 10, 2); b.c(67, 8, 2); b.c(72, 10, 2);
    b.g(77, 28, 14); b.bug(83, 14); b.p(84, 4, 11); b.p(89, 4, 8); b.c(89, 7, 4); b.bag(93, 14);
  } },
  { w: 104, exit: 99, make(b) { // Autumn
    b.g(0, 14, 14); b.c(4, 12, 3); b.bug(9, 14); b.p(16, 3, 12); b.p(21, 3, 10); b.p(26, 3, 8); b.c(16, 11, 2); b.c(21, 9, 2); b.c(26, 7, 2);
    b.g(31, 13, 14); b.thorn(35, 4, 13); b.p(35, 4, 10); b.c(35, 9, 4); b.bug(42, 14);
    b.lift(45, 13, 3, 0, -6, 4); b.g(49, 14, 14); b.p(49, 5, 7); b.c(49, 6, 5); b.bug(54, 14); b.bag(59, 14);
    b.p(66, 3, 12); b.p(71, 3, 12); b.c(66, 10, 5); b.g(76, 28, 14); b.thorn(82, 2, 13); b.c(82, 10, 2); b.bug(87, 14); b.thorn(90, 2, 13); b.c(90, 10, 2); b.bag(95, 14);
  } },
  { w: 106, exit: 101, make(b) { // Winter, with Mr. Fox
    b.g(0, 12, 14); b.c(4, 12, 3); b.bug(9, 14); b.p(14, 3, 12); b.p(19, 2, 11); b.c(14, 9, 4); b.g(23, 9, 12); b.bag(28, 12);
    b.g(34, 4, 10); b.g(40, 4, 8); b.c(34, 9, 2); b.c(40, 7, 2); b.g(46, 14, 14); b.bug(51, 14); b.p(50, 5, 10); b.c(50, 9, 5); b.bag(57, 14);
    b.c(60, 10, 3, 1); b.g(63, 43, 14); b.hint(64, 'Mr. Fox sells magic seeds that never grow! Dodge them and jump on his hat three times.');
    b.fox(84, 14); b.gate(96);
  } },
];

if (typeof module !== 'undefined') module.exports = { LEVELS };
