import { icons, iconImages } from '/core/io/icons.js'
import { drawSky, viewport } from '/core/io/canvas2d.js'
import Scene2D from '/core/Scene2D.js'
import { healthBar } from '/ui/components.js'
import { randomInRange } from '/core/utils/random.js'
import { assets } from '/config.js'
import Sound from '/core/io/audio/SoundSource.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { potezControls } from '/ui/Controls.js'
import { isLocalCoinHost } from '/ui/DevelopmentCoins.js'
import { sideProjection } from '/core/actor/projection.js'
import { screenView } from '/core/actor/sprites/worldView.js'
import Body from '/core/gameplay/bodies/Body.js'
import Potez from '/core/gameplay/bodies/aircraft/Potez.js'
import DiveBomber from '/core/gameplay/bodies/aircraft/DiveBomber.js'
import LevelBomber from '/core/gameplay/bodies/aircraft/LevelBomber.js'
import Scout from '/core/gameplay/bodies/aircraft/Scout.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import Vehicle, { vehicleKinds } from '/core/gameplay/bodies/vehicles/Vehicle.js'
import Flak, { flak } from '/core/gameplay/bodies/artillery/Flak.js'
import Sentry from '/core/gameplay/controllers/Sentry.js'
import Gunner, { lead } from '/core/gameplay/controllers/Gunner.js'
import Interceptor from '/core/gameplay/controllers/Interceptor.js'
import PlaneKeys from '/core/gameplay/controllers/PlaneKeys.js'
import RearGunner from '/core/gameplay/controllers/RearGunner.js'
import PotezSprite, { markings } from '/core/actor/aircraft/PotezSprite.js'
import { makeAircraft, makeGunCarrier } from '/core/actor/aircraft/enemies.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import VehicleSprite from '/core/actor/vehicles/VehicleSprite.js'
import FlakSprite from '/core/actor/artillery/FlakSprite.js'
import WorldSprite from '/core/actor/sprites/WorldSprite.js'
import { groundUnitLooks } from '/core/actor/groundUnitLooks.js'
import { gunCarrierKinds } from '/core/gameplay/bodies/vehicles/GunCarrier.js'
import AirfieldGuard from './AirfieldGuard.js'
import { missions } from './missions.js'
import Airfield from './Airfield.js'
import ParallaxLayer from './ParallaxLayer.js'
import { texts } from '/scenes/texts.js'
import blast from '/core/gameplay/blast.js'

const text = texts['franjo-kluz']

/** The Potez sinks unless it is flown, metres a second squared: the player has to keep it up (a rule of this game). */
const potezSink = 2.92

/**
 * The part of the sky and the ground every screen shows whole, in pixels: a window 1920 px wide shows the flight as
 * before, at its natural size, a narrower one smaller, so the flight is alike on each (owner, 2026-11-28); a phone shows
 * a third less, drawn bigger.
 */
const view = { width: 1920, height: 400 }
const phoneView = { width: 1280, height: 267 }
/** How many pixels a metre of the world is drawn: the bodies are in metres, the levels and scenery in pixels. */
const pxPerMeter = 30.8
const toMeters = pixels => pixels / pxPerMeter
/**
 * World x of the ruin the plane must fly over, far enough ahead that a pilot just setting off or taking off has time to
 * climb over it (owner), of the airfield a mission takes off from, and of the plane standing on
 * its runway, which begins half the 780 px building past the airfield's x; the sizes come only with the pictures.
 */
const ruinX = 5000
const departureX = -200
const takeoffX = departureX + 600
/**
 * A mission in the air starts at `x`, `highest` pixels above the ground, or on a lower screen, as a phone's, a `share`
 * of what it shows: no higher than the camera keeps the plane (`followPlane`), so the ground is in view (owner).
 */
const flightStart = { x: 200, share: 3 / 4, highest: 750 }
/** Where the scene is found, to start it again for the next mission. */
const scenePath = 'franjo-kluz'
/** Seconds the story of a won mission shows before the next one: as long as the UI shows a message. */
const nextMissionDelay = 3

/** The mission the next scene of this game starts with: the first, unless one was just won. */
let missionToStart = 0

/** The next scene of this game starts with mission `index`. */
export const continueWithMission = index => {
  missionToStart = index
}

/**
 * On the local server, `?mission=3` before the `#` starts the game with that mission, to try a level without flying
 * the ones before it.
 */
