import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { dirLight, hemLight } from '/core3d/light.js'
import { morning } from '/core3d/morning.js'
import limitVisibility from '/core3d/visibility.js'
import { assets, isTouchScreen } from '/config.js'
import { getHeightData } from '/core3d/terrain/heightmap.js'
import { Smoke } from '/core3d/Particles.js'
import { createFirTree } from '/core3d/geometry/trees.js'
import { plantedFirs, trees, woodFir } from '/core3d/actor/nature/Tree.js'
import { bodyBox } from '/core3d/helpers.js'
import { createCrate, createPlayerBox } from '/core3d/geometry/index.js'
import { salute } from '/core3d/actor/characters/salute.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import Train, { modelsOf as trainModelsOf } from '/core3d/actor/derived/Train.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import withClips, { modelsOf } from '/core3d/actor/characters/withClips.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { learnClip, requestClip } from '/core3d/actor/characters/laterClips.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import dressSutjeska from '/core3d/actor/derived/ww2/sutjeskaLook.js'
import dressNikoletina from '/core3d/actor/derived/ww2/nikoletinaLook.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as partisanLowpoly } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { description as sovietPartisan } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { resistanceFighterModel, variants, workerFace } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { prisonerFaces } from '/core3d/actor/derived/ww2/Prisoner.js'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { danica, jela, mira, wornModels, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import TownHouse, { modelOf as houseModel } from '/core3d/actor/buildings/TownHouse.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { texts } from '/scenes/texts.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { attackLabels } from '/core/io/keys.js'
import { uiTexts } from '/ui/texts.js'
import { currentStyleClasses } from '/ui/styles.js'
import { readSetting, saveSetting } from '/ui/settings.js'
import { icons } from '/core/io/icons.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import CoverFighter, { machineGunNest } from '/core/gameplay/controllers/CoverFighter.js'
import Defender from '/core/gameplay/controllers/Defender.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { rayBoxEntry } from '/core/collision/ray.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import CoverSoldierModel from '/core3d/actor/soldiers/CoverSoldierModel.js'
import makeBomber from '/core3d/actor/soldiers/Bomber.js'
import makeMiner from '/core3d/actor/soldiers/Miner.js'
import { bombers, germanDressOf, models as enemyModels, modelsOf as enemyModelsOf, soldiers } from './enemies.js'
import LineCover, { lineCovers, models as coverModels } from '/core3d/actor/buildings/LineCover.js'
import Rural, { rurals } from '/core3d/actor/buildings/Rural.js'
import { narrowTrackModel } from '/core3d/actor/buildings/Railway.js'
import { hits } from '/core/gameplay/durability.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import { gunnerEye } from '/core3d/actor/flak/FlakView.js'
import flakGunner, { feetFor, flakSeat } from '/core3d/actor/flak/FlakGunner.js'
import Impacts from './Impacts.js'
import EnemyMarks from './EnemyMarks.js'
import { airAttack } from './AirAttack.js'
import TrainSounds, { trainSounds } from './TrainSounds.js'
import Sound from '/core/io/audio/SoundSource.js'
import StrafedTarget from '/core/gameplay/bodies/aircraft/StrafedTarget.js'
import makeInterceptor from '/core3d/actor/aircraft/makeInterceptor.js'
import { creekAt, cutAt, defence, gradeAt, liftAt, menOf, nextSpeed, slopeAt, stretchAt, trackHeight } from './defence.js'
import forestFloor, { surfaceTexture } from './groundMaterial.js'

const messages = texts.ostrelj
/** Where the fight begins, metres down the line, given in the address as `?at=` to try a part of it. */
const startAt = Number(new URLSearchParams(location.search).get('at')) || 0
/** A `Box3` as a block that a round may enter. */
const blockOf = ({ min, max }) => ({ x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2,
  size: { length: max.x - min.x, height: max.y - min.y, width: max.z - min.z } })
const flak = 'flakvierling-38'
/** Where the train stands at the station, at z 0, as `Train` builds it; down the line z falls as it travels. */
const home = 0
/** The z of the line `travel` metres down it, and how far down the line `z` is. */
export const lineZ = travel => home - travel
const travelOf = z => home - z

/**
 * `body` as seen in other coordinates, which `matrix` turns its own into as it moves: where it is, its box, whether it
 * lives and is exposed, and the hits it takes, as a rider in the world or an enemy from the train.
 */
const seenThrough = (body, matrix) => {
  const at = () => new THREE.Vector3(body.x, body.y, body.z).applyMatrix4(matrix)
  return {
    get x() {
      return at().x
    },
    get y() {
      return at().y
    },
    get z() {
      return at().z
    },
    get size() {
      return body.size
    },
    get alive() {
      return body.alive
    },
    get dead() {
      return body.dead
    },
    get exposed() {
      return body.exposed
    },
    takeHit: (damage, source) => body.takeHit(damage, source),
  }
}

/**
 * Partisan Railway: a train of fighters leaves the forest station of Oštrelj for the front on a day of 1942, past the
 * Supreme Staff's wagons on the siding (owner, 2026-12-01), and the player defends it on its way from the
 * anti-aircraft gun on its last flat wagon, through the stretches of `defence`. The main line runs along z, the train
 * leading towards -z, so it has travelled as many metres as it is short of its home; distances are in metres and
 * chosen for the picture.
 */
export const ostrelj = {
  // the flat wagons of the fighters right behind the locomotive (owner)
  train: ['narrow-locomotive', 'narrow-flatcar', 'narrow-flatcar', 'narrow-boxcar', 'narrow-boxcar'],
  // the Supreme Staff's wagons stand on the siding, `x` from the main line, from `z`
  staff: { x: 4.5, z: -8.5, cars: ['narrow-boxcar', 'narrow-boxcar'] },
  // the 760 mm track, laid from `from` to `to` along z
  track: { from: -1600, to: 60 },
  // the stony clearing of the station, `half` metres either side of the line, from `from` to `to`; firs beyond it
  clearing: { half: 14, from: -40, to: 26 },
  // the land, `width` metres across the line, its points `cell` metres apart, drawn in squares of `piece` metres
  land: { width: 400, cell: 4, piece: 50 },
  // the firs leave a strip of `aside[0]` either side of the line for the camera and cover the mountainsides out to
  // `aside[1]`, `perMetre` of the line in the forest and the share of that in each other stretch, as `thinned`; they
  // are drawn in squares of `piece` metres. The felled one, a shared fir lying down, is `slim` of its girth
  firs: { perMetre: 3.3, aside: [15, 165], from: -1600, to: 70, apart: 3.5, slim: .45, piece: 60,
    thinned: { forest: 1, plateau: .15, cut: .5, hamlet: .2 } },
  // the wooded mountains round the valley, as in Klekovača and Grmeč (owner, 2026-12-01): a heightmap of the country's
  // own relief, each pixel `cell` metres and its brightest `height` metres high, laid with its middle at `z`; the
  // valley floor stays level and the mountains rise out of it from `left` metres to the line's left (-x) and from
  // `right` to its right, at full height `rise` metres farther on
  relief: { file: 'yu-crop.png', cell: 2.6, height: 75, z: -130, left: 20, right: 30, rise: 55 },
  // the train leaves once the last fighter is aboard and the camera has seen the station off, `wait` seconds after
  // the one or the other
  ride: { wait: 1.5 },
  visibility: { metres: 170, clear: 60, color: morning.haze },
  // the camera is the eyes of a fighter late for the train (owner, 2026-12-01), through his `shots`, each `[second,
  // where his eyes are, what he looks at]`: he stands before the locomotive, to its right, as on the photograph of
  // the first partisan locomotive at Drvar, then walks up onto the platform beside it to the others as they begin to
  // board the flat wagons behind it, his head rising and falling `bob` metres at each of his `steps` a second. There
  // he stops and, once the train is on its way, turns after it within its first `turn` metres; when it is `cut`
  // metres down the line, he is at the gun
  camera: {
    shots: [
      [0, [-3.3, 1.65, -23.5], [0, 1.65, -15]], [3, [-3.3, 1.65, -23.5], [0, 1.65, -15]],
      [6.5, [-4.2, 1.65, -16], [-2, 1.7, -7.5]],
      [8.25, [-4.8, 1.65, -12.2], [-1.5, 2.2, -3]],
      // up onto the platform
      [9.5, [-5, 2.56, -10], [-1.5, 2.2, -1]],
    ],
    bob: .025, steps: 1.8, turn: 8, cut: 35,
  },
  // every man his own look of the partisans' and his own `pose` of `poses`, facing his own way (owner, 2026-12-01). The riders
  // walk out of the crowd one after another, `apart` seconds apart, to their places on each flat wagon, `along` its
  // length from the front and `side` -1 left or 1 right; they set out `from` beside the wagon, as far out as the
  // crowd stands; the first sets out `begin` seconds into the picture, as the late fighter comes up to them
  board: { begin: 8, apart: .9, from: [-3.6, -5.4] },
  // the raised platform the crowd stands on and the riders step from straight onto the wagons, as high as their floor:
  // from `edge` beside the line out to `out`, from `from` to `to` along it, by the cab and the flat wagons;
  // its front leaves the locomotive's wheels visible, while every boarding start remains on the platform
  // behind it as the train stands at the station (owner)
  platform: { edge: -1.05, out: -8, from: -11.5, to: 9.5 },
  // the station as the photographs of Mlinište and Oštrelj show it: a log cabin past the platform's front end, facing
  // the line, the platform's load of barrels along its back, and beyond the siding a stony bank
  // rising `rise` metres from `foot` to `top` across the line, with firs on it
  house: { kind: 'cabin', x: -12, z: -23.5, turn: Math.PI / 2 },
  load: [['barrel', -7.3, -10.1], ['barrel', -7.5, -9.3, .4], ['barrel', -6.8, -9.7, 1], ['barrel', -7.4, -8],
    ['barrel', -7.6, -7.2, .7]],
  bank: { foot: 9, top: 32, rise: 5 },
  riders: [
    [{ look: 'strelac', along: .15, side: -1 }, { look: 'vuna', along: .35, side: 1, pose: 'sit' },
      { woman: 'zora', along: .6, side: -1, turn: .5 }, { look: 'plava', along: .85, side: 1, turn: -.4, pose: 'ground' }],
    // the last wagon's men, behind the gun, out of its fire: one rides at the back, the other is its `loader`
    [{ look: 'smedji', along: .88, side: 1, pose: 'sitGun' }, { look: 'mitraljezac', along: .68, side: -1, turn: -.3, loader: true }],
  ],
  // the Flakvierling stands `along` the last wagon, at its front, so it fires past the wagon's men (owner); the player
  // at it takes it turned to `yaw`, ahead and to the left, past the cars, which stop its fire; it reaches down to
  // `pitch.min` and up to `pitch.max`
  gun: { along: .3, yaw: Math.PI * .8, pitch: { min: -Math.PI / 18, max: Math.PI * .45 } },
  // the gunner's health: with a man's 100 the difficulty bot won 19 games of 20 (owner, 2026-12-14)
  gunnerHealth: 60,
  // the enemies and the riders fire at each other from `enemyRange` metres; a man behind cover kneels `beyondCover`
  // metres beyond it, away from the line; a round striking within `pin` metres of him pins him down; a grenade's
  // burst reaches the men within `blast.reach` metres of it
  enemyRange: 140, beyondCover: .6, pin: 2.5, blast: { reach: 3, damage: hits.grenade.damage },
  // the water station's tower, its tank `aside` of the line, turned `facing` so its spout reaches over it, and its barrels
  water: { aside: -3.4, facing: 0, barrels: [[-1.2, 3, .3], [-.4, 3.6, 1.1], [-1.6, -3.2, 0]] },
  // a man lying on the bank across the line the whole time, watching the train
  watcher: { look: 'oker', x: 13, z: -.5, pose: 'lie' },
  // men by the staff's wagons
  escort: [{ look: 'smedja', x: 2.6, z: -12.5, turn: -.3, pose: 'salute' }, { woman: 'mira', x: 2.2, z: -5.5, turn: .2 },
    { look: 'smedja', x: 2.8, z: -.5, turn: .4 }],
  // the crowd that stays on the platform and sees them off, each with his own gesture after the train now and then,
  // `cheer` seconds apart or so, and the first within the second number of seconds of its leaving
  crowd: [{ woman: 'jela', x: -4, z: -9.5, pose: 'wave' }, { look: 'smedja', x: -5.5, z: -8.5, turn: .3, pose: 'sit' },
    { woman: 'danica', x: -3.8, z: -6.5, turn: -.2 }, { look: 'zelenkasti', x: -6, z: -3.5, pose: 'sitGun' },
    { look: 'teget', x: -4.5, z: .5, turn: .4, pose: 'ground' }, { look: 'snezna', x: -6.2, z: 4.5, turn: -.3, pose: 'salute' }],
  cheer: [5, 11],
  // as the train sets out they salute it, each within `within` seconds of its leaving, at his own `pace` of the clip,
  // holding it for a `held` share of it, so no two salute alike (owner)
  salute: { within: 1.5, pace: [.8, 1.2], held: [.7, 1] },
}

