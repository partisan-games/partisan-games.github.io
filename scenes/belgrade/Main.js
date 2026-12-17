import { attackLabels } from '/core/io/keys.js'
import Sound from '/core/io/audio/SoundSource.js'
import Scene2D from '/core/Scene2D.js'
import { viewerTarget } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import SideSoldier, { sideSoldiers, sideGun } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import ViewerFighter from '/core/gameplay/controllers/ViewerFighter.js'
import { riflemanViews, sentryViews, submachineViews, coveredGunnerViews } from '/core/actor/soldiers/frontEnemyArt.js'
import { germanTrenchViews } from '/core/actor/soldiers/frontStandingArt.js'
import enemyKinds from '/core/gameplay/frontEnemyKinds.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import { sideProjection } from '/core/actor/projection.js'
import { showCrosshair, hideCrosshair } from '/core/io/crosshair.js'
import { healthBar } from '/ui/components.js'
import Health from '/core/gameplay/Health.js'
import Explosion from '/core/actor/effects/Explosion.js'
import { assets } from '/config.js'
import { iconImages } from '/core/io/icons.js'
import { gameplayInputAllowed } from '/core/io/inputContext.js'
import { randomInRange } from '/core/utils/random.js'
import streets from './streets.js'
import Panorama from './Panorama.js'
import OpeningView from '/core/actor/soldiers/OpeningView.js'
import CrossingTank from '/core/actor/vehicles/CrossingTank.js'
import CrossingArmoredCar from '/core/actor/vehicles/CrossingArmoredCar.js'
import SupplyCrate from '/core/objects/SupplyCrate.js'
import ThrownMolotov from '/core/actor/effects/ThrownMolotov.js'
import ReliefTank from '/core/actor/vehicles/ReliefTank.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const text = texts.belgrade

/**
 * A German of the street: his pace in metres a second and his hit box; `shotInterval` is how often the German with a
 * rifle once fired, twice a second.
 */
const occupier = { speed: 1.98, shotInterval: .5, size: { length: .5, height: 1.8, width: .25 } }
/** How each kind of German is drawn: the soldiers of the catalogue seen from the front. */
const arts = { rifleman: riflemanViews.front, sentry: sentryViews.front, submachineGunner: submachineViews.front,
  machineGunner: coveredGunnerViews.front, nemac: germanTrenchViews.front }

/** The Germans come in turn: the rifleman, the sentry and the full figure shared with Neretva. */
const lineup = ['rifleman', 'sentry', 'nemac']
const coverLineup = ['rifleman', 'machineGunner', 'submachineGunner', 'nemac']
const doorLineup = ['rifleman', 'submachineGunner', 'sentry', 'nemac']
/**
 * How fast the street slides by, in screen heights a second; how long, in seconds, a German in hiding waits before he
 * fires and how long he fires before he hides again; and what share of the Germans step out of hiding.
 */
const pace = { slide: .03, aim: [.9, 1.8], exposed: [2.5, 4], ambushShare: .7 }
const tankArrival = 9
/**
 * The Red Army's help (owner, 2026-11-27): once a street, `arrival` seconds into it and once no German vehicle is on
 * it, a T-34 drives across the other way and fells a few of the Germans in sight.
 */
const relief = { arrival: 24 }
/**
 * The fight is evenly harder and slower than at first (owner): a shot fells a German two times in three, and what hits
 * the player takes two thirds of its damage.
 */
const toughness = { fell: 2 / 3, harm: 2 / 3 }
const supplies = { magazine: 24, roundsPerCrate: 12, molotovs: 3, reloadTime: 1.6 }
/** How far, in metres at each German's own distance, a Molotov cocktail's fire fells the men round where it shatters. */
const fireReach = 2
const canShoot = ({ session, ui }) => session.state === 'running' && !ui.screen && !ui.ended && !ui.outro

export default class OtpisaniScene extends Scene2D {
  constructor() {
    super({
      controlKeys: { [attackLabels.pointer]: uiTexts.controls.shoot, [attackLabels.rightPointer]: uiTexts.controls.grenade },
      intro: text.intro,
      reportText: text.report,
    })
    document.addEventListener('auxclick', this.handleAuxClick)
  }

