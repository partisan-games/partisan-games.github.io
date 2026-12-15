import { t34Brigade, panzerIV, somuaTank } from '/core/actor/tankLooks.js'
import { ctx, viewport } from '/core/io/canvas2d.js'
import Scene2D from '/core/Scene2D.js'
import { healthBar, powerBar } from '/ui/components.js'
import Controls, { planePlayerControls, playerControls, spitfireControls, tankLeftControls } from '/ui/Controls.js'
import { leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'
import { sharedKeys } from '/core/io/sharedKeys.js'
import { sideProjection } from '/core/actor/projection.js'
import { screenView } from '/core/actor/worldView.js'
import { randomInRange } from '/core/utils.js'
import Tank, { tank, tankKinds } from '/core/gameplay/bodies/vehicles/Tank.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import VehicleCollisions from '/core/gameplay/VehicleCollisions.js'
import Vehicle, { vehicleKinds } from '/core/gameplay/bodies/vehicles/Vehicle.js'
import GunCarrier, { gunCarrierKinds } from '/core/gameplay/bodies/vehicles/GunCarrier.js'
import { makeAircraft, makeGunCarrier } from '/core/actor/enemies.js'
import RoadVehicle, { roadVehicleKinds } from '/core/gameplay/bodies/vehicles/RoadVehicle.js'
import RoadVehicleSprite from '/core/actor/vehicles/RoadVehicleSprite.js'
import Escort from './Escort.js'
import TankGunner from '/core/gameplay/controllers/TankGunner.js'
import AntiTankGun from '/core/gameplay/bodies/artillery/AntiTankGun.js'
import Bunker, { bunker, bunkerKinds } from '/core/gameplay/bodies/artillery/Bunker.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import EscortPilot from '/core/gameplay/controllers/EscortPilot.js'
import Touch from '/core/io/Touch.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { isTouchScreen } from '/config.js'
import Marksman from '/core/gameplay/controllers/Marksman.js'
import Gunner, { lead } from '/core/gameplay/controllers/Gunner.js'
import Strafer from '/core/gameplay/controllers/Strafer.js'
import Bombardier, { dropLead } from '/core/gameplay/controllers/Bombardier.js'
import TankSprite from '/core/actor/vehicles/TankSprite.js'
import VehicleSprite from '/core/actor/vehicles/VehicleSprite.js'
import AntiTankGunSprite from '/core/actor/artillery/AntiTankGunSprite.js'
import BunkerSprite from '/core/actor/artillery/BunkerSprite.js'
import spriteArt from '/core/actor/spriteArt.js'
import Route from './Route.js'
import AirWaves, { stageEnemies } from './waves.js'
import BattleFeedback from '/core/actor/effects/BattleFeedback.js'
import { texts } from '/scenes/texts.js'
import { hits } from '/core/gameplay/durability.js'
import Potez, { planeKinds } from '/core/gameplay/bodies/aircraft/Potez.js'
import PictureAircraftSprite, { aircraftPictures } from '/core/actor/aircraft/PictureAircraftSprite.js'
import PlaneKeys from '/core/gameplay/controllers/PlaneKeys.js'
import Interceptor from '/core/gameplay/controllers/Interceptor.js'
import Input from '/core/io/Input.js'
import { icons } from '/core/io/icons.js'
import customStartScreen, { vehicles } from './startScreen.js'
import blast from '/core/gameplay/blast.js'

const text = texts.trieste

/** How many pixels a metre of the road is drawn: the bodies are in metres, the view and its scenery in pixels. */
const pxPerMeter = 20
const toMeters = pixels => pixels / pxPerMeter
/** How fast the view moves along the road, in pixels a second, and the length of the road, all its stages together. */
const scroll = 160
const levelLength = scroll * 180
/**
 * Drawing order: higher first. Scenery is drawn behind everything, before the objects; the bunkers stand behind the
 * road, so the units on it pass in front of them, and the player's tank passes in front of the enemies.
 */
export const layers = Object.freeze({ ground: -.5, building: -.75, unit: -1, player: -1.5, projectile: -2, effect: -3 })
/**
 * The road between the enemies, in metres: a bunker every `bunker` metres, standing `roadside` metres up beside the
 * road, and a vehicle every `vehicle` metres, as on a screen 1920 px wide, and planes come in `planeHeight` metres up;
 * the same on every screen, so it is as hard on each (owner, 2026-11-28).
 */
export const spacing = { bunker: 62, vehicle: 120, planeHeight: 11.5, roadside: 1.5 }
/** The waves of planes come this many times as often for two players, who have two guns against them. */
const twoPlayerRaids = 1.5
/** How many vehicles of the road wait ahead of the column at a time. */
const vehiclesAhead = 14
/** Its tanks do not break down: the column's fights are decided by health alone. */
const noBreakdown = { drive: 0, gun: 0 }
/**
 * The enemies on the ground, in the order they first come: how hard a vehicle drives on, as its share of full
 * throttle, and the enemy tanks' reload, slower than the player's. Each is as tough as its kind of `durability`.
 */
const enemy = { tankReload: 4.5, cruise: .372 }
/** The model of each enemy tank. */
const tankModels = { german: 'panzer-iv', somua: 'somua-s35' }
/** A Za Trst fighter's gun: short bursts of light, fast rounds. */
const fighterGun = { reload: .16, speed: 40.04, damage: hits.machineGun.damage, burst: 3, pause: 5 }
/**
 * How far the enemy's aim sways either side of where he means to hit, in metres, and how long a sway takes, in
 * seconds: a gunner's beyond and short of the tank and over and under it, so that a shot laid long or high flies over
 * it and one laid short or low falls before it, and a dive bomber's along the road, as bombs were never precise (owner).
 */
const aimSway = { gun: { axes: ['x', 'y'], metres: 5, period: 2.7 }, bomb: { axes: ['x'], metres: 12, period: 2.7 } }
/** How far from a bomb's impact the tank takes its damage, beyond its body, in metres, and the damage of a bomb. */
const bomb = { radius: 1.76 }

export default class ToTriesteScene extends Scene2D {
  constructor() {
    super({ controlKeys: tankLeftControls,
      customStartScreen,
      reportText: text.report,
      // a window 1920 px wide shows the road as before, at its natural size, a narrower one smaller, and a phone a third
      // less, drawn bigger (owner, 2026-11-28)
      view: { width: 1920, height: 400 }, phoneView: { width: 1280, height: 267 } })
  }

  async init() {
    /** The line the road's units stand on, in pixels. */
    this.groundLine = viewport.height * .8 + 24
    this.projection = sideProjection({ pxPerMeter, groundY: this.groundLine })
    /** What the screen shows, where rounds leave play. */
    this.screenView = screenView(this.projection, this)
    this.score = 0
    this.levelLength = levelLength
    this.route = new Route({ groundY: this.groundLine, distance: () => this.cameraX, length: levelLength })
    /** The view's left and its right for the player, in metres, which keep the player in it. */
    this.bounds = { min: 0, max: toMeters(viewport.width * .9) }
    /** What the player's shells, rounds and bombs can hit: every enemy in play, and the enemy planes among them. */
    this.targets = []
    this.fighters = []
    /** Every enemy in play: { sort, kind, body, view, controllers }, and how many vehicles each stage has sent. */
    this.hostiles = []
    this.vehiclesSent = new Map()
    /** How many play, one or two at one keyboard, as chosen on the start screen. */
    this.players = 1
    /** The vehicles the players have picked so far, the first player's first. */
    this.chosen = []
    await this.imagesLoaded()
  }

  /**
   * One player starts with the vehicle he picks. Two pick in turn, as in Vis, told by name who picks: the first's
   * picture keeps its frame and the game starts once the second has picked the other; choosing the number again starts
   * the picking over.
   */
  handleClick(e) {
    const { target } = e
    if (this.ui.screen !== 'start' || target.tagName !== 'INPUT') return
    if (target.name === 'players') {
      this.players = Number(target.value)
      this.chosen = []
      for (const picture of document.querySelectorAll('#start-screen [data-chosen]')) delete picture.dataset.chosen
      return this.askPlayer(this.players > 1 ? text.playerChooses(1) : text.chooseVehicle)
    }
    if (!(target.id in vehicles) || this.chosen.includes(target.id)) return
    if (this.players === 1) return this.play(target.id)
    this.chosen.push(target.id)
    target.dataset.chosen = ''
    if (this.chosen.length < this.players) this.askPlayer(text.playerChooses(this.chosen.length + 1))
    else this.play(this.chosen[0])
  }

  /** The tank driven and fired as a player would, by the computer. */
  columnTank() {
    return new TankGunner(this.tank, { hostiles: () => this.hostiles, inView: body => this.inView(body), bombBurst: bomb.radius })
  }

  /** The heading over the pictures says who picks now. */
  askPlayer(heading) {
    const title = document.getElementById('vehicle-title')
    if (title) title.textContent = heading
  }

  /**
   * The column of the tank and its escort sets off with a plane over it, and the enemies ahead. The first player takes
   * `vehicle`, the tank or the plane: alone, while the computer drives or flies the other; with two at one keyboard,
   * the second takes the other.
   */
  async prepare(vehicle = 'tank') {
    this.flying = vehicle === 'plane'
    this.drive()
    this.fly()
    this.player = this.flying ? this.partisanPlane : this.tank
    this.playerView = this.flying ? this.partisanPlaneView : this.tankView
    if (this.players > 1) this.shareKeyboard()
    else if (this.flying)
      this.controllers.push(this.columnTank(), this.planeKeys())
    else
      this.controllers.push(this.tankKeys(), new EscortPilot(this.partisanPlane, { fighters: this.fighters,
        ground: () => this.hostiles.filter(({ sort }) => sort !== 'plane').map(({ body }) => body), inView: body => this.inView(body) }))
    this.audioPlayer = () => this.playerView
    this.add(this.tank, this.tankView, this.partisanPlane, this.partisanPlaneView)
    /** What the enemy's rounds and bombs hit: the tank, the plane flying low past their guns, and the riflemen by the road. */
    this.partisans = [this.tank, this.partisanPlane]
    // partisan riflemen of the Fourth Army hold positions by the road and fire while the enemy is in sight
    this.escort = new Escort({ scene: this, projection: this.projection, z: layers.unit, allies: this.partisans,
      enemyInSight: () => this.hostiles.some(({ body, sort }) => sort !== 'plane' && body.alive && this.inView(body)) })
    // they wait beyond the right of the view, the first vehicle behind both bunkers, so it does not meet the tank with one
    const right = toMeters(viewport.width)
    let left = right + spacing.bunker
    for (const kind of ['house', 'pillbox']) {
      const half = bunkerKinds[kind].size.length / 2
      this.spawn(this.bunker(kind, left + half))
      left += half * 2 + spacing.bunker
    }
    for (let index = 0; index < vehiclesAhead; index++)
      this.spawn(this.nextVehicle(right + spacing.vehicle * (1.5 + index)))
    this.airWaves = new AirWaves({ clock: this.session.clock, stage: () => this.route.stageAt(this.cameraX).id,
      often: this.players > 1 ? twoPlayerRaids : 1,
      launch: ({ kind, ahead = 0 }) => this.spawn(this.plane(kind, ahead)), inPlay: hostile => this.hostiles.includes(hostile) })
    this.feedback = new BattleFeedback({ units: () => [this.tank, this.partisanPlane, ...this.hostiles.map(({ body }) => body)],
      flies: body => body === this.partisanPlane ||
        this.hostiles.some(hostile => hostile.body === body && hostile.sort === 'plane'),
      projection: this.projection, clock: this.session.presentationClock, layers })
    this.add(this.feedback.ground, this.feedback.front)
    await this.imagesLoaded()
  }

  /**
   * The tank leads the column, rolling on as fast as the view moves along the road; a vehicle in its way stops both.
   * No enemy comes from behind, so its turret never turns back.
   */
  drive() {
    this.tank = new Tank({ kind: tankKinds.partisan, x: toMeters(randomInRange(0, viewport.width * .3)), yaw: 0,
      march: toMeters(scroll), clock: this.session.clock, targets: this.targets, bounds: this.bounds,
      canFire: () => this.running, breakdown: noBreakdown, rearAim: false, performance: modelPerformance.partisanTank })
    this.tank.y = this.tank.size.height / 2
    this.vehicleCollisions = new VehicleCollisions(this.tank)
    this.tankView = new TankSprite(this.tank, { art: t34Brigade.art, ...this.views, z: layers.player,
      barrel: t34Brigade.barrel, facing: t34Brigade.facing, shellLayer: layers.projectile })
  }

  /** The player's keys on the tank; on a touch screen a joystick and a fire button drive it, as the keys do. */
  tankKeys() {
    const screen = isTouchScreen ? new Touch({ useJoystick: true, ...inputLayouts.groundGun }) : null
    if (screen) this.session.scope.add(() => screen.end())
    return new TankKeys(this.tank, { keyboard: this.keyboard, keys: leftPlayerKeys, screen })
  }

  /**
   * The partisans' Spitfire flies over the column, within the view that moves on at the column's pace and no higher
   * than its top; its cannons never run out, and its bombs hit the enemies on the road.
   */
  fly() {
    this.partisanPlane = new Potez({ kind: planeKinds.spitfire, x: toMeters(viewport.width * .2), y: spacing.planeHeight,
      clock: this.session.clock, bounds: this.bounds, ceiling: toMeters(this.groundLine), ammo: Infinity,
      targets: this.targets, canFire: () => this.running, onBombImpact: point => this.bombEnemies(point), view: this.screenView })
    this.partisanPlaneView = new PictureAircraftSprite(this.partisanPlane, { picture: aircraftPictures.spitfire, ...this.views })
    this.partisanPlaneView.position.z = layers.player
  }

  /** The player's keys on the plane, which the controls list then shows. */
  planeKeys() {
    const input = new Input(inputLayouts.potez)
    this.session.scope.add(() => input.end())
    if (this.ui.controlsUI) {
      this.ui.controlsUI.end()
      this.ui.controlsUI = new Controls({ controlKeys: spitfireControls, canToggle: () => this.ui.canToggleControls() })
    }
    return new PlaneKeys(this.partisanPlane, { input, bombKey: inputLayouts.potez.bombKey })
  }

  /**
   * Two players at one keyboard: the first, on the left keys, takes the chosen vehicle and the second, on the right
   * keys, the other; each sees his keys in his own corner.
   */
  shareKeyboard() {
    const [tankKeys, planeKeys] = this.flying ? [rightPlayerKeys, leftPlayerKeys] : [leftPlayerKeys, rightPlayerKeys]
    this.controllers.push(new TankKeys(this.tank, { keyboard: this.keyboard, keys: tankKeys }),
      new PlaneKeys(this.partisanPlane, { input: sharedKeys(this.keyboard, planeKeys), bombKey: planeKeys.bomb.codes[0] }))
    const tankList = playerControls(tankKeys), planeList = planePlayerControls(planeKeys)
    const canToggle = () => this.ui.canToggleControls()
    this.ui.controlsUI?.end()
    this.ui.controlsUI = new Controls({ controlKeys: this.flying ? planeList : tankList, canToggle })
    this.controls2UI = new Controls({ positionClass: 'bottom-right', controlKeys: this.flying ? tankList : planeList, canToggle })
  }

  imagesLoaded() {
    return Promise.all([super.imagesLoaded(), this.route.loaded()])
  }

  get running() {
    return this.session.state === 'running'
  }

  /** What every view of this scene draws with. */
  get views() {
    return { projection: this.projection, camera: this }
  }

  /** Whether `body` is on the screen. */
  inView(body) {
    const { x, y } = this.projection.point(body)
    const halfWidth = this.projection.length(body.size.length) / 2, halfHeight = this.projection.length(body.size.height) / 2
    return x + halfWidth > this.cameraX && x - halfWidth < this.cameraX + viewport.width && y + halfHeight > 0 &&
      y - halfHeight < viewport.height
  }

  /** An enemy may fire only while the game runs, its gun is on the screen and the tank within its reach. */
  mayFire(body) {
    return () => {
      if (!this.running || Math.abs(this.tank.x - body.x) > (body.reach ?? Infinity)) return false
      const { x } = this.projection.point(body.muzzle ?? body)
      return x >= this.cameraX && x <= this.cameraX + viewport.width
    }
  }

  /** It sees the tank while the tank is on the screen. */
  sees = target => target.alive && this.inView(target)

  /** Where `aim` gives, swaying along its `axes` as `sway` has it, from a moment of its own. */
  swaying(aim, { axes, metres, period }) {
    const phase = Math.random() * 2 * Math.PI, { clock } = this.session
    return (target, body) => {
      const point = { ...aim(target, body) }, off = metres * Math.sin(phase + clock.now * 2 * Math.PI / period)
      for (const axis of axes) point[axis] += off
      return point
    }
  }

  /** An enemy fires at the marching tank, ahead of it by the flight of its shot at `speed`, laying his gun only so well. */
  marksman(body, speed, rest) {
    return new Marksman(body, this.tank, { rest, sees: this.sees, aim: this.swaying(lead(speed), aimSway.gun) })
  }

  /** A bunker by the road at `x` metres, firing at the tank; the fortified house has its machine gunner in its right window. */
  bunker(kind, x) {
    const body = new Bunker({ kind: bunkerKinds[kind], x, yaw: Math.PI, clock: this.session.clock, targets: this.partisans,
      view: this.screenView })
    body.canFire = this.mayFire(body)
    // it stands by the road, drawn higher, beyond the road the column drives on
    body.y = body.size.height / 2 + spacing.roadside
    const view = new BunkerSprite(body, { kind, ...this.views, z: layers.building, roundLayer: layers.projectile })
    return { sort: 'bunker', kind, body, view, controllers: [this.marksman(body, bunker.speed)] }
  }

  /** An enemy on the ground at `x` metres, driving at the tank or standing, and firing at it if it is armed. */
  groundEnemy(kind, x) {
    const place = { x, yaw: Math.PI }
    const armed = { ...place, clock: this.session.clock, targets: this.partisans }
    let body, view
    if (kind in roadVehicleKinds) {
      body = new RoadVehicle({ ...armed, kind: roadVehicleKinds[kind] })
      view = new RoadVehicleSprite(body, { id: kind, ...this.views })
    } else if (kind === 'truck') {
      body = new Vehicle({ ...place, kind: vehicleKinds.truck })
      view = new VehicleSprite(body, { art: spriteArt['opel-blitz'], facing: -1, ...this.views })
    } else if (kind in gunCarrierKinds) {
      ;({ body, view } = makeGunCarrier(kind, armed, this.views))
    } else if (kind === 'antiTankGun') {
      body = new AntiTankGun(armed)
      view = new AntiTankGunSprite(body, { ...this.views, z: layers.unit, shellLayer: layers.projectile })
    } else {
      const tankKind = kind === 'germanTank' ? 'german' : 'somua'
      const performance = modelPerformance[tankModels[tankKind]]
      body = new Tank({ ...armed, kind: tankKinds[tankKind], cruise: enemy.cruise, reloadTime: enemy.tankReload,
        breakdown: noBreakdown, performance })
      view = new TankSprite(body, { ...this.views, z: layers.unit, shellLayer: layers.projectile, facing: -1,
        ...tankKind === 'german'
          ? { art: panzerIV.art, barrel: panzerIV.barrel } : { art: somuaTank.art, barrel: somuaTank.barrel } })
    }
    body.canFire = this.mayFire(body)
    body.y = body.size.height / 2
    view.position.z = layers.unit
    const rest = body.states.includes('move') ? 'move' : 'idle'
    body.setState(rest)
    const shotSpeed = body instanceof GunCarrier || body instanceof RoadVehicle ? body.kind.gun.speed : tank.shellSpeed
    const controllers = body.states.includes('attack') ? [this.marksman(body, shotSpeed, rest)] : []
    return { sort: 'ground', kind, body, view, controllers }
  }

  /** A plane of a wave comes in from the right over the road, at its height, `ahead` metres beyond the edge. */
  plane(kind, ahead = 0) {
    const altitude = spacing.planeHeight
    const options = { y: altitude, yaw: Math.PI, clock: this.session.clock, canFire: () => this.running }
    const onImpact = point => this.bombBlast(point)
    const own = { diveBomber: { onImpact }, bomber: { y: altitude * 1.4, onImpact },
      fighter: { targets: [this.player], gun: fighterGun, view: this.screenView } }
    const { body, view } = makeAircraft(kind, { ...options, ...own[kind] }, this.views)
    body.x = toMeters(this.cameraX + viewport.width) + body.size.length / 2 + 1 + ahead
    if (kind !== 'fighter') {
      body.enter()
      const { pull } = body.bomb ?? body.bombBay[0]
      return { sort: 'plane', kind, body, view, controllers: [new Bombardier(body, this.tank, { sees: this.sees,
        aim: this.swaying(dropLead(pull), aimSway.bomb) })] }
    }
    // a fighter flies past the plane at its height and fires at it on the way
    if (this.flying) {
      const controllers = [new Interceptor(body, { plane: this.player }), new Gunner(body, this.player, { aim: lead(fighterGun.speed), rest: 'move' })]
      return { sort: 'plane', kind, body, view, controllers }
    }
    const strafer = new Strafer(body, this.player, { sees: this.sees, viewWidth: () => toMeters(viewport.width),
      aim: lead(fighterGun.speed) })
    return { sort: 'plane', kind, body, view, controllers: [strafer] }
  }

  /** Puts an enemy in play: in the world, among the tank's targets, with its controllers. */
  spawn(hostile) {
    hostile.view.position.z = hostile.sort === 'bunker' ? layers.building : layers.unit
    hostile.alive = true
    this.hostiles.push(hostile)
    this.targets.push(hostile.body)
    if (hostile.sort === 'plane') this.fighters.push(hostile.body)
    this.controllers.push(...hostile.controllers)
    this.add(hostile.body, hostile.view)
    return hostile
  }

  /** Takes an enemy out of play. */
  despawn(hostile) {
    this.hostiles.splice(this.hostiles.indexOf(hostile), 1)
    this.targets.splice(this.targets.indexOf(hostile.body), 1)
    if (this.fighters.includes(hostile.body)) this.fighters.splice(this.fighters.indexOf(hostile.body), 1)
    const kept = this.controllers.filter(controller => !hostile.controllers.includes(controller))
    this.controllers.splice(0, this.controllers.length, ...kept)
    this.remove(hostile.body, hostile.view)
  }

  /** An enemy bomb's burst damages the partisans whose bodies it reaches, while the game runs. */
  bombBlast(point) {
    if (this.running) this.blast(point, this.partisans)
  }

  /** The partisan plane's bomb damages every enemy whose body its burst reaches. */
  bombEnemies(point) {
    this.blast(point, this.targets)
  }

  /** A bomb's burst at `point` damages each living one of `bodies` whose body it reaches. */
  blast(point, bodies) {
    for (const { body, damage } of blast(point, bodies, 'bomb', { radius: bomb.radius, reach: 'edge', plane: 'xy' }))
      body.takeHit(damage)
  }

  /** The right edge of the farthest enemy of `sort`, in metres. */
  farthest(sort) {
    return Math.max(...this.hostiles.filter(hostile => hostile.sort === sort).map(({ body }) => body.x + body.size.length / 2))
  }

  /** The enemies of the stage of the road at `x` metres: the stage the column is in when it meets them there. */
  enemiesAt(x) {
    return stageEnemies[this.route.stageAt(x * pxPerMeter - viewport.width).id]
  }

  /** The next vehicle of the stage of the road at `x` metres, standing or driving there; each stage sends its in turn. */
  nextVehicle(x) {
    const { ground } = this.enemiesAt(x)
    this.vehiclesSent.set(ground, (this.vehiclesSent.get(ground) ?? -1) + 1)
    return this.groundEnemy(ground[this.vehiclesSent.get(ground) % ground.length], x)
  }

  /**
   * An enemy passed on the left comes again from the right, as a new one, behind the last of its sort: a bunker a
   * bunker gap apart, where its stage has bunkers, and the next vehicle of its stage a ground gap apart.
   */
  returnPassed() {
    const left = toMeters(this.cameraX)
    for (const hostile of [...this.hostiles]) {
      const { body, sort, kind } = hostile
      if (body.x + body.size.length / 2 >= left) continue
      this.despawn(hostile)
      if (sort === 'plane') continue
      const right = toMeters(this.cameraX + viewport.width)
      if (sort === 'ground') {
        this.spawn(this.nextVehicle(Math.max(right, this.farthest('ground')) + spacing.vehicle))
        continue
      }
      const x = Math.max(right, this.farthest('bunker')) + spacing.bunker + body.size.length / 2
      if (this.enemiesAt(x).bunkers) this.spawn(this.bunker(kind, x))
    }
  }

  /** The planes come in the waves of the stage; a crashed one is gone once its burst is over. */
  airRaid() {
    for (const hostile of this.hostiles.filter(({ sort, body, view }) => sort === 'plane' && body.crashed && !view.burst.visible))
      this.despawn(hostile)
    this.airWaves.update()
  }

  /** Each enemy destroyed counts once. */
  countKills() {
    for (const hostile of this.hostiles) {
      if (!hostile.alive || hostile.body.alive) continue
      hostile.alive = false
      this.score++
    }
  }

  update(dt, t) {
    if (!this.running) return
    // a vehicle in the tank's way stops the column, and so does the loss of the tank or of a lone player's plane
    const halted = this.vehicleCollisions.blocked || this.tank.dead || (this.flyingAlone && this.partisanPlane.dead)
    this.tank.march = halted ? 0 : toMeters(scroll)
    this.cameraX = Math.min(this.levelLength, this.cameraX + (halted ? 0 : scroll * dt))
    this.bounds.min = toMeters(this.cameraX)
    this.bounds.max = toMeters(this.cameraX + viewport.width * .9)
    this.airRaid()
    this.escort.update(dt)
    const vehicles = this.hostiles.filter(({ sort }) => sort === 'ground').map(({ body }) => body)
    this.vehicleCollisions.capture(vehicles)
    super.update(dt, t)
    this.vehicleCollisions.resolve(vehicles, dt)
    // there is no airfield on the road: a plane that touches the ground crashes
    if (this.partisanPlane.alive && this.partisanPlane.isGrounded) this.partisanPlane.setState('dead')
    this.countKills()
    this.returnPassed()
    this.feedback.update()
    this.checkOutcome()
  }

  /** Whether one player flies the plane alone, so its loss loses the game; with two, the tank goes on without it. */
  get flyingAlone() {
    return this.flying && this.players === 1
  }

  /**
   * The tank must reach Trieste. The defeat screen waits until the destroyed tank, or the wreck of a lone player's
   * shot down plane on the ground, has been seen.
   */
  checkOutcome() {
    if (this.losing) return
    if (this.tank.dead || (this.flyingAlone && this.partisanPlane.wrecked)) this.lose(text.defeat)
    else if (this.cameraX >= this.levelLength) this.victory(text.victory)
  }

  clear() {
    ctx.clearRect(0, 0, viewport.width, viewport.height)
    this.route?.render()
  }

  /** The health of a player's vehicle, and the charge of the tank's shot or the bombs left to the plane. */
  status(body) {
    return healthBar(body.health.current / body.health.maximum) + this.extra(body)
  }

  /** The tank's shot power or the plane's bombs. */
  extra(body) {
    return body === this.tank ? powerBar(body.forceShare) : `<div>${icons.bomb.repeat(body.bombs)}</div>`
  }

  /** The score and the first player's vehicle top left, and with two players the second's top right; one player's health stands top right, as a player's always does. */
  sceneUI() {
    const second = this.flying ? this.tank : this.partisanPlane
    return /* html */`
      ${this.players > 1 ? '' : healthBar(this.player.health.current / this.player.health.maximum, 'top-right')}
      <main class="top-left">
        ${this.players > 1 ? this.status(this.player) : this.extra(this.player)}
        <div>Score: ${this.score}</div>
      </main>
      ${this.players > 1 ? /* html */`<div class="top-right">${this.status(second)}</div>` : ''}
    `
  }

  end() {
    this.controls2UI?.end()
    super.end()
  }
}