const missionToTry = () => {
  if (!isLocalCoinHost(location.hostname)) return 0
  const number = Number(new URLSearchParams(location.search).get('mission'))
  return Number.isInteger(number) && number >= 1 && number <= missions.length ? number - 1 : 0
}
/**
 * The fastest touchdown the plane survives, the sink rates of a hard landing and of a crash, in metres a second, and
 * the speed under which it has stopped. The owner wants landing easy: holding down to the ground sinks about 10 m/s
 * and is only a hard landing, and the takeoff speed of 10.14 leaves room above it.
 */
const landing = { airspeed: 19.5, hardSink: 4.87, crashSink: 11.36, stopped: .65 }
/** How close to a bomb's impact a target is destroyed, in metres: the reach of the burst beyond its body. */
export const bombBlast = { radius: 3.89 }
/** The ruin comes back this far ahead after the plane passes it, as the old scrolling scenery did. */
const ruinReturn = { min: 1920, max: 5760 }
/** A raider enters this far outside the view unless its raid says otherwise, and has gone this far past it, in px. */
const raiderMargin = 200
const raiderGone = 600
/** A Ju 87 flies this high above the ground, in metres: high enough to dive, low enough to be fought. */
const diveBomberAltitude = 14.61
/** A He 111 flies higher, out of the Potez's way, and a Storch low, in metres above the ground. */
const bomberAltitude = 21
const scoutAltitude = 13

export default class FranjoKluzScene extends Scene2D {
  constructor({ manager } = {}) {
    super({
      controlKeys: potezControls,
      goal: text.goal,
      view,
      phoneView,
      reportText: text.report,
    })
    this.manager = manager
  }

  init() {
    this.missionIndex = missionToStart || missionToTry()
    missionToStart = 0
    this.mission = missions[this.missionIndex]
    /** The ground is the bottom of what the screen shows. */
    this.groundLevel = viewport.height
    this.projection = sideProjection({ pxPerMeter, groundY: this.groundLevel })
    /** What the screen shows, where rounds leave play. */
    this.screenView = screenView(this.projection, this)
    /** Whether the enemy knows the plane is hostile; the NDH plane of a disguised mission fools it until half way. */
    this.alarm = { raised: !this.mission.disguised }
    /** Heard everywhere, not from one place: the whole valley is on alert; in an air raid, from the start. */
    this.siren = { sounds: [new Sound('air-raid-siren.mp3', { profile: 'ambience', autoplay: this.mission.airRaid })] }
    this.audioChildren.push(this.siren)
    const camera = this
    const departure = this.mission.takeoff && new Airfield({ camera, groundY: this.groundLevel, x: departureX })
    this.aerodrom = new Airfield({ camera, groundY: this.groundLevel, x: this.mission.airfieldX })
    this.airfields = [departure, this.aerodrom].filter(Boolean)
    this.ruina = new WorldSprite('game-ready/scenery/franjo-kluz/ruina.webp', { camera, groundY: this.groundLevel, x: ruinX })

    /**
     * What the plane's guns and bombs can hit, the raiders its rounds can hit, those the observer fires back at, and
     * what it can crash into. The observer fires only at raiders that know the plane is hostile, or he gives it away.
     */
    this.targets = []
    this.fighters = []
    this.foes = []
    this.solids = []
    /** The view's left and right in metres, which keep the plane in it. */
    this.bounds = { min: 0, max: toMeters(viewport.width) }
    const above = Math.min(flightStart.highest, flightStart.share * viewport.height)
    const start = { x: departure ? takeoffX : flightStart.x, y: this.groundLevel - (departure ? 0 : above) }
    this.player = new Potez({
      x: toMeters(start.x), y: toMeters(this.groundLevel - start.y), onGround: Boolean(departure),
      clock: this.session.clock, groundAt: x => this.groundAt(x), bounds: this.bounds, canFire: () => this.running,
      targets: this.targets, fighters: this.fighters, solids: this.solids, onBombImpact: point => this.destroyAround(point),
      view: this.screenView, sink: potezSink, ammo: this.mission.ammo, bombs: this.mission.bombs,
    })
    this.playerView = new PotezSprite(this.player, { src: this.mission.disguised ? markings.ndh : markings.partisan,
      ...this.views })
    this.audioPlayer = () => this.playerView
    this.input = new Input(inputLayouts.potez)
    this.controllers.push(new PlaneKeys(this.player, { input: this.input, bombKey: inputLayouts.potez.bombKey }),
      new RearGunner(this.player, { fighters: this.foes }))
    /** How many shots and bombs the plane has let go, which give away a disguised plane to the enemy who sees them. */
    this.attacksSeen = 0

    /** The enemies on the ground and the raiders, who come at the start, so their pictures do not delay it. */
    this.enemies = []
    this.raiders = []
    // in the first missions the plane can crash into the ruin; later it is only scenery
    this.ruinBody = new Body({ states: { idle: {}, dead: {} } })
    if (this.mission.solidRuin) this.solids.push(this.ruinBody)
    /** How many raiders have come so far, and those now in the air over the view. */
    this.raidersSent = 0
    this.inPlay = new Set()
    /** Those who know the plane is hostile; their gunners fire at it, and the soldiers among them keep watch no more. */
    this.alerted = new Set()
    this.followPlane(0)

    this.scenery = [
      new ParallaxLayer({ src: 'game-ready/scenery/shumarak.webp', count: 10, depth: .2, z: 2, camera,
        place: height => this.groundLevel + 5 - height / 2 }),
      new ParallaxLayer({ src: 'game-ready/scenery/cloud-trieste-0.webp', count: 3, depth: .1, drift: -16, z: 3, camera, opacity: .8,
        place: () => randomInRange(this.groundLevel * .08, this.groundLevel * .65) }),
      new ParallaxLayer({ src: 'nature/zbun.png', count: 10, depth: 1, z: -2, camera,
        place: height => randomInRange(this.groundLevel - height / 2, this.groundLevel) }),
    ]

    // partisan riflemen guard the airfields and fire at the raiders over them
    this.guard = new AirfieldGuard({ airfields: this.airfields, groundAt: x => this.groundAt(x), pxPerMeter, views: this.views,
      underAttack: () => this.raiders.some(({ body }) => body.alive && this.inPlay.has(body) && this.inView(body)) })
    this.add(...this.airfields, ...this.guard.drawables, this.ruina, this.player, this.playerView, ...this.scenery)
  }

