import { partisanMovement } from './actionArt.js'

/** The Italian rifleman shares the skirmisher's 88 × 80 display size; the sheet retains detail at 5×. */
const italianRifleman = {
  view: 'side',
  src: 'game-ready/vojnici/italijanski-strelac-sprites.webp',
  names: ['idle', 'attack', 'hit', 'dead'],
  columns: 4,
  durations: { idle: 1.4, attack: .4, dead: .8 },
  width: 440, height: 400, gutter: 4,
  baseline: .85,
  muzzle: { x: 356, y: 175 },
  defaultAnimation: 'idle',
}

// The hit row already has the same dimensions and ground registration as idle.
const hitBounds = [0, 0, italianRifleman.width, italianRifleman.height]
export const italianRiflemanHit = {
  ...italianRifleman,
  bounds: hitBounds, referenceBounds: hitBounds,
  referenceSize: [italianRifleman.width, italianRifleman.height],
  clips: { hit: { row: 2, ms: [70, 80, 90, 80] } },
}

export const italianRiflemanFront = {
  ...italianRifleman, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-spreda.webp',
  muzzle: { x: 127, y: 184 },
}
export const italianRiflemanViews = { side: italianRifleman, front: italianRiflemanFront }
export const italianRiflemanHits = {
  side: italianRiflemanHit,
  front: { ...italianRiflemanHit, ...italianRiflemanFront, clips: italianRiflemanHit.clips },
}

/** Measurements of the art, kept by hand. */
export default {
  italianRifleman,
  'partisanCrew': {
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
  'rifleman': {
    ...partisanMovement,
    view: 'side',
    'names': [
      'idle',
      'attack'
    ],
    'columns': 4,
    'durations': {
      'idle': 1.4,
      'attack': 0.4
    },
    'baseline': partisanMovement.anchor.y / partisanMovement.height,
    'footOffset': 26,
    'defaultAnimation': 'idle'
  },
}
