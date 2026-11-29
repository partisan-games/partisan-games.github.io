import { heldKey } from './heldKey.js'

/**
 * A player's keys on a field gun: holding fire charges the shot and letting it go fires it; up and down raise and
 * lower the barrel. `keyboard` has `isDown(key)`; `keys` has `shoot`, `up` and `down`; a touch `screen`, if any, does
 * the same with its joystick and its fire button. The body has `charge(dt)`, `charged`, `launch()` and
 * `turnBarrel(way, dt)`.
 */
export default class CannonKeys {
  constructor(body, { keyboard, keys, screen = null }) {
    this.body = body
    this.keyboard = keyboard
    this.keys = keys
    this.screen = screen
  }

  held(name) {
    return heldKey(this, name)
  }

  handleInput(dt) {
    const { body } = this
    if (this.held('shoot')) body.charge(dt)
    else if (body.charged) body.launch()

    if (this.held('up')) body.turnBarrel(1, dt)
    if (this.held('down')) body.turnBarrel(-1, dt)
  }
}
