import Flame, { flame } from '../Flame.js'

/** A small, finite release of grey smoke using the shared particles, with no fire or sound. */
export default class FadingSmoke extends Flame {
  constructor({ duration = 1.5, rate = 10 } = {}) {
    super(0, 0, { reuseParticles: true })
    Object.assign(this, { duration, rate })
    this.age = duration
    this.remainder = 0
  }

  start(x, y) {
    this.clear()
    this.x = x
    this.y = y
    this.age = 0
    this.remainder = 0
  }

  spawn(dt) {
    this.remainder += Math.max(0, Math.min(dt, this.duration - this.age)) * this.rate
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
