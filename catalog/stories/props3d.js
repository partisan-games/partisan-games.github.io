import { gameTitles } from '/games.js'
import * as THREE from 'three'
import Stage3D from '../Stage3D.js'
import * as campModule from '/core3d/actor/buildings/CampProp.js'
import Church, * as churchModule from '/core3d/actor/buildings/Church.js'
import DrvarProp, * as drvarModule from '/core3d/actor/buildings/DrvarProp.js'
import FacadeHouse, * as facadeModule from '/core3d/actor/buildings/FacadeHouse.js'
import Milutin, * as monumentModule from '/core3d/actor/buildings/Milutin.js'
import { requestModels } from '/core3d/assets/models.js'
import { loadModel } from '/core3d/loaders.js'
import Sandbags, * as sandbagsModule from '/core3d/actor/buildings/Sandbags.js'
import Barricade, * as barricadeModule from '/core3d/actor/buildings/Barricade.js'
import WireFence, * as wireModule from '/core3d/actor/buildings/WireFence.js'
import ConcreteBlock, * as concreteModule from '/core3d/actor/buildings/ConcreteBlock.js'
import SandbagWall, * as sandbagWallModule from '/core3d/actor/buildings/SandbagWall.js'
import TownHouse, * as townHouseModule from '/core3d/actor/buildings/TownHouse.js'
import WarDebris, { hasTruckWreck, TruckDebris } from '/core3d/actor/buildings/WarDebris.js'
import * as warDebrisModule from '/core3d/actor/buildings/WarDebris.js'
import Tree, * as treeModule from '/core3d/actor/nature/Tree.js'
import Train, * as trainModule from '/core3d/actor/derived/Train.js'

/** The props of a camp, each with its group by what it is, so any game can take the same one. */
const camp = [
  ['sklop', 'Logor', 'Sklopovi'],
  ['storehouse', 'Zidana zgrada', 'Zgrade'],
  ['watchtower', 'Stražarska kula', 'Zgrade'],
  ['fence-straight', 'Žičana ograda', 'Ograde i kapije'],
  ['fence-corner', 'Ugao ograde', 'Ograde i kapije'],
  ['fence-terminal', 'Stub ograde', 'Ograde i kapije'],
  ['gate', 'Kapija', 'Ograde i kapije'],
  ['timber-screen', 'Drveni zaklon', 'Zakloni'],
].map(([kind, name, group]) => ({
  id: kind, name, game: gameTitles('crveni-krst'), block: campModule, stage: Stage3D,
  catalogGroup: ['Scenografija', group],
  create: async stage => {
    const block = kind === 'sklop' ? await campModule.createCampStudy() : await campModule.createCampProp(kind)
    stage.add(block)
    return block
  },
}))

const church = {
  id: 'drvar-crkva', name: 'Crkva', game: gameTitles('drvar'), block: churchModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zgrade'],
  create: async stage => {
    await requestModels(churchModule.models)
    const block = new Church()
    stage.add(block)
    return block
  },
}

const milutin = {
  id: 'kraljevo-milutin', name: 'Spomenik ratnicima', game: gameTitles('3d-tank'), block: monumentModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zgrade'],
  create: async stage => {
    await requestModels(monumentModule.models)
    const block = new Milutin()
    stage.add(block)
    return block
  },
}

const sandbags = {
  id: 'sandbags', name: 'Džakovi peska', game: gameTitles('crveni-krst'), block: sandbagsModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(sandbagsModule.models)
    const block = new Sandbags()
    stage.add(block)
    return block
  },
}

const barricade = {
  id: 'barikada-dzakovi', name: 'Barikada džakova', game: gameTitles('3d-tank'), block: barricadeModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(barricadeModule.models)
    const block = new Barricade()
    stage.add(block)
    return block
  },
}

const wireFence = {
  id: 'bodljikava-zica', name: 'Bodljikava žica', game: gameTitles('3d-tank'), block: wireModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(wireModule.models)
    const block = new WireFence()
    stage.add(block)
    return block
  },
}

const sandbagWall = {
  id: 'zid-od-dzakova-rov', name: 'Zid džakova', game: gameTitles('3d-tank'), block: sandbagWallModule,
  stage: Stage3D, catalogGroup: ['Scenografija', 'Zakloni'],
  create: async stage => {
    await requestModels(sandbagWallModule.models)
    const block = new SandbagWall()
    stage.add(block)
    return block
  },
}