  /**
   * The enemies of the mission take their places, out of the first frame's view: made at the start, their pictures load
   * while the plane sets off, not before the start screen.
   */
  deploy() {
    this.enemies = this.mission.enemies.map(({ kind, x }) => this.createEnemy(kind, x))
    this.targets.push(...this.enemies.map(({ body }) => body))
    this.solids.push(...this.enemies.filter(({ body }) => body instanceof Vehicle).map(({ body }) => body))
    this.raiders = this.mission.raids.map(({ kind }) => this.createRaider(kind))
    // calm soldiers keep watch: they stand and walk their patrol in turn until they fire
    this.controllers.push(...this.enemies.filter(({ body }) => body.kind === sideSoldiers.rifleman).map(({ body }) => new Sentry(body)))
    // The plane is drawn in front of the buildings and the enemies, so a crash into them is seen burning and falling.
    this.world.objects.splice(this.world.objects.indexOf(this.player), 0, ...this.enemies.flatMap(({ body, view }) => [body, view]))
    this.syncSounds()
    if (this.alarm.raised) this.openFire(this.armed)
  }

  /** What every view of this scene draws with. */
  get views() {
    return { projection: this.projection, camera: this }
  }

  get running() {
    return this.session.state === 'running'
  }

  /** The task of the mission flashes up as the plane sets off; the start screen has the game's general orders. */
  start() {
    this.deploy()
    super.start()
    // the sizes of the airfields and the ruin are known only once their pictures have loaded
    this.ruina.x = this.clearOfAirfields(this.ruina.x)
    this.placeRuin()
    this.ui.showMessage(this.mission.intro)
  }

  /** An enemy on the ground at `x` pixels: its body, which stands on the ground, and its view. */
  createEnemy(kind, x) {
    const place = { x: toMeters(x), clock: this.session.clock, targets: [this.player], canFire: () => this.running }
    if (kind === 'flak') {
      const body = new Flak(place)
      body.y = body.size.height / 2
      return { body, view: new FlakSprite(body, this.views) }
    }
    if (kind in gunCarrierKinds)
      return makeGunCarrier(kind, { ...place, y: gunCarrierKinds[kind].size.height / 2, yaw: Math.PI, view: this.screenView }, this.views)
    const { art, attack, facing = 1 } = groundUnitLooks[kind]
    if (kind === 'soldier') {
      const body = new SideSoldier({ ...place, kind: sideSoldiers.rifleman, y: sideSoldiers.rifleman.size.height / 2, yaw: Math.PI,
        view: this.screenView })
      return { body, view: new SideSoldierSprite(body, { art, ...this.views }) }
    }
    const { Body: VehicleBody } = groundUnitLooks[kind]
    const body = new VehicleBody({ kind: vehicleKinds[kind], x: place.x, y: vehicleKinds[kind].size.height / 2,
      yaw: facing < 0 ? Math.PI : 0, targets: [this.player], canFire: () => this.running })
    return { body, view: new VehicleSprite(body, { art, attack, facing, ...this.views }) }
  }

