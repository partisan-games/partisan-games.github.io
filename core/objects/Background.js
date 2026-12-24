import { ctx, viewport } from '../io/canvas2d.js'
import { assets } from '/config.js'
import { assetUrl } from '/core/io/phoneAssets.js'
import imageAsset, { onImageLoad } from '/core/io/imageAsset.js'

export default class Background {
  constructor(src, gameAssets) {
    this.image = imageAsset(assetUrl(assets.images + src, gameAssets, { ...gameAssets, minScale: .75 }), gameAssets)
    onImageLoad(this.image, () => this.onload())
  }

  onload() {}

  render(target = ctx) {
    target.drawImage(this.image, 0, 0, viewport.width, viewport.height)
  }
}
