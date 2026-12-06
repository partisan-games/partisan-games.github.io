import { partisanMixed } from '../uniforms.js'

import { grenadeThrow } from '/core/gameplay/bodies/soldiers/SideSoldier.js'

/** The throw's frames as drawn, in milliseconds, played faster or slower to last as long as his throw. */
const throwFrames = [100, 100, 100, 100, 80, 100, 100, 120]
const throwScale = grenadeThrow.duration * 1000 / throwFrames.reduce((sum, ms) => sum + ms)

const hitArt = {
  view: 'side', src: 'game-ready/vojnici/bombas-original-hit.webp',
  width: 256, height: 256, gutter: 4, anchor: { x: 128, y: 128 }, bounds: [45.5, 33, 210.5, 213], standingPixels: 180,
  clips: { hit: { row: 0, ms: [70, 80, 80, 90] } },
}

/** The refined original grenadier, his throw the third row of the same atlas; he walks 3.2 m a cycle of steps. */
export const grenadierArt = {
  uniform: partisanMixed,
  view: 'side', src: 'game-ready/vojnici/bombas-original-dorada.webp',
  width: 256, height: 256, gutter: 4, anchor: { x: 128, y: 128 }, bounds: [45.5, 33, 210.5, 213], standingPixels: 180,
  stride: 3.2, sound: 'grenade-throw.mp3', soundVolume: .65, stepVolume: 1, hitSound: 'body-impact-01.mp3', bleeds: true,
  releaseHand: { x: 165.5, y: 45.5 },
  parts: [hitArt],
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    dead: { row: 0, frameColumns: [4, 5, 6, 7], ms: [150, 150, 150, 150] },
    walk: { row: 1, ms: Array(8).fill(100), loop: true },
    attack: { row: 2, ms: throwFrames.map(ms => ms * throwScale) },
  },
}

export const grenadier2Art = { ...grenadierArt, src: 'game-ready/vojnici/bombas-2-sprites.webp',
  parts: [{ ...hitArt, src: 'game-ready/vojnici/bombas-2-hit.webp' }],
  clips: { ...grenadierArt.clips, idle: { row: 0, ms: [150, 150, 150, 150], loop: true } } }
