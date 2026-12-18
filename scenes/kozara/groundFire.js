import { hits } from '/core/gameplay/durability.js'

/**
 * Rifle and machine-gun fire from the ground at a low plane, as the guards fired at Čajavec's Breguet and hit him with
 * one round (Lazarević 2, p. 44): each shooter fires every `interval` seconds while the plane flies within `reach`
 * metres, hitting it by `chance` at point-blank, falling with the square of its share of the reach, for a machine gun's
 * `damage`. The numbers are approximated.
 */
export const groundFire = { reach: 600, interval: 2, chance: .1, damage: hits.machineGun.damage }

/**
 * The machine guns of the column's half-tracks and motorcycles, on their mounts ahead: they fire only at a plane within
 * `arc` radians to either side of the vehicle's heading, as the mount turns (owner), approximated.
 */
export const vehicleFire = { ...groundFire, arc: Math.PI / 3 }

/**
 * The fire of the armoured train's turret guns, a tank gun and a light flak gun: farther, slower and harder than a
 * machine gun's, a hit taking half the Potez's strength, but seldom hitting a plane passing low and fast, so an average
 * player wrecks the train in about half his flights (the difficulty bot). The numbers are approximated.
 */
export const trainFire = { reach: 1500, interval: 3, chance: .08, damage: hits.cannon20.damage }

/** How far `target` lies from the heading of `shooter`, in radians to either side, on the ground. */
export function offHeading(shooter, target) {
  const off = Math.atan2(shooter.z - target.z, target.x - shooter.x) - shooter.yaw
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))
}

/**
 * The living ones of `shooters` firing at `target` while it flies, by the numbers of their `fire`, `groundFire` unless
 * told otherwise: only at a target within the `arc` of the fire to either side of a shooter's heading, if it has one,
 * and only once `ready(shooter)`, as a turret's gun laid on it (owner). `shots` counts their bursts, and `onShot(shooter)`
 * is told of each, to be heard.
 */
export default class GroundFire {
  constructor(shooters, target, { random = Math.random, fire = groundFire, onShot = () => {}, ready = () => true } = {}) {
    Object.assign(this, { shooters, target, random, fire, onShot, ready })
    this.waits = new Map(shooters.map(shooter => [shooter, random() * fire.interval]))
    this.shots = 0
  }

  update(dt) {
    const { target, fire } = this
    for (const shooter of this.shooters) {
      if (!shooter.alive) continue
      const wait = this.waits.get(shooter) - dt
      this.waits.set(shooter, Math.max(0, wait))
      if (wait > 0 || !target.alive || !target.airborne) continue
      const distance = Math.hypot(target.x - shooter.x, target.y - shooter.y, target.z - shooter.z)
      if (distance > fire.reach || offHeading(shooter, target) > (fire.arc ?? Math.PI) || !this.ready(shooter)) continue
      this.waits.set(shooter, fire.interval)
      this.shots++
      this.onShot(shooter)
      if (this.random() < fire.chance * (1 - distance / fire.reach) ** 2) target.takeHit(fire.damage)
    }
  }
}
