// Everything Lullock shows: a night sky, a sleeping crescent moon, the ring of
// dream petals turning over its faint constellation, and the closing breathing
// cue. All art is drawn with canvas paths — no images, no fonts to fetch.
import { CONFIG } from './config.js';
import { brightness, breathProgress, breathWord } from './puzzle.js';

const TAU = Math.PI * 2;

// Deterministic stars, so the sky looks the same every load.
function makeStars(count) {
  const stars = [];
  let s = 1234567;
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let i = 0; i < count; i++) {
    stars.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.4, tw: rnd() * TAU });
  }
  return stars;
}
const STARS = makeStars(140);

function drawStar(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 2.2, y + Math.sin(a) * r * 2.2);
    ctx.lineTo(x + Math.cos(a + Math.PI / 4) * r * 0.45, y + Math.sin(a + Math.PI / 4) * r * 0.45);
    ctx.lineTo(x + Math.cos(a + Math.PI / 2) * r * 2.2, y + Math.sin(a + Math.PI / 2) * r * 2.2);
    ctx.closePath();
  }
  ctx.fill();
}

function drawSky(ctx, w, h, time, bright) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, CONFIG.colors.skyTop);
  g.addColorStop(1, CONFIG.colors.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (const s of STARS) {
    const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.4 + s.tw));
    ctx.globalAlpha = twinkle * bright;
    ctx.fillStyle = CONFIG.colors.star;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A crescent moon with a closed, sleeping eye and a soft halo.
function drawMoon(ctx, cx, cy, r, bright) {
  ctx.save();
  ctx.globalAlpha = bright;
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.4);
  halo.addColorStop(0, 'rgba(232, 217, 160, 0.28)');
  halo.addColorStop(1, 'rgba(232, 217, 160, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.4, 0, TAU);
  ctx.fill();
  // Crescent: a full disc with an offset disc cut out of it.
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.arc(cx + r * 0.42, cy - r * 0.18, r * 0.92, 0, TAU);
  ctx.fillStyle = CONFIG.colors.moon;
  ctx.fill('evenodd');
  // Closed eye: one calm downward curve.
  ctx.strokeStyle = '#8a7a4e';
  ctx.lineWidth = Math.max(1.5, r * 0.035);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - r * 0.08, cy - r * 0.08, r * 0.22, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

// One petal: a soft rounded leaf with a star at its tip.
function drawPetal(ctx, x, y, angle, size, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.85, -size * 0.55, size * 0.85, size * 0.55, 0, size);
  ctx.bezierCurveTo(-size * 0.85, size * 0.55, -size * 0.85, -size * 0.55, 0, -size);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawStar(ctx, 0, -size * 0.42, size * 0.16, '#fffbe8');
  ctx.restore();
}

function drawRing(ctx, cx, cy, radius, puzzle, time, bright) {
  // The faint constellation: eight points the petals settle onto.
  ctx.save();
  ctx.globalAlpha = 0.5 * bright + 0.1;
  ctx.strokeStyle = CONFIG.colors.constellation;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const petal of puzzle.petals) {
    const x = cx + Math.cos(petal.home) * radius;
    const y = cy + Math.sin(petal.home) * radius;
    ctx.fillStyle = petal.settled ? CONFIG.colors.petalSettled : CONFIG.colors.constellation;
    ctx.beginPath();
    ctx.arc(x, y, petal.settled ? 4 : 3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // The petals themselves, turning on the ring.
  const petalSize = Math.max(22, radius * 0.16);
  for (const petal of puzzle.petals) {
    const x = cx + Math.cos(petal.angle) * radius;
    const y = cy + Math.sin(petal.angle) * radius;
    const flare = petal.settled
      ? Math.max(0, 1 - petal.settleTime / CONFIG.settleGlowSeconds)
      : 0;
    const shimmer = 0.82 + 0.18 * Math.sin(time * 0.8 + petal.seed * TAU);
    drawPetal(
      ctx, x, y, petal.angle, petalSize * (1 + flare * 0.25),
      petal.settled ? CONFIG.colors.petalSettled : CONFIG.colors.petal,
      (petal.settled ? 1 : 0.9 * shimmer) * (0.55 + 0.45 * bright),
    );
    if (flare > 0) {
      ctx.save();
      ctx.globalAlpha = flare * 0.5;
      ctx.strokeStyle = CONFIG.colors.petalSettled;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, petalSize * (1.3 + (1 - flare) * 0.9), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// The closing breathing cue: one circle that grows as you breathe in and
// shrinks as you breathe out, with the word beneath it.
function drawBreathing(ctx, cx, cy, radius, puzzle, bright) {
  const p = breathProgress(puzzle);
  const r = radius * (0.35 + 0.55 * p);
  ctx.save();
  ctx.globalAlpha = 0.75 * bright + 0.15;
  ctx.strokeStyle = CONFIG.colors.breathRing;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.16 * bright + 0.05;
  ctx.fillStyle = CONFIG.colors.breathRing;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = bright;
  ctx.fillStyle = CONFIG.colors.text;
  ctx.font = `300 ${Math.round(radius * 0.16)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(breathWord(puzzle), cx, cy + radius * 1.15);
  ctx.restore();
}

function drawText(ctx, w, h, puzzle, bright) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = CONFIG.colors.text;
  ctx.globalAlpha = 0.92 * bright + 0.08;
  ctx.font = `300 ${Math.round(Math.min(w, h) * 0.045)}px Georgia, serif`;
  ctx.fillText('Lullock', w / 2, Math.round(h * 0.09));
  ctx.globalAlpha = 0.75 * bright + 0.1;
  ctx.fillStyle = CONFIG.colors.textDim;
  ctx.font = `${Math.round(Math.min(w, h) * 0.021)}px Georgia, serif`;
  if (puzzle.phase === 'play') {
    const left = CONFIG.petals - puzzle.settledCount;
    ctx.fillText(
      left === CONFIG.petals
        ? 'drag slowly, or use ← → — settle each star on its faint point'
        : `${left} star${left === 1 ? '' : 's'} still dreaming — keep turning, slowly`,
      w / 2, Math.round(h * 0.135),
    );
  } else if (puzzle.phase === 'breathing') {
    ctx.fillText('all eight stars are home — now, just breathe', w / 2, Math.round(h * 0.135));
  } else {
    ctx.fillText('sleep well — press R or click to dream again', w / 2, Math.round(h * 0.135));
  }
  ctx.restore();
}

// The whole frame. `bright` dims the scene as the session winds down; a
// final dark veil deepens it further once the breathing cue begins.
export function drawGame(ctx, w, h, puzzle) {
  const bright = brightness(puzzle);
  const cx = w / 2;
  const cy = h * 0.52;
  const radius = Math.min(w, h) * 0.3;
  const moonR = Math.min(w, h) * 0.085;

  drawSky(ctx, w, h, puzzle.time, bright);
  drawMoon(ctx, cx, cy, moonR, bright);
  if (puzzle.phase === 'breathing' || puzzle.phase === 'asleep') {
    drawBreathing(ctx, cx, cy, radius, puzzle, bright);
  } else {
    drawRing(ctx, cx, cy, radius, puzzle, puzzle.time, bright);
  }
  drawText(ctx, w, h, puzzle, bright);

  // The night deepens as the session closes.
  const veil = puzzle.phase === 'play' ? (1 - bright) * 0.25 : 0.35;
  if (veil > 0) {
    ctx.fillStyle = `rgba(5, 7, 20, ${veil.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
}
