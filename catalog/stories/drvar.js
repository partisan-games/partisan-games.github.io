import Stage3D from '../Stage3D.js'
import Body from '/core/gameplay/bodies/Body.js'
import Parachutist, * as parachutistModule from '/core/gameplay/bodies/characters/Parachutist.js'
import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Transport, * as transportModule from '/core/gameplay/bodies/aircraft/Transport.js'
import ParachutistSprite, { parachutistArt, parachuteCollapseArt, parachutistLandingArt } from '/core3d/actor/soldiers/ParachutistSprite.js'
import CoverSoldierSprite, { coverSoldierArt, coverSoldierViews } from '/core3d/actor/soldiers/CoverSoldierSprite.js'
import TransportSprite, { transportArt } from '/core3d/actor/aircraft/TransportSprite.js'
import { loadPixelArt } from '/core3d/assets/pixelArt.js'
import { requestModels } from '/core3d/assets/models.js'
import Ju52, * as ju52Module from '/core3d/actor/aircraft/Ju52.js'
import { flightInPlace } from './helpers.js'

/** Metres above the floor a paratrooper starts from, high enough to watch him sink for a few seconds. */
const dropHeight = 25
/** The height of the cover the soldier is sent to, in metres; the catalog draws no cover. */
const coverHeight = 1.1

/**
 * Readies `soldier` for his states: he aims and fires at an unseen stand-in that takes his hits and never dies, and
 * each `move` takes him 3 m aside behind cover, the next back into the open.
 */
function drill(stage, soldier) {
  soldier.target = new Body({ health: 1e9 })
  const places = [{ x: soldier.x + 3, z: soldier.z, cover: coverHeight }, { x: soldier.x, z: soldier.z }]
  soldier.goal = places[0]
  stage.controllers.push({ update() {
    if (soldier.state !== 'move' && soldier.x === soldier.goal.x && soldier.z === soldier.goal.z)
      soldier.goal = places[(places.indexOf(soldier.goal) + 1) % places.length]
  } })
}

export const soldiers = [
  {
    id: 'nemacki-padobranac', art: parachutistArt, name: 'Padobranski mitraljezac', block: parachutistModule, stage: Stage3D, dimension: '2d',
    create: async stage => {
      const body = new Parachutist({ y: dropHeight, drift: { x: .6, z: 0 } })
      const [texture, collapseTexture, landingTexture] = await Promise.all([
        loadPixelArt(parachutistArt.picture), loadPixelArt(parachuteCollapseArt.picture), loadPixelArt(parachutistLandingArt.picture),
      ])
      stage.add(body, new ParachutistSprite(body, { texture, collapseTexture, landingTexture }))
      return body
    },
  },
  {
    id: 'nemacki-vojnik-spreda', art: coverSoldierArt, name: 'Padobranski strelac (brkovi)', block: frontSoldierModule, stage: Stage3D, dimension: '2d',
    artViews: coverSoldierViews, looks: [
      { id: 'spreda', name: 'Spreda', value: 'front' },
      { id: 'bocno', name: 'Bočno', value: 'side' },
    ],
    create: async(stage, way, view = 'front') => {
      const art = coverSoldierViews[view]
      const [texture, flashPicture, walkTexture] = await Promise.all([
        loadPixelArt(art.picture), loadPixelArt(art.flash), loadPixelArt(coverSoldierArt.picture),
      ])
      const body = new FrontSoldier({ y: frontSoldierModule.frontSoldier.size.height / 2, firearm: art.firearm })
      drill(stage, body)
      stage.add(body, new CoverSoldierSprite(body, { texture, flashPicture, walkTexture, art, camera: stage.camera }))
      return body
    },
  },
]

const { ju52Model, ju52LowpolyModel } = ju52Module
const ju52Camouflage = {
  ...ju52Model,
  // Engine details retain their embedded atlas; this map covers the opaque airframe.
  materials: { 'aileron1#base.mtl.001': { map: 'aircraft/ju52/drvar/corrugated.webp', pixelated: true } },
}

export const aircraft3d = [
  {
    // a transport, compared with the bombers of its size
    id: 'junkers-ju-52-model', name: 'Junkers Ju 52', block: ju52Module, stage: Stage3D,
    looks: [
      { id: 'drvar-1944', name: 'Drvar', value: ju52Camouflage },
      { id: 'original', name: 'Osnovna', value: ju52Model },
    ],
    create: async(stage, way, model = ju52Camouflage) => {
      await requestModels([model])
      const body = new Transport({ y: 20, initial: 'idle' })
      stage.add(body, new Ju52(body, model))
      flightInPlace(stage, body)
      return body
    },
  },
  {
    id: 'junkers-ju-52-lowpoly', name: 'Junkers Ju 52 lowpoly',
    model: ju52LowpolyModel, block: { models: [ju52LowpolyModel] }, stage: Stage3D,
    create: (stage, way) => aircraft3d[0].create(stage, way, ju52LowpolyModel),
  },
]

export const aircraft = [
  {
    id: 'junkers-ju-52', name: 'Junkers Ju 52', block: transportModule, stage: Stage3D, dimension: '2d',
    create: async stage => {
      const body = new Transport({ x: -40, y: 20, initial: 'idle' })
      flightInPlace(stage, body)
      stage.add(body, new TransportSprite(body, { texture: await loadPixelArt(transportArt.picture), camera: stage.camera }))
      return body
    },
  },
]
