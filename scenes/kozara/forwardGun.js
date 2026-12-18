import { hits } from '/core/gameplay/durability.js'
import Rounds, { muzzleSpeed, velocityOf } from './rounds.js'

/**
 * The fixed gun firing through the propeller, as the Potez 25 was built with, a synchronized Vickers (approximated: the
 * sources name only the "šarac" on Kluz's Potez): held, it fires a round every `interval` seconds along the nose, up to
 * `spread` radians off it, at `speed` and carried on by the plane's, which hits what it meets within `reach` metres,
 * for a machine gun's damage as the target's armour lets it through (owner). The pilot's sight holds a
 * target within `cone` radians of the nose.
 */
export const forwardGun = { reach: 600, cone: .05, interval: .15, speed: muzzleSpeed.vickers, spread: .008, damage: hits.machineGun.damage }

/** The pilot's gun on `plane`, fired at `targets` while `firing`; `shots` counts its rounds, for a view to hear. */
export default class ForwardGun {
  constructor(plane, targets, random = Math.random) {
    Object.assign(this, { plane, targets, random, wait: 0, shots: 0, hits: 0, firing: false })
    this.rounds = new Rounds({ ...forwardGun, random, onHit: ({ damaged }) => {
      if (damaged) this.hits++
    } })
  }

  /** The nearest living target in the pilot's sight, before the nose, and its distance. */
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
    this.rounds.update(dt, this.targets)
    const { plane } = this
    if (!this.firing || this.wait > 0 || !plane.alive || !plane.airborne) return
    this.wait = forwardGun.interval
    this.shots++
    this.rounds.fire(plane, plane, forwardGun.spread, velocityOf(plane))
  }
}
