import { germanLateInfantry } from '../uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

// Measurements of the art, kept by hand.
export const coveredMachineGunner = {
  view: 'front', uniform: germanLateInfantry, firearm: 'mp40',
  src: 'game-ready/vojnici/otpisani-machine-gunner-pixel-sprites.webp',
  width: 288,
  height: 256,
  gutter: 4,
  anchor: { x: 144, y: 244 },
  standingPixels: 285,
  muzzle: [141, 114],
  targetPixels: { idle: 200, attack: 215 },
  sound: gunSounds.burst.shot, stride: 1, burst: 1.2,
  clips: {
    idle: { row: 0, frameColumns: [0, 1, 0, 1], ms: [700, 700, 700, 700], loop: true },
    'walkLeft': { row: 1, ms: [170, 170, 170, 170], loop: true },
    'walkRight': { row: 2, ms: [170, 170, 170, 170], loop: true },
    attack: { row: 3, ms: [50, 50, 50, 50], loop: true },
    hit: { row: 4, ms: [70, 90, 100, 100] },
    dead: { row: 5, ms: [120, 160, 180, 340] },
  },
}

export const submachineGunner = {
  sound: gunSounds.burst.shot, stride: 1.36, burst: .8,
  view: 'front', uniform: germanLateInfantry, firearm: 'mp40',
  src: 'game-ready/vojnici/otpisani-submachine-gunner-pixel-sprites.webp',
  width: 256,
  height: 256,
  gutter: 4,
  anchor: { x: 128, y: 244 },
  standingPixels: 231,
  muzzle: [128, 70],
  clips: {
    idle: { row: 0, frameColumns: [0, 1, 3, 1], ms: [700, 700, 700, 700], loop: true },
    'walkLeft': { row: 1, ms: [170, 170, 170, 170], loop: true },
    'walkRight': { row: 2, ms: [170, 170, 170, 170], loop: true },
    attack: { row: 3, ms: [50, 50, 50, 50], loop: true },
    hit: { row: 4, ms: [70, 90, 100, 100] },
    dead: { row: 5, ms: [120, 160, 180, 340] },
  },
}

const frontEnemyArt = {
  submachineGunner,
  machineGunner: coveredMachineGunner,
  'rifleman': {
    view: 'front', uniform: germanLateInfantry, firearm: 'kar98k',
    sound: gunSounds.rifle.shot, stride: 1.27,
    'src': 'game-ready/vojnici/otpisani-rifleman-pixel-sprites.webp',
    'width': 512,
    'height': 512,
    'gutter': 4,
    'anchor': {
      'x': 256,
      'y': 496
    },
    'standingPixels': 421,
    'muzzle': [
      273.1165501165501,
      163.5081585081585
    ],
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          250,
          250,
          250,
          250
        ],
        'loop': true
      },
      'walkLeft': {
        'row': 1,
        'ms': [
          180,
          180,
          180,
          180
        ],
        'loop': true
      },
      'walkRight': {
        'row': 2,
        'ms': [
          180,
          180,
          180,
          180
        ],
        'loop': true
      },
      'attack': {
        'row': 3,
        'ms': [
          100,
          160,
          360,
          580
        ],
        'loop': true
      },
      'hit': {
        'row': 4,
        'ms': [
          80,
          80,
          80,
          80
        ]
      },
      'dead': {
        'row': 5,
        'ms': [
          120,
          180,
          200,
          300
        ]
      }
    }
  },
  'sentry': {
    view: 'front', uniform: germanLateInfantry, firearm: 'kar98k',
    sound: gunSounds.rifle.shot, stride: 1.34,
    'src': 'game-ready/vojnici/otpisani-sentry-pixel-sprites.webp',
    'width': 512,
    'height': 512,
    'gutter': 4,
    'anchor': {
      'x': 256,
      'y': 496
    },
    'standingPixels': 448,
    'muzzle': [
      258.58490566037733,
      138.52830188679246
    ],
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          1000
        ],
        'loop': true
      },
      'walkLeft': {
        'row': 1,
        'ms': [
          180,
          180,
          180,
          180
        ],
        'loop': true
      },
      'walkRight': {
        'row': 2,
        'ms': [
          180,
          180,
          180,
          180
        ],
        'loop': true
      },
      'attack': {
        'row': 3,
        'ms': [
          100,
          160,
          360,
          580
        ],
        'loop': true
      },
      'hit': {
        'row': 4,
        'ms': [
          80,
          80,
          80,
          80
        ]
      },
      'dead': {
        'row': 5,
        'ms': [
          120,
          180,
          200,
          300
        ]
      }
    }
  }
}

/** The rifleman is drawn only from the front; his body's box, half as wide as he is tall, was measured on his picture. */
const { rifleman } = frontEnemyArt
const riflemanBounds = [151, 75, 361, 496]
const riflemanWalk = {
  ...rifleman, view: 'side', bounds: riflemanBounds,
  clips: { walk: rifleman.clips.walkRight, walkLeft: rifleman.clips.walkLeft },
}
const riflemanFront = {
  ...rifleman, bounds: riflemanBounds,
  clips: {
    idle: rifleman.clips.idle,
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { ...rifleman.clips.attack, loop: false, muzzle: { x: rifleman.muzzle[0], y: rifleman.muzzle[1], flash: .12 } },
    hit: rifleman.clips.hit,
    dead: rifleman.clips.dead,
  },
  parts: [riflemanWalk],
}

