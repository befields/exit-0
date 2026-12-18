// Exit 0 audio: an original synthwave loop and sound effects, made in code with Web Audio.
// No samples, no downloaded music. Modes: 'title' (calm), 'play' (full), 'urgent' (last 10 s), 'over' (pad only).
(function () {
  const A = {};
  let ctx, master, musicBus, sfxBus, noiseBuf, delay, timer, step = 0, nextTime = 0, mode = 'off';
  const BPM = 112, S16 = 60 / BPM / 4;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // A minor, F, C, G: one bar each
  const CHORDS = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]];
  const ROOTS = [45, 41, 48, 43];
  A.muted = localStorage.getItem('exit0.muted') === '1';
  // hush: the attract demo plays silently; it changes nothing that is saved
  let hushed = false; A.hushed = false;
  A.hush = function (v) { hushed = !!v; A.hushed = hushed; if (master) master.gain.setTargetAtTime(hushed || A.muted ? 0 : 0.8, ctx.currentTime, 0.05); };

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = A.muted ? 0 : 0.8; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(comp);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(comp);
    delay = ctx.createDelay(1); delay.delayTime.value = S16 * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.32; const dl = ctx.createGain(); dl.gain.value = 0.35;
    delay.connect(fb); fb.connect(delay); delay.connect(dl); dl.connect(musicBus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(t, freq, dur, { type = 'square', gain = 0.2, attack = 0.005, release = 0.08, out = musicBus, cutoff = 0, detune = 0, send = false } = {}) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.setValueAtTime(gain, t + Math.max(attack, dur - release)); g.gain.linearRampToValueAtTime(0, t + dur);
    let node = o;
    if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 2; o.connect(f); node = f; }
    node.connect(g); g.connect(out); if (send) g.connect(delay);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, { gain = 0.2, hp = 0, bp = 0, out = musicBus } = {}) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    let node = s;
    if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; node.connect(f); node = f; }
    if (bp) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = bp; f.Q.value = 1; node.connect(f); node = f; }
    node.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(t) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.3);
  }

  function schedule(t, i) {
    const bar = Math.floor(i / 16) % 4, s = i % 16, ch = CHORDS[bar], root = ROOTS[bar];
    const full = mode === 'play' || mode === 'urgent';
    // pad on each bar
    if (s === 0 && mode !== 'off') ch.forEach((n) => [-7, 7].forEach((dt) => tone(t, mtof(n), S16 * 16, { type: 'sawtooth', gain: mode === 'over' ? 0.05 : 0.035, attack: 0.5, release: 0.6, cutoff: 1400, detune: dt })));
    if (mode === 'over') return;
    // arpeggio
    const arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2], ch[1]];
    tone(t, mtof(arp[s % 8] + 12), S16 * 0.9, { type: 'square', gain: full ? 0.05 : 0.04, release: 0.05, cutoff: mode === 'urgent' ? 5200 : 3000, send: true });
    // bass: 8ths, octave pump
    if (s % 2 === 0) tone(t, mtof(root - 12 + (s % 4 === 2 ? 12 : 0)), S16 * 1.8, { type: 'sawtooth', gain: full ? 0.16 : 0.08, release: 0.06, cutoff: mode === 'urgent' ? 900 : 520 });
    if (!full) return;
    if (s % 4 === 0) kick(t);
    if (s === 4 || s === 12) noise(t, 0.18, { gain: 0.32, bp: 1800 });
    if (mode === 'urgent' ? true : s % 4 === 2) noise(t, 0.05, { gain: mode === 'urgent' ? 0.09 : 0.12, hp: 7000 });
  }

  function tick() {
    while (nextTime < ctx.currentTime + 0.12) { schedule(nextTime, step); nextTime += S16; step++; }
  }

  A.unlock = function () { init(); if (ctx.state === 'suspended') ctx.resume(); };
  A.music = function (m) {
    if (hushed) return;
    A.unlock();
    if (m === mode) return;
    const fresh = mode === 'off';
    mode = m;
    if (m === 'off') { clearInterval(timer); timer = null; return; }
    if (fresh || !timer) { step = 0; nextTime = ctx.currentTime + 0.05; clearInterval(timer); timer = setInterval(tick, 25); }
  };
  A.setMuted = function (v) {
    A.muted = v; localStorage.setItem('exit0.muted', v ? '1' : '0');
    if (master) master.gain.setTargetAtTime(v || hushed ? 0 : 0.8, ctx.currentTime, 0.05);
  };

  // ---------- sound effects ----------
  const now = () => ctx.currentTime + 0.005;
  A.hit = function (mult) {
    if (!ctx || hushed) return; const t = now(), base = 76 + Math.min(mult, 4) * 2;
    tone(t, mtof(base), 0.07, { type: 'square', gain: 0.18, out: sfxBus });
    tone(t + 0.06, mtof(base + 7), 0.12, { type: 'square', gain: 0.16, out: sfxBus });
  };
  A.express = function () {
    if (!ctx || hushed) return; const t = now();
    [72, 76, 79, 84, 88].forEach((n, i) => tone(t + i * 0.055, mtof(n), 0.14, { type: 'square', gain: 0.14, out: sfxBus }));
    noise(t, 0.4, { gain: 0.08, hp: 6000, out: sfxBus });
  };
  A.miss = function () {
    if (!ctx || hushed) return; const t = now();
    tone(t, 110, 0.2, { type: 'sawtooth', gain: 0.22, cutoff: 600, out: sfxBus });
    tone(t, 104, 0.2, { type: 'sawtooth', gain: 0.18, cutoff: 600, out: sfxBus });
  };
  A.dup = function () { if (!ctx || hushed) return; tone(now(), 330, 0.09, { type: 'triangle', gain: 0.2, out: sfxBus }); };
  A.clack = function () { if (!ctx || hushed) return; noise(now(), 0.018, { gain: 0.16, hp: 2500, out: sfxBus }); };
  A.tickTock = function (hi) { if (!ctx || hushed) return; tone(now(), hi ? 1568 : 1175, 0.04, { type: 'sine', gain: 0.22, out: sfxBus }); };
  A.whistle = function () {
    if (!ctx || hushed) return; const t = now();
    [740, 932].forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 6; const lg = ctx.createGain(); lg.gain.value = 8; lfo.connect(lg); lg.connect(o.frequency);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.05); g.gain.setValueAtTime(0.12, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 0.75);
      o.connect(g); g.connect(sfxBus); o.start(t); lfo.start(t); o.stop(t + 0.8); lfo.stop(t + 0.8);
    });
  };
  A.bell = function () {
    if (!ctx || hushed) return; const t = now();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(t + i * 0.09, f, 1.4, { type: 'sine', gain: 0.16, attack: 0.005, release: 1.2, out: sfxBus }));
  };
  window.ExitAudio = A;
})();
