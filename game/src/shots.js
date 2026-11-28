// Screenshot presets: ?shot=start | dimmed | breathing puts the game into a
// fixed, deterministic state so the screenshots are real renders of the app's
// own code — the puzzle near its start, the scene dimmed and quieted later
// on, and the closing breathing cue — each readable at a glance when shrunk.
import { CONFIG } from './config.js';

function settleSome(puzzle, count) {
  for (let i = 0; i < count && i < puzzle.petals.length; i++) {
    const petal = puzzle.petals[i];
    petal.angle = petal.home;
    petal.settled = true;
    petal.settleTime = 99; // long settled: no flare, just the warm glow
  }
  puzzle.settledCount = count;
}

// The dimmed shot: six of eight stars home, the scene well dimmed, the ring
// turned so the two remaining petals sit visibly off their points.
function applyDimmed(puzzle) {
  settleSome(puzzle, 6);
  for (const petal of puzzle.petals) {
    if (!petal.settled) petal.angle = petal.home + 0.35;
  }
  puzzle.time = 140; // a late-session sky: stars at their calm shimmer
}

// The breathing shot: all stars home, mid-way through the first slow inhale.
function applyBreathing(puzzle) {
  settleSome(puzzle, CONFIG.petals);
  puzzle.phase = 'breathing';
  puzzle.breathPhase = 'in';
  puzzle.breathElapsed = CONFIG.breathInSeconds * 0.55;
  puzzle.time = 220;
}

export function applyShot(puzzle) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'dimmed') applyDimmed(puzzle);
  else if (shot === 'breathing') applyBreathing(puzzle);
  // 'start' (and no parameter) is the opening state: nothing to change.
  return shot;
}
