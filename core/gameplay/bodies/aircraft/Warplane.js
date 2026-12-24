import Body from '../Body.js'
import Cooldown from '../../Cooldown.js'
import ProjectilePool from '../projectiles/ProjectilePool.js'
import FallingBomb, { fallingBomb } from '../projectiles/FallingBomb.js'
import Missile, { missile } from '../projectiles/Missile.js'
import { bombPull } from '../projectiles/Bomb.js'
import { slabEntry } from '../../../collision/slab.js'
import { toughness } from '../../durability.js'
import { mayEnter, stillOnGround, touchdown, wreckOnGround } from './planeStates.js'

/**
 * Measured from the earlier warplane, which flew on into the screen while the world came at it: its `speed` in
 * metres a second, its cruising `height` and the seconds between bombs. Steered across, it first banks, up to
 * `maxRoll` by `banking` a second, slowly as a bomber does (owner), and then drifts the way it leans, so its ailerons
 * move before it turns, as in a real plane (owner); up, it takes up its new speed by `steering`, and down to none by
 * `braking`, each a second. Landing, it sinks at `sink` of its speed and brakes on the ground as every plane
 * does; shot down, it rolls over by `crashRoll` a second.
 */
export const warplane = { speed: 40, height: 60, reload: .5, steering: 12, braking: 18, banking: 1.5,
  maxRoll: Math.PI / 6, sink: .5, crashRoll: .375 }

/**
 * What a warplane sends at the ground: bombs that fall from under it, keeping its way, or rockets that fly ahead and
 * down at `speed` metres a second, `dive` below level, straight to where its aim shows. Each lasts `life` seconds.
 */
export const ordnance = {
  bomb: { name: 'bomb', make: groundAt => new FallingBomb({ groundAt }), life: fallingBomb.life, speed: 0, dive: 0, falls: true },
  rocket: { name: 'rocket', make: groundAt => new Missile({ groundAt }), life: missile.life, speed: 60, dive: Math.atan2(50, 75),
    falls: false },
}

/** A model as the plain warplane, a bomber: its speed, firepower and rate of bombs as shares, and its toughness. */
const plainPerformance = { speed: 1, ...toughness('bomber'), firepower: 1, bombRate: 1 }

/** It flies, stands still, comes down to land, drops its bombs as fast as it reloads, is shot down, or lies wrecked. */
const states = {
  idle: {},
  move: {},
  still: stillOnGround,
  land: {},
  attack: { update: plane => plane.dropBomb() },
  dead: {},
  wreck: wreckOnGround,
}

/**
 * A warplane flying on its way, `yaw`, while the world moves past it: steered, it moves across within `limit` metres
 * either side and up or down between half and twice its cruising height, banking as it goes. It drops bombs on the
 * living ones of `targets`, or fires rockets at them as its `ordnance` is; they burst on the ground `groundAt(x, z)` gives. Set to `land`, or shot
 * down, it sinks to the ground. `clock` is the game clock. Its model's `performance` sets how fast it flies and steers,
 * how much it takes, how hard its guns hit and how often it drops a bomb.
 */
export default class Warplane extends Body {
  constructor({ clock, limit = 50, height = warplane.height, groundAt = () => 0, targets = [],
    size = { length: 6, height: 2, width: 6 }, launchHeight = -size.height * .33, restHeight = size.height * 2 / 3, restPitch = 0, performance = {}, ordnance: weapon = ordnance.bomb, ...rest } = {}) {
    const model = { ...plainPerformance, ...performance }
    super({ size, health: model.health, bulletShare: model.bulletShare, y: height, yaw: Math.PI / 2, initial: 'move', ...rest, states })
    Object.assign(this, { limit, targets, groundAt, launchHeight, restHeight, restPitch, ordnance: weapon, performance: model, speed: warplane.speed * model.speed })
    this.heights = { min: height / 2, max: height * 2 }
    this.velocity = { x: 0, y: 0 }
    this.roll = 0
    this.steering = { across: 0, climb: 0 }
    this.reload = new Cooldown({ seconds: warplane.reload / model.bombRate, clock })
    this.bombs = new ProjectilePool(() => weapon.make(groundAt))
    this.bombsDropped = 0
  }

  get airborne() {
    return this.y > this.groundAt(this.x, this.z) + this.restHeight
  }

  /** Landing or shot down, it does not take off again; a landing plane can still be shot down. */
  setState(name) {
    if (mayEnter(this, name)) super.setState(name)
  }

