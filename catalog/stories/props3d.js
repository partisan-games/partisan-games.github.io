import { zoomStep } from '/catalog/scales.js'
import Stage3D from '../Stage3D.js'
import * as campModule from '/core3d/actor/buildings/CampProp.js'
import Church, * as churchModule from '/core3d/actor/buildings/Church.js'
import DrvarProp, * as drvarModule from '/core3d/actor/buildings/DrvarProp.js'
import Ruin, * as ruinModule from '/core3d/actor/buildings/Ruin.js'
import Rural, * as ruralModule from '/core3d/actor/buildings/Rural.js'
import Barrier, * as barrierModule from '/core3d/actor/buildings/Barriers.js'
import Spomenik, * as spomenikModule from '/core3d/actor/buildings/Spomenik.js'
import FacadeHouse, * as facadeModule from '/core3d/actor/buildings/FacadeHouse.js'
import Milutin, * as monumentModule from '/core3d/actor/buildings/Milutin.js'
import RailwayPiece, * as railwayModule from '/core3d/actor/buildings/Railway.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import Sandbags, * as sandbagsModule from '/core3d/actor/buildings/Sandbags.js'
import SandbagWalls, * as sandbagWallsModule from '/core3d/actor/buildings/SandbagWalls.js'
import StoneWalls, * as stoneWallsModule from '/core3d/actor/buildings/StoneWalls.js'
import LineCover, * as lineCoverModule from '/core3d/actor/buildings/LineCover.js'
import Barricade, * as barricadeModule from '/core3d/actor/buildings/Barricade.js'
import WireFence, * as wireModule from '/core3d/actor/buildings/WireFence.js'
import TownHouse, * as townHouseModule from '/core3d/actor/buildings/TownHouse.js'
import WarDebris, { hasTruckWreck, TruckDebris } from '/core3d/actor/buildings/WarDebris.js'
import * as warDebrisModule from '/core3d/actor/buildings/WarDebris.js'
import Tree, * as treeModule from '/core3d/actor/nature/Tree.js'
import BurntOakSmoke from '/core3d/actor/nature/BurntOakSmoke.js'
import * as horseModule from '/core3d/actor/animals/Horse.js'
import HorseCart, * as horseCartModule from '/core3d/actor/animals/HorseCart.js'
import HorseModel from '/core3d/actor/animals/HorseModel.js'
import CivilianModel, * as civilianModule from '/core3d/actor/characters/CivilianModel.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import * as buildingModelsModule from '/core3d/actor/buildings/buildingModels.js'
import { factoryModel, factoryChimney } from '/core3d/actor/buildings/buildingModels.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import Airfield, * as airfieldModule from '/core3d/actor/buildings/Airfield.js'
import Train, * as trainModule from '/core3d/actor/derived/Train.js'
import Ship, * as shipModule from '/core3d/actor/derived/ww2Ships.js'
import PartisanCap, * as capModule from '/core3d/actor/derived/ww2/PartisanCap.js'
import WorkerCap, * as workerCapModule from '/core3d/actor/derived/ww2/WorkerCap.js'
import { workerCaps } from '/core3d/actor/derived/ww2/partisanLooks.js'
import GrenadeProp, * as grenadeModule from '/core3d/actor/GrenadeProp.js'
import { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import FirstAid, * as firstAidModule from '/core3d/objects/FirstAid.js'
import GameObject from '/core3d/objects/GameObject.js'
import { packModel, standaloneModels } from '/core3d/actor/derived/ww2/CapturedPack.js'
import WeaponProp, * as weaponPropModule from '/core3d/actor/WeaponProp.js'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import Gun, * as gunModule from '/core3d/actor/derived/ww2Guns.js'
import * as weapons from '/core3d/actor/weaponModels.js'
import turretKeys, { turretsOf } from '../turretKeys.js'
import { vehicleGroup } from '../vehicleGroups.js'

/** The props of a camp, each with its group by what it is, so any game can take the same one. */
const camp = [
  ['storehouse', 'Zidana zgrada', 'Građevine'],
  ['watchtower', 'Stražarska kula', 'Građevine'],
  ['fence-straight', 'Žičana ograda', 'Ograde i kapije'],
  ['fence-corner', 'Ugao ograde', 'Ograde i kapije'],
  ['fence-terminal', 'Stub ograde', 'Ograde i kapije'],
  ['gate', 'Kapija', 'Ograde i kapije'],
  ['timber-screen', 'Drveni zaklon', 'Zakloni'],
].map(([kind, name, group]) => ({
  id: kind, name, block: campModule, stage: Stage3D,
  catalogGroup: ['Scenografija', group],
  create: async stage => {
    const block = await campModule.createCampProp(kind)
    stage.add(block)
    return block
  },
}))

const church = {
  id: churchModule.churchModel.catalogId, name: 'Crkva', model: churchModule.churchModel, block: churchModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Građevine'],
  create: async stage => {
    await requestModels(churchModule.models)
    const block = new Church()
    stage.add(block)
    return block
  },
}

const milutin = {
  id: 'kraljevo-milutin', name: 'Spomenik ratnicima', block: monumentModule, stage: Stage3D,
  model: monumentModule.monument,
  catalogGroup: ['Scenografija', 'Spomenici'],
  create: async stage => {
    await requestModels(monumentModule.models)
    const block = new Milutin()
    stage.add(block)
    return block
  },
}

/** The pieces of the railways, each alone. */
const railway = Object.entries(railwayModule.railwayPieces).map(([kind, { name, model }]) => ({
  id: `railway-${kind}`, name, model,
  block: railwayModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Pruga'],
  create: async stage => {
    await requestModels([model])
    const block = new RailwayPiece(kind)
    stage.add(block)
    return block
  },
}))

const sandbags = {
  id: 'sandbags', name: 'Džakovi peska', block: sandbagsModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(sandbagsModule.models)
    const block = new Sandbags()
    stage.add(block)
    return block
  },
}

