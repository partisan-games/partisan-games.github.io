import Body from '../Body.js'
import { firearmOf } from '../../Firearm.js'
import { hits, bulletDamage } from '../../durability.js'

/**
 * A soldier seen from the front: the seconds he aims after he rises, the seconds between his shots, the seconds he
 * takes to fall, his pace in metres a second and his hit box. Crouching he is `crouch` metres tall, so a lower cover
 * does not hide him. In battle most rounds miss: `hitShare` of his rounds hit, so each round deals that share of its
 * damage, fully up to `falloff.near` metres away and less beyond, down to `falloff.least` of it at `falloff.far` and
 * farther.
 */
export const frontSoldier = { aimTime: 2.5, shotInterval: .18, hitShare: .03, fallTime: 1.2, speed: 2.5,
  size: { length: .5, height: 1.8, width: .5 }, crouch: 1.05, falloff: { near: 20, far: 120, least: .25 } }

/** The player as the target of the soldiers who fire at the viewer: their rounds take his `health`. */
export const viewerTarget = health => ({
  get alive() {
    return health.alive
  },
  takeHit: damage => health.damage(damage),
})

/** The share of a burst's harm that reaches a target `distance` metres away. */
export const harmAt = (distance, { near, far, least } = frontSoldier.falloff) =>
  1 - (1 - least) * Math.min(1, Math.max(0, (distance - near) / (far - near)))

const stop = soldier => {
  soldier.vx = soldier.vz = 0
}

const states = {
  idle: { enter: stop },
  move: {
    // on his way he is out of cover
    enter: soldier => {
      soldier.inCover = false
    },
    update: soldier => {
      const { goal, waypoint } = soldier
      if (!goal) {
        soldier.vx = soldier.forward * soldier.speed
        return
      }
      const dx = waypoint.x - soldier.x, dz = waypoint.z - soldier.z
      const distance = Math.hypot(dx, dz)
      if (distance < .05) {
        soldier.x = waypoint.x
        soldier.z = waypoint.z
        if (soldier.route.shift()) return states.move.update(soldier)
        soldier.inCover = Boolean(goal.cover)
        return soldier.setState('idle')
      }
      soldier.vx = dx / distance * soldier.speed
      soldier.vz = dz / distance * soldier.speed
    },
  },
  aim: {
    enter: stop,
    update: soldier => {
      if (soldier.stateTime >= soldier.aimTime) soldier.setState('attack')
    },
  },
  attack: {
    enter: soldier => {
      stop(soldier)
      soldier.burstIndex = 0
      soldier.shotsFired++
    },
    update: soldier => {
      const index = Math.floor((soldier.stateTime + 1e-9) / soldier.shotInterval)
      const shots = index - soldier.burstIndex
      soldier.shotsFired += shots
      soldier.burstIndex = index
      const { target } = soldier
      if (!target) return
      if (!target.alive) return soldier.setState('idle')
      if (!shots) return
      // the viewer of a scene, a target with no place, is close by
      const distance = 'x' in target ? Math.hypot(target.x - soldier.x, target.y - soldier.y, target.z - soldier.z) : 0
      target.takeHit(bulletDamage(target, soldier.damage) * frontSoldier.hitShare * harmAt(distance) * shots, soldier)
    },
  },
  dead: { enter: stop },
}

const throwState = {
  enter: stop,
  update: soldier => {
    if (soldier.stateTime >= soldier.throwDuration) soldier.setState('idle')
  },
}

/**
 * A soldier on foot of the 3D games seen from the front, facing right (yaw 0) or left (yaw π); each game sets him going
 * and gives his numbers. The 2D games seen from the front fight a `SideSoldier` with `ViewerFighter`. Set to `move` he
 * walks the way he faces; sent to a `goal` `{ x, z, cover }` he runs there, by the points `{ x, z }` of his route first, and, if `cover`
 * gives the height of a cover there in metres, ducks behind it, seen still if it is `overlooked`. Set to `aim` he rises
 * and aims for a while, so the other side can shoot him first, then fires; told to fire at a `target`, any body with
 * `alive` and `takeHit`, each of his rounds hits it until told to cease fire or the target dies. Given the `firearm` he
 * is drawn with, a key of `weaponStatistics`, he fires as often as it does, a rifle once each few seconds, not in
 * bursts, and each round deals its damage (owner, 2026-11-30); with none he fires a rifle's rounds. On uneven ground, `groundAt(x, z)` gives its height, and he keeps his feet on it.
 */
export default class FrontSoldier extends Body {
  constructor({ speed = frontSoldier.speed, size = frontSoldier.size, aimTime = frontSoldier.aimTime, firearm = null,
    shotInterval = firearm ? firearmOf(firearm).repeat : frontSoldier.shotInterval,
    damage = firearm ? firearmOf(firearm).damage : hits.rifle.damage, groundAt = null, throwsGrenades = false, ...rest } = {}) {
    super({ size, ...rest, states: throwsGrenades ? { ...states, throw: throwState } : states })
    Object.assign(this, { speed, aimTime, shotInterval, damage, groundAt })
    if (groundAt) this.y = groundAt(this.x, this.z) + size.height / 2
    this.goal = null
    /** The points he still runs by on his way to his goal. */
    this.route = []
    this.target = null
    this.inCover = false
    this.burstIndex = 0
  }

  get forward() {
    return Math.cos(this.yaw) < 0 ? -1 : 1
  }

  setState(name) {
    if ((this.dead && name !== 'dead') || !this.states.includes(name)) return
    super.setState(name)
  }

  moveTo(goal, via = []) {
    if (this.dead) return
    this.goal = goal
    this.route = [...via]
    this.setState('move')
  }

  /** The point he runs to next: the first of his route, or his goal. */
  get waypoint() {
    return this.route[0] ?? this.goal
  }

  fireAt(target) {
    if (this.dead || this.state === 'move') return
    this.target = target
    this.setState('aim')
  }

  ceaseFire() {
    if (this.state === 'aim' || this.state === 'attack') this.setState('idle')
  }

  stopMoving() {
    if (this.state !== 'move') return
    this.goal = null
    this.route.length = 0
    this.setState('idle')
  }

  throwGrenade(target, duration) {
    if (!this.alive || this.state !== 'idle' || !this.states.includes('throw')) return false
    this.target = target
    this.yaw = Math.atan2(this.z - target.z, target.x - this.x)
    this.throwDuration = duration
    this.setState('throw')
    return true
  }

  /** The throw as GrenadeHand reads it while the soldier is still holding or releasing the grenade. */
  get swing() {
    return this.state === 'throw' ? { kind: 'throw', time: this.stateTime, length: this.throwDuration } : null
  }

  get feet() {
    return this.y - this.size.height / 2
  }

  update(dt) {
    super.update(dt)
    if (this.groundAt) this.y = this.groundAt(this.x, this.z) + this.size.height / 2
  }

  /** Whether he is up to aim, fire or throw, out of his trench or cover. */
  get standing() {
    return this.state === 'aim' || this.state === 'attack' || this.state === 'throw'
  }

  /** Whether a shot can reach him: always in the open, behind cover too low for him and while he is up to fire. */
  get exposed() {
    const hidden = this.inCover && !this.goal.overlooked && this.goal.cover >= frontSoldier.crouch
    return this.alive && (!hidden || this.standing)
  }
}
