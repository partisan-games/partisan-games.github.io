import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import FreePlane, { potezHandling, touchdown } from '/core/gameplay/bodies/aircraft/FreePlane.js'
import FreePlaneKeys from '/core/gameplay/controllers/FreePlaneKeys.js'
import WarplaneModel from '/core3d/actor/aircraft/WarplaneModel.js'
import { aircraft } from '/core3d/actor/aircraft/ww2Aircraft.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import { loadedModel, requestModel, requestModels } from '/core3d/assets/models.js'
import { createSun, hemLight } from '/core3d/light.js'
import { texts } from '/scenes/texts.js'
import { isLocalCoinHost } from '/ui/DevelopmentCoins.js'
import { healthBar } from '/ui/components.js'
import { loadLand, places } from './land.js'
import { armoredTrainOn, batteryAt, Column, columnModels, convoy, howitzer, TargetView, trainModels } from './targets.js'
import runwayAt, { runwayApproach, runwayGuidance } from './runway.js'
import TargetShadows from './targetShadows.js'
import DistantTargets from './DistantTargets.js'
import blast from '/core/gameplay/blast.js'
import { toughness } from '/core/gameplay/durability.js'
import GroundFire, { trainFire, vehicleFire } from './groundFire.js'
import RearGun from './rearGun.js'
import ForwardGun from './forwardGun.js'
import Sound from '/core/io/audio/SoundSource.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import Pursuer from './pursuer.js'
import createVillages, { villageHouses, villageModels } from './villages.js'
import Tracks from './tracks.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import BombMark from './bombMark.js'
import groundMaterial from './groundMaterial.js'
import groundTiles from './groundTiles.js'

const text = texts.kozara

/** The Potez 25 in its olive green, the catalogue's first look of it. */
const potez = aircraft['potez-25'].looks[0].value.model
/** The Focke-Wulf that chases it home, low-poly, as it is seen only at a distance, in its camouflage (owner, 2026-12-20). */
const focke = aircraft['fw-189-lowpoly'].looks[0].value.model

/**
 * The bombs Mitracić throws by hand: about 10 kg, made of drain pipes in the Ljubija workshop (Leković, p. 35). Their
 * number in a flight, the seconds between two and their damage, between a 75 mm shell's and a rocket's, whole within
 * `lethal` metres and less out to `far`, as of a bomb of that weight, are approximated.
 */
export const handBombs = { count: 8, interval: 1.5, damage: 600, lethal: 8, far: 25 }
/**
 * The Potez is met already flying along the road from Bačvani, `above` metres over it and `behind` metres behind the
 * column of Leković's account, which drives `columnLeft` metres short of Knežica, so
 * the fight starts at once (owner). The column's place on its road is approximated.
 * The plane starts at `throttle` .4, at the speed that holds level, so it comes on the column slower (owner).
 * The real Jelašinovačko polje, about 47 km south, was too far for the game.
 */
const start = { above: 50, behind: 400, columnLeft: 2500, throttle: .4 }
/**
 * The missions, one after another, each started as the first one is, already flying, and ended landed at the base
 * behind its start (owner): the column on the road from Bačvani, then the armoured train, met `trainAt` metres along
 * its railway from Prijedor, so the base lies on the flat ground of the Sana's plain. Each has only its own `targets`
 * on the plain, the columns on the roads or the train on the railway, and loads only their models (owner).
 */
export const missions = [
  { name: 'convoy', base: { back: 1000, aside: 1150 }, models: columnModels },
  { name: 'train', trainAt: 5900, base: { back: 700, aside: 950 }, models: trainModels },
]
/** Where the scene is found, to start it again for the next mission, and the seconds the story of a won one shows first. */
const scenePath = 'kozara', nextMissionDelay = 3
const trainBriefingTime = 8
const landingHintHeight = 70
const pursuerWarmup = 2
const hitCueInterval = .45
const returnKey = { codes: ['KeyR'] }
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
 * the road from Bačvani, made the endless `convoy` (owner), the others on the roads from Prijedor, Dubica and Novi Grad, each road straight between its
 * ends, and the battery at Vranovac with others on every side of the hills, each shelling them; all but Leković's
 * column and battery are approximated, so the plain under the plane is full of troops (owner).
 */
