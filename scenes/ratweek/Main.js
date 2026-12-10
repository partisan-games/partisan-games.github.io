import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { createSun } from '/core3d/light.js'
import { baseControls } from '/ui/Controls.js'
import { healthBar } from '/ui/components.js'
import { attackLabels } from '/core/io/keys.js'
import Input from '/core/io/Input.js'
import WarplaneKeys from '/core/gameplay/controllers/WarplaneKeys.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { icons } from '/core/io/icons.js'
import { ordnance } from '/core/gameplay/bodies/aircraft/Warplane.js'
import GunTurrets from '/core/gameplay/bodies/aircraft/GunTurrets.js'
import makeWarplane from '/core3d/actor/aircraft/makeWarplane.js'
import controlSurfaces from '/core3d/actor/aircraft/controlSurfaces.js'
import makeInterceptor from '/core3d/actor/aircraft/makeInterceptor.js'
import ProjectilesModel from '/core3d/actor/ProjectilesModel.js'
import { aircraft } from '/core3d/aircraft/derived/ww2Aircraft.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import ChaseCamera from '/core3d/actor/ChaseCamera.js'
import { vehicleTravel } from '/core3d/actor/derived/vehicleTravel.js'
import Cooldown from '/core/gameplay/Cooldown.js'
import { requestModels } from '/core3d/assets/models.js'
import { createLandmark, landmarkModels, loadShotFlash, railwayTurn } from './utils.js'
import { createLandPiece, showTracks } from './landscape.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import { trees, woodFir } from '/core3d/actor/nature/Tree.js'
import { column, createRoute, railwayAt, segmentLength, tunnel } from './route.js'
import ScoreMark from './ScoreMark.js'
import ReturnFlight from './ReturnFlight.js'
import customStartScreen, { planes } from './startScreen.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'

const text = texts.ratweek

const { randFloatSpread } = THREE.MathUtils

const mapSize = 800
/** How far ahead, in metres of the route, what stands on it comes into being, in the haze at the end of the view. */
const buildingDistance = mapSize * .4
/** The land is made in pieces `piece` metres long, from `behind` the plane to `ahead` of it. */
const land = { piece: 100, ahead: 460, behind: 260 }
const endDelay = 2.5 // seconds between the end of the flight and the end screen
/**
 * Seconds of game time before the first enemy fighter, and between one shot down and the next: `next`, `sooner` for
 * each kilometre flown, never under `least` (owner, 2026-12-07).
 */
const fighterWaits = { first: 40, next: 30, sooner: 2, least: 12 }
/** A `gun` that reaches only half as far along the ground, firing up at a plane `height` metres above it. */
export const firingBehind = (gun, height) => {
  const along = Math.sqrt(Math.max(0, gun.range ** 2 - height ** 2)) / 2
  return { ...gun, range: Math.hypot(along, height) }
}
/** The wait for the next fighter, `travelled` metres into the flight. */
export const fighterWait = travelled => Math.max(fighterWaits.least, fighterWaits.next - fighterWaits.sooner * Math.floor(travelled / 1000))
/**
 * The points of each destroyed kind, a civil house costing them; the flight goes on until the plane falls or has
 * `scoreGoal` points (owner, 2026-12-07).
 */
const points = { 'fleeing-train': 60, factory: 50, bridge: 40, train: 30, fighter: 25, flak: 20, 'armored-car': 20, tank: 25, tower: 15,
  truck: 10, rifleman: 5, civil: -20 }
const scoreGoal = 500
/** The enemy fighter: a Bf 109 G-6, its guns the weakest of the German fighters (owner, 2026-12-07). */
const { description: fighterPlane, models: fighterModels } = aircraft['bf-109-lowpoly-2']
/** The bomber smokes only once it is down to this share of its health (owner, 2026-12-07). */
const bomberSmokes = .6
/** The bomber fires rockets that fly ahead to the mark on the ground, as the owner plays it best (2026-12-07). */
const rocketLayout = { ...inputLayouts.warplane, buttonDict: { ...inputLayouts.warplane.buttonDict, special: icons.rocket } }
/**
 * The chase camera: `above` (here below, as it is negative) and `behind` the plane, in metres, looking at a point
 * `ahead` of it and `below` it, so the plane sits high in the picture, its underside in view, over the ground it
 * attacks (owner's decision, 2026-11-26). Its height follows the plane's `lag` seconds late, so a climb shows the
 * plane from below and a dive from above, as a body in space rather than a picture (owner).
 */
