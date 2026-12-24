import BodySprite from '/core/actor/sprites/BodySprite.js'
import BombSprite from '/core/actor/projectiles/BombSprite.js'
import Explosion from '/core/actor/effects/Explosion.js'
import Sound from '/core/io/audio/SoundSource.js'
import ActorAtlas from '../sprites/ActorAtlas.js'
import { atlasAssetSize } from '../sprites/ArtClip.js'
import { actorArt } from '../soldiers/reinforcementArt.js'
import DamageSmoke from '../effects/DamageSmoke.js'
import AircraftGun from './AircraftGun.js'
import { engineRunning } from '/core/gameplay/bodies/aircraft/planeStates.js'
import { damageVisible } from '../sprites/wreckView.js'

/** A crash burst is drawn this far above the ground, in pixels, so the fire stands on it. */
const burstLift = 64

/** A plane drawn as one picture, nose to the left, whose plane fills `bounds`; it is its only pose. */
const onePicture = (src, width, height, bounds) => ({ src, width, height, anchor: { x: width / 2, y: height / 2 }, bounds,
  facing: -1, clips: { idle: { row: 0, ms: [1000], loop: true } } })

/** Shared flight, damaged-flight and ground-wreck rows of the prepared aircraft atlases; `more` gives the rest. */
const aircraftStates = (src, width, height, bounds, ground, more = {}) => ({
  ...onePicture(src, width, height, bounds), ground, ...more,
  clips: {
    idle: { row: 0, ms: [1000], loop: true },
    damaged: { row: 1, ms: [1000], loop: true },
    dead: { row: 1, ms: [1000], loop: true },
    wreck: { row: 2, ms: [1000] },
  },
})

/**
 * The prepared plane atlases and the way each nose points: -1 to the left, 1 to the right; an armed one's guns fire
 * from its `muzzle`, a point of its frame.
 */
export const aircraftPictures = {
  he111: actorArt.he111,
  storch: actorArt.storch,
  fiatCr42: aircraftStates('game-ready/avioni/fiat-cr42-states.webp', 704, 320, [80, 42, 624, 277], 288, { muzzle: [112, 135] }),
  imamRo57: aircraftStates('game-ready/avioni/imam-ro57-states.webp', 1080, 352, [106, 40, 974, 302], 320, { muzzle: [112, 165] }),
  // nose to the right; its propeller turns at the hub (383, 64) of the airframe, drawn at (34, 40) in the frame
  spitfire: aircraftStates('game-ready/avioni/spitfire-partisan-states.webp', 480, 192, [38, 44, 441, 149], 170, {
    facing: 1,
    muzzle: [375, 128],
    layers: [{ name: 'propeller', image: 'assets/images/game-ready/avioni/spitfire-partisan-propeler-sprites.webp',
      frame: [26, 136], frames: 4, seconds: .12, mount: [417, 104], anchor: [13, 68], hideOn: ['wreck'] }],
  }),
}

/**
 * How a plane drawn as one `picture` looks and sounds in 2D: the plane and its engine, its guns and bullets or its
 * bombs if it carries any, its fire once shot down, and the burst where it crashes. A wreck pose, where drawn, stays
 * on the ground; other planes disappear on impact. A pose its atlas does not draw keeps the available airframe. It only
 * reads the body.
 */
export default class PictureAircraftSprite extends BodySprite {
  constructor(body, { picture, projection, camera }) {
    const gameAssets = camera?.gameAssets
    const assetSize = gameAssets && atlasAssetSize(projection.length(body.size.height), picture.bounds[3] - picture.bounds[1])
    super(body, picture.src, { projection, camera, facing: picture.facing, flammable: true, gameAssets, assetSize })
    this.burst = new Explosion(camera)
    this.children.push(this.burst, ...(body.bombBay ?? []).map(round => new BombSprite(round, { projection, camera })))
    this.engineSound = new Sound('engine-aircraft.mp3', { loop: true, profile: 'engine', volume: .2, spatial: { getPosition: () => this.position } })
    this.sounds.push(this.engineSound)
    this.crashSeen = body.crashed
    this.sheet = new ActorAtlas(picture, { gameAssets, assetSize })
    this.children.push(this.sheet)
    this.children.push(new DamageSmoke(this))
    if (body.bullets) this.gun = new AircraftGun(this, { muzzle: picture.muzzle })
    this.elapsed = 0
  }

  /** The point `x`, `y` of its frame from the middle of the plane on the screen. */
  artOffset(x, y) {
    const [left, top, right, bottom] = this.sheet.art.bounds
    return { x: (x - (left + right) / 2) * this.width / (right - left), y: (y - (top + bottom) / 2) * this.height / (bottom - top) }
  }

  update(dt) {
    super.update(dt)
    // a static plane holds its picture, its propeller still
    if (!this.body.alive || engineRunning(this.body)) this.elapsed += dt
    const { body } = this
    this.engineSound.setPlaying(engineRunning(body))
    if (body.crashed && !this.crashSeen && body.state !== 'wreck') this.burst.start(this.x, this.y - burstLift)
    this.crashSeen = body.crashed
    this.visible = true
    this.gun?.update()
  }

  render(ctx) {
    if (!this.shown) return
    const damaged = damageVisible(this)
    const { clips } = this.sheet.art
    const grounded = this.body.crashed
    const pose = grounded ? clips.wreck ? 'wreck' : 'dead' : this.body.dead ? 'dead' : damaged ? 'damaged' : this.body.state === 'attack' ? 'attack' : 'idle'
    const clip = clips[pose] ? pose : 'idle'
    const time = clip === 'attack' ? .79 : this.elapsed
    ctx.save()
    const { bounds, ground } = this.sheet.art
    const lift = grounded ? ((ground ?? bounds[3]) - (bounds[1] + bounds[3]) / 2) * this.height / (bounds[3] - bounds[1]) : 0
    ctx.translate(this.x, this.y - lift)
    ctx.rotate(grounded ? 0 : this.angle)
    ctx.scale(this.flipY, this.flipX)
    this.sheet.drawLocal(ctx, this, clip, time, { elapsed: this.elapsed })
    ctx.restore()
    if (this.burning) this.flame.render(this.smoky)
  }
}