const concreteWall = {
  id: 'zid-od-betonskih-blokova', name: 'Betonski zid', game: gameTitles('3d-tank'), block: concreteModule,
  stage: Stage3D, catalogGroup: ['Scenografija', 'Zakloni'],
  create: stage => {
    const material = concreteModule.concreteMaterial()
    const mesh = new THREE.Group()
    for (const { x, y } of concreteModule.wallCourses(4, 3)) {
      const block = new ConcreteBlock(material).mesh
      block.position.set(x, y, 0)
      mesh.add(block)
    }
    const wall = { mesh }
    stage.add(wall)
    return wall
  },
}

const facadeHouse = {
  id: 'kuca-sa-fasadom', name: 'Kuća (fasada)', game: gameTitles('3d-tank'), block: facadeModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Kuće grada'], lookLabel: 'Fasada',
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
const town = Object.entries(townHouseModule.townHouses).map(([kind, { name }]) => ({
  id: `grad-${kind}`, name, game: gameTitles('drvar'), block: townHouseModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Kuće grada'],
  create: async stage => {
    await requestModels([townHouseModule.modelOf(kind)])
    const block = new TownHouse(kind)
    stage.add(block)
    return block
  },
}))

/** What the war leaves on the ground, each alone. */
const debris = Object.entries(warDebrisModule.warDebris).map(([kind, { name, model, game = 'Raid on Drvar (u izradi)' }]) => ({
  id: `rat-${kind}`, name, game, block: warDebrisModule, stage: Stage3D,
  catalogGroup: model.file.startsWith('vehicle/') ? ['Vozila'] : ['Scenografija', 'Tragovi rata'],
  create: async stage => {
    await requestModels([model])
    const block = hasTruckWreck(kind) ? new TruckDebris(kind) : new WarDebris(kind)
    stage.add(block)
    return block
  },
}))

/** The trees of the countryside, each alone. */
const trees = Object.entries(treeModule.trees).map(([kind, { name, model }]) => ({
  id: `drvo-${kind}`, name, game: kind === 'linden' || treeModule.willows.includes(kind) ? 'Siege of Kraljevo' : 'Raid on Drvar (u izradi)', block: treeModule,
  stage: Stage3D,
  catalogGroup: ['Scenografija', 'Drveće'],
  create: async stage => {
    await requestModels([model])
    const block = new Tree(kind)
    stage.add(block)
    return block
  },
}))

const ruins = Object.entries(drvarModule.drvarProps).map(([kind, { name, model }]) => ({
  id: `drvar-${kind}`, name, game: gameTitles('drvar'), block: drvarModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Tragovi rata'],
  create: async stage => {
    await requestModels([model])
    const block = new DrvarProp(kind)
    stage.add(block)
    return block
  },
}))

/** A freight train, and each of its cars alone, as Operation Ratweek's trains are made of them. */
const trains = [
  { id: 'teretni-voz', name: 'Teretni voz', cars: undefined },
  ...Object.entries(trainModule.railwayCars).map(([kind, { name }]) => ({ id: `vagon-${kind}`, name, cars: [kind] })),
].map(({ id, name, cars }) => ({
  id, name, game: gameTitles('ratweek'), block: trainModule, stage: Stage3D, catalogGroup: ['Vozila', 'Vozovi'],
  create: async stage => {
    await requestModels(trainModule.models)
    const block = new Train(cars)
    stage.add(block)
    return block
  },
}))

export const props = [...camp, church, milutin, sandbags, barricade, wireFence, sandbagWall, concreteWall, facadeHouse, ...town, {
  id: 'sud-kraljevo', name: 'Sud u Kraljevu', game: 'Katalog', block: townHouseModule, stage: Stage3D,
  catalogGroup: ['Scenografija', 'Kuće grada'],
  create: async stage => {
    const block = { mesh: await loadModel({ file: 'building/town/kraljevo-court/kraljevo-court.obj',
      mtl: 'building/town/kraljevo-court/kraljevo-court.mtl', size: 10, fitVisible: true, receiveShadow: true }) }
    stage.add(block)
    return block
  },
}, ...debris, ...trees, ...ruins, ...trains]
