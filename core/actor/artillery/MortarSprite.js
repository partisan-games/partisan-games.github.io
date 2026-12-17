import BodySprite from '/core/actor/sprites/BodySprite.js'
import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import MortarBombSprite from '/core/actor/projectiles/MortarBombSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import { mortarShape } from '/core/gameplay/bodies/artillery/Mortar.js'
import { damageVisible } from '/core/actor/sprites/wreckView.js'
import FadingSmoke from '/core/actor/effects/FadingSmoke.js'
import LaunchFlashes, { cannonFlash } from '/core/actor/effects/LaunchFlashes.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const folder = 'game-ready/artiljerija/minobacac/'

/**
 * How a mortar body looks and sounds in 2D: its base plate, its tube turned at its foot to its elevation, the bipod
 * under the tube, all drawn facing right and mirrored when it faces left; the bang of a shot
 * and its bombs. Destroyed, its shattered parts lie scattered on the ground. It only reads the body.
 */
export default class MortarSprite extends BodySprite {
  constructor(body, { projection, camera }) {
    super(body, folder + 'cev.webp', { projection, camera })
    this.bipod = new GameObject2D(folder + 'dvonozac.webp', { visible: false })
    this.plate = new GameObject2D(folder + 'ploca.webp', { visible: false })
    this.wreck = new GameObject2D(folder + 'wreck.webp', { visible: false })
    this.damagedParts = Object.fromEntries(['cev', 'dvonozac', 'ploca'].map(name =>
      [name, new GameObject2D(folder + name + '-damaged.webp', { visible: false })]))
    this.children.push(this.bipod, this.plate, this.wreck, ...Object.values(this.damagedParts))
    this.shotSound = new Sound(gunSounds.cannon.shot, { volume: .7, profile: 'cannon', spatial: { getPosition: () => this.muzzle } })
    this.sounds.push(this.shotSound)
    this.shotsSeen = body.shotsFired
    this.children.push(new LaunchFlashes(this, [body.shells], cannonFlash))
    this.smoke = new FadingSmoke()
    this.stateSeen = null
    this.update(0)
  }

  get muzzle() {
    return this.projection.point(this.body.muzzle)
  }

  update(dt) {
    super.update(dt)
    const { body } = this
    if (body.state === 'dead') {
      if (this.stateSeen !== 'dead') {
        const point = this.projection.point({ x: body.x, y: body.ground + .1 })
        this.smoke.start(point.x, point.y)
      }
      this.smoke.update(dt)
    } else this.smoke.clear()
    this.stateSeen = body.state
    if (body.shotsFired > this.shotsSeen) this.shotSound.play()
    this.shotsSeen = body.shotsFired
    this.syncViews(body.shells.projectiles, bomb => new MortarBombSprite(bomb, this.projection))
  }

  /** Draws `image` with its point `held`, in its pixels, at the world point `at`, turned up by `angle`. */
  drawPart(ctx, image, held, at, angle = 0) {
    if (!image.naturalWidth) return
    const { projection, body } = this
    const { x, y } = projection.point(at)
    const scale = projection.length(mortarShape.pixel)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(body.forward, 1)
    ctx.rotate(-angle)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(image, -held.x * scale, -held.y * scale, image.naturalWidth * scale, image.naturalHeight * scale)
    ctx.restore()
  }

  render(ctx) {
    if (!this.shown) return
    const { body } = this
    const { tube, bipod, plate } = mortarShape
    const ground = { x: body.x, y: body.ground }
    if (body.dead && this.wreck.image.naturalWidth) {
      this.drawPart(ctx, this.wreck.image, mortarShape.wreck.ground, ground)
      if (body.state === 'dead') this.smoke.render()
      return
    }
    const damaged = body.dead || damageVisible(this)
    const image = (name, original) => damaged && this.damagedParts[name].image.naturalWidth
      ? this.damagedParts[name].image : original
    const tubeImage = image('cev', this.image)
    const bipodImage = image('dvonozac', this.bipod.image)
    const plateImage = image('ploca', this.plate.image)
    if (body.dead)
      // Keep the old parts visible until the shattered replacement has loaded.
      this.drawPart(ctx, tubeImage, tube.foot, { x: body.x, y: body.ground + (tube.image.height - tube.foot.y) * mortarShape.pixel })
    else {
      const top = body.bipodTop
      this.drawPart(ctx, bipodImage, bipod.feet, { x: top.x, y: body.ground })
      this.drawPart(ctx, tubeImage, tube.foot, body, body.elevation)
    }
    this.drawPart(ctx, plateImage, plate.bottom, ground)
    if (body.state === 'dead') this.smoke.render()
  }
}
