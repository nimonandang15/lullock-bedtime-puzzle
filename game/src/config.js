// Lullock's palette and pacing. Everything here is a slow number on purpose:
// nothing in the game rushes, flashes or startles. Times are seconds.
export const CONFIG = {
  petals: 8, // dream petals on the ring, one star each
  snapDegrees: 9, // a petal settles when its star is this close to its point
  dragDegreesPerPixel: 0.3, // how far a drag turns the ring
  keyDegreesPerSecond: 26, // arrow keys turn the ring, gently
  maxSpinDegreesPerSecond: 42, // the ring never spins faster than this
  settleGlowSeconds: 1.6, // how long a settling petal flares
  dimPerSettled: 0.075, // scene brightness lost per settled petal (8 -> ~0.40)
  breathInSeconds: 4, // breathing cue: inhale
  breathHoldSeconds: 1, // breathing cue: hold
  breathOutSeconds: 6, // breathing cue: exhale
  breaths: 3, // breathing cue: three slow breaths, then sleep well
  colors: {
    skyTop: '#0b1026',
    skyBottom: '#1b2350',
    star: '#e8ecff',
    moon: '#f4e9c8',
    moonGlow: '#e8d9a0',
    petal: '#7d8fd4',
    petalSettled: '#e9c979',
    constellation: '#5a6aa8',
    breathRing: '#c9d6ff',
    text: '#dfe6ff',
    textDim: '#9aa7d6',
  },
};