  init() {
    // The stationary gunner stands in the middle of what the camera shows, independent of the aim cursor.
    this.player = { position: { x: this.width * .5, y: this.height * .95 }, sounds: [] }
    this.player.shotSound = new Sound(gunSounds.rifle.own, { profile: 'rifle', spatial: { getPosition: () => this.player.position } })
    this.player.sounds.push(this.player.shotSound)
    this.health = new Health()
    const viewer = viewerTarget(this.health)
    this.defender = { get alive() {
      return viewer.alive
    }, takeHit: damage => viewer.takeHit(damage * toughness.harm) }
    this.audio = new Sound('otpisani.mp3', { stream: true, profile: 'music', loop: true })
    this.player.sounds.push(this.audio)
    this.fireSound = new Sound('fire-swoosh.mp3')
    this.player.sounds.push(this.fireSound)
    this.blast = new Explosion(this, { scale: .65 })
    this.add(this.blast)
    this.spawned = 0
    this.ambushesSpawned = { cover: 0, door: 0 }
    this.poeni = 0
    /** The occupiers, `{ body, view, spot }`; a German in hiding has the spot he hides at. */
    this.occupiers = []
    this.crates = []
    /** The bottles in flight, which shatter in fire once they land. */
    this.thrown = new Set()
    /** How long each occupier still walking has walked, and how long he walks before he fires, in seconds. */
    this.walks = new Map()
    /** How long each German out of hiding has been out, when he fires and when he hides again. */
    this.ambushes = new Map()
    // only the first street before the start; each next one loads while the one before it is fought (update)
    this.panoramas = []
    this.startStage(0)
    showCrosshair()
  }

  /** The street of `index` slides in from its start, with no Germans yet and its own count of the fallen. */
  startStage(index) {
    for (const { body, view } of this.occupiers) this.remove(body, view)
    this.remove(...this.crates, ...this.thrown)
    this.thrown.clear()
    this.occupiers = []
    this.walks.clear()
    this.ambushes.clear()
    if (this.tank) this.remove(this.tank)
    this.tank = null
    this.tankTimer = 0
    this.tankSpawned = false
    if (this.relief) this.remove(this.relief)
    this.relief = null
    this.reliefTimer = 0
    this.reliefSent = false
    this.molotovs = supplies.molotovs
    this.ammunition = supplies.magazine
    this.reloadTime = 0
    this.molotovArmed = false
    this.blast.hide()
    this.stage = streets[index]
    this.stageIndex = index
    this.fallen = 0
    this.background = this.panoramas[index] ??= new Panorama(streets[index].image, this)
    this.cameraX = 0
    this.crates = this.stage.supplies.map(([x, feet]) => new SupplyCrate({ x, feet, scale: () => this.scale }))
    this.add(...this.crates)
    this.spawnElapsed = 0
    this.intervalIzlaska = 3000
    this.dodajNeprijatelja()
  }

  /** Screen pixels to a pixel of the panorama. */
  get scale() {
    return this.background.scale
  }

  /** The panorama's pixels the camera shows now, with a margin so no one appears at the very edge. */
  get shown() {
    const margin = 60
    return { from: (this.cameraX + margin) / this.scale, to: (this.cameraX + this.width - margin) / this.scale }
  }

  /** The projection of a place where a man 1.8 m is `man` panorama pixels tall, his feet on `feet`. */
  projectionAt({ feet, man }) {
    return sideProjection({ pxPerMeter: man / 1.8 * this.scale, groundY: feet * this.scale })
  }

  /**
   * A German of `kind` at `x` panorama pixels, with what draws him there and what makes him fire, `aimTime` seconds
   * after he rises. A rifleman fires a round each `shotInterval` of his kind; a gunner fires his automatic at its rate
   * in bursts as long as his picture draws them, one each `shotInterval`, its rounds together as hard as one round of
   * his gun. The German with a rifle fires as seldom as the other riflemen, each round as hard as the rounds he once
   * fired twice a second, so the street stays as hard (owner).
   */
  occupierAt(place, x, kind, { aimTime = 0, ...options } = {}) {
    const projection = this.projectionAt(place)
    const art = arts[kind]
    const { shotInterval } = enemyKinds[kind === 'nemac' ? 'rifleman' : kind]
    const gun = sideGun(art.firearm)
    let { damage } = firearmOf(art.firearm)
    if (kind === 'nemac') damage *= shotInterval / occupier.shotInterval
    const { burst } = art
    const infantry = sideSoldiers.germanInfantry
    const weapon = { ...infantry.weapon, ...gun, bullets: false, waits: true, magazine: Infinity,
      ...burst ? { damage: damage * gun.interval / burst } : { interval: shotInterval, damage } }
    const kindOf = { ...infantry, kneel: undefined, size: occupier.size, speed: occupier.speed, weapon }
    const body = new SideSoldier({ kind: kindOf, x: x * this.scale / projection.length(1), y: .9, ...options })
    const fighter = new ViewerFighter(body, { target: this.defender, aimTime,
      ...burst && { burst, again: shotInterval - burst } })
    const view = new SideSoldierSprite(body, { art, projection, camera: this })
    return { body, view, fighter }
  }

