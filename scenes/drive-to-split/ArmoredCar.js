import * as THREE from 'three'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { loadedModel } from '/core3d/assets/models.js'
import Vehicle from '/core3d/physics/Vehicle.js'
import splitWheels from '/core3d/physics/splitWheels.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import statistics from '/data/modelStatistics.json' with { type: 'json' }

const { model: poolModel } = vehicles['sdkfz-222']
// its own parts kept apart, the wheels to turn, and its front toward +z, as the physics drives it
const model = { ...poolModel, mergeStill: false, angle: poolModel.angle + Math.PI }

/** What to load; a game awaits requestModels(models) before it creates the armored car. */
export const models = [model]

/** The road wheels of its model by the names `splitWheels` reads. */
const wheelNames = { 'wheel-front-left': 'Wheel_FL', 'wheel-front-right': 'Wheel_FR', 'wheel-rear-left': 'Wheel_BL',
  'wheel-rear-right': 'Wheel_BR' }

const { massKg, powerHp } = statistics['sdkfz-222']
// pulled as the Kübelwagen is, 1900 N for its 800 kg and about 25 hp, by the horsepower of each tonne
const engineForce = 1900 / (25 / .8) * powerHp

/**
 * A captured Sd.Kfz. 222: five tonnes on four wheels, slower to gather speed than the Kübelwagen and heavy enough to
 * shove loose stones aside.
 */
export default class ArmoredCar extends Vehicle {
  constructor(param = {}) {
    const car = loadedModel(model).clone(true)
    car.traverse(part => {
      if (wheelNames[part.name]) part.name = wheelNames[part.name]
    })
    const { body, wheel, wheelFront, wheelBack } = splitWheels(new THREE.Group().add(car))
    super({ mesh: body, wheelFront, wheelBack, wheelMesh: wheel, mass: massKg, maxEngineForce: engineForce, ...param })
    this.engineSound = new Sound('engine-diesel.mp3', { volume: .25, loop: true, profile: 'engine', spatial: audioPoint(this) })
    this.sounds.push(this.engineSound)
  }

  update(delta) {
    super.update(delta)
    this.engineSound.volume = .2 + .2 * Math.min(1, Math.abs(this.engineForce) / this.maxEngineForce)
    this.engineSound.setPlaying(true)
  }
}
