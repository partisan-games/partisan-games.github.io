import TopViewSprite from './TopViewSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import AircraftPropellers from './AircraftPropellers.js'
import { engineRunning } from '/core/gameplay/bodies/aircraft/planeStates.js'
import aircraftDamage from './aircraftDamage.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * How it looks: seconds between solid and faint while it is safe; the propeller seen edge on, in shares of the plane's
 * width and height, and seconds per flicker.
 */
export const look = { blinkTime: .1, propeller: { span: .29, nose: .066, frameTime: .04 } }
/** How the blades flicker as they turn: a share of their span and how solid they are. */
const propellerFrames = [{ span: 1, alpha: .55 }, { span: .82, alpha: .35 }, { span: .92, alpha: .45 }]

/**
 * How a fighter-bomber looks and sounds from above, in the picture `src`: its turning propeller, its guns and rounds,
 * the bang of a bomb, its blinking while it is safe, the smoke of
 * a damaged plane, and its fall and fire.
 * It only reads the body.
 */
export default class FighterBomberSprite extends TopViewSprite {
  constructor(body, { src, projection, camera, roundArt }) {
    super(body, src, { projection, camera, roundArt })
    this.gunSound = new Sound(gunSounds.aircraftGun.shot, { profile: 'rifle', spatial: { getPosition: () => this.position } })
    this.bombSound = new Sound('explosion.mp3', { profile: 'explosion', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.gunSound, this.bombSound)
    this.propellerTime = 0
    this.propellers = new AircraftPropellers(src)
    this.seen = { shots: body.shotsFired, bombs: body.bombsDropped }
  }

  setAircraft(src) {
    this.setImage(src)
    this.propellers = new AircraftPropellers(src)
    return this.imageLoaded
  }

  /** A damaged plane smokes and a shot down one burns. */
  get burning() {
    return this.flammable && (this.body.dead || this.body.damaged)
  }

  get picture() {
    const { body } = this
    const level = body.dead ? 3 : body.damaged ? 2 : body.health.current < body.health.maximum ? 1 : 0
    return aircraftDamage(this.image, level)
  }

  update(dt) {
    super.update(dt)
    const { body, seen } = this
    this.smoky = body.alive
    if (engineRunning(body)) this.propellerTime += dt
    this.propellers.update(dt, engineRunning(body))
    if (body.shotsFired > seen.shots) this.gunSound.play()
    if (body.bombsDropped > seen.bombs) this.bombSound.play()
    Object.assign(seen, { shots: body.shotsFired, bombs: body.bombsDropped })
    this.alpha = body.shield > 0 && Math.floor(body.shield / look.blinkTime) % 2 ? .3 : 1
    this.syncRounds(body.bullets)
  }

  /** The turning blades, seen edge on: a bar at the nose that flickers between a few lengths. */
  drawOver(ctx) {
    if (this.body.dead) return
    if (this.propellers.art) {
      this.propellers.renderLocal(ctx, this)
      return
    }
    const { propeller } = look
    const frame = propellerFrames[Math.floor(this.propellerTime / propeller.frameTime) % propellerFrames.length]
    const half = this.width * propeller.span * frame.span / 2
    const thickness = Math.max(this.height * .008, 1.5)
    ctx.translate(0, this.height * (propeller.nose - .5))
    ctx.globalAlpha *= frame.alpha
    ctx.fillStyle = '#1c1c1a'
    ctx.fillRect(-half, -thickness / 2, half * 2, thickness)
    ctx.fillStyle = '#d6aa28'
    ctx.fillRect(-half, -thickness / 2, half * .12, thickness)
    ctx.fillRect(half * .88, -thickness / 2, half * .12, thickness)
  }
}
