import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * The rolling stock of a freight train, each its model in metres along z, from buffer to buffer. The locomotive's model
 * has its leading wheels towards +z, so it is turned to lead towards -z, away from its train.
 */
export const railwayCars = {
  locomotive: { name: 'Lokomotiva', model: { file: 'vehicle/train/locomotive/locomotive.glb', size: 4.6, angle: Math.PI } },
  boxcar: { name: 'Teretni vagon', model: { file: 'vehicle/train/boxcar/model.glb', scale: 1 } },
  'high-boxcar': { name: 'Visoki vagon', model: { file: 'vehicle/train/high-boxcar/model.glb', scale: 1 } },
  'ore-car': { name: 'Rudni vagon', model: { file: 'vehicle/train/ore-car/model.glb', scale: 1 } },
}

/** What to load; a game awaits requestModels(models) before it makes a train. */
export const models = Object.values(railwayCars).map(({ model }) => model)

/** The cars a freight train is made of, behind its locomotive. */
export const wagons = Object.keys(railwayCars).filter(kind => kind !== 'locomotive')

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
