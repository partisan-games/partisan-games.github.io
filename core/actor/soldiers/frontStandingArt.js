// Measurements of the art, kept by hand.
export const germanTrenchArt = {
  view: 'front',
  src: 'game-ready/vojnici/nemac-u-rovu.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 120, y: 196 }, standingPixels: 180, pixelsPerMetre: 100, muzzle: [120, 58], stride: 1.3,
  cover: { top: 16, height: 76 }, sound: 'rafal.mp3', soundLoops: true,
  clips: {
    idle: { row: 0, ms: [1000] },
    walkLeft: { row: 1, ms: [180, 180, 180, 180], loop: true },
    walkRight: { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [60, 60, 60, 60], loop: true },
    hit: { row: 4, ms: [80, 80, 80, 100] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}

/** The chetnik seen from the front, in the same standard clips. */
export const chetnikTrenchArt = {
  view: 'front',
  src: 'game-ready/vojnici/cetnik-strelac-spreda-sprites.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 120, y: 196 }, standingPixels: 180, pixelsPerMetre: 100, muzzle: [120, 55], stride: 1.3,
  cover: { top: 16, height: 76 }, sound: 'rafal.mp3', soundLoops: true,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    walkLeft: { row: 1, ms: [180, 180, 180, 180], loop: true },
    walkRight: { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [60, 60, 60, 60], loop: true },
    hit: { row: 4, ms: [80, 80, 80, 100] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}
