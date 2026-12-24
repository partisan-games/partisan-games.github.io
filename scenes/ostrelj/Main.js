import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { dirLight, hemLight } from '/core3d/light.js'
import { morning } from '/core3d/morning.js'
import limitVisibility from '/core3d/visibility.js'
import { assets, isHandheld } from '/config.js'
import { getHeightData } from '/core3d/terrain/heightmap.js'
import { Smoke } from '/core3d/Particles.js'
import { trees, woodFir } from '/core3d/actor/nature/Tree.js'
import { requestModels } from '/core3d/assets/models.js'
import Train, { modelsOf as trainModelsOf } from '/core3d/actor/derived/Train.js'
import { character } from '/core/gameplay/bodies/characters/Character.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { texts } from '/scenes/texts.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { attackLabels } from '/core/io/keys.js'
import { uiTexts } from '/ui/texts.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import Defender from '/core/gameplay/controllers/Defender.js'
import { rayBoxEntry } from '/core/collision/ray.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import { models as coverModels } from '/core3d/actor/buildings/LineCover.js'
import { rurals } from '/core3d/actor/buildings/Rural.js'
import { narrowTrackModel } from '/core3d/actor/buildings/Railway.js'
import Impacts from '/core3d/actor/Impacts.js'
import EnemyMarks from './EnemyMarks.js'
import { airAttack } from './AirAttack.js'
import TrainSounds from '/core3d/actor/derived/TrainSounds.js'
import { stationSounds } from './stationSounds.js'
import Sound from '/core/io/audio/SoundSource.js'
import StrafedTarget from '/core/gameplay/bodies/aircraft/StrafedTarget.js'
import makeInterceptor from '/core3d/actor/aircraft/makeInterceptor.js'
import { advance, defence, slopeAt, stretchAt, trackHeight } from './defence.js'
import { lineZ, ostrelj, poses } from './settings.js'
import { facesOfMen, firstGroupModels, later, menModels } from './men.js'
import FelledFir from './FelledFir.js'
import Fighters from './Fighters.js'
import FlakPost, { flakModel } from './FlakPost.js'
import Ambushes from './Ambushes.js'
import StationFilm, { lastShot } from './StationFilm.js'
import { bank, bankAt, blockOf, covers, creek, forest, ground, groundAlong, hamlet, landHeight, platform, railLength, shadowPatch,
  houseModel, station, tracks, waterStation } from './world.js'
import blast from '/core/gameplay/blast.js'

const messages = texts.ostrelj
/** Where the fight begins, metres down the line, given in the address as `?at=` to try a part of it. */
const startAt = Number(new URLSearchParams(location.search).get('at')) || 0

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

// where the sun shines from, seen from what it lights near the camera on the line, as `update` keeps it
const sunFrom = new THREE.Vector3(-30, 40, 30)

export default class OstreljScene extends Scene3D {
  constructor() {
    super({ canvasBackground: morning.sky, usePointerLock: true, goal: messages.goal, reportText: messages.report,
      controlKeys: { [`${attackLabels.Space} or ${attackLabels.pointer}`]: uiTexts.controls.shoot }, controlModeChoice: fpsControlChoice() })
  }

  takeReplayAssets() {
    return this.takeReplayMeshes(this.terrain, this.terrain.meshes)
  }

