// WebAudio-synthesised sounds: chime on a find, buzz on a miss, tick under 10s.
let audioContext = null;

export function ensureAudioContext() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  return audioContext;
}

function tone(freqStart, freqEnd, durationSec, type, gainPeak, delaySec = 0) {
  const ctx = audioContext;
  if (!ctx) return;
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, start);
  if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + durationSec);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.03);
}

export function playFindChime(multiplier = 1) {
  if (!audioContext) return;
  tone(880, 880, 0.22, 'sine', 0.16);
  tone(1318, 1318, 0.3, 'sine', 0.13, 0.07);
  tone(1760, 1760, 0.34, 'triangle', 0.07, 0.14);
  // A brighter sparkle as the find streak climbs.
  if (multiplier >= 2) tone(2093, 2093, 0.22, 'sine', 0.06, 0.16);
  if (multiplier >= 3) tone(2637, 2637, 0.3, 'triangle', 0.05, 0.22);
}

export function playStarChime(index = 0) {
  if (!audioContext) return;
  const note = [784, 988, 1319][Math.min(index, 2)];
  tone(note, note, 0.32, 'triangle', 0.11);
  tone(note * 2, note * 2, 0.26, 'sine', 0.05, 0.05);
}

export function playWrongBuzz() {
  if (!audioContext) return;
  tone(160, 105, 0.18, 'sawtooth', 0.08);
  tone(150, 100, 0.16, 'square', 0.045, 0.02);
}

export function playTick() {
  if (!audioContext) return;
  tone(1180, 1180, 0.045, 'square', 0.035);
}

export function playHintSound() {
  if (!audioContext) return;
  tone(660, 990, 0.18, 'triangle', 0.1);
  tone(990, 1320, 0.2, 'sine', 0.07, 0.09);
}

export function playRoomClearSound() {
  if (!audioContext) return;
  [659, 784, 988, 1319].forEach((freq, i) => tone(freq, freq, 0.34, 'triangle', 0.11, i * 0.09));
}

export function playFinaleSound() {
  if (!audioContext) return;
  [523, 659, 784, 1047, 784, 1047].forEach((freq, i) => tone(freq, freq, 0.4, 'sine', 0.1, i * 0.11));
}
