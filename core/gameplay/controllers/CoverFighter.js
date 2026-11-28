/** The chance a second that a waiting soldier rises to fire, and the seconds of his burst. */
export const coverFighter = { rise: .15, burst: 1.5 }

/**
 * Fights a soldier from where he stands: while he waits, now and then he rises to fire at one of the living
 * `targets` within `range` metres that he `sees`, an array the scene keeps, picked by `random`; after a burst he ducks
 * again, and at once if his target falls or `clearShot(body, target)` says it has ducked out of his shot.
 */
export default class CoverFighter {
  constructor(body, { targets, range = Infinity, sees = () => true, clearShot = () => true, rise = coverFighter.rise,
    burst = coverFighter.burst, random = Math.random }) {
    Object.assign(this, { body, targets, range, sees, clearShot, rise, burst, random })
  }

  update(dt) {
    const { body } = this
    if (body.dead) return
    const firing = body.state === 'aim' || body.state === 'attack'
    if (firing && (!body.target?.alive || !this.clearShot(body, body.target))) return body.ceaseFire()
    if (body.state === 'attack' && body.stateTime >= this.burst) return body.ceaseFire()
    if (body.state !== 'idle' || this.random() >= this.rise * dt) return
    const living = this.targets.filter(target => target.alive && Math.hypot(target.x - body.x, target.z - body.z) <= this.range
      && this.sees(body, target))
    if (living.length) body.fireAt(living[Math.floor(this.random() * living.length)])
  }
}
