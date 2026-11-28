// Lullock's entry point: size the canvas, wire input and audio, run the slow
// frame loop, and announce the session's state for screen readers. The loop
// is capped at a small step so a tab that slept cannot fling the ring.
import { createPuzzle, stepPuzzle } from './puzzle.js';
import { drawGame } from './render.js';
import { createAudio, updateAudio, chime } from './audio.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { CONFIG } from './config.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle();
const audio = createAudio();
applyShot(puzzle);

let lastSettled = puzzle.settledCount;
const inputStep = attachInput(canvas, puzzle, audio, () => {
  // A reset drops the count back to zero; re-arm the chime then.
  if (puzzle.settledCount < lastSettled) lastSettled = puzzle.settledCount;
  if (puzzle.settledCount > lastSettled) chime(audio);
  lastSettled = puzzle.settledCount;
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
let lastAnnounced = '';
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  inputStep(dt);
  stepPuzzle(puzzle, dt);
  updateAudio(audio, puzzle);
  drawGame(ctx, window.innerWidth, window.innerHeight, puzzle);

  // Announce the session's state, only when it changes.
  const line =
    puzzle.phase === 'play'
      ? `${CONFIG.petals - puzzle.settledCount} stars still dreaming`
      : puzzle.phase === 'breathing'
        ? 'All stars are home. Breathe in, breathe out.'
        : 'Sleep well.';
  if (line !== lastAnnounced) {
    status.textContent = line;
    lastAnnounced = line;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
