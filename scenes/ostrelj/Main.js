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
import { createCrate } from '/core3d/geometry/index.js'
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

/**
 * Partisan Railway: a train of fighters leaves the forest station of Oštrelj for the front on a day of 1942, past the
 * Supreme Staff's wagons on the siding, and is lost in the forest; then it all begins again (owner, 2026-12-01). The
 * main line runs along z, the train leading towards -z; distances are in metres and chosen for the picture.
 */
export const ostrelj = {
  train: ['narrow-locomotive', 'narrow-boxcar', 'narrow-boxcar', 'narrow-flatcar', 'narrow-flatcar'],
  // the Supreme Staff's wagons stand on the siding, `x` from the main line, from `z`
  staff: { x: 4.5, z: 6, cars: ['narrow-boxcar', 'narrow-boxcar'] },
  // the 760 mm track, its model scaled to the wheels of the cars, laid from `from` to `to` along z
  track: { model: { file: 'railway/narrow-track/model.glb', scale: .8 }, from: -320, to: 60 },
  // the stony clearing of the station, `half` metres either side of the line, from `from` to `to`; firs beyond it
  clearing: { half: 14, from: -25, to: 40 },
  // the firs, `slim` of the shared fir's girth, leave a strip of `aside[0]` either side of the line for the camera and
  // cover the mountainsides out to `aside[1]`
  firs: { count: 1300, aside: [15, 165], from: -320, to: 70, apart: 3.5, slim: .45 },
  // the wooded mountains round the valley, as in Klekovača and Grmeč (owner, 2026-12-01): a heightmap of the country's
  // own relief, each pixel `cell` metres and its brightest `height` metres high, laid with its middle at `z`; the
  // valley floor stays level and the mountains rise out of it from `left` metres to the line's left (-x) and from
  // `right` to its right, at full height `rise` metres farther on
  relief: { file: 'yu-crop.png', cell: 2.6, height: 75, z: -130, left: 20, right: 30, rise: 55 },
  // the train leaves once the last fighter is aboard and the camera has seen the station off, `wait` seconds after
  // the one or the other, gathers speed for `start` seconds up to `speed` m/s, and the picture begins again once it
  // is `gone` metres down the line, hidden in the forest and the haze
  ride: { wait: 1.5, start: 8, speed: 9, gone: 230 },
  visibility: { metres: 170, clear: 60, color: morning.haze },
  // the camera is the eyes of a fighter late for the train (owner, 2026-12-01), through his `shots`, each `[second,
  // where his eyes are, what he looks at]`: he stands before the locomotive, to its right, as on the photograph of
  // the first partisan locomotive at Drvar, then walks along that side and up onto the platform to the others as they begin to board, his
  // head rising and falling `bob` metres at each of his `steps` a second. There he stops, and once the train is on
  // its way turns after it, within its first `follow` metres
  camera: {
    shots: [
      [0, [-2.2, 1.65, -24.5], [0, 1.8, -16]], [3, [-2.2, 1.65, -24.5], [0, 1.8, -16]],
      [9, [-4.2, 1.65, -16], [-4, 1.7, -6]], [15, [-5.4, 1.65, -6.5], [-3, 2.2, 4]],
      // up onto the platform
      [17.5, [-5, 2.7, -2.5], [-1.5, 2.2, 7]],
    ],
    bob: .025, steps: 1.8, follow: 8,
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
    [{ look: 'zimski', along: .2, side: 1, pose: 'sitGun' }, { look: 'mitraljezac', along: .55, side: -1, turn: .3 }],
  ],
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
const clipNames = ['idle', 'crouch', 'walk', ...Object.keys(poseClips)]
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

/** How far the train has gone at `time`: it waits, then gathers speed evenly, then runs at full speed. */
export function trainTravel(time, { wait, start, speed } = ostrelj.ride) {
  const moving = Math.max(0, time - wait)
  if (moving < start) return speed * moving * moving / (2 * start)
  return speed * start / 2 + speed * (moving - start)
}

export default class OstreljScene extends Scene3D {
  constructor() {
    // an animation to watch: no controls
    super({ canvasBackground: morning.sky, showControls: false })
  }

  async init() {
    const cars = [...ostrelj.train, ...ostrelj.staff.cars], loads = new Set(ostrelj.load.map(([kind]) => kind))
    const [, relief] = await this.session.keep(Promise.all([requestModels([...trainModelsOf(cars), trackModel,
      ...modelsOf(everyone), ...womenWear, houseModel(ostrelj.house.kind), ...[...loads].map(kind => warDebris[kind].model)]),
    getHeightData(`${assets.images}heightmaps/${ostrelj.relief.file}`)]))
    this.relief = relief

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
    this.time = 0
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
    if (!out) return this.bankAt(x)
    const { data, width, depth } = this.relief
    const u = THREE.MathUtils.clamp(x / cell + width / 2, 0, width - 1.001)
    const v = THREE.MathUtils.clamp((z - middle) / cell + depth / 2, 0, depth - 1.001)
    const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j
    const at = (a, b) => data[b * width + a]
    const top = THREE.MathUtils.lerp(at(i, j), at(i + 1, j), fu)
    const bottom = THREE.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), fu)
    // the heightmap's brightest pixel, white in all three channels, reads 765 / 12
    return this.bankAt(x) + out * THREE.MathUtils.lerp(top, bottom, fv) * height / (765 / 12)
  }

  /** The meadow of the valley and the mountains round it, and the station's trodden stony clearing. */
  ground() {
    const group = new THREE.Group()
    const geometry = new THREE.PlaneGeometry(400, 520, 100, 130).rotateX(-Math.PI / 2).translate(0, 0, -130)
    const { position } = geometry.attributes
    for (let i = 0; i < position.count; i++) position.setY(i, this.heightAt(position.getX(i), position.getZ(i)))
    geometry.computeVertexNormals()
    const meadow = new THREE.Mesh(geometry,
      new THREE.MeshLambertMaterial({ map: createTexture({ file: 'terrain/meadow.jpg', repeat: 60 }), color: 0xc9cfb4 }))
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

  /** Firs either side of the line and up the mountains, never on the clearing or the tracks, `apart` from each other. */
  forest() {
    const { count, aside: [near, far], from, to, apart, slim } = ostrelj.firs
    const { half, from: clearFrom, to: clearTo } = ostrelj.clearing
    const positions = []
    for (let tries = 0; positions.length < count && tries < count * 20; tries++) {
      const x = (Math.random() < .5 ? -1 : 1) * THREE.MathUtils.randFloat(near, far)
      const z = THREE.MathUtils.randFloat(from, to)
      if (z > clearFrom && z < clearTo && Math.abs(x) < half + 3) continue
      if (positions.some(p => Math.hypot(p.x - x, p.z - z) < apart)) continue
      positions.push({ x, y: this.heightAt(x, z), z })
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
    const flats = this.train.mesh.children.filter((_, i) => ostrelj.train[i] === 'narrow-flatcar')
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
      return { body, start, place, yaw, rests: !!poses[man.pose ?? 'stand'].rest, leaves: begin + order++ * apart }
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
    const locomotive = this.train.mesh.children[ostrelj.train.indexOf('narrow-locomotive')]
    const box = new THREE.Box3().setFromObject(locomotive)
    this.smoke = new Smoke({ num: 24, size: 1.4, maxRadius: .3, minVelocity: 1.5, maxVelocity: 3 })
    this.smoke.mesh.position.set(0, box.max.y, box.min.z + .8)
    this.train.mesh.add(this.smoke.mesh)
  }

  /**
   * The camera follows the late fighter's eyes through his shots while the train stands, his head bobbing as he
   * walks, and from the last turns after the train, `z` down the line, as it leaves.
   */
  film(travel, z) {
    const { bob, steps, follow } = ostrelj.camera
    const at = time => new THREE.Vector3().fromArray(shots[0].evaluate(Math.min(time, lastShot)))
    const [stand, look] = [at(this.time), new THREE.Vector3().fromArray(shots[1].evaluate(Math.min(this.time, lastShot)))]
    const pace = Math.min(1, stand.distanceTo(at(this.time - .1)) / .13)
    stand.y += Math.abs(Math.sin(this.time * steps * Math.PI)) * bob * pace
    this.camera.position.copy(stand)
    this.camera.lookAt(look.lerp(new THREE.Vector3(0, 1.5, z), THREE.MathUtils.smoothstep(travel, 0, follow)))
  }

  update(dt) {
    if (this.train) {
      this.time += dt
      this.walkBoarders()
    }
    super.update(dt)
    if (!this.train) return
    // the train leaves once the last rider is aboard and the camera has seen the station off; the crowd sees it off
    // from the moment the last is aboard
    if (this.departsAt === undefined && this.boarders.every(boarder => boarder.aboard))
      this.departsAt = Math.max(this.time, lastShot) + ostrelj.ride.wait
    let travel = this.departsAt === undefined ? 0 : trainTravel(this.time, { ...ostrelj.ride, wait: this.departsAt })
    if (this.departsAt !== undefined) this.cheer()
    if (travel > ostrelj.ride.gone) {
      this.time = 0
      this.departsAt = undefined
      for (const body of [...this.crowd, ...this.escort]) body.shoutAt = undefined
      this.resetBoarders()
      travel = 0
    }
    const z = this.home - travel
    this.train.mesh.position.z = z
    this.smoke.update(dt, this.time)
    this.film(travel, z)
    this.sun.position.set(this.camera.position.x - 30, 40, this.camera.position.z + 20)
    this.sun.target.position.set(0, 0, this.camera.position.z - 10)
  }
}