/** The sandbag walls of one supplied set (owner, 2026-12-06), each a model and an item of its own. */
const sandbagWalls = Object.entries(sandbagWallsModule.sandbagWalls).map(([kind, { name, model }]) => ({
  id: `dzakovi-${kind}`, name, model, block: sandbagWallsModule, stage: Stage3D, catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels([model])
    const block = new SandbagWalls(kind)
    stage.add(block)
    return block
  },
}))

/** The dry stone walls of the JOD print set (owner, 2026-12-14), each a model and an item of its own. */
const stoneWalls = Object.entries(stoneWallsModule.stoneWalls).map(([kind, { name, model }]) => ({
  id: `suvozid-${kind}`, name, model, block: stoneWallsModule, stage: Stage3D, catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels([model])
    const block = new StoneWalls(kind)
    stage.add(block)
    return block
  },
}))

/**
 * The covers by the line at Oštrelj, each on its own, as a man fights from it there: stone and sandbags stop a burst,
 * wood and hay let it through, and a barn its plank walls over its stone footing. Its sandbags are the catalog's
 * sandbags, shown once (owner, 2026-12-06).
 */
const lineCovers = Object.entries(lineCoverModule.lineCovers).filter(([kind]) => kind !== 'sandbags').map(([kind, { name }]) => ({
  id: `zaklon-${kind}`, name, block: lineCoverModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(lineCoverModule.models)
    const block = new LineCover(kind)
    stage.add(block)
    return block
  },
}))

const barricade = {
  id: 'barikada-dzakovi', name: 'Barikada džakova', block: barricadeModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(barricadeModule.models)
    const block = new Barricade()
    stage.add(block)
    return block
  },
}

const wireFence = {
  id: 'bodljikava-zica', name: 'Bodljikava žica', block: wireModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(wireModule.models)
    const block = new WireFence()
    stage.add(block)
    return block
  },
}

