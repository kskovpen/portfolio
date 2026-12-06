// All sound is made here, in code (no audio files):
//  - detector sounds, only where the real detector makes one: spark-chamber cracks, Geiger clicks;
//  - soft taps on every button;
//  - very quiet ambient music while an experiment runs (a slow, generative pad with rare high notes).
// On by default; the speaker button mutes everything (remembered on this device).
let ctx = null, master = null, musicBus = null;
export const sound = { on: true };
try { if (localStorage.getItem('ps-sound') === 'off') sound.on = false; } catch { /* no storage */ }
export function setSound(on) {
  sound.on = on;
  try { localStorage.setItem('ps-sound', on ? 'on' : 'off'); } catch { /* no storage */ }
  if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
}

// iOS/Safari: an AudioContext made outside a tap stays suspended forever, and web audio follows the
// ring/silent switch unless the page asks for the "playback" session. So: ask for playback, and create
// and resume the context on the first touch, click or key (and again whenever iOS suspends it).
if (typeof window !== 'undefined') try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older WebKit */ }
function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = sound.on ? 1 : 0; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
      if (music.want) music.start(music.key);
    }
    if (ctx.state !== 'running') {
      ctx.resume();
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start();
    }
  } catch { /* audio unavailable */ }
}
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });
  // iOS suspends ('interrupted') the context when the app goes to the background: wake it on return
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });
}
const live = () => ctx && ctx.state === 'running';

// ---- detector sounds -------------------------------------------------------------------------------
function burst(dur, tau, type, freq, q, gain, delay = 0) {
  if (!live()) return;
  try {
    const A = ctx;
    const len = Math.floor(A.sampleRate * dur), buf = A.createBuffer(1, len, A.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (A.sampleRate * tau));
    const src = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
    src.connect(f).connect(g).connect(master); src.start(A.currentTime + delay);
  } catch { /* audio unavailable */ }
}
// spark chamber: a sharp crack, louder with more sparks
export function crack(nSparks) { if (nSparks) burst(0.09, 0.012, 'highpass', 900, 0.7, Math.min(0.25, 0.03 + 0.01 * nSparks)); }
// Geiger-Mueller tube: a short tick
export function click(delay) { burst(0.004, 0.0007, 'bandpass', 3200, 0.8, 0.35, delay); }

// ---- a soft sine note (taps and music) ------------------------------------------------------------------
function note(freq, t, { gain = 0.05, attack = 0.005, decay = 0.25, type = 'sine', pan = 0, out = master, glide = 1 } = {}) {
  t = Math.max(t, ctx.currentTime + 0.02);   // a note scheduled in the past would start abruptly: a click
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t + decay);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + attack + decay);
  let node = o.connect(g);
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; node = node.connect(p); }
  node.connect(out); o.start(t); o.stop(t + attack + decay + 0.05);
}
// taps: a gentle pluck; 'start' (entering an experiment) a soft rising pair; 'back' a falling one
export function tap(kind = 'tap') {
  if (!live()) return;
  const t = ctx.currentTime;
  if (kind === 'start') { note(392, t, { gain: 0.06, decay: 0.35 }); note(587.3, t + 0.09, { gain: 0.05, decay: 0.5 }); }
  else if (kind === 'back') { note(523.3, t, { gain: 0.05, decay: 0.25 }); note(392, t + 0.07, { gain: 0.045, decay: 0.35 }); }
  else note(523.3, t, { gain: 0.05, decay: 0.12, glide: 0.92 });
}

