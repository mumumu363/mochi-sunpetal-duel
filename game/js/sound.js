// Tiny synthesised WebAudio sounds: a paper snap when a card lands, a
// soft chime for petals, a little fanfare for the win. No audio files,
// and every call is a no-op where WebAudio is unavailable.

let audioContext = null;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioContext) audioContext = new AC();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, start, length, type, gainPeak) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playCardSnap() {
  tone(620, 0, 0.09, 'triangle', 0.12);
  tone(1240, 0.02, 0.07, 'sine', 0.06);
}

export function playFlip() {
  tone(440, 0, 0.08, 'sine', 0.07);
  tone(660, 0.06, 0.1, 'sine', 0.07);
}

export function playPetalChime() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174, 0.08, 0.2, 'sine', 0.1);
  tone(1568, 0.16, 0.26, 'sine', 0.08);
}

export function playFoxTakes() {
  tone(392, 0, 0.16, 'triangle', 0.09);
  tone(311, 0.1, 0.22, 'triangle', 0.09);
}

export function playCharmSparkle() {
  tone(1046, 0, 0.12, 'sine', 0.08);
  tone(1318, 0.07, 0.12, 'sine', 0.08);
  tone(1760, 0.14, 0.18, 'sine', 0.07);
}

export function playWinFanfare() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.3, 'triangle', 0.12));
}

export function playLoseDip() {
  const notes = [523, 440, 349, 262];
  notes.forEach((freq, i) => tone(freq, i * 0.16, 0.32, 'triangle', 0.1));
}

export function playDealTick() {
  tone(520, 0, 0.05, 'square', 0.03);
}
