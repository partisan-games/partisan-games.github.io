import KeyTurn from './KeyTurn.js'

const way = (more, less) => (more ? 1 : 0) - (less ? 1 : 0)

/**
 * Walks a character from a player's input, which the scene makes: forward and back walk it, the strafe keys step it
 * aside, the turn and look keys turn and raise its aim as a `KeyTurn` does, run makes it run and jump jumps. One that
 * can crouch stays down while crouch is held on the ground and gets up when it is let go (owner, 2026-12-10), down
 * again after a swing stood it up; while the key is free its crouch is left as another set it, as a story's button,
 * and so is its walk while the walk keys are free.
 * Its attacks are another's to lead.
 */
export default class WalkKeys {
  constructor(body, input) {
    this.body = body
    this.input = input
    this.turning = new KeyTurn()
  }

  update(dt) {
    const { body, input } = this
    if (body.dead) return
    // crouched first, so a jump on the same press does not lift it off the ground first
    // read only when it can crouch, so a game is not reported for a touch button its character needs none of
    const crouches = 'crouched' in body
    const held = crouches && Boolean(input.crouch)
    if (crouches && held && !body.crouched && !body.airborne && !body.swing) body.crouched = true
    else if (crouches && !held && this.crouchHeld) body.crouched = false
    this.crouchHeld = held
    // a thumb on the ring walks it as far as it pushes; across, it steps aside where the screen's arrows strafe
    const { stick } = input
    const ahead = stick ? -stick.y : way(input.forward, input.back)
    const side = stick && input.screenArrowsStrafe ? stick.x : way(input.strafeRight, input.strafeLeft)
    // with the keys free, it is left walking or standing as another set it, as a story's button, once they stopped it
    const moving = ahead !== 0 || side !== 0
    if (moving || this.moved) body.steer({ ahead, side, running: Boolean(input.run) })
    this.moved = moving
    const turn = this.turning.update(way(input.turnLeft, input.turnRight), way(input.lookUp, input.lookDown), dt)
    // a body that cannot turn while it swings keeps only its pitch
    const yaw = body.state === 'attack' && !body.turnWhileAttack ? 0 : turn.yaw
    if (yaw || turn.pitch) body.look(yaw, turn.pitch)
    if (input.jump) body.jump(dt)
  }

  end() {
    this.input.end?.()
  }
}
