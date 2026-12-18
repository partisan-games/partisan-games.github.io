import * as THREE from 'three'
import Body from '/core/gameplay/bodies/Body.js'
import { durability } from '/core/gameplay/durability.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { looks as hotchkissLooks } from '/core3d/actor/derived/Hotchkiss.js'
import { loadedModel } from '/core3d/assets/models.js'
import { paintVehicleCondition } from '/core3d/actor/derived/tankCondition.js'
import { paints } from '/core3d/actor/derived/ww2/paints.js'
import turretAim from '/core3d/actor/derived/turretAim.js'
import { vehicleTravel } from '/core3d/actor/derived/vehicleTravel.js'
import wreckFire from '/core3d/actor/characters/wreckFire.js'
import Train, { modelsOf } from '/core3d/actor/derived/Train.js'

/** The howitzer of the batteries that shell Kozara: the German 10,5 cm leFH, the nearest model to the leFH 18 of 1942. */
export const howitzer = guns['lefh-18-40'].model

/**
 * A battery: `count` howitzers `apart` metres side by side, and their footprint, as of the leFH 18 (about 6 m long with
 * its trails spread, 2 m wide and tall).
 */
export const battery = { count: 4, apart: 25, size: { length: 6, width: 2, height: 1.8 } }

/**
 * The vehicles of a column, each its model, nose to -z, its footprint, its `kind` of `durability` and whether it is
 * `armed` with a machine gun its crew turns on a plane: the sidecar's and the half-track's, as the guns of the tanks and
 * the armoured car do not rise so high. The tanks of the side columns are captured French ones, as the Germans used in
 * Yugoslavia in 1941–42, since no source names those at Kozara; the long column has the lightest models, seen only from
 * the air (owner), their footprints approximated.
 */
export const columnVehicles = {
  motorcycle: { model: vehicles['zundapp-ks750'].model, kind: 'motorcycle', armed: true,
    size: { length: 2.4, width: 1.7, height: 1.2 } },
  hotchkiss: { model: { ...hotchkissLooks[0].value.model, fitVisible: true, angle: Math.PI }, kind: 'lightTank',
    size: { length: 4.2, width: 1.9, height: 2.1 } },
  renault: { model: vehicles['renault-r35'].model, kind: 'lightTank', size: { length: 4.0, width: 1.9, height: 2.1 } },
  krupp: { model: vehicles['krupp-protze'].model, kind: 'truck', size: { length: 5.1, width: 2, height: 2 } },
  opel: { model: { file: 'vehicle/truck/opel-blitz/model.glb', size: 2.802, angle: Math.PI, fitVisible: true },
    kind: 'truck', size: { length: 6, width: 2.3, height: 2.8 } },
  kubelwagen: { model: vehicles['kubelwagen-2'].model, kind: 'car', size: { length: 3.7, width: 1.6, height: 1.4 } },
  horch: { model: vehicles['horch-108-lowpoly'].model, kind: 'car', size: { length: 4.9, width: 2, height: 2 } },
  halftrack: { model: vehicles['sdkfz-251-lowpoly'].model, kind: 'halftrack', armed: true,
    size: { length: 5.8, width: 2.1, height: 1.8 } },
  armoredCar: { model: vehicles['sdkfz-233'].model, kind: 'armoredCar', size: { length: 4.6, width: 2.2, height: 2.3 } },
  panzerI: { model: vehicles['panzer-i-lowpoly'].model, kind: 'lightTank', size: { length: 4, width: 2.1, height: 1.7 } },
  panzerII: { model: vehicles['panzer-ii-lowpoly'].model, kind: 'lightTank', size: { length: 4.8, width: 2.2, height: 2 } },
  panzer38t: { model: vehicles['panzer-38t'].model, kind: 'lightTank', size: { length: 4.6, width: 2.1, height: 2.4 } },
  panzerIII: { model: vehicles['panzer-iii-lowpoly'].model, kind: 'mediumTank', size: { length: 5.4, width: 2.9, height: 2.5 } },
}

