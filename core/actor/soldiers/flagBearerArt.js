import { partisanMixed, italianField } from '../uniforms.js'

const clips = {
  idle: { ms: [400, 400, 400, 400], loop: true },
  walk: { row: 1, ms: [160, 160, 160, 160], loop: true },
  hit: { row: 2, ms: [80, 80, 80, 80] },
  dead: { row: 3, ms: [120, 160, 180, 240] },
}

export default {
  partisan: {
    uniform: partisanMixed, firearm: 'mauserM24',
    view: 'side',
    src: 'game-ready/vojnici/partisan-bearer.webp',
    width: 352, height: 256, gutter: 4,
    anchor: { x: 144, y: 244 }, referencePixels: 240, poleAhead: 71, stride: .8,
    clips,
  },
  italian: {
    uniform: italianField,
    view: 'side',
    src: 'game-ready/vojnici/italian-bearer.webp',
    width: 352, height: 320, gutter: 4,
    anchor: { x: 144, y: 304 }, referencePixels: 282, poleAhead: 70, stride: .8,
    clips: { ...clips, idle: { frameColumns: [0, 1, 0, 1], ms: [700, 700, 700, 700], loop: true } },
  },
}