  /** A Bf 109 flies at the plane; a Ju 87 at its own height, and bombs what the scene says its burst reaches. */
  createRaider(kind) {
    const options = { clock: this.session.clock, canFire: () => this.running, groundAt: x => this.groundAt(x),
      onCrash: point => this.destroyAround(point) }
    const bombs = { onImpact: point => this.bombGround(point) }
    const own = { diveBomber: bombs, bomber: bombs, fighter: { targets: [this.player], view: this.screenView } }
    return makeAircraft(kind, { ...options, ...own[kind] }, this.views)
  }

  /** What the Ju 87s dive on: the plane, only while it stands on the ground. */
  groundedPlane() {
    const { player } = this
    return {
      get x() {
        return player.x
      },
      get y() {
        return player.y
      },
      get alive() {
        return player.alive && player.isGrounded
      },
    }
  }

  /** A gunner for an armed enemy: the flak leads the plane with its slow shell; the Ju 87s dive on it on the ground. */
  gunnerFor(body) {
    const rest = this.raiders.some(raider => raider.body === body) ? 'move' : 'idle'
    if (body instanceof DiveBomber || body instanceof LevelBomber) return new Gunner(body, this.groundedPlane(), { rest })
    return new Gunner(body, this.player, { rest, ...body instanceof Flak && { aim: lead(flak.shellSpeed) } })
  }

  /** The living ones of `bodies` whose body reaches into a bomb's burst at `point`. */
  bombed(point, bodies) {
    return blast(point, bodies, 'bomb', { radius: bombBlast.radius, reach: 'edge', plane: 'xy' }).map(({ body }) => body)
  }

  /** Every living target whose body reaches into a burst at `point` is destroyed outright, a group of men all of them. */
  destroyAround(point) {
    for (const target of this.bombed(point, this.targets)) target.setState('dead')
  }

  /** A Ju 87's bomb destroys the plane standing on the ground when its body reaches into the blast. */
  bombGround(point) {
    const { player } = this
    if (!player.isGrounded || !this.bombed(point, [player]).length) return
    this.crashReason = text.bombedOnGround
    player.setState('dead')
  }

  /** The enemies that can aim at the plane; the Hummel's fixed cannon is not an automatic anti-aircraft gun. */
  get armed() {
    return [...this.enemies, ...this.raiders].map(({ body }) => body)
      .filter(body => typeof body.aimAt === 'function' && body.states.includes('attack'))
  }

  /** The enemy knows the plane is hostile: the living among `bodies` stop keeping watch and fire at it. */
  openFire(bodies) {
    for (const body of bodies) {
      if (body.dead || this.alerted.has(body)) continue
      this.alerted.add(body)
      if (this.fighters.includes(body)) this.foes.push(body)
      this.release(body, Sentry)
      this.controllers.push(this.gunnerFor(body))
    }
  }

  /** Takes `body` from its controllers of `kind`. */
  release(body, kind) {
    const kept = this.controllers.filter(controller => !(controller.body === body && controller instanceof kind))
    this.controllers.splice(0, this.controllers.length, ...kept)
  }

  /** Whether the body is in the air or on the ground of the view. */
  inView(body) {
    const { x, y } = this.projection.point(body)
    const halfWidth = this.projection.length(body.size.length) / 2, halfHeight = this.projection.length(body.size.height) / 2
    return x + halfWidth > this.cameraX && x - halfWidth < this.cameraX + viewport.width &&
      y + halfHeight > this.cameraY && y - halfHeight < this.cameraY + viewport.height
  }

  /** Whether the enemy is on the ground, or a raider now over the view. */
  isPresent(body) {
    return !this.raiders.some(raider => raider.body === body) || this.inPlay.has(body)
  }

  /**
   * Before the alarm, the armed enemies in view who see the plane attack, or see others in view firing at it, fire
   * back. Those who come into view while all is calm stay fooled.
   */
  alertInView(attack = false) {
    if (this.alarm.raised) return
    const inView = this.armed.filter(body => body.alive && this.isPresent(body) && this.inView(body))
    if (attack || inView.some(body => this.alerted.has(body))) this.openFire(inView)
  }