/**
 * How a man stands, sits or lies, each a clip of his model's: the one he keeps (`rest`, played as his crouch), the
 * gesture he makes now and then after the train (`gesture`, played as his special), a crate `seat` of that height
 * under him, and whether he has put his gun down. A standing man rests as he stands and shouts. A rider sitting on his
 * crate stays on it in the fight, his gun in his hands (`duck`); any other crouches.
 */
export const poses = {
  stand: { gesture: 'yell' },
  salute: { gesture: 'salute', unarmed: true },
  wave: { gesture: 'greet', unarmed: true },
  sit: { rest: 'sit', gesture: 'clap', seat: .5, unarmed: true, duck: 'sitGun' },
  sitGun: { rest: 'sitGun', gesture: 'fist', seat: .6, duck: 'sitGun' },
  ground: { rest: 'ground', unarmed: true },
  lie: { rest: 'lie', unarmed: true },
}
/** The clips of the poses, by their animation files. */
const poseClips = { yell: 'Yelling', sit: 'Sitting Idle', sitGun: 'Sitting Gun Motion', ground: 'Sitting On Ground Idle',
  lie: 'Lying Idle', clap: 'Sitting Clap', fist: 'Sitting Fist Pump', greet: 'Standing Greeting', ...salute }

/**
 * The clips of the riders' work at the felled fir, by their animation files: running there and back with bare hands,
 * their guns left on the wagon (owner), pushing it, and climbing back aboard.
 */
const workClips = { run: bareHandClips.run, push: 'Pushing', climb: 'Climbing Up Wall' }

/** A description that also has the clips of every pose and of the work, under their names. */
const posing = description => {
  const animDict = { ...description.animDict, ...poseClips, ...workClips }
  return { ...description, animDict, model: { ...description.model, animDict } }
}
/**
 * The clips the men play from the picture's first frame: standing, walking aboard and their resting poses, and the
 * shot and the crouch, which come with the model ([laterClips](../../core3d/actor/characters/laterClips.js)); and,
 * as the first ambush fires at the riders some seconds into the ride, being hit and falling.
 */
const startClips = ['idle', 'crouch', 'walk', 'attack', 'sit', 'sitGun', 'ground', 'lie', 'hit', 'dead']
/**
 * The first ambush, some seconds into the ride, which loads before it with its men (owner: what fights from the
 * start loads before it).
 */
const firstGroup = defence.groups[0]
export const firstGroupModels = [...new Set(firstGroup.men.flatMap(enemyModelsOf))]
/**
 * What loads after them, in the background (`loadLater`): the farewell, played only once the train leaves, and the
 * fight past the first ambush: the work at the felled fir and the other enemies.
 */
export const later = {
  farewell: { clips: ['salute', 'yell', 'clap', 'fist', 'greet'] },
  fight: { clips: ['run', 'push', 'climb'], models: () => requestModels([...enemyModels]) },
}
/** The whole figure, with every clip the scene plays, of each figure the men load with only their first clips. */
const wholeOf = new Map()
const fromStart = description => {
  const whole = posing(description), figure = withClips(whole, startClips)
  wholeOf.set(figure, whole)
  return figure
}
/**
 * Each look's man, by the model the look dresses, each model loaded once; and the look's gun, unless his pose has put
 * it down. A `woman` of the Partisans, a fifth to a quarter of them (owner, 2026-12-02), is in her own clothes, with
 * her own gun.
 */
// every man wears a look of `variants`, over his model's own clothes, not his default look
const figures = new Map([[partisan, dressSutjeska], [resistanceFighter], [partisanLowpoly], [sovietPartisan, dressNikoletina]]
  .map(([description, dress]) => [description.model.file, fromStart({ ...description, dress })]))
const women = Object.fromEntries(Object.entries({ danica, jela, mira, zora }).map(([name, { description }]) =>
  [name, fromStart(description)]))
const shownBy = ({ look, woman }) => woman ? women[woman] : figures.get(variants[look].model.file)
export const figureOf = ({ look, woman }, pose = 'stand') => {
  const figure = shownBy({ look, woman })
  const gun = woman ? figure.twoHandedWeapon : variants[look].weapon.model
  return { ...figure, twoHandedWeapon: poses[pose].unarmed ? undefined : gun }
}
const womenWear = wornModels([danica, jela, mira, zora])
/** The worker's faces: his own, which his model has, Brka's moustache and the camp prisoners'. */
const workerFaces = [undefined, workerFace.moustache, ...prisonerFaces]
/**
 * The face each man of `men` in the worker's clothes wears in turn, all of the worker's faces before one comes again
 * (owner), by the man.
 */
export function workerFacesOf(men) {
  const next = facesInTurn(new Map([[resistanceFighterModel, workerFaces]]))
  return new Map(men.filter(({ look }) => variants[look]?.model === resistanceFighterModel)
    .map(man => [man, next(resistanceFighterModel).dress]))
}
/** `outfit` with `face` of the worker's faces over its own, or with none, so his model's own shows. */
function withWorkerFace(outfit = {}, face) {
  const clothes = { ...outfit }
  delete clothes[workerFace.slot]
  return face ? { ...clothes, [workerFace.slot]: face } : clothes
}
/** The men of the station, the riders first. */
const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
const facesOfMen = workerFacesOf(men)
const everyone = men.map(man => figureOf(man))
/** The figures the men are, each once. */
const shown = [...new Set(men.map(shownBy))]
/** The part of the trestle bridge's model that is its deck, and the colour of the creek's water under it. */
const bridgeDeck = 'path_path_0'
const creekWater = 0x4f6b6e
/** How far up the water tower its tank begins, of its height. */
const tankFrom = .45
/** How high the part of a cover of `kind` that stops a round reaches, which a man crouched behind it is hidden by. */
const shelterOf = kind => Math.max(0, ...lineCovers[kind].parts.filter(({ stops }) => stops).map(({ top }) => top * lineCovers[kind].high))
/** Where the camera stands and what it looks at, each second of its shots before the train leaves. */
const shots = ['stand', 'look'].map((_, k) => new THREE.CubicInterpolant(ostrelj.camera.shots.map(([second]) => second),
  ostrelj.camera.shots.flatMap(shot => shot[k + 1]), 3, new Float32Array(3)))
const lastShot = ostrelj.camera.shots.at(-1)[0]
/** The saved setting that the player has watched the picture of the station to its end once, and so may skip it. */
const filmSeen = 'ostreljIntroSeen'

// where the sun shines from, seen from what it lights near the camera on the line, as `update` keeps it
const sunFrom = new THREE.Vector3(-30, 40, 30)

/**
 * A soft dark patch on the floor of `box` where what stands in it would cast its shadow with the sun shining from
 * `sun`: its footprint stretched away from the sun as far as its height throws it.
 */
export function shadowPatch(box, sun, { margin = .4, darkness = .45 } = {}) {
  const size = 16, data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // from clear at its border to full a quarter of the way in
    const inward = Math.min(x, y, size - 1 - x, size - 1 - y) / (size / 4)
    data[(y * size + x) * 4 + 3] = Math.round(255 * Math.min(1, inward))
  }
  const map = new THREE.DataTexture(data, size, size)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  const height = box.max.y - box.min.y
  const reach = { x: -sun.x / sun.y * height, z: -sun.z / sun.y * height }
  const from = { x: Math.min(box.min.x, box.min.x + reach.x) - margin, z: Math.min(box.min.z, box.min.z + reach.z) - margin }
  const to = { x: Math.max(box.max.x, box.max.x + reach.x) + margin, z: Math.max(box.max.z, box.max.z + reach.z) + margin }
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(to.x - from.x, to.z - from.z),
    new THREE.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: darkness, depthWrite: false }))
  patch.rotation.x = -Math.PI / 2
  patch.position.set((from.x + to.x) / 2, box.min.y + .02, (from.z + to.z) / 2)
  return patch
}

export default class OstreljScene extends Scene3D {
  constructor() {
    super({ canvasBackground: morning.sky, usePointerLock: true, intro: messages.intro, reportText: messages.report,
      controlKeys: { [attackLabels.pointer]: uiTexts.controls.shoot }, controlModeChoice: fpsControlChoice() })
  }

