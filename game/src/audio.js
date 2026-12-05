// audio.js — synthesised sound: every beep and hum is generated in code.
// One job: the game's sounds. No audio files, no network — WebAudio only.

export function createAudio() {
  return {
    ctx: null,
    thrustOsc: null,
    thrustGain: null,
    muted: false,
  };
}

export function ensureAudioContext(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audio.ctx = new Ctor();
  return audio.ctx;
}

// A short tone with an attack and a decay, the building block of every
// effect: scan pings, discovery chimes, warning buzzes.
export function playTone(audio, frequency, duration, type, volume, slideTo) {
  const ctx = ensureAudioContext(audio);
  if (!ctx || audio.muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume || 0.12, ctx.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration + 0.05);
}

export function playScanPing(audio) {
  playTone(audio, 880, 0.5, 'sine', 0.14, 440);
  playTone(audio, 1320, 0.35, 'sine', 0.06, 660);
}

export function playScanReveal(audio) {
  playTone(audio, 660, 0.18, 'triangle', 0.12);
  setTimeout(() => playTone(audio, 990, 0.22, 'triangle', 0.12), 90);
}

export function playDiscoveryChime(audio) {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(audio, freq, 0.4, 'triangle', 0.14), i * 110);
  });
}

export function playDockClunk(audio) {
  playTone(audio, 180, 0.18, 'square', 0.1, 90);
}

export function playWarningBuzz(audio) {
  playTone(audio, 220, 0.3, 'sawtooth', 0.08, 160);
}

export function playVictoryFanfare(audio) {
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(audio, freq, 0.5, 'triangle', 0.14), i * 140);
  });
}

// The engine hum: a low oscillator that follows the thrust key, quiet when
// the ship coasts. Started on the first user gesture, so browsers allow it.
export function setThrustHum(audio, on) {
  const ctx = ensureAudioContext(audio);
  if (!ctx || audio.muted) {
    if (audio.thrustGain) audio.thrustGain.gain.value = 0;
    return;
  }
  if (!audio.thrustOsc) {
    audio.thrustOsc = ctx.createOscillator();
    audio.thrustGain = ctx.createGain();
    audio.thrustOsc.type = 'sawtooth';
    audio.thrustOsc.frequency.value = 55;
    audio.thrustGain.gain.value = 0;
    audio.thrustOsc.connect(audio.thrustGain);
    audio.thrustGain.connect(ctx.destination);
    audio.thrustOsc.start();
  }
  const target = on ? 0.045 : 0;
  audio.thrustGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.muted && audio.thrustGain) audio.thrustGain.gain.value = 0;
  return audio.muted;
}
