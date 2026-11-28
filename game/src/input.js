// Input: drag the ring with mouse or touch, or turn it with the arrow keys.
// Everything moves slowly by design — the drag turns the ring a little, the
// keys turn it at a gentle fixed pace, and releasing lets the ring glide to
// a rest. R starts the session over once it has closed.
import { CONFIG } from './config.js';
import { rotateRing, turnRing, resetPuzzle } from './puzzle.js';
import { startAudio } from './audio.js';

export function attachInput(canvas, puzzle, audio, onSettle) {
  let dragging = false;
  let lastX = 0;
  let lastSettled = 0;

  const noteSettled = () => {
    if (puzzle.settledCount > lastSettled) {
      lastSettled = puzzle.settledCount;
      onSettle();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    startAudio(audio, puzzle);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // A synthetic pointer (tests) has no active pointer to capture; the
      // drag still works through the window-level pointermove below.
    }
    if (puzzle.phase === 'asleep') resetPuzzle(puzzle);
    noteSettled();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    rotateRing(puzzle, dx * CONFIG.dragDegreesPerPixel);
    noteSettled();
  });
  const endDrag = () => {
    dragging = false;
    noteSettled();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      keys.add(e.key);
      startAudio(audio, puzzle);
    }
    if ((e.key === 'r' || e.key === 'R') && puzzle.phase === 'asleep') {
      resetPuzzle(puzzle);
      lastSettled = 0;
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key));

  // The key loop: while an arrow is held, turn the ring at its gentle pace.
  return function inputStep(dt) {
    if (keys.has('ArrowLeft')) turnRing(puzzle, -CONFIG.keyDegreesPerSecond * dt);
    if (keys.has('ArrowRight')) turnRing(puzzle, CONFIG.keyDegreesPerSecond * dt);
    noteSettled();
  };
}
