// Measurements of the art, kept by hand.
export default {
  machineGunner: { shotInterval: 1.8, sound: 'rafal.mp3', stride: 1, burstDuration: 1.2, burstShotInterval: .1 },
  submachineGunner: { shotInterval: 1.4, sound: 'rafal.mp3', stride: 1.36, burstDuration: .8, burstShotInterval: .1 },
  'rifleman': {
    'shotInterval': 1.2,
    'sound': 'rifle.mp3',
    'stride': 1.27
  },
  'sentry': {
    'shotInterval': 1.2,
    'sound': 'rifle.mp3',
    'stride': 1.34,
    'allowedSeasons': [
      'winter'
    ]
  }
}
