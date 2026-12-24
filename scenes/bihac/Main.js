import { keys, attackLabels } from '/core/io/keys.js'
import Scene3D from '/core/Scene3D.js'
import { LinearFilter, LinearMipmapLinearFilter } from 'three'
import { createSun } from '/core3d/light.js'
import { description as resistanceFighter, models as resistanceFighterModels } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { thirdPersonControls } from '/ui/Controls.js'
import Maze from '/core3d/mazes/Maze.js'
import { truePrims } from '/core3d/mazes/algorithms.js'
import { createFloor } from '/core3d/ground.js'
import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import { dressedAs, faceSequence } from '/core3d/actor/looks/lookBook.js'
import { description as partisanAim } from '/core3d/actor/derived/ww2/PartisanAim.js'
import { danica, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { inFigureLook, inLook } from '/core3d/actor/derived/ww2/partisanFigure.js'
import { description as worker } from '/core3d/actor/derived/ww2/Worker.js'
import { commander } from '/core3d/actor/derived/ww2/Tito.js'
import { models as capModels } from '/core3d/actor/derived/ww2/PartisanCap.js'
import withClips, { modelsOf } from '/core3d/actor/characters/withClips.js'
import { poseClips } from '/core3d/actor/characters/poses.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import leadCharacter from '/core3d/actor/characters/leadCharacter.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import { icons } from '/core/io/icons.js'
import { uiTexts } from '/ui/texts.js'
import { texts } from '/scenes/texts.js'
import Errands, { errandOrder } from './errands.js'
import Dialogue from './Dialogue.js'
import createHall from './hall.js'
import { signpost } from './boards.js'

const text = texts.bihac

const cellSize = 10
const rows = 6

const slogans = [
  `SMRT FAŠIZMU, 
  SLOBODA NARODU!`,
  `СМРТ ФАШИЗМУ, 
  СЛОБОДА НАРОДУ!`,
  `SMRT NARODNIM IZDAJICAMA
  USTAŠAMA I ČETNICIMA`,
  'ŽIVIO DRUG TITO',
  'ŽIVELA NARODNA VOJSKA!',
  'ЖИВИЛА НАРОДНА ВОЈСКА!',
  'UNIŠTIMO FAŠIZAM!',
  `15. SEPTEMBAR
  JE ZADNJI ROK!`,
  `NAROD ĆE SVOJU SLOBODU
  PISATI SAM!`,
  'NI ZRNO ŽITA OKUPATORU!',
  'ЖИВЕЛА НАРОДНА ВЛАСТ!',
  'KOMUNIZAM ĆE POBIJEDITI',
  'КОМУНИЗАМ ЋЕ ПОБИЈЕДИТИ',
  'SMRT OKUPATORU I IZDAJICAMA!',
  'ZGRABIMO ORUŽJE SVI!',
  'CRVENA ARMIJA DOLAZI!',
  'ЦРВЕНА АРМИЈА ДОЛАЗИ!',
  'U BORBU PROTIV OKUPATORA!',
  'SVI U PARTIZANE!',
  'СВИ У ПАРТИЗАНЕ!',
  `SVI NA FRONT
  SVE ZA FRONT!`,
  `ZAR TI JOŠ NE ZNAŠ
  ČITATI?`,
  `ЗАР ТИ ЈОШ НЕ ЗНАШ
  ЧИТАТИ?`,
  `ŽIVILA KOMUNISTIČKA 
  PARTIJA JUGOSLAVIJE`,
  'ŽIVIO DRUG STARI',
]

const posters = [
  '15_rujan_zadnji_rok.webp', 'iz_naroda_hlapcev.webp', 'kultura_fasizma.webp', 'ni_zrno_zita_okupatoru.webp', 'omladina_jugoslavije.webp', 'partizanka.webp', 'petokolonas_vreba.webp', 'smrt_fasizmu_sloboda_narodu.webp', 'svi_na_front.webp', 'svi_u_NOVJ.webp', 'tko bude uhvacen da pljacka.jpg', 'zar_ti_jos_ne_znas_citati.webp', 'zgrabimo_za_orozje_vsi.webp', 'zivio_27_mart.webp'
]

const textures = ['ruin-01.webp', 'ruin-02.webp', 'ruin-03.webp', 'ruin-04.webp', 'ruin-back.webp', 'warehouse.webp']

/** `description` that can also sit, as the delegates in the hall do. */
const canSit = description => ({ ...description, animDict: { ...description.animDict, sit: poseClips.sit },
  model: { ...description.model, animDict: { ...description.model.animDict, sit: poseClips.sit } } })
/** `description` sitting at rest, its model the same, so it loads once with the comrades who walk. */
const seated = description => ({ ...description, animDict: { ...description.animDict, idle: description.animDict.sit } })

/**
 * The comrades, who stand and wander the streets or sit in the hall, and the women among them, three of the ten in the
 * streets: Koča and the worker the player is for the men, Danica for the women (owner, 2026-12-19).
 */
const comrades = [dressedAs(partisan, 'koca'), dressedAs(partisanAim, 'koca'), dressedAs(worker, 'worker', 'smedja'),
  dressedAs(worker, 'worker', 'teget')].map(description =>
  withClips(canSit(description), ['idle', 'walk', 'run', 'sit']))
const nextWoman = faceSequence()
const inBrown = inLook(danica, 'braon-pantalone').description
const womenComrades = ['braon-pantalone', 'braon-pantalone', 'braon-pantalone']
  .map(id => withClips(inFigureLook(danica, nextWoman('danica', id)).description, ['idle', 'walk', 'run']))
const comradeLooks = [['koca'], ['koca'], ['worker', 'smedja'], ['worker', 'teget']]
/** `count` men of the comrades, each of the four in turn, so none comes twice before all have come. */
export function menComrades(count, next = faceSequence()) {
  return Array.from({ length: count }, (_, k) => {
    const index = k % comrades.length
    return { ...comrades[index], dress: next(...comradeLooks[index]).dress }
  })
}

/**
 * The people the player asks, each by his errand, at a cell of the maze (its row and column in the tilemap): the
 * sentry beside the start, the others far apart, the committee and the Supreme Staff with a signpost (owner).
 */
export const errandPeople = {
  guard: { description: withClips(inBrown, ['idle']), tile: [1, 1], aside: 3 },
  committee: { description: withClips(dressedAs(worker, 'worker', 'zelenkasti', { face: 'brka' }), ['idle']), tile: [11, 1], sign: text.signs.committee },
  teacher: { description: withClips(inBrown, ['idle']), tile: [1, 11] },
  courier: { description: comrades[2], tile: [5, 5] },
  tito: { description: withClips(dressedAs(commander, 'tito', 'komandant'), ['idle']), tile: [7, 9], sign: text.signs.tito },
}

/** Tito, the last the player is sent to, far in the city: he loads after the start. */
const lastErrand = errandOrder.at(-1)

export default class LiberatedCityScene extends Scene3D {
  constructor() {
    super({ controlKeys: { ...thirdPersonControls, [keys.jump.label]: '', [attackLabels.Space]: uiTexts.controls.shoot },
      reportText: text.report, goal: text.goal })
  }

  takeReplayAssets() {
    return this.takeReplayMeshes({ floor: this.floor, art: this.hall.art }, [this.floor, ...this.hall.art.meshes])
  }

  async init(retained) {
    const people = Object.entries(errandPeople).filter(([who]) => who !== lastErrand).map(([, { description }]) => description)
    await requestModels([...resistanceFighterModels, ...modelsOf([...comrades, ...womenComrades, ...people]),
      ...wornModels([danica]), ...capModels])
    if (!this.session.active) return
    const floor = this.floor = retained?.floor ?? createFloor({ file: 'terrain/ground.webp' })
    floor.material.map.magFilter = LinearFilter
    floor.material.map.minFilter = LinearMipmapLinearFilter
    floor.material.map.anisotropy = 4
    this.addMesh(floor)
    const sun = createSun({ pos: [50, 100, 50], intensity: 2.8 })
    // At this distance the point light's six shadow passes change no visible pixels.
    sun.children.find(light => light.isPointLight).castShadow = false
    this.addMesh(sun)

    const maze = new Maze({ rows, columns: rows, algorithm: truePrims, cellSize })
    const city = maze.toGraffitiCity({ maxHeight: cellSize * .5, posters, slogans, postersPath: 'posters/partisan/', textures,
      facadeDistance: 3 * cellSize, graffitiBgTexture: 'pixel-art/terrain/concrete.webp' })
    this.addMesh(city)

    // the hall stands past the way out of the maze, its door where the way leaves it
    const exit = maze.exitPosition
    this.hall = createHall({ x: exit.x, z: exit.z + cellSize / 2 }, retained?.art)
    this.addMesh(this.hall.group)
    await this.hall.ready
    if (this.ui.ended) return
    this.solids = [city, ...this.hall.solids]

    const coords = maze.getEmptyCoords(true, cellSize - 1)

    const world = worldQueries(this.solids)
    // the fighter starts in the first corridor, facing the middle of the city; he does not crouch, which the city
    // needs not and a touch screen has no button for (owner)
    this.fighter = leadCharacter(this, dressedAs(resistanceFighter, 'worker'), { ...maze.tilePosition(1, 1), ...world, crouch: null,
      input: { buttonDict: { attack: icons.shoot } }, view: { distance: 1.5 } }).body
    this.fighter.face({ x: 0, z: 0 })

    this.errands = new Errands()
    this.dialogue = new Dialogue(text.dialogue)
    this.session.scope.add(() => this.dialogue.end())
    this.tilePosition = (row, column) => maze.tilePosition(row, column)
    this.streets = world
    for (const { tile, sign } of Object.values(errandPeople)) if (sign) {
      const place = maze.tilePosition(...tile)
      const board = signpost(sign)
      board.position.set(place.x + 2, 0, place.z - 2)
      this.addMesh(board)
    }
    this.people = errandOrder.filter(who => who !== lastErrand).map(who => this.placePerson(who))
    this.lastComing = null
    // the player who comes up to the closed door is told so
    this.door = { who: 'door', body: { x: exit.x, z: exit.z + cellSize / 2 } }

    // ten comrades wander the streets, the women first
    const nextComradeFace = faceSequence()
    const men = menComrades(10 - womenComrades.length, nextComradeFace)
    for (let i = 0; i < 10; i++) {
      const { x, z } = coords.pop()
      const comrade = makeCharacter(womenComrades[i] ?? men[i - womenComrades.length], { x, z, ...world })
      this.controllers.push(new CharacterAI(comrade.body, { way: 'wander' }))
      this.add(comrade.body, comrade.model)
    }

    // the delegates on the benches and the presidium at its table
    const seats = [...this.hall.delegates, ...this.hall.presidium]
    const sitting = menComrades(seats.length, nextComradeFace).map(seated)
    this.hallActors = []
    for (const [i, { x, z, faces }] of seats.entries()) {
      const { body, model } = makeCharacter(sitting[i], { x, z, ...world })
      body.face(faces)
      // The opaque hall and closed door hide them until the player is sent inside.
      model.mesh.visible = false
      this.hallActors.push(model.mesh)
      this.add(body, model)
    }
  }

  /** One of `errandPeople`, `who`, at his place, facing the middle of the city. */
  placePerson(who) {
    const { description, tile, aside = 0 } = errandPeople[who]
    const place = this.tilePosition(...tile)
    const { body, model } = makeCharacter(description, { x: place.x + aside, z: place.z + aside, ...this.streets })
    body.face({ x: 0, z: 0 })
    this.add(body, model)
    return { who, body }
  }

  start() {
    super.start()
    // the last one the player is sent to loads once the game has begun, and stands at his place when he has (owner)
    this.lastComing ??= requestModels(modelsOf([errandPeople[lastErrand].description])).then(() => {
      if (this.session.active && !this.ui.ended) this.people.push(this.placePerson(lastErrand))
    }, () => {
      this.lastComing = null
    })
  }

  update(dt, t) {
    if (this.dialogue?.open) return
    super.update(dt, t)
    this.talk()
    if (this.errands.hallOpen && this.hall.inside(this.fighter)) this.victory(text.victory)
  }

  /**
   * The one the player has just come up to speaks: each of the people his line, or that he is busy, and the hall's
   * door that it is closed until Tito has sent him there, when it opens.
   */
  talk() {
    if (this.dialogue.open || this.ui.screen || this.ui.outro) return
    const { errands, hall } = this
    const near = errands.arrive(errands.hallOpen ? this.people : [...this.people, this.door], this.fighter)
    if (!near) return
    if (near === this.door) {
      this.dialogue.show(text.closed)
      return
    }

    near.body.face(this.fighter)
    const said = errands.meet(near.who)
    this.dialogue.show(text.lines[said])
    if (errands.hallOpen && this.solids.includes(hall.door)) this.openDoor()
  }

  /** The hall's door is gone: the player may walk in. */
  openDoor() {
    const { door } = this.hall
    this.solids.splice(this.solids.indexOf(door), 1)
    door.visible = false
    for (const mesh of this.hallActors) mesh.visible = true
  }
}
