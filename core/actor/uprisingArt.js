import { partisanMixed, italianField } from './uniforms.js'
import { italianMovement } from './actionArt.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const four = ms => [ms, ms, ms, ms]

/** Standing supplements retain the combat atlas's scale and ground contact. */
const standing = (view, src, muzzle) => ({
  view, src, width: 440, height: 400, gutter: 4,
  anchor: { x: 220, y: 340 }, bounds: italianMovement.bounds, standingPixels: italianMovement.standingPixels,
  clips: {
    idle: { row: 0, ms: four(700), loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle },
  },
})
const italianStanding = standing('side', 'game-ready/vojnici/italijanski-strelac-standing.webp', { x: 270, y: 100, flash: .4 })
const italianStandingFront = standing('front', 'game-ready/vojnici/italijanski-strelac-standing-spreda.webp', { x: 125, y: 112, flash: .12 })

const reactions = (view, src) => ({
  view, src, width: 440, height: 400, gutter: 4,
  anchor: { x: 220, y: 340 }, bounds: italianMovement.bounds, standingPixels: italianMovement.standingPixels,
  clips: {
    hit: { row: 0, ms: [70, 80, 90, 80] },
    dead: { row: 1, ms: [100, 180, 220, 350] },
  },
})
const italianReactions = reactions('side', 'game-ready/vojnici/italijanski-strelac-reactions.webp')
const italianReactionsFront = reactions('front', 'game-ready/vojnici/italijanski-strelac-reactions-spreda.webp')
const italianRun = {
  view: 'side', src: 'game-ready/vojnici/italijanski-strelac-run.webp',
  width: 440, height: 400, gutter: 4, anchor: { x: 220, y: 340 }, bounds: italianMovement.bounds, standingPixels: italianMovement.standingPixels,
  clips: { run: { row: 0, ms: Array(8).fill(80), stride: 1.8, loop: true } },
}
const italianRiseFront = {
  view: 'front', src: 'game-ready/vojnici/italijanski-strelac-rise-spreda.webp',
  width: 440, height: 400, gutter: 4, anchor: { x: 220, y: 340 }, bounds: italianMovement.bounds, standingPixels: italianMovement.standingPixels,
  clips: { standUp: { row: 0, ms: four(150) } },
}

/** The Italian rifleman's clips share one measured adult scale and foot anchor within the skirmisher's body box. */
const italianRifleman = {
  uniform: italianField, firearm: 'carcanoM91',
  view: 'side', src: 'game-ready/vojnici/italijanski-strelac-sprites.webp', sound: gunSounds.rifle.shot, soundVolume: .25,
  width: 440, height: 400, gutter: 4, anchor: { x: 220, y: 340 }, bounds: italianMovement.bounds, standingPixels: italianMovement.standingPixels,
  clips: {
    crouch: { row: 0, ms: four(350), loop: true },
    crouchAttack: { row: 1, ms: four(100), muzzle: { x: 306, y: 186, flash: .38 } },
    crouchHit: { row: 2, ms: [70, 80, 90, 80] },
    crouchDead: { row: 3, ms: four(200) },
  },
  parts: [italianMovement, italianStanding, italianReactions, italianRun],
}

export const italianRiflemanFront = {
  ...italianRifleman, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-spreda.webp',
  parts: [{ ...italianMovement, clips: { walk: italianMovement.clips.walk } }, italianStandingFront,
    italianReactionsFront, italianRun, italianRiseFront],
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
