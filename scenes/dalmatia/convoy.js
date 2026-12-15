import * as THREE from 'three'
import { Ammo } from '/core3d/physics/index.js'
import { loadedModel } from '/core3d/assets/models.js'
import { TruckDebris, warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { roadAt } from './enemies.js'
import statistics from '/data/modelStatistics.json' with { type: 'json' }

/**
 * The Germans come up from Mostar down the road toward the car, which has to get round them (owner): each kind of
 * vehicle at its laden `mass` in kilograms ([statistics](../../data/modelStatistics.json)), driving at `speed` metres a
 * second, and taking `ram` of the car's armour for each metre a second the two meet at; the speeds and the damage are
 * chosen for play. The lorry is the light Opel Blitz of the wrecks, of some 2,600 triangles.
 */
const kinds = {
  lorry: { model: warDebris.truck.model, mass: statistics['opel-blitz'].massKg, speed: 10, ram: 6 },
  car: { model: vehicles['kubelwagen-2'].model, mass: statistics.kubelwagen.massKg, speed: 13, ram: 2.5 },
}

/** The columns, each waiting `at` metres from the start, its `vehicles` one behind the other up the road. */
export const columns = [
  { at: 430, vehicles: ['car', 'lorry'] },
  { at: 990, vehicles: ['lorry', 'lorry'] },
  { at: 1500, vehicles: ['car', 'lorry', 'lorry'] },
]

/**
 * A column sets out once the car comes within `wake` metres of a vehicle; they drive `apart` metres from each other,
 * `aside` from the road's middle on their own right, toward a point `ahead` metres down the road, turning `turn`
 * times as fast as they are off its way. One that falls `behind` metres back of that point waits for it.
 */
const drive = { apart: 18, aside: -1.3, ahead: 6, wake: 130, turn: 3, behind: 15 }

/** What to load; the game awaits requestModels(models) before it lays the columns. */
export const models = [...new Set(Object.values(kinds).map(({ model }) => model))]

const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle))
const turned = new THREE.Euler()

/**
 * The German vehicles of `columns` on the road of `curve`, over the ground `groundAt` gives, loose on `physics`. Each
 * drives down the road until it reaches the start or meets the car, after which it is only something heavy in the way.
 */
export default class Convoy {
  constructor({ curve, groundAt, physics }) {
    this.curve = curve
    this.physics = physics
    this.vector = physics.own(new Ammo.btVector3(0, 0, 0))
    this.upright = physics.own(new Ammo.btVector3(0, 1, 0))
    this.free = physics.own(new Ammo.btVector3(1, 1, 1))
    this.trucks = []
    this.vehicles = columns.flatMap(({ at, vehicles: column }) =>
      column.map((kind, i) => this.lay(kind, at + i * drive.apart, groundAt)))
  }

  /** A vehicle of `kind` on its side of the road `along` metres from the start, facing down it. */
  lay(kind, along, groundAt) {
    const { model, mass } = kinds[kind]
    const visual = kind === 'lorry' ? this.truck() : loadedModel(model).clone(true)
    const box = new THREE.Box3().setFromObject(visual)
    const size = box.getSize(new THREE.Vector3()), middle = box.getCenter(new THREE.Vector3())
    const body = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z))
    body.material.visible = false
    // the models face -z, the body drives toward its +z
    visual.position.sub(middle).applyAxisAngle(THREE.Object3D.DEFAULT_UP, Math.PI)
    visual.rotation.y += Math.PI
    body.add(visual)
    const { x, z, way } = this.lane(along)
    body.position.set(x, groundAt(x, z) + size.y / 2 + .1, z)
    body.rotation.y = Math.atan2(-way.x, -way.z)
    this.physics.add(body, mass, .01)
    body.userData.body.setAngularFactor(this.upright)
    return { kind, body, along, awake: false, done: false, velocity: new THREE.Vector3() }
  }

  truck() {
    const truck = new TruckDebris('truck')
    this.trucks.push(truck)
    return truck.mesh
  }

  /** The place on the column's side of the road `along` metres from its start, and the way the road runs there. */
  lane(along) {
    const { point, way } = roadAt(this.curve, along)
    return { x: point.x - way.z * drive.aside, z: point.z + way.x * drive.aside, way }
  }

  /** Drives the vehicles for `dt` seconds, before the physics steps; the column wakes as the `car`, `{ x, z }`, nears. */
  drive(dt, car) {
    for (const vehicle of this.vehicles) {
      const { body, kind } = vehicle
      if (vehicle.done) continue
      const { position } = body
      if (!vehicle.awake) {
        if (Math.hypot(car.x - position.x, car.z - position.z) > drive.wake) continue
        for (const other of this.vehicles) if (Math.abs(other.along - vehicle.along) < drive.apart * 4) other.awake = true
      }
      const { speed } = kinds[kind]
      const target = this.lane(Math.max(0, vehicle.along - drive.ahead))
      const dx = target.x - position.x, dz = target.z - position.z, off = Math.hypot(dx, dz)
      if (off < drive.behind) vehicle.along -= speed * dt
      if (vehicle.along <= 0) {
        this.stop(vehicle)
        continue
      }
      vehicle.velocity.set(dx / off * speed, 0, dz / off * speed)
      const native = body.userData.body
      this.vector.setValue(vehicle.velocity.x, native.getLinearVelocity().y(), vehicle.velocity.z)
      native.setLinearVelocity(this.vector)
      const yaw = turned.setFromQuaternion(body.quaternion, 'YXZ').y
      this.vector.setValue(0, drive.turn * wrap(Math.atan2(dx, dz) - yaw), 0)
      native.setAngularVelocity(this.vector)
      native.activate()
    }
  }

  /** A vehicle that drives no more: it rolls and tumbles as anything loose. */
  stop(vehicle) {
    vehicle.done = true
    vehicle.velocity.set(0, 0, 0)
    vehicle.body.userData.body.setAngularFactor(this.free)
  }

  /**
   * What the car, driving at `carVelocity`, loses of its armour as its body meets the physics body whose pointer is
   * `pointer`: a driving vehicle of the column hits it once by how fast the two meet, then stops.
   */
  hit(pointer, carVelocity) {
    const vehicle = this.vehicles.find(({ body, done }) => !done && Ammo.getPointer(body.userData.body) === pointer)
    if (!vehicle) return 0
    const meet = carVelocity.distanceTo(vehicle.velocity)
    this.stop(vehicle)
    return meet * kinds[vehicle.kind].ram
  }

  end() {
    this.trucks.forEach(truck => truck.end())
  }
}
