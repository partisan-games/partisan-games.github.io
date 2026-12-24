import { Vector2 } from 'three'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import Input from '/core/io/Input.js'
import { Flame } from '/core3d/Particles.js'
import GameObject from '/core3d/objects/GameObject.js'
import { loadedModel } from '/core3d/assets/models.js'
import { frames } from '/core/constants.js'

/** What to load; the game awaits requestModel(model) in init(), before it creates the lander. */
export const model = { file: 'space/lunar-module/model.fbx', size: 2.5 }

const lowerBound = -30

/**
 * Its thrust, fuel and gravity were tuned per frame at 30 frames per second; scaled by frames(dt),
 * and run in the scene's fixed steps, it flies the same at any refresh rate.
 */
export default class Lander extends GameObject {
  constructor({ platform, mesh = loadedModel(model) }) {
    super({ mesh })
    this.name = 'player'
    // the engines fire down and to the sides; nothing pushes the lander down, so there is no arrow up
    this.input = new Input({ arrows: ['down', 'left', 'right'] })
    this.platform = platform
    this.thrustSound = new Sound('rocket-thrust.mp3', { volume: .3, loop: true, profile: 'engine', spatial: audioPoint(this) })
    this.contactSound = new Sound('metal-impact.mp3', { profile: 'impact', spatial: audioPoint(this) })
    this.sounds.push(this.thrustSound, this.contactSound)
    // a short jet under the nozzle, not the 8 m column of the default flame, which reached the bottom of the screen
    this.flame = new Flame({ size: 2, max: 2.5, minVelocity: 3, maxVelocity: 6 })
    this.flame.mesh.rotateX(Math.PI * .5)
    this.reset()
  }

  get onPlatform() {
    return this.platform.playerOnPlatform
  }

  get hasLanded() {
    return this.onPlatform && !this.failure
  }

  get broken() {
    return this.onPlatform && this.failure
  }

  get outOfFuel() {
    return !this.fuel && this.position.y < this.platform.position.y
  }

  get lost() {
    return this.position.y < lowerBound
  }

  reset() {
    // enough for an average player to land about half the time, as the difficulty bot measures it (owner, 2026-12-14)
    this.fuel = 180
    this.position.set(0, 5, 0)
    this.mesh.rotation.z = 0
    this.velocity = new Vector2()
    this.failure = false
    this.audioContact = false
    this.audioRevision = (this.audioRevision ?? 0) + 1
    this.resetFlame()
  }

  handleInput(delta) {
    if (this.onPlatform) return
    const { input } = this
    const share = frames(delta)

    if (this.fuel >= .5 * share) {
      if (input.left) {
        this.resetFlame(-Math.PI * .5, [-1.75, 1.5, 0])
        this.applyForce(0, .1 * share)
        this.fuel -= .5 * share
      }
      if (input.right) {
        this.resetFlame(Math.PI * .5, [1.75, 1.5, 0])
        this.applyForce(Math.PI, .1 * share)
        this.fuel -= .5 * share
      }
    }

    if (this.fuel >= share && input.down) {
      // its particles start some 1.5 m out from their origin, so it is set that far up, into the nozzle
      this.resetFlame(0, [0, 1.5, 0])
      this.applyForce(Math.PI / 2, .09 * share)
      this.fuel -= share
    }
  }

  resetFlame(angle, pos) {
    this.mesh.add(this.flame.mesh)
    this.flame.reset({ pos, randomize: false })
    this.flame.mesh.rotation.y = angle
    this.shouldLoop = true
  }

  doFailure() {
    this.failure = true
    this.mesh.rotation.z = Math.PI * .5
    this.resetFlame(Math.PI * .5, [0, 1.25, 0])
  }

  checkLanding() {
    if (!this.onPlatform) return
    if (!this.audioContact) {
      this.audioContact = true
      this.contactSound.play()
    }

    if (this.velocity.y < -2.4)
      this.doFailure()
    else
      this.shouldLoop = false

    this.velocity.set(0, 0)
  }

  applyForce(angle, thrust) {
    this.velocity.add({ x: thrust * Math.cos(angle), y: thrust * Math.sin(angle) })
  }

  applyGravity(delta) {
    this.applyForce(-Math.PI / 2, .01625 * frames(delta))
  }

  applyVelocity(delta) {
    this.position.x += this.velocity.x * delta
    this.position.y += this.velocity.y * delta
  }

  updateFlame(delta, t) {
    if (!this.input.keyPressed || !this.fuel) this.shouldLoop = false
    if (this.failure) this.shouldLoop = true
    this.flame.update(delta, t, { max: 3, loop: this.shouldLoop })
  }

  update(delta, t) {
    this.handleInput(delta)
    this.checkLanding()

    if (!this.onPlatform) this.applyGravity(delta)
    this.applyVelocity(delta)
    this.updateFlame(delta, t)
    this.thrustSound.setPlaying(Boolean(!this.onPlatform && !this.failure && this.fuel > 0 && (this.input.left || this.input.right || this.input.down)))
  }

  end() {
    this.input.end()
  }
}
