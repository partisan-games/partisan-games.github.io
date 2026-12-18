import WorldPart from '/core/actor/sprites/WorldPart.js'
import { ctx } from '/core/io/canvas2d.js'

/**
 * A part drawn from one frame of a horizontal strip of equal frames, such as a turning propeller or a breathing crew.
 * Its owner places it and picks `frame`; the part is the size of one frame times `scale`.
 */
export default class AtlasPart extends WorldPart {
  constructor(src, { frames, scale = 1, ...options }) {
    super(src, { scale, ...options })
    this.frames = frames
    this.partScale = scale
    this.frame = 0
  }

  onload() {
    this.width = this.sourceWidth / this.frames * this.partScale
    this.height = this.sourceHeight * this.partScale
  }

  render() {
    if (this.shown) this.draw()
  }

  /** Draws the current frame where the part is; an owner that draws the part itself, in its own order, calls this. */
  draw() {
    if (!this.image.naturalWidth) return
    const frameWidth = this.sourceWidth / this.frames
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    ctx.scale(this.flipY, this.flipX)
    ctx.drawImage(this.image, ...this.sourceRect(this.frame * frameWidth, 0, frameWidth, this.sourceHeight),
      -this.width / 2, -this.height / 2, this.width, this.height)
    ctx.restore()
  }
}
