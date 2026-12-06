/**
 * The sounds of the train and the station, none of them placed in the world, so they play in the opening picture too:
 * wind through the firs all the way and birds until the fight; a chuff of steam every `chuff.apart` metres the train
 * runs, so it quickens with it, and wheels clacking over a rail joint as each of the two bogies under the gun reaches
 * one, `bogies` metres apart; the locomotive's whistle, each `signal` its blasts at their seconds: one long and two short
 * on leaving the station, one long as it stands before the felled fir, and two short as it goes on (owner);
 * and the late fighter's steps on the gravel. The steam is `fight` as loud at the gun, at
 * the back of the train, as in the picture beside the locomotive.
 */
export const trainSounds = {
  wind: 'wind.mp3', birds: 'birds-forest.mp3',
  chuff: { file: 'steam-chuff.mp3', apart: 2, fight: .45 },
  wheels: { file: 'train-wheels.mp3', bogies: 5, volume: .7 },
  whistle: { long: 'steam-whistle.mp3', short: 'steam-whistle-short.mp3' },
  signals: {
    depart: [[0, 'long'], [1.7, 'short'], [2.3, 'short']],
    stop: [[0, 'long']],
    go: [[0, 'short'], [.6, 'short']],
  },
  steps: Array.from({ length: 12 }, (_, i) => `footstep-gravel-${String(i + 1).padStart(2, '0')}.mp3`),
}

/**
 * Plays the train's events through `emit(file, options)` as `update` is told how far the train has travelled; `rail`
 * is the length of a rail, between its joints. A jump down the line, as a skipped picture, sounds no backlog.
 */
export default class TrainSounds {
  constructor({ emit, rail, random = Math.random }) {
    Object.assign(this, { emit, rail, random })
    this.loudness = 1
    this.travel = 0
    this.whistles = []
    this.time = 0
  }

  play(file, volume = 1) {
    this.emit(file, { profile: 'ambience', beforeStart: true, volume })
  }

  /** The steam's loudness from then on: as in the picture, or as heard at the gun. */
  atGun() {
    this.loudness = trainSounds.chuff.fight
  }

  /** The locomotive whistles its `signal` of `trainSounds.signals`. */
  whistle(signal) {
    this.whistles = trainSounds.signals[signal].map(([second, blast]) => [this.time + second, trainSounds.whistle[blast]])
  }

  step() {
    const { steps } = trainSounds
    this.play(steps[Math.floor(this.random() * steps.length)])
  }

  update(dt, travel) {
    this.time += dt
    const { chuff, wheels } = trainSounds
    while (this.whistles.length && this.whistles[0][0] <= this.time) this.play(this.whistles.shift()[1], this.loudness)
    // how many marks `every` metres apart, `behind` the train's front, it has passed since the last frame
    const passed = (every, behind = 0) => Math.floor((travel - behind) / every) - Math.floor((this.travel - behind) / every)
    const jumped = travel - this.travel > this.rail
    if (!jumped) {
      for (let n = passed(chuff.apart); n > 0; n--) this.play(chuff.file, this.loudness)
      for (let n = passed(this.rail) + passed(this.rail, wheels.bogies); n > 0; n--) this.play(wheels.file, wheels.volume)
    }
    this.travel = travel
  }
}
