import FreePlane, { potezHandling } from '/core/gameplay/bodies/aircraft/FreePlane.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import Rounds, { muzzleSpeed, velocityOf } from './rounds.js'

/**
 * How the Focke-Wulf that chased Kluz on 14 June 1942 (Leković, pp. 56–58) handles: a Fw 189, the twin-engined
 * scout of the Luftwaffe on the Balkans, standing in for the type the source does not name. Its 357 km/h top speed
 * is from its record (data/modelStatistics.json); its stall speed and how it turns, heavier than the Potez, are
 * approximated.
 */
export const fw189Handling = {
  ...potezHandling, stall: 32, top: 99, thrust: 8, maxBank: 1, rollRate: 1.3, pitchRate: .6, bank: 2, pitch: 1.5,
}

/**
 * How it hunts: it keeps `floor` metres over the land it will cross in the next `lookAhead` seconds, so low in the
 * valleys it cannot follow the Potez (the plan); its two forward MG 17 fire a burst every `interval` seconds while
 * the Potez flies within `reach` metres and `cone` radians of its nose, their rounds flying along it at `speed`, up
 * to `spread` radians off, and hitting what they meet (owner). It sets off `behind` metres behind the Potez and `above` metres over it.
 * The numbers are approximated.
 */
export const pursuit = {
  floor: 120, lookAhead: 3, reach: 500, cone: .06, interval: .5, speed: muzzleSpeed.machineGun, spread: .015,
  damage: hits.machineGun.damage,
  behind: 1500, above: 200,
}

/** The Focke-Wulf chasing `target` over `groundAt`; `shots` counts its bursts, for a view to hear. */
export default class Pursuer extends FreePlane {
  constructor({ target, random = Math.random, ...rest }) {
    super({ handling: fw189Handling, ...toughness('bomber'), throttle: 1, ...rest })
    Object.assign(this, { target, random, wait: 0, shots: 0 })
    this.rounds = new Rounds({ ...pursuit, random })
  }

  /** It behind `target`, flying the way it flies, over the land there. */
  static behind(target, options) {
    const x = target.x - Math.cos(target.yaw) * pursuit.behind, z = target.z + Math.sin(target.yaw) * pursuit.behind
    const y = Math.max(target.y, options.groundAt(x, z) + pursuit.floor) + pursuit.above
    return new Pursuer({ target, x, y, z, yaw: target.yaw, ...options })
  }

  update(dt) {
    this.rounds.update(dt, [this.target])
    if (this.alive && this.airborne) {
      this.hunt()
      this.fire(dt)
    }
    super.update(dt)
  }

  /** Aims at the Potez, but never lower than its floor over the land ahead. */
  hunt() {
    const { target, speed } = this, dx = target.x - this.x, dz = target.z - this.z
    const yaw = Math.atan2(-dz, dx)
    let pitch = Math.atan2(target.y - this.y, Math.hypot(dx, dz))
    const ahead = speed * pursuit.lookAhead
    const ground = Math.max(this.groundAt(this.x, this.z),
      this.groundAt(this.x + Math.cos(this.yaw) * ahead, this.z - Math.sin(this.yaw) * ahead))
    pitch = Math.max(pitch, Math.atan2(ground + pursuit.floor - this.y, ahead))
    this.aim = { yaw, pitch }
  }

  /** A burst at the Potez when it is before its guns. */
  fire(dt) {
    this.wait = Math.max(0, this.wait - dt)
    const { target } = this
    if (this.wait > 0 || !target.alive || !target.airborne) return
    const dx = target.x - this.x, dy = target.y - this.y, dz = target.z - this.z
    const distance = Math.hypot(dx, dy, dz)
    if (distance > pursuit.reach) return
    const level = Math.cos(this.pitch)
    const along = (dx * level * Math.cos(this.yaw) + dy * Math.sin(this.pitch) - dz * level * Math.sin(this.yaw)) / distance
    if (Math.acos(Math.min(1, along)) > pursuit.cone) return
    this.wait = pursuit.interval
    this.shots++
    this.rounds.fire(this, this, pursuit.spread, velocityOf(this))
  }
}
