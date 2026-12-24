import { Scene } from 'three'

/**
 * A scene of its own, seen through its own `camera` and drawn over the world, so a wall the player stands at cannot
 * cut into it, as the weapon or the hands of a first-person view. Its owner adds what it shows to `scene` and disposes
 * that with the game.
 */
export default class OverlayView {
  constructor(camera) {
    this.camera = camera
    this.scene = new Scene().add(camera)
  }

  /** Gives the camera the screen's `aspect`; tells whether it changed. */
  fit(aspect) {
    const { camera } = this
    if (camera.aspect === aspect) return false
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    return true
  }

  /** Draws the scene over what `renderer` has drawn this frame, without clearing it or counting itself in its stats. */
  render(renderer) {
    const { autoClear } = renderer
    const { autoReset } = renderer.info
    renderer.autoClear = renderer.info.autoReset = false
    try {
      renderer.clearDepth()
      renderer.render(this.scene, this.camera)
    } finally {
      renderer.autoClear = autoClear
      renderer.info.autoReset = autoReset
    }
  }
}
