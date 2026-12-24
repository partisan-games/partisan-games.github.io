import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import atlasFrame from '/core/actor/sprites/atlasFrame.js'
import { ctx, viewport } from '/core/io/canvas2d.js'

/**
 * The drawn splash, as its preparation measured it:
 * cells of `cell` pixels in one row, where the water is struck at `anchor`, `frames` drawn phases of `frameSeconds`.
 */
const art = { src: 'game-ready/effects/water-splash/splash.webp', cell: 256, anchor: { x: 128, y: 182 }, frames: 8, frameSeconds: .08 }
const duration = art.frames * art.frameSeconds

/** How wide a splash is, in metres, the cell it is drawn in. */
export const splashSize = 2.4

/** One small splash where something strikes the water, played once from the point struck and then hidden. */
export default class WaterSplash extends GameObject2D {
  /** `width` is the pixels its cell takes on the screen. */
  constructor({ width, gameAssets }) {
    super(art.src, { width: art.cell * 12, height: art.cell, gameAssets, assetSize: { ratio: width / art.cell * viewport.scale } })
    this.scaleX = this.scaleY = width / art.cell
    this.hide()
  }

  start(x, y) {
    this.setPosition(x, y)
    this.age = 0
    this.show()
  }

  // a splash also ends if its image has not loaded
  update(dt) {
    if (!this.visible) return
    this.age += dt
    if (this.age >= duration) this.hide()
  }

  render() {
    if (!this.shown || !this.image.naturalWidth) return
    const frame = Math.min(art.frames - 1, Math.floor(this.age / art.frameSeconds))
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.scale(this.scaleX, this.scaleY)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(this.image, ...this.sourceRect(...atlasFrame(art.cell, art.cell, frame, 0)), -art.anchor.x, -art.anchor.y, art.cell, art.cell)
    ctx.restore()
  }
}
