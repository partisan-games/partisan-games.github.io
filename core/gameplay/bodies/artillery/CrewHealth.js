import Health from '../../Health.js'
import { durability } from '../../durability.js'

/**
 * The men who serve a gun, `count` soldiers as tough as any: a bullet that hits the gun hits them, not its steel, and
 * when the last of them falls the gun is silent for good, as destroyed (owner, 2026-11-30: a strafing plane silences a
 * gun by its crew).
 */
export default class CrewHealth {
  constructor(gun, count = 2) {
    this.gun = gun
    this.health = new Health({ maximum: count * durability.soldier.health })
  }

  /** A bullet's `damage` on the gun falls on its crew; whether it hit one of them. */
  takeRound(damage) {
    if (!this.gun.alive) return false
    this.health.damage(damage)
    if (!this.health.alive) this.gun.takeHit(this.gun.health.current)
    return true
  }
}