  /** Most Germans step out of a door or rise behind cover in sight; the others cross a street from an edge. */
  dodajNeprijatelja() {
    const { from, to } = this.shown
    const taken = new Set(this.occupiers.map(({ spot }) => spot))
    const spots = this.stage.spots.filter(spot => !taken.has(spot) && spot.to > from && spot.from < to)
    if (spots.length && Math.random() < pace.ambushShare) return this.ambush(spots[Math.floor(Math.random() * spots.length)])
    const fromLeft = Math.random() > .5
    const edge = fromLeft ? from : to
    const street = this.stage.streets.find(street => street.from <= edge && edge <= street.to)
    if (!street) return
    const kind = lineup[this.spawned++ % lineup.length]
    const { body, view, fighter } = this.occupierAt(street, edge, kind, { yaw: fromLeft ? 0 : Math.PI })
    body.setState('move')
    const shown = new OpeningView(view)
    this.occupiers.push({ body, view: shown, fighter })
    this.walks.set(body, { walked: 0, walkTime: randomInRange(1, 3.5) })
    this.add(body, shown)
  }

  /**
   * A German appears at `spot`, somewhere along it: in a doorway, or rising behind cover or in a window. He aims a
   * while, fires, and hides again unless he falls.
   */
  ambush(spot) {
    const x = randomInRange(Math.max(spot.from, this.shown.from), Math.min(spot.to, this.shown.to))
    // a window shows him from the hips up, so he stands there as in a doorway; cover hides a crouching one
    const covered = spot.opening !== undefined && spot.opening.top === undefined
    const kinds = covered ? coverLineup : doorLineup
    let kind = kinds[this.ambushesSpawned[covered ? 'cover' : 'door']++ % kinds.length]
    if (kind === 'machineGunner') {
      const { anchor, bounds: [, top, , bottom], clips: { attack: { muzzle } } } = arts.machineGunner
      const muzzleHeight = spot.man * (anchor.y - muzzle.y) / (bottom - top)
      if (spot.feet - spot.opening.bottom >= muzzleHeight) kind = 'rifleman'
    }
    const wait = { out: 0, aim: randomInRange(...pace.aim), exposed: randomInRange(...pace.exposed) }
    const { body, view, fighter } = this.occupierAt(spot, x, kind, { aimTime: wait.aim })
    fighter.raise()
    const opening = spot.opening && Object.fromEntries(Object.entries(spot.opening).map(([side, at]) => [side, at * this.scale]))
    const shown = new OpeningView(view, { opening })
    this.occupiers.push({ body, view: shown, fighter, spot })
    this.ambushes.set(body, wait)
    this.add(body, shown)
  }

  /** Each occupier who has walked his while fires; a fallen one walks no more. */
  attack(dt) {
    for (const [occupier, walk] of this.walks)
      if (occupier.dead) this.walks.delete(occupier)
      else if ((walk.walked += dt) > walk.walkTime) {
        this.occupiers.find(({ body }) => body === occupier).fighter.fire()
        this.walks.delete(occupier)
      }
  }

  /** A German out of hiding, who fires once he has aimed, hides again once he has been out his while. */
  lieInWait(dt) {
    for (const [body, wait] of this.ambushes) {
      if (body.dead) {
        const { view: { view } } = this.occupiers.find(occupier => occupier.body === body)
        if (view.leavesBody === false) this.removeAmbush(body)
        else this.ambushes.delete(body)
        continue
      }
      wait.out += dt
      if (wait.out < wait.aim + wait.exposed) continue
      this.removeAmbush(body)
    }
  }

  removeAmbush(body) {
    this.ambushes.delete(body)
    const index = this.occupiers.findIndex(occupier => occupier.body === body)
    this.remove(body, this.occupiers[index].view)
    this.occupiers.splice(index, 1)
  }

