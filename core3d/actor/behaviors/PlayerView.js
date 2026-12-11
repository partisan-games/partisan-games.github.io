import ChaseCamera from '/core3d/actor/ChaseCamera.js'

/** The player's camera, reading gameplay state; the game draws the player's health in its own corner. */
export default class PlayerView {
  constructor({ mesh, height, camera }) {
    if (camera) {
      this.alignCamera = true
      this.chaseCamera = new ChaseCamera({ camera, mesh, height })
    }
  }

  update(dt, state) {
    if (this.alignCamera) {
      this.chaseCamera.alignCamera()
      this.alignCamera = false
    }
    this.chaseCamera?.update(dt, state)
  }
}
