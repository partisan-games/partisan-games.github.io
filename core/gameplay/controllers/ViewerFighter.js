import { bulletDamage } from '../durability.js'
import { frontSoldier, harmAt } from '../bodies/soldiers/FrontSoldier.js'

/**
 * He aims `aimTime` seconds after he rises, then fires `rounds` rounds or for `burst` seconds, whichever ends first,
 * and hides, or, with `again` seconds, aims that long and fires again.
 */
export const viewerFighter = { rise: 0, aimTime: frontSoldier.aimTime, rounds: Infinity, burst: Infinity, again: Infinity }

/**
 * Fights a `SideSoldier` of a game seen from the front, who fires at the viewer, the `target` with `alive` and
 * `takeHit`: while hidden, with the chance `rise` a second, picked by `random`, he rises and aims `aimTime` seconds,
 * then fires his gun until `rounds` rounds or `burst` seconds have gone, and hides again, or stays up to fire again
 * after `again` seconds of aiming; he hides at once when the target falls. Each of
 * his rounds deals its damage at the `hitShare` of a soldier seen from the front, less from afar (`harmAt`); his gun
 * fires no bullets of its own. The game may raise him at once (`raise`), make him fire without aiming (`fire`) or
 * hide him (`duck`); `risen` tells whether he can be shot.
 */
export default class ViewerFighter {
  constructor(body, { target, rise = viewerFighter.rise, aimTime = viewerFighter.aimTime, rounds = viewerFighter.rounds,
    burst = viewerFighter.burst, again = viewerFighter.again, random = () => Math.random() }) {
    Object.assign(this, { body, target, rise, aimTime, rounds, burst, again, random })
    this.shots = body.shotsFired
    this.fired = 0
    this.aimed = 0
  }

  /** Whether he is up, aiming or firing, out of his cover. */
  get risen() {
    const { body } = this
    return body.alive && (body.aiming || body.state === 'attack')
  }

  /** He rises to aim, if he is hidden and alive. */
  raise() {
    const { body } = this
    if (body.dead || body.state !== 'idle' || body.aiming) return
    body.aiming = true
    this.aimed = 0
  }

  /** He fires at once, without aiming first. */
  fire() {
    const { body } = this
    if (body.dead) return
    body.aiming = false
    this.fired = 0
    body.setState('attack')
  }

  /** After his burst he hides, or aims `again` seconds before the next. */
  rest() {
    if (this.again === Infinity) return this.duck()
    this.body.setState('idle')
    this.body.aiming = true
    this.aimed = this.aimTime - this.again
  }

  duck() {
    this.body.aiming = false
    this.body.setState('idle')
  }

  update(dt) {
    const { body, target } = this
    if (body.dead) {
      body.aiming = false
      return
    }
    const shots = body.shotsFired - this.shots
    this.shots = body.shotsFired
    if (shots && target.alive) {
      const distance = 'x' in target ? Math.hypot(target.x - body.x, target.y - body.y, target.z - body.z) : 0
      target.takeHit(bulletDamage(target, body.kind.weapon.damage) * frontSoldier.hitShare * harmAt(distance) * shots, body)
    }
    if (body.state === 'attack') {
      this.fired += shots
      if (!target.alive) this.duck()
      else if (this.fired >= this.rounds || body.stateTime >= this.burst) this.rest()
    } else if (body.aiming) {
      if ((this.aimed += dt) >= this.aimTime) this.fire()
    } else if (body.state === 'idle' && this.random() < this.rise * dt) this.raise()
  }
}
