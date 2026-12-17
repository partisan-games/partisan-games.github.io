import Sprite from '/core/actor/sprites/Sprite.js'
import { ctx } from '/core/io/canvas2d.js'
import { outsideView } from '/core/actor/sprites/worldView.js'
import spriteArt from '/core/actor/soldiers/spriteArt.js'

const art = spriteArt['muzzle-flash']
const duration = art.clips.fire.seconds
/** How wide a flash is, in metres: a small arm's and a gun's. */
export const flashWidths = { smallArm: .4, cannon: .8 }

/** One flash anchored at the gun's muzzle; World advances it once with its owning gun. */
export default class MuzzleFlash extends Sprite {
  constructor(camera, { width = art.frame.width * .75 } = {}) {
    const scale = width / art.frame.width
    super(art.src, {
      names: ['fire'], frameCount: art.columns, defaultAnimation: 'fire', animationTime: duration,
      width: art.frame.width * scale, height: art.frame.height * scale, z: -1,
    })
    this.camera = camera
    this.pixelScale = scale
    this.age = 0
    this.hide()
  }

  get offScreen() {
    return outsideView(this, this.camera)
  }

  /** Shows it from the start at the muzzle `x`, `y`, pointing `angle`, `width` pixels wide if given, as the gun is seen now. */
  start({ x, y }, angle, width) {
    if (width !== undefined) this.resize(width)
    this.setPosition(x, y)
    this.angle = angle
    this.age = 0
    this.reset()
    this.setAnimation('fire', false)
    this.show()
  }

  resize(width) {
    this.pixelScale = width / art.frame.width
    this.width = width
    this.height = art.frame.height * this.pixelScale
  }

  update(dt) {
    if (!this.visible) return
    super.update(dt)
    this.age += dt
    if (this.age >= duration) this.hide()
  }

  render() {
    if (!this.shown || !this.animation) return
    const { width, height } = art.frame
    const scale = this.pixelScale
    const frame = Math.min(art.columns - 1, Math.floor(this.age / duration * art.columns))
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(this.image, frame * width, 0, width, height,
      -art.anchor.x * scale, -art.anchor.y * scale, width * scale, height * scale)
    ctx.restore()
  }
}
