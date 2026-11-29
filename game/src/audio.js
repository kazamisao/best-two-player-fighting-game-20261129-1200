// All sound is synthesized live with WebAudio: a bronze bell, a glass chime,
// a hit thud, a block clink and a K.O. boom. No audio file is loaded.
// The context is created lazily on the first user gesture, as browsers require.
let audioCtx = null;
let masterGain = null;

/** Create (or return) the shared audio context; safe to call before any gesture. */
export function ensureAudio() {
  if (audioCtx) return audioCtx;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  audioCtx = new AudioContextClass();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.35;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

/** Resume the context after a key press; browsers start it suspended. */
export function resumeAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** A short sine blip that falls in pitch, the body of most effects. */
function blip(freqFrom, freqTo, seconds, type, volume) {
  const ctx = ensureAudio();
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

/** The museum bell: two detuned sines with a long tail. */
export function playBell() {
  const ctx = ensureAudio();
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;
  for (const [freq, vol] of [[523, 0.5], [784, 0.28], [1046, 0.14]]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 1.5);
  }
}

/** A hit landing: a low thud with a short noise burst. */
export function playHit(heavy) {
  blip(heavy ? 180 : 260, 70, heavy ? 0.22 : 0.12, 'triangle', heavy ? 0.9 : 0.6);
}

/** A blocked hit: a bright metallic clink. */
export function playBlock() {
  blip(1900, 1200, 0.09, 'square', 0.22);
  blip(2600, 1800, 0.06, 'sine', 0.15);
}

/** The Fox's feint: a light glass shimmer, higher and shorter than a hit. */
export function playFeint() {
  blip(1400, 2100, 0.12, 'sine', 0.25);
}

/** A round starting: a single warm chime. */
export function playRoundStart() {
  blip(660, 660, 0.3, 'sine', 0.35);
  blip(990, 990, 0.35, 'sine', 0.2);
}

/** A K.O.: a deep boom that falls away slowly. */
export function playKo() {
  blip(120, 30, 0.7, 'sawtooth', 0.7);
  blip(90, 28, 0.9, 'triangle', 0.6);
}