  /** Moves across (1 to its right) and up (1) until steered again. */
  steer({ across = 0, climb = 0 } = {}) {
    Object.assign(this.steering, { across, climb })
  }

  /** Where its bombs leave it: `launchHeight` metres above its position, under its fuselage. */
  get launchPoint() {
    return { x: this.x, y: this.y + this.launchHeight, z: this.z }
  }

  /**
   * When the step from `start` to `end` first enters its hit box: its `size.length` along its way, which is along z as
   * it flies, its `size.height` up and its `size.width` across; or null.
   */
  hitTime(start, end) {
    const local = point => [point.z - this.z, point.y - this.y, point.x - this.x]
    const from = local(start), to = local(end)
    return slabEntry(from, to.map((value, i) => value - from[i]), [this.size.length / 2, this.size.height / 2, this.size.width / 2])
  }

  /**
   * Where the ground is now that a bomb or rocket let go now would strike, as the ground ahead comes at the plane at its
   * speed, the world moving past it: its flight is followed `step` seconds at a time, and the ground met between two steps
   * is found where its height above it comes to nothing, so the mark glides as the plane climbs or sinks, not in
   * jumps of a step's flight. Null if it would not come down in its life.
   */
  aim(step = .02) {
    const from = this.launchPoint, { speed, dive, life, falls } = this.ordnance
    const pull = falls ? bombPull(this.gravity) : 0, level = Math.cos(dive) * speed, sink = Math.sin(dive) * speed
    const at = time => {
      const x = from.x + Math.cos(this.yaw) * level * time
      const z = from.z - Math.sin(this.yaw) * level * time - this.speed * time
      return { x, z, above: from.y - sink * time - pull * time * time / 2 - this.groundAt(x, z) }
    }
    let before = at(0)
    for (let time = step; time <= life + step; time += step) {
      const now = at(Math.min(time, life))
      if (now.above <= 0) {
        const share = before.above > 0 ? before.above / (before.above - now.above) : 0
        const x = before.x + (now.x - before.x) * share, z = before.z + (now.z - before.z) * share
        return { x, y: this.groundAt(x, z), z }
      }
      before = now
    }
    return null
  }

  /** Drops a bomb, or fires a rocket, if it may and has reloaded; returns whether it did. */
  dropBomb() {
    if (this.dead || this.landing || !this.reload.ready) return false
    this.bombs.fire(this.launchPoint, this.yaw, -this.ordnance.dive, this.ordnance.speed)
    this.bombsDropped++
    this.reload.start()
    return true
  }

  /** Set to land, it comes down and rolls to a stop, for good. */
  get landing() {
    return this.state === 'land'
  }

  /** Takes up `target` speed along `axis` within `min` and `max`, its speed easing in as the earlier plane's did. */
  move(axis, target, dt, min, max) {
    const previous = this.velocity[axis]
    const response = target ? warplane.steering : warplane.braking
    const decay = Math.exp(-response * dt)
    const position = this[axis] + target * dt + (previous - target) * (1 - decay) / response
    this[axis] = Math.max(min, Math.min(max, position))
    this.velocity[axis] = position <= min || position >= max ? 0 : target + (previous - target) * decay
  }

  update(dt) {
    if (this.dead || this.landing) {
      this.velocity.x = this.velocity.y = 0
      if (this.airborne) {
        this.y = Math.max(this.groundAt(this.x, this.z) + this.restHeight, this.y - this.speed * warplane.sink * dt)
        if (this.dead) this.roll -= warplane.crashRoll * dt
      } else {
        this.speed = Math.max(0, this.speed - touchdown.brake * dt)
        this.pitch = this.restPitch
      }
    } else if (this.state !== 'still') {
      const { across } = this.steering, held = across > 0 ? this.x >= this.limit : across < 0 && this.x <= -this.limit
      // at its limit it levels its wings
      const lean = held ? 0 : -across * warplane.maxRoll
      this.roll += (lean - this.roll) * (1 - Math.exp(-warplane.banking * dt))
      // its right, flying into the screen, is +x: it drifts the way it leans
      this.move('x', -this.roll / warplane.maxRoll * this.speed, dt, -this.limit, this.limit)
      this.move('y', this.steering.climb * this.speed * .5, dt, this.heights.min, this.heights.max)
    }
    if (this.landing && !this.dead) this.roll *= Math.exp(-warplane.banking * dt)
    super.update(dt)
    this.bombs.update(dt, this.targets)
  }
}
