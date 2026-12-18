import { hits } from '/core/gameplay/durability.js'
import Rounds, { leadOf, muzzleSpeed, velocityOf, wayTo } from './rounds.js'

/**
 * The "šarac" (MG 34) fitted to Kluz's Potez (Lazarević 2, pp. 43–44), on the rear ring, since it could not fire through
 * the propeller without a synchronizer: Mitracić fires a burst every `interval` seconds at the nearest living target
 * within `reach` metres and more than `ahead` radians off the nose, a round at `speed` led to where it will be, thrown
 * off by up to `spread` radians, which hits what it meets, for a machine gun's damage as the target's armour lets it
 * through (owner). The place is the owner's choice of the agent; the numbers are approximated.
 */
export const rearGun = { reach: 400, interval: 1, speed: muzzleSpeed.machineGun, spread: .02, ahead: Math.PI / 3, damage: hits.machineGun.damage }

const still = { x: 0, y: 0, z: 0 }

/** Mitracić's fire from `plane` at `targets` while it flies; `shots` counts the bursts, for a view to hear. */
export default class RearGun {
  constructor(plane, targets, random = Math.random) {
    Object.assign(this, { plane, targets, random, wait: 0, shots: 0 })
    this.rounds = new Rounds({ ...rearGun, random })
  }

  /** The nearest living target within reach and out of the nose's way, and its distance. */
  aimed() {
    const { plane } = this
    let best = null, nearest = rearGun.reach
    for (const target of this.targets) {
      if (!target.alive) continue
      const dx = target.x - plane.x, dz = target.z - plane.z
      const distance = Math.hypot(dx, target.y - plane.y, dz)
      if (distance > nearest) continue
      const turn = Math.atan2(-dz, dx) - plane.yaw
      const off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))
      if (off <= rearGun.ahead) continue
      best = target
      nearest = distance
    }
    return best && { target: best, distance: nearest }
  }

  update(dt) {
    this.wait = Math.max(0, this.wait - dt)
    this.rounds.update(dt, this.targets)
    const { plane } = this
    if (this.wait > 0 || !plane.alive || !plane.airborne) return
    const aimed = this.aimed()
    if (!aimed) return
    this.wait = rearGun.interval
    this.shots++
    // he leads the target by how it moves against the plane, whose way his rounds keep
    const own = velocityOf(plane), theirs = aimed.target.airborne ? velocityOf(aimed.target) : still
    const against = { x: theirs.x - own.x, y: theirs.y - own.y, z: theirs.z - own.z }
    this.rounds.fire(plane, wayTo(plane, leadOf(plane, aimed.target, against, rearGun.speed)), rearGun.spread, own)
  }
}