export const riflemanViews = { front: riflemanFront }

/** Both combat views retain this winter outfit and the original standing scale. */
const sentryUniform = { ...frontEnemyArt.sentry.uniform, name: 'Zimski šinjel, šlem i šal',
  note: 'Šinjel je nacrtan smeđe, a nemački šinjel je sivozelen.' }
const sentryWalk = {
  ...frontEnemyArt.sentry, uniform: sentryUniform, view: 'side', bounds: [144, 48, 368, 496],
  clips: { walk: frontEnemyArt.sentry.clips.walkRight, walkLeft: frontEnemyArt.sentry.clips.walkLeft },
}
const sentryFront = {
  ...frontEnemyArt.sentry, uniform: sentryUniform, bounds: [144, 48, 368, 496],
  clips: {
    idle: frontEnemyArt.sentry.clips.idle,
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { ...frontEnemyArt.sentry.clips.attack, ms: [80, 80, 80, 80], loop: false,
      muzzle: { x: frontEnemyArt.sentry.muzzle[0], y: frontEnemyArt.sentry.muzzle[1], flash: .12 } },
    hit: frontEnemyArt.sentry.clips.hit,
    dead: frontEnemyArt.sentry.clips.dead,
  },
  parts: [sentryWalk],
}
const sentrySide = {
  uniform: sentryUniform, view: 'side', firearm: frontEnemyArt.sentry.firearm,
  src: 'game-ready/vojnici/otpisani-strazar-bocno.webp',
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  bounds: [99, 28, 189, 208], standingPixels: 180, stride: frontEnemyArt.sentry.stride,
  sound: gunSounds.rifle.shot, soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: sentryFront.clips.attack.ms, muzzle: { x: 230, y: 70, flash: .3 } },
    hit: { row: 2, ms: [80, 80, 80, 80] },
    dead: { row: 3, ms: [120, 180, 200, 300] },
  },
  parts: [sentryWalk],
}

/** The same sentry: original frontal art, new side combat art and one shared walk. */
export const sentryViews = { front: sentryFront, side: sentrySide }
/** The submachine gunner keeps the same gait in both combat views. */
const submachineWalk = {
  ...submachineGunner, view: 'side', bounds: [70, 13, 186, 244],
  clips: { walk: submachineGunner.clips.walkRight, walkLeft: submachineGunner.clips.walkLeft },
}
const submachineFront = {
  ...submachineGunner, bounds: [70, 13, 186, 244], soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: submachineGunner.clips.idle,
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 3, ms: [25, 25, 25, 25], loop: true, muzzle: { x: 128, y: 70, flash: .12 } },
    hit: submachineGunner.clips.hit,
    dead: submachineGunner.clips.dead,
  },
  parts: [submachineWalk],
}
const submachineSide = {
  uniform: submachineGunner.uniform, view: 'side', firearm: submachineGunner.firearm,
  src: 'game-ready/vojnici/otpisani-automatar-bocno.webp',
  width: 320, height: 272, gutter: 4, anchor: { x: 160, y: 256 },
  bounds: [102, 25, 218, 256], standingPixels: 231, stride: submachineGunner.stride,
  sound: gunSounds.burst.shot, soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: { row: 0, frameColumns: [0, 1, 0, 1], ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: [25, 25, 25, 25], loop: true, muzzle: { x: 254, y: 77, flash: .3 } },
    hit: { row: 2, ms: [70, 90, 100, 100] },
    dead: { row: 3, ms: [120, 160, 180, 340] },
  },
  parts: [submachineWalk],
}

export const submachineViews = { front: submachineFront, side: submachineSide }
/** 285 px is the standing reference; the actual kneeling figure stays about 200 px tall. */
const coveredWalk = {
  ...coveredMachineGunner, view: 'side', bounds: [73, -41, 215, 244],
  clips: { walk: coveredMachineGunner.clips.walkRight, walkLeft: coveredMachineGunner.clips.walkLeft },
}
const coveredFront = {
  ...coveredMachineGunner, bounds: [73, -41, 215, 244], soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: coveredMachineGunner.clips.idle,
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 3, ms: [25, 25, 25, 25], loop: true, muzzle: { x: 141, y: 114, flash: .12 } },
    hit: coveredMachineGunner.clips.hit,
    dead: coveredMachineGunner.clips.dead,
  },
  parts: [coveredWalk],
}
const coveredSide = {
  uniform: coveredMachineGunner.uniform, view: 'side', firearm: coveredMachineGunner.firearm,
  src: 'game-ready/vojnici/otpisani-mitraljezac-bocno.webp',
  width: 320, height: 256, gutter: 4, anchor: { x: 160, y: 244 },
  bounds: [89, -41, 231, 244], standingPixels: 285, targetPixels: { idle: 200, attack: 200 },
  stride: coveredMachineGunner.stride, sound: gunSounds.burst.shot, soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: { row: 0, frameColumns: [0, 3, 0, 3], ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: [25, 25, 25, 25], loop: true, muzzle: { x: 258, y: 101, flash: .3 } },
    hit: { row: 2, ms: [70, 90, 100, 100] },
    dead: { row: 3, ms: [120, 160, 180, 340] },
  },
  parts: [coveredWalk],
}

export const coveredGunnerViews = { front: coveredFront, side: coveredSide }
export default frontEnemyArt
