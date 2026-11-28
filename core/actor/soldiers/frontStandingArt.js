// Measurements of the art, kept by hand.
export const germanTrenchArt = {
  src: 'game-ready/vojnici/nemac-u-rovu.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 120, y: 196 }, standingPixels: 180, muzzle: [120, 58], stride: 1.3,
  clips: {
    idle: { row: 0, ms: [1000] },
    'walk-left': { row: 1, ms: [180, 180, 180, 180], loop: true },
    'walk-right': { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [60, 60, 60, 60], loop: true },
    hit: { row: 4, ms: [80, 80, 80, 100] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}

export default {
  'width': 208,
  'height': 188,
  'anchor': {
    'x': 104.0,
    'y': 186
  },
  'standingHeight': 180,
  'pixelsPerMetre': 100
}
