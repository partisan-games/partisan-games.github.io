import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import Sound from '/core/io/audio/SoundSource.js'
import BarrelFlash from '/core3d/actor/BarrelFlash.js'
import { vehicleTravel } from './vehicleTravel.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import * as partNames from '/core3d/assets/partNames.js'

/**
 * The rolling stock of a train, each its model in metres along z, from buffer to buffer; an `engine` pulls, turned to
 * lead towards -z, away from its train, its `tender` the car right behind it; an `armored` car belongs to an armoured train, and fires every `gun` node of its model (named `gun`, `gun-2`, ...,
 * on a turret) from the `muzzle` node at the end of its barrel, so along the barrel as the turret and gun point now; a car that `overlaps` reaches so many metres under the car ahead, as a tender
 * under its locomotive's cab. The `narrow` ones run on the 760 mm forest railways, as the Partisan railway: a
 * small tank engine, a wooden van and a low flat wagon, the wagons scaled from their models to the engine's wheels.
 */
export const railwayCars = {
  // the German war locomotive and its tender, cut from one model leading towards -x: the tender at the locomotive's
  // scale, its height of 4.55 m over the model's .8653, and as far under the cab as it was in it
  br52: { name: 'BR 52', engine: true, tender: 'br52-tender', model: { file: 'vehicle/train/br52/model.glb', size: 4.55, angle: -Math.PI / 2 } },
  'br52-tender': { name: 'Tender BR 52', overlaps: .74, model: { file: 'vehicle/train/br52-tender/model.glb', scale: 4.55 / .8653, angle: -Math.PI / 2 } },
  // the class 52 was built from, a lighter model, its tender part of it
  br50: { name: 'BR 50', engine: true, model: { file: 'vehicle/train/br50/model.glb', scale: 1 } },
  // the armoured war locomotive of the German armoured trains and its tender, printed at 1:72 and leading towards +z
  'br57-armored': { name: 'Oklopna lokomotiva BR 57', engine: true, armored: true, tender: 'br57-armored-tender', model: { file: 'vehicle/train/br57-armored/model.glb', scale: .072, angle: Math.PI } },
  'br57-armored-tender': { name: 'Oklopni tender BR 57', overlaps: .92, model: { file: 'vehicle/train/br57-armored-tender/model.glb', scale: .072, angle: Math.PI } },
  // the gun of its front turret reaches .9 m over the car ahead
  'armored-wagon': { name: 'Oklopni vagon', armored: true, overlaps: .9, model: { file: 'vehicle/train/armored-wagon/model.glb', scale: .072 } },
  // the command car of the same armoured train, from the same print
  'bp-command-car': { name: 'Komandni vagon', armored: true, model: { file: 'vehicle/train/bp-command-car/model.glb', scale: .072 } },
  // the German Panzerjäger-Triebwagen 51 of 1944, a self-propelled armoured railcar with a Panzer IV turret at each end, printed at 1:72
  'panzerjaeger-triebwagen-51': { name: 'Panzerjäger-Triebwagen 51', engine: true, armored: true, model: { file: 'vehicle/train/panzerjaeger-triebwagen-51/model.glb', scale: .072 } },
  // a Soviet armoured wagon with two gun turrets, its type unknown, scaled from its STL so its wheels stand 1.52 m apart
  'soviet-gun-wagon': { name: 'Sovjetski oklopni vagon', armored: true, model: { file: 'vehicle/train/soviet-gun-wagon/model.glb', scale: 2.6 } },
  // the Prussian tank engine T3, without a tender, from a print STL leading towards +z, 4 m high from its 1.1 m wheels
  t3: { name: 'Lokomotiva T3', engine: true, model: { file: 'vehicle/train/t3/model.glb', size: 4, angle: Math.PI } },
  // Proleterka of Oštrelj, with a red star on its smokebox door, as on the first Partisan locomotive at Drvar in 1942;
  // the door is .33 m behind the buffers
  'narrow-locomotive': { name: 'Proleterka', engine: true, narrow: true, star: { height: 1.72, inset: .33, radius: .3 }, model: { file: 'vehicle/train/proleterka/model.glb', scale: 1 } },
  boxcar: { name: 'Teretni vagon', model: { file: 'vehicle/train/boxcar/model.glb', scale: 1 } },
  'ore-car': { name: 'Rudni vagon', model: { file: 'vehicle/train/ore-car/model.glb', scale: 1 } },
  // a box with its frame and wheels painted on, for trains seen only from afar
  'old-boxcar': { name: 'Stari teretni vagon', model: { file: 'vehicle/train/old-boxcar/model.glb', scale: 1 } },
  // its size gives it the width of a real wagon, 3 m
  'bogie-boxcar': { name: 'Četvoroosovinski vagon', model: { file: 'vehicle/train/bogie-boxcar/model.glb', size: 2.902, fitVisible: true } },
  // a wooden wagon with its plank walls baked into a picture on flat faces
  'narrow-boxcar': { name: 'Drveni vagon', narrow: true, model: { file: 'vehicle/train/narrow-boxcar/model.glb', scale: .9 } },
  'narrow-flatcar': { name: 'Niska platforma', narrow: true, model: { file: 'vehicle/train/narrow-flatcar/model.glb', scale: .6 } },
}