  async init() {
    const cars = [...ostrelj.train, ...ostrelj.staff.cars], loads = new Set(ostrelj.load.map(([kind]) => kind))
    const houseKinds = new Set([ostrelj.house.kind, ...defence.houses.map(({ kind }) => kind)])
    // what is played only later loads after it (`loadLater`)
    const [, relief] = await this.session.keep(Promise.all([requestModels([...trainModelsOf(cars), narrowTrackModel,
      ...modelsOf(everyone), ...womenWear, ...[...houseKinds].map(houseModel), ...[...loads].map(kind => warDebris[kind].model),
      guns[flak].model, ...airAttack.plane.models, trees[woodFir].model, ...firstGroupModels, ...coverModels, rurals['water-tower'].model, rurals['trestle-bridge'].model]),
    getHeightData(`${assets.images}heightmaps/${ostrelj.relief.file}`)]))
    this.relief = relief

    hemLight({ ...morning.hemisphere, scene: this.scene })
    this.sun = dirLight({ scene: this.scene, target: new THREE.Object3D(), ...morning.sun, pos: [-30, 40, 20], area: 40, mapSize: 2048 })
    this.sun.castShadow = !isTouchScreen
    this.scene.add(this.sun.target)
    /** Whether one sees another through the haze. */
    this.inHaze = limitVisibility({ scene: this.scene, camera: this.camera, ...ostrelj.visibility })

    this.addMesh(this.ground(), this.bank(), this.tracks(0), this.tracks(ostrelj.staff.x, -55, 26), this.forest())

    const staff = new Train(ostrelj.staff.cars)
    staff.mesh.position.set(ostrelj.staff.x, 0, ostrelj.staff.z)
    this.addMesh(staff.mesh)
    this.sounds = new TrainSounds({ emit: (file, options) => this.sceneAudio.emit(file, options), rail: this.rail })
    const loop = file => new Sound(file, { profile: 'ambience', loop: true, autoplay: true, beforeStart: true })
    this.birds = loop(trainSounds.birds)
    this.audioChildren.push({ sounds: [loop(trainSounds.wind), this.birds] })
    this.outfits = new Map()
    /** Each man's model, and the figure of his first clips, by his body. */
    this.models = new Map()
    this.figures = new Map()
    /** The crouch of each man whose pose's clip plays as it, which he takes in the fight. */
    this.crouches = new Map()
    this.escort = ostrelj.escort.map(man => this.fighter({ ...man, face: facesOfMen.get(man) }, this.scene, Math.PI / 2))
    // he faces the line, across the bank's foot
    this.watcher = this.fighter({ ...ostrelj.watcher, face: facesOfMen.get(ostrelj.watcher), groundAt: x => this.bankAt(x) },
      this.scene, Math.PI)

    this.train = new Train(ostrelj.train)
    const trainBox = new THREE.Box3().setFromObject(this.train.mesh)
    /** How far along the train its middle is from its origin, which stands at its home. */
    this.trainMiddle = trainBox.getCenter(new THREE.Vector3()).z
    this.placeTrain(0)
    /** The cars from the locomotive back, before riders, smoke and the gun join them in the train's group. */
    this.cars = [...this.train.mesh.children]
    // its 65,000 triangles drawn again for the sun's shadow cost too much: the cars lie on a dark patch (owner, 2026-12-06)
    for (const car of this.cars) car.traverse(part => {
      part.castShadow = false
    })
    this.train.mesh.add(shadowPatch(trainBox, sunFrom))
    /** How far ahead of its origin the train's locomotive reaches, along its own -z. */
    this.front = new THREE.Box3().setFromObject(this.cars[0]).min.z
    this.addMesh(this.train.mesh)
    this.addMesh(this.platform(), this.station())
    // the crowd faces the train
    this.crowd = ostrelj.crowd.map(man => {
      const body = this.fighter({ ...man, face: facesOfMen.get(man), groundAt: this.onPlatform }, this.scene, 0)
      this.seat(body, this.scene)
      return body
    })
    this.boardRiders()
    this.addSmoke()
    this.mountGun()
    /**
     * What stops a round besides the train and the ground: the covers that do and the hamlet's houses, each a box of
     * the `surface` a round strikes, of the kinds of `Impacts`; and the wooden covers rounds pass through.
     */
    this.shotBlocks = []
    this.woodBlocks = []
    /** Where each man of the ambushes has his cover, a box in the world. */
    this.coverOf = new Map()
    this.addMesh(this.hamlet(), this.covers(), this.waterStation(), this.felledFir(), this.creek())
    /** The enemies in the scene, each with his body, the parts the scene shows, his controllers and where he stands. */
    this.enemies = []
    /** The enemies a round can hit now: the living, and of those behind cover only the ones up to fire. */
    this.targets = []
    this.placePlayer()
    /** The groups of the ambushes as they come: their men once the train nears, and whether they have opened fire. */
    this.ambushes = defence.groups.map(group => ({ group, enemies: null, opened: false }))
    /** The station's waves: the next to come, the seconds until it does once the last has fallen, and the last's men. */
    this.station = { next: 0, lull: 0, enemies: [] }
    this.germans = 0
    /** How many enemies have fallen. */
    this.felled = 0
    /** The groups that have opened fire, whose side a rider has yet to call out. */
    this.calls = []
    this.time = 0
    this.travel = 0
    this.speed = 0
    /** The clips of each part of `later` by the figure, once they have come, and the loads on their way. */
    this.learned = {}
    this.loading = {}
    Object.keys(later).forEach(part => this.loadLater(part))
    this.update(0)
  }

  /**
   * Loads `part` of `later` in the background, from the picture on, unless it has come or is on its way: its clips for
   * each figure the men are, and the models that come with it; once in, every man learns its clips. Until then the
   * game does not ask for them; a failed load is tried again as the game next asks.
   */
  loadLater(part) {
    if (this.learned[part] || this.loading[part]) return
    const { clips, models } = later[part]
    // the clip of each move by the name the whole figure gives it, fitted to the figure of the first clips, which has loaded
    const clipsOf = figure => Promise.all(clips.map(state => requestClip(figure.model, wholeOf.get(figure).model.animDict[state])))
    this.loading[part] = Promise.all([models?.(), Promise.all(shown.map(clipsOf))])
      .then(([, loaded]) => {
        if (!this.session.active) return
        this.learned[part] = new Map(shown.map((figure, i) => [figure, loaded[i]]))
        for (const body of this.models.keys()) this.teach(body, part)
      }, () => {
        this.loading[part] = null
      })
  }

  /** Teaches a man, by his `body`, the clips of `part` of `later`, the farewell's gesture of his pose as his special. */
  teach(body, part) {
    const model = this.models.get(body), loaded = this.learned[part].get(this.figures.get(body))
    const { clips } = later[part]
    clips.forEach((state, i) => learnClip({ body, model }, state, loaded[i]))
    const { gesture } = poses[body.pose]
    if (gesture && clips.includes(gesture)) learnClip({ body, model }, 'special', loaded[clips.indexOf(gesture)])
  }

  /**
   * The game begins with its picture of the station, and its start screen comes as the picture ends, before the
   * fight; one who has once watched it to its end, on this browser, may skip it (owner).
   */
  introduce() {
    this.gameLoop.start()
    if (readSetting(filmSeen)) this.offerSkip()
  }

  /** A button that skips the picture, until it ends. */
  offerSkip() {
    const { button } = currentStyleClasses()
    this.skipButton = Object.assign(document.createElement('button'), {
      className: `${button} bottom-right`, innerHTML: `<span class="icon">${icons.continue}</span> ${uiTexts.skipIntro}`,
    })
    this.skipButton.addEventListener('click', () => this.skipFilm())
    document.body.append(this.skipButton)
    this.session.scope.add(() => this.skipButton.remove())
  }

  /** The picture skipped: the riders aboard and the train under way, reaching the fight on the next frame. */
  skipFilm() {
    this.skipButton.remove()
    for (const boarder of this.boarders) {
      const { body, place, yaw, rests } = boarder
      Object.assign(body, { x: place.x, z: place.z, yaw, crouched: rests })
      body.y = body.groundAt(place.x, place.z) + body.size.height / 2
      boarder.aboard = true
    }
    this.time = Math.max(this.time, lastShot)
    this.travel = ostrelj.camera.cut
    this.speed = stretchAt(this.travel).speed
    this.departsAt = 0
    this.placeTrain(this.travel)
  }

  /**
   * The picture ends as the train reaches the fight: the view cuts to the player at the gun, and the train stands still
   * under the start screen, seen from it (owner, 2026-12-04).
   */
  endFilm() {
    this.skipButton?.remove()
    saveSetting(filmSeen, true)
    this.takeGun()
    this.gameLoop.pause()
    this.ui.renderStartScreen()
  }

  /** The fight begins as the player starts the game, from where the picture ended. */
  start() {
    super.start()
    this.gameLoop.unpause()
    if (startAt > this.travel) this.moveOn(startAt)
    this.startFight()
  }

  /** The train moved on to `travel`, under way, the ambushes it would have met before there left out. */
  moveOn(travel) {
    this.travel = travel
    this.speed = stretchAt(travel).speed
    this.placeTrain(travel)
    for (const ambush of this.ambushes) if (ambush.group.at < travel) Object.assign(ambush, { enemies: [], opened: true })
  }

