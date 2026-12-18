import { ctx, viewport } from '/core/io/canvas2d.js'
import { assets } from '/config.js'
import { panorama } from './streets.js'
import { assetUrl } from '/core/io/phoneAssets.js'
import imageAsset from '/core/io/imageAsset.js'

/** A street's panorama as high as the screen, slid by `camera.cameraX`, the screen's pixels the camera has moved. */
export default class Panorama {
  constructor(src, camera) {
    this.camera = camera
    const url = assetUrl(assets.images + src, camera.gameAssets, { height: camera.gameAssets?.height, minScale: .95 })
    this.image = imageAsset(url, camera.gameAssets)
  }

  /** Screen pixels to a pixel of the picture. */
  get scale() {
    return viewport.height / panorama.height
  }

  /** How far the camera can slide before the picture's right edge reaches the screen's. */
  get length() {
    return Math.max(0, panorama.width * this.scale - viewport.width)
  }

  render() {
    if (!this.image.naturalWidth) return
    const left = this.camera.cameraX / this.scale
    const width = Math.min(viewport.width / this.scale, panorama.width - left)
    ctx.save()
    ctx.imageSmoothingEnabled = true
    const sx = this.image.naturalWidth / panorama.width
    ctx.drawImage(this.image, left * sx, 0, width * sx, this.image.naturalHeight, 0, 0, width * this.scale, viewport.height)
    ctx.restore()
    this.contactShadows()
  }

  /** Diffuse contact shade anchors feet and wheels; masked windows and cover cast none on the street. */
  contactShadows() {
    const { camera } = this
    ctx.save()
    for (const [spread, color] of [[1.5, '#1b242b12'], [1, '#1b242b28']]) {
      ctx.fillStyle = color
      ctx.beginPath()
      const ellipse = (x, feet, width, height) => {
        const screenX = x - camera.cameraX
        if (screenX + width < 0 || screenX - width > viewport.width) return
        ctx.moveTo(screenX + width * spread, feet)
        ctx.ellipse(screenX, feet, width * spread, height * spread, 0, 0, Math.PI * 2)
      }
      for (const { body, view: shown, spot } of camera.occupiers) {
        if (body.dead || spot?.opening) continue
        const view = shown.view ?? shown
        if (!Number.isFinite(view.height)) continue
        ellipse(view.x, view.y + view.height / 2, view.height * .13, Math.max(1, view.height * .018))
      }
      for (const vehicle of [camera.tank, camera.relief])
        if (vehicle) ellipse(vehicle.x, vehicle.feet - 1, vehicle.width * .38, Math.max(2, vehicle.width * .015))
      ctx.fill()
    }
    ctx.restore()
  }
}
