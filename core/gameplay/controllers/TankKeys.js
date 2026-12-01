import { heldKey } from './heldKey.js'

/**
 * A player's keys on a tank: left and right drive it, up and down raise and lower the barrel, and holding fire
 * charges the shot, as on the Ustanak guns, which letting it go fires. `keyboard` has `isDown(key)`; `keys` has `left`,
 * `right`, `up`, `down` and `shoot`; a touch `screen`, if any, does the same with its joystick and its fire button
 * (`attack`). The body has `drive(way, dt)`, `raiseBarrel(dt)`, `lowerBarrel(dt)`, `charge(dt)`, `charged` and
 * `launch()`, and keeps itself on its ground.
 */
export default class TankKeys {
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
    if (this.held('left')) body.drive(-1, dt)
    if (this.held('right')) body.drive(1, dt)
    if (this.held('up')) body.raiseBarrel(dt)
    if (this.held('down')) body.lowerBarrel(dt)

    if (this.held('shoot')) body.charge(dt)
    else if (body.charged) body.launch()
  }
}