const chaseView = { above: -1.5, behind: 16, ahead: 25, below: 6, lag: .125 }
/**
 * The aim on the ground: a ring of `radius` metres, `width` thick, `lift` above the ground so it is not hidden; farther
 * from the camera than `readableAt` metres it grows with the distance, so it keeps its size on the screen.
 */
const aimRing = { radius: 4, width: .6, lift: .3, color: 0xff7a1a, opacity: .8, readableAt: 40 }

/** The ring that marks the aim, lying on the ground; it has no outline and the haze does not fade it. */
function createAimMark() {
  const { radius, width, color, opacity } = aimRing
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
    fog: false })
  material.userData.outlineParameters = { visible: false }
  const mark = new THREE.Mesh(new THREE.RingGeometry(radius - width, radius, 48), material)
  mark.rotation.x = -Math.PI / 2
  mark.visible = false
  return mark
}

export default class WarplaneScene extends Scene3D {
  constructor() {
    super({
      controlKeys: { ...baseControls, [attackLabels[inputLayouts.warplane.attackKey]]: uiTexts.controls.machineGun, [rocketLayout.bombKey]: uiTexts.controls.rocket },
      customStartScreen,
      reportText: text.report,
    })
  }

  async init() {
    this.buildings = []
    this.audioWorldOffset = { x: 0, y: 0, z: 0 }
    /** Metres of the route flown, the pieces of land on it, and the ground among them that shots strike. */
    this.travelled = 0
    this.landPieces = []
    this.grounds = []
    this.landEnd = -land.behind
    /** A new route each game, laid segment by segment; what stands on it waits in `landmarks` until it nears. */
    this.route = createRoute(Math.floor(Math.random() * 2 ** 32))
    this.landmarks = []
    this.nextSegment = 0

    this.camera.position.set(0, 29, 0)
    this.scene.fog = new THREE.Fog(0xE5C5AB, mapSize * .25, buildingDistance)
    this.addMesh(createSun({ pos: [50, 200, 50], intensity: Math.PI * 2 }))

    this.score = 0
    /** The points marks rising over what was destroyed. */
    this.scoreMarks = []
    this.sinceEnd = 0
    /** The enemy fighters, the bodies the bomber's guns aim at, and each with its views. */
    this.fighters = []
    this.fighterParts = []
    this.fighterWait = new Cooldown({ seconds: fighterWaits.next, clock: this.session.clock })
    await requestModels([trackModel, trees[woodFir].model])
    if (this.ui.ended) return
    this.extendLand()
    this.scene.updateMatrixWorld()
    this.showTracks()
  }

  /** The track of each piece of land only as deep as the camera sees it, from the choice of the plane on. */
  showTracks() {
    this.camera.updateMatrixWorld()
    for (const { tracks } of this.landPieces) showTracks(tracks, this.camera, this.scene.fog)
  }

  /** Lays the land of the route ahead of the plane, piece by piece, to `land.ahead` metres. */
  extendLand() {
    while (this.landEnd < this.travelled + land.ahead) {
      const piece = createLandPiece(this.route, this.landEnd, this.landEnd + land.piece)
      piece.group.position.z = this.travelled - this.landEnd
      piece.to = this.landEnd + land.piece
      this.landPieces.push(piece)
      this.grounds.push(piece.ground)
      this.addMesh(piece.group)
      this.landEnd = piece.to
    }
  }

  /** The land comes at the plane as it flies; a piece left `land.behind` metres behind it is taken away. */
  moveLand(deltaSpeed) {
    for (const piece of [...this.landPieces]) {
      piece.group.position.z += deltaSpeed
      if (piece.to > this.travelled - land.behind) continue
      this.landPieces.splice(this.landPieces.indexOf(piece), 1)
      this.grounds.splice(this.grounds.indexOf(piece.ground), 1)
      this.scene.remove(piece.group)
      piece.dispose()
    }
    this.extendLand()
  }

