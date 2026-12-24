import { viewport } from './canvas2d.js'

/**
 * A still picture of the world kept in the screen's own pixels: painted once, then copied each frame, instead of its
 * layers being resized and laid over one another every time.
 */
export default class ScreenPicture {
  canvas = null

  get size() {
    const { width, height, scale } = viewport
    return { width: Math.round(width * scale), height: Math.round(height * scale), scale }
  }

  /** Whether it is painted for the screen as it is now. */
  get ready() {
    const { width, height, scale } = this.size
    return Boolean(this.canvas) && this.scale === scale && this.canvas.width === width && this.canvas.height === height
  }

  /** Paints it anew with `paint(ctx)`, in the world's pixels; one that returns false had nothing to paint yet. */
  paint(paint) {
    const { width, height, scale } = this.size
    this.canvas ??= document.createElement('canvas')
    Object.assign(this.canvas, { width, height })
    const ctx = this.canvas.getContext('2d')
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    this.scale = paint(ctx) === false ? null : scale
  }

  /** The next frame paints it again. */
  outdate() {
    this.scale = null
  }

  /** Copies it to the screen's `ctx` pixel for pixel, painted first with `paint` if it must be; false with none yet. */
  draw(ctx, paint) {
    if (!this.ready) this.paint(paint)
    if (!this.ready) return false
    const { offset } = viewport
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, Math.round(offset.x), Math.round(offset.y))
    ctx.drawImage(this.canvas, 0, 0)
    ctx.restore()
    return true
  }

  /** Frees its pixels. */
  dispose() {
    if (this.canvas) this.canvas.width = this.canvas.height = 0
    this.canvas = null
    this.outdate()
  }
}
