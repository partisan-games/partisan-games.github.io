import BodySprite from '/core/actor/sprites/BodySprite.js'
import WorldPart from '/core/actor/sprites/WorldPart.js'
import Explosion from '/core/actor/effects/Explosion.js'
import AircraftGun from './AircraftGun.js'
import { engineRunning } from '/core/gameplay/bodies/aircraft/planeStates.js'

/**
 * The fighter is drawn as a plane, nose to the left, and its two blades, which spin by squeezing towards the hub and
 * back. Measured on the 404 × 132 px picture: the hub's offset from the picture's middle. `spin` is in turns a
 * second, as seen; once the engine is dead the blades slow down each second by `stall` of their turning and windmill
 * on at `windmill`. Its cowling guns fire from `muzzle`, a point of the picture.
 */
const picture = { width: 404, height: 132, muzzle: [52, 54] }
const propeller = { hub: { x: -164, y: -1 }, spin: 5, stall: 1.5, windmill: .7 }
/** A crash burst is drawn this far above the ground, in pixels, so the fire stands on it. */
const burstLift = 64

/**
 * How a Bf 109 body looks and sounds in 2D: the plane with its spinning propeller, the bang of its guns and its
 * bullets, its fire once shot down, and the burst where its damaged airframe stays on the ground. It only reads the
 * body.
 */
export default class FighterSprite extends BodySprite {
  constructor(body, { projection, camera }) {
    super(body, 'game-ready/avioni/bf109-telo.webp', { projection, camera, facing: -1, flammable: true })
    this.propeller = new WorldPart('game-ready/avioni/bf109-propeler.webp', { camera })
    this.burst = new Explosion(camera)
    this.children.push(this.propeller, this.burst)
    this.gun = new AircraftGun(this, { muzzle: picture.muzzle })
    this.crashSeen = body.crashed
    this.propellerTurn = 0
    this.propellerSpin = propeller.spin
  }

  /** A downed fighter keeps the existing damaged drawing, including while it falls. */
  get picture() {
    const damaged = this.damageArt?.image
    return this.body.dead && damaged?.complete && damaged.naturalWidth > 0 ? damaged : super.picture
  }

  /** The point `x`, `y` of the picture from its middle on the screen, as the propeller's hub is placed. */
  artOffset(x, y) {
    const scale = this.width / picture.width
    return { x: (x - picture.width / 2) * scale, y: (y - picture.height / 2) * scale }
  }

  /** After impact, lay the airframe level with its visible bottom resting on the ground. */
  fit() {
    super.fit()
    if (!this.body.crashed) return
    this.angle = 0
    const { height, bounds: [, , , bottom] } = this.damageArt.art
    this.y -= (bottom / height - .5) * this.height
  }

  /**
   * The blades turn fast while the engine runs, stand still while it is static and only windmill once it is dead. The hub is mirrored and turned with
   * the plane, as the renderer turns the picture before mirroring it.
   */
  spinPropeller(dt) {
    const { propeller: part } = this
    if (this.body.dead)
      this.propellerSpin = Math.max(propeller.windmill, this.propellerSpin * Math.exp(-propeller.stall * dt))
    if (this.body.dead || engineRunning(this.body)) this.propellerTurn = (this.propellerTurn + this.propellerSpin * dt) % 1
    const scale = this.width / picture.width
    part.width = part.image.naturalWidth * scale
    part.height = part.image.naturalHeight * scale
    part.scaleY = Math.cos(this.propellerTurn * 2 * Math.PI)
    const hubX = propeller.hub.x * scale * this.flipY
    const hubY = propeller.hub.y * scale
    const cos = Math.cos(this.angle), sin = Math.sin(this.angle)
    part.setPosition(this.x + hubX * cos - hubY * sin, this.y + hubX * sin + hubY * cos)
    part.angle = this.angle
    part.flipY = this.flipY
    part.visible = this.visible && !this.body.crashed
  }

  update(dt) {
    super.update(dt)
    const { body } = this
    if (body.crashed && !this.crashSeen) this.burst.start(this.x, this.y - burstLift)
    this.crashSeen = body.crashed
    this.spinPropeller(dt)
    this.gun.update()
  }
}
