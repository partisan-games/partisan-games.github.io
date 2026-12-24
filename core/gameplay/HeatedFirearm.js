import Firearm from './Firearm.js'

/**
 * How its barrels heat: they bear `sustained` rounds a minute for good, as automatic guns are held to about 100 rounds
 * a minute a barrel to let the heat go (Wikipedia, 2 cm Flak 30/38/Flakvierling), so faster fire heats them, and
 * `rounds` more than that make them too hot to fire until they have cooled to `resume` of that heat. The rounds are the
 * game's choice; no source gives them.
 */
export const barrelHeat = { sustained: 400, rounds: 240, resume: .75 }

/**
 * A gun, of the kind `firearmOf` gives, whose barrels heat with each shot and cool all the time: once too hot it does
 * not fire until they have cooled. Its `heat` goes from 0, cold, to 1, too hot.
 */
export default class HeatedFirearm extends Firearm {
  constructor(kind, { sustained, rounds, resume } = barrelHeat) {
    super(kind)
    this.heatOfShot = 1 / rounds
    this.cooling = sustained / 60 / rounds
    this.resume = resume
    this.heat = 0
    this.overheated = false
  }

  /**
   * How far it is from firing again: cooling once too hot, or else reloading. Between two rounds of its fast fire it
   * counts as ready, so a bar of it stays dark through a burst.
   */
  get readiness() {
    if (this.overheated) return Math.min(1, (1 - this.heat) / (1 - this.resume))
    return this.reloading ? super.readiness : 1
  }

  pull(held, dt, canFire = true) {
    this.heat = Math.max(0, this.heat - this.cooling * dt)
    if (this.overheated && this.heat <= this.resume) this.overheated = false
    // too hot, it still reloads but does not fire
    if (!super.pull(held, dt, canFire && !this.overheated)) return false
    this.heat += this.heatOfShot
    if (this.heat >= 1) {
      this.heat = 1
      this.overheated = true
    }
    return true
  }
}
