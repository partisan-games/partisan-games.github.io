import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import Input from '/core/io/Input.js'
import FreePlane, { potezHandling } from '/core/gameplay/bodies/aircraft/FreePlane.js'
import FreePlaneKeys from '/core/gameplay/controllers/FreePlaneKeys.js'
import WarplaneModel from '/core3d/actor/aircraft/WarplaneModel.js'
import { aircraft } from '/core3d/actor/aircraft/ww2Aircraft.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { heightfield } from '/core3d/terrain/heightfield.js'
import { createSun, hemLight } from '/core3d/light.js'
import { texts } from '/scenes/texts.js'
import { isLocalCoinHost } from '/ui/DevelopmentCoins.js'
import { loadLand, places } from './land.js'
import { armoredTrainOn, batteryAt, Column, convoy, TargetView, targetModels } from './targets.js'
import stripOn, { stripBetween } from './strip.js'
import blast from '/core/gameplay/blast.js'
import { toughness } from '/core/gameplay/durability.js'
import GroundFire, { trainFire, vehicleFire } from './groundFire.js'
import RearGun from './rearGun.js'
import ForwardGun from './forwardGun.js'
import Sound from '/core/io/audio/SoundSource.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import Pursuer from './pursuer.js'
import createVillages, { villageModels } from './villages.js'
import Tracks from './tracks.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import BombMark from './bombMark.js'
import groundMaterial, { withElevation } from './groundMaterial.js'
import InfantryView, { infantryAround, infantryFire, infantryModels, marcher } from './infantry.js'

const text = texts.kozara

/** The Potez 25 in its olive green, the catalogue's first look of it. */
const potez = aircraft['potez-25'].looks[0].value.model
/** The Focke-Wulf that chases it home. */
const focke = aircraft['fw-189'].description.model

/** The hills of Kozara the plane flies over: `size` metres square, in squares of `cell` metres. */
/** Squares of the land's mesh, in its height samples: every other one, as far as the eye tells them apart. */
const meshStep = 2
/**
 * The bombs Mitracić throws by hand: about 10 kg, made of drain pipes in the Ljubija workshop (Leković, p. 35). Their
 * number in a flight, the seconds between two and their damage, between a 75 mm shell's and a rocket's, whole within
 * `lethal` metres and less out to `far`, as of a bomb of that weight, are approximated.
 */
export const handBombs = { count: 8, interval: 1.5, damage: 600, lethal: 8, far: 25 }
/**
 * The Potez is met already flying along the road from Bačvani, `above` metres over it and `behind` metres behind the
 * column of Leković's account, which drives `columnLeft` metres short of Knežica, where the ring's infantry gathers, so
 * the fight starts at once (owner). The column's place on its road is approximated.
 * The plane starts at `throttle` .4, at the speed that holds level, so it comes on the column slower (owner).
 * Its base, where it lands once its bombs are spent, is the field it is imagined to have taken off from: `base.back`
 * metres back along the road from where it starts and `base.aside` off the road, so it turns round and lands near
 * (owner), on the flattest ground there, about 7 m of rise along 800 m; the real Jelašinovačko polje, about 47 km
 * south, was too far for the game.
 */
const start = { above: 50, behind: 400, columnLeft: 2500, throttle: .4, base: { back: 3000, aside: 600 } }
/** The base's runway, in metres, a mown meadow as the partisans' fields were; its size and colour are approximated. */
const runway = { length: 700, width: 40, color: 0xb8b47a }
/**
 * The missions, one after another, each started as the first one is, already flying, and ended landed at the base
 * behind its start (owner): the column on the road from Bačvani, then the armoured train, met `trainAt` metres along
 * its railway from Prijedor, so the base lies on the flat ground of the Sana's plain.
 */
export const missions = [{ name: 'convoy' }, { name: 'train', trainAt: 5900 }]
/** Where the scene is found, to start it again for the next mission, and the seconds the story of a won one shows first. */
const scenePath = 'kozara', nextMissionDelay = 3
/** The mission the next scene of this game starts with: the first, unless one was just won. */
let missionToStart = 0