  get energija() {
    return this.health.current
  }

  updateTank(dt) {
    if (this.tank) {
      if (this.tank.gone) {
        this.remove(this.tank)
        this.tank = null
      }
      return
    }
    if (this.tankSpawned) return
    this.tankTimer += dt
    if (this.tankTimer < tankArrival) return
    const place = this.crossingFrom(this.germanDirection)
    if (!place) return
    const { vehicle } = this.stage
    const onShot = damage => this.health.damage(damage * toughness.harm)
    const tank = vehicle === 'tank' ? new CrossingTank({ ...place, onShot })
      : new CrossingArmoredCar({ kind: vehicle, ...place, onShot })
    this.tank = tank
    this.tankSpawned = true
    this.add(tank)
  }

  /** The way the German vehicle of this street drives; the Red Army comes the other way. */
  get germanDirection() {
    return this.stageIndex % 2 === 0 ? 1 : -1
  }

  /** Where a vehicle driving the way of `direction` comes into the view, on a street that crosses all of it. */
  crossingFrom(direction) {
    const edge = direction > 0 ? this.cameraX : this.cameraX + this.width
    const farEdge = edge + direction * this.width
    const lane = this.stage.streets.find(({ from, to }) =>
      from * this.scale <= Math.min(edge, farEdge) && to * this.scale >= Math.max(edge, farEdge))
    if (!lane) return null
    return { x: edge, feet: lane.feet * this.scale, pixelsPerMeter: this.projectionAt(lane).length(1), direction, camera: this }
  }

  /** The T-34 comes once a street, when no German vehicle is on it, and goes once it has passed. */
  updateRelief(dt) {
    if (this.relief) {
      if (!this.relief.passed) return
      this.remove(this.relief)
      this.relief = null
      return
    }
    if (this.reliefSent) return
    this.reliefTimer += dt
    if (this.reliefTimer < relief.arrival || this.tank) return
    const place = this.crossingFrom(-this.germanDirection)
    if (!place) return
    const tank = new ReliefTank({ ...place, onShot: () => this.reliefShot() })
    this.relief = tank
    this.reliefSent = true
    this.add(tank)
  }

  /** The T-34's shell fells a living German in sight, the nearest one to it; it has none to hit otherwise. */
  reliefShot() {
    const { from, to } = this.shown
    const inSight = this.occupiers.filter(({ body, view: shown }) => {
      const x = shown.view.x / this.scale
      return body.alive && x > from && x < to
    })
    if (!inSight.length) return false
    const distance = ({ view: shown }) => Math.abs(shown.view.x - this.relief.x)
    const target = inSight.reduce((nearest, occupier) => distance(occupier) < distance(nearest) ? occupier : nearest)
    const { view } = target.view
    this.blast.start(view.x, this.middleOf(target.view))
    this.fell(target.body, { scored: false })
    return true
  }

  handleAuxClick = e => {
    if (e.button !== 2 || !canShoot(this) || !gameplayInputAllowed(e.target)) return
    e.preventDefault()
    this.audio.setPlaying(true)
    this.throwMolotov(e.pageX + this.cameraX, e.pageY + this.cameraY)
  }

  /** The player throws a Molotov cocktail from the bottom of the screen at `x`, `y`; it shatters once it lands. */
  throwMolotov(x, y) {
    if (this.molotovs === 0) return
    this.molotovs--
    this.molotovArmed = false
    const bottle = new ThrownMolotov({ from: { x: this.cameraX + this.width / 2, y: this.cameraY + this.height },
      to: { x, y }, onLand: point => {
        this.remove(bottle)
        this.thrown.delete(bottle)
        this.shatterMolotov(point)
      } })
    this.thrown.add(bottle)
    this.add(bottle)
  }

  /**
   * A Molotov cocktail shatters in fire at `x`, `y`: it fells every German near it, behind cover too, and sets alight
   * the vehicle it lands on, which burns out; a vehicle set alight scores as three Germans.
   */
  shatterMolotov({ x, y }) {
    this.blast.start(x, y)
    this.fireSound.play()
    if (this.tank?.ignite(x, y)) this.poeni += 3
    for (const { body, view: shown } of this.occupiers) {
      const { view } = shown
      const metre = view.height / body.size.height
      if (body.alive && Math.hypot(x - view.x, y - this.middleOf(shown)) <= fireReach * metre) this.fell(body)
    }
  }

