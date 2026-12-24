import * as THREE from 'three'
import * as partNames from '/core3d/assets/partNames.js'
import { createWarehouse } from '/core3d/city.js'
import { facadeMap, streamFacadeMaps } from '/core3d/assets/facadeMaps.js'
import { loadedModel } from '/core3d/assets/models.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import Tower, { tower } from '/core/gameplay/bodies/buildings/Tower.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import CoverSoldierModel, { coverSoldiers } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { meshModel as lowpolyGerman } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { dressedAs } from '/core3d/actor/looks/lookBook.js'
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import { towerLowpolyModel, factoryModel, factoryChimney } from '/core3d/actor/buildings/buildingModels.js'
import { bridgeModel } from '/core3d/actor/buildings/Railway.js'
import { facades } from '/core3d/actor/buildings/FacadeHouse.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import Train, { freightEngine, modelsOf as trainModelsOf, wagons } from '/core3d/actor/derived/Train.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { assets } from '/config.js'
import { horseCart } from '/core3d/actor/animals/HorseCart.js'
import { horse } from '/core3d/actor/animals/Horse.js'
import HorseModel from '/core3d/actor/animals/HorseModel.js'
import CivilianModel, { models as civilianModels } from '/core3d/actor/characters/CivilianModel.js'
import { railway, railwayAt } from './route.js'

/** The route is seen only from the air, so its vehicles, tower and riflemen are the lightest models of theirs (owner). */
const columnModels = { truck: warDebris.truck.model, 'armored-car': vehicles['sdkfz-222'].model,
  tank: vehicles['panzer-iii-lowpoly'].model }

/** A horse led among the refugees, its hit box as big as a horse, in metres. */
const walkingHorse = { length: 2.4, height: 1.7, width: .7 }

/** The German rifleman of cover as the lowpoly one, in his unit of the mountain troops. */
const riflemanModel = { ...coverSoldiers.german.model, file: lowpolyGerman.file, ownPictures: lowpolyGerman.ownPictures }
const rifleman = dressedAs({ ...coverSoldiers.german, model: riflemanModel }, 'germanLowpoly', 'feldgrau', { unit: 'brdske-jedinice' })

/** What the route's landmarks are drawn with, to load before the flight. */
export const landmarkModels = [factoryModel, towerLowpolyModel, bridgeModel, ...trainModelsOf([...freightEngine, ...wagons]),
  guns['flakvierling-38'].model, rifleman.model, rifleman.weapon, ...Object.values(columnModels), horseCart.model, horse.model, ...civilianModels]

/**
 * What the guns on the ground fire, as a tower's gun does: the Flakvierling's four 20 mm barrels, faster than a
 * tower's one; a tower's gun; and a rifleman's rifle, short-ranged, its rounds too slow to meet the plane but by
 * chance; and the 20 mm gun of a column's armoured car, which rose almost upright, a tower's gun at its own pace. Each
 * does half the harm of its round, so the bomber lives through them (owner, 2026-12-07), and scatters its rounds round
 * a plane that rushes over it (owner, 2026-12-14).
 */
const groundFire = {
  // a tower's single barrel fires once a second, as it reloads its clip (owner, 2026-12-14)
  tower: { ...tower, interval: 1, spread: .4, damage: tower.damage / 2 },
  flak: { range: 220, interval: .3, spread: .4, damage: hits.cannon20.damage / 2, explosive: true, speed: 100, life: 5 },
  rifle: { range: 140, interval: 1.6, spread: .4, damage: hits.rifle.damage / 2, speed: 300, life: 1 },
  armoredCar: { ...tower, interval: .6, spread: .4, damage: hits.cannon20.damage / 2 },
}

/** A vehicle of a column, its front to -z, north, where the column drives along the flight. */
const createVehicle = kind => loadedModel(columnModels[kind]).clone()
/**
 * A Flakvierling shows from afar: `scale` times its size, in a ring of sandbags `radius` metres round, `thickness`
 * thick, of `color`.
 */
const flakSight = { scale: 2, radius: 5.5, thickness: .8, color: 0x9c8a62 }
let sandbagRing = null

