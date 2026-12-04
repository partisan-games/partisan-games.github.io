import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { dirLight, hemLight } from '/core3d/light.js'
import { morning } from '/core3d/morning.js'
import limitVisibility from '/core3d/visibility.js'
import { assets, isTouchScreen } from '/config.js'
import { getHeightData } from '/core3d/terrain/heightmap.js'
import { Smoke } from '/core3d/Particles.js'
import { createFirTrees } from '/core3d/geometry/trees.js'
import { createTexture } from '/core3d/helpers.js'
import { createCrate, createPlayerBox } from '/core3d/geometry/index.js'
import { salute } from '/core3d/actor/characters/salute.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import Train, { modelsOf as trainModelsOf } from '/core3d/actor/derived/Train.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import withClips, { modelsOf } from '/core3d/actor/characters/withClips.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as partisanLowpoly } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { description as sovietPartisan } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { variants } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { danica, jela, mira, wornModels, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import TownHouse, { modelOf as houseModel } from '/core3d/actor/buildings/TownHouse.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { texts } from '/scenes/texts.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { attackLabels } from '/core/io/keys.js'
import { uiTexts } from '/ui/texts.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import HeatedFirearm from '/core/gameplay/HeatedFirearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import CoverFighter from '/core/gameplay/controllers/CoverFighter.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { rayBoxEntry } from '/core/collision/ray.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import CoverSoldierModel, { flash, models as coverSoldierModels } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { loadPixelArt } from '/core3d/assets/pixelArt.js'
import { createRockPile, rockMaterial } from '/core3d/geometry/rocks.js'
import { createStoneWall, stoneWallMaterial } from '/core3d/geometry/stoneWall.js'
import Sandbags, { models as sandbagsModels } from '/core3d/actor/buildings/Sandbags.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import FlakView, { gunnerEye } from './FlakView.js'
import { covers, defence, nextSpeed, stretchAt } from './defence.js'

const messages = texts.ostrelj
/** A `Box3` as a block that a round may enter. */
const blockOf = ({ min, max }) => ({ x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2,
  size: { length: max.x - min.x, height: max.y - min.y, width: max.z - min.z } })
const flak = 'flakvierling-38'

/**
 * Partisan Railway: a train of fighters leaves the forest station of Oštrelj for the front on a day of 1942, past the
 * Supreme Staff's wagons on the siding (owner, 2026-12-01), and the player defends it on its way from the
 * anti-aircraft gun on its last wagon, through the stretches of `defence`. The main line runs along z, the train
 * leading towards -z, so it has travelled as many metres as it is short of its home; distances are in metres and
 * chosen for the picture.
 */
