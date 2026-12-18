import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import { outsideView } from '/core/actor/sprites/worldView.js'
import { viewport } from '/core/io/canvas2d.js'

/** A building standing on the ground at a fixed place in the world. */
export default class WorldSprite extends GameObject2D {
  constructor(src, { camera, groundY, x }) {
    super(src, { x, gameAssets: camera?.gameAssets, assetSize: camera?.gameAssets && { ratio: viewport.scale } })
    this.camera = camera
    this.groundY = groundY
  }

  onload() {
    this.placeOnGround(this.groundY)
  }

  get offScreen() {
    return outsideView(this, this.camera)
  }
}