  /**
   * How high the ground stands at `x`, `z`: the country up the plateau's grade, the line's embankments, falling away
   * from its bed, and its cuts, the bank beyond the siding and, past the valley floor, the mountains of the heightmap,
   * its pixels blended between their neighbours.
   */
  heightAt(x, z) {
    const travel = travelOf(z)
    const line = gradeAt(travel) + liftAt(travel) * (1 - THREE.MathUtils.smoothstep(Math.abs(x), 2.5, 8))
      + cutAt(x, travel) + this.bankAt(x) - creekAt(travel)
    const { cell, height, z: middle, left, right, rise } = ostrelj.relief
    const near = x < 0 ? left : right
    const out = THREE.MathUtils.smoothstep(Math.abs(x), near, near + rise)
    if (!out) return line
    const { data, width, depth } = this.relief
    const u = THREE.MathUtils.clamp(x / cell + width / 2, 0, width - 1.001)
    // down the long line the heightmap repeats, each repeat mirrored, so its edges meet
    const along = THREE.MathUtils.pingpong((z - middle) / cell + depth / 2, depth - 1.001)
    const v = THREE.MathUtils.clamp(along, 0, depth - 1.001)
    const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j
    const at = (a, b) => data[b * width + a]
    const top = THREE.MathUtils.lerp(at(i, j), at(i + 1, j), fu)
    const bottom = THREE.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), fu)
    // the heightmap's brightest pixel, white in all three channels, reads 765 / 12
    return line + out * THREE.MathUtils.lerp(top, bottom, fv) * height / (765 / 12)
  }

  /** The meadow of the valley and the mountains round it, and the station's trodden stony clearing. */
  ground() {
    const group = new THREE.Group()
    const { width, cell, piece } = ostrelj.land
    const { from: start, to: end } = ostrelj.firs
    const middle = (start + end) / 2, length = Math.ceil((end - start + 100) / piece) * piece
    const grass = surfaceTexture({ file: 'terrain/meadow.jpg', repeat: 60 })
    // the grass keeps its size down the long line
    grass.repeat.y = 60 * length / width
    const material = forestFloor(grass)
    const slope = new THREE.Vector3()
    // in square pieces, so the camera skips those beyond the haze, behind it or aside; their normals come from the
    // heights themselves, not from each piece's triangles, so no seam shows where two meet
    for (let near = middle - length / 2; near < middle + length / 2; near += piece)
      for (let left = -width / 2; left < width / 2; left += piece) {
        const geometry = new THREE.PlaneGeometry(piece, piece, piece / cell, piece / cell)
          .rotateX(-Math.PI / 2).translate(left + piece / 2, 0, near + piece / 2)
        const { position, normal, uv } = geometry.attributes
        for (let i = 0; i < position.count; i++) {
          const x = position.getX(i), z = position.getZ(i)
          position.setY(i, this.heightAt(x, z))
          slope.set(this.heightAt(x - cell, z) - this.heightAt(x + cell, z), 2 * cell,
            this.heightAt(x, z - cell) - this.heightAt(x, z + cell)).normalize()
          normal.setXYZ(i, slope.x, slope.y, slope.z)
          uv.setXY(i, x / width + .5, (middle - z) / length + .5)
        }
        const meadow = new THREE.Mesh(geometry, material)
        meadow.receiveShadow = true
        group.add(meadow)
      }
    grass.colorSpace = THREE.SRGBColorSpace
    const { half, from, to } = ostrelj.clearing
    const stones = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, to - from),
      new THREE.MeshLambertMaterial({ map: surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 6 }), color: 0xb8b4aa }))
    stones.rotation.x = -Math.PI / 2
    stones.position.set(0, .01, (from + to) / 2)
    stones.receiveShadow = true
    stones.material.map.colorSpace = THREE.SRGBColorSpace
    group.add(stones)
    return group
  }

  /** The raised stone platform beside the main line, as high as the flat wagons' floor, so men step across onto them. */
  platform() {
    const floor = this.floorHeight()
    const { edge, out, from, to } = ostrelj.platform
    this.onPlatform = (x, z) => x < edge && x > out && z > from && z < to ? floor : 0
    const map = surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 3 })
    map.colorSpace = THREE.SRGBColorSpace
    const platform = new THREE.Mesh(new THREE.BoxGeometry(edge - out, floor, to - from),
      new THREE.MeshLambertMaterial({ map, color: 0xa8a49a }))
    platform.position.set((edge + out) / 2, floor / 2, (from + to) / 2)
    platform.castShadow = platform.receiveShadow = true
    return platform
  }

  /** The station cabin, and the platform's load along its back, each `[kind, x, z, turn, up]`. */
  station() {
    const group = new THREE.Group()
    const { kind, x, z, turn } = ostrelj.house
    const house = new TownHouse(kind).mesh
    house.position.set(x, 0, z)
    house.rotation.y = turn
    group.add(house)
    group.add(this.sign(new THREE.Box3().setFromObject(house)))
    for (const [thing, at, along, yaw = 0, up = 0] of ostrelj.load) {
      const mesh = loadedModel(warDebris[thing].model).clone(true)
      mesh.position.set(at, this.onPlatform(at, along) + up, along)
      mesh.rotation.y = yaw
      group.add(mesh)
    }
    group.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
    return group
  }

  /**
   * The water station down the line, where the train stops `defence.water.at` metres from Oštrelj: the wooden tower
   * of the village models `aside` of the line, beside where its locomotive stands, its spout over the line, and its
   * `barrels`, each `[x, along, turn]` from the tower.
   */
  waterStation() {
    const { aside, facing, barrels } = ostrelj.water
    const locomotive = new THREE.Box3().setFromObject(this.cars[0])
    const z = lineZ(defence.water.at) + (locomotive.min.z + locomotive.max.z) / 2
    const ground = this.heightAt(aside, z)
    const group = new THREE.Group()
    const tower = new Rural('water-tower').mesh
    tower.position.set(aside, ground, z)
    tower.rotation.y = facing
    group.add(tower)
    for (const [x, along, turn] of barrels) {
      const barrel = loadedModel(warDebris.barrel.model).clone(true)
      barrel.position.set(aside + x, this.heightAt(aside + x, z + along), z + along)
      barrel.rotation.y = turn
      group.add(barrel)
    }
    group.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
    // its tank stops a round, over the open posts that carry it
    const tank = new THREE.Box3().setFromObject(tower)
    tank.min.y += (tank.max.y - tank.min.y) * tankFrom
    this.shotBlocks.push({ ...blockOf(tank), surface: 'wood' })
    return group
  }

  /**
   * The creek past the deep cut, its water across the valley at the bottom of its bed, and the wooden trestle bridge
   * that carries the line over it, its deck under the rails.
   */
  creek() {
    const { at, depth, inner } = defence.creek
    const z = lineZ(at), rails = trackHeight(at)
    const group = new THREE.Group()
    const bridge = new Rural('trestle-bridge').mesh
    const deck = new THREE.Box3().setFromObject(bridge.getObjectByName(bridgeDeck)).max.y
    bridge.position.set(0, rails - deck, z)
    bridge.traverse(part => {
      if (part.isMesh) part.castShadow = true
    })
    const water = new THREE.Mesh(new THREE.PlaneGeometry(ostrelj.land.width, inner * 2 + 2),
      new THREE.MeshLambertMaterial({ color: creekWater }))
    water.rotation.x = -Math.PI / 2
    water.position.set(0, rails - depth + .4, z)
    return group.add(bridge, water)
  }

  /**
   * The station's name board, dark letters painted on a pale plank, nailed high on the wall of the cabin, whose `box`
   * it is, that looks down the platform.
   */
  sign(box) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 112
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#d9cfb4'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#4a3a28'
    ctx.lineWidth = 8
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8)
    ctx.fillStyle = '#2b241c'
    ctx.font = 'bold 72px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(texts.ostrelj.stationSign, canvas.width / 2, canvas.height / 2 + 4)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .5), new THREE.MeshLambertMaterial({ map }))
    board.position.set((box.min.x + box.max.x) / 2, box.min.y + (box.max.y - box.min.y) * .5, box.max.z + .04)
    return board
  }

  /** How high the stony bank beyond the siding stands at `x`, rising evenly from its foot to its top. */
  bankAt(x) {
    const { foot, top, rise } = ostrelj.bank
    return THREE.MathUtils.clamp((x - foot) / (top - foot), 0, 1) * rise
  }

  /**
   * The bank's slope of stone from its foot up to its top, the whole length of the line, drawn over the ground that
   * follows it.
   */
  bank() {
    const { foot, top } = ostrelj.bank
    const { from, to } = ostrelj.firs
    const geometry = new THREE.PlaneGeometry(1, 1, 1, 1)
    // two columns of points across the line: the foot and the top
    const across = [foot, top]
    const { position } = geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const column = i % 2, row = Math.floor(i / 2)
      position.setXYZ(i, across[column], this.bankAt(across[column]), row ? to : from)
    }
    geometry.computeVertexNormals()
    const map = surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 1 })
    map.colorSpace = THREE.SRGBColorSpace
    map.repeat.set((top - foot) / 6, (to - from) / 6)
    const bank = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map, color: 0x9a9888, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    bank.receiveShadow = true
    return bank
  }

  /**
   * How high the flat wagons' floor is in the train's own coordinates, wherever it runs: the top of their bed, the
   * part with the dirt picture.
   */
  floorHeight() {
    const { mesh } = this.train
    mesh.updateMatrixWorld(true)
    const toTrain = mesh.matrixWorld.clone().invert()
    let floor = 0
    mesh.traverse(part => {
      if (!part.isMesh || !/grnd/.test(part.material.name)) return
      part.geometry.computeBoundingBox()
      floor = part.geometry.boundingBox.clone().applyMatrix4(toTrain.clone().multiply(part.matrixWorld)).max.y
    })
    return floor
  }

  /** A line of track `x` from the main line, from `from` to `to` along z, its model laid end to end. */
  tracks(x, from = ostrelj.track.from, to = ostrelj.track.to) {
    const piece = loadedModel(narrowTrackModel)
    const length = new THREE.Box3().setFromObject(piece).getSize(new THREE.Vector3()).x
    /** How long a rail is, between the joints the wheels clack over. */
    this.rail = length
    const group = new THREE.Group()
    group.name = 'RailwayTrack'
    const batches = new Map()
    for (let z = from + length / 2; z - length / 2 < to; z += length) {
      const segment = piece.clone(true)
      // the model runs along x
      segment.rotation.y = Math.PI / 2
      // each piece on its bed, tilted up or down the grade
      const laid = new THREE.Group().add(segment)
      laid.position.set(x, trackHeight(travelOf(z)), z)
      laid.rotation.x = Math.atan(slopeAt(travelOf(z)))
      laid.updateMatrixWorld(true)
      segment.traverse(part => {
        if (!part.isMesh || !part.visible) return
        const materials = Array.isArray(part.material) ? part.material : [part.material]
        const key = `${Math.floor(z / ostrelj.firs.piece)} ${part.geometry.uuid} ${materials.map(material => material.uuid).join('/')}`
        if (!batches.has(key)) batches.set(key, { part, matrices: [] })
        batches.get(key).matrices.push(part.matrixWorld.clone())
      })
    }
    // Short bands retain frustum culling; identical rail parts share their drawing within each band.
    for (const { part, matrices } of batches.values()) {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, matrices.length)
      mesh.castShadow = part.castShadow
      mesh.receiveShadow = part.receiveShadow
      mesh.renderOrder = part.renderOrder
      matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    return group
  }

  /**
   * The train `travel` metres down the line, on its rails up and down the grade, tilted as they are under its middle;
   * `aboard` turns its own coordinates into the world's, and `ashore` the world's into its own.
   */
  placeTrain(travel) {
    const { mesh } = this.train
    const middle = travel - this.trainMiddle
    const tilt = Math.atan(slopeAt(middle))
    mesh.rotation.x = tilt
    // its middle on the rails, as it lies `trainMiddle` along it from its origin
    mesh.position.set(0, trackHeight(middle) + this.trainMiddle * Math.sin(tilt), lineZ(travel))
    mesh.updateMatrix()
    this.train.drive(travel)
    this.aboard = mesh.matrix
    this.ashore = (this.ashore ?? new THREE.Matrix4()).copy(mesh.matrix).invert()
  }

  /**
   * Firs either side of the line and up the mountains, never on the clearing or the tracks, `apart` from each other,
   * thinner on the stretches out of the forest.
   */
  forest() {
    const { perMetre, aside: [near, far], from, to, apart, piece, thinned } = ostrelj.firs
    const { half, from: clearFrom, to: clearTo } = ostrelj.clearing
    const count = Math.round(perMetre * (to - from))
    const positions = []
    /** The firs already placed, by the 10 m of the line they stand on, so each new one is checked against its neighbours only. */
    const placed = new Map()
    const near10 = z => [-1, 0, 1].flatMap(k => placed.get(Math.floor(z / 10) + k) ?? [])
    for (let tries = 0; tries < count; tries++) {
      const x = (Math.random() < .5 ? -1 : 1) * THREE.MathUtils.randFloat(near, far)
      const z = THREE.MathUtils.randFloat(from, to)
      if (z > clearFrom && z < clearTo && Math.abs(x) < half + 3) continue
      if (Math.random() > thinned[stretchAt(travelOf(z)).name]) continue
      if (near10(z).some(p => Math.hypot(p.x - x, p.z - z) < apart)) continue
      const fir = { x, y: this.heightAt(x, z), z }
      positions.push(fir)
      const cell = Math.floor(z / 10)
      placed.set(cell, [...placed.get(cell) ?? [], fir])
    }
    const firs = new THREE.Group()
    // in square pieces, so the camera skips those beyond the haze or behind it instead of drawing every fir each frame
    const pieces = Map.groupBy(positions, ({ x, z }) => `${Math.floor(x / piece)} ${Math.floor(z / piece)}`)
    for (const piece of pieces.values()) firs.add(plantedFirs(piece))
    return firs
  }

  /**
   * A partisan in his `look`, with his `face` of the worker's if in the worker's clothes, or a `woman` in her own clothes, at `x`, `z` of `parent` on the ground it gives, facing `yaw` turned by his own `turn`, in
   * his `pose`, which he takes at once unless `later`: its resting clip plays as his crouch and its gesture, once
   * it has come (`teach`), as his special.
   */
  fighter({ look, woman, face, x, z, groundAt = () => 0, pose = 'stand', turn = 0, later = false }, parent, yaw) {
    const { rest } = poses[pose]
    const { body, model } = makeCharacter(figureOf({ look, woman }, pose), { x, z, groundAt })
    if (rest) {
      this.crouches.set(body, model.anim.actions.crouch)
      model.anim.actions.crouch = model.anim.actions[rest]
    }
    body.yaw = yaw + turn
    body.pose = pose
    if (rest && !later) body.crouched = true
    if (look) {
      const { outfit, hatColor, dress, model: dressed } = variants[look]
      dressFighter(model.mesh, dressed === resistanceFighterModel ? withWorkerFace(outfit, face) : outfit, this.outfits, hatColor)
      dress?.(model.mesh)
    }
    this.add(body, model)
    this.models.set(body, model)
    this.figures.set(body, shownBy({ look, woman }))
    parent.add(model.mesh)
    return body
  }

  /**
   * The fighters who ride the flat wagons: each walks out of the crowd on the platform beside his wagon, steps across
   * onto it and takes his place along one side, facing out. The train stands still at its home while they board, so its own coordinates
   * are the station's.
   */
  boardRiders() {
    const floor = this.floorHeight()
    const flats = this.cars.filter((_, i) => ostrelj.train[i] === 'narrow-flatcar')
      .map(car => ({ box: new THREE.Box3().setFromObject(car), floor }))
    const groundAt = (x, z) =>
      flats.find(({ box }) => x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z)?.floor
        ?? (this.fighting ? this.groundAboard(x, z) : this.onPlatform(x, z))
    const { begin, apart, from: [near, far] } = ostrelj.board
    let order = 0
    this.boarders = flats.flatMap(({ box }, i) => ostrelj.riders[i].map((man, k) => {
      const place = { x: man.side * .45, z: box.min.z + (box.max.z - box.min.z) * man.along }
      const start = { x: k % 2 ? near : far, z: place.z + (k % 2 ? 1.2 : -1.2) }
      const body = this.fighter({ ...man, ...start, face: facesOfMen.get(man), groundAt, later: true }, this.train.mesh, 0)
      const yaw = (man.side > 0 ? 0 : Math.PI) + (man.turn ?? 0)
      this.seat({ ...body, x: place.x, z: place.z, yaw, groundAt }, this.train.mesh)
      const { rest } = poses[man.pose ?? 'stand']
      // the loader is busy at the gun
      return { body, man, start, place, yaw, rests: Boolean(rest), leaves: begin + order++ * apart, loader: Boolean(man.loader) }
    }))
    this.resetBoarders()
  }

  /** The riders back in the crowd, as the picture begins again. */
  resetBoarders() {
    for (const boarder of this.boarders) {
      const { body, start } = boarder
      Object.assign(body, { x: start.x, z: start.z, crouched: false })
      body.y = body.groundAt(start.x, start.z) + body.size.height / 2
      body.steer({})
      body.face({ x: 0, z: start.z })
      boarder.aboard = false
    }
  }

  /** Each rider sets out at his time, walks to his place and, there, turns out and takes his pose. */
  walkBoarders() {
    for (const boarder of this.boarders) {
      const { body, place, leaves } = boarder
      if (boarder.aboard || this.time < leaves) continue
      if (Math.hypot(place.x - body.x, place.z - body.z) < .12) {
        body.steer({})
        Object.assign(body, { x: place.x, z: place.z, yaw: boarder.yaw, crouched: boarder.rests })
        boarder.aboard = true
        continue
      }
      body.face(place)
      body.steer({ ahead: 1 })
    }
  }

  /**
   * As the train sets out, everyone staying at the station is to salute it, each at his own time, and to make his
   * gestures after it only later, so none is in a gesture as his salute comes.
   */
  seeOff() {
    const { randFloat } = THREE.MathUtils
    const [least, most] = ostrelj.cheer
    for (const body of [...this.crowd, ...this.escort, this.watcher]) {
      body.saluteAt = this.time + randFloat(0, ostrelj.salute.within)
      body.shoutAt = body.saluteAt + randFloat(least, most)
    }
  }

  /**
   * Each man staying at the station salutes the train at his time, standing up to it, one with a gun in his hands
   * putting it down first, at his own pace and as long as he holds it; on a slow connection, once its clip has come.
   */
  salute() {
    if (!this.learned.farewell) return
    const { randFloat } = THREE.MathUtils
    const { pace: [slow, fast], held: [shortest, longest] } = ostrelj.salute
    for (const body of [...this.crowd, ...this.escort, this.watcher]) {
      if (body.saluteAt === undefined || this.time < body.saluteAt) continue
      body.saluteAt = undefined
      this.putDownGun(body)
      const clip = this.models.get(body).anim.actions.salute
      const pace = randFloat(slow, fast)
      clip.setEffectiveTimeScale(pace)
      body.actions.salute = clip.getClip().duration / pace * randFloat(shortest, longest)
      body.attack('salute')
      this.standUp(body)
    }
  }

  /**
   * One who sat or lay stays standing after his salute while the train leaves (owner), and cheers it standing, with
   * a standing man's shout.
   */
  standUp(body) {
    if (!poses[body.pose].rest) return
    const { actions } = this.models.get(body).anim
    body.crouched = false
    body.pose = 'stand'
    actions.special = actions[poses.stand.gesture]
    body.actions.special = actions.special.getClip().duration
  }

  /** A man puts the gun in his hands down on the ground of `parent` at his side, lying on its flattest side. */
  putDownGun(body, parent = this.scene) {
    const { anim } = this.models.get(body)
    const gun = anim?.twoHandedWeapon
    if (!gun) return
    const size = gun.getWorldScale(new THREE.Vector3())
    anim.hold(null)
    gun.position.set(0, 0, 0)
    gun.quaternion.identity()
    gun.scale.copy(size)
    // its thinnest side down, turned with him
    const sides = new THREE.Box3().setFromObject(gun).getSize(new THREE.Vector3()).toArray()
    const thinnest = sides.indexOf(Math.min(...sides))
    const flat = new THREE.Euler(thinnest === 2 ? Math.PI / 2 : 0, 0, thinnest === 0 ? Math.PI / 2 : 0)
    gun.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), body.yaw).multiply(new THREE.Quaternion().setFromEuler(flat))
    const side = .5, x = body.x + Math.sin(body.yaw) * side, z = body.z + Math.cos(body.yaw) * side
    gun.position.set(x, 0, z)
    const box = new THREE.Box3().setFromObject(gun)
    gun.position.y = body.groundAt(x, z) - box.min.y
    parent.add(gun)
  }

  /**
   * The crowd and the staff's men see the moving train off, each who has a gesture making it now and then, at his own
   * times, once their clips have come.
   */
  cheer() {
    if (!this.learned.farewell) return
    const [least, most] = ostrelj.cheer
    for (const body of [...this.crowd, ...this.escort]) {
      if (!poses[body.pose].gesture) continue
      body.shoutAt ??= this.time + THREE.MathUtils.randFloat(0, most / 2)
      if (this.time < body.shoutAt) continue
      body.attack('special')
      body.shoutAt = this.time + THREE.MathUtils.randFloat(least, most)
    }
  }

  /** The crate a man of a sitting pose sits on, under him, a little behind where he faces, on `parent`. */
  seat({ pose, x, z, yaw, groundAt }, parent) {
    const height = poses[pose].seat
    if (!height) return
    const crate = createCrate({ width: .55, height, depth: .45 })
    // the crate's box stands on its bottom
    crate.position.set(x - Math.cos(yaw) * .12, groundAt(x, z), z + Math.sin(yaw) * .12)
    crate.rotation.y = yaw
    parent.add(crate)
  }

  /** The locomotive's smoke, rising from its chimney at the front. */
  addSmoke() {
    const locomotive = this.cars[ostrelj.train.indexOf('narrow-locomotive')]
    const box = new THREE.Box3().setFromObject(locomotive)
    this.smoke = new Smoke({ num: 24, size: 1.4, maxRadius: .3, minVelocity: 1.5, maxVelocity: 3 })
    this.smoke.mesh.position.set(0, box.max.y, box.min.z + .6)
    this.train.mesh.add(this.smoke.mesh)
  }

  /**
   * The camera follows the late fighter's eyes through his shots while the train stands, his head bobbing as he
   * walks, and from the last turns after the train as it leaves.
   */
  film() {
    const { bob, steps, turn } = ostrelj.camera
    const at = time => new THREE.Vector3().fromArray(shots[0].evaluate(Math.min(time, lastShot)))
    const [stand, look] = [at(this.time), new THREE.Vector3().fromArray(shots[1].evaluate(Math.min(this.time, lastShot)))]
    const pace = Math.min(1, stand.distanceTo(at(this.time - .1)) / .13)
    stand.y += Math.abs(Math.sin(this.time * steps * Math.PI)) * bob * pace
    // a step on the gravel each time his head is lowest
    const step = Math.floor(this.time * steps)
    if (pace > .3 && step !== this.lastStep) this.sounds.step()
    this.lastStep = step
    this.camera.position.copy(stand)
    this.camera.lookAt(look.lerp(new THREE.Vector3(0, 1.5, this.train.mesh.position.z),
      THREE.MathUtils.smoothstep(this.travel, 0, turn)))
  }

  /**
   * The Flakvierling on the last flat wagon, `along` it from its front, its barrels to the rear while the train stands.
   * The other cars stop its rounds, each as high as it stands, a block in the train's own coordinates.
   */
  mountGun() {
    const car = this.cars[ostrelj.train.lastIndexOf('narrow-flatcar')]
    this.ownCars = this.cars.filter(other => other !== car).map(other => blockOf(new THREE.Box3().setFromObject(other)))
    /** What a grenade falling on the train lands on, in its own coordinates: a flat wagon's floor, or a car's roof. */
    const floor = this.floorHeight()
    this.decks = this.cars.map((car, i) => {
      const box = new THREE.Box3().setFromObject(car)
      return { box, top: ostrelj.train[i] === 'narrow-flatcar' ? floor : box.max.y }
    })
    const box = new THREE.Box3().setFromObject(car)
    this.gun = loadedModel(guns[flak].model).clone(true)
    this.gunEye = gunnerEye(this.gun)
    this.gun.position.set(0, this.floorHeight(), box.min.z + (box.max.z - box.min.z) * ostrelj.gun.along)
    this.gun.traverse(part => {
      if (part.isMesh) part.castShadow = true
    })
    this.train.mesh.add(this.gun)
  }

  /**
   * The player at the gun's sight: its mount turns as he looks, carrying his seat round with it. He is not seen; he
   * sees through the gun's sight.
   */
  placePlayer() {
    const yaw = -Math.PI / 2
    this.eye = this.eyeAt(yaw)
    this.player = flakGunner({ yaw, health: ostrelj.gunnerHealth, pitchRange: ostrelj.gun.pitch, targets: this.targets,
      obstacleAt: (from, direction, reach) => this.obstacleAt(from, direction, reach),
      groundAt: () => feetFor(this.eye.y) })
    this.atGun()
  }

  /** Where the gunner's eyes are in the world, as the gun is turned to the player's look, `yaw`. */
  eyeAt(yaw = this.player.yaw) {
    const { gun, gunEye } = this
    const turn = yaw + Math.PI / 2
    const cos = Math.cos(turn), sin = Math.sin(turn)
    return new THREE.Vector3(gun.position.x + gunEye.x * cos + gunEye.z * sin, gun.position.y + gunEye.y,
      gun.position.z - gunEye.x * sin + gunEye.z * cos).applyMatrix4(this.aboard)
  }

  /** The player, and the gun turned his way, where the moving train has carried them. */
  atGun() {
    this.eye = this.eyeAt()
    const { x, z } = this.eye
    Object.assign(this.player, { x, z })
    this.player.y = this.player.supportHeight + this.player.size.height / 2
    this.gun.rotation.y = this.player.yaw + Math.PI / 2
  }

  /**
   * Once the train is on its way the late fighter is at the gun, turned its way at the start of the fight: the gun of
   * the world is hidden, and he sees his own over the world, through its sight.
   */
  takeGun() {
    this.player.yaw = ostrelj.gun.yaw
    this.atGun()
    const { firearm, gun, views } = flakSeat(this.player, guns[flak].model, this.camera)
    this.firearm = firearm
    this.flakView = gun
    const playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }),
      attackSound: 'aircraft-gun.mp3', attackProfile: 'cannon' })
    this.audioPlayer = () => playerModel
    this.birds.stop()
    this.sounds.atGun()
    this.add(this.player, playerModel, ...views)
    this.gun.visible = false
  }

  /**
   * The fight begins at the gun, with no message after the task window (owner): the mouse turns the gun and fires it. The enemies fire
   * at him and at the riders, and the riders fire back. A finger turns it on a touch screen, which shows no arrows, as he does not walk.
   */
  startFight() {
    this.fighting = true
    const input = new Input({ ...inputLayouts.firstPerson, useJoystick: false,
      ...this.controlMode && { mode: this.controlMode } })
    this.controlInput = input
    this.touchLook = new TouchLook(this.player, { onTap: () => input.queueTapAttack() })
    if (this.controlMode) this.setControlMode(this.controlMode)
    this.trigger = new TriggerKeys(this.player, input, this.firearm)
    this.controllers.push(new MouseLook(this.player), this.touchLook, this.trigger)
    this.impacts = new Impacts(this.scene)
    this.marks = new EnemyMarks()
    this.session.scope.add(() => this.marks.end())
    this.shotsSeen = this.player.shotsFired
    /** Whom the enemies fire at: the player and the riders, whose bodies ride the train in its own coordinates. */
    this.defenders = [this.player, ...this.boarders.map(({ body }) => seenThrough(body, this.aboard))]
    this.armRiders()
  }

  /**
   * Every rider but the loader fights as the comrades behind the wall at Drvar, but stays down behind the wagon's low
   * side, firing from there a shot or a burst at an enemy he sees, one who had put his gun down taking it up. They aim
   * in the train's own coordinates, where they ride, at the enemies as the train sees them, and their rounds fly in the
   * world, past every car but their own.
   */
  armRiders() {
    /** The enemies a round can hit now, as the train sees them. */
    this.targetsAboard = []
    this.seenAboard = new Map()
    for (const boarder of this.boarders) {
      const { body, loader } = boarder
      if (loader) continue
      this.takeCover(boarder)
      const cars = this.ownCars.filter(car => Math.abs(body.z - car.z) > car.size.width / 2)
      body.targets = this.targetsAboard
      body.obstacleAt = (from, direction, reach) => this.obstacleAt(
        new THREE.Vector3(from.x, from.y, from.z).applyMatrix4(this.aboard),
        new THREE.Vector3(direction.x, direction.y, direction.z).transformDirection(this.aboard), reach, cars)
      const sees = (eye, target) => {
        const way = { x: target.x - eye.x, y: target.y - eye.y, z: target.z - eye.z }
        const distance = Math.hypot(way.x, way.y, way.z)
        const direction = { x: way.x / distance, y: way.y / distance, z: way.z / distance }
        return body.obstacleAt(eye, direction, distance) >= distance
      }
      // his gun's rounds, rate and reloads are his defender's, so his body has none
      const gun = { ...body.gun, reach: ostrelj.enemyRange }
      body.arm(null)
      Object.assign(body, { reach: gun.reach, damage: [gun.damage, gun.damage] })
      if (gun.automatic) body.actions.attack = .21
      boarder.defender = new Defender(body, { enemies: this.targetsAboard, gun, sees, rises: false })
      this.controllers.push(boarder.defender)
    }
  }

  /** A rider takes up his gun, if he had put it down, and the pose he ducks into between shots. */
  takeCover(boarder) {
    const { body, man } = boarder
    const model = this.models.get(body), { actions } = model.anim
    if (!model.anim.weapon) model.anim.hold(figureOf(man).twoHandedWeapon)
    const { duck } = poses[man.pose ?? 'stand']
    const ducking = duck ? actions[duck] : this.crouches.get(body)
    if (ducking && ducking !== actions.crouch) {
      const resting = actions.crouch
      actions.crouch = ducking
      if (model.clip === 'crouch') ducking.reset().play().crossFadeFrom(resting, .25)
    }
  }

  /** How far a round travels before the ground, a cover that stops it, a house or the train's own `cars` stop it. */
  obstacleAt(from, direction, reach, cars = this.ownCars) {
    let distance = this.groundAlong(from, direction, reach)
    for (const block of this.shotBlocks) distance = Math.min(distance, rayBoxEntry(from, direction, block) ?? Infinity)
    // the cars in the train's own coordinates
    const start = new THREE.Vector3(from.x, from.y, from.z).applyMatrix4(this.ashore)
    const way = new THREE.Vector3(direction.x, direction.y, direction.z).transformDirection(this.ashore)
    for (const car of cars) distance = Math.min(distance, rayBoxEntry(start, way, car) ?? Infinity)
    return distance
  }

  /**
   * How far a ray goes before it runs into the ground, the walls of the cut and the mountains, looked at every `step`
   * metres up to the haze, beyond which no one is seen; `reach` if it never does.
   */
  groundAlong(from, direction, reach, step = 2) {
    const far = Math.min(reach, ostrelj.visibility.metres)
    const under = d => from.y + direction.y * d < this.heightAt(from.x + direction.x * d, from.z + direction.z * d)
    for (let d = step; d < far; d += step) {
      if (!under(d)) continue
      // where between the last two looks it goes in, to a tenth of a step
      let [above, below] = [d - step, d]
      while (below - above > step / 10) {
        const middle = (above + below) / 2
        if (under(middle)) below = middle
        else above = middle
      }
      return below
    }
    return reach
  }

  /** Whether an enemy `body` up from his cover has `target` in his shot: nothing between his eyes and it stops a round. */
  clearShot(body, target) {
    const from = { x: body.x, y: body.y + body.size.height * .4, z: body.z }
    const way = { x: target.x - from.x, y: target.y - from.y, z: target.z - from.z }
    const distance = Math.hypot(way.x, way.y, way.z)
    const direction = { x: way.x / distance, y: way.y / distance, z: way.z / distance }
    return this.obstacleAt(from, direction, distance) >= distance
  }

  /** Whether an enemy `body` sees `target`: through the haze, with nothing between them. */
  sees(body, target) {
    return this.inHaze(body, target) && this.clearShot(body, target)
  }

  /** The houses of the hamlet by the line, each a block that stops a round. */
  hamlet() {
    const group = new THREE.Group()
    for (const { at, x, kind } of defence.houses) {
      const house = new TownHouse(kind).mesh
      const z = lineZ(at)
      house.position.set(x, this.heightAt(x, z), z)
      // its front, +z, to the line
      house.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
      group.add(house)
      this.shotBlocks.push({ ...blockOf(new THREE.Box3().setFromObject(house)), surface: kind === 'cabin' ? 'wood' : 'stone' })
    }
    group.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
    return group
  }

  /**
   * The covers of the ambushes, of the groups' men and of the station's waves, laid with the country, each across the
   * line of fire of the man behind it: those that stop a round among the blocks, the others among the wooden ones.
   */
  covers() {
    const group = new THREE.Group()
    const { water, station } = defence
    const men = [...defence.groups.flatMap(menOf), ...station.waves.flat().map(man => ({ man, at: water.at + man.along }))]
    for (const { man, at } of men) {
      if (!man.cover) continue
      const cover = new LineCover(man.cover)
      const z = lineZ(at)
      cover.mesh.position.set(man.x, this.heightAt(man.x, z), z)
      // its width along the line
      cover.mesh.rotation.y = Math.PI / 2
      group.add(cover.mesh)
      for (const { stops, surface, ...box } of cover.blocks())
        (stops ? this.shotBlocks : this.woodBlocks).push({ ...blockOf(box), surface })
      this.coverOf.set(man, new THREE.Box3().setFromObject(cover.mesh))
    }
    return group
  }

  /**
   * An enemy `man` of the ambushes `at` metres down the line, as the train nears: a bomber crouched on the rim of the
   * cut; the miner kneeling by the rail; or a rifleman or machine gunner crouched a pace beyond his cover, who rises
   * now and then to fire at the train once his group opens fire. A cover that does not stop a round does not hide him.
   */
  enemyAt(man, at) {
    const z = lineZ(at), side = Math.sign(man.x)
    const groundAt = (x, z) => this.heightAt(x, z)
    const looks = { front: { x: 0, z }, viewer: this.player, profile: 'distantFire' }
    const enemy = { man, at, parts: [], controllers: [] }
    if (man.bomber) {
      const { body, controller, parts } = makeBomber(bombers[man.bomber], { x: man.x, z, groundAt, yaw: side < 0 ? 0 : Math.PI,
        targets: this.defenders, onBurst: point => this.blast(point), landOn: (x, z) => this.landOn(x, z) })
      Object.assign(enemy, { body, parts, controllers: [controller] })
    } else if (man.miner) {
      const { body, view } = makeMiner({ x: man.x, z, groundAt, soldier: soldiers.german, ...looks })
      Object.assign(enemy, { body, parts: [view] })
      this.miner = enemy
    } else {
      const box = this.coverOf.get(man)
      const x = (side > 0 ? box.max.x : box.min.x) + side * ostrelj.beyondCover
      const nest = Boolean(man.soldier?.endsWith('Nest'))
      const { firearm, ...fight } = nest ? machineGunNest : {}
      const body = new FrontSoldier({ x, z, groundAt, firearm })
      body.goal = { x, z, cover: shelterOf(man.cover) }
      body.inCover = true
      const soldier = man.soldier ? soldiers[man.soldier] : { ...soldiers.german, dress: germanDressOf(this.germans++) }
      const fighter = new CoverFighter(body, { targets: this.defenders, range: ostrelj.enemyRange, ...fight,
        sees: (body, target) => this.sees(body, target), clearShot: (body, target) => this.clearShot(body, target) })
      Object.assign(enemy, { body, parts: [new CoverSoldierModel(body, { ...looks, soldier })], controllers: [fighter],
        fighter, nest })
    }
    this.add(enemy.body, ...enemy.parts)
    this.enemies.push(enemy)
    return enemy
  }

  /** An enemy opens fire, a rifleman or machine gunner at once, as all his group does. */
  engage(enemy) {
    enemy.engaged = true
    this.controllers.push(...enemy.controllers)
    enemy.fighter?.openFire()
  }

  /**
   * A rider calls out where the fire of each group that has opened it comes from, once its first round has flown and
   * the last message is gone: from behind the train if most of its men are, or else the side most of them are on,
   * right of it (+x) as it runs (-z), or left.
   */
  callOut() {
    if (this.ui.message || this.boarders.every(({ body }) => body.dead)) return
    const at = this.calls.findIndex(enemies => enemies.some(({ body }) => body.shotsFired > 0))
    if (at < 0) return
    const [enemies] = this.calls.splice(at, 1)
    const most = count => count * 2 > enemies.length
    const { fireFrom } = messages
    if (most(enemies.filter(({ at }) => at < this.travel).length)) return this.ui.showMessage(fireFrom.behind)
    this.ui.showMessage(most(enemies.filter(({ man }) => man.x > 0).length) ? fireFrom.right : fireFrom.left)
  }

  /** An enemy the train has left behind is out of the fight. */
  standDown(enemy) {
    enemy.engaged = false
    for (const controller of enemy.controllers) {
      const at = this.controllers.indexOf(controller)
      if (at >= 0) this.controllers.splice(at, 1)
    }
  }

  /** An enemy beyond the haze behind the train leaves the scene, with all his parts. */
  dismiss(enemy) {
    this.standDown(enemy)
    this.remove(enemy.body, ...enemy.parts)
    enemy.parts.forEach(part => part.end?.())
    this.seenAboard.delete(enemy.body)
    this.enemies.splice(this.enemies.indexOf(enemy), 1)
  }

  /**
   * The groups of the ambushes as the train comes (Left 4 Dead): each comes up once its first man is within the haze's
   * reach, and opens fire together as the train comes within `defence.open` of him; each man still alive is out of
   * the fight once the train is `behind` past him, a machine gunner `nestBehind`, as he fires on at its back, and gone
   * beyond the haze. The miner is called out once he comes out of the haze, if still alive.
   */
  ambush() {
    const { open, behind, nestBehind } = defence
    const sight = ostrelj.visibility.metres
    for (const ambush of this.ambushes) {
      const { group } = ambush
      if (!ambush.enemies && group.at - this.travel < sight && this.ready(group))
        ambush.enemies = menOf(group).map(({ man, at }) => this.enemyAt(man, at))
      if (ambush.enemies && !ambush.opened && this.travel >= group.at - open) {
        ambush.opened = true
        ambush.enemies.forEach(enemy => this.engage(enemy))
        this.calls.push(ambush.enemies)
      }
    }
    for (const enemy of [...this.enemies]) {
      const past = this.travel - enemy.at
      if (enemy.engaged && !this.station.enemies.includes(enemy) && past > (enemy.nest ? nestBehind : behind))
        this.standDown(enemy)
      if (past > sight) this.dismiss(enemy)
    }
    const { miner } = this
    if (miner?.body.alive && !this.minerCalled && miner.at - this.travel < ostrelj.visibility.clear) {
      this.minerCalled = true
      this.ui.showMessage(messages.miner)
    }
  }

  /** Whether the men of the ambush `group` have loaded. */
  ready(group) {
    return group === firstGroup || Boolean(this.learned.fight)
  }

  /** Whether the train stands at the water station. */
  get atWater() {
    return this.speed === 0 && Math.abs(this.travel - defence.water.at) <= 1
  }

  /** Whether the station's waves have all come and fallen. */
  get stationCleared() {
    const { next, enemies } = this.station
    return next === defence.station.waves.length && enemies.every(enemy => !enemy.body.alive)
  }

  /**
   * At the water station the train takes water for its seconds, while the station's ambush comes at it in waves: the
   * first as it stands, each next `lull` seconds after the last has fallen.
   */
  holdStation(dt) {
    const { water, station: { waves, lull } } = defence
    if (!this.atWater) return
    if (this.watering === undefined) this.ui.showMessage(messages.water)
    this.watering = (this.watering ?? 0) + dt
    if (this.watering >= water.seconds) this.watered = true
    const { station } = this
    if (station.next === waves.length || station.enemies.some(enemy => enemy.body.alive)) return
    station.lull -= dt
    if (station.lull > 0 || !this.learned.fight) return
    station.enemies = waves[station.next++].map(man => this.enemyAt(man, water.at + man.along))
    station.enemies.forEach(enemy => this.engage(enemy))
    this.calls.push(station.enemies)
    station.lull = lull
  }

  /**
   * Where the train must stop down the line: at the water station until it has taken water and the station's ambush
   * has fallen, before a living miner, before the next ambush while its men have yet to load, and at the end of the
   * fight, where it has broken through.
   */
  stops() {
    const { water, minerShort, length } = defence
    const stops = [length]
    if (!this.watered || !this.stationCleared) stops.push(water.at)
    if (this.miner?.body.alive) stops.push(this.miner.at - minerShort)
    if (!this.tree.done) stops.push(this.treeStop)
    // on a slow connection the next ambush waits for its men: the train stands short of where the group would come up
    // out of the haze, or as soon as it can once past there, rather than run by it unfought or have its men appear
    // close by; the game must work on the slowest connection (owner)
    const waiting = this.fighting && this.ambushes.find(({ enemies }) => !enemies)
    if (waiting && !this.ready(waiting.group)) stops.push(Math.max(waiting.group.at - ostrelj.visibility.metres, this.travel))
    return stops
  }

  /** Whether the train has stopped at the end of the line, at the front. */
  get atFront() {
    return this.speed === 0 && Math.abs(this.travel - defence.length) <= 1
  }

  /** Where the train stands before the felled fir, its locomotive `short` of it. */
  get treeStop() {
    const { at, short } = defence.tree
    return at + this.front - short
  }

  /** Whether the train stands before the felled fir. */
  get atTree() {
    return this.speed === 0 && Math.abs(this.travel - this.treeStop) <= 1
  }

  /**
   * The young fir felled across the line, lying on its branches, its butt to its `side`, pushed `progress` of the way
   * off the line by the riders, as far as `clear` of it on the other side; the work at it: its `crew`, whether it is
   * `cleared` and, with them back aboard, `done`. They walk `beside` the line, past the widest car, and climb up from
   * `below` the flat wagons' side.
   */
  felledFir() {
    const { at, side, size } = defence.tree
    const scale = size / 10, { slim } = ostrelj.firs
    const mesh = createFirTree({ size })
    mesh.scale.set(scale * slim, scale, scale * slim)
    // its top away from its butt, across the line
    mesh.rotation.set(0, 0, side * Math.PI / 2)
    const half = car => new THREE.Box3().setFromObject(car).max.x
    const widest = Math.max(...this.cars.map(half))
    const flat = half(this.cars[ostrelj.train.indexOf('narrow-flatcar')])
    this.tree = { mesh, z: lineZ(at), progress: 0, crew: [], called: false, cleared: false, done: false,
      clear: widest + .3, beside: widest + .5, below: flat + .25 }
    this.layTree()
    return mesh
  }

  /** The felled fir as far off the line as it has been pushed, its branches on the ground. */
  layTree() {
    const { mesh, z, progress, clear } = this.tree
    const { side, butt } = defence.tree
    const x = side * (butt - (butt + clear) * progress)
    mesh.position.set(x, this.heightAt(x, z) + .6, z)
  }

  /** How high the ground stands under `x`, `z` of the train, in its own coordinates, as a rider off it finds it. */
  groundAboard(x, z) {
    const at = new THREE.Vector3(x, 0, z).applyMatrix4(this.aboard)
    at.y = this.heightAt(at.x, at.z)
    return at.applyMatrix4(this.ashore).y
  }

  /**
   * The felled fir: called out once it comes out of the haze; with the train standing before it, the two foremost
   * riders get down and push it off the line, another taking the place of one who falls, the loader last. It moves as
   * fast as those pushing it, and the train stands until they are back aboard, whistling as it stops and as it goes on.
   */
  clearTree(dt) {
    const { tree } = this
    if (tree.done) return
    if (!tree.called && defence.tree.at - this.travel < ostrelj.visibility.clear) {
      tree.called = true
      this.ui.showMessage(messages.tree)
    }
    if (!this.atTree) return
    if (!tree.warned) {
      tree.warned = true
      this.sounds.whistle('stop')
    }
    // the riders' work there waits for its clips; the train stands before the fir until it is done
    if (!this.learned.fight) return
    // where the fir lies, in the train's own coordinates, which stay as it stands
    tree.local ??= new THREE.Vector3(0, 0, tree.z).applyMatrix4(this.ashore).z
    const working = () => tree.crew.filter(hand => hand.body.alive && hand.task !== 'aboard').length
    while (!tree.cleared && working() < 2) {
      const boarder = this.nextPusher()
      if (!boarder) break
      tree.crew.push(this.getDown(boarder))
    }
    for (const hand of tree.crew) if (hand.body.alive) this.work(hand, dt)
    tree.done = tree.cleared && !working()
    if (tree.done) this.sounds.whistle('go')
  }

  /** The rider to go to the fir next: the foremost of the living still aboard, the loader only when none else is. */
  nextPusher() {
    const free = this.boarders.filter(boarder => boarder.body.alive && !this.tree.crew.some(hand => hand.boarder === boarder))
    return free.filter(({ loader }) => !loader).sort((a, b) => a.body.z - b.body.z)[0] ?? free[0]
  }

  /**
   * A rider stops firing, puts his gun down on the wagon, and sets out for the fir: off the wagon on his side, along
   * the train, round the locomotive's front and to the fir's butt, where he stands beside the other.
   */
  getDown(boarder) {
    const { body, man } = boarder
    const at = this.controllers.indexOf(boarder.defender)
    if (at >= 0) this.controllers.splice(at, 1)
    const { crouched } = body
    body.crouched = false
    const { anim } = this.models.get(body), { weapon } = anim
    this.putDownGun(body, this.train.mesh)
    const { side, butt } = defence.tree, { local: z, beside } = this.tree
    const path = [{ x: man.side * beside, z: body.z }, { x: man.side * beside, z: z + 2.5 }, { x: side * (butt + 1), z: z + 1.5 },
      { x: side * (butt + .5), z: z + (this.tree.crew.length % 2 ? .35 : -.35) }]
    return { boarder, body, weapon, crouched, duck: anim.actions.crouch, task: 'out', path }
  }

  /**
   * A rider's work at the fir: running out; pushing it, its butt before him, as it moves; running back, once it
   * is off the line; climbing up onto his wagon; and back at his place, his gun in his hands, he fights on.
   */
  work(hand, dt) {
    const { body, boarder } = hand
    const { anim } = this.models.get(body)
    const { side, seconds } = defence.tree
    const { tree } = this
    const own = boarder.man.side, { place } = boarder
    if (hand.task === 'out') {
      if (!this.walkAlong(body, hand.path, true)) return
      hand.task = 'push'
      // he faces the fir across the line, his push his crouch
      body.yaw = side > 0 ? Math.PI : 0
      anim.actions.crouch = anim.actions.push
      body.crouched = true
    } else if (hand.task === 'push') {
      if (!tree.cleared) {
        tree.progress = Math.min(1, tree.progress + dt / seconds / 2)
        tree.cleared = tree.progress === 1
        this.layTree()
      }
      body.x = tree.mesh.position.x + side * .5
      if (!tree.cleared) return
      hand.task = 'back'
      body.crouched = false
      hand.path = [{ x: own * tree.beside, z: tree.local + 2.5 }, { x: own * tree.beside, z: place.z },
        { x: own * tree.below, z: place.z }]
    } else if (hand.task === 'back') {
      if (!this.walkAlong(body, hand.path, true)) return
      hand.task = 'climb'
      body.yaw = own > 0 ? Math.PI : 0
      this.fitClimb(body, this.floorHeight() - body.groundAt(body.x, body.z))
    } else if (hand.task === 'climb') {
      // a wound puts his climb off
      if (!hand.climbing) {
        body.attack('climb')
        hand.climbing = body.swing?.kind === 'climb'
        return
      }
      if (body.swing) return
      body.x = own * .75
      body.y = body.groundAt(body.x, body.z) + body.size.height / 2
      hand.task = 'home'
      hand.path = [{ x: place.x, z: place.z }]
    } else if (hand.task === 'home' && this.walkAlong(body, hand.path)) {
      hand.task = 'aboard'
      anim.hold(hand.weapon)
      anim.actions.crouch = hand.duck
      body.yaw = boarder.yaw
      body.crouched = hand.crouched
      // the loader goes back to the gun, the others to the fight
      if (boarder.defender) this.controllers.push(boarder.defender)
    }
  }

  /** Walks `body`, or runs him, through the points of `path`, dropping each he reaches; whether he has reached the last. */
  walkAlong(body, path, running = false) {
    while (path.length && Math.hypot(path[0].x - body.x, path[0].z - body.z) < .15) path.shift()
    if (!path.length) {
      body.steer({})
      return true
    }
    body.face(path[0])
    body.steer({ ahead: 1, running })
    return false
  }

  /**
   * His climb fitted to take his feet `rise` metres up, onto his wagon's floor, from the height the clip's wall would
   * take them.
   */
  fitClimb(body, rise) {
    const { anim, mesh } = this.models.get(body)
    const clip = anim.actions.climb.getClip()
    const probe = new THREE.AnimationMixer(anim.mixer.getRoot())
    probe.clipAction(clip).setLoop(THREE.LoopOnce, 1).play()
    const feetAt = time => {
      probe.setTime(time)
      return bodyBox(mesh).min.y
    }
    const climbs = feetAt(clip.duration - 1e-3) - feetAt(0)
    probe.stopAllAction()
    probe.uncacheRoot(probe.getRoot())
    const fitted = clip.clone()
    const hips = fitted.tracks.find(({ name }) => name.endsWith('Hips.position'))
    const start = hips.values[1], share = rise / climbs
    hips.values = hips.values.map((value, i) => i % 3 === 1 ? start + (value - start) * share : value)
    anim.actions.climb = anim.mixer.clipAction(fitted)
    body.actions.climb = fitted.duration
  }

  /** What a grenade comes down on at `x`, `z`: a car of the train where it runs, or else the ground. */
  landOn(x, z) {
    const ground = this.heightAt(x, z)
    const local = new THREE.Vector3(x, ground, z).applyMatrix4(this.ashore)
    const deck = this.decks.find(({ box: { min, max } }) => local.x > min.x && local.x < max.x && local.z > min.z && local.z < max.z)
    return deck ? new THREE.Vector3(local.x, deck.top, local.z).applyMatrix4(this.aboard).y : ground
  }

  /** A grenade bursts at `point`: it wounds or fells the player and the riders within its reach. */
  blast(point) {
    const { reach, damage } = ostrelj.blast
    for (const defender of this.defenders)
      if (defender.alive && Math.hypot(defender.x - point.x, defender.z - point.z) <= reach) defender.takeHit(damage)
  }

  /**
   * The gun heats and its loader may fall: the player is told once when its barrels grow too hot, and when he must
   * change its magazines alone, which takes him twice as long.
   */
  watchGun() {
    const { firearm } = this
    if (firearm.overheated && !this.warnedHot) this.ui.showMessage(messages.overheated)
    this.warnedHot = firearm.overheated
    const loader = this.boarders.find(boarder => boarder.loader)
    if (loader?.body.dead && !firearm.loaderDown) {
      firearm.loaderDown = true
      this.ui.showMessage(messages.loaderDown)
    }
  }

  /**
   * Each round of the gun splinters the wooden covers it passes through and, short of its reach and of a man, throws
   * up what stopped it: the ground, a cover or a house, or a car of the train's own; and it pins down the fighters it
   * strikes near.
   */
  showStrikes() {
    const { player } = this
    if (player.shotsFired === this.shotsSeen || !player.strike) return
    this.shotsSeen = player.shotsFired
    const { from, to, target } = player.strike
    for (const { fighter, body } of this.enemies)
      if (fighter && body.alive && Math.hypot(body.x - to.x, body.z - to.z) <= ostrelj.pin) fighter.pin()
    const way = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }
    const length = Math.hypot(way.x, way.y, way.z)
    const direction = { x: way.x / length, y: way.y / length, z: way.z / length }
    const along = d => ({ x: from.x + direction.x * d, y: from.y + direction.y * d, z: from.z + direction.z * d })
    for (const block of this.woodBlocks) {
      const entry = rayBoxEntry(from, direction, block)
      if (entry !== null && entry < length) this.impacts.burst(along(entry), 'wood')
    }
    if (target || length >= player.reach - .01) return
    const struck = this.shotBlocks.find(block => Math.abs((rayBoxEntry(from, direction, block) ?? Infinity) - length) < .01)
    const ground = to.y - this.heightAt(to.x, to.z) < .3
    this.impacts.burst(to, struck?.surface ?? (ground ? 'ground' : 'wood'))
  }

  /** The enemies a round can hit now, as the world and as the train sees them. */
  findTargets() {
    this.targets.length = 0
    this.targets.push(...this.enemies.map(({ body }) => body).filter(body => body.alive && body.exposed !== false))
    this.targetsAboard.length = 0
    for (const body of this.targets) {
      if (!this.seenAboard.has(body)) this.seenAboard.set(body, seenThrough(body, this.ashore))
      this.targetsAboard.push(this.seenAboard.get(body))
    }
    // the plane is the gun's, out of the riders' reach
    if (this.plane?.alive) this.targets.push(this.plane)
  }

  /**
   * The fight on the way: ambushes come and go, the station holds the train, a plane strafes it after the station and
   * the fight is won when it falls, or lost when the player or all riders fall.
   */
  fight(dt) {
    if (!this.learned.fight) this.loadLater('fight')
    this.ambush()
    this.holdStation(dt)
    this.clearTree(dt)
    this.callOut()
    this.findTargets()
    for (const enemy of this.enemies) if (!enemy.body.alive && !enemy.fallen) {
      enemy.fallen = true
      this.felled++
    }
    this.showStrikes()
    this.impacts.update(dt)
    // the enemies firing at the train are marked while the fight goes on
    this.marks.draw(this.camera, this.session.state === 'running'
      ? [...this.enemies.filter(enemy => enemy.engaged && enemy.body.alive).map(({ body }) => body),
        ...this.plane?.alive ? [this.plane] : []] : [])
    if (this.player.dead) return this.lose(messages.defeat)
    if (this.session.state !== 'running') return
    this.watchGun()
    const living = this.boarders.filter(({ body }) => body.alive).length
    if (!living) return this.defeat(messages.comradesLost)
    if (this.watered && this.stationCleared && !this.plane) this.launchPlane()
    if (this.atFront) this.victory(messages.victory(living, this.felled))
  }

  /**
   * Once the train has left the water station a plane comes in down the line and strafes it, pass after pass, until
   * the player brings it down; it aims at the train's cars, whose box in the train's own coordinates `strafed` keeps.
   */
  launchPlane() {
    const box = new THREE.Box3()
    for (const car of this.cars) box.expandByObject(car)
    box.applyMatrix4(this.ashore)
    const size = box.getSize(new THREE.Vector3())
    this.strafed = { middle: box.getCenter(new THREE.Vector3()), size: { length: size.x, height: size.y, width: size.z } }
    this.strafedTrain = new StrafedTarget({ men: this.boarders.map(({ body }) => body), share: airAttack.share })
    this.placeStrafed()
    const x = airAttack.aside, z = lineZ(this.travel) - airAttack.ahead
    const { body, model, guns } = makeInterceptor(airAttack.plane.description, { target: this.strafedTrain,
      clock: this.session.clock, groundAt: (x, z) => this.heightAt(x, z), x, y: this.heightAt(x, z) + airAttack.height, z,
      hitShare: airAttack.hitShare })
    this.plane = body
    this.add(body, model, guns)
    this.ui.showMessage(messages.plane)
  }

  /** The train's cars as the plane strafes them, where the moving train has carried them. */
  placeStrafed() {
    const { x, y, z } = this.strafed.middle.clone().applyMatrix4(this.aboard)
    this.strafedTrain.place({ x, y, z, size: this.strafed.size })
  }

  sceneUI() {
    if (!this.fighting) return ''
    return this.ui.scoreUI(messages.comrades, this.boarders.filter(({ body }) => body.alive).length)
  }

  update(dt) {
    if (this.train) {
      this.time += dt
      this.walkBoarders()
      this.move(dt)
      this.sounds.update(dt, this.travel)
      if (this.fighting) this.atGun()
      if (this.strafedTrain) this.placeStrafed()
    }
    super.update(dt)
    if (!this.train) return
    this.smoke.update(dt, this.time)
    if (this.fighting) this.fight(dt)
    // once he is at the gun, it is his eyes that see
    else if (!this.flakView) this.film()
    this.sun.position.set(this.camera.position.x - 30, 40, this.camera.position.z + 20)
    this.sun.target.position.set(0, 0, this.camera.position.z - 10)
  }

  /**
   * The train leaves once the last rider is aboard and the camera has seen the station off, the station saluting it
   * and seeing it off; then it runs down the line as its stretches and stops allow.
   */
  move(dt) {
    if (this.departsAt === undefined && this.boarders.every(boarder => boarder.aboard))
      this.departsAt = Math.max(this.time, lastShot) + ostrelj.ride.wait
    if (this.departsAt === undefined || this.time < this.departsAt) return
    if (!this.departed) {
      this.departed = true
      this.sounds.whistle('depart')
      this.seeOff()
    }
    if (!this.learned.farewell) this.loadLater('farewell')
    this.salute()
    this.cheer()
    this.speed = nextSpeed(this.speed, this.travel, dt, this.stops())
    this.travel += this.speed * dt
    this.placeTrain(this.travel)
    if (!this.fighting && this.travel >= ostrelj.camera.cut) this.endFilm()
  }
}