/**
 * A column on the road: its vehicles in order, `apart` metres from one to the next, driving `speed` metres a second
 * (about 30 km/h, as the column of Ratweek, so it is seen to drive under the plane; owner), each stopping behind the one
 * ahead, a wreck too.
 */
export const column = {
  order: ['motorcycle', 'hotchkiss', 'krupp', 'opel', 'opel', 'renault', 'krupp', 'opel'],
  apart: 30,
  speed: 8,
}

/**
 * The endless column the Potez meets on the road from Bačvani (owner): `vehicles` of them, `pattern` over and over, and
 * by each vehicle `escort` riflemen on foot, in pairs on both edges of the road, `behind` it and `aside` from its
 * middle. Its make-up is approximated; only a few of it, its half-tracks, fire at the plane.
 */
export const convoy = {
  vehicles: 48,
  pattern: ['halftrack', 'opel', 'opel', 'kubelwagen', 'panzerIII', 'opel', 'horch', 'panzer38t', 'opel', 'armoredCar',
    'opel', 'panzerII', 'opel', 'panzerI'],
  escort: { behind: [8, 14], aside: 3.5 },
}
/** A rifleman's footprint, standing. */
export const riflemanSize = { length: .6, width: .6, height: 1.8 }

/**
 * The armoured train on the railway along the Sana and the Una, as in the attacks on armoured trains around Kozara in
 * 1941–42 (znaci.org 165_8), not confirmed in the offensive itself: its `cars` from the front, one armoured wagon with
 * the turrets, the armoured BR 57 and its tender, and goods wagons behind, so fewer barrels fire at the plane (owner),
 * running `speed` metres a second (about 30 km/h). Approximated.
 */
export const armoredTrain = { cars: ['armored-wagon', 'br57-armored', 'br57-armored-tender', 'boxcar', 'boxcar'], speed: 8,
  greyed: ['br57-armored', 'br57-armored-tender'] }

/** Every model the targets load. */
export const targetModels = [howitzer, ...new Set(Object.values(columnVehicles).map(({ model }) => model)),
  ...new Set(modelsOf(armoredTrain.cars))]

/** A target the bombs may wreck, of a `kind` of `durability`. */
export class Target extends Body {
  constructor({ kind, ...rest }) {
    super({ ...rest, health: durability[kind].health, bulletShare: durability[kind].bullet, states: { idle: {}, dead: {} } })
    this.kind = kind
  }
}

/**
 * The guns of a battery at `place` on `land`, a line across their aim at `toward`, each on the ground there, its trails
 * behind it.
 */
export function batteryAt(land, place, toward) {
  const at = land.place(place), to = land.place(toward)
  const yaw = Math.atan2(at.z - to.z, to.x - at.x)
  const across = { x: Math.sin(yaw), z: Math.cos(yaw) }
  return Array.from({ length: battery.count }, (_, i) => {
    const side = (i - (battery.count - 1) / 2) * battery.apart
    const x = at.x + across.x * side, z = at.z + across.z * side
    return Object.assign(new Target({ kind: 'gun', x, y: land.heightAt(x, z), z, yaw, size: battery.size }),
      { model: howitzer })
  })
}

/**
 * A column driving on `land` along the straight road from `from` to `to`, its head at the start or, given, `left`
 * metres short of the end, of the vehicles named in `order`, and on foot by each the riflemen of `escort`, if given;
 * `update` moves it on. Each vehicle keeps `travelled`, its metres along the road, and its `armed`; each rifleman walks
 * on with the vehicle he follows, his `leader`, and stops where he falls.
 */
