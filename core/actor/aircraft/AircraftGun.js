import BulletSprite from '/core/actor/projectiles/BulletSprite.js'
import MuzzleFlash, { flashWidths } from '/core/actor/effects/MuzzleFlash.js'
import Sound from '/core/io/audio/SoundSource.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** How far along the nose, in pixels of the picture, the flash points from its muzzle. */
const ahead = 10

/**
 * The bang of a plane's guns at each round its body fires, a flash at its `muzzle` and the views of its bullets, for the
 * plane's `sprite`. The muzzle is a point of the plane's picture, which faces `facing` (1 right, -1 left); the sprite
 * gives its offset on the screen, unmirrored and unturned, with `artOffset(x, y)`. With no muzzle it shows no flash.
 */
export default class AircraftGun {
  constructor(sprite, { muzzle = null, facing = sprite.facing } = {}) {
    Object.assign(this, { sprite, muzzle, facing })
    this.sound = new Sound(gunSounds.aircraftGun.shot, { profile: 'rifle', spatial: { getPosition: () => sprite.position } })
    sprite.sounds.push(this.sound)
    this.shotsSeen = sprite.body.shotsFired
    if (muzzle) {
      this.flash = new MuzzleFlash(sprite.camera ?? { cameraX: 0, cameraY: 0 })
      sprite.children.push(this.flash)
    }
  }

  /** The point `x`, `y` of the picture on the screen, as the plane is mirrored and turned now. */
  pointOf(x, y) {
    const { sprite } = this
    const offset = sprite.artOffset(x, y)
    const across = offset.x * sprite.flipY, down = offset.y * (sprite.flipX ?? 1)
    const cos = Math.cos(sprite.angle), sin = Math.sin(sprite.angle)
    return { x: sprite.x + across * cos - down * sin, y: sprite.y + across * sin + down * cos }
  }

  /** The flash on the muzzle, pointing along the nose, as the plane flies on. */
  placeFlash() {
    const [x, y] = this.muzzle
    const at = this.pointOf(x, y), on = this.pointOf(x + this.facing * ahead, y)
    this.flash.setPosition(at.x, at.y)
    this.flash.angle = Math.atan2(on.y - at.y, on.x - at.x)
  }

  update() {
    const { sprite } = this, { body } = sprite
    const fired = body.shotsFired > this.shotsSeen
    if (fired) this.sound.play()
    if (this.flash) {
      if (fired) this.flash.start({ x: 0, y: 0 }, 0, sprite.projection.length(flashWidths.smallArm))
      if (body.dead) this.flash.hide()
      if (this.flash.visible) this.placeFlash()
    }
    this.shotsSeen = body.shotsFired
    sprite.syncViews(body.bullets.projectiles, bullet => new BulletSprite(bullet, sprite.projection))
  }
}
