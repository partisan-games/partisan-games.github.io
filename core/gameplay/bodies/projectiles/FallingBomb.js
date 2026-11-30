import Bullet from './Bullet.js'
import { bombPull } from './Bomb.js'
import { hits } from '../../durability.js'

/** Seconds a dropped bomb falls before it is spent, long enough to reach the ground from a bomber's height. */
export const fallingBomb = { life: 5 }

/**
 * A bomb a plane drops in a 3D world: it falls from where it is let go, pulled down as `Bomb`, and bursts where it hits
 * a target or comes down to the ground that `groundAt(x, z)` gives. `bursts` counts its bursts, so a view can show each
 * one where the bomb stopped.
 */
export default class FallingBomb extends Bullet {
  constructor({ groundAt = () => 0, ...rest } = {}) {
    super({ life: fallingBomb.life, damage: { min: hits.bomb.damage, max: hits.bomb.damage }, explosive: true, ...rest })
    this.groundAt = groundAt
    this.bursts = 0
  }

  update(dt) {
    if (this.state === 'flight') this.vy -= bombPull(this.gravity) * dt
    super.update(dt)
    if (this.state !== 'flight') return
    const ground = this.groundAt(this.x, this.z)
    if (this.y > ground) return
    this.y = ground
    this.bursts++
    this.setState('idle')
  }

  strike(hit) {
    super.strike(hit)
    this.bursts++
  }
}