  async init(retained) {
    const cars = [...ostrelj.train, ...ostrelj.staff.cars], loads = new Set(ostrelj.load.map(([kind]) => kind))
    const houseKinds = new Set([ostrelj.house.kind, ...defence.houses.map(({ kind }) => kind)])
    // what is played only later loads after it (`loadLater`)
    const [, relief] = await this.session.keep(Promise.all([requestModels([...trainModelsOf(cars), narrowTrackModel,
      ...menModels, ...[...houseKinds].map(houseModel), ...[...loads].map(kind => warDebris[kind].model),
      flakModel, trees[woodFir].model, ...firstGroupModels, ...coverModels, rurals['water-tower'].model, rurals['trestle-bridge'].model]),
    retained?.relief ?? getHeightData(`${assets.images}heightmaps/${ostrelj.relief.file}`)]))
    /** How high the ground stands at `x`, `z`. */
    this.heightAt = retained?.heightAt ?? landHeight(relief)

    hemLight({ ...morning.hemisphere, scene: this.scene })
    this.sun = dirLight({ scene: this.scene, target: new THREE.Object3D(), ...morning.sun, pos: [-30, 40, 20], area: 40, mapSize: 2048 })
    this.sun.castShadow = !isHandheld
    this.scene.add(this.sun.target)
    /** Whether one sees another through the haze. */
    this.inHaze = limitVisibility({ scene: this.scene, camera: this.camera, ...ostrelj.visibility })

    this.terrain = retained ?? { relief, heightAt: this.heightAt, meshes: [ground(this.heightAt), bank()] }
    this.addMesh(...this.terrain.meshes, tracks(0), tracks(ostrelj.staff.x, -55, 26), forest(this.heightAt))

    const staff = new Train(ostrelj.staff.cars)
    staff.mesh.position.set(ostrelj.staff.x, 0, ostrelj.staff.z)
    this.addMesh(staff.mesh)
    this.sounds = new TrainSounds({ emit: (file, options) => this.sceneAudio.emit(file, options), rail: railLength() })
    const loop = file => new Sound(file, { profile: 'ambience', loop: true, autoplay: true, beforeStart: true })
    this.birds = loop(stationSounds.birds)
    this.audioChildren.push({ sounds: [loop(stationSounds.wind), this.birds] })
    this.fighters = new Fighters(this)
    this.escort = ostrelj.escort.map(man => this.fighters.make({ ...man, face: facesOfMen.get(man) }, this.scene, Math.PI / 2))
    // he faces the line, across the bank's foot
    this.watcher = this.fighters.make({ ...ostrelj.watcher, face: facesOfMen.get(ostrelj.watcher), groundAt: bankAt },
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
    const stand = platform(this.floorHeight())
    this.onPlatform = stand.onPlatform
    this.addMesh(stand.mesh, station(this.onPlatform))
    // the crowd faces the train
    this.crowd = ostrelj.crowd.map(man => {
      const body = this.fighters.make({ ...man, face: facesOfMen.get(man), groundAt: this.onPlatform }, this.scene, 0)
      this.fighters.seat(body, this.scene)
      return body
    })
    this.film = new StationFilm(this)
    this.boardRiders()
    this.addSmoke()
    this.blockCars()
    /** The enemies a round can hit now: the living, and of those behind cover only the ones up to fire. */
    this.targets = []
    this.post = new FlakPost(this)
    this.player = this.post.player
    const village = hamlet(this.heightAt), lines = covers(this.heightAt), water = waterStation(this.heightAt, this.cars[0])
    /**
     * What stops a round besides the train and the ground: the covers that do and the hamlet's houses, each a box of
     * the `surface` a round strikes, of the kinds of `Impacts`; and the wooden covers rounds pass through.
     */
    this.shotBlocks = [...village.blocks, ...lines.blocks, ...water.blocks]
    this.woodBlocks = lines.wooden
    /** Where each man of the ambushes has his cover, a box in the world. */
    this.coverOf = lines.coverOf
    this.tree = new FelledFir(this)
    this.addMesh(village.mesh, lines.mesh, water.mesh, this.tree.mesh, creek())
    /** The enemies in the scene, each with his body, the parts the scene shows, his controllers and where he stands. */
    this.enemies = []
    this.ambushes = new Ambushes(this)
    /** How many enemies have fallen. */
    this.felled = 0
    this.time = 0
    this.travel = 0
    this.speed = 0
    Object.keys(later).forEach(part => this.fighters.loadLater(part))
    this.update(0)
  }

  /**
   * The start screen follows the station film. A replay opens at the gun, where the film normally ends.
   */
  // the station film plays the loaded world before the start screen
  get choiceWhileLoading() {
    return false
  }

  introduce() {
    if (this.replay) this.film.skip()
    else this.film.offerSkip()
    this.gameLoop.start()
  }

  /**
   * The picture ends as the train reaches the fight: the view cuts to the player at the gun, and the train stands still
   * under the start screen, seen from it (owner, 2026-12-04).
   */
  endFilm() {
    this.film.close()
    this.post.take()
    this.birds.stop()
    this.sounds.atGun()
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
    this.ambushes.skipTo(travel)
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

  /**
   * The cars as what stops a round and what a grenade lands on, in the train's own coordinates: the cars but the gun's
   * stop its rounds (`ownCars`), each a block as high as it stands, and a grenade falling on the train lands on a flat
   * wagon's floor or a car's roof (`decks`).
   */
  blockCars() {
    const gunCar = this.cars[ostrelj.train.lastIndexOf('narrow-flatcar')], floor = this.floorHeight()
    this.ownCars = this.cars.filter(car => car !== gunCar).map(car => blockOf(new THREE.Box3().setFromObject(car)))
    this.decks = this.cars.map((car, i) => {
      const box = new THREE.Box3().setFromObject(car)
      return { box, top: ostrelj.train[i] === 'narrow-flatcar' ? floor : box.max.y }
    })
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
      const body = this.fighters.make({ ...man, ...start, face: facesOfMen.get(man), groundAt, later: true }, this.train.mesh, 0)
      const yaw = (man.side > 0 ? 0 : Math.PI) + (man.turn ?? 0)
      this.fighters.seat({ ...body, x: place.x, z: place.z, yaw, groundAt }, this.train.mesh)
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

  /** The locomotive's smoke, rising from its chimney at the front. */
  addSmoke() {
    const locomotive = this.cars[ostrelj.train.indexOf('narrow-locomotive')]
    const box = new THREE.Box3().setFromObject(locomotive)
    this.smoke = new Smoke({ num: 24, size: 1.4, maxRadius: .3, minVelocity: 1.5, maxVelocity: 3 })
    this.smoke.mesh.position.set(0, box.max.y, box.min.z + .6)
    this.train.mesh.add(this.smoke.mesh)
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
    this.trigger = new TriggerKeys(this.player, input, this.post.firearm)
    this.controllers.push(new MouseLook(this.player), this.touchLook, this.trigger)
    this.impacts = new Impacts(this.scene)
    this.marks = new EnemyMarks()
    this.session.scope.add(() => this.marks.end())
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
      this.fighters.takeCover(boarder)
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
      if (gun.automatic) body.actions.attack = character.automaticSwing
      boarder.defender = new Defender(body, { enemies: this.targetsAboard, gun, sees, rises: false })
      this.controllers.push(boarder.defender)
    }
  }

  /** How far a round travels before the ground, a cover that stops it, a house or the train's own `cars` stop it. */
  obstacleAt(from, direction, reach, cars = this.ownCars) {
    let distance = groundAlong(this.heightAt, from, direction, reach)
    for (const block of this.shotBlocks) distance = Math.min(distance, rayBoxEntry(from, direction, block) ?? Infinity)
    // the cars in the train's own coordinates
    const start = new THREE.Vector3(from.x, from.y, from.z).applyMatrix4(this.ashore)
    const way = new THREE.Vector3(direction.x, direction.y, direction.z).transformDirection(this.ashore)
    for (const car of cars) distance = Math.min(distance, rayBoxEntry(start, way, car) ?? Infinity)
    return distance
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

  /**
   * Where the train must stop down the line: where the enemies stop it, before the felled fir until it is cleared, and
   * at the end of the fight, where it has broken through.
   */
  stops() {
    return [defence.length, ...this.ambushes.stops(), ...this.tree.done ? [] : [this.tree.stop]]
  }

  /** Whether the train has stopped at the end of the line, at the front. */
  get atFront() {
    return this.speed === 0 && Math.abs(this.travel - defence.length) <= 1
  }

  /** How high the ground stands under `x`, `z` of the train, in its own coordinates, as a rider off it finds it. */
  groundAboard(x, z) {
    const at = new THREE.Vector3(x, 0, z).applyMatrix4(this.aboard)
    at.y = this.heightAt(at.x, at.z)
    return at.applyMatrix4(this.ashore).y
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
    for (const { body, damage } of blast(point, this.defenders, 'grenade')) body.takeHit(damage)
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
    if (!this.fighters.learned.fight) this.fighters.loadLater('fight')
    this.loadPlane()
    this.ambushes.update()
    this.ambushes.holdStation(dt)
    this.ambushes.holdFir(dt)
    this.tree.update(dt)
    this.ambushes.callOut()
    this.findTargets()
    for (const enemy of this.enemies) if (!enemy.body.alive && !enemy.fallen) {
      enemy.fallen = true
      this.felled++
    }
    this.post.showStrikes()
    this.impacts.update(dt)
    // the enemies firing at the train are marked while the fight goes on
    this.marks.draw(this.camera, this.session.state === 'running'
      ? [...this.enemies.filter(enemy => enemy.engaged && enemy.body.alive).map(({ body }) => body),
        ...this.plane?.alive ? [this.plane] : []] : [])
    if (this.player.dead) return this.lose(messages.defeat)
    if (this.session.state !== 'running') return
    this.post.watch()
    const living = this.boarders.filter(({ body }) => body.alive).length
    if (!living) return this.defeat(messages.comradesLost)
    if (this.ambushes.watered && this.ambushes.stationCleared && this.planeReady && !this.plane) this.launchPlane()
    if (this.atFront) this.victory(messages.victory(living, this.felled))
  }

  /**
   * The plane's models load on the way to the water station, not before Start; it comes only once they are in, and a
   * failed load is tried again as the fight goes on.
   */
  loadPlane() {
    this.planeLoad ??= requestModels(airAttack.plane.models).then(() => {
      if (this.session.active) this.planeReady = true
    }, () => {
      this.planeLoad = null
    })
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
      clock: this.session.clock, groundAt: this.heightAt, x, y: this.heightAt(x, z) + airAttack.height, z,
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

  /** The enemies felled, and under them the comrades still on the train (owner). */
  sceneUI() {
    if (!this.fighting) return ''
    return this.ui.scoreUI(messages.score, this.felled, messages.comrades, this.boarders.filter(({ body }) => body.alive).length)
  }

  update(dt) {
    if (this.train) {
      this.time += dt
      this.film.walkBoarders()
      this.move(dt)
      this.sounds.update(dt, this.travel)
      if (this.fighting) this.post.follow()
      if (this.strafedTrain) this.placeStrafed()
    }
    super.update(dt)
    if (!this.train) return
    this.smoke.update(dt, this.time)
    if (this.fighting) this.fight(dt)
    // once he is at the gun, it is his eyes that see
    else if (!this.post.view) this.film.update()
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
      this.film.seeOff()
    }
    if (!this.fighters.learned.farewell) this.fighters.loadLater('farewell')
    this.film.salute()
    this.film.cheer()
    Object.assign(this, advance(this.speed, this.travel, dt, this.stops()))
    this.placeTrain(this.travel)
    if (!this.fighting && this.travel >= ostrelj.camera.cut) this.endFilm()
  }
}

