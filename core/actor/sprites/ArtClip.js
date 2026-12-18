import GameObject2D from './GameObject2D.js'
import atlasFrame, { sampleArtClip, clipSeconds } from './atlasFrame.js'
import { viewport } from '/core/io/canvas2d.js'

/** Body sizes are measured in scene pixels. The atlas is cropped in its original pixels. */
export function atlasAssetSize(drawnHeight, sourceHeight) {
  const pixels = drawnHeight * viewport.scale
  return pixels >= 24 ? { ratio: pixels / sourceHeight } : {}
}

/** A separately loaded atlas, drawn by its owning view at a measured anchor; never an independent actor. */
export default class ArtClip extends GameObject2D {
  constructor(art, { gameAssets, assetSize = {} } = {}) {
    super(art.src, { width: art.width, height: art.height, visible: false, gameAssets, assetSize })
    this.art = art
  }

  sample(name, seconds, reverse = false) {
    return sampleArtClip(this.art.clips[name], seconds, reverse)
  }

  seconds(name) {
    return clipSeconds(this.art.clips[name])
  }

  draw(ctx, { name, time, x, y, scaleX, scaleY = scaleX, flip = 1, reverse = false }) {
    if (!this.image.naturalWidth) return false
    const { width, height, anchor, gutter = 0 } = this.art
    const { row, frame } = this.sample(name, time, reverse)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(flip, 1)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(this.image, ...this.sourceRect(...atlasFrame(width, height, frame, row, gutter)),
      -anchor.x * scaleX, -anchor.y * scaleY, width * scaleX, height * scaleY)
    ctx.restore()
    return true
  }

  // The renderer visits children too; the owner alone decides which clip to draw.
  render() {}
}
