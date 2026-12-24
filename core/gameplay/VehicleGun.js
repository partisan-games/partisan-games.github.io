/**
 * The gun of a vehicle passing by: once it may fire it waits `first` seconds, then fires every `interval` seconds, each
 * shot taking `damage` of its target's health, `shells` times at most; `sinceShot` is for the view.
 */
export default class VehicleGun {
  constructor({ interval, damage = 0, first = 1.5, shells = Infinity }) {
    Object.assign(this, { interval, damage, shells })
    this.wait = first
    this.sinceShot = Infinity
  }

  /**
   * Whether it fires in this step; it counts down only while it is `ready`, and `shoot()` tells whether the shot went,
   * so a gun with nothing to hit keeps its shell and fires as soon as it has.
   */
  update(dt, ready, shoot = () => true) {
    this.sinceShot += dt
    if (!ready || this.shells === 0) return false
    this.wait -= dt
    if (this.wait > 0 || !shoot()) return false
    // what this step overran is kept, so the shots keep their cadence; a long wait for a target is not
    this.wait = Math.max(this.wait, -dt) + this.interval
    this.shells--
    this.sinceShot = 0
    return true
  }
}
