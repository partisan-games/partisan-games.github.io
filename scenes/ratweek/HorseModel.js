import { Group } from 'three'
import Horse from '/core3d/actor/animals/Horse.js'

/** Metres the horse's middle stands above the ground when it lies on its side. */
const lyingHeight = .4

/**
 * A horse led in a column of refugees, walking with its body; when the body falls, it lies on its side where it fell,
 * its walk stopped.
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
    if (body.alive) {
      horse.update(dt)
      return
    }
    horse.mesh.rotation.z = Math.PI / 2
    horse.mesh.position.y = lyingHeight
  }

  end() {
    this.horse.end()
  }
}