/** The next scene of this game starts with mission `index`. */
export const continueWithMission = index => {
  missionToStart = index
}

/** On the local server, `?mission=2` before the `#` starts the game with that mission, to try it. */
const missionToTry = () => {
  if (!isLocalCoinHost(location.hostname)) return 0
  const number = Number(new URLSearchParams(location.search).get('mission'))
  return Number.isInteger(number) && number >= 1 && number <= missions.length ? number - 1 : 0
}

/** A straight course from `start` along `yaw`: the point `metres` along it. */
const courseAt = ({ start, yaw }, metres) => ({ x: start.x + Math.cos(yaw) * metres, z: start.z - Math.sin(yaw) * metres })
/**
 * The ring of troops round Kozara, as the Germans and Ustaše closed it in June 1942: the column of Leković's account on
 * the road from Bačvani, made the endless `convoy` with its riflemen (owner), the others on the roads from Prijedor, Dubica and Novi Grad, each road straight between its
 * ends, and the battery at Vranovac with others on every side of the hills, each shelling them; all but Leković's
 * column and battery are approximated, so the plain under the plane is full of troops (owner).
 */
const convoyOrder = Array.from({ length: convoy.vehicles }, (_, i) => convoy.pattern[i % convoy.pattern.length])
const roads = [[places.bacvani, places.knezica, { left: start.columnLeft, order: convoyOrder, escort: convoy.escort }],
  [places.prijedor, places.kozarac], [places.dubica, places.knezica], [places.noviGrad, places.knezica]]
  .map(([from, to, column]) => ({ from, to, column, width: 5, color: 0x9a8c70 }))
const batteries = [places.vranovac, places.kozaracBattery, places.dubicaBattery, places.orlovciBattery]
const railway = { from: places.prijedor, to: places.noviGrad, width: 3, color: 0x4a4038 }
/**
 * The goal: as many vehicles of the long column on the road from Bačvani as its bombs wreck, then home, landed within
 * `field` metres of its field with its bombs spent; home with none wrecked, the mission failed (owner). The distance is
 * approximated.
 */
export const goal = { field: 1500 }

/** Seconds the "+1" shows by the count of wrecks. */
const wreckShown = 1.5

/** How many of the column's `vehicles` are wrecked. */
export const wreckedOf = vehicles => vehicles.filter(({ alive }) => !alive).length

/**
 * How far `home` is turned from the nose of `plane`, in radians, positive to its left, from −π to π: where the arrow
 * home points once the bombs are spent (owner).
 */
export function homeBearing(plane, home) {
  const off = Math.atan2(-(home.z - plane.z), home.x - plane.x) - plane.yaw
  return Math.atan2(Math.sin(off), Math.cos(off))
}

/** Whether `plane` is home: standing unhurt on the ground near `home`, its bombs spent. */
export const landedHome = (plane, home) => plane.parked && !plane.bombsLeft &&
  Math.hypot(plane.x - home.x, plane.z - home.z) < goal.field
/**
 * The chase camera: `behind` and `above` the plane, looking a point `ahead` along its nose, which it follows `lag`
 * seconds behind; looking along the aim instead, the view turned before the plane did, and the plane seemed to dive
 * as it climbed (owner). Level with the plane, it looks `below` metres under that point, as Ratweek's camera looks down
 * but less steeply (owner), so the plane shows above the middle of the screen, its underside a little in view, and
 * the ground before it below.
 */
const chase = { behind: 22, above: 0, ahead: 200, below: 30, clearance: 3, lag: .25 }

const direction = ({ yaw, pitch }) => new THREE.Vector3(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch),
  -Math.cos(pitch) * Math.sin(yaw))

/** The camera's `view`, a direction `{ yaw, pitch }`, turned `dt` seconds toward the plane's nose, the short way round. */
export function followNose(view, plane, dt) {
  const share = 1 - Math.exp(-dt / chase.lag)
  view.yaw += Math.atan2(Math.sin(plane.yaw - view.yaw), Math.cos(plane.yaw - view.yaw)) * share
  view.pitch += (plane.pitch - view.pitch) * share
  return view
}