export const ostrelj = {
  train: ['narrow-locomotive', 'narrow-boxcar', 'narrow-boxcar', 'narrow-flatcar', 'narrow-flatcar'],
  // the Supreme Staff's wagons stand on the siding, `x` from the main line, from `z`
  staff: { x: 4.5, z: 6, cars: ['narrow-boxcar', 'narrow-boxcar'] },
  // the 760 mm track, its model scaled to the wheels of the cars, laid from `from` to `to` along z
  track: { model: { file: 'railway/narrow-track/model.glb', scale: .8 }, from: -1600, to: 60 },
  // the stony clearing of the station, `half` metres either side of the line, from `from` to `to`; firs beyond it
  clearing: { half: 14, from: -25, to: 40 },
  // the firs, `slim` of the shared fir's girth, leave a strip of `aside[0]` either side of the line for the camera and
  // cover the mountainsides out to `aside[1]`, `perMetre` of the line in the forest and the share of that in each
  // other stretch, as `thinned`
  firs: { perMetre: 3.3, aside: [15, 165], from: -1600, to: 70, apart: 3.5, slim: .45,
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
  // the first partisan locomotive at Drvar, then walks along that side and up onto the platform to the others as they begin to board, his
  // head rising and falling `bob` metres at each of his `steps` a second. There he stops and, once the train is on its
  // way, turns after it within its first `turn` metres; when it is `cut` metres down the line, he is at the gun
  camera: {
    shots: [
      [0, [-2.2, 1.65, -24.5], [0, 1.8, -16]], [3, [-2.2, 1.65, -24.5], [0, 1.8, -16]],
      [9, [-4.2, 1.65, -16], [-4, 1.7, -6]], [15, [-5.4, 1.65, -6.5], [-3, 2.2, 4]],
      // up onto the platform
      [17.5, [-5, 2.7, -2.5], [-1.5, 2.2, 7]],
    ],
    bob: .025, steps: 1.8, turn: 8, cut: 35,
  },
  // every man his own look of the partisans' and his own `pose` of `poses`, facing his own way (owner, 2026-12-01). The riders
  // walk out of the crowd one after another, `apart` seconds apart, to their places on each flat wagon, `along` its
  // length from the front and `side` -1 left or 1 right; they set out `from` beside the wagon, as far out as the
  // crowd stands; the first sets out `begin` seconds into the picture, as the late fighter comes up to them
  board: { begin: 12, apart: .9, from: [-3.6, -5.4] },
  // the raised platform the crowd stands on and the riders step from straight onto the wagons, as high as their floor:
  // from `edge` beside the line out to `out`, from `from` to `to` along it
  platform: { edge: -1.05, out: -8, from: -4, to: 24 },
  // the station as the photographs of Mlinište and Oštrelj show it: a log cabin past the platform's front end, facing
  // the line, the platform's load of barrels along its back, and beyond the siding a stony bank
  // rising `rise` metres from `foot` to `top` across the line, with firs on it
  house: { kind: 'cabin', x: -12, z: -9, turn: Math.PI / 2 },
  load: [['barrel', -7.3, -2.6], ['barrel', -7.5, -1.8, .4], ['barrel', -6.8, -2.2, 1], ['barrel', -7.4, 6.5],
    ['barrel', -7.6, 7.3, .7]],
  bank: { foot: 9, top: 32, rise: 5 },
  riders: [
    [{ look: 'strelac', along: .15, side: -1 }, { look: 'vuna', along: .35, side: 1, pose: 'sit' },
      { woman: 'zora', along: .6, side: -1, turn: .5 }, { look: 'indigo', along: .85, side: 1, turn: -.4, pose: 'ground' }],
    // the last wagon's men: one rides by the gun, the other is its `loader`
    [{ look: 'zimski', along: .12, side: 1, pose: 'sitGun' }, { look: 'mitraljezac', along: .32, side: -1, turn: .3, loader: true }],
  ],
  // the Flakvierling stands `along` the last wagon, the player at it, who takes it turned to `yaw`, ahead and to the
  // left, past the cars, which stop its fire; it reaches down to `pitch.min` and up to `pitch.max`
  gun: { along: .7, yaw: Math.PI * .8, pitch: { min: -Math.PI / 18, max: Math.PI * .45 } },
  // the enemies fire at the train from `range` metres
  enemyRange: 140,
  // a man lying on the bank across the line the whole time, watching the train
  watcher: { look: 'oker', x: 13, z: 14, pose: 'lie' },
  // men by the staff's wagons
  escort: [{ look: 'brkovi', x: 2.6, z: 2, turn: -.3, pose: 'salute' }, { woman: 'mira', x: 2.2, z: 9, turn: .2 },
    { look: 'sivi', x: 2.8, z: 14, turn: .4 }],
  // the crowd that stays on the platform and sees them off, each with his own gesture after the train now and then,
  // `cheer` seconds apart or so, and the first within the second number of seconds of its leaving
  crowd: [{ woman: 'jela', x: -4, z: 1, pose: 'wave' }, { look: 'lan', x: -5.5, z: 4, turn: .3, pose: 'sit' },
    { woman: 'danica', x: -3.8, z: 8, turn: -.2 }, { look: 'zelenkasti', x: -6, z: 11, pose: 'sitGun' },
    { look: 'smb', x: -4.5, z: 15, turn: .4, pose: 'ground' }, { look: 'snezna', x: -6.2, z: 19, turn: -.3, pose: 'salute' }],
  cheer: [5, 11],
}

/**
 * How a man stands, sits or lies, each a clip of his model's: the one he keeps (`rest`, played as his crouch), the
 * gesture he makes now and then after the train (`gesture`, played as his special), a crate `seat` of that height
 * under him, and whether he has put his gun down. A standing man rests as he stands and shouts.
 */
export const poses = {
  stand: { gesture: 'yell' },
  salute: { gesture: 'salute', unarmed: true },
  wave: { gesture: 'greet', unarmed: true },
  sit: { rest: 'sit', gesture: 'clap', seat: .5, unarmed: true },
  sitGun: { rest: 'sitGun', gesture: 'fist', seat: .6 },
  ground: { rest: 'ground', unarmed: true },
  lie: { rest: 'lie', unarmed: true },
}
/** The clips of the poses, by their animation files. */
const poseClips = { yell: 'Yelling', sit: 'Sitting Idle', sitGun: 'Sitting Gun Motion', ground: 'Sitting On Ground Idle',
  lie: 'Lying Idle', clap: 'Sitting Clap', fist: 'Sitting Fist Pump', greet: 'Standing Greeting', ...salute }

/** A description that also has the clips of every pose, under their pose names. */
const posing = description => {
  const animDict = { ...description.animDict, ...poseClips }
  return { ...description, animDict, model: { ...description.model, animDict } }
}
const clipNames = ['idle', 'crouch', 'walk', 'hit', 'dead', ...Object.keys(poseClips)]
/**
 * Each look's man, by the model the look dresses, with the clips the scene plays, each model loaded once with all of
 * them; and the look's gun, unless his pose has put it down. A `woman` of the Partisans, a fifth to a quarter of them
 * (owner, 2026-12-02), is in her own clothes, with her own gun.
 */
const figures = new Map([partisan, resistanceFighter, partisanLowpoly, sovietPartisan].map(description =>
  [description.model.file, withClips(posing(description), clipNames)]))
const women = Object.fromEntries(Object.entries({ danica, jela, mira, zora }).map(([name, { description }]) =>
  [name, withClips(posing(description), clipNames)]))
const figureOf = ({ look, woman }, pose = 'stand') => {
  const figure = woman ? women[woman] : figures.get(variants[look].model.file)
  const gun = woman ? figure.twoHandedWeapon : variants[look].weapon.model
  return { ...figure, twoHandedWeapon: poses[pose].unarmed ? undefined : gun }
}
const womenWear = wornModels([danica, jela, mira, zora])
const everyone = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher].map(man => figureOf(man))
const trackModel = ostrelj.track.model
/** Where the camera stands and what it looks at, each second of its shots before the train leaves. */
const shots = ['stand', 'look'].map((_, k) => new THREE.CubicInterpolant(ostrelj.camera.shots.map(([second]) => second),
  ostrelj.camera.shots.flatMap(shot => shot[k + 1]), 3, new Float32Array(3)))
