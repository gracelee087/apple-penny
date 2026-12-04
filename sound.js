// Small synthesised sounds and a short looping tune. No audio files.
const Sound = (() => {
  let ac, muted = false, step = 0;
  const note = n => 440 * 2 ** ((n - 69) / 12);
  function tone(freq, secs, { type = 'square', vol = 0.05, to = freq, delay = 0 } = {}) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + secs);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + secs);
  }
  const effects = {
    jump: () => tone(300, 0.14, { to: 620 }), apple: () => { tone(988, 0.07); tone(1319, 0.16, { delay: 0.07 }); },
    stomp: () => tone(420, 0.16, { to: 90, vol: 0.09 }), hurt: () => tone(240, 0.3, { type: 'sawtooth', to: 70, vol: 0.07 }),
    plant: () => { tone(392, 0.1, { type: 'triangle', vol: 0.12 }); tone(587, 0.15, { type: 'triangle', vol: 0.12, delay: 0.09 }); },
    win: () => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(note(n), 0.25, { delay: i * 0.11, vol: 0.07 })),
  };
  const TUNE = [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 74, 76, 0, 72, 69, 0, 69, 0, 72, 76, 0, 74, 72, 0, 74, 0, 71, 67, 0, 71, 74, 0];
  const BASS = [48, 48, 53, 55];
  setInterval(() => {
    if (!ac || muted || document.hidden) return;
    const n = TUNE[step % 32];
    if (n) tone(note(n), 0.16, { vol: 0.014 });
    if (step % 4 === 0) tone(note(BASS[Math.floor(step / 8) % 4]), 0.3, { type: 'triangle', vol: 0.05 });
    step++;
  }, 150);
  return {
    start() { if (!ac) ac = new AudioContext(); if (ac.state === 'suspended') ac.resume(); },
    play: name => effects[name](), toggle() { muted = !muted; },
  };
})();
