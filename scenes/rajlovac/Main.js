import Scene3D from '/core/Scene3D.js'
import { Fog, MathUtils } from 'three'
import { createHillyTerrain, createFloor } from '/core3d/ground.js'
import { createMoon } from '/core3d/light.js'
import { createTexture, sample, getEmptyCoords } from '/core3d/helpers.js'
import { fpsControls } from '/ui/Controls.js'
import { createAirport } from '/core3d/city.js'
import { loadModel } from '/core3d/loaders.js'
import { aircraft as aircraftModels } from '/core3d/aircraft/derived/ww2Aircraft.js'
import { description as tank, models as tankModels } from '/core3d/actor/derived/Tank.js'
import { description as germanMachineGunner } from '/core3d/actor/derived/ww2/GermanMachineGunner.js'
import { description as ssSoldier } from '/core3d/actor/derived/ww2/SSSoldier.js'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { ssGunnerDresses } from '/core3d/actor/derived/ww2/ssGunnerLook.js'
import { ssRiflemanDresses } from '/core3d/actor/derived/ww2/ssRiflemanLook.js'
import { description as naziOfficer } from '/core3d/actor/derived/ww2/NaziOfficer.js'
import { description as germanSoldier, dressesOfRiflemen } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import withClips, { guardClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import { createPlayerBox } from '/core3d/geometry/index.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import Tower, { airfieldTower } from '/core/gameplay/bodies/buildings/Tower.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import CharacterModel, { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import { towerModel } from '/core3d/actor/buildings/buildingModels.js'
import airfieldMarkings from './airfieldMarkings.js'
import { texts } from '/scenes/texts.js'
import { toughness } from '/core/gameplay/durability.js'

const text = texts.rajlovac

const mapSize = 200
const parkedAircraft = {
  do17: { model: aircraftModels['do-17'].description.model, origin: .5 },
  ju87: { model: aircraftModels['ju-87-2'].description.model, origin: .5 },
  storch: { model: aircraftModels.storch.description.model, origin: .5 },
}

async function airfieldValley() {
  const ground = await createHillyTerrain({ size: 1300, segments: 96,
    factorX: 1.7, factorZ: 2.3, factorY: 43, aboveSea: 1,
    terrainColors: [0xa7ab86, 0x999f7c, 0x7b8d77, 0x79877a] })
  const { position } = ground.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const distance = Math.hypot(position.getX(i), position.getZ(i))
    position.setY(i, position.getY(i) * MathUtils.smoothstep(distance, 165, 380) - .1)
  }
  ground.geometry.computeVertexNormals()
  ground.material.map = createTexture({ file: 'terrain/suva-trava.jpg', repeat: 140 })
  return ground
}

/** The guards of the airfield, who only patrol and fire. */
const guards = [germanMachineGunner, ssSoldier, naziOfficer, germanSoldier].map(description => withClips(description, guardClips))

export default class FpsAirportScene extends Scene3D {
  constructor() {
    super({
      usePointerLock: true,
      canvasBackground: 'linear-gradient(#779db6, #ced9d6 58%, #d3d7c9)',
      controlKeys: fpsControls,
      intro: text.intro,
      reportText: text.report,
    })
  }

  async init() {
    const aircraftToLoad = Object.values(parkedAircraft).map(({ model }) => model)
    await requestModels([...aircraftToLoad, towerModel, ...tankModels, ...modelsOf(guards)])
    this.scene.fog = new Fog(0xc5d1d0, 145, 540)
    const ground = await airfieldValley()
    const floor = createFloor({ size: mapSize, file: 'terrain/asphalt.jpg' })
    this.solids = []

    const coords = getEmptyCoords({ mapSize: mapSize * .5 })
    // the player's targets: the parked planes, the towers and the soldiers
    this.enemies = []
    const playerSolids = []
    this.player = new Character({ x: 100, size: { length: .4, height: 1.78, width: .4 }, gun: firearmOf('mauserM24'), jumping: 'fly',
      strikeHeight: .82, targets: this.enemies, ...worldQueries(playerSolids) })
    this.player.face({ x: 78, z: 48 })
    this.controllers.push(new CharacterKeys(this.player, new Input(inputLayouts.firstPerson)),
      new MouseLook(this.player), new TouchLook(this.player))
    const playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }), attackSound: 'rifle.mp3' })
    this.audioPlayer = () => playerModel
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera }))

    // The German report's generic "Ju" and courier types use available model approximations.
    const toughnessOf = { do17: 'bomber', ju87: 'diveBomber', storch: 'lightPlane' }
    const park = (kind, x, z) => {
      const { model, origin } = parkedAircraft[kind]
      const mesh = loadedModel(model), size = modelSize(mesh)
      const body = new Building({ kind: 'aircraft', ...toughness(toughnessOf[kind]), size, x, z, y: size.height / 2 })
      this.add(body, new BuildingModel(body, { mesh, origin, smokyChance: .5 }))
      this.enemies.push(body)
      return body
    }
    this.aircraft = [
      ...Array.from({ length: 6 }, (_, i) => park('do17', -45 + i * 18, -75)),
      ...Array.from({ length: 6 }, (_, i) => park('do17', -45 + i * 18, -55)),
      ...Array.from({ length: 3 }, (_, i) => park('ju87', -18 + i * 18, -35)),
      ...Array.from({ length: 2 }, (_, i) => park('storch', -9 + i * 18, 45)),
    ]

    ;[[-75, -75], [-75, 75], [75, -75], [75, 75]].forEach(([x, z]) => {
      const mesh = loadedModel(towerModel), size = modelSize(mesh)
      const body = new Tower({ clock: this.session.clock, targets: [this.player], gun: airfieldTower, size, x, z, y: size.height / 2 })
      this.add(body, new BuildingModel(body, { mesh }))
      this.enemies.push(body)
    })

    const airport = createAirport()
    airport.translateX(75)
    airport.rotateY(Math.PI * .5)

    const airport2 = airport.clone()
    airport2.translateX(25)

    const bunker = await loadModel({ file: 'building/bunker.fbx', size: 3, texture: 'terrain/concrete.jpg' })
    bunker.position.set(75, 0, 25)

    this.solids.push(airport, airport2, bunker)
    playerSolids.push(...this.solids)
    const world = worldQueries(this.solids)
    const half = mapSize / 2
    const bounds = { min: { x: -half, z: -half }, max: { x: half, z: half } }

    const [gunner, rifleman, , german] = guards
    const faced = facesInTurn(new Map([[rifleman, ssRiflemanDresses], [gunner, ssGunnerDresses], [german, dressesOfRiflemen]]))
    for (let i = 0; i < 10; i++) {
      const { x, z } = coords.pop()
      const { body, model } = makeCharacter(faced(sample(guards)),
        { x, z, bounds, targets: [this.player], ...world })
      this.controllers.push(new CharacterAI(body, { target: this.player, way: 'wander', sees: world.sees }))
      this.add(body, model)
      this.enemies.push(body)
    }

    // a tank patrols the airfield, turning back every 30 m
    const patrol = makeCharacter(tank, { bounds, ...world })
    this.controllers.push(new CharacterAI(patrol.body, { way: 'patrol', patrolDistance: 30 }))
    this.add(patrol.body, patrol.model)

    this.addMesh(ground, floor, airfieldMarkings(mapSize, this.aircraft), createMoon(), airport, airport2, bunker)
  }

  sceneUI() {
    const destroyed = this.aircraft.filter(plane => plane.dead)
    const left = this.aircraft.length - destroyed.length
    return this.ui.scoreUI('Score', destroyed.length, 'Enemy left', left)
  }

  update(dt) {
    super.update(dt)
    if (!document.pointerLockElement) return

    const destroyed = this.aircraft.filter(plane => plane.dead)

    if (this.player.dead)
      this.lose(text.defeat)

    if (destroyed.length === this.aircraft.length)
      this.victory(text.victory)
  }
}
