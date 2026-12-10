/**
 * Walks a character from a player's input, which the scene makes: the arrows walk and turn it, run makes it run, the
 * side keys step it aside and jump jumps; a joystick's `screen.forward` walks it too. One that can crouch stays down
 * while crouch is held on the ground and gets up when it is let go (owner, 2026-12-10), down again after a swing
 * stood it up; while the key is free its crouch is left as another set it, as a story's button. Its attacks are another's to lead.
 */
export default class WalkKeys {
  constructor(body, input) {
    this.body = body
    this.input = input
  }

  update(dt) {
    const { body, input } = this
    if (body.dead) return
    // crouched first, so a jump on the same press does not lift it off the ground first
    const held = Boolean(input.crouch)
    const crouches = 'crouched' in body
    if (crouches && held && !body.crouched && !body.airborne && !body.swing) body.crouched = true
    else if (crouches && !held && this.crouchHeld) body.crouched = false
    this.crouchHeld = held
    const screen = input.screen?.forward
    const ahead = screen ? -screen : input.up ? 1 : input.down ? -1 : 0
    const side = (input.strafeRight ? 1 : 0) - (input.strafeLeft ? 1 : 0)
    const turn = (input.left ? 1 : 0) - (input.right ? 1 : 0)
    body.steer({ ahead, side, turn, running: Boolean(input.run) })
    if (input.jump) body.jump(dt)
  }

  end() {
    this.input.end?.()
  }
}
