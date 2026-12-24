import CrossingVehicle from '/core/actor/vehicles/CrossingVehicle.js'
import VehicleGun from '/core/gameplay/VehicleGun.js'
import AdvanceSprite, { advanceHeight } from '/core/actor/AdvanceSprite.js'
import art from '/core/actor/advanceArt.js'
import MuzzleFlash from '/core/actor/effects/MuzzleFlash.js'
import Sound from '/core/io/audio/SoundSource.js'
import { hits } from '/core/gameplay/durability.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** Metres a second: slow enough that a grenade thrown at it lands on it, unless at its very tail (owner, 2026-11-27). */
const speed = 4
// Visible hull and turret in the shared Panzer III atlas, with the antenna and barrel excluded.
const target = [[0, 188, 454, 282], [166, 107, 314, 188]]
/** The commander's head and shoulders above the hatch, in his own atlas, measured on his idle frames. */
const commander = [0, 28, 44, 84]
/** The tip of the barrel in the same atlas, measured on its drive frames. */
const muzzle = { x: 401, y: 149 }
/** A 75 mm shell every few seconds while it is in sight; as a soldier's rounds, few of them hit the player in his cover. */
const gun = { interval: 3.5, damage: hits.shell75.damage * frontSoldier.hitShare }

/** A Panzer III, a medium tank, crossing the street; its commander looks out of the hatch. */
export default class CrossingTank extends CrossingVehicle {
  /** As a `CrossingVehicle`; `onShot(damage)` is each of its hits. */
  constructor({ onShot = () => {}, ...place }) {
    const sprite = new AdvanceSprite('tank', { gameAssets: place.camera?.gameAssets, pixelsPerMeter: place.pixelsPerMeter })
    super({ ...place, speed, length: sprite.worldWidth, durability: 'mediumTank', gun: new VehicleGun(gun) })
    this.sprite = sprite
    this.flash = new MuzzleFlash(place.camera)
    this.children.push(...sprite.children, this.flash)
    this.shotSound = new Sound(gunSounds.cannon.shot, { profile: 'cannon', spatial: { getPosition: () => this.muzzle } })
    this.sounds = [this.shotSound]
    this.onShot = onShot
    /** Seconds since a bullet hit the commander, or null while he looks out. */
    this.commanderHit = null
  }

  /** Where the barrel's tip is on the screen. */
  get muzzle() {
    const { anchor, standingPixels } = this.sprite.sheet.art
    const scale = this.pixelsPerMeter * this.sprite.height / standingPixels
    return { x: this.x + this.direction * (muzzle.x - anchor.x) * scale, y: this.feet + (muzzle.y - anchor.y) * scale }
  }

  update(dt) {
    // a wreck stands still, its last picture held
    if (this.destroyed) return
    if (this.commanderHit !== null) this.commanderHit += dt
    super.update(dt)
  }

  fire() {
    this.flash.start(this.muzzle, this.direction > 0 ? 0 : Math.PI)
    this.shotSound.play()
    this.onShot(gun.damage)
    return true
  }

  contains(x, y) {
    const { anchor, standingPixels } = this.sprite.sheet.art
    const scale = this.pixelsPerMeter * this.sprite.height / standingPixels
    const localX = (x - this.x) * this.direction / scale + anchor.x
    const localY = (y - this.feet) / scale + anchor.y
    return target.some(([left, top, right, bottom]) =>
      localX >= left && localX <= right && localY >= top && localY <= bottom)
  }

  /** A bullet at `x`, `y` fells the commander looking out of the turret; the tank drives and fires on without him. */
  shootCommander(x, y) {
    if (this.destroyed || this.commanderHit !== null) return false
    const { crewAnchor, anchor, standingPixels } = this.sprite.sheet.art
    const hull = this.pixelsPerMeter * this.sprite.height / standingPixels
    const scale = this.pixelsPerMeter * advanceHeight.commander / art.commander.standingPixels
    const localX = ((x - this.x) * this.direction - (crewAnchor.x - anchor.x) * hull) / scale + art.commander.anchor.x
    const localY = (y - this.feet - (crewAnchor.y - anchor.y) * hull) / scale + art.commander.anchor.y
    const [left, top, right, bottom] = commander
    if (localX < left || localX > right || localY < top || localY > bottom) return false
    this.commanderHit = 0
    return true
  }

  /** Set alight, the commander looking out falls with it, as to a bullet. */
  ignite(x, y) {
    if (!super.ignite(x, y)) return false
    this.commanderHit ??= 0
    return true
  }

  /** The commander looks out, then takes the hit and hangs over the hatch. */
  get crewPose() {
    return this.sprite.crewPose(this.commanderHit, this.travelTime)
  }

  render(ctx) {
    const condition = this.destroyed ? 'dead' : this.health.current < this.health.maximum ? 'damaged' : undefined
    this.sprite.draw(ctx, { name: 'drive', time: this.travelTime, x: this.x, y: this.feet,
      scale: this.pixelsPerMeter, flip: this.direction, condition, ...this.crewPose, crewVisible: !this.destroyed })
  }
}
