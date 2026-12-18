import ProjectilePool from '/core/gameplay/bodies/projectiles/ProjectilePool.js'
import Bullet from '/core/gameplay/bodies/projectiles/Bullet.js'

/**
 * How fast the rounds of Kozara's guns leave their barrels, in metres a second, from their records, approximated: the
 * MG 34 and MG 17 some 755, the Vickers of the Potez some 745, and the 3.7 cm Flak 43 of the train's Ostwind some 770
 * (owner: a gun's fire flies, and its flight decides the hit).
 */
export const muzzleSpeed = { machineGun: 755, vickers: 745, flak37: 770 }

/** The way along yaw and pitch from `from` to `to`, both `{ x, y, z }`. */
export const wayTo = (from, to) => {
  const dx = to.x - from.x, dz = to.z - from.z
  return { yaw: Math.atan2(-dz, dx), pitch: Math.atan2(to.y - from.y, Math.hypot(dx, dz)) }
}

/** How a plane moves, in metres a second along x, y and z. */
export const velocityOf = plane => {
  const level = Math.cos(plane.pitch) * plane.speed
  return { x: Math.cos(plane.yaw) * level, y: plane.climbRate ?? Math.sin(plane.pitch) * plane.speed, z: -Math.sin(plane.yaw) * level }
}

/**
 * Where a round from `from` at `speed` meets `target`, `{ x, y, z }` moving at `velocity`, as a gunner leads it: where it
 * will be when the round gets there, worked out twice over.
 */
export function leadOf(from, target, velocity, speed) {
  let at = target
  for (let i = 0; i < 2; i++) {
    const flight = Math.hypot(at.x - from.x, at.y - from.y, at.z - from.z) / speed
    at = { x: target.x + velocity.x * flight, y: target.y + velocity.y * flight, z: target.z + velocity.z * flight }
  }
  return at
}

/**
 * The rounds of one gun, or of guns of a kind: each flies straight at `speed` metres a second until it hits one of the
 * targets given to `update` or has flown `reach` metres, dealing `damage`, through armour if `explosive`; `onHit` is
 * told of each hit. `random` throws each shot off its aim.
 */
export default class Rounds {
  constructor({ speed, reach, damage, explosive = false, onHit, random = Math.random }) {
    Object.assign(this, { speed, random })
    this.pool = new ProjectilePool(() => new Bullet({ life: reach / speed, damage: { min: damage, max: damage }, explosive, random, onHit }))
  }

  /**
   * Fires a round from `from` along `way`, its yaw and pitch each off by up to `spread` radians, carried on by the
   * `velocity` of a shooter that moves.
   */
  fire(from, { yaw, pitch }, spread = 0, velocity = null) {
    const off = () => spread * (this.random() * 2 - 1)
    const round = this.pool.fire({ x: from.x, y: from.y, z: from.z }, yaw + off(), pitch + off(), this.speed)
    if (velocity) {
      round.vx += velocity.x
      round.vy += velocity.y
      round.vz += velocity.z
    }
    return round
  }

  /** Moves the rounds in flight, each striking the first of `targets` it meets. */
  update(dt, targets) {
    this.pool.update(dt, targets)
  }
}