const lastShot = ostrelj.camera.shots.at(-1)[0]

export default class OstreljScene extends Scene3D {
  constructor() {
    super({ canvasBackground: morning.sky, usePointerLock: true, intro: messages.intro, reportText: messages.report,
      controlKeys: { [attackLabels.pointer]: uiTexts.controls.shoot } })
  }

  async init() {
    const cars = [...ostrelj.train, ...ostrelj.staff.cars], loads = new Set(ostrelj.load.map(([kind]) => kind))
    const houseKinds = new Set([ostrelj.house.kind, ...defence.houses.map(({ kind }) => kind)])
    const [, relief, flashPicture] = await this.session.keep(Promise.all([requestModels([...trainModelsOf(cars), trackModel,
      ...modelsOf(everyone), ...womenWear, ...[...houseKinds].map(houseModel), ...[...loads].map(kind => warDebris[kind].model),
      guns[flak].model, ...coverSoldierModels, ...sandbagsModels]),
    getHeightData(`${assets.images}heightmaps/${ostrelj.relief.file}`), loadPixelArt(flash.picture)]))
    this.relief = relief
    this.flashPicture = flashPicture

    hemLight({ ...morning.hemisphere, scene: this.scene })
    this.sun = dirLight({ scene: this.scene, target: new THREE.Object3D(), ...morning.sun, pos: [-30, 40, 20], area: 40, mapSize: 2048 })
    this.sun.castShadow = !isTouchScreen
    this.scene.add(this.sun.target)
    limitVisibility({ scene: this.scene, camera: this.camera, ...ostrelj.visibility })

    this.addMesh(this.ground(), this.bank(), this.tracks(0), this.tracks(ostrelj.staff.x, -40, 40), this.forest())

    const staff = new Train(ostrelj.staff.cars)
    staff.mesh.position.set(ostrelj.staff.x, 0, ostrelj.staff.z)
    this.addMesh(staff.mesh)
    this.outfits = new Map()
    this.escort = ostrelj.escort.map(man => this.fighter(man, this.scene, Math.PI / 2))
    // he faces the line, across the bank's foot
    this.fighter({ ...ostrelj.watcher, groundAt: x => this.bankAt(x) }, this.scene, Math.PI)

    this.train = new Train(ostrelj.train)
    /** The cars from the locomotive back, before riders, smoke and the gun join them in the train's group. */
    this.cars = [...this.train.mesh.children]
    this.addMesh(this.train.mesh)
    this.addMesh(this.platform(), this.station())
    // the crowd faces the train
    this.crowd = ostrelj.crowd.map(man => {
      const body = this.fighter({ ...man, groundAt: this.onPlatform }, this.scene, 0)
      this.seat(body, this.scene)
      return body
    })
    this.home = this.train.mesh.position.z
    this.boardRiders()
    this.addSmoke()
    this.mountGun()
    /** What stops a round besides the train: the covers that do and the hamlet's houses, each a box. */
    this.shotBlocks = []
    this.addMesh(this.hamlet(), this.covers())
    this.enemies = []
    /** The view and controller of each enemy, which leave with him. */
    this.enemyParts = new Map()
    /** The enemies a round can hit now: the living, and of those behind cover only the ones up to fire. */
    this.targets = []
    this.placePlayer()
    this.ambushes = defence.ambushes.map(ambush => ({ ...ambush, soldier: null }))
    this.time = 0
    this.travel = 0
    this.speed = 0
    this.update(0)
  }

