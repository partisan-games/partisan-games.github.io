import BodySprite from '/core/actor/sprites/BodySprite.js'
import BombSprite from '/core/actor/projectiles/BombSprite.js'
import Explosion from '/core/actor/effects/Explosion.js'
import AircraftPropellers from './AircraftPropellers.js'
import { engineRunning } from '/core/gameplay/bodies/aircraft/planeStates.js'

const src = 'game-ready/avioni/ju87.webp'
/** A crash burst is drawn this far above the ground, in pixels, so the fire stands on it. */
const burstLift = 64

/**
 * How a Ju 87 body looks in 2D: the plane, nose to the left, with its turning propeller, its bomb, its fire once shot
 * down, and the burst where its damaged airframe stays on the ground. It only reads the body.
 */
export default class DiveBomberSprite extends BodySprite {
  constructor(body, { projection, camera }) {
    super(body, src, { projection, camera, facing: -1, flammable: true })
    this.propellers = new AircraftPropellers(src)
    this.burst = new Explosion(camera)
    this.bomb = new BombSprite(body.bomb, { projection, camera })
    this.children.push(this.bomb, this.burst)
    this.crashSeen = body.crashed
  }

  /** Keep the existing damage visible while falling and after impact. */
  get picture() {
    const damaged = this.damageArt?.image
    return this.body.dead && damaged?.complete && damaged.naturalWidth > 0 ? damaged : super.picture
  }

  /** Lay the visible airframe level on the impact ground, retaining its original scale. */
  fit() {
    super.fit()
    if (!this.body.crashed) return
    this.angle = 0
    const { height, bounds: [, , , bottom] } = this.damageArt.art
    this.y -= (bottom / height - .5) * this.height
  }

  update(dt) {
    super.update(dt)
    const { body } = this
    this.propellers.update(dt, engineRunning(body))
    if (body.crashed && !this.crashSeen) this.burst.start(this.x, this.y - burstLift)
    this.crashSeen = body.crashed
  }

  drawOver(ctx) {
    if (!this.body.crashed) this.propellers.renderLocal(ctx, this)
  }
}
