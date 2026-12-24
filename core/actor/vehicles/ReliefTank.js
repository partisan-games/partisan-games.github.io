import CrossingVehicle from '/core/actor/vehicles/CrossingVehicle.js'
import VehicleGun from '/core/gameplay/VehicleGun.js'
import AdvanceSprite from '/core/actor/AdvanceSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** Metres a second, as slow as the Panzer, so the player sees what it does. */
const speed = 4
/** How long its firing pictures show after a shot, in seconds. */
const firing = .34

/**
 * A Red Army T-34-85 that drives across the street on `feet`, at `pixelsPerMeter`, from `x` the way of `direction`.
 * While in sight of the `camera` (`cameraX`, `width`) it fires: `first` seconds after it comes into sight and then
 * every `interval` seconds it asks `onShot()` to hit a German, `shells` times at most, and keeps its shell when there
 * is none to hit. Neither side's fire stops it.
 */
export default class ReliefTank extends CrossingVehicle {
  constructor({ first = 1, interval = 1.6, shells = 3, onShot = () => false, ...place }) {
    const sprite = new AdvanceSprite('t34', { gameAssets: place.camera?.gameAssets, pixelsPerMeter: place.pixelsPerMeter })
    super({ ...place, speed, length: sprite.worldWidth, gun: new VehicleGun({ first, interval, shells }) })
    this.sprite = sprite
    this.children.push(...sprite.children)
    this.shotSound = new Sound(gunSounds.cannon.shot, { profile: 'cannon', spatial: { getPosition: () => ({ x: this.x, y: this.feet }) } })
    this.sounds = [this.shotSound]
    this.onShot = onShot
  }

  fire() {
    if (!this.onShot()) return false
    this.shotSound.play()
    return true
  }

  render(ctx) {
    const { sinceShot } = this.gun
    const shot = sinceShot < firing
    const draw = { x: this.x, y: this.feet, scale: this.pixelsPerMeter, flip: this.direction }
    this.sprite.draw(ctx, { ...draw, name: shot ? 'attack' : 'drive', time: shot ? sinceShot : this.travelTime })
    if (shot) this.sprite.drawShot(ctx, { ...draw, name: 'attack', age: sinceShot })
  }
}
