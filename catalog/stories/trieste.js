import { gameTitles } from '/games.js'
import AntiTankGun, * as antiTankGunModule from '/core/gameplay/bodies/artillery/AntiTankGun.js'
import Bunker, * as bunkerModule from '/core/gameplay/bodies/artillery/Bunker.js'
import Tank, * as tankModule from '/core/gameplay/bodies/vehicles/Tank.js'
import GunCarrier, * as gunCarrierModule from '/core/gameplay/bodies/vehicles/GunCarrier.js'
import RoadVehicle, * as roadVehicleModule from '/core/gameplay/bodies/vehicles/RoadVehicle.js'
import RoadVehicleSprite from '/core/actor/vehicles/RoadVehicleSprite.js'
import AntiTankGunSprite from '/core/actor/artillery/AntiTankGunSprite.js'
import BunkerSprite from '/core/actor/artillery/BunkerSprite.js'
import TankSprite from '/core/actor/vehicles/TankSprite.js'
import GunCarrierSprite, { gunCarrierPictures } from '/core/actor/vehicles/GunCarrierSprite.js'
import { somuaTank } from '/core/actor/tankLooks.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import Potez, * as potezModule from '/core/gameplay/bodies/aircraft/Potez.js'
import PictureAircraftSprite, { aircraftPictures } from '/core/actor/aircraft/PictureAircraftSprite.js'
import PlaneKeys from '/core/gameplay/controllers/PlaneKeys.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { playerControls } from '../playerControls.js'

import { yawOf, flightInPlace } from './helpers.js'
import scales from '../scales.js'

/** Za Trst draws its road at 20 px a metre. */
const pxPerMeter = scales.side

/** A block facing `way` in the middle of the stage, on the ground, its shots hitting the stand-in. */
const placed = (stage, size, way) => ({ x: stage.width / 2 / stage.projection.pxPerMeter, y: size.height / 2, yaw: yawOf(way),
  clock: stage.session.clock, targets: [stage.dummy] })
const views = stage => ({ projection: stage.projection, camera: stage })

const put = (stage, body, view) => {
  stage.add(body, view)
  return body
}

/** The partisans' Spitfire flies on the game's controls; the view follows it from the start. */
const spitfire = stage => {
  const body = new Potez({ kind: potezModule.planeKinds.spitfire, x: stage.width / 2 / stage.projection.pxPerMeter,
    y: stage.dummy.y, clock: stage.session.clock })
  body.setState('idle')
  flightInPlace(stage, body)
  playerControls(stage, input => new PlaneKeys(body, { input, bombKey: inputLayouts.potez.bombKey }), inputLayouts.potez)
  return put(stage, body, new PictureAircraftSprite(body, { picture: aircraftPictures.spitfire, ...views(stage) }))
}

/** The Somua S35, a French tank the Germans took, whose barrel art is a part of a larger picture. */
const somua = (stage, way) => {
  const { somua: kind } = tankModule.tankKinds
  const body = new Tank({ ...placed(stage, kind.size, way), kind, performance: modelPerformance[somuaTank.id], wreckState: true })
  return put(stage, body, new TankSprite(body, { ...somuaTank, ...views(stage) }))
}

/** A machine-gun carrier of `kind`, driving at the stand-in when it is set to fire. */
const gunCarrier = id => (stage, way) => {
  const kind = gunCarrierModule.gunCarrierKinds[id]
  const body = new GunCarrier({ ...placed(stage, kind.size, way), kind, wreckState: true })
  return put(stage, body, new GunCarrierSprite(body, { picture: gunCarrierPictures[id], ...views(stage) }))
}

const gun = (stage, way) => {
  const body = new AntiTankGun(placed(stage, { height: 1.28 }, way))
  return put(stage, body, new AntiTankGunSprite(body, views(stage)))
}

const bunker = kind => (stage, way) => {
  const settings = bunkerModule.bunkerKinds[kind]
  const body = new Bunker({ ...placed(stage, settings.size, way), kind: settings })
  return put(stage, body, new BunkerSprite(body, { kind, ...views(stage) }))
}

const game = gameTitles('trieste')

const roadVehicleSubgroups = { 'zundapp-k600': 'Motocikli', 'bmw-r12': 'Motocikli', 'sdkfz-231': 'Oklopna vozila',
  'pzkpf-612': 'Oklopna vozila', 'mercedes-830bl': 'Automobili', 'marder-ii': 'Tenkovi', elefant: 'Tenkovi' }

export const vehicles = [
  ...Object.entries(roadVehicleModule.roadVehicleKinds).map(([id, kind]) => ({
    id, name: kind.name, subgroup: roadVehicleSubgroups[id], game, pxPerMeter, way: -1, block: roadVehicleModule,
    create: (stage, way) => {
      const body = new RoadVehicle({ ...placed(stage, kind.size, way), kind, wreckState: true })
      return put(stage, body, new RoadVehicleSprite(body, { id, ...views(stage) }))
    },
  })),
  { id: 'somua-s35', name: 'Somua S35', subgroup: 'Tenkovi', game, pxPerMeter, way: -1, block: tankModule, create: somua },
  { id: 'motociklista', name: 'Motociklista', subgroup: 'Motocikli', game, pxPerMeter, way: -1, block: gunCarrierModule, create: gunCarrier('motorcycle') },
  { id: 'sdkfz-251', name: 'Sd.Kfz. 251', subgroup: 'Oklopna vozila', game, pxPerMeter, way: -1, block: gunCarrierModule, create: gunCarrier('halftrack') },
  { id: 'sdkfz-222', name: 'Sd.Kfz. 222', subgroup: 'Oklopna vozila', game, pxPerMeter, way: -1, block: gunCarrierModule, create: gunCarrier('armoredCar') },
]

export const artillery = [
  { id: 'pak38', name: 'PaK 38', game, pxPerMeter, way: -1, block: antiTankGunModule, create: gun },
  { id: 'bunker-do-trsta', name: 'Bunker', game, pxPerMeter, way: -1, block: bunkerModule, create: bunker('pillbox'),
    intro: 'Nemački betonski bunker iz igre Za Trst, iz kog mitraljez puca na tenk.' },
  { id: 'kuca-bunker', name: 'Kuća-bunker', game: gameTitles('krupanj', 'uprising', 'trieste'), pxPerMeter, way: -1, block: bunkerModule, create: bunker('house'),
    intro: 'Kuća pretvorena u utvrđenje, iz čijih prozora neprijatelj puca.' },
]

export const aircraft = [{
  id: 'spitfire-partisan-side', name: 'Spitfire Mk Vc', game, pxPerMeter, block: potezModule, create: spitfire,
}]