  /** A shot or a bomb of the plane gives it away. */
  watchAttacks() {
    const attacks = this.player.shotsFired + this.player.bombsDropped
    if (attacks > this.attacksSeen) this.alertInView(true)
    this.attacksSeen = attacks
  }

  /** Each raider comes when the view reaches its place: head on from the right edge, or from behind the left. */
  sendRaiders() {
    const raid = this.mission.raids[this.raidersSent]
    if (!raid || !this.running) return
    const edge = raid.fromBehind ? this.cameraX : this.cameraX + viewport.width
    if (edge < raid.x) return
    const raider = this.raiders[this.raidersSent++]
    if (raider.body.alive) this.enterRaider(raider, raid)
  }

  /** In an air raid a raider that has left the view comes back from the other side until it is shot down. */
  returnRaiders() {
    if (!this.mission.airRaid || !this.running) return
    for (const raider of this.raiders.slice(0, this.raidersSent))
      if (raider.body.alive && !this.inPlay.has(raider.body)) this.enterRaider(raider, { fromBehind: !raider.fromBehind })
  }

  /**
   * A raider comes `distance` pixels outside the view: a fighter just above or below the plane, flying past it, a Ju 87
   * at its own. It is drawn behind the plane; on a phone, whose narrower view leaves less time to dodge, it passes behind
   * it without a crash (owner).
   */
  enterRaider(raider, { fromBehind, distance = raiderMargin }) {
    const { body, view } = raider
    raider.fromBehind = fromBehind
    body.x = toMeters(fromBehind ? this.cameraX - distance : this.cameraX + viewport.width + distance)
    body.face(fromBehind ? 1 : -1)
    if (body instanceof DiveBomber || body instanceof LevelBomber) {
      body.y = this.groundAt(body.x) + (body instanceof LevelBomber ? bomberAltitude : diveBomberAltitude)
      body.enter()
    } else if (body instanceof Scout) body.y = this.groundAt(body.x) + scoutAltitude
    else
      this.controllers.push(new Interceptor(body, { plane: this.player, groundAt: x => this.groundAt(x) }))
    this.inPlay.add(body)
    this.targets.push(body)
    this.fighters.push(body)
    if (this.alarm.raised || this.alerted.has(body)) this.foes.push(body)
    if (!viewport.onPhone) this.solids.push(body)
    this.world.objects.splice(this.world.objects.indexOf(this.player), 0, body, view)
    this.syncSounds()
  }

  /** Takes `body` out of the lists the plane fights; its view stays to show its crash. */
  leaveFight(body) {
    for (const list of [this.targets, this.fighters, this.foes, this.solids]) if (list.includes(body)) list.splice(list.indexOf(body), 1)
  }

  /**
   * A raider far past the view has gone: head on past its left, from behind past its right, or past its left once it
   * has dropped behind the faster view. A crashed one fights no more.
   */
  removeRaiders() {
    for (const raider of this.raiders) {
      const { body, view } = raider
      if (!this.inPlay.has(body)) continue
      if (body.crashed) this.leaveFight(body)
      if (body.dead) continue
      const screenX = this.projection.point(body).x - this.cameraX
      if (screenX >= -raiderGone && !(raider.fromBehind && screenX > viewport.width + raiderGone)) continue
      this.inPlay.delete(body)
      this.leaveFight(body)
      this.release(body, Interceptor)
      this.remove(body, view)
    }
  }

  /** Half way to the airfield the enemy sees through the disguise. */
  raiseAlarm() {
    if (this.alarm.raised || this.player.x * pxPerMeter < this.aerodrom.x / 2) return
    this.soundAlarm()
  }

  /** The air raid siren wails and all the enemy opens fire. */
  soundAlarm() {
    this.alarm.raised = true
    this.siren.sounds[0].play()
    this.openFire(this.armed)
    this.foes.splice(0, this.foes.length, ...this.fighters)
  }

  /**
   * The view moves on at the plane's airspeed and rises with it above a quarter of the screen's height, never sinking
   * under the ground, which stays at its bottom also on a screen turned since the ground was laid; the plane keeps
   * within it.
   */
  followPlane(dt) {
    this.cameraX += this.player.airspeed * pxPerMeter * dt
    this.cameraY = Math.min(this.groundLevel - viewport.height, this.projection.point(this.player).y - viewport.height / 4)
    this.bounds.min = toMeters(this.cameraX)
    this.bounds.max = toMeters(this.cameraX + viewport.width)
  }

