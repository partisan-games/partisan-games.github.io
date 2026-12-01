import Flame, { flame } from '../Flame.js'

/**
 * Seconds the smoke comes out, puffs a second, their px per second up and at most to a side, their life and size: a
 * thin trail of small puffs that keeps rising for a while, slower than a fire's smoke, as nothing burns.
 */
const puff = { duration: 3, perSecond: 30, rise: flame.speed / 2, drift: flame.speed / 8,
  life: flame.life * 2, size: flame.size / 2 }

/** A short release of grey smoke that rises and fades, with no fire or sound. */
export default class FadingSmoke extends Flame {
  constructor() {
    super(0, 0, { reuseParticles: true, life: puff.life, size: puff.size })
    this.age = puff.duration
    this.remainder = 0
  }

  start(x, y) {
    this.clear()
    this.x = x
    this.y = y
    this.age = 0
    this.remainder = 0
  }

  /** Up, at between half and the whole `rise`, and only a little to a side. */
  velocity() {
    return { dx: (Math.random() * 2 - 1) * puff.drift, dy: -puff.rise * (.5 + Math.random() / 2) }
  }

  spawn(dt) {
    this.remainder += Math.max(0, Math.min(dt, puff.duration - this.age)) * puff.perSecond
    this.age += dt
    while (this.remainder >= 1) {
      super.spawn(1 / flame.perSecond)
      this.remainder--
    }
  }

  render() {
    super.render(true)
  }
}