const convoyOrder = Array.from({ length: convoy.vehicles }, (_, i) => convoy.pattern[i % convoy.pattern.length])
const roads = [[places.bacvani, places.knezica, { left: start.columnLeft, order: convoyOrder }],
  [places.prijedor, places.kozarac], [places.dubica, places.knezica], [places.noviGrad, places.knezica]]
  .map(([from, to, column]) => ({ from, to, column, width: 5, color: 0x907d60 }))
const batteries = [places.vranovac, places.kozaracBattery, places.dubicaBattery, places.orlovciBattery]
const railway = { from: places.prijedor, to: places.noviGrad, width: 3, color: 0x4a4038 }
/**
 * The goal: as many vehicles of the long column on the road from Bačvani as its bombs wreck, then home, landed within
 * `field` metres of its field after turning home; home with none wrecked, the mission failed (owner). The distance is
 * approximated.
 */
export const goal = { field: 1500 }
const fieldTouchdown = { speed: 2.1, sink: 5, bank: .3, noseDown: -.2 }
const nearHome = (x, z, home) => (x - home.x) ** 2 + (z - home.z) ** 2 < goal.field ** 2

/** A keyboard approach to the field has room for a slightly faster and firmer touchdown. */
export const touchdownAtHome = (x, z, home) => nearHome(x, z, home) ? fieldTouchdown : touchdown

/** Seconds the "+1" shows by the count of wrecks. */
const wreckShown = 1.5

/** How many of the column's `vehicles` are wrecked. */
export function wreckedOf(vehicles) {
  let count = 0
  for (const vehicle of vehicles) if (!vehicle.alive) count++
  return count
}

/**
 * Bearing from the nose of `plane` to `home`, in radians, positive to its left, from −π to π.
 */
export function homeBearing(plane, home) {
  const off = Math.atan2(-(home.z - plane.z), home.x - plane.x) - plane.yaw
  return Math.atan2(Math.sin(off), Math.cos(off))
}

