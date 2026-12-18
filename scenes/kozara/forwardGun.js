import { bulletDamage, hits } from '/core/gameplay/durability.js'

/**
 * The fixed gun firing through the propeller, as the Potez 25 was built with, a synchronized Vickers (approximated: the
 * sources name only the "šarac" on Kluz's Potez): held, it fires a round every `interval` seconds along the nose, which
 * hits the nearest living target within `reach` metres and `cone` radians of it by `chance` at point-blank, falling
 * with the square of its share of the reach, for a machine gun's damage as the target's armour lets it through.
 */
export const forwardGun = { reach: 600, cone: .05, interval: .15, chance: .5, damage: hits.machineGun.damage }

/** The pilot's gun on `plane`, fired at `targets` while `firing`; `shots` counts its rounds, for a view to hear. */
export default class ForwardGun {
  constructor(plane, targets, random = Math.random) {
    Object.assign(this, { plane, targets, random, wait: 0, shots: 0, hits: 0, firing: false })
  }

  /** The nearest living target before the nose, and its distance. */
  aimed() {
    const { plane } = this, level = Math.cos(plane.pitch)
    const nose = { x: level * Math.cos(plane.yaw), y: Math.sin(plane.pitch), z: -level * Math.sin(plane.yaw) }
    let best = null, nearest = forwardGun.reach
    for (const target of this.targets) {
      if (!target.alive) continue
      const dx = target.x - plane.x, dy = target.y - plane.y, dz = target.z - plane.z
      const distance = Math.hypot(dx, dy, dz)
      if (distance > nearest || !distance) continue
      const along = (dx * nose.x + dy * nose.y + dz * nose.z) / distance
      if (Math.acos(Math.min(1, along)) > forwardGun.cone) continue
      best = target
      nearest = distance
    }
    return best && { target: best, distance: nearest }
  }

  update(dt) {
    this.wait = Math.max(0, this.wait - dt)
    const { plane } = this
    if (!this.firing || this.wait > 0 || !plane.alive || !plane.airborne) return
    this.wait = forwardGun.interval
    this.shots++
    const aimed = this.aimed()
    if (!aimed || this.random() >= forwardGun.chance * (1 - aimed.distance / forwardGun.reach) ** 2) return
    const damage = bulletDamage(aimed.target, forwardGun.damage)
    aimed.target.takeHit(damage, plane)
    if (damage > 0) this.hits++
  }
}