const facadeHouse = {
  id: 'kuca-sa-fasadom', name: 'Kuća (fasada)', block: facadeModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Kuće'],
  // a picture, a front or the back, on every wall, so each shows from any side
  looks: [
    ...Object.entries(facadeModule.facades).map(([id, { name }]) => ({ id, name, value: { facade: id, side: 4 } })),
    { id: 'zadnja', name: 'Zadnja', value: { facade: 'white', side: 5 } },
  ],
  create: async(stage, way, { facade, side }) => {
    const block = new FacadeHouse({ facade })
    const { material } = block.mesh
    for (const wall of [0, 1, 4, 5]) material[wall].map = material[side].map
    stage.add(block)
    return block
  },
}

/** The houses and ruins of a small town, each alone. */
const townRuins = ['ruins-building', 'ruined-building']
const town = Object.entries(townHouseModule.townHouses).map(([kind, { name }]) => ({
  id: `grad-${kind}`, name, model: townHouseModule.modelOf(kind), block: townHouseModule, stage: Stage3D,
  catalogGroup: ['Scenografija', townRuins.includes(kind) ? 'Ruine' : 'Kuće'],
  create: async stage => {
    await requestModels([townHouseModule.modelOf(kind)])
    const block = new TownHouse(kind)
    stage.add(block)
    return block
  },
}))

const debrisGroups = { truck: vehicleGroup('truck'), 'henschel-33': vehicleGroup('truck'), 'lancia-1zm': vehicleGroup('armoredCar') }

/** What the war leaves on the ground, each alone. */
const debris = Object.entries(warDebrisModule.warDebris).map(([kind, { name, model }]) => ({
  id: `rat-${kind}`, name, model, block: warDebrisModule, stage: Stage3D,
  catalogGroup: model.file.startsWith('vehicle/') ? debrisGroups[kind] ?? ['Vozila'] : ['Scenografija', 'Tragovi rata'],
  create: async stage => {
    await requestModels([model])
    const block = hasTruckWreck(kind) ? new TruckDebris(kind) : new WarDebris(kind)
    stage.add(block)
    const turrets = turretsOf(block.mesh)
    if (turrets.length) stage.controllers.push(turretKeys(turrets))
    return block
  },
}))

/** The conifers among them, listed after the broadleaf trees under a line (owner, 2026-12-06). */
const conifers = new Set(['lowpoly-fir', 'painted-pine'])

/** The shades a low poly fir is tried in (owner), from the ends and middle of `firShades`; its own colours first. */
const { hue, lightness } = treeModule.firShades
const middleOf = ([low, high]) => (low + high) / 2
const firShade = { id: 'shade', name: 'Nijansa', choices: [
  { id: 'izvorna', name: 'Izvorna' },
  ...[['tamna', 'Tamna', middleOf(hue), lightness[0]], ['svetla', 'Svetla', middleOf(hue), lightness[1]],
    ['zuckasta', 'Žućkasta', hue[0], middleOf(lightness)], ['plavicasta', 'Plavičasta', hue[1], middleOf(lightness)]]
    .map(([id, name, h, l]) => ({ id, name, value: treeModule.shadeOf(h, l) })),
] }

/** A tree that stands or, dead, lies felled on its side as across Kraljevo's road, raised by half its trunk. */
class TreePreview extends Tree {
  states = ['idle', 'dead']
  state = 'idle'

  setState(state) {
    this.state = state
    const felled = state === 'dead'
    this.mesh.rotation.z = felled ? -Math.PI / 2 : 0
    this.mesh.position.y = felled ? .3 : 0
  }
}

/** The burnt oak shown just after a hit, with smoke rising from the split in the trunk. */
class BurntOakPreview extends TreePreview {
  states = ['idle', 'hit', 'dead']

  constructor() {
    super('burnt-oak')
    this.smoke = new BurntOakSmoke(this.mesh)
  }

  setState(state) {
    super.setState(state)
    if (state !== 'hit') this.smoke.clear()
  }

