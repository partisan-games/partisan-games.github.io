import { ctx, viewport } from '../io/canvas2d.js'
import { assets } from '/config.js'
import { assetUrl } from '/core/io/phoneAssets.js'

export default class Background {
  constructor(src, gameAssets) {
    this.image = new Image()
    this.image.src = assetUrl(assets.images + src, gameAssets, { ...gameAssets, minScale: .75 })
    this.image.onload = () => {
      this.onload()
    }
  }

  onload() {}

  render() {
    ctx.drawImage(this.image, 0, 0, viewport.width, viewport.height)
  }
}
