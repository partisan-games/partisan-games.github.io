import { chetnikRiflemanViews } from '/core/actor/soldiers/cetnikArt.js'

export const sajkacaIdleViews = {
  side: {
    ...chetnikRiflemanViews.side,
    src: 'game-ready/vojnici/strelac-sajkaca-full/side.webp',
    width: 288, height: 224, gutter: 4,
    anchor: { x: 144, y: 208 }, bounds: [99, 28, 189, 208],
    standingPixels: 180, pixelsPerMetre: 100, parts: [],
    clips: {
      idle: { row: 0, ms: [750, 750, 750, 750], loop: true },
      walk: { row: 1, ms: [180, 180, 180, 180], loop: true },
      aim: { row: 2, ms: [750, 750, 750, 750], loop: true },
      attack: { row: 3, ms: [130, 70, 120, 140], muzzle: { x: 237, y: 61 } },
      hit: { row: 4, ms: [80, 90, 100, 130] },
      dead: { row: 5, ms: [120, 180, 200, 300] },
    },
  },
  front: {
    ...chetnikRiflemanViews.front,
    src: 'game-ready/vojnici/strelac-sajkaca-full/front.webp',
    width: 288, height: 224, gutter: 4,
    anchor: { x: 144, y: 208 }, bounds: [99, 28, 189, 208],
    standingPixels: 180, pixelsPerMetre: 100, parts: [],
    clips: {
      idle: { row: 0, ms: [750, 750, 750, 750], loop: true },
      walkLeft: { row: 1, ms: [180, 180, 180, 180], loop: true },
      walk: { row: 2, ms: [180, 180, 180, 180], loop: true },
      aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
      attack: { row: 3, ms: [60, 60, 60, 60], muzzle: { x: 134, y: 65, flash: .12 } },
      hit: { row: 4, ms: [80, 80, 80, 100] },
      dead: { row: 5, ms: [120, 180, 200, 300] },
    },
  },
}
