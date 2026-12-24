import { inSightAcross } from '/core/actor/sprites/worldView.js'
import Health from '/core/gameplay/Health.js'
import { durability } from '/core/gameplay/durability.js'
import Flame from '/core/actor/effects/Flame.js'
import Sound from '/core/io/audio/SoundSource.js'

/** Seconds a vehicle set on fire burns before it is a wreck, whatever its health. */
export const burnTime = 4

/** The fire on a vehicle set alight, at the point it caught, until it has burnt out; it only reads the vehicle. */
class VehicleFire {
  constructor(vehicle) {
    this.vehicle = vehicle
    this.flame = new Flame()
    this.burnSound = new Sound('fire.mp3', { volume: .3, loop: true, profile: 'fire', spatial: { getPosition: () => this.flame } })
    this.sounds = [this.burnSound]
    this.layer = -.6
  }

  update(dt) {
    const { vehicle, flame } = this
    this.burnSound.setPlaying(vehicle.burning)
    if (!vehicle.burning) return flame.clear()
    flame.x = vehicle.x + vehicle.direction * vehicle.ignition.x
    flame.y = vehicle.feet + vehicle.ignition.y
    flame.update(dt)
  }

  render() {
    this.flame.render()
  }
}

/**
 * A vehicle that crosses the view along a street: it comes in at the view's edge `x` the way of `direction` and drives
 * at `speed` metres a second, `length` metres long and `pixelsPerMeter` on the screen, its wheels on `feet`. While it is
 * in sight of the `camera` (`cameraX`, `width`) its `gun` fires, each shot through `fire()`. It is as tough as its kind
 * of `durability`, if it has one; set on fire, it stops, holds its fire and burns out to a wreck in `burnTime`, which
 * stays where it stopped. With no kind, nothing destroys it.
 */
export default class CrossingVehicle {
  constructor({ x, feet, pixelsPerMeter, direction, camera, speed, length, durability: kind = null, gun = null }) {
    Object.assign(this, { feet, pixelsPerMeter, direction, camera, speed, gun })
    this.health = kind && new Health({ maximum: durability[kind].health })
    this.width = length * pixelsPerMeter
    this.x = x - direction * this.width / 2
    this.layer = -.5
    this.travelTime = 0
    /** Where on it the fire caught, from its middle the way it drives and from its wheels, or null. */
    this.ignition = null
    this.children = [new VehicleFire(this)]
  }

  get destroyed() {
    return Boolean(this.health) && !this.health.alive
  }

  get burning() {
    return this.ignition !== null && !this.destroyed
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
    if (this.burning) {
      this.burnt += dt
      const { health } = this
      health.damage(this.burnt >= burnTime ? health.current : Math.min(health.current, health.maximum * dt / burnTime))
    }
    if (this.destroyed || this.burning) return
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

  /** Fire at `x`, `y`, as of a Molotov cocktail, sets it alight there if it is on it; whether it caught. */
  ignite(x, y) {
    if (!this.health || this.destroyed || this.burning || !this.contains(x, y)) return false
    this.ignition = { x: (x - this.x) * this.direction, y: y - this.feet }
    this.burnt = 0
    return true
  }
}