  /**
   * How high the ground stands at `x`, `z`: the bank beyond the siding and, past the valley floor, the mountains of
   * the heightmap, its pixels blended between their neighbours.
   */
  heightAt(x, z) {
    const { cell, height, z: middle, left, right, rise } = ostrelj.relief
    const near = x < 0 ? left : right
    const out = THREE.MathUtils.smoothstep(Math.abs(x), near, near + rise)
    if (!out) return this.bankAt(x) + this.cutAt(x, z)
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
    return this.bankAt(x) + this.cutAt(x, z) + out * THREE.MathUtils.lerp(top, bottom, fv) * height / (765 / 12)
  }

  /** How high the walls of the cut stand at `x`, `z`, rising from their foot to their rim, and easing in at its ends. */
  cutAt(x, z) {
    const { from, to } = defence.stretches.find(({ name }) => name === 'cut')
    const { foot, rim, height } = defence.cut
    const travel = this.home - z
    const ends = THREE.MathUtils.smoothstep(travel, from, from + 30) * (1 - THREE.MathUtils.smoothstep(travel, to - 30, to))
    return ends * THREE.MathUtils.smoothstep(Math.abs(x), foot, rim) * height
  }

  /** The meadow of the valley and the mountains round it, and the station's trodden stony clearing. */
  ground() {
    const group = new THREE.Group()
    const { from: start, to: end } = ostrelj.firs
    const length = end - start + 100
    const geometry = new THREE.PlaneGeometry(400, length, 100, Math.round(length / 4))
      .rotateX(-Math.PI / 2).translate(0, 0, (start + end) / 2)
    const { position } = geometry.attributes
    for (let i = 0; i < position.count; i++) position.setY(i, this.heightAt(position.getX(i), position.getZ(i)))
    geometry.computeVertexNormals()
    const grass = createTexture({ file: 'terrain/meadow.jpg', repeat: 60 })
    // the grass keeps its size down the long line
    grass.repeat.y = 60 * length / 400
    const meadow = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map: grass, color: 0xc9cfb4 }))
    const { half, from, to } = ostrelj.clearing
    const stones = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, to - from),
      new THREE.MeshLambertMaterial({ map: createTexture({ file: 'terrain/rocks.jpg', repeat: 6 }), color: 0xb8b4aa }))
    stones.rotation.x = -Math.PI / 2
    stones.position.set(0, .01, (from + to) / 2)
    for (const mesh of [meadow, stones]) {
      mesh.receiveShadow = true
      mesh.material.map.colorSpace = THREE.SRGBColorSpace
      group.add(mesh)
    }
    return group
  }

  /** The raised stone platform beside the main line, as high as the flat wagons' floor, so men step across onto them. */
  platform() {
    const floor = this.floorHeight()
    const { edge, out, from, to } = ostrelj.platform
    this.onPlatform = (x, z) => x < edge && x > out && z > from && z < to ? floor : 0
    const map = createTexture({ file: 'terrain/rocks.jpg', repeat: 3 })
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
    const map = createTexture({ file: 'terrain/rocks.jpg', repeat: 1 })
    map.colorSpace = THREE.SRGBColorSpace
    map.repeat.set((top - foot) / 6, (to - from) / 6)
    const bank = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map, color: 0x9a9888, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    bank.receiveShadow = true
    return bank
  }

  /** How high the flat wagons' floor is: the top of their bed, the part with the dirt picture. */
  floorHeight() {
    let floor = 0
    this.train.mesh.traverse(part => {
      if (part.isMesh && /grnd/.test(part.material.name)) floor = new THREE.Box3().setFromObject(part).max.y
    })
    return floor
  }

  /** A line of track `x` from the main line, from `from` to `to` along z, its model laid end to end. */
  tracks(x, from = ostrelj.track.from, to = ostrelj.track.to) {
    const piece = loadedModel(trackModel)
    const length = new THREE.Box3().setFromObject(piece).getSize(new THREE.Vector3()).x
    const group = new THREE.Group()
    for (let z = from + length / 2; z - length / 2 < to; z += length) {
      const segment = piece.clone(true)
      // the model runs along x
      segment.rotation.y = Math.PI / 2
      segment.position.set(x, 0, z)
      group.add(segment)
    }
    return group
  }

  /**
   * Firs either side of the line and up the mountains, never on the clearing or the tracks, `apart` from each other,
   * thinner on the stretches out of the forest.
   */
  forest() {
    const { perMetre, aside: [near, far], from, to, apart, slim, thinned } = ostrelj.firs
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
      if (Math.random() > thinned[stretchAt(this.home - z).name]) continue
      if (near10(z).some(p => Math.hypot(p.x - x, p.z - z) < apart)) continue
      const fir = { x, y: this.heightAt(x, z), z }
      positions.push(fir)
      const cell = Math.floor(z / 10)
      placed.set(cell, [...placed.get(cell) ?? [], fir])
    }
    // the shared firs are broad cones; these are drawn slimmer, their places unchanged
    const firs = createFirTrees(positions.map(({ x, y, z }) => ({ x: x / slim, y, z: z / slim })))
    firs.scale.set(slim, 1, slim)
    return firs
  }

  /**
   * A partisan in his `look`, or a `woman` in her own clothes, at `x`, `z` of `parent` on the ground it gives, facing `yaw` turned by his own `turn`, in
   * his `pose`, which he takes at once unless `later`: its resting clip plays as his crouch and its gesture as his
   * special. His clips start at their own moments, so no two breathe together.
   */
  fighter({ look, woman, x, z, groundAt = () => 0, pose = 'stand', turn = 0, later = false }, parent, yaw) {
    const { rest, gesture } = poses[pose]
    const { body, model } = makeCharacter(figureOf({ look, woman }, pose), { x, z, groundAt })
    const { actions } = model.anim
    if (rest) actions.crouch = actions[rest]
    if (gesture) {
      actions.special = actions[gesture]
      body.actions.special = body.actions[gesture]
    }
    body.yaw = yaw + turn
    body.pose = pose
    if (rest && !later) body.crouched = true
    if (look) {
      const { outfit, hatColor, dress } = variants[look]
      dressFighter(model.mesh, outfit, this.outfits, hatColor)
      dress?.(model.mesh)
    }
    this.add(body, model)
    model.anim?.mixer.setTime(Math.random() * 3)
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
      flats.find(({ box }) => x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z)?.floor ?? this.onPlatform(x, z)
    const { begin, apart, from: [near, far] } = ostrelj.board
    let order = 0
    this.boarders = flats.flatMap(({ box }, i) => ostrelj.riders[i].map((man, k) => {
      const place = { x: man.side * .45, z: box.min.z + (box.max.z - box.min.z) * man.along }
      const start = { x: k % 2 ? near : far, z: place.z + (k % 2 ? 1.2 : -1.2) }
      const body = this.fighter({ ...man, ...start, groundAt, later: true }, this.train.mesh, 0)
      const yaw = (man.side > 0 ? 0 : Math.PI) + (man.turn ?? 0)
      this.seat({ ...body, x: place.x, z: place.z, yaw, groundAt }, this.train.mesh)
      return { body, start, place, yaw, rests: !!poses[man.pose ?? 'stand'].rest, leaves: begin + order++ * apart,
        loader: Boolean(man.loader) }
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
   * The crowd and the staff's men see the moving train off, each who has a gesture making it now and then, at his own
   * times.
   */
  cheer() {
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
    this.smoke.mesh.position.set(0, box.max.y, box.min.z + .8)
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
    this.camera.position.copy(stand)
    this.camera.lookAt(look.lerp(new THREE.Vector3(0, 1.5, this.train.mesh.position.z),
      THREE.MathUtils.smoothstep(this.travel, 0, turn)))
  }

  /**
   * The Flakvierling on the last wagon, `along` it from its front, its barrels to the rear while the train stands. The
   * cars before it stop its rounds, each as high as it stands, a block in the train's own coordinates.
   */
  mountGun() {
    this.ownCars = this.cars.slice(0, -1).map(car => blockOf(new THREE.Box3().setFromObject(car)))
    const car = this.cars.at(-1)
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
    const height = 1.8, strikeHeight = .9
    this.player = new Character({ size: { length: .4, height, width: .4 }, strikeHeight, walks: false,
      // a round a frame: the swing of a shot is over within the frame it is fired
      actions: { attack: 1 / 60 }, yaw: -Math.PI / 2, pitchRange: ostrelj.gun.pitch, targets: this.targets,
      obstacleAt: (from, direction, reach) => this.obstacleAt(from, direction, reach),
      groundAt: () => this.train.mesh.position.y + this.gun.position.y + this.gunEye.y - height * strikeHeight })
    this.atGun()
  }

  /** Where the gunner's eyes are over the ground, as the gun is turned to the player's look. */
  eyeAt() {
    const { gun, gunEye, train } = this
    const turn = this.player.yaw + Math.PI / 2
    const cos = Math.cos(turn), sin = Math.sin(turn)
    return { x: train.mesh.position.x + gun.position.x + gunEye.x * cos + gunEye.z * sin,
      z: train.mesh.position.z + gun.position.z - gunEye.x * sin + gunEye.z * cos }
  }

  /** The player, and the gun turned his way, where the moving train has carried them. */
  atGun() {
    const { x, z } = this.eyeAt()
    Object.assign(this.player, { x, z })
    this.player.y = this.player.supportHeight + this.player.size.height / 2
    this.gun.rotation.y = this.player.yaw + Math.PI / 2
  }

  /**
   * Once the train is on its way the late fighter is at the gun and the fight begins: he is told what lies ahead, and
   * the mouse turns the gun and fires it. The gun of the world is hidden; he sees his own, over the world. The enemies
   * fire at him and at the riders.
   */
  startFight() {
    this.fighting = true
    this.player.yaw = ostrelj.gun.yaw
    this.atGun()
    this.ui.showMessage(messages.ambush)
    const input = new Input(inputLayouts.firstPerson)
    this.firearm = new HeatedFirearm(firearmOf('flakvierling38'))
    this.trigger = new TriggerKeys(this.player, input, this.firearm)
    this.flakView = new FlakView(this.player, guns[flak].model)
    this.session.scope.add(() => this.disposeScene(this.flakView.overlay.scene))
    this.controllers.push(new MouseLook(this.player), new TouchLook(this.player), this.trigger)
    const playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }),
      attackSound: 'aircraft-gun.mp3', attackProfile: 'cannon' })
    this.audioPlayer = () => playerModel
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera, weaponSrc: null, behind: 0,
      readiness: () => this.firearm.readiness }))
    this.gun.visible = false
    /** Whom the enemies fire at: the player and the riders, whose bodies ride the train in its own coordinates. */
    this.defenders = [this.player, ...this.boarders.map(({ body }) => this.riderInWorld(body))]
  }

  /** A rider as the enemies see him: where the train has carried him, falling as his body does. */
  riderInWorld(body) {
    const { position } = this.train.mesh
    return {
      get x() {
        return position.x + body.x
      },
      get y() {
        return position.y + body.y
      },
      get z() {
        return position.z + body.z
      },
      get alive() {
        return body.alive
      },
      takeHit: (damage, source) => body.takeHit(damage, source),
    }
  }

  /** How far a round travels before a cover that stops it, a house or the train's own cars stop it. */
  obstacleAt(from, direction, reach) {
    let distance = reach
    for (const block of this.shotBlocks) distance = Math.min(distance, rayBoxEntry(from, direction, block) ?? Infinity)
    const { position } = this.train.mesh
    const aboard = { x: from.x - position.x, y: from.y - position.y, z: from.z - position.z }
    for (const car of this.ownCars) distance = Math.min(distance, rayBoxEntry(aboard, direction, car) ?? Infinity)
    return distance
  }

  /** The houses of the hamlet by the line, each a block that stops a round. */
  hamlet() {
    const group = new THREE.Group()
    for (const { at, x, kind } of defence.houses) {
      const house = new TownHouse(kind).mesh
      const z = this.home - at
      house.position.set(x, this.heightAt(x, z), z)
      // its front, +z, to the line
      house.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
      group.add(house)
      this.shotBlocks.push(blockOf(new THREE.Box3().setFromObject(house)))
    }
    group.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
    return group
  }

  /** The cover of each enemy of the ambushes, between him and the line, `across` its line of fire. */
  covers() {
    const group = new THREE.Group()
    const map = createTexture({ file: 'terrain/rocks.jpg', repeat: 1 })
    map.colorSpace = THREE.SRGBColorSpace
    const materials = { rocks: rockMaterial(map), wall: stoneWallMaterial() }
    for (const { at, x, cover } of defence.ambushes) {
      const z = this.home - at
      const mesh = this.coverOf(cover, materials)
      mesh.position.set(x, this.heightAt(x, z), z)
      group.add(mesh)
      if (covers[cover].stops) this.shotBlocks.push(blockOf(new THREE.Box3().setFromObject(mesh)))
    }
    group.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
    return group
  }

  /** A cover of `kind`, its length along the line. */
  coverOf(kind, materials) {
    const { across } = covers[kind]
    if (kind === 'rocks') return createRockPile({ width: across, height: covers.rocks.high, material: materials.rocks })
    if (kind === 'wall') {
      const wall = createStoneWall({ length: across, height: covers.wall.high, material: materials.wall })
      wall.rotation.y = Math.PI / 2
      return wall
    }
    if (kind === 'sandbags') {
      const bags = new Sandbags().mesh
      bags.rotation.y = Math.PI / 2
      return bags
    }
    const crates = new THREE.Group()
    for (const along of [-.42, .42]) {
      const crate = createCrate({ width: .8, height: covers.crates.high, depth: .8 })
      crate.position.z = along
      crates.add(crate)
    }
    return crates
  }

  /**
   * An enemy of an ambush comes up as the train nears, crouched a pace behind his cover, and rises now and then to
   * fire at the train; one the train has left far behind is out of the fight. A cover that does not stop a round does
   * not hide him.
   */
  ambush() {
    for (const ambush of this.ambushes) {
      if (!ambush.soldier && !ambush.over && ambush.at - this.travel < defence.ahead) ambush.soldier = this.enemyAt(ambush)
      if (ambush.soldier && this.travel - ambush.at > defence.behind) {
        this.withdraw(ambush.soldier)
        ambush.soldier = null
        ambush.over = true
      }
    }
    const { miner } = defence
    if (!this.miner && miner.at - this.travel < defence.ahead) this.miner = this.enemyAt({ at: miner.at, x: miner.x, cover: null })
    // he is called out once he comes out of the haze, if still alive
    if (this.miner?.alive && !this.minerCalled && miner.at - this.travel < ostrelj.visibility.clear) {
      this.minerCalled = true
      this.ui.showMessage(messages.miner)
    }
  }

  /** An enemy at `at` down the line and `x` aside, behind his `cover`, or, with none, kneeling in the open. */
  enemyAt({ at, x, cover }) {
    const z = this.home - at
    const behind = cover ? Math.sign(x) * .8 : 0
    const soldier = new FrontSoldier({ x: x + behind, z, groundAt: (px, pz) => this.heightAt(px, pz) })
    soldier.goal = { x: soldier.x, z, cover: cover && covers[cover].stops ? covers[cover].high : 0 }
    soldier.inCover = true
    const view = new CoverSoldierModel(soldier, { flashPicture: this.flashPicture, front: { x: 0, z }, viewer: this.player })
    this.add(soldier, view)
    // a miner lays his charge and does not fire
    const fighter = cover && new CoverFighter(soldier, { targets: this.defenders, range: ostrelj.enemyRange })
    if (fighter) this.controllers.push(fighter)
    this.enemies.push(soldier)
    this.enemyParts.set(soldier, { view, fighter })
    return soldier
  }

  withdraw(soldier) {
    const { view, fighter } = this.enemyParts.get(soldier)
    this.remove(soldier, view)
    if (fighter) this.controllers.splice(this.controllers.indexOf(fighter), 1)
    this.enemies.splice(this.enemies.indexOf(soldier), 1)
    this.enemyParts.delete(soldier)
  }

  /**
   * Where the train must stop down the line: at the water station until it has taken water, before a living miner, and
   * at the end of the fight, where it has broken through.
   */
  stops() {
    const { water, miner, length } = defence
    const stops = [length]
    if (!this.watered) stops.push(water.at)
    if (this.miner?.alive) stops.push(miner.at - miner.short)
    return stops
  }

  /** The train takes water for its seconds once it stands at the station. */
  takeWater(dt) {
    const { water } = defence
    if (this.watered || this.speed > 0 || Math.abs(this.travel - water.at) > 1) return
    if (!this.watering) this.ui.showMessage(messages.water)
    this.watering = (this.watering ?? 0) + dt
    if (this.watering >= water.seconds) this.watered = true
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
    if (loader?.body.dead && !this.loaderDown) {
      this.loaderDown = true
      firearm.reload *= 2
      this.ui.showMessage(messages.loaderDown)
    }
  }

  /** The fight on the way: ambushes come and go, and the train breaks through, or the player or all riders fall. */
  fight(dt) {
    this.ambush()
    this.takeWater(dt)
    this.targets.length = 0
    this.targets.push(...this.enemies.filter(enemy => enemy.alive && enemy.exposed !== false))
    this.flakView.update(dt)
    if (this.player.dead) return this.lose(messages.defeat)
    if (this.session.state !== 'running') return
    this.watchGun()
    if (this.boarders.every(({ body }) => body.dead)) return this.defeat(messages.comradesLost)
    if (this.travel >= defence.length - 1) this.victory(messages.victory)
  }

  update(dt) {
    if (this.train) {
      this.time += dt
      this.walkBoarders()
      this.move(dt)
      if (this.fighting) this.atGun()
    }
    super.update(dt)
    if (!this.train) return
    this.smoke.update(dt, this.time)
    if (this.fighting) this.fight(dt)
    else this.film()
    this.sun.position.set(this.camera.position.x - 30, 40, this.camera.position.z + 20)
    this.sun.target.position.set(0, 0, this.camera.position.z - 10)
  }

  /**
   * The train leaves once the last rider is aboard and the camera has seen the station off, the crowd seeing it off
   * from the moment the last is aboard; then it runs down the line as its stretches and stops allow.
   */
  move(dt) {
    if (this.departsAt === undefined && this.boarders.every(boarder => boarder.aboard))
      this.departsAt = Math.max(this.time, lastShot) + ostrelj.ride.wait
    if (this.departsAt === undefined) return
    this.cheer()
    if (this.time < this.departsAt) return
    this.speed = nextSpeed(this.speed, this.travel, dt, this.stops())
    this.travel += this.speed * dt
    this.train.mesh.position.z = this.home - this.travel
    if (!this.fighting && this.travel >= ostrelj.camera.cut) this.startFight()
  }

  render() {
    super.render()
    if (this.fighting && this.player.alive) this.flakView.render(this.renderer, this.camera.aspect)
  }
}