  handleClick(e) {
    if (e.target.tagName === 'INPUT' && planes.some(({ id }) => id === e.target.id)) this.play(e.target.id)
  }

  async prepare(plane) {
    const { models, description, looks, paint } = await import(`/core3d/aircraft/derived/${plane}.js`)
    const [flashPicture] = await Promise.all([loadShotFlash(), requestModels([...models, ...fighterModels, ...landmarkModels])])
    this.flashPicture = flashPicture
    if (this.ui.ended) return
    const { impactAt } = worldQueries(this.grounds)
    const groundAt = (x, z) => {
      for (const piece of this.landPieces) {
        const height = piece.surfaceAt(x, z)
        if (height !== undefined) return height
      }
      return 0
    }
    Object.assign(this, { groundAt, impactAt })
    const { body, model } = makeWarplane(description,
      { clock: this.session.clock, limit: mapSize * .25, groundAt, ordnance: ordnance.rocket, targets: this.buildings.map(({ body }) => body) }, { impactAt, smokesBelow: bomberSmokes })
    // in its default look, the catalogue's first
    if (paint) {
      const setLook = await paint(model.mesh, this.session.scope)
      if (this.ui.ended) return
      setLook(looks[0].value)
    }
    this.player = body
    /** What the enemy guns fire at, till the bomber heads home. */
    this.enemyTargets = [body]
    this.guns = new GunTurrets({ plane: body, targets: this.fighters, clock: this.session.clock, turrets: description.turrets })
    this.add(this.guns, new ProjectilesModel(this.guns, { shotSound: 'aircraft-gun.mp3' }))
    this.fighterWait.start(fighterWaits.first)
    this.keys = new WarplaneKeys(body, new Input(rocketLayout), { bombKey: rocketLayout.bombKey, guns: this.guns })
    this.controllers.push(this.keys)
    // only the player's plane moves its ailerons, elevator and rudder as he steers
    const surfaces = controlSurfaces(model.mesh, body)
    if (surfaces) this.controllers.push(surfaces)
    this.audioPlayer = () => model
    // the camera flies behind the plane, never turning with it
    const chase = new ChaseCamera({ camera: this.camera, mesh: model.mesh, rotate: false, speed: body.speed * .75,
      offset: [0, chaseView.above, chaseView.behind], lookAt: [0, -chaseView.below, -chaseView.ahead] })
    chase.far = mapSize * .5
    this.chase = chase
    this.aimMark = createAimMark()
    this.addMesh(this.aimMark)
    this.add(body, model, { update: dt => this.followPlane(dt) })
  }

  /** The mark on the ground where a rocket fired now would strike, while the plane can fire one. */
  showAim() {
    const { player, aimMark } = this
    const aim = player.alive && !this.returnFlight && player.aim()
    aimMark.visible = Boolean(aim)
    if (!aim) return
    aimMark.position.set(aim.x, aim.y + aimRing.lift, aim.z)
    aimMark.scale.setScalar(Math.max(1, this.camera.position.distanceTo(aimMark.position) / aimRing.readableAt))
  }

  /**
   * The camera keeps to the plane, its height `chaseView.lag` late; on its way home, the flight films it.
   */
  followPlane(dt) {
    this.showAim()
    if (this.returnFlight) return this.returnFlight.film(dt, this.groundStep)
    const { chase, camera } = this
    chase.alignCamera()
    const height = camera.position.y
    this.cameraHeight = this.cameraHeight === undefined ? height
      : this.cameraHeight + (height - this.cameraHeight) * (1 - Math.exp(-dt / chaseView.lag))
    camera.position.y = this.cameraHeight
    camera.lookAt(chase.currentLookAt)
  }

  start() {
    super.start()
    this.ui.showMessage(text.task(scoreGoal))
  }