export class Column {
  constructor(land, from, to, { left = Infinity, order = column.order, escort } = {}) {
    Object.assign(this, { land })
    this.start = land.place(from)
    const end = land.place(to)
    this.length = Math.hypot(end.x - this.start.x, end.z - this.start.z)
    this.yaw = Math.atan2(this.start.z - end.z, end.x - this.start.x)
    this.vehicles = order.map((name, i) => {
      const { kind, size, model, armed = false } = columnVehicles[name]
      return Object.assign(new Target({ kind, size, yaw: this.yaw }), { model, armed,
        travelled: Math.max(0, this.length - left) - i * column.apart })
    })
    this.riflemen = escort ? this.vehicles.flatMap(leader => escort.behind.flatMap(behind => [-1, 1].map(side =>
      Object.assign(new Target({ kind: 'soldier', size: riflemanSize, yaw: this.yaw }), { leader, behind,
        aside: side * escort.aside })))) : []
    this.place(0)
  }

  /** The point `metres` along the road from its start, before it when less than none. */
  at(metres) {
    return { x: this.start.x + Math.cos(this.yaw) * metres, z: this.start.z - Math.sin(this.yaw) * metres }
  }

  /** Drives on for `dt` seconds: the living ones that have room ahead and road left. */
  place(dt) {
    this.vehicles.forEach((vehicle, i) => {
      const ahead = this.vehicles[i - 1]
      const room = ahead ? ahead.travelled - column.apart : this.length
      if (vehicle.alive) vehicle.travelled = Math.min(room, this.length, vehicle.travelled + column.speed * dt)
      Object.assign(vehicle, this.at(Math.max(0, vehicle.travelled)))
      vehicle.y = this.land.heightAt(vehicle.x, vehicle.z)
    })
    const across = { x: Math.sin(this.yaw), z: Math.cos(this.yaw) }
    for (const rifleman of this.riflemen) {
      if (!rifleman.alive) continue
      const { x, z } = this.at(Math.max(0, rifleman.leader.travelled - rifleman.behind))
      Object.assign(rifleman, { x: x + across.x * rifleman.aside, z: z + across.z * rifleman.aside })
      rifleman.y = this.land.heightAt(rifleman.x, rifleman.z)
    }
  }

  update(dt) {
    this.place(dt)
  }
}

/**
 * The armoured train, one target `size` long, running on `land` along the straight railway from `from` to `to`, its
 * front at the start, till it is wrecked or the line ends; it keeps `travelled`, its metres along the line.
 */
export class RailTarget extends Target {
  constructor(land, from, to, size) {
    const start = land.place(from), end = land.place(to)
    super({ kind: 'armoredTrain', size, yaw: Math.atan2(start.z - end.z, end.x - start.x) })
    Object.assign(this, { land, start, length: Math.hypot(end.x - start.x, end.z - start.z), travelled: 0 })
    this.place()
  }

  place() {
    this.x = this.start.x + Math.cos(this.yaw) * this.travelled
    this.z = this.start.z - Math.sin(this.yaw) * this.travelled
    this.y = this.land.heightAt(this.x, this.z)
  }

  update(dt) {
    if (this.alive) this.travelled = Math.min(this.length, this.travelled + armoredTrain.speed * dt)
    this.place()
    super.update(dt)
  }
}

/**
 * How a target looks: its model, or the `mesh` given, where its body is, its wheels and belts running as it drives,
 * scarred and smoking once wrecked.
 */
export class TargetView {
  constructor(body, mesh = loadedModel(body.model).clone()) {
    this.body = body
    this.mesh = mesh
    this.place()
    this.rolling = vehicleTravel(mesh, () => ({ x: body.x, z: body.z, yaw: body.yaw, dead: !body.alive }))
  }

  place() {
    const { body, mesh } = this
    mesh.position.set(body.x, body.y, body.z)
    mesh.rotation.y = body.yaw - Math.PI / 2
  }

  /** The scars and the fire, once its mesh is in the scene, which they need. */
  init() {
    this.condition = paintVehicleCondition(this.mesh, () => this.body.alive ? 0 : 2)
  }

