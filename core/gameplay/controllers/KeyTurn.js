/**
 * How fast a held key turns an aim, in radians a second: it starts at `slow` of the full `yaw` and `pitch` rates, for
 * a fine aim, and reaches them after the key has been held `ramp` seconds.
 */
export const keyTurn = { yaw: Math.PI, pitch: Math.PI / 3, slow: 1 / 3, ramp: .4 }

/** Turns an aim from held keys, slowly at first and faster the longer they are held. */
export default class KeyTurn {
  constructor({ yaw = keyTurn.yaw, pitch = keyTurn.pitch } = {}) {
    this.rates = { yaw, pitch }
    this.held = 0
  }

  /** The yaw and pitch, in radians, that `yaw` and `pitch` (each -1, 0 or 1) turn the aim in `dt` seconds. */
  update(yaw, pitch, dt) {
    if (!yaw && !pitch) {
      this.held = 0
      return { yaw: 0, pitch: 0 }
    }
    this.held += dt
    const share = keyTurn.slow + (1 - keyTurn.slow) * Math.min(1, this.held / keyTurn.ramp)
    return { yaw: yaw * this.rates.yaw * share * dt, pitch: pitch * this.rates.pitch * share * dt }
  }
}
