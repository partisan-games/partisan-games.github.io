// Measurements of the art, kept by hand.
export const coveredMachineGunner = {
  view: 'front',
  src: 'game-ready/vojnici/otpisani-machine-gunner-pixel-sprites.webp',
  width: 288,
  height: 256,
  gutter: 4,
  anchor: { x: 144, y: 244 },
  standingPixels: 285,
  muzzle: [141, 114],
  attackMuzzles: [[141, 114], [143, 112], [141, 112], [144, 116]],
  targetPixels: { idle: 200, attack: 215 },
  sound: 'rafal.mp3', stride: 1, burst: 1.2, burstShotInterval: .1,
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
  sound: 'rafal.mp3', stride: 1.36, burst: .8, burstShotInterval: .1,
  view: 'front',
  src: 'game-ready/vojnici/otpisani-submachine-gunner-pixel-sprites.webp',
  width: 256,
  height: 256,
  gutter: 4,
  anchor: { x: 128, y: 244 },
  standingPixels: 231,
  muzzle: [128, 70],
  attackMuzzles: [[128, 70], [128, 62], [128, 57], [128, 73]],
  clips: {
    idle: { row: 0, frameColumns: [0, 1, 3, 1], ms: [700, 700, 700, 700], loop: true },
    'walkLeft': { row: 1, ms: [170, 170, 170, 170], loop: true },
    'walkRight': { row: 2, ms: [170, 170, 170, 170], loop: true },
    attack: { row: 3, ms: [50, 50, 50, 50], loop: true },
    hit: { row: 4, ms: [70, 90, 100, 100] },
    dead: { row: 5, ms: [120, 160, 180, 340] },
  },
}

export default {
  submachineGunner,
  machineGunner: coveredMachineGunner,
  'rifleman': {
    view: 'front',
    sound: 'rifle.mp3', stride: 1.27,
    'src': 'game-ready/vojnici/otpisani-rifleman-pixel-sprites.webp',
    'width': 512,
    'height': 512,
    'gutter': 4,
    'anchor': {
      'x': 256,
      'y': 496
    },
    'standingPixels': 421,
    'effectStandingPixels': 194,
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
    view: 'front',
    sound: 'rifle.mp3', stride: 1.34,
    'src': 'game-ready/vojnici/otpisani-sentry-pixel-sprites.webp',
    'width': 512,
    'height': 512,
    'gutter': 4,
    'anchor': {
      'x': 256,
      'y': 496
    },
    'standingPixels': 448,
    'effectStandingPixels': 194,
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