  update(dt) {
    if (this.state === 'hit') this.smoke.update(dt)
  }

  end() {
    this.smoke.end()
  }
}

/** The trees of the countryside, each alone. */
const trees = Object.entries(treeModule.trees).map(([kind, { name, model }]) => ({
  id: `drvo-${kind}`, name, model, block: treeModule,
  stage: Stage3D, secondBand: conifers.has(kind),
  catalogGroup: ['Scenografija', 'Drveće'],
  ...kind === 'lowpoly-fir' && { lookOptions: [firShade] },
  create: async(stage, way, look, weapon, { shade } = {}) => {
    await requestModels([model])
    const block = kind === 'burnt-oak' ? new BurntOakPreview() : new TreePreview(kind, { shade })
    stage.add(block)
    return block
  },
}))

/** The factory the bomber is sent for over Ratweek's route, its chimney smoking. */
const factory = {
  id: 'fabrika', name: 'Fabrika', model: factoryModel, block: buildingModelsModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Građevine'],
  create: async stage => {
    await requestModels([factoryModel])
    const mesh = loadedModel(factoryModel).clone()
    const { length, height, width } = modelSize(mesh)
    const body = new Building({ kind: 'factory', size: { length: width, height, width: length }, y: height / 2 })
    stage.add(body, new BuildingModel(body, { mesh, chimney: factoryChimney }))
    return body
  },
}

/** A farm horse walking on the spot, for a peasant cart, led among refugees; struck dead, it lies on its side. */
const horse = {
  id: 'konj', name: horseModule.horse.name, block: horseModule, stage: Stage3D, catalogGroup: ['Scenografija', 'Životinje'],
  create: async stage => {
    await requestModels(horseModule.models)
    const body = new Building({ kind: 'horse', size: { length: 2.4, height: 1.7, width: .7 }, y: .85 })
    stage.add(body, new HorseModel(body))
    return body
  },
}

// the refugee poses, the same for a woman and a man
const refugeePoses = [{ id: 'poza', name: 'Poza', choices: [
  { id: 'stoji', name: 'Stoji', value: {} },
  { id: 'sedi', name: 'Sedi', value: { sitting: true } },
  { id: 'hoda', name: 'Hoda', value: { walk: true } },
] }]
/** A refugee of `CivilianModel`'s `look`, who waits standing or sitting, or walks on, and falls when struck. */
const refugeeStory = (id, name, looks = [{ value: 0 }]) => ({
  id, name, block: civilianModule, stage: Stage3D, catalogGroup: ['Scenografija', 'Civili'],
  ...looks.length > 1 && { looks }, lookOptions: refugeePoses,
  create: async(stage, _way, look = looks[0].value, _weapon, { poza: pose = {} } = {}) => {
    await requestModels(civilianModule.models)
    const body = new Building({ kind: 'civilian', size: { length: .5, height: 1.8, width: .5 }, y: .9 })
    stage.add(body, new CivilianModel(body, { look, ...pose }))
    return body
  },
})
// two models are two items, not looks of one; a man's looks are his clothes (owner)
const refugees = [
  refugeeStory('izbeglica-zena', 'Izbeglica žena'),
  refugeeStory('izbeglica-muskarac', 'Izbeglica muškarac', [
    { id: 'tamnosmedje', name: 'Tamnosmeđe', value: 1 }, { id: 'sivo', name: 'Sivo', value: 3 },
    { id: 'sede-kose', name: 'Tamno, sede kose', value: 5 }, { id: 'smedje', name: 'Smeđe', value: 7 },
    { id: 'crno', name: 'Crno', value: 9 },
  ]),
]

/** A peasant cart with its horse, as the people who fled the towns took with them. */
const horseCart = {
  id: 'seljacka-kola', name: horseCartModule.horseCart.name, block: horseCartModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Životinje'],
  create: async stage => {
    await requestModels(horseCartModule.models)
    const block = new HorseCart()
    stage.add(block)
    return block
  },
}

