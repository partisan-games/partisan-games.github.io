import Bullet from './Bullet.js'
import { hits } from '../../durability.js'

/** Seconds a missile flies before it is spent, and the damage of its burst, a rocket's. */
export const missile = { life: 5, damage: hits.rocket.damage }

/**
 * A missile: a bullet that bursts where it hits a target or comes down to the ground that `groundAt(x, z)` gives.
 * `bursts` counts its bursts, so a view can show each one where the missile stopped.
 */
export default class Missile extends Bullet {
  constructor({ groundAt = () => 0, ...rest } = {}) {
    super({ life: missile.life, damage: { min: missile.damage, max: missile.damage }, explosive: true, ...rest })
    this.groundAt = groundAt
    this.bursts = 0
  }

  /**
   * Flies on; a step that reaches the ground stops on it, still in flight, so what it passed through on the way is hit
   * first, and only the next step bursts it on the ground.
   */
  update(dt) {
    if (this.grounded && this.state === 'flight') {
      this.grounded = false
      this.from = null
      this.bursts++
      this.setState('idle')
      return
    }
    super.update(dt)
    if (this.state !== 'flight') return
    const ground = this.groundAt(this.x, this.z)
    if (this.y > ground) return
    this.y = ground
    this.grounded = true
  }

  strike(hit) {
    super.strike(hit)
    this.grounded = false
    this.bursts++
  }
}
