/**
 * The chance a second that a waiting soldier rises to fire, the seconds of his burst, and the seconds a round striking
 * his cover keeps him down, as fire pins a man in Brothers in Arms.
 */
export const coverFighter = { rise: .15, burst: 1.5, pinned: 3 }

/** A machine gunner in his nest rises more often and holds his burst longer, his gun the `firearm` of his body. */
export const machineGunNest = { rise: .3, burst: 4, firearm: 'mg34' }

/**
 * Fights a soldier from where he stands: while he waits, now and then he rises to fire at one of the living
 * `targets` within `range` metres that he `sees`, an array the scene keeps, picked by `random`; after a burst he ducks
 * again, and at once if his target falls or `clearShot(body, target)` says it has ducked out of his shot. Pinned by
 * fire, he ducks and does not rise until it has passed.
 */
export default class CoverFighter {
  constructor(body, { targets, range = Infinity, sees = () => true, clearShot = () => true, rise = coverFighter.rise,
    burst = coverFighter.burst, random = Math.random }) {
    Object.assign(this, { body, targets, range, sees, clearShot, rise, burst, random })
    this.pinned = 0
  }

  /** A round strikes his cover: he ducks, if up, and stays down for `seconds` from now, unless already pinned longer. */
  pin(seconds = coverFighter.pinned) {
    this.pinned = Math.max(this.pinned, seconds)
    if (this.body.state === 'aim' || this.body.state === 'attack') this.body.ceaseFire()
  }

  update(dt, target) {
    const { body } = this
    if (body.dead) return
    this.pinned = Math.max(0, this.pinned - dt)
    if (this.pinned > 0) return
    const firing = body.state === 'aim' || body.state === 'attack'
    if (firing && (!body.target?.alive || !this.clearShot(body, body.target))) return body.ceaseFire()
    if (body.state === 'attack' && body.stateTime >= this.burst) return body.ceaseFire()
    if (body.state !== 'idle' || this.random() >= this.rise * dt) return
    if (target === undefined) this.openFire()
    else if (target?.alive) body.fireAt(target)
  }

  /** He rises at once to fire at one of the living targets within range that he sees, unless he is busy or pinned. */
  openFire() {
    const { body } = this
    if (body.dead || body.state !== 'idle' || this.pinned > 0) return
    const living = this.targets.filter(target => target.alive && Math.hypot(target.x - body.x, target.z - body.z) <= this.range
      && this.sees(body, target))
    if (living.length) body.fireAt(living[Math.floor(this.random() * living.length)])
  }
}