  /** What stands on the route comes into being, in its order, once it is `buildingDistance` ahead of the plane. */
  addLandmarks() {
    const near = this.travelled + buildingDistance
    while (this.nextSegment * segmentLength < near) {
      this.route.forget(Math.floor(this.travelled / segmentLength))
      this.landmarks.push(...this.route.segment(this.nextSegment++).things)
    }
    while (this.landmarks[0]?.u < near) {
      const thing = this.landmarks.shift()
      const building = createLandmark(thing, { clock: this.session.clock, targets: this.enemyTargets, flashPicture: this.flashPicture })
      const { body, model } = building
      Object.assign(body, { x: thing.x, z: this.travelled - thing.u })
      building.counted = false
      if (thing.kind === 'fleeing-train') building.flight = { u: thing.u, tunnel: thing.tunnel }
      if (thing.column) {
        building.drive = { u: thing.u }
        // wheels roll and belts run with the vehicle's own drive along the road, not with the ground that scrolls under the plane
        building.rolling = vehicleTravel(model.mesh, () => this.columnPose(building.drive.u))
        this.session.scope.add(() => building.rolling?.dispose())
      }
      this.buildings.push(building)
      this.player.targets.push(body)
      this.add(body, model)
    }
  }

  /** A Bf 109 comes at the bomber from ahead, out of the haze, and makes pass after pass at it. */
  addFighter() {
    const { body, model, guns } = makeInterceptor(fighterPlane, {
      target: this.player, clock: this.session.clock, groundAt: this.groundAt,
      x: randFloatSpread(mapSize * .2), y: this.player.y + 15, z: -buildingDistance * .8,
    }, { impactAt: this.impactAt })
    this.fighters.push(body)
    this.fighterParts.push({ body, model, guns, counted: false })
    this.add(body, model, guns)
  }

  /** A fighter shot down lies on the ground that comes at the plane, and is gone once behind it; each one scores. */
  moveFighters = deltaSpeed => [...this.fighterParts].forEach(fighter => {
    const { body, model, guns } = fighter
    if (body.alive) return
    if (!fighter.counted) {
      fighter.counted = true
      this.scorePoints(points.fighter, body)
      this.fighterWait.start(fighterWait(this.travelled))
    }
    if (!body.airborne) body.z += deltaSpeed
    if (body.z <= this.camera.position.z + 200) return
    this.fighterParts.splice(this.fighterParts.indexOf(fighter), 1)
    this.fighters.splice(this.fighters.indexOf(body), 1)
    this.remove(body, model, guns)
    model.end()
  })

  /**
   * A fleeing train runs along the railway for its tunnel, and is gone, scoring nothing, once it is in; a hit one
   * stops where it is.
   */
  driveTrains(delta) {
    for (const building of [...this.buildings]) {
      const { body, model, flight } = building
      if (!flight || !body.alive) continue
      const step = tunnel.speed * delta
      flight.u += step
      body.z -= step
      body.x = railwayAt(flight.u)
      model.mesh.rotation.y = railwayTurn(flight.u)
      if (flight.u - body.size.length / 2 < flight.tunnel) continue
      this.buildings.splice(this.buildings.indexOf(building), 1)
      this.player.targets.splice(this.player.targets.indexOf(body), 1)
      this.remove(body, model)
      model.end()
    }
  }

  /** Where a column's vehicle stands at `u` along its road, facing north along it, for its wheels. */
  columnPose(u) {
    return { x: this.route.roadOn(u), z: -u, yaw: Math.atan2(1, this.route.roadOn(u + 1) - this.route.roadOn(u)) }
  }

  /** A column drives north on its road, along the flight and slower; a hit vehicle stops where it is. */
  driveColumns(delta) {
    for (const { body, model, drive, rolling } of this.buildings) {
      if (!drive || !body.alive) continue
      const step = column.speed * delta
      drive.u += step
      body.z -= step
      body.x = this.route.roadOn(drive.u)
      model.mesh.rotation.y = Math.atan2(this.route.roadOn(drive.u - 1) - this.route.roadOn(drive.u + 1), 2)
      rolling?.update()
    }
  }

