import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * The rolling stock of a train, each its model in metres along z, from buffer to buffer; an `engine` pulls, turned to
 * lead towards -z, away from its train, its `tender` the car right behind it; a car that `overlaps` reaches so many metres under the car ahead, as a tender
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
  'br57-armored': { name: 'Oklopna lokomotiva BR 57', engine: true, tender: 'br57-armored-tender', model: { file: 'vehicle/train/br57-armored/model.glb', scale: .072, angle: Math.PI } },
  'br57-armored-tender': { name: 'Oklopni tender BR 57', overlaps: .92, model: { file: 'vehicle/train/br57-armored-tender/model.glb', scale: .072, angle: Math.PI } },
  // the gun of its front turret reaches .9 m over the car ahead
  'armored-wagon': { name: 'Oklopni vagon', overlaps: .9, model: { file: 'vehicle/train/armored-wagon/model.glb', scale: .072 } },
  // the command car of the same armoured train, from the same print
  'bp-command-car': { name: 'Komandni vagon', model: { file: 'vehicle/train/bp-command-car/model.glb', scale: .072 } },
  // the Polish armoured draisine of 1939, self-propelled, 2.1 m high, its guns towards -z
  'tatra-t18': { name: 'Drezina Tatra T18', engine: true, model: { file: 'vehicle/train/tatra-t18/model.glb', size: 2.1 } },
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
  'narrow-boxcar': { name: 'Drveni vagon', narrow: true, model: { file: 'vehicle/train/narrow-boxcar/model.glb', scale: .9 } },
  // the same wagon with its plank walls baked into a picture on flat faces, for a lighter train
  'narrow-boxcar-lowpoly': { name: 'Drveni vagon (lowpoly)', narrow: true, model: { file: 'vehicle/train/narrow-boxcar-lowpoly/model.glb', scale: .9 } },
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

/**
 * A train of `cars`, kinds of `railwayCars` from the front, the locomotive first: the cars one behind the other along
 * +z, coupled buffer to buffer, as long as their models are (owner, 2026-11-30), the whole train centred on its middle.
 */
export default class Train {
  constructor(cars = ['br52', 'br52-tender', 'boxcar', 'ore-car', 'boxcar']) {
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
    }
    for (const car of this.mesh.children) car.position.z -= back / 2
  }
}