/**
 * Where the Flakvierling's barrels turn on its mount, in metres of its model, which points them along +z: the mount
 * rises from -10 to 100 degrees (Flakvierling 38, approximated). The model's barrels do not rise; an unseen pivot does,
 * for the gun to fire only once laid on the plane.
 */
const flakMount = { pivot: [0, 1.5, 0], muzzle: 2.2, elevation: [-10, 100] }

/**
 * A Flakvierling turned by `turn`, larger than life, in its ring of sandbags; the whole gun turns on its mount as the
 * `turret` of its model, toward the plane its body fires at.
 */
function createFlak(turn) {
  const { scale, radius, thickness, color } = flakSight
  sandbagRing ??= {
    geometry: new THREE.TorusGeometry(radius, thickness, 5, 18).rotateX(Math.PI / 2).translate(0, thickness * .6, 0),
    material: new THREE.MeshLambertMaterial({ color }),
  }
  const gun = loadedModel(guns['flakvierling-38'].model).clone()
  gun.scale.multiplyScalar(scale)
  gun.rotation.y = turn
  gun.name = partNames.turret
  const pivot = new THREE.Object3D(), muzzle = new THREE.Object3D()
  pivot.name = partNames.gun
  pivot.position.set(...flakMount.pivot)
  pivot.userData.elevation = flakMount.elevation
  muzzle.name = partNames.muzzle
  muzzle.position.z = flakMount.muzzle
  pivot.add(muzzle)
  gun.add(pivot)
  const group = new THREE.Group()
  group.add(gun, new THREE.Mesh(sandbagRing.geometry, sandbagRing.material))
  return group
}

/** The bridge's rails are `deck` metres above its foot, the track's `rails` above the ground. */
const heights = { deck: 7.24, rails: .33 }
/** The fronts of the town's houses, and the tiled roofs that show from above. */
const houseFronts = [facades.white.file, facades.green.file, facades.blue.file]
const houseBack = 'buildings/kraljevo-pixel/building-back.webp'
const roofColor = 0x9c4a34

const facadeDistance = 220
let houseLooks = null

/** The materials of the town's houses, made once: one for each front, the back, and the roof. */
function houseMaterials() {
  const picture = file => {
    const texture = facadeMap(assets.textures + file, facadeDistance)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.magFilter = THREE.NearestFilter
    return new THREE.MeshLambertMaterial({ map: texture })
  }
  houseLooks ??= { fronts: houseFronts.map(picture), back: picture(houseBack),
    roof: new THREE.MeshLambertMaterial({ color: roofColor }) }
  return houseLooks
}

/** A town house: a box with its front turned by `turn` from +z, its roof tiled red. */
function createHouse({ width, depth, height, turn, facade }) {
  const { fronts, back, roof } = houseMaterials()
  // the sides of a box: +x, -x, top, bottom, front (+z), back
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), [back, back, roof, back, fronts[facade], back])
  mesh.rotation.y = turn
  return mesh
}

/** The steel spans of a bridge one after another along the railway, its rails `heights.deck` above its foot. */
function createBridge(spans) {
  const group = new THREE.Group()
  for (let i = 0; i < spans; i++) {
    const span = loadedModel(bridgeModel).clone(true)
    // the model's track runs along x; the railway runs along z
    span.rotation.y = Math.PI / 2
    span.position.z = (i - (spans - 1) / 2) * railway.span
    group.add(span)
  }
  return group
}

/**
 * A body of `kind` drawn as `mesh`, as big as the mesh, its foot `base` metres above the ground; and its model. Its hit
 * box has its `length` along x and its `width` along z, as projectiles read it; a bridge or a train runs along z, the
 * way of the route.
 */
function make(Body, kind, mesh, { base = 0, look = {}, facadeDistance, ...options } = {}) {
  const { length, height, width } = modelSize(mesh)
  const size = { length: width, height, width: length }
  const body = new Body({ kind, size, y: base + size.height / 2, ...options })
  const model = new BuildingModel(body, { mesh, ...look })
  streamFacadeMaps(model.mesh, facadeDistance)
  // a gun whose turret is seen fires once its barrel is laid on the plane (owner)
  if (model.aim) body.ready = () => model.aim.laid()
  return { body, model }
}