  /** The height in metres of what stands under `x` metres: a runway's top, or the ground elsewhere. */
  groundAt(x) {
    const surface = this.airfieldAt(x)?.surface ?? this.groundLevel
    return toMeters(this.groundLevel - surface)
  }

  /** The airfield whose runway is under `x` metres, if any. */
  airfieldAt(x) {
    return this.airfields.find(airfield => airfield.holds(x * pxPerMeter))
  }

  /** Where the ruin may stand near `x`: past the building and runway of any airfield it would stand on. */
  clearOfAirfields(x) {
    const half = this.ruina.width / 2
    let place = x
    for (const airfield of this.airfields) {
      const left = airfield.x - airfield.width / 2
      if (place + half > left && place - half < airfield.runway.right) place = airfield.runway.right + this.ruina.width
    }
    return place
  }

  /** The ruin the plane can crash into stands where its picture stands. */
  placeRuin() {
    const { ruina, ruinBody } = this
    ruinBody.size = { length: toMeters(ruina.width), height: toMeters(ruina.height), width: 1 }
    ruinBody.x = toMeters(ruina.x)
    ruinBody.y = toMeters(this.groundLevel - ruina.y)
  }

  /** The ruin never comes back over the airfield to land on or its runway. */
  returnRuin() {
    if (this.ruina.x + this.ruina.width / 2 > this.cameraX) return
    this.ruina.x = this.clearOfAirfields(this.cameraX + viewport.width + randomInRange(ruinReturn.min, ruinReturn.max))
    this.ruina.audioRevision = (this.ruina.audioRevision ?? 0) + 1
    this.placeRuin()
  }

  checkOutcome() {
    if (this.player.wrecked) this.lose(this.crashReason ?? text.fallen)
    this.checkLanding()
  }

  /**
   * The plane may touch the ground only on a runway and slowly enough, or it crashes. Flying past the runway to land
   * on loses the mission; stopping on it wins, however many enemies were destroyed on the way, but in an air raid
   * only once no raider is left.
   */
  checkLanding() {
    const { player, aerodrom } = this
    if (player.dead) return
    if (!player.isGrounded) {
      if (player.x * pxPerMeter > aerodrom.runway.right) this.defeat(text.missedAirfield)
      return
    }
    const { airspeed, sink } = player.touchdown
    this.crashReason = !this.airfieldAt(player.x) ? text.offRunway
      : airspeed > landing.airspeed ? text.tooFast
        : sink > landing.crashSink ? text.tooHard : null
    if (this.crashReason) return player.setState('dead')
    if (aerodrom.holds(player.x * pxPerMeter) && player.airspeed < landing.stopped && this.raidersDown) {
      const kind = sink < landing.hardSink ? text.softLanding : text.hardLanding
      this.completeMission(text.missionDone(kind))
    }
  }

  get raidersDown() {
    return !this.mission.airRaid || this.raiders.every(({ body }) => body.dead)
  }

  /** The last mission wins the game; any other tells how its story goes on and starts the next mission. */
  completeMission(text) {
    if (this.missionIndex === missions.length - 1) return this.victory(text)
    if (this.missionCompleted) return
    this.missionCompleted = true
    this.ui.showMessage(this.mission.outro)
    this.session.presentation.after(nextMissionDelay, () => {
      continueWithMission(this.missionIndex + 1)
      this.manager.start(scenePath, true, { prepaid: true })
    })
  }

  /** The plane's health top right, as a player's always is; rounds above bombs top left. */
  sceneUI() {
    const { bombs, ammo, health } = this.player
    return /* html */`
      ${healthBar(health.current / health.maximum, 'top-right')}
      <div class="top-left">
        <div>
          <img src="${assets.images}${iconImages.ammunition}" alt="Rounds" width="32" height="8"> ${ammo}
          <br>${icons.bomb.repeat(bombs)}
        </div>
      </div>
    `
  }

  clear() {
    drawSky(this.groundLevel - this.cameraY, '#6f9ebc', '#d0d7cd', -this.cameraY)
  }

  update(dt, t) {
    this.followPlane(dt)
    super.update(dt, t)
    this.returnRuin()
    this.sendRaiders()
    this.returnRaiders()
    this.removeRaiders()
    this.raiseAlarm()
    this.watchAttacks()
    this.alertInView()
    this.guard.update()
    this.checkOutcome()
  }

  end() {
    this.input?.end()
    super.end()
  }
}