const ruins = Object.entries(drvarModule.drvarProps).map(([kind, { name, model }]) => ({
  id: `drvar-${kind}`, name, model, block: drvarModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Ruine'],
  create: async stage => {
    await requestModels([model])
    const block = new DrvarProp(kind)
    stage.add(block)
    return block
  },
}))

/** The monuments of the monuments tour, each alone. */
const spomenici = Object.entries(spomenikModule.spomenici).map(([kind, { name, model }]) => ({
  id: `spomenik-${kind}`, name, model, block: spomenikModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Spomenici'],
  create: async stage => {
    await requestModels([model])
    const block = new Spomenik(kind)
    stage.add(block)
    return block
  },
}))

/** The ruins in reserve, each alone. */
const reserveRuins = Object.entries(ruinModule.ruins).map(([kind, { name, model }]) => ({
  id: `ruina-${kind}`, name, model, block: ruinModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Ruine'],
  create: async stage => {
    await requestModels([model])
    const block = new Ruin(kind)
    stage.add(block)
    return block
  },
}))

/** The concrete road barriers, each alone (owner, 2026-12-06). */
const barriers = Object.entries(barrierModule.barriers).map(([kind, { name, model }]) => ({
  id: `barijera-${kind}`, name, model, block: barrierModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels([model])
    const block = new Barrier(kind)
    stage.add(block)
    return block
  },
}))

/** The things a man carries, listed among the props rather than the airfield's buildings (owner). */
const handheldAirfieldThings = new Set(['jerry-can'])

/** The buildings and gear of an airfield, each alone. */
const airfieldProps = Object.entries(airfieldModule.airfieldThings).map(([kind, { name, model }]) => ({
  id: `aerodrom-${kind}`, name, model, block: airfieldModule, stage: Stage3D,
  catalogGroup: ['Scenografija', handheldAirfieldThings.has(kind) ? 'Predmeti' : 'Aerodrom'],
  create: async stage => {
    await requestModels([model])
    const block = new Airfield(kind)
    stage.add(block)
    return block
  },
}))

/** The houses of a village, among the town's, and its other things and a country railway in reserve, each alone. */
const villageHouses = ['snowy-cabin', 'wooden-house', 'log-cabin', 'brick-house']
const village = Object.entries(ruralModule.rurals).map(([kind, { name, model }]) => ({
  id: `selo-${kind}`, name, block: ruralModule, stage: Stage3D,
  catalogGroup: ['Scenografija', villageHouses.includes(kind) ? 'Kuće' : 'Selo'],
  model,
  create: async stage => {
    await requestModels([model])
    const block = new Rural(kind)
    stage.add(block)
    return block
  },
}))

/**
 * Each railway car alone, under armoured trains, locomotives or wagons (owner, 2026-12-08), a locomotive with its tender (owner, 2026-12-06), the armoured train without a dividing line (owner, 2026-12-08); a whole
 * train is put together in its game.
 */
const tenders = Object.values(trainModule.railwayCars).map(({ tender }) => tender).filter(Boolean)
const trains = Object.entries(trainModule.railwayCars).filter(([kind]) => !tenders.includes(kind)).map(([kind, { name, engine, armored, tender }]) => ({
  id: `vagon-${kind}`, name, intro: modelStatistics[kind]?.description, block: trainModule, stage: Stage3D,
  catalogGroup: ['Vozila', armored ? 'Oklopni vozovi' : engine ? 'Lokomotive' : 'Vagoni'], subgroup: 'Vozovi',
  create: async stage => {
    const cars = tender ? [kind, tender] : [kind]
    await requestModels(trainModule.modelsOf(cars))
    const block = new Train(cars)
    // a locomotive shows its front, the other way from the wagons (owner, 2026-12-05)
    if (engine) block.mesh.rotation.y = Math.PI
    stage.add(block)
    const turrets = turretsOf(block.mesh)
    if (turrets.length) stage.controllers.push(turretKeys(turrets))
    return block
  },
}))

