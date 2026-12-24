/** How near a point of his way, in metres, a man counts as there and runs on to the next. */
export const reached = .6

/**
 * A man of a bunker's garrison roused by the alarm: he runs through the `way`, point by point, out of the bunker, then
 * takes up his `controller`, a guard's, from `onDone` on. A partisan he can shoot at on the way stops him there.
 */
export default class Sortie {
  constructor(controller, { way, onDone }) {
    Object.assign(this, { controller, body: controller.body, way: [...way], onDone })
    this.done = false
  }

  update(dt) {
    const { body, way } = this
    if (this.done) return this.controller.update(dt)
    if (body.dead) return
    while (way.length && Math.hypot(way[0].x - body.x, way[0].z - body.z) < reached) way.shift()
    if (!way.length || this.controller.inReach) {
      this.done = true
      this.onDone()
      return this.controller.update(dt)
    }
    body.face(way[0])
    body.steer({ ahead: 1, running: true })
  }
}
