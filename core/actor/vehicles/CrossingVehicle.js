import { inSightAcross } from '/core/actor/worldView.js'

/**
 * A vehicle that crosses the view along a street: it comes in at the view's edge `x` the way of `direction` and drives
 * at `speed` metres a second, `length` metres long and `pixelsPerMeter` on the screen, its wheels on `feet`. While it is
 * in sight of the `camera` (`cameraX`, `width`) its `gun` fires, each shot through `fire()`; `armor` blasts on it wreck
 * it, and a wreck stays where it stopped.
 */
export default class CrossingVehicle {
  constructor({ x, feet, pixelsPerMeter, direction, camera, speed, length, armor = Infinity, gun = null }) {
    Object.assign(this, { feet, pixelsPerMeter, direction, camera, speed, armor, gun })
    this.width = length * pixelsPerMeter
    this.x = x - direction * this.width / 2
    this.layer = -.5
    this.travelTime = 0
  }

  get destroyed() {
    return this.armor === 0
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

  /** A grenade's blast at `x`, `y` on it takes one of its armour; whether it hit. */
  blast(x, y) {
    if (this.destroyed || !this.contains(x, y)) return false
    this.armor--
    return true
  }
}
