import BodySprite from '/core/actor/sprites/BodySprite.js'
import flagBearerArt from './flagBearerArt.js'
import Flag from './Flag.js'
import ArtClip, { atlasAssetSize } from '/core/actor/sprites/ArtClip.js'

/**
 * Where the pole stands ahead of the bearer's middle, how high it reaches above his feet, and where its flag hangs,
 * in pixels of the picture as drawn.
 */
const pole = { top: 143, flag: 140 }

/**
 * How a flag bearer looks, partisan or `italian`: standing with his pole, its flag waving on `flagTime()`, the
 * presentation time the flags of a battle share. It only reads the body.
 */
export default class FlagBearerSprite extends BodySprite {
  constructor(body, { italian = false, flagTime, projection, camera }) {
    const art = flagBearerArt[italian ? 'italian' : 'partisan']
    const gameAssets = camera?.gameAssets
    const assetSize = gameAssets && atlasAssetSize(projection.length(body.size.height), art.referencePixels)
    super(body, art.src, { projection, camera, hitReaction: false, gameAssets, assetSize })
    this.flag = new Flag({ x: 0, y: 0, italian, getTime: flagTime })
    this.sheet = new ArtClip(art, { gameAssets, assetSize })
    this.children.push(this.sheet, this.flag)
    this.walked = 0
    this.hitsSeen = body.hitsTaken
    this.hitTime = Infinity
    this.update(0)
  }

  get poleX() {
    const { poleAhead, referencePixels } = this.sheet.art
    return this.x + poleAhead * this.height / referencePixels * this.flipY
  }

  update(dt) {
    super.update(dt)
    if (!this.flag) return
    if (this.body.state === 'move') this.walked += Math.abs(this.body.vx) * dt
    this.hitTime = this.body.hitsTaken > this.hitsSeen ? 0 : this.hitTime + dt
    this.hitsSeen = this.body.hitsTaken
    const progress = this.body.dead ? Math.min(1, this.body.stateTime / this.sheet.seconds('dead')) : 0
    this.poleAngle = progress * progress * Math.PI / 2
    this.flag.settle = progress
    this.flag.way = this.flipY
    const unit = this.height / 80
    this.flag.width = 104 * unit
    this.flag.height = 65 * unit
    this.flag.setPosition(this.poleX + Math.sin(this.poleAngle) * pole.flag * unit * this.flipY,
      this.y + this.height / 2 - Math.cos(this.poleAngle) * pole.flag * unit - progress * 7 * unit)
  }

  get animation() {
    if (this.body.dead) return { name: 'dead', time: this.body.stateTime }
    if (this.hitTime < this.sheet.seconds('hit')) return { name: 'hit', time: this.hitTime }
    if (this.body.state === 'move')
      return { name: 'walk', time: this.walked / this.sheet.art.stride * this.sheet.seconds('walk') }
    return { name: 'idle', time: this.body.stateTime }
  }

  render(ctx) {
    if (!this.shown) return
    const feet = this.y + this.height / 2
    const unit = this.height / 80
    ctx.save()
    ctx.strokeStyle = '#51422e'
    ctx.lineWidth = 2 * unit
    ctx.beginPath()
    ctx.moveTo(this.poleX, feet)
    ctx.lineTo(this.poleX + Math.sin(this.poleAngle) * pole.top * unit * this.flipY,
      feet - Math.cos(this.poleAngle) * pole.top * unit)
    ctx.stroke()
    ctx.restore()
    this.sheet.draw(ctx, { ...this.animation, x: this.x, y: feet,
      scaleX: this.height / this.sheet.art.referencePixels, flip: this.flipY })
  }
}
