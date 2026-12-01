import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * The rolling stock of a train, each its model in metres along z, from buffer to buffer; an `engine` pulls. The
 * locomotives' models lead towards +z, so they are turned to lead towards -z, away from their train. The `narrow`
 * ones run on the 760 mm forest railways, as the Partisan railway: a small tank engine, a wooden van and a low
 * flat wagon, the wagons scaled from their models to the engine's wheels.
 */
export const railwayCars = {
  locomotive: { name: 'Lokomotiva', engine: true, model: { file: 'vehicle/train/locomotive/locomotive.glb', size: 4.6, angle: Math.PI } },
  'narrow-locomotive': { name: 'Uskotračna lokomotiva', engine: true, narrow: true, model: { file: 'vehicle/train/type-159/model.glb', size: 2.7, angle: -Math.PI / 2, shouldAdjustHeight: true } },
  boxcar: { name: 'Teretni vagon', model: { file: 'vehicle/train/boxcar/model.glb', scale: 1 } },
  'high-boxcar': { name: 'Visoki vagon', model: { file: 'vehicle/train/high-boxcar/model.glb', scale: 1 } },
  'ore-car': { name: 'Rudni vagon', model: { file: 'vehicle/train/ore-car/model.glb', scale: 1 } },
  'narrow-boxcar': { name: 'Drveni vagon', narrow: true, model: { file: 'vehicle/train/narrow-boxcar/model.glb', scale: .9 } },
  'narrow-flatcar': { name: 'Niska platforma', narrow: true, model: { file: 'vehicle/train/narrow-flatcar/model.glb', scale: .6 } },
}

/** What to load for trains of these `kinds`; a game awaits requestModels of them before it makes a train. */
export const modelsOf = kinds => kinds.map(kind => railwayCars[kind].model)

/** What to load for a train of any cars. */
export const models = modelsOf(Object.keys(railwayCars))

/** The cars a standard-gauge freight train is made of, behind its locomotive. */
export const wagons = Object.keys(railwayCars).filter(kind => !railwayCars[kind].engine && !railwayCars[kind].narrow)

/**
 * A train of `cars`, kinds of `railwayCars` from the front, the locomotive first: the cars one behind the other along
 * +z, coupled buffer to buffer, as long as their models are (owner, 2026-11-30), the whole train centred on its middle.
 */
export default class Train {
  constructor(cars = ['locomotive', 'boxcar', 'ore-car', 'boxcar']) {
    this.mesh = new THREE.Group()
    this.mesh.name = 'Train'
    let back = 0
    for (const kind of cars) {
      const car = loadedModel(railwayCars[kind].model).clone(true)
      const { min, max } = new THREE.Box3().setFromObject(car)
      car.position.z += back - min.z
      back += max.z - min.z
      this.mesh.add(car)
    }
    for (const car of this.mesh.children) car.position.z -= back / 2
  }
}