  /** Where the middle of what can be hit of a German is now, rising as he rises from hiding. */
  middleOf(shown) {
    const { view } = shown
    const sunk = shown.sunk * view.height
    const height = view.targetHeight
    return view.y + (view.height - height) / 2 + sunk
  }

  fell(body, options) {
    body.setState('dead')
    this.count(options)
  }

  /** A German down counts towards the street's end, and towards the score if the player `scored` him. */
  count({ scored = true } = {}) {
    if (scored) this.poeni++
    this.fallen++
  }

  /** A shot hits a living German where he is seen: one in hiding only above his cover or inside his window. */
  handleClick(e) {
    if (!canShoot(this)) return
    if (e.target.closest('[data-molotov]')) {
      this.audio.setPlaying(true)
      if (this.molotovs) this.molotovArmed = !this.molotovArmed
      return
    }
    if (e.target.closest('button, input, select, a, #ui, #modal, dialog')) return
    this.audio.setPlaying(true)
    const x = e.pageX + (this.cameraX ?? 0), y = e.pageY + (this.cameraY ?? 0)
    if (this.molotovArmed) return this.throwMolotov(x, y)
    if (this.ammunition === 0) return
    this.ammunition--
    if (this.ammunition === 0) this.reloadTime = supplies.reloadTime
    this.player.shotSound.play()
    if (this.tank?.shootCommander?.(x, y)) return this.count()
    if (this.tank?.contains(x, y)) return
    if (this.crates.some(crate => crate.openAt(x, y))) {
      this.ammunition = Math.min(supplies.magazine, this.ammunition + supplies.roundsPerCrate)
      this.molotovs = Math.min(supplies.molotovs, this.molotovs + 1)
      this.reloadTime = 0
      return
    }
    for (const { body, view: shown } of this.occupiers) {
      const { view } = shown
      const height = view.targetHeight
      if (body.alive && shown.seen(x, y) && Math.abs(x - view.x) < view.width / 2
        && Math.abs(y - this.middleOf(shown)) < height / 2 && Math.random() < toughness.fell) this.fell(body)
    }
  }

  end() {
    document.removeEventListener('auxclick', this.handleAuxClick)
    super.end()
    hideCrosshair()
    this.audio.stop()
  }

  /** The street slides on to its end; once enough Germans have fallen the next street begins, after the last the win. */
  update(dt, t) {
    if (this.ui.outro) return
    // the next street loads now, so it is there the moment it begins
    const next = this.stageIndex + 1
    if (next < streets.length) this.panoramas[next] ??= new Panorama(streets[next].image, this)
    this.cameraX = Math.min(this.background.length, this.cameraX + pace.slide * this.height * dt)
    this.player.position.x = this.cameraX + this.width * .5
    super.update(dt, t)
    if (this.reloadTime > 0) {
      this.reloadTime = Math.max(0, this.reloadTime - dt)
      if (this.reloadTime === 0) this.ammunition = supplies.magazine
    }
    for (const { fighter } of this.occupiers) fighter.update(dt)
    this.updateTank(dt)
    this.updateRelief(dt)
    this.attack(dt)
    this.lieInWait(dt)

    this.spawnElapsed += dt
    if (this.spawnElapsed * 1000 > Math.max(this.intervalIzlaska, 500)) {
      this.dodajNeprijatelja()
      this.spawnElapsed = 0
    }
    this.intervalIzlaska -= dt * 100

    if (this.energija === 0) return this.lose()
    if (this.fallen < this.stage.quota) return
    if (this.stageIndex + 1 < streets.length) this.startStage(this.stageIndex + 1)
    else this.victory()
  }

  sceneUI() {
    return /* html */`
      ${healthBar(this.health.current / this.health.maximum, 'top-right')}
      <div class="top-left">
        <div>Score: ${this.poeni}</div>
        <div>${this.reloadTime > 0 ? 'Reloading…' : `Ammo: ${this.ammunition}`}</div>
        <button class="hud-button" data-molotov aria-label="Molotov cocktails" aria-pressed="${this.molotovArmed}" ${this.molotovs ? '' : 'disabled'}><img src="${assets.images}${iconImages.molotov}" alt="" width="40" height="40"> ${this.molotovs}</button>
      </div>
    `
  }
}
