// Lullock's sound: a soft two-note pad that hums underneath the session and a
// single warm chime each time a star settles. Everything is synthesized with
// the Web Audio API — no sound files. It starts on the player's first touch,
// as browsers require, and quiets as the scene dims.
import { CONFIG } from './config.js';
import { brightness } from './puzzle.js';

export function createAudio() {
  return { ctx: null, padGain: null, started: false };
}

function ensurePad(audio, puzzle) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  audio.ctx = ctx;
  const padGain = ctx.createGain();
  padGain.gain.value = 0;
  padGain.connect(ctx.destination);
  audio.padGain = padGain;
  // Two slow oscillators, a fifth apart, breathing through a low-pass filter.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(padGain);
  for (const freq of [174.61, 261.63]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    osc.connect(g);
    g.connect(filter);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07; // one slow swell every ~14 seconds
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();
  audio.started = true;
}

// Begin the pad after the player's first gesture, then keep its volume tied
// to the scene's brightness: it quiets as the night dims.
export function startAudio(audio, puzzle) {
  if (audio.started) return;
  try {
    ensurePad(audio, puzzle);
    if (audio.ctx) audio.ctx.resume();
  } catch {
    // No audio on this browser: the game plays silently, which is fine.
  }
}

export function updateAudio(audio, puzzle) {
  if (!audio.started || !audio.ctx || !audio.padGain) return;
  const target = 0.05 * brightness(puzzle);
  audio.padGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 1.5);
}

// One soft chime when a star settles: a sine bell that fades in two seconds.
export function chime(audio) {
  if (!audio.started || !audio.ctx) return;
  try {
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2.3);
    const fifth = ctx.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 783.99;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, ctx.currentTime);
    g2.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
    fifth.connect(g2);
    g2.connect(ctx.destination);
    fifth.start();
    fifth.stop(ctx.currentTime + 1.9);
  } catch {
    // Silence is acceptable; the visuals carry the settle.
  }
}