/** A five-pointed star of radius 1, its point up, facing +z. */
const starShape = new THREE.Shape()
for (let i = 0; i < 10; i++) {
  const angle = Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .38 : 1
  if (i) starShape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
  else starShape.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
}
const starGeometry = new THREE.ShapeGeometry(starShape)
const starRed = new THREE.MeshLambertMaterial({ color: 0xa8231d })

/**
 * A red star on `car`, part of it, `height` metres above its lowest point and `inset` behind its front, in the middle
 * of its width, facing ahead along -z, `radius` metres to its points.
 */
function addStar(car, { height, inset, radius }) {
  const { min, max } = new THREE.Box3().setFromObject(car)
  const star = new THREE.Mesh(starGeometry, starRed)
  star.scale.setScalar(radius)
  star.rotation.y = Math.PI
  star.position.set((min.x + max.x) / 2, min.y + height, min.z + inset)
  car.parent.add(star)
  car.attach(star)
}

/** What to load for trains of these `kinds`; a game awaits requestModels of them before it makes a train. */
export const modelsOf = kinds => kinds.map(kind => railwayCars[kind].model)

/** What to load for a train of any cars. */
export const models = modelsOf(Object.keys(railwayCars))

/**
 * The cars a standard-gauge freight train is made of, behind its locomotive; the four-axle wagon is not one of them,
 * as no source puts it on Yugoslav railways in the war.
 */
export const wagons = ['boxcar', 'old-boxcar']

/** The locomotive, with its tender, which leads a standard-gauge freight train. */
export const freightEngine = ['br50']

/** How fast a train runs in the catalog, in metres a second, as the line of Oštrelj's forest lets it. */
const catalogSpeed = 9

/**
 * A train of `cars`, kinds of `railwayCars` from the front, the locomotive first: the cars one behind the other along
 * +z, coupled buffer to buffer, as long as their models are (owner, 2026-11-30), the whole train centred on its middle.
 * The wheels and coupling rods of a car whose model has them turn as the train drives, `drive` the distance it has
 * run, or as its state `move` runs it at the catalog's speed.
 */
export default class Train {
  constructor(cars = ['br52', 'br52-tender', 'boxcar', 'ore-car', 'boxcar']) {
    this.guns = []
    this.motions = []
    /** How far the train has run, in metres ahead, as its wheels have turned. */
    this.travelled = 0
    this.mesh = new THREE.Group()
    this.mesh.name = 'Train'
    let back = 0
    for (const kind of cars) {
      const car = loadedModel(railwayCars[kind].model).clone(true)
      const { min, max } = new THREE.Box3().setFromObject(car)
      const { star, overlaps = 0 } = railwayCars[kind]
      back -= overlaps
      car.position.z += back - min.z
      back += max.z - min.z
      this.mesh.add(car)
      if (star) addStar(car, star)
      const motion = vehicleTravel(car, () => ({ x: this.travelled, z: 0, yaw: 0 }))
      if (motion) this.motions.push(motion)
      car.traverse(part => {
        if (!/^gun(-\d+)?$/.test(part.name)) return
        const muzzle = part.children.find(child => child.name.startsWith(partNames.muzzle))
        if (muzzle) this.guns.push({ gun: part, muzzle })
      })
    }
    for (const car of this.mesh.children) car.position.z -= back / 2
    if (this.motions.length) {
      this.states = ['idle', 'move']
      this.state = 'idle'
    }
    if (!this.guns.length) return
    this.acts = ['attack']
    this.flashes = this.guns.map(() => new BarrelFlash())
    for (const flash of this.flashes) this.mesh.add(flash.mesh)
    this.sounds = [new Sound(gunSounds.cannon.shot, { profile: 'cannon', spatial: { getPosition: () => this.mesh.position } })]
  }

  /** Every gun of its cars fires along its barrel as it points now, with one report. */
  act(name) {
    if (name !== 'attack' || !this.guns.length) return
    this.mesh.updateMatrixWorld(true)
    const toTrain = new THREE.Matrix4().copy(this.mesh.matrixWorld).invert()
    this.guns.forEach(({ gun, muzzle }, i) => {
      const at = muzzle.getWorldPosition(new THREE.Vector3()).applyMatrix4(toTrain)
      const way = gun.getWorldPosition(new THREE.Vector3()).applyMatrix4(toTrain)
      this.flashes[i].fire(at, way.subVectors(at, way).normalize())
    })
    this.sounds[0].play()
  }

  setState(name) {
    this.state = name
  }

  /** The train has run `distance` metres ahead: its wheels and rods turn by what it has run since they were last turned. */
  drive(distance) {
    this.travelled = distance
    for (const motion of this.motions) motion.update()
  }

  update(dt) {
    if (this.state === 'move') this.drive(this.travelled + catalogSpeed * dt)
    for (const flash of this.flashes ?? []) flash.update(dt)
  }
}