// ---- ambient music while an experiment runs --------------------------------------------------------------
// Each experiment has its own slow piece: a chord progression (semitones above a low root), its own key, pace
// and colour. Voices are pairs of slightly detuned soft waves through a warm low-pass and an echo; now and then a
// quiet mid-range note from the piece's scale (no high, bright notes). Generative, so it never quite repeats.
const PROG = {
  aeolian: [[0, 12, 15, 19, 26], [-4, 8, 12, 15, 19], [-9, 3, 10, 14, 19], [-2, 10, 14, 17, 19]],   // i9 - VI - III - VII
  dorian: [[0, 7, 10, 15, 19], [5, 12, 16, 19, 22]],                                                   // i7 - IV9, a slow sway
  lydian: [[0, 7, 11, 16, 18], [2, 9, 14, 18, 21]],                                                    // bright, floating
  suspended: [[0, 7, 14, 17, 19], [0, 7, 12, 14, 19], [-5, 7, 14, 17, 21]],                           // open fifths, drone-like
  minor: [[0, 7, 12, 15, 19], [-4, 3, 8, 12, 15], [3, 10, 15, 19, 22], [-2, 5, 10, 14, 17]],          // i - VI - III - VII
  warm: [[0, 7, 12, 16, 21], [-3, 9, 12, 16, 19], [5, 12, 17, 21, 24], [7, 14, 19, 23, 26]],          // I6 - vi - IV - V9
  deep: [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12]],                                             // low and dark
};
const SCALE = { aeolian: [0, 3, 5, 7, 10], dorian: [0, 2, 3, 7, 9], lydian: [0, 2, 4, 6, 7, 11], suspended: [0, 2, 5, 7, 10], minor: [0, 3, 5, 7, 8], warm: [0, 2, 4, 7, 9], deep: [0, 3, 5, 7, 10] };
// root (Hz), progression, seconds per chord, waveform, low-pass (Hz), seconds between soft notes
const MOODS = {
  '': [55, 'aeolian', 16, 'sine', 900, 7],                 // free cloud chamber
  rutherford: [65.4, 'warm', 14, 'sine', 950, 6],
  anderson: [61.7, 'minor', 15, 'sine', 850, 8],
  blackett: [58.3, 'dorian', 12, 'triangle', 800, 6],
  emulsion: [69.3, 'suspended', 18, 'sine', 850, 9],
  rochester: [51.9, 'lydian', 15, 'sine', 900, 7],
  scint: [73.4, 'warm', 13, 'triangle', 800, 6],
  bubble: [49, 'aeolian', 14, 'sine', 900, 6],
  spark: [55, 'deep', 17, 'triangle', 700, 9],
  drift: [61.7, 'dorian', 13, 'sine', 850, 7],
  superk: [46.2, 'suspended', 20, 'sine', 750, 10],
  timepix: [65.4, 'lydian', 14, 'triangle', 850, 7],
};
const hz = (root, semis) => root * 2 ** (semis / 12);
export const music = {
  want: false, timer: null, i: 0, nextChord: 0, nextBell: 0, fx: null, lp: null, mood: MOODS[''], key: '',
  start(key = '') {
    this.want = true;
    if (key !== this.key || !this.mood) { this.key = key; this.mood = MOODS[key] ?? MOODS['']; this.i = 0; this.fresh = true; }
    if (!ctx) return;                       // starts on the first tap (unlock)
    if (!this.fx) {                         // low-pass + echo, built once
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.3;
      const dl = ctx.createDelay(1); dl.delayTime.value = 0.42; const fb = ctx.createGain(); fb.gain.value = 0.3;
      lp.connect(musicBus); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(musicBus);
      this.fx = lp; this.lp = lp;
    }
    this.lp.frequency.setTargetAtTime(this.mood[4], ctx.currentTime, 0.5);
    // hold the current level (cancelScheduledValues alone jumps back to the last set value: a click)
    const G = musicBus.gain; if (G.cancelAndHoldAtTime) G.cancelAndHoldAtTime(ctx.currentTime); else { const v = G.value; G.cancelScheduledValues(ctx.currentTime); G.setValueAtTime(v, ctx.currentTime); }
    musicBus.gain.setTargetAtTime(1, ctx.currentTime, 1.5);          // fade in
    if (this.fresh) { this.nextChord = this.nextBell = ctx.currentTime + 0.1; this.nextBell += 2; this.fresh = false; }
    if (this.timer) return;
    this.timer = setInterval(() => this.schedule(), 500);
    this.schedule();
  },
  stop() {
    this.want = false;
    if (!ctx || !this.timer) return;
    { const G = musicBus.gain; if (G.cancelAndHoldAtTime) G.cancelAndHoldAtTime(ctx.currentTime); G.setTargetAtTime(0, ctx.currentTime, 0.6); }   // fade out, then stop scheduling
    clearInterval(this.timer); this.timer = null; this.fresh = true;
  },
  schedule() {
    if (!live()) return;
    const now = ctx.currentTime, [root, prog, len, wave, , gap] = this.mood, P = PROG[prog], S = SCALE[prog];
    while (this.nextChord < now + 1) {      // a chord: slow swell in and out, overlapping the next
      const c = P[this.i++ % P.length], t = this.nextChord;
      c.forEach((s, k) => [1, 1.003].forEach((d) => note(hz(root, s) * d, t, { gain: k ? 0.011 : 0.016, attack: len * 0.33, decay: len * 0.85, type: wave, out: this.fx, pan: (k - 2) * 0.18 })));
      this.nextChord += len;
    }
    while (this.nextBell < now + 1) {       // a rare soft note in the middle register (about 200-500 Hz)
      const f = hz(root * 4, S[(Math.random() * S.length) | 0] + (Math.random() < 0.4 ? 12 : 0));
      note(Math.min(f, 520), this.nextBell, { gain: 0.01, attack: 0.08, decay: 3, out: this.fx, pan: Math.random() * 1.2 - 0.6 });
      this.nextBell += gap * (0.6 + 0.8 * Math.random());
    }
  },
};
