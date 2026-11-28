// The puzzle's state: one slow rotating ring of dream petals, a sleeping moon
// at its centre, and a faint constellation the petals settle onto. There is no
// score, no timer and no fail state: the session only winds down.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

function angleDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

// The eight constellation points sit evenly on the ring's circle. Each petal
// has one home point, and each starts a different turn away from home, so the
// stars settle one at a time as the ring is turned — the session winds down
// petal by petal instead of all at once.
const PETAL_OFFSETS_DEGREES = [25, 55, 85, 115, 145, 175, 205, 235];

function makePetals() {
  const petals = [];
  for (let i = 0; i < CONFIG.petals; i++) {
    const home = (i / CONFIG.petals) * TAU;
    const offset = (PETAL_OFFSETS_DEGREES[i] * Math.PI) / 180;
    petals.push({
      home,
      angle: home + offset,
      settled: false,
      settleTime: 0, // seconds since this petal settled (for its flare)
      seed: (i * 0.6180339887) % 1, // deterministic shimmer, per petal
    });
  }
  return petals;
}

export function createPuzzle() {
  return {
    phase: 'play', // 'play' -> 'breathing' -> 'asleep'
    petals: makePetals(),
    ringVelocity: 0, // degrees per second, eased toward 0
    settledCount: 0,
    breathElapsed: 0, // seconds into the breathing cue
    breathPhase: 'in', // 'in' | 'hold' | 'out'
    breathCount: 0, // breaths finished
    time: 0, // seconds since the session began
  };
}

// How bright the scene is: 1 at the start, dimming as petals settle.
export function brightness(puzzle) {
  return 1 - puzzle.settledCount * CONFIG.dimPerSettled;
}

// Settle one petal onto its constellation point: lock it home, start its
// flare, and count it toward the dimming.
function settlePetal(puzzle, petal) {
  petal.angle = petal.home;
  petal.settled = true;
  petal.settleTime = 0;
  puzzle.settledCount++;
}

// A petal settles when it rests close to its point — or when it crosses its
// point while the ring is turning. The crossing check matters: one long drag
// can carry a petal clean past its point between two frames, and a puzzle
// that only settles on a near-miss would let it sail by unsettled. A sign
// flip alone is not a crossing: an angle that sweeps past ±180° flips its
// signed distance without ever touching its point, so the flip only counts
// when the distance changed by less than half a turn.
function trySettle(puzzle, petal, prevAngle) {
  if (petal.settled) return;
  const snap = (CONFIG.snapDegrees * Math.PI) / 180;
  const d = angleDiff(petal.angle, petal.home);
  if (Math.abs(d) <= snap) {
    settlePetal(puzzle, petal);
    return;
  }
  if (prevAngle !== undefined) {
    const dPrev = angleDiff(prevAngle, petal.home);
    if (dPrev !== 0 && Math.sign(dPrev) !== Math.sign(d) && Math.abs(dPrev - d) <= Math.PI) {
      settlePetal(puzzle, petal);
    }
  }
}

// Turn the ring by `degrees` (positive = clockwise), eased so it never spins
// fast. Called from arrow keys: the keys build a gentle velocity that glides
// to a rest.
export function turnRing(puzzle, degrees) {
  puzzle.ringVelocity += degrees * 6;
  const max = CONFIG.maxSpinDegreesPerSecond;
  if (puzzle.ringVelocity > max) puzzle.ringVelocity = max;
  if (puzzle.ringVelocity < -max) puzzle.ringVelocity = -max;
}

// Turn the ring by `degrees` at once, moving every petal that has not settled
// yet. Called from drags, so the ring follows the hand exactly: what you drag
// is what turns, with no lag and no overshoot. A petal that crosses its point
// during the drag settles on it. Large turns are applied in small steps, so a
// crossing is never missed however far one drag carries the ring.
export function rotateRing(puzzle, degrees) {
  const CHUNK = 30;
  let remaining = degrees;
  while (remaining !== 0) {
    const chunk = Math.max(-CHUNK, Math.min(CHUNK, remaining));
    remaining -= chunk;
    const step = (chunk * Math.PI) / 180;
    for (const petal of puzzle.petals) {
      if (petal.settled) continue;
      const prev = petal.angle;
      petal.angle += step;
      trySettle(puzzle, petal, prev);
    }
  }
}

// One simulation step (dt seconds). Moves the ring, settles petals that drift
// onto their constellation point, and advances the breathing cue.
export function stepPuzzle(puzzle, dt) {
  puzzle.time += dt;
  const step = (puzzle.ringVelocity * dt * Math.PI) / 180;
  puzzle.ringVelocity *= Math.pow(0.12, dt); // the ring glides, then rests
  if (Math.abs(puzzle.ringVelocity) < 0.05) puzzle.ringVelocity = 0;

  const prevAngles = new Map();
  for (const petal of puzzle.petals) {
    if (!petal.settled) {
      prevAngles.set(petal, petal.angle);
      petal.angle += step;
    }
  }
  for (const petal of puzzle.petals) {
    if (petal.settled) {
      petal.settleTime += dt;
      continue;
    }
    trySettle(puzzle, petal, prevAngles.get(petal));
  }

  if (puzzle.phase === 'play' && puzzle.settledCount === CONFIG.petals) {
    puzzle.phase = 'breathing';
    puzzle.breathElapsed = 0;
    puzzle.breathPhase = 'in';
    puzzle.breathCount = 0;
  }
  if (puzzle.phase === 'breathing') {
    puzzle.breathElapsed += dt;
    const inT = CONFIG.breathInSeconds;
    const holdT = inT + CONFIG.breathHoldSeconds;
    const outT = holdT + CONFIG.breathOutSeconds;
    if (puzzle.breathElapsed >= outT) {
      puzzle.breathElapsed = 0;
      puzzle.breathCount++;
      puzzle.breathPhase = 'in';
      if (puzzle.breathCount >= CONFIG.breaths) puzzle.phase = 'asleep';
    } else if (puzzle.breathElapsed >= holdT) {
      puzzle.breathPhase = 'out';
    } else if (puzzle.breathElapsed >= inT) {
      puzzle.breathPhase = 'hold';
    } else {
      puzzle.breathPhase = 'in';
    }
  }
}

// 0..1 through the current breath: 0 at its start, 1 at its end. The render
// code turns it into a circle that grows while breathing in and shrinks out.
export function breathProgress(puzzle) {
  if (puzzle.phase !== 'breathing') return 0;
  const inT = CONFIG.breathInSeconds;
  const holdT = inT + CONFIG.breathHoldSeconds;
  const outT = holdT + CONFIG.breathOutSeconds;
  const e = puzzle.breathElapsed;
  if (puzzle.breathPhase === 'in') return e / inT;
  if (puzzle.breathPhase === 'hold') return 1;
  return 1 - (e - holdT) / CONFIG.breathOutSeconds;
}

export function breathWord(puzzle) {
  if (puzzle.phase === 'asleep') return 'sleep well';
  if (puzzle.phase !== 'breathing') return '';
  return puzzle.breathPhase === 'out' ? 'breathe out…' : 'breathe in…';
}

// Start the session over, keeping the same gentle offset.
export function resetPuzzle(puzzle) {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh);
}
