import { assets } from '/config.js'
import { assetVariant } from '/core/io/phoneAssets.js'
import imageAsset, { onImageLoad } from '/core/io/imageAsset.js'
import { ctx, viewport } from '/core/io/canvas2d.js'

/**
 * Scenery repeated across the screen and moving at `depth` of the camera's horizontal speed: 1 moves with the
 * ground, less lies farther away. Heights are world heights, so the scenery sinks as the plane climbs.
 * `drift` moves the layer by itself, in pixels per second, as wind moves clouds.
 */
export default class ParallaxLayer {
  constructor({ src, count, depth, z, camera, place, drift = 0, opacity = 1 }) {
    this.depth = depth
    this.drift = drift
    this.camera = camera
    this.opacity = opacity
    this.position = { z }
    this.sprites = Array.from({ length: count }, () => ({ x: Math.random() * viewport.width, y: 0 }))
    const path = assets.images + src
    this.variant = assetVariant(path, camera.gameAssets, { width: camera.gameAssets?.width, minScale: .65 })
    this.image = imageAsset(this.variant?.url ?? path, camera.gameAssets)
    this.imageLoaded = new Promise(resolve => {
      onImageLoad(this.image, () => {
        this.sprites.forEach(sprite => {
          sprite.y = place(this.height)
        })
        resolve(this.image)
      })
    })
  }

  get height() {
    return this.variant?.sourceHeight ?? this.image.naturalHeight
  }

  update(dt) {
    for (const sprite of this.sprites) sprite.x += this.drift * dt
  }

  /** Drawn inside the camera's translation, so it adds the camera back to place each sprite on the screen. */
  render() {
    if (!this.image.naturalWidth) return
    const width = this.variant?.sourceWidth ?? this.image.naturalWidth
    const { height } = this
    const span = viewport.width + width
    const left = this.camera.cameraX
    ctx.save()
    ctx.globalAlpha *= this.opacity
    for (const sprite of this.sprites) {
      const screenX = ((sprite.x - left * this.depth) % span + span) % span - width / 2
      ctx.drawImage(this.image, left + screenX - width / 2, sprite.y - height / 2, width, height)
    }
    ctx.restore()
  }
}
