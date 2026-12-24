import CrossingVehicle from '/core/actor/vehicles/CrossingVehicle.js'
import VehicleGun from '/core/gameplay/VehicleGun.js'
import ActorAtlas from '/core/actor/sprites/ActorAtlas.js'
import { atlasAssetSize } from '/core/actor/sprites/ArtClip.js'
import { gunCarrierPictures } from '/core/actor/vehicles/GunCarrierSprite.js'
import { gunCarrierKinds } from '/core/gameplay/bodies/vehicles/GunCarrier.js'
import Sound from '/core/io/audio/SoundSource.js'
import { hits } from '/core/gameplay/durability.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * Each one's gun while it is in sight: the armoured car's 20 mm cannon in short, hard bursts, the half-track's machine
 * gun in lighter, more frequent ones; as a soldier's, few of their rounds hit the player in his cover.
 */
const guns = { armoredCar: { interval: 1.2, damage: hits.cannon20.damage * frontSoldier.hitShare },
  halftrack: { interval: .9, damage: hits.machineGun.damage * frontSoldier.hitShare } }
/** How long a burst shows its firing pictures. */
const burst = .4

/**
 * A German armoured car (`armoredCar`, the Sd.Kfz. 222) or half-track (`halftrack`, the Sd.Kfz. 251) that crosses the
 * street as the tank does, at its own speed and size in metres, `pixelsPerMeter` on the screen, its wheels on `feet`:
 * bullets glance off it and a Molotov cocktail burns it out where it stops. While it is in
 * sight of the `camera` (`cameraX`, `width`) it fires, each burst hitting the player through `onShot(damage)`.
 */
export default class CrossingArmoredCar extends CrossingVehicle {
  constructor({ kind, onShot = () => {}, ...place }) {
    const { size, speed } = gunCarrierKinds[kind]
    super({ ...place, speed, length: size.length, durability: kind, gun: new VehicleGun(guns[kind]) })
    this.picture = gunCarrierPictures[kind]
    this.height = size.height * this.pixelsPerMeter
    this.sheet = new ActorAtlas(this.picture, { gameAssets: this.camera?.gameAssets,
      assetSize: atlasAssetSize(this.height, this.picture.bounds[3] - this.picture.bounds[1]) })
    this.children.push(this.sheet)
    this.shotSound = new Sound(gunSounds.burst.shot, { profile: 'rifle', spatial: { getPosition: () => ({ x: this.x, y: this.feet }) } })
    this.sounds = [this.shotSound]
    this.onShot = onShot
  }

  fire() {
    this.shotSound.play()
    this.onShot(this.gun.damage)
    return true
  }

  contains(x, y) {
    return Math.abs(x - this.x) < this.width / 2 && y < this.feet && y > this.feet - this.height
  }

  render(ctx) {
    ctx.save()
    ctx.translate(this.x, this.feet - this.height / 2)
    // the pictures face their own way; turned to the way it drives
    ctx.scale(this.direction * this.picture.facing, 1)
    const firing = this.gun.sinceShot < burst
    this.sheet.drawLocal(ctx, this, this.destroyed ? 'dead' : firing ? 'attack' : 'drive',
      firing ? this.gun.sinceShot : this.travelTime)
    ctx.restore()
  }
}