/** Whether the plane has stopped near the field after beginning the return leg. */
export const landedHome = (plane, home, returning) => returning && plane.parked && nearHome(plane.x, plane.z, home)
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

  takeReplayAssets() {
    return this.takeReplayMeshes({ land: this.land, ground: this.ground, strips: this.groundStrips }, [this.ground])
  }

  async init(retained) {
    this.missionIndex = missionToStart || missionToTry()
    missionToStart = 0
    this.mission = missions[this.missionIndex]
    const [land] = await Promise.all([retained?.land ?? loadLand('kozara'),
      requestModels([potez, howitzer, ...this.mission.models, trackModel])])
    if (this.ui.ended) return
    this.land = land
    this.scene.fog = new THREE.Fog(0xc9d6e2, 2000, 12000)
    this.camera.far = 13000
    this.camera.updateProjectionMatrix()
    hemLight({ scene: this.scene, skyColor: 0xdfe8f2, groundColor: 0x4a5a3a, intensity: 2 })
    this.addMesh(createSun({ pos: [800, 1500, 400], intensity: Math.PI * 1.5 }))
    const mesh = loadedModel(potez)
    this.add(new Tracks(land, land.place(railway.from), land.place(railway.to), this.camera))
    // the villages the column drives through, by its roads and railway (owner)
    const ways = [...roads, railway].map(({ from, to, width, color }) => ({ from: land.place(from), to: land.place(to), width, color }))
    const houses = [places.bacvani, places.knezica, places.kozarac].flatMap(place => villageHouses(land.place(place), ways))
    const columns = this.mission.trainAt ? [] : roads.map(({ from, to, column }) => new Column(land, from, to, column))
    this.add(...columns)
    this.returning = false
    this.wreckedSeen = 0
    if (this.mission.trainAt) this.ui.goal = text.trainTask
    const [ledColumn] = columns
    const train = this.mission.trainAt ? armoredTrainOn(land, railway.from, railway.to) : null
    if (train) {
      train.body.travelled = this.mission.trainAt
      train.body.place()
    }
    // the course the plane starts on, behind what it hunts, and its base behind it
    const course = this.mission.trainAt ? train.body : ledColumn
    const startAt = this.mission.trainAt ? train.body.travelled - start.behind
      : ledColumn.vehicles.at(-1).travelled - start.behind
    const from = courseAt(course, startAt)
    const { base } = this.mission
    const back = courseAt(course, startAt - base.back)
    this.home = { x: back.x + Math.sin(course.yaw) * base.aside, z: back.z + Math.cos(course.yaw) * base.aside }
    const { surface, markers } = runwayAt(land, this.home, course.yaw)
    this.runway = surface
    const strips = [...ways, surface]
    this.groundStrips = JSON.stringify(strips)
    if (retained) {
      this.ground = retained.ground
      if (retained.strips !== this.groundStrips) {
        const material = groundMaterial(land.width / 60, strips)
        const [{ material: old }] = this.ground.children
        old.map.dispose()
        old.dispose()
        this.ground.children.forEach(tile => {
          tile.material = material
        })
      }
    } else
      this.ground = groundTiles(land, groundMaterial(land.width / 60, strips))

    this.addMesh(this.ground, markers)
    this.player = new FreePlane({ size: modelSize(mesh), ...from, y: land.surfaceAt(from.x, from.z) + start.above,
      yaw: course.yaw, groundAt: land.surfaceAt, touchdownAt: (x, z) => touchdownAtHome(x, z, this.home),
      throttle: start.throttle, speed: potezHandling.top * Math.sqrt(start.throttle),
      health: toughness('lightPlane').health,
      bombs: handBombs.count, bombInterval: handBombs.interval, bombDamage: handBombs.damage,
      onBurst: point => this.bombed(point) })
    this.convoy = ledColumn?.vehicles ?? []
    this.targets = this.player.targets
    this.train = train?.body
    if (train) {
      this.enlist(train, this.targets)
      train.view.init()
    }
    this.add(new TargetShadows(train ? [this.train] : this.convoy))
    const guns = batteries.flatMap(place => batteryAt(land, place, places.kozara))
    const vehicles = columns.flatMap(column => column.vehicles)
    const views = [...guns, ...vehicles].map(target => {
      const view = new TargetView(target)
      this.enlist({ body: target, view }, this.targets)
      view.init()
      return view
    })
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
    if (train) {
      train.view.target = this.player
      this.add(new GroundFire([train.body], this.player,
        { fire: trainFire, onShot: () => train.view.shoot(), ready: () => train.view.laid() }))
    }
    // the crews round the guns turn to the plane with their rifles; the machine guns of the vehicles fire ahead
    this.add(new GroundFire(guns, this.player, { onShot: heardFrom(gunSounds.burst.shot) }))
    this.add(new GroundFire(vehicles.filter(({ armed }) => armed), this.player,
      { fire: vehicleFire, onShot: heardFrom(gunSounds.burst.shot) }))
    this.rearGun = new RearGun(this.player, [...this.targets])
    this.add(this.rearGun)
    const model = new WarplaneModel(this.player, { mesh })
    this.audioPlayer = () => model
    this.gun = new ForwardGun(this.player, this.targets)
    const gunAt = new THREE.Vector3()
    const gunSound = new Sound(gunSounds.aircraftGun.shot, { profile: 'rifle',
      spatial: { getPosition: () => gunAt.set(this.player.x, this.player.y, this.player.z) } })
    this.hitCue = new Sound('metal-impact.mp3', { profile: 'ui', volume: .3 })
    this.nextHitCue = 0
    model.sounds.push(gunSound, this.hitCue, ...groundSounds)
    let heard = 0, heardHits = 0
    this.add(this.gun, { update: () => {
      if (this.gun.shots > heard) gunSound.play()
      if (this.gun.hits > heardHits) this.confirmHit()
      heard = this.gun.shots
      heardHits = this.gun.hits
    } })
    const input = new Input(inputLayouts.freePlane)
    const canDrop = () => !this.returning
    let returnHeld = false
    this.session.scope.add(() => input.end())
    this.controllers.push({ handleInput: () => {
      const held = input.keyboard.isDown(returnKey)
      if (held && !returnHeld) this.returnFromConvoy()
      returnHeld = held
      this.gun.firing = input.attack
    } }, new FreePlaneKeys(this.player, input, { canDrop }))
    this.view = { yaw: this.player.yaw, pitch: 0 }
    this.add(this.player, model, new BombMark(this.player, land.surfaceAt, handBombs.lethal, canDrop), { update: dt => this.follow(dt) },
      new DistantTargets(views, this.camera))
    this.follow(0)
    requestModels(villageModels).then(() => {
      if (this.session.active) this.addMesh(createVillages(land, houses))
    }).catch(error => {
      if (this.session.active) console.warn('Kozara: could not load the villages', error)
    })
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
    camera.position.y = Math.max(camera.position.y, this.land.surfaceAt(camera.position.x, camera.position.z) + chase.clearance)
    camera.up.copy(over)
    camera.lookAt(at.addScaledVector(looking, chase.ahead).addScaledVector(over, -chase.below))
  }

  /** What a bomb's burst at `point` reaches on the ground, as near to it as it is. */
  bombed(point) {
    const strikes = blast(point, this.targets, 'bomb', { damage: handBombs.damage, radius: handBombs.lethal,
      reach: 'edge', falls: true, far: handBombs.far })
    for (const { body, damage } of strikes) body.takeHit(damage)
    if (strikes.some(({ damage }) => damage > 0)) this.confirmHit()
  }

  confirmHit() {
    const { now } = this.session.clock
    if (now < this.nextHitCue || !this.player.alive) return
    this.hitCue.play()
    this.nextHitCue = now + hitCueInterval
  }

  get canReturnFromConvoy() {
    return !this.mission.trainAt && this.wreckedSeen > 0 && this.player.bombsLeft > 0
      && this.player.alive && this.player.airborne && !this.returning
  }

  returnFromConvoy() {
    if (this.canReturnFromConvoy) this.beginReturn(text.returning)
  }

  beginReturn(message) {
    this.approach = runwayApproach(this.player, this.runway)
    this.returning = true
    this.ui.showMessage(message)
  }

  preparePursuer() {
    if (!this.pursuerLoad || this.returning && this.pursuerLoadFailed && !this.pursuerRetried) {
      this.pursuerRetried = Boolean(this.pursuerLoad)
      this.pursuerLoadFailed = false
      this.pursuerLoad = requestModel(focke).then(mesh => {
        if (!this.ui.ended) this.pursuerMesh = mesh
      }, error => {
        this.pursuerLoadFailed = true
        console.warn('Kozara: could not load the pursuer', error)
      })
    }
    return this.pursuerLoad
  }

  /** On the way back a Focke-Wulf sets off after the Potez, and Mitracić fires at it too. */
  chase() {
    const mesh = this.pursuerMesh
    this.pursuer = Pursuer.behind(this.player, { size: modelSize(mesh), groundAt: this.land.surfaceAt })
    this.rearGun.targets.push(this.pursuer)
    this.add(this.pursuer, new WarplaneModel(this.pursuer, { mesh }))
  }

  update(dt, t) {
    super.update(dt, t)
    // a "+1" by the count on the screen as a vehicle is wrecked, fading out in `wreckShown` seconds; the wreck itself is
    // under or behind the plane, out of the camera's view (owner)
    const wrecked = wreckedOf(this.convoy)
    if (wrecked > (this.wreckedSeen ?? 0)) this.wreckedAgo = 0
    this.wreckedSeen = wrecked
    this.wreckedAgo = (this.wreckedAgo ?? Infinity) + dt
    const { player, home } = this
    const trainDestroyed = this.mission.trainAt && !this.train.alive
    if (!this.returning && player.alive && (trainDestroyed || !player.bombsLeft))
      this.beginReturn(trainDestroyed ? text.trainReturn : text.homeward)
    if (player.alive && player.airborne && (this.returning || this.session.clock.now >= pursuerWarmup)) this.preparePursuer()
    if (this.returning && player.alive && player.airborne && !this.pursuer && this.pursuerMesh) this.chase()
    if (!player.alive && !player.airborne) this.lose(text.crashed)
    else if (!landedHome(player, home, this.returning)) return
    else if (this.mission.trainAt && this.train.alive) this.defeat(text.trainMissed)
    else if (this.mission.trainAt) this.completeMission(text.trainWon)
    else if (wrecked) this.completeMission(text.won(wrecked))
    else this.defeat(text.none)
  }

  sceneUI() {
    const { player } = this
    if (!player) return ''
    const height = Math.max(0, player.y - this.land.surfaceAt(player.x, player.z))
    const returning = this.returning && player.alive && !player.parked
    const distance = returning ? Math.hypot(this.home.x - player.x, this.home.z - player.z) : Infinity
    const guide = returning && player.airborne ? runwayGuidance(player, this.approach) : null
    const briefTrain = this.mission.trainAt && this.train.alive && player.bombsLeft && this.session.clock.now < trainBriefingTime
    const correction = distance < goal.field && height < landingHintHeight
      ? player.airborne ? text.landing[player.landingIssue()] : player.throttle > 0 ? text.landing.throttle : null
      : null
    return /* html */`
      <div class="top-left">
        ${text.speed}: ${Math.round(player.speed * 3.6)} km/h<br>
        ${text.height}: ${Math.round(height)} m<br>
        ${text.throttle}: ${Math.round(player.throttle * 100)}%<br>
        ${text.bombs}: ${player.bombsLeft}<br>
        ${this.mission.trainAt ? `${text.train}: ${this.train.alive ? text.trainRuns : text.trainWrecked}` : `${text.wrecked}: ${this.wreckedSeen}`}
        ${!this.mission.trainAt && this.wreckedAgo < wreckShown ? `<b style="opacity: ${1 - this.wreckedAgo / wreckShown}">+1</b>` : ''}
        ${briefTrain ? `<br><small>${text.trainTask}</small>` : ''}
        ${this.canReturnFromConvoy ? `<br><small>${text.returnHint}</small>` : ''}
        ${player.alive && player.power < 1 ? `<br><b>${text.engineDamaged}</b>` : ''}
        ${player.stalled && player.alive ? `<br><b>${text.stall}</b>` : ''}
      </div>
      ${healthBar(player.alive ? player.health.current / player.health.maximum : 0, 'top-right')}
      ${!returning ? '' : /* html */`
        <div class="top-center">
          ${text.base}: ${(distance / 1000).toFixed(1)} km
          ${guide ? /* html */`
            <br><span>${guide.final ? text.runwayHeading : `${text.approach}: ${(guide.distance / 1000).toFixed(1)} km`}</span>
            <b style="display: inline-block; transform: rotate(${-homeBearing(player, guide.target)}rad)">↑</b>
          ` : ''}
          ${correction ? `<br><small>${correction}</small>` : ''}
        </div>`}
    `
  }
}