/**
 * First Partisan Wings: the Potez 25 over the hills of Kozara, flown by its stick on the keys (`FreePlane`), the
 * camera following its nose.
 */
export default class KozaraScene extends Scene3D {
  constructor() {
    super({ controlKeys: text.controls, reportText: text.report, goal: text.goal })
  }

  async init() {
    const [land] = await Promise.all([loadLand('kozara'), requestModels([potez, focke, ...targetModels, ...infantryModels, ...villageModels, trackModel])])
    if (this.ui.ended) return
    this.land = land
    this.scene.fog = new THREE.Fog(0xc9d6e2, 2000, 12000)
    this.camera.far = 13000
    this.camera.updateProjectionMatrix()
    hemLight({ scene: this.scene, skyColor: 0xdfe8f2, groundColor: 0x4a5a3a, intensity: 2 })
    this.addMesh(createSun({ pos: [800, 1500, 400], intensity: Math.PI * 1.5 }))
    const geometry = withElevation(heightfield({ width: land.width, depth: land.depth, segments: (land.cols - 1) / meshStep,
      depthSegments: (land.rows - 1) / meshStep, height: land.heightAt, step: land.cell * meshStep }))
    const material = groundMaterial(land.width / 60)
    this.ground = new THREE.Mesh(geometry, material)
    this.ground.receiveShadow = true
    this.addMesh(this.ground)
    this.session.scope.add(() => {
      geometry.dispose()
      material.map.dispose()
      material.dispose()
    })

    const mesh = loadedModel(potez)
    const strips = [...roads, railway].map(({ from, to, width, color }) => stripOn(land, from, to, width, color))
    this.addMesh(...strips)
    this.session.scope.add(() => strips.forEach(({ geometry, material }) => {
      geometry.dispose()
      material.dispose()
    }))
    this.add(new Tracks(land, land.place(railway.from), land.place(railway.to), this.camera))
    // the villages the column drives through, by its roads and railway (owner)
    const ways = [...roads, railway].map(({ from, to }) => ({ from: land.place(from), to: land.place(to) }))
    this.addMesh(createVillages(land, [places.bacvani, places.knezica, places.kozarac], ways))
    const columns = roads.map(({ from, to, column }) => new Column(land, from, to, column))
    this.add(...columns)
    this.missionIndex = missionToStart || missionToTry()
    missionToStart = 0
    this.mission = missions[this.missionIndex]
    const [ledColumn] = columns
    const train = armoredTrainOn(land, railway.from, railway.to)
    if (this.mission.trainAt) {
      train.body.travelled = this.mission.trainAt
      train.body.place()
    }
    // the course the plane starts on, behind what it hunts, and its base behind it
    const course = this.mission.trainAt ? train.body : ledColumn
    const startAt = this.mission.trainAt ? train.body.travelled - start.behind
      : ledColumn.vehicles.at(-1).travelled - start.behind
    const from = courseAt(course, startAt)
    this.player = new FreePlane({ size: modelSize(mesh), ...from, y: land.heightAt(from.x, from.z) + start.above,
      yaw: course.yaw, groundAt: land.heightAt,
      throttle: start.throttle, speed: potezHandling.top * Math.sqrt(start.throttle),
      health: toughness('lightPlane').health,
      bombs: handBombs.count, bombInterval: handBombs.interval, bombDamage: handBombs.damage,
      onBurst: point => this.bombed(point) })
    const back = courseAt(course, startAt - start.base.back)
    this.home = { x: back.x + Math.sin(course.yaw) * start.base.aside, z: back.z + Math.cos(course.yaw) * start.base.aside }
    // the base's runway, a mown strip along the road or railway, so the field is seen from afar (owner)
    const along = { x: Math.cos(course.yaw) * runway.length / 2, z: -Math.sin(course.yaw) * runway.length / 2 }
    const strip = stripBetween(land, { x: this.home.x - along.x, z: this.home.z - along.z },
      { x: this.home.x + along.x, z: this.home.z + along.z }, runway.width, runway.color)
    this.addMesh(strip)
    this.session.scope.add(() => {
      strip.geometry.dispose()
      strip.material.dispose()
    })
    this.convoy = ledColumn.vehicles
    this.targets = this.player.targets
    this.train = train.body
    this.enlist(train, this.targets)
    train.view.init()
    const guns = batteries.flatMap(place => batteryAt(land, place, places.kozara))
    for (const target of [...guns, ...columns.flatMap(column => column.vehicles)]) {
      const view = new TargetView(target)
      this.enlist({ body: target, view }, this.targets)
      view.init()
    }
    // the crews of the guns and the train and the machine gunners riding the columns fire at the plane flying low over them
    // each burst is heard where it is fired from (owner)
    const groundSounds = []
    const heardFrom = file => {
      const at = new THREE.Vector3()
      const sound = new Sound(file, { profile: 'rifle', spatial: { getPosition: () => at } })
      groundSounds.push(sound)
      return shooter => {
        at.set(shooter.x, shooter.y + shooter.size.height, shooter.z)
        sound.play()
      }
    }
    // the train's turrets, the Panzer IV's 7.5 cm and the Ostwind's 3.7 cm, turn to the plane and fire at it (owner)
    train.view.target = this.player
    this.add(new GroundFire([train.body], this.player,
      { fire: trainFire, onShot: () => train.view.shoot(), ready: () => train.view.laid() }))
    // the crews round the guns turn to the plane with their rifles; the machine guns of the vehicles fire ahead
    this.add(new GroundFire(guns, this.player, { onShot: heardFrom(gunSounds.burst.shot) }))
    this.add(new GroundFire(columns.flatMap(column => column.vehicles).filter(({ armed }) => armed), this.player,
      { fire: vehicleFire, onShot: heardFrom(gunSounds.burst.shot) }))
    const marchers = columns.flatMap(column => column.riflemen)
    this.targets.push(...marchers)
    this.add(new InfantryView(marchers, { figure: marcher, clip: 'run', moving: true }))
    const soldiers = infantryAround(land, places.knezica, places.kozara)
    this.targets.push(...soldiers)
    const infantryView = new InfantryView(soldiers)
    this.add(infantryView, new GroundFire(soldiers, this.player, { fire: infantryFire, onShot: heardFrom(gunSounds.rifle.shot) }))
    this.rearGun = new RearGun(this.player, [...this.targets])
    this.add(this.rearGun)
    const model = new WarplaneModel(this.player, { mesh })
    this.audioPlayer = () => model
    this.gun = new ForwardGun(this.player, this.targets)
    const gunAt = new THREE.Vector3()
    const gunSound = new Sound(gunSounds.aircraftGun.shot, { profile: 'rifle',
      spatial: { getPosition: () => gunAt.set(this.player.x, this.player.y, this.player.z) } })
    model.sounds.push(gunSound, ...groundSounds)
    let heard = 0
    this.add(this.gun, { update: () => {
      if (this.gun.shots > heard) gunSound.play()
      heard = this.gun.shots
    } })
    const input = new Input({ useKeyboard: true })
    this.controllers.push(new FreePlaneKeys(this.player, input), { handleInput: () => {
      this.gun.firing = input.attack
    } })
    this.view = { yaw: this.player.yaw, pitch: 0 }
    this.add(this.player, model, new BombMark(this.player, land.heightAt, handBombs.lethal), { update: dt => this.follow(dt) })
    this.follow(0)
    if (this.mission.trainAt) this.ui.showMessage(text.trainTask)
  }