/**
 * A rifleman as the view of a soldier fighting from cover reads him, from the `body` of his gun: in the open, aiming
 * until the plane is in his range, then firing at it, and lying dead once shot.
 */
const riflemanView = body => ({
  get x() {
    return body.x
  },
  get y() {
    return body.y
  },
  get z() {
    return body.z
  },
  size: body.size,
  inCover: false,
  get alive() {
    return body.alive
  },
  get target() {
    return body.alive ? body.target : null
  },
  get state() {
    return body.dead ? 'dead' : this.target ? 'attack' : 'aim'
  },
  get shotsFired() {
    return body.shotsFired
  },
  get hitsTaken() {
    return body.hitsTaken
  },
})

/** The turn of the railway at `u`, for what lies along it. */
export const railwayTurn = u => Math.atan2(railwayAt(u - 1) - railwayAt(u + 1), 2)

/**
 * The body and model of a landmark of the route: a house is civil, a factory, a bridge and a train are what the
 * bomber is sent for, as a column's trucks and tanks, a station is neither, and a tower, a Flakvierling, a column's
 * armoured car and a German rifleman fire at `targets`.
 */
export function createLandmark(thing, { clock, targets }) {
  switch (thing.kind) {
    case 'house': return make(Building, 'civil', createHouse(thing), { facadeDistance })
    case 'cart': {
      const mesh = loadedModel(horseCart.model).clone()
      mesh.rotation.y = thing.turn
      return make(Building, 'civil', mesh)
    }
    case 'walking-horse': {
      const body = new Building({ kind: 'horse', size: walkingHorse, y: walkingHorse.height / 2, ...toughness('soldier') })
      return { body, model: new HorseModel(body) }
    }
    case 'refugee':
    case 'civilian': {
      const body = new Building({ kind: 'civilian', size: frontSoldier.size, y: frontSoldier.size.height / 2, ...toughness('soldier') })
      return { body, model: new CivilianModel(body, thing) }
    }
    case 'factory': return make(Building, 'factory', loadedModel(factoryModel), { look: { chimney: factoryChimney } })
    case 'station': {
      const mesh = createWarehouse(facadeDistance)
      mesh.rotation.y = Math.PI / 2 + railwayTurn(thing.u)
      return make(Building, 'building', mesh, { facadeDistance })
    }
    case 'train':
    case 'fleeing-train': {
      const { mesh } = new Train(thing.cars)
      mesh.rotation.y = railwayTurn(thing.u)
      return make(Building, thing.kind, mesh, { base: heights.rails })
    }
    case 'bridge': {
      const mesh = createBridge(thing.spans)
      mesh.rotation.y = railwayTurn(thing.u)
      return make(Building, 'bridge', mesh, { base: heights.rails - heights.deck })
    }
    case 'tower': return make(Tower, 'tower', loadedModel(towerLowpolyModel), { clock, targets, gun: groundFire.tower })
    case 'flak': return make(Tower, 'flak', createFlak(thing.turn), { clock, targets, gun: groundFire.flak, ...toughness('gun') })
    case 'truck': return make(Building, 'truck', createVehicle('truck'), toughness('truck'))
    case 'tank': return make(Building, 'tank', createVehicle('tank'), toughness('mediumTank'))
    case 'armored-car': return make(Tower, 'armored-car', createVehicle('armored-car'),
      { clock, targets, gun: groundFire.armoredCar, ...toughness('armoredCar') })
    case 'rifleman': {
      const body = new Tower({ kind: 'rifleman', size: frontSoldier.size, y: frontSoldier.size.height / 2, clock, targets,
        gun: groundFire.rifle, ...toughness('soldier') })
      const model = new CoverSoldierModel(riflemanView(body),
        { soldier: rifleman, viewer: targets[0], front: { x: thing.x, z: -1e4 } })
      return { body, model }
    }
  }
}
