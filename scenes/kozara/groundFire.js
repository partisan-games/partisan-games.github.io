import { hits } from '/core/gameplay/durability.js'
import Rounds, { leadOf, muzzleSpeed, velocityOf, wayTo } from './rounds.js'

/**
 * Machine-gun fire from the ground at a low plane, as the guards fired at Čajavec's Breguet and hit him with one round
 * (Lazarević 2, p. 44): each shooter fires every `interval` seconds while the plane flies within `reach` metres, a round
 * at `speed` led to where the plane will be, thrown off by up to `spread` radians either way, which hits if it meets
 * the plane, for a machine gun's `damage`. The numbers are approximated.
 */
export const groundFire = { reach: 600, interval: 2, speed: muzzleSpeed.machineGun, spread: .06, damage: hits.machineGun.damage }

/**
 * The machine guns of the column's half-tracks and motorcycles, on their mounts ahead: they fire only at a plane within
 * `arc` radians to either side of the vehicle's heading, as the mount turns (owner), approximated.
 */
export const vehicleFire = { ...groundFire, arc: Math.PI / 3 }

/**
 * The fire of the armoured train's turret guns, a tank gun and a light flak gun: farther, slower and harder than a
 * machine gun's, its shells bursting through the Potez's skin, a hit taking half its strength, but seldom meeting a
 * plane passing low and fast, thrown wide as the turrets swing after it, so an average player wrecks the train in about
 * half his flights (the difficulty bot: none at .03, 17 of 30 at .16). The numbers are approximated.
 */
export const trainFire = { reach: 1500, interval: 3, speed: muzzleSpeed.flak37, spread: .16, damage: hits.cannon20.damage, explosive: true }

/** How far `target` lies from the heading of `shooter`, in radians to either side, on the ground. */
export function offHeading(shooter, target) {
  const off = Math.atan2(shooter.z - target.z, target.x - shooter.x) - shooter.yaw
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))
}

/**
 * The living ones of `shooters` firing at `target` while it flies, by the numbers of their `fire`, `groundFire` unless
 * told otherwise: only at a target within the `arc` of the fire to either side of a shooter's heading, if it has one,
 * and only once `ready(shooter)`, as a turret's gun laid on it (owner). Their rounds fly, and the flight decides the
 * hit (owner). `shots` counts their bursts, and `onShot(shooter)` is told of each, to be heard.
 */
export default class GroundFire {
  constructor(shooters, target, { random = Math.random, fire = groundFire, onShot = () => {}, ready = () => true } = {}) {
    Object.assign(this, { shooters, target, random, fire, onShot, ready })
    this.time = 0
    this.reachSquared = fire.reach ** 2
    this.readyAt = Float64Array.from(shooters, () => random() * fire.interval)
    this.shots = 0
    this.rounds = new Rounds({ ...fire, random })
  }

  update(dt) {
    const { shooters, target, fire } = this
    this.time += dt
    this.rounds.update(dt, [target])
    if (!target.alive || !target.airborne) return
    let lead = null
    for (let i = 0; i < shooters.length; i++) {
      const shooter = shooters[i]
      if (!shooter.alive || this.readyAt[i] > this.time) continue
      const distance = (target.x - shooter.x) ** 2 + (target.y - shooter.y) ** 2 + (target.z - shooter.z) ** 2
      if (distance > this.reachSquared || (fire.arc !== undefined && offHeading(shooter, target) > fire.arc)
        || !this.ready(shooter)) continue
      this.readyAt[i] = this.time + fire.interval
      this.shots++
      this.onShot(shooter)
      lead ??= velocityOf(target)
      const from = { x: shooter.x, y: shooter.y + (shooter.size?.height ?? 0), z: shooter.z }
      this.rounds.fire(from, wayTo(from, leadOf(from, target, lead, fire.speed)), fire.spread)
    }
  }
}
