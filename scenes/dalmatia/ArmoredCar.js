import * as THREE from 'three'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { loadedModel } from '/core3d/assets/models.js'
import Vehicle from '/core3d/physics/Vehicle.js'
import wheelMotion from '/core3d/actor/derived/wheelMotion.js'
import UprightCamera from './UprightCamera.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import statistics from '/data/modelStatistics.json' with { type: 'json' }

/** The captured armoured cars to choose from, by the id of their choice: the pool's vehicle of each. */
export const armoredCars = { sdkfz222: 'sdkfz-222', sdkfz231: 'sdkfz-231', sdkfz233: 'sdkfz-233', panhard178: 'panhard-178' }

// each pool model whole, its wheels parts of their own to roll, and its front toward +z, as the physics drives it
const models = Object.fromEntries(Object.entries(armoredCars).map(([id, key]) => {
  const { model } = vehicles[key]
  return [id, { ...model, mergeStill: false, angle: model.angle + Math.PI }]
}))

/** What to load for the car of `id`; a game awaits requestModels(modelsOf(id)) before it creates it. */
export const modelsOf = id => [models[id]]

/** How far above a wheel's middle its suspension holds the body, in metres, so it rests where the model shows it. */
const springTop = .48
// pulled as the Kübelwagen of the first version was, 1900 N for its 800 kg and about 25 hp, by its horsepower
const forcePerHp = 1900 / (25 / .8)

/**
 * The car's body, its middle at its origin, and where its front and back left road wheels hang from it (`x` aside,
 * `y` up, `z` ahead), the right ones mirrored, and their radius: the physics rolls four wheels under it, at the first
 * and the last axle, unseen, and the model's own wheels roll and steer by how it drives; and how high its middle stands
 * over the ground when its wheels touch it, `standing`.
 */
function hung(car) {
  car.updateMatrixWorld(true)
  car.position.sub(new THREE.Box3().setFromObject(car).getCenter(new THREE.Vector3()))
  const body = new THREE.Group().add(car)
  body.updateMatrixWorld(true)
  const wheels = []
  body.traverse(part => part.name.startsWith('wheel-') && part.userData.radius && wheels.push(part))
  const places = wheels.map(part => part.getWorldPosition(new THREE.Vector3()))
  const radius = wheels[0].userData.radius * wheels[0].getWorldScale(new THREE.Vector3()).y
  const x = Math.max(...places.map(at => Math.abs(at.x)))
  const y = places[0].y + springTop
  const z = places.map(at => at.z)
  return { body, radius, standing: radius - places[0].y,
    wheelFront: { x, y, z: Math.max(...z) }, wheelBack: { x, y, z: Math.min(...z) } }
}

/**
 * A captured armoured car of the pool, `id` of `armoredCars`: as heavy and as strong as the real one, slower to
 * gather speed than a light car and heavy enough to shove loose stones aside; it stands with its wheels on the ground
 * at `at`, a hand above it so that the slope does not bury a wheel, and its camera stays upright over the ground
 * `groundAt`.
 */
/**
 * How loud the engine runs, idling and at full throttle: its recording is quiet (about −24 dB), and much lower than
 * this the mix, which leaves out a voice under −45 dB, never plays it at the game's usual volume, so the car drives
 * in silence (owner).
 */
export const engineVolume = { idle: .8, full: 1 }
/**
 * The engine's note rises with its revs, as the standard way gives them: through each gear, up to the `gears` shares of
 * top speed, from `low` to `high` times its recording's pitch, idling at `idle`, a little higher, `load`, on the gas; it
 * follows the revs within about 1 / `ease` seconds, so that a change of gear drops the note quickly but without a jump.
 */
const engineTone = { idle: .8, low: .85, high: 1.3, load: .06, gears: [.2, .4, .65, 1], ease: 8 }

/** The engine's pitch at `share` of its top speed, on the gas or not. */
function revs(speedShare, onGas) {
  const { idle, low, high, load, gears } = engineTone
  const share = Math.min(1, speedShare)
  if (share < .02) return idle + (onGas ? load : 0)
  const gear = gears.findIndex(top => share <= top), top = gears.at(gear) ?? 1, from = gears[gear - 1] ?? 0
  return THREE.MathUtils.lerp(low, high, THREE.MathUtils.clamp((share - from) / (top - from), 0, 1)) + (onGas ? load : 0)
}

export default class ArmoredCar extends Vehicle {
  constructor({ id, at, groundAt, ...param }) {
    const { body, radius, standing, wheelFront, wheelBack } = hung(loadedModel(models[id]).clone(true))
    const unseen = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, radius / 2).rotateZ(Math.PI / 2),
      new THREE.MeshBasicMaterial({ visible: false }))
    const { massKg, powerHp } = statistics[armoredCars[id]]
    super({ mesh: body, wheelFront, wheelBack, wheelMesh: unseen, mass: massKg, maxEngineForce: forcePerHp * powerHp,
      pos: at.clone().setY(at.y + standing + .1), ...param })
    if (this.chaseCamera) this.chaseCamera = new UprightCamera({ chase: this.chaseCamera, groundAt,
      throttle: () => this.engineForce > 0 })
    const ahead = new THREE.Vector3()
    // the yaw `wheelMotion` reads: driving along it is ahead of x cos(yaw) - z sin(yaw); a car on its side or back
    // rolls on no road, and its heading, read from a nose that points up or down, only trembles
    this.rolling = wheelMotion(body, () => {
      ahead.set(0, 0, 1).applyQuaternion(body.quaternion)
      return { x: body.position.x, z: body.position.z, yaw: Math.atan2(-ahead.z, ahead.x), dead: this.isFlipped }
    })
    this.engineSound = new Sound('engine-diesel.mp3', { volume: engineVolume.idle, loop: true, profile: 'engine',
      spatial: audioPoint(this) })
    this.engineSound.pitch = engineTone.idle
    this.sounds.push(this.engineSound)
  }

  update(delta) {
    super.update(delta)
    this.rolling.update()
    const { idle, full } = engineVolume
    this.engineSound.volume = idle + (full - idle) * Math.min(1, Math.abs(this.engineForce) / this.maxEngineForce)
    const wanted = revs(Math.abs(this.speed) / this.maxSpeed, this.engineForce > 0)
    this.engineSound.pitch += (wanted - this.engineSound.pitch) * Math.min(1, delta * engineTone.ease)
    this.engineSound.setPlaying(true)
  }
}
