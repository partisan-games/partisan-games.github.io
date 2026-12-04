import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * The rolling stock of a train, each its model in metres along z, from buffer to buffer; an `engine` pulls, turned to
 * lead towards -z, away from its train. The `narrow` ones run on the 760 mm forest railways, as the Partisan railway: a
 * small tank engine, a wooden van and a low flat wagon, the wagons scaled from their models to the engine's wheels.
 */
export const railwayCars = {
  // the German war locomotive, with its tender, leading towards -x
  br52: { name: 'BR 52', engine: true, model: { file: 'vehicle/train/br52/model.glb', size: 4.55, angle: -Math.PI / 2 } },
  // a red star on its smokebox door, as on the first Partisan locomotive at Drvar in 1942
  'narrow-locomotive': { name: 'Uskotračna lokomotiva', engine: true, narrow: true, star: { height: 1.45, inset: .3, radius: .3 }, model: { file: 'vehicle/train/type-159/model.glb', size: 2.7, angle: -Math.PI / 2, shouldAdjustHeight: true } },
  boxcar: { name: 'Teretni vagon', model: { file: 'vehicle/train/boxcar/model.glb', scale: 1 } },
  'ore-car': { name: 'Rudni vagon', model: { file: 'vehicle/train/ore-car/model.glb', scale: 1 } },
  // its size gives it the width of a real wagon, 3 m
  'bogie-boxcar': { name: 'Četvoroosovinski vagon', model: { file: 'vehicle/train/bogie-boxcar/model.glb', size: 2.902, fitVisible: true } },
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
export const wagons = ['boxcar', 'ore-car']

/**
 * A train of `cars`, kinds of `railwayCars` from the front, the locomotive first: the cars one behind the other along
 * +z, coupled buffer to buffer, as long as their models are (owner, 2026-11-30), the whole train centred on its middle.
 */
export default class Train {
  constructor(cars = ['br52', 'boxcar', 'ore-car', 'boxcar']) {
    this.mesh = new THREE.Group()
    this.mesh.name = 'Train'
    let back = 0
    for (const kind of cars) {
      const car = loadedModel(railwayCars[kind].model).clone(true)
      const { min, max } = new THREE.Box3().setFromObject(car)
      car.position.z += back - min.z
      back += max.z - min.z
      this.mesh.add(car)
      const { star } = railwayCars[kind]
      if (star) addStar(car, star)
    }
    for (const car of this.mesh.children) car.position.z -= back / 2
  }
}