/** The guns of the war, each without its crew. */
const guns3d = Object.entries(gunModule.guns).map(([id, { name, model, physicalModel }]) => ({
  id, name, model, block: gunModule, stage: Stage3D, catalogGroup: ['Artiljerija'],
  create: async stage => {
    await requestModels([model])
    // another model of a type, as `flak-38-2`, shares the record of the type
    const block = new Gun(model, modelStatistics[physicalModel ?? id] ?? modelStatistics[id.replace(/-\d+$/, '')])
    stage.add(block)
    return block
  },
}))

/** The ships of the war, each on the ground that stands for the water. */
const ships = Object.entries(shipModule.ships).map(([id, { name, model }]) => ({
  id, name, model, block: shipModule, stage: Stage3D, catalogGroup: ['Brodovi'],
  create: async stage => {
    await requestModels([model])
    const block = new Ship(model)
    stage.add(block)
    return block
  },
}))

/** The partisan cap on its own, in its common looks or the personal ones of Pop Vlado and Peko. */
const partisanCap = {
  id: 'partizanska-kapa', name: 'Partizanska kapa', block: capModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Predmeti'],
  // a small thing, shown whole with room round it (owner)
  openingZoom: zoomStep,
  looks: capModule.capLooks.map(({ id, name }) => ({ id, name, value: id })),
  create: async(stage, _way, look = 'osnovna') => {
    await requestModels(capModule.models)
    const block = new PartisanCap(look)
    stage.add(block)
    return block
  },
}

/** The worker's cap on its own, in every look of it his variations wear (owner, 2026-12-06). */
const workerCap = {
  id: 'radnicka-kapa', name: 'Radnička kapa', block: workerCapModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Predmeti'],
  // a small thing, shown whole with room round it (owner)
  openingZoom: zoomStep,
  // pixel art first, the default (owner)
  looks: Object.entries(workerCaps).map(([id, { name }]) => ({ id, name, value: id })),
  create: async(stage, _way, look = 'pixel-art') => {
    await requestModels(workerCapModule.models)
    const block = new WorkerCap(look)
    stage.add(block)
    return block
  },
}

/**
 * Other models of guns and grenades the games have, each an item of its own (owner, 2026-12-03); no character holds them.
 * The PS1 MP40 lies on its side, its barrel along +x and its magazine down along +z.
 */
const mp40Ps1 = { file: 'weapon/mp40-ps1/model.glb', scale: 1, barrel: [1, 0, 0], tip: [1, .5, .105] }

/** Tito's other pistol, as measured on its model, at its real length, 216 mm. */
const p38 = { file: 'weapon/walther-p38/model.glb', scale: .216 / 44.52, barrel: [-1, 0, 0], tip: [0, .92, .5] }

/**
 * The guns the games' characters hold, each on its own, at its real length (owner, 2026-12-02), with the real values
 * of its `firearm` of `weaponStatistics` in the Info, its own or the one its model fires by, under its description.
 */
const guns = [
  [weapons.rifleOriginal, 'kar98k', 'Kar98k', undefined, 'kar98k'],
  [weapons.rifle, 'kar98k-lowpoly', 'Kar98k lowpoly', undefined, 'kar98k'],
  [weapons.berthier, 'berthier', 'Berthier'],
  [weapons.mosinNagant, 'mosin-nagant', 'Mosin-Nagant'],
  [weapons.mp40, 'mp40', 'MP40'],
  [mp40Ps1, 'mp40-ps1', 'MP40 PS1', weapons.mp40.hold.length, 'mp40'],
  [weapons.sten, 'sten', 'Sten'],
  [weapons.mg42, 'mg42', 'MG 42'],
  [weapons.mg34, 'mg34', 'MG 34'],
  [weapons.bren, 'bren', 'Bren'],
  [weapons.flameGun, 'bacac-plamena', 'Bacač plamena', undefined, 'flammenwerfer35'],
  // a Luger P08 is 22 cm long
  [weapons.luger, 'luger', 'Luger', .22],
  [weapons.revolver, 'revolver', 'Revolver', .235],
  [p38, 'walther-p38', 'Walther P38', undefined, 'p38'],
  [weapons.c96, 'mauser-c96', 'Mauser C96', .312],
  [weapons.waltherPp, 'walther-pp', 'Walther PP', .17],
].map(([model, id, name, length, firearm = model.firearm]) => ({
  id, name, model, firearm, intro: weaponStatistics[firearm].description, block: weaponPropModule, stage: Stage3D, catalogGroup: ['Oružje'],
  create: async stage => {
    await requestModels([model])
    const block = new WeaponProp(model, length)
    stage.add(block)
    return block
  },
}))

