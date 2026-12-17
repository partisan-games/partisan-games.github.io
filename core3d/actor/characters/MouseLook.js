/** Radians a character turns for each pixel the mouse moves. */
const sensitivity = .002

/** Seconds after its last move that the mouse still counts as aiming. */
const aimingFor = 1

/**
 * Turns a character and raises its aim as the locked mouse moves, the way a first-person player looks around. The
 * mouse moves between frames; its movement is spent on the next update, so the body turns only as the game runs.
 */
export default class MouseLook {
  constructor(body) {
    this.body = body
    this.moved = { x: 0, y: 0 }
    this.still = Infinity
    document.addEventListener('pointermove', this.move)
  }

  move = event => {
    if (!document.pointerLockElement) return
    this.moved.x += event.movementX
    this.moved.y += event.movementY
  }

  /** Whether the mouse has aimed lately, so the aim needs no help. */
  get aiming() {
    return this.still < aimingFor
  }

  update(dt = 0) {
    const { moved } = this
    this.still = moved.x || moved.y ? 0 : this.still + dt
    this.body.look(-moved.x * sensitivity, -moved.y * sensitivity)
    moved.x = moved.y = 0
  }

  end() {
    document.removeEventListener('pointermove', this.move)
  }
}
