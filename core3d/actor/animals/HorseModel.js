import { Group } from 'three'
import Horse from '/core3d/actor/animals/Horse.js'

/**
 * A horse led by its body, as in a column of refugees, walking with it; when the body falls, it lies on its side where
 * it fell, its walk stopped.
 */
export default class HorseModel {
  constructor(body) {
    this.body = body
    this.horse = new Horse()
    this.mesh = new Group().add(this.horse.mesh)
    this.update(0)
  }

  update(dt) {
    const { body, mesh, horse } = this
    mesh.position.set(body.x, body.y - body.size.height / 2, body.z)
    if (body.dead) horse.lie()
    horse.update(dt)
  }

  end() {
    this.horse.end()
  }
}