/** The hand grenades the games throw, each on its own. */
const grenades = [
  [grenadeModels.spoon, 'kasikara', 'Kašikara', 'Ručna bomba sa polugom, „kašikom”, koja pri bacanju odleti i pali upaljač.'],
  [grenadeModels.stick, 'bomba-s-drskom', 'Bomba s drškom', 'Nemačka ručna bomba s drvenom drškom, koja se baca dalje od obične.'],
  [grenadeModels.molotov, 'molotovljev-koktel', 'Molotovljev koktel', 'Flaša sa benzinom i fitiljem, kojom pešak pali vozilo.'],
].map(([model, id, name, intro]) => ({
  id, name, model, intro, block: grenadeModule, stage: Stage3D, catalogGroup: ['Oružje'],
  create: async stage => {
    await requestModels([model])
    const block = new GrenadeProp(model)
    stage.add(block)
    return block
  },
}))

/** The bombs and torpedoes taken off the planes that carried them, each on its own (owner). */
const ordnance = [
  // 164 cm long with its tail (Wikipedia, SC250 bomb)
  [{ file: 'weapon/bomb/sc-250/model.glb', size: .408, shouldCenter: true }, 'sc-250', 'SC 250',
    'Nemačka razorna bomba od 250 kg, duga 1,64 m s repom; nosili su je Ju 87, He 111 i drugi nemački bombarderi.'],
  // 45 cm across (navweaps), the model's body made that wide
  [{ file: 'weapon/torpedo/lt-f5b/model.glb', size: .473, shouldCenter: true }, 'lt-f5b', 'Torpedo LT F5b',
    'Nemački vazdušni torpedo prečnika 45 cm; He 111 H-6 nosio je dva pod trupom.'],
].map(([model, id, name, intro]) => ({
  id, name, model, intro, block: grenadeModule, stage: Stage3D, catalogGroup: ['Oružje'],
  create: async stage => {
    await requestModels([model])
    const block = new GrenadeProp(model)
    stage.add(block)
    return block
  },
}))

const firstAid = {
  id: 'prva-pomoc', name: 'Prva pomoć', block: firstAidModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Predmeti'],
  create: async stage => {
    await requestModels(firstAidModule.models)
    const block = new FirstAid()
    stage.add(block)
    return block
  },
}

const capturedPack = {
  id: 'zaplenjeni-ranac', name: 'Zaplenjeni ranac', block: { models: standaloneModels }, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Predmeti'],
  create: async stage => {
    await requestModels(standaloneModels)
    const block = new GameObject({ mesh: loadedModel(packModel) })
    stage.add(block)
    return block
  },
}

export const props = [...camp, church, milutin, ...railway, partisanCap, workerCap, ...guns, ...grenades, ...ordnance, firstAid, capturedPack, sandbags, ...sandbagWalls, ...stoneWalls, ...lineCovers, barricade, ...barriers, wireFence, facadeHouse, ...town, factory, ...debris, ...trees, horse, horseCart, ...refugees, ...ruins, ...reserveRuins, ...spomenici, ...village, ...airfieldProps, ...trains, ...ships, ...guns3d]