  /** The last mission wins the game; the first tells how it went and starts the next. */
  completeMission(story) {
    if (this.missionIndex === missions.length - 1) return this.victory(story)
    if (this.missionCompleted) return
    this.missionCompleted = true
    this.ui.showMessage(story)
    this.session.presentation.after(nextMissionDelay, () => {
      continueWithMission(this.missionIndex + 1)
      this.manager.start(scenePath, true, { prepaid: true })
    })
  }

  /** The camera behind the plane, following its nose, never under the hills. */
  follow(dt) {
    const { camera, player } = this
    const at = new THREE.Vector3(player.x, player.y, player.z)
    const { view } = this, looking = direction(followNose(view, player, dt))
    // above it as the view is tilted, not straight up, so the plane stays under the sight in a dive too
    const over = direction({ yaw: view.yaw, pitch: view.pitch + Math.PI / 2 })
    camera.position.copy(at).addScaledVector(looking, -chase.behind).addScaledVector(over, chase.above)
    camera.position.y = Math.max(camera.position.y, this.land.heightAt(camera.position.x, camera.position.z) + chase.clearance)
    camera.up.copy(over)
    camera.lookAt(at.addScaledVector(looking, chase.ahead).addScaledVector(over, -chase.below))
  }

  /** What a bomb's burst at `point` reaches on the ground, as near to it as it is. */
  bombed(point) {
    for (const { body, damage } of blast(point, this.targets, 'bomb', { damage: handBombs.damage, radius: handBombs.lethal,
      reach: 'edge', falls: true, far: handBombs.far })) body.takeHit(damage)
  }

