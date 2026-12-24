import { grenadeThrow } from '../bodies/soldiers/SideSoldier.js'

/**
 * How a player walks a grenadier in Krupanj, measured from the earlier pixel grenadier at 40 px a metre and 30 frames
 * a second: the push of a key in metres a second squared, the share of his speed he keeps each second, and the speed,
 * in metres a second, below which he has come to a stop.
 */
export const grenadierSteps = { thrust: 56.25, keep: .7 ** 30, still: .05 }

/**
 * A player's keys on a soldier seen from the side, who are in Krupanj walked up and down the view as well: the arrows
 * push him across the ground and he glides to a stop when they are let go, and the attack key, held and let go,
 * throws his grenade the farther the longer it was held, at full strength after `grenadeThrow.charge` seconds. The
 * keys steer his speed themselves, which the soldier leaves alone (`steered`). `input` has `left`, `right`, `up`,
 * `down` and `attack`.
 */
export default class GrenadierKeys {
  constructor(body, { input }) {
    this.body = body
    this.input = input
    /** How long the attack key has been held, or null while it is up. */
    this.held = null
  }

  handleInput(dt) {
    const { body, input } = this
    const x = (input.right ? 1 : 0) - (input.left ? 1 : 0)
    const z = (input.down ? 1 : 0) - (input.up ? 1 : 0)
    if ((x || z) && body.alive && body.state !== 'attack') {
      body.steered = true
      if (x) body.face(x)
      body.setState('move')
      body.vx += x * grenadierSteps.thrust * dt
      body.vz += z * grenadierSteps.thrust * dt
    } else if (body.steered && body.state === 'move') body.setState('idle')
    if (input.attack) {
      this.held = this.held === null ? 0 : this.held + dt
      return
    }
    if (this.held === null) return
    body.shoot(this.held / grenadeThrow.charge)
    this.held = null
  }

  /** Once he has moved for the frame, he loses speed, and stopped, he walks as any soldier again. */
  update(dt) {
    const { body } = this
    if (!body.steered) return
    const keep = grenadierSteps.keep ** dt
    body.vx *= keep
    body.vz *= keep
    if (Math.hypot(body.vx, body.vz) >= grenadierSteps.still || body.state === 'move') return
    body.vx = body.vz = 0
    body.steered = false
  }
}