  /**
   * Buildings come at the plane with the ground and are gone once behind it. A gun the plane has passed keeps firing
   * after it only half as far along the ground as it reaches (owner, 2026-12-07).
   */
  moveBuildings(deltaSpeed) {
    for (const building of [...this.buildings]) {
      const { body, model } = building
      body.z += deltaSpeed
      if (body.gun && !building.passed && body.z > this.player.z) {
        building.passed = true
        body.gun = firingBehind(body.gun, this.player.y - body.y)
      }
      if (body.z <= this.camera.position.z + 200) continue
      this.buildings.splice(this.buildings.indexOf(building), 1)
      this.player.targets.splice(this.player.targets.indexOf(body), 1)
      this.remove(body, model)
      model.end()
      building.rolling?.dispose()
      building.rolling = null
    }
  }

  /** Each destroyed building scores its `points`, a civil one costs them. */
  countDestroyed() {
    for (const building of this.buildings) {
      if (building.counted || building.body.alive) continue
      building.counted = true
      this.scorePoints(points[building.body.kind] ?? 0, building.body)
      if (building.body.kind === 'civil') this.ui.showMessage(text.warCrime)
    }
  }

  /** Adds `gained` points, shown rising over the top of `body`. */
  scorePoints(gained, { x, y, z, size }) {
    if (!gained) return
    this.score += gained
    const mark = new ScoreMark(gained, { x, y: y + size.height / 2, z })
    this.scoreMarks.push(mark)
    this.add(mark)
  }

  /** The marks come at the plane with the ground, and are gone once faded. */
  moveScoreMarks(deltaSpeed) {
    for (const mark of [...this.scoreMarks]) {
      mark.mesh.position.z += deltaSpeed
      if (!mark.done) continue
      this.scoreMarks.splice(this.scoreMarks.indexOf(mark), 1)
      this.remove(mark)
      mark.end()
    }
  }

  /**
   * With the goal reached, the bomber heads home: no longer steered, nor fired at, and the fighters break off; the
   * victory shows once its flight is filmed (owner).
   */
  returnHome() {
    this.returnFlight = new ReturnFlight(this.player, this.camera)
    this.controllers.splice(this.controllers.indexOf(this.keys), 1)
    this.keys.end()
    this.guns.firing = false
    this.enemyTargets.length = 0
    for (const fighter of this.fighters) if (fighter.alive) fighter.setState('move')
    this.ui.showMessage(text.homeward)
  }

  /** Shows the end screen once, after the plane has had time to crash. */
  finishAfterDelay(delta, finish) {
    if (this.ui.outro) return
    this.sinceEnd += delta
    if (this.sinceEnd >= endDelay) finish()
  }

  /** Top left, the bomber's health and the score. */
  sceneUI() {
    const health = this.player?.health
    return /* html */`
      <div class="top-left">
        ${health ? healthBar(health.current / health.maximum) : ''}
        <div>${text.score}: ${this.score}</div>
      </div>
    `
  }

  update(delta, time) {
    // the world comes at the plane first, so the models drawn this frame stand where their bodies and the land are
    this.returnFlight?.steer()
    const deltaSpeed = (this.returnFlight?.scroll ?? this.player.speed) * delta
    this.groundStep = deltaSpeed
    this.audioWorldOffset.z -= deltaSpeed
    this.travelled += deltaSpeed
    this.moveLand(deltaSpeed)
    this.driveTrains(delta)
    this.driveColumns(delta)
    this.moveBuildings(deltaSpeed)
    this.moveFighters(deltaSpeed)
    this.moveScoreMarks(deltaSpeed)
    super.update(delta, time)
    this.showTracks()
    this.countDestroyed()

    if (this.player.dead)
      return this.finishAfterDelay(delta, () => this.defeat(text.defeat))

    if (this.returnFlight) {
      if (this.returnFlight.done) this.victory(text.victory)
      return
    }
    this.addLandmarks()
    if (this.fighterWait.ready && !this.fighters.some(fighter => fighter.alive)) this.addFighter()
    if (this.score >= scoreGoal) this.returnHome()
  }
}