  /** On the way back, its bombs spent, a Focke-Wulf sets off after the Potez, and Mitracić fires at it too. */
  chase() {
    const mesh = loadedModel(focke)
    this.pursuer = Pursuer.behind(this.player, { size: modelSize(mesh), groundAt: this.land.heightAt })
    this.rearGun.targets.push(this.pursuer)
    this.add(this.pursuer, new WarplaneModel(this.pursuer, { mesh }))
    this.ui.showMessage(text.homeward)
  }

  update(dt, t) {
    super.update(dt, t)
    // a "+1" by the count on the screen as a vehicle is wrecked, fading out in `wreckShown` seconds; the wreck itself is
    // under or behind the plane, out of the camera's view (owner)
    const wrecked = wreckedOf(this.convoy)
    if (wrecked > (this.wreckedSeen ?? 0)) this.wreckedAgo = 0
    this.wreckedSeen = wrecked
    this.wreckedAgo = (this.wreckedAgo ?? Infinity) + dt
    if (!this.pursuer && this.player.airborne && !this.player.bombsLeft) this.chase()
    const { player, home } = this
    if (!player.alive && !player.airborne) this.lose(text.crashed)
    else if (!landedHome(player, home)) return
    else if (this.mission.trainAt && this.train.alive) this.defeat(text.trainMissed)
    else if (this.mission.trainAt) this.completeMission(text.trainWon)
    else if (wreckedOf(this.convoy)) this.completeMission(text.won(wreckedOf(this.convoy)))
    else this.defeat(text.none)
  }

  sceneUI() {
    const { player } = this
    if (!player) return ''
    return /* html */`
      <div class="top-left">
        ${text.speed}: ${Math.round(player.speed * 3.6)} km/h<br>
        ${text.height}: ${Math.round(player.y - this.land.heightAt(player.x, player.z))} m<br>
        ${text.throttle}: ${Math.round(player.throttle * 100)}%<br>
        ${text.bombs}: ${player.bombsLeft}<br>
        ${this.mission.trainAt ? `${text.train}: ${this.train.alive ? text.trainRuns : text.trainWrecked}` : `${text.wrecked}: ${wreckedOf(this.convoy)}`}
        ${!this.mission.trainAt && this.wreckedAgo < wreckShown ? `<b style="opacity: ${1 - this.wreckedAgo / wreckShown}">+1</b>` : ''}
        ${player.stalled && player.alive ? `<br><b>${text.stall}</b>` : ''}
      </div>
      ${player.bombsLeft || !player.alive || player.parked ? '' : /* html */`
        <div class="top-center">
          ${text.base}: ${(Math.hypot(this.home.x - player.x, this.home.z - player.z) / 1000).toFixed(1)} km
          <b style="display: inline-block; transform: rotate(${-homeBearing(player, this.home)}rad)">↑</b>
        </div>`}
    `
  }
}
