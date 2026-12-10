/** How near a haystack, in metres, a man stands to pour his fuel over it. */
export const pourDistance = 2.5

/**
 * A man of the crew sent to light a haystack: he runs to the `stack`, pours fuel over it for `pour` seconds and lights
 * it (`onIgnite`); then he takes up his `controller`, a guard's, from `onDone` on. Killed on the way, the hay stays dark.
 */
export default class Igniter {
  constructor(controller, { stack, pour, onIgnite, onDone }) {
    Object.assign(this, { controller, body: controller.body, stack, pour, onIgnite, onDone })
    this.poured = 0
    this.done = false
  }

  update(dt) {
    const { body, stack } = this
    if (this.done) return this.controller.update(dt)
    if (body.dead) return
    body.face(stack)
    if (Math.hypot(stack.x - body.x, stack.z - body.z) > pourDistance + stack.size.width / 2)
      return body.steer({ ahead: 1, running: true })
    body.steer({ ahead: 0 })
    this.poured += dt
    if (this.poured < this.pour) return
    this.done = true
    this.onIgnite()
    this.onDone()
  }
}
