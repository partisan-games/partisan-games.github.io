import StateMachine from '../StateMachine.js'
import Health from '../Health.js'
import { earthGravity } from '../gravity.js'

/**
 * The model of an actor, with no picture: where it is and how it moves, in metres, seconds and radians with +y up;
 * `yaw` turns about +y with 0 facing +x, and `pitch` is above level. `size` is its hit box and the size every view
 * fits its art to; `gravity` is the pull of its world, which its scene gives. It knows what it can do, not when:
 * controllers and the scene decide that.
 *
 * Views read it every frame and never write to it; they start effects when `shotsFired` or `hitsTaken` grows.
 * `bulletShare` is the share of a bullet's damage it takes, as `durability` gives it; a bullet asks `bulletDamage`.
 */
export default class Body {
  constructor({
    x = 0, y = 0, z = 0, yaw = 0, pitch = 0, size = { length: 1, height: 1, width: 1 }, health = 100, gravity = earthGravity,
    bulletShare = 1, states = { idle: {} }, initial = Object.keys(states)[0], wreckState = false,
  } = {}) {
    Object.assign(this, { x, y, z, yaw, pitch, size, gravity, bulletShare })
    this.vx = this.vy = this.vz = 0
    this.health = new Health({ maximum: health })
    this.shotsFired = 0
    this.hitsTaken = 0
    this.hitBy = null
    /** Seconds in the current state. */
    this.stateTime = 0
    this.machine = new StateMachine(this, wreckState ? { ...states, wreck: states.dead } : states, initial)
  }

  get states() {
    return this.machine.names
  }

  get state() {
    return this.machine.name
  }

  /** Enters a state, with an optional stationary wreck for scenery previews. */
  setState(name) {
    if (this.state === 'wreck' && name !== 'wreck' && name !== 'dead') return
    if (name !== this.state) this.stateTime = 0
    const wreck = name === 'wreck' && this.states.includes(name)
    if ((name === 'dead' || wreck) && this.alive) this.health.damage(this.health.current)
    if (wreck) this.vx = this.vz = 0
    this.machine.set(name)
  }

  get alive() {
    return this.health.alive
  }

  get dead() {
    return !this.alive
  }

  /**
   * Takes the damage of a hit, from the `source` body that dealt it if it is known, kept as `hitBy`; a kind with a
   * `dead` state enters it when the hit kills. Returns whether it killed.
   */
  takeHit(damage, source = null) {
    if (this.dead) return false
    this.hitsTaken++
    this.hitBy = source
    const killed = this.health.damage(damage)
    if (killed && this.states.includes('dead')) this.setState('dead')
    return killed
  }

  /** The world point `distance` metres ahead along yaw and pitch, and `above` metres higher. */
  ahead(distance, above = 0) {
    const level = Math.cos(this.pitch) * distance
    return {
      x: this.x + Math.cos(this.yaw) * level,
      y: this.y + Math.sin(this.pitch) * distance + above,
      z: this.z - Math.sin(this.yaw) * level,
    }
  }

  /** Plays its state, which may change its velocity, then moves by it; a dead body only coasts. */
  update(dt) {
    this.stateTime += dt
    if (this.alive) this.machine.update(dt)
    this.x += this.vx * dt
    this.y += this.vy * dt
    this.z += this.vz * dt
  }

  end() {}
}
