import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { mapRange } from '/core3d/helpers.js'
import { loadedModel } from '/core3d/assets/models.js'
import Vehicle from '/core3d/physics/Vehicle.js'
import { Smoke } from '/core3d/Particles.js'
import splitWheels from './splitWheels.js'

const model = { file: 'vehicle/car/kubelwagen/model.fbx', size: 1.676, fitVisible: true }

/** What to load; a game awaits requestModels(models) before it creates a Kübelwagen. */
export const models = [model]

const smokeParam = { size: .4, num: 25, maxRadius: .2, color: 0xffffff, opacity: .25 }

/** The captured Kübelwagen of the physics drive: light and quick, its engine heard and its exhaust smoking behind. */
export default class Kubelwagen extends Vehicle {
  constructor(param = {}) {
    const { body, wheel, wheelFront, wheelBack } = splitWheels(loadedModel(model).clone(true))
    super({ mesh: body, wheelFront, wheelBack, wheelMesh: wheel, mass: 800, maxEngineForce: 1900, ...param })
    this.engineSound = new Sound('engine-diesel.mp3', { volume: .2, loop: true, profile: 'engine', spatial: audioPoint(this) })
    this.sounds.push(this.engineSound)
    this.smoke = new Smoke(smokeParam)
    this.smoke.mesh.position.set(.4, -.5, -this.depth / 2)
    this.mesh.add(this.smoke.mesh)
  }

  update(delta, t) {
    super.update(delta)
    this.engineSound.volume = .15 + .2 * Math.min(1, Math.abs(this.engineForce) / this.maxEngineForce)
    this.engineSound.setPlaying(true)

    const maxVelocity = mapRange(this.speed, 0, 30, 3, 8)
    this.smoke.update(delta, t, { min: -1.25, minVelocity: maxVelocity / 2, maxVelocity, loop: this.input.keyPressed })
    if (!this.input.controlsPressed) this.smoke.reset({ randomize: false, opacity: smokeParam.opacity })
  }
}
