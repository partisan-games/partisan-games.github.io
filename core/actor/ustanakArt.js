import { partisanMixed, italianField } from './uniforms.js'
import { italianMovement } from './actionArt.js'

const four = ms => [ms, ms, ms, ms]

/** The Italian rifleman shares the skirmisher's 2.2 × 2 m box; the sheet retains detail at 5×, his walk in its own. */
const italianRifleman = {
  uniform: italianField, firearm: 'carcanoM91',
  view: 'side', src: 'game-ready/vojnici/italijanski-strelac-sprites.webp', sound: 'rifle.mp3', soundVolume: .25,
  width: 440, height: 400, gutter: 4, anchor: { x: 220, y: 340 }, bounds: [0, -60, 440, 340],
  clips: {
    crouch: { row: 0, ms: four(350), loop: true },
    crouchAttack: { row: 1, ms: four(100), muzzle: { x: 356, y: 175, flash: .54 } },
    crouchHit: { row: 2, ms: [70, 80, 90, 80] },
    crouchDead: { row: 3, ms: four(200) },
  },
  parts: [italianMovement],
}

export const italianRiflemanFront = {
  ...italianRifleman, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-spreda.webp',
  clips: { ...italianRifleman.clips,
    crouchAttack: { ...italianRifleman.clips.crouchAttack, muzzle: { x: 127, y: 184, flash: .12 } } },
}
export const italianRiflemanViews = { side: italianRifleman, front: italianRiflemanFront }

/** Measurements of the art, kept by hand. */
export default {
  'partisanCrew': {
    uniform: partisanMixed,
    view: 'side',
    'src': 'game-ready/artiljerija/partizanska-posada-sprites.webp',
    'names': [
      'idle',
      'load',
      'attack',
      'recoil'
    ],
    'columns': 4,
    'durations': {
      'idle': 1.4,
      'load': 0.75,
      'attack': 0.32,
      'recoil': 0.55
    },
    'width': 60,
    'height': 60,
    'baseline': 0.965,
    'footOffset': 26,
    'defaultAnimation': 'idle'
  },
  'italianCrew': {
    uniform: { ...italianField, branch: 'Artiljerija' },
    view: 'side',
    'src': 'game-ready/artiljerija/italijanska-posada-sprites.webp',
    'names': [
      'idle',
      'load',
      'attack',
      'recoil'
    ],
    'columns': 4,
    'durations': {
      'idle': 1.4,
      'load': 0.75,
      'attack': 0.32,
      'recoil': 0.55
    },
    'width': 60,
    'height': 60,
    'baseline': 0.965,
    'footOffset': 26,
    'defaultAnimation': 'idle'
  },
}
