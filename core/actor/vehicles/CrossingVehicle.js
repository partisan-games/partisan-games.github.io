import { inSightAcross } from '/core/actor/worldView.js'
import Health from '/core/gameplay/Health.js'
import { durability, hits } from '/core/gameplay/durability.js'

/**
 * A vehicle that crosses the view along a street: it comes in at the view's edge `x` the way of `direction` and drives
 * at `speed` metres a second, `length` metres long and `pixelsPerMeter` on the screen, its wheels on `feet`. While it is
 * in sight of the `camera` (`cameraX`, `width`) its `gun` fires, each shot through `fire()`. It is as tough as its kind
 * of `durability`, if it has one, and each blast on it deals its damage; a wreck stays where it stopped. With no kind, nothing destroys it.
 */
export default class CrossingVehicle {
  constructor({ x, feet, pixelsPerMeter, direction, camera, speed, length, durability: kind = null, gun = null }) {
    Object.assign(this, { feet, pixelsPerMeter, direction, camera, speed, gun })
    this.health = kind && new Health({ maximum: durability[kind].health })
    this.width = length * pixelsPerMeter
    this.x = x - direction * this.width / 2
    this.layer = -.5
    this.travelTime = 0
  }

  get destroyed() {
    return Boolean(this.health) && !this.health.alive
  }

  /** In sight of the player, wholly or in part. */
  get inSight() {
    return inSightAcross(this, this.camera)
  }

  /** Gone past the far edge of the view. */
  get passed() {
    const { x, width, direction, camera } = this
    return direction > 0 ? x - width / 2 > camera.cameraX + camera.width : x + width / 2 < camera.cameraX
  }

  /** Off the street for good: passed, or wrecked and left behind the view. */
  get gone() {
    return this.passed || (this.destroyed && this.x + this.width / 2 < this.camera.cameraX)
  }

  update(dt) {
    this.travelTime += dt
    if (this.destroyed) return
    this.x += this.direction * this.speed * this.pixelsPerMeter * dt
    this.gun?.update(dt, this.inSight, () => this.fire())
  }

  /** One shot of its gun; whether it went, as a shell kept with nothing to hit. */
  fire() {
    return true
  }

  /** Whether the point `x`, `y` on the screen is on it. */
  contains() {
    return false
  }

  /** A blast of `damage`, a grenade's unless given, at `x`, `y` on it; whether it hit. */
  blast(x, y, damage = hits.grenade.damage) {
    if (this.destroyed || !this.contains(x, y)) return false
    this.health?.damage(damage)
    return true
  }
}