  update(dt, t) {
    this.place()
    this.rolling?.update()
    this.condition?.update()
    if (!this.body.alive && !this.fire) this.fire = wreckFire(this.mesh, [0, this.body.size.height / 2, 0])
    this.fire?.update(dt, t)
  }

  end() {
    this.rolling?.dispose()
    this.fire?.dispose()
    this.condition?.dispose()
  }
}

/** How the armoured train looks: its cars coupled, their wheels turning as it runs. */
const point = new THREE.Vector3(), barrelFrom = new THREE.Vector3(), barrelTo = new THREE.Vector3()
/** How near the way to its target a gun's barrel must point to fire at it, in radians: 3°. */
const laidWithin = THREE.MathUtils.degToRad(3)

/**
 * The real speeds of the armoured wagon's turrets, in radians a second, by their guns (owner): the Panzer IV's `gun`
 * turned by its traverse engine at 16° a second, a full turn in 22.5 s (Panzerworld, from the 1943 manual), its gun
 * raised at the shared speed; the Ostwind's `gun-2`, of no source found, as the hydraulic Kugelblitz of the same
 * Flakpanzer IV family, a full turn in 15.5 s and its gun up 90° in about 4 s (Panzerworld). Others turn at the shared
 * speeds.
 */
export const trainTurrets = {
  gun: { turn: THREE.MathUtils.degToRad(16) },
  'gun-2': { turn: Math.PI * 2 / 15.5, rise: Math.PI / 2 / 4 },
}

export class TrainView extends TargetView {
  constructor(body, train) {
    super(body, train.mesh)
    this.train = train
    this.sounds = train.sounds
    this.aims = train.guns.map(({ gun }) => turretAim(gun.parent, gun, trainTurrets[gun.name]))
    /** The point its turrets turn their guns to, while it lives: the plane, set by the scene. */
    this.target = null
  }

  /** Whether a gun of it is laid on its target: its barrel within `laidWithin` of the way to it (owner). */
  laid() {
    if (!this.target) return false
    point.set(this.target.x, this.target.y, this.target.z)
    return this.train.guns.some(({ gun, muzzle }) => {
      const from = gun.getWorldPosition(barrelFrom), to = muzzle.getWorldPosition(barrelTo)
      return to.clone().sub(from).angleTo(point.clone().sub(to)) < laidWithin
    })
  }

  /** Its guns fire along their barrels, with a flash and a report, as `GroundFire` tells it they do (owner). */
  shoot() {
    this.train.act('attack')
  }

  update(dt, t) {
    super.update(dt, t)
    this.train.drive(this.body.travelled)
    this.train.update(dt)
    if (!this.body.alive || !this.target) return
    point.set(this.target.x, this.target.y, this.target.z)
    for (const aim of this.aims) aim.aimAt(point, dt)
  }
}

/** The armoured train on `land` from `from` to `to`, its body as long as its cars, and its view. */
export function armoredTrainOn(land, from, to) {
  const train = new Train(armoredTrain.cars)
  // the whole train grey, as its wagons: the engine and tender without the picture of their camouflage, in Dunkelgrau,
  // as all German vehicles are and as the catalogue shows them bare (owner)
  const grey = new THREE.Color().setRGB(...paints.dunkelgrau, THREE.SRGBColorSpace)
  train.mesh.children.forEach((car, i) => {
    if (!armoredTrain.greyed.includes(armoredTrain.cars[i])) return
    car.traverse(part => {
      if (!part.isMesh || !part.material.map) return
      part.material = part.material.clone()
      part.material.map = null
      part.material.color.copy(grey)
    })
  })
  const { min, max } = new THREE.Box3().setFromObject(train.mesh)
  const body = new RailTarget(land, from, to, { length: max.z - min.z, width: max.x - min.x, height: max.y - min.y })
  return { body, view: new TrainView(body, train) }
}
