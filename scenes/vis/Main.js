import { icons } from '/core/io/icons.js'
import Scene2D from '/core/Scene2D.js'
import { viewport } from '/core/io/canvas2d.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import Controls, { baseControls, playerControls } from '/ui/Controls.js'
import { keys, attackLabels, leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'
import { topProjection } from '/core/actor/projection.js'
import { screenView } from '/core/actor/worldView.js'
import FighterBomber from '/core/gameplay/bodies/aircraft/FighterBomber.js'
import FighterBomberSprite from '/core/actor/aircraft/FighterBomberSprite.js'
import HitSparks from './HitSparks.js'
import { aircraftRoundArt } from '/core/actor/projectiles/BulletSprite.js'
import TopDownKeys from '/core/gameplay/controllers/TopDownKeys.js'
import RunwayLanding from '/core/gameplay/controllers/RunwayLanding.js'
import Explosion from '/core/actor/effects/Explosion.js'
import PokretnaPozadina from './PokretnaPozadina.js'
import Pokretno from './Pokretno.js'
import Cloud2D from './Oblak.js'
import Baza from './Baza.js'
import Waves, { fall } from './Waves.js'
import PowerUps from './PowerUps.js'
import { levels } from './levels.js'
import { healthBar } from '/ui/components.js'
import Sound from '/core/io/audio/SoundSource.js'
import { arena, settings } from './settings.js'
import { fighterBomberPlane } from '/core/actor/aircraft/fighterBomberPlanes.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import customStartScreen, { planes } from './startScreen.js'
import { texts } from '/scenes/texts.js'
import { blastDamage, hits } from '/core/gameplay/durability.js'
import { uiTexts } from '/ui/texts.js'

const text = texts.vis

const { scrollSpeed: speed, clouds, restTime, engineVolume } = settings
/** How many pixels a metre of the sky is drawn. */
const pxPerMeter = 14
const distanceScale = 10 / pxPerMeter
/**
 * The game's rules for the players: the seconds a plane is safe as it takes off into a new stage; the share of its
 * energy a power-up or a health pack gives back; a bomb's blast, as a share of the shorter side of the screen, which
 * deals a bomb's damage to each plane within `bombLethal` metres of the plane that dropped it and less farther off; how
 * many bursts it spreads over how many seconds, and their size against their 128 px frame; the pixels between two
 * planes at the start, and the metres the second stands behind the first on a runway.
 */
export const rules = {
  shieldTime: 2, repair: .5, bombRadius: .5, bombLethal: 10, bombBursts: 12, bombSpread: .4, burstScale: 1.8,
  pilotGap: 240, runwayGap: 10,
}

/** What each of two players at one keyboard does with his keys. */
const planeActions = ['left', 'right', 'up', 'down', 'shoot', 'bomb']
/** The keys of one player, who flies with the arrows or WASD. */
const onePlayerControls = { ...baseControls, [attackLabels[inputLayouts.fighterBomber.attackKey]]: uiTexts.controls.shoot, [keys.special.label]: uiTexts.controls.bomb }

/** The keys of one of two players at one keyboard, read as the input of his plane's keys. */
const sharedKeys = (keyboard, playerKeys) => ({
  get left() {
    return keyboard.isDown(playerKeys.left)
  },
  get right() {
    return keyboard.isDown(playerKeys.right)
  },
  get up() {
    return keyboard.isDown(playerKeys.up)
  },
  get down() {
    return keyboard.isDown(playerKeys.down)
  },
  get attack() {
    return keyboard.isDown(playerKeys.shoot)
  },
  get special() {
    return keyboard.isDown(playerKeys.bomb)
  },
})

/**
 * The flight to Vis, for one player or two at one keyboard who fly together. Each pilot is `{ body, view, keys,
 * engineSound, bombsBurst }`; a downed one is out until the next airfield, the game is lost when all are down and won
 * when the ones in the air land on Vis.
 */
export default class VisScene extends Scene2D {
  constructor() {
    super({
      controlKeys: onePlayerControls,
      intro: text.intro,
      reportText: text.report,
      customStartScreen,
      view: arena,
    })
  }

  init() {
    this.audioWorldOffset = { x: 0, y: 0 }
    this.backgroundColor = '#165a8d'
    this.projection = topProjection({ pxPerMeter })
    /** What the screen shows, where rounds leave play. */
    this.screenView = screenView(this.projection, this)
    this.oblaci = Array.from({ length: clouds }, () => new Cloud2D(speed))
    this.ostrvo = new Pokretno('game-ready/scenery/vis/ostrvo.webp', { thrust: speed, scale: 2 })
    this.zdravlje = new Pokretno('items/zdravlje.png', { thrust: speed, scale: .66, faktorY: 10, shadow: true })
    this.score = 0
    /** How many fly, and the aircraft chosen so far, one for each pilot. */
    this.players = 1
    this.chosenAircraft = []
    /** The enemy planes in play, which the pilots' guns hit and the pilots can crash into. */
    this.targets = []
    this.input = new Input(inputLayouts.fighterBomber)
    this.pilots = [this.createPilot(this.input)]
    this.placeAtStart(this.pilots[0].body)
    this.audioPlayer = () => this.pilots[0].view
    this.bursts = []
    this.powerUps = new PowerUps({ scene: this })
    /** The stage being flown; each has its waves in `levels`. */
    this.stage = 0
    this.waves = this.wavesOf(this.stage)
    this.landing = false
    this.runwayLandings = null
    this.siren = { sounds: [new Sound('air-raid-siren.mp3', { profile: 'ambience' })] }
    this.audioChildren.push(this.siren)
    const okean = new PokretnaPozadina(speed, this.width, this.height)
    this.add(okean, this.zdravlje, this.ostrvo, ...this.pilots.flatMap(pilot => [pilot.body, pilot.view]), ...this.oblaci)
  }

  /** A pilot's plane, flown with `input`, hidden until the game starts. */
  createPilot(input) {
    const { size, image } = fighterBomberPlane('spitfire')
    const body = new FighterBomber({ size: { ...size }, distanceScale, clock: this.session.clock, targets: this.targets, solids: this.targets,
      canFire: () => this.session.state === 'running', view: this.screenView,
      bounds: { minX: arena.left / pxPerMeter, maxX: (arena.left + arena.width) / pxPerMeter, minZ: arena.top / pxPerMeter,
        maxZ: (arena.top + arena.height) / pxPerMeter } })
    const view = new FighterBomberSprite(body, { src: image, projection: this.projection, roundArt: aircraftRoundArt.player })
    view.impacts = new HitSparks(body, this.projection)
    view.children.push(view.impacts)
    // it flies above the clouds, drawn after them
    view.position.z = -1
    view.hide()
    const keys = new TopDownKeys(body, { input })
    this.controllers.push(keys)
    const engineSound = new Sound('avion-mali.mp3', { volume: engineVolume, loop: true, profile: 'engine', spatial: { getPosition: () => view.position } })
    view.sounds.push(engineSound)
    return { body, view, keys, engineSound, bombsBurst: 0 }
  }

  /** A second player at the same keyboard: each flies with his own keys. */
  addSecondPilot() {
    const { keyboard } = this.input
    this.pilots[0].keys.input = sharedKeys(keyboard, leftPlayerKeys)
    const second = this.createPilot(sharedKeys(keyboard, rightPlayerKeys))
    this.pilots.push(second)
    this.add(second.body, second.view)
  }

  /** The keys of the chosen players: one player's, or each of two in his own corner. */
  showControls(players) {
    const canToggle = () => this.ui.canToggleControls()
    this.ui.controlsUI?.end()
    this.controls2UI?.end()
    this.controls2UI = null
    const first = players > 1 ? playerControls(leftPlayerKeys, planeActions) : onePlayerControls
    this.ui.controlsUI = new Controls({ controlKeys: first, canToggle })
    if (players > 1)
      this.controls2UI = new Controls({ positionClass: 'bottom-right', controlKeys: playerControls(rightPlayerKeys, planeActions), canToggle })
  }

  /** The planes start, and a downed one comes back, side by side at the bottom middle of the screen. */
  placeAtStart(body, index = 0) {
    const across = (index - (this.pilots.length - 1) / 2) * rules.pilotGap
    body.x = (arena.left + arena.width / 2 + across) / pxPerMeter
    body.z = (arena.top + arena.height - 127.5) / pxPerMeter
  }

  /** Whether an enemy plane is over the arena, from where it may fire; a taller screen does not let it fire sooner. */
  onScreen(body) {
    const { x, y } = this.projection.point(body)
    const { left, top, width, height } = arena
    return this.session.state === 'running' && x >= left && x <= left + width && y >= top && y <= top + height
  }

  /** On the start screen: one player or two, and each pilot's aircraft in turn; the last choice starts the flight. */
  handleClick(e) {
    if (this.ui.screen !== 'start') return
    const { name, value, dataset } = e.target
    if (name === 'players') return this.chooseMode(Number(value))
    if (!planes.some(plane => plane.id === dataset?.aircraft)) return
    this.chosenAircraft.push(dataset.aircraft)
    dataset.chosen = ''
    if (this.chosenAircraft.length < this.players) this.askPilot(this.chosenAircraft.length + 1)
    else this.play(this.chosenAircraft)
  }

  /** With `players` chosen, the choice of aircraft begins again, addressed to the first pilot of two by name. */
  chooseMode(players) {
    if (players === this.players) return
    this.players = players
    this.chosenAircraft = []
    for (const picture of document.querySelectorAll('#start-screen [data-chosen]')) delete picture.dataset.chosen
    this.showControls(players)
    if (players > 1) this.askPilot(1)
    else document.getElementById('aircraft-title').textContent = text.chooseAircraft
  }

  askPilot(pilot) {
    document.getElementById('aircraft-title').textContent = text.pilotChooses(pilot)
  }

  /** The chosen aircraft, one for each player: a second one brings a second pilot. */
  prepare(aircraftIds) {
    if (aircraftIds.length > 1 && this.pilots.length < 2) this.addSecondPilot()
    return Promise.all(this.pilots.map((pilot, index) => {
      const id = aircraftIds[index]
      const plane = fighterBomberPlane(id)
      Object.assign(pilot.body.size, plane.size)
      pilot.body.equip(modelPerformance[id])
      this.placeAtStart(pilot.body, index)
      return pilot.view.setAircraft(plane.image)
    }))
  }

  start() {
    for (const { view } of this.pilots) view.show()
    super.start()
    for (const { engineSound } of this.pilots) engineSound.setPlaying(true)
  }

  /** Whether `body`, a plane, touches `item`, a picture on the screen. */
  touches(item, body) {
    const { x, y } = this.projection.point(body)
    const halfX = this.projection.length(body.size.width) / 2, halfY = this.projection.length(body.size.length) / 2
    return item.visible && Math.abs(item.x - x) < halfX + item.width / 2 && Math.abs(item.y - y) < halfY + item.height / 2
  }

  /** The living pilot whose plane touches `item`, if one does. */
  pilotAt(item) {
    return this.pilots.find(({ body }) => body.alive && this.touches(item, body))
  }

  /** A power-up for `body`: more guns, a bomb or a life. */
  powerUp(kind, body) {
    if (kind === 'fire') body.fireLevel = Math.min(body.fireLevel + 1, 2)
    if (kind === 'bomb') body.bombs++
    if (kind === 'life') body.repair(rules.repair)
  }

  collectHealth() {
    const pilot = this.pilotAt(this.zdravlje)
    if (!pilot) return
    this.zdravlje.reset()
    this.powerUp('life', pilot.body)
  }

  wavesOf(stage) {
    return new Waves({
      scene: this, pilots: this.pilots, schedule: levels[stage], projection: this.projection,
      canFire: body => this.onScreen(body), onFormationDown: position => this.powerUps.drop(position),
    })
  }

  /** A burst on the screen, above the planes. */
  explode(x, y) {
    let burst = this.bursts.find(free => !free.visible)
    if (!burst) {
      burst = new Explosion(null, { scale: rules.burstScale, z: -1 })
      this.bursts.push(burst)
      this.add(burst)
    }
    burst.start(x, y)
  }

  /**
   * A bomb is a heavy blow all around the plane that dropped it, `bomber`: the planes in its fire lose its hits and
   * burst, the enemy rounds in it are gone, and bursts spread over it a little apart in time.
   */
  burstBomb(bomber) {
    const centre = this.projection.point(bomber)
    const radius = rules.bombRadius * Math.min(arena.width, arena.height)
    const reach = radius + 128 * rules.burstScale / 2
    const inBlast = body => {
      const { x, y } = this.projection.point(body)
      return Math.hypot(x - centre.x, y - centre.y) < reach
    }
    for (const plane of this.targets.filter(body => body.alive && inBlast(body))) {
      plane.takeHit(blastDamage(hits.bomb.damage, Math.hypot(plane.x - bomber.x, plane.z - bomber.z), rules.bombLethal))
      const { x, y } = this.projection.point(plane)
      this.explode(x, y)
    }
    for (const round of this.targets.flatMap(plane => plane.bullets.projectiles))
      if (round.active && inBlast(round)) round.setState('idle')
    for (let i = 0; i < rules.bombBursts; i++) {
      const angle = Math.random() * Math.PI * 2
      const distance = radius * Math.sqrt(Math.random()) // evenly over the circle, not crowded in the middle
      const x = centre.x + Math.cos(angle) * distance
      const below = Math.sin(angle) * distance
      const y = centre.y + (centre.y + below > viewport.height ? -below : below) // a burst under the screen shows above
      this.session.presentation.after(Math.random() * rules.bombSpread, () => this.explode(x, y))
    }
  }

  /** Each enemy plane shot down while the game runs scores its points. */
  countKills() {
    for (const plane of this.waves.enemies) {
      if (plane.scored || plane.body.alive) continue
      plane.scored = true
      if (this.session.state === 'running') this.score += settings.enemies[plane.type].points
    }
  }

  /** A bomb a plane drops bursts; a downed plane burns as it falls, then bursts and is gone until the next airfield. */
  watchPilots() {
    for (const pilot of this.pilots) {
      const { body, view } = pilot
      if (body.bombsDropped > pilot.bombsBurst) this.burstBomb(body)
      pilot.bombsBurst = body.bombsDropped
      if (body.dead && view.visible && body.stateTime >= fall.seconds) {
        const { x, y } = this.projection.point(body)
        this.explode(x, y)
        view.hide()
      }
    }
  }

  /** After each stage the base scrolls in, where the planes land: on Vis after the last, at an airfield on the way after the others. */
  landToBase() {
    this.landing = true
    if (this.baza) this.remove(this.baza)
    this.baza = new Baza({ speed })
    this.remove(this.ostrvo, this.zdravlje)
    this.add(this.baza)
  }

  /**
   * The planes still in the air, out of the players' hands, land on the runway of the base that has scrolled in, the
   * second behind the first: on Vis the game is won once all have landed; at an airfield on the way they are serviced
   * while they rest, then take off on their own, and once all are in the air the next stage begins.
   */
  landOnRunway() {
    const last = this.stage === levels.length - 1
    const { start, stop } = this.baza.runway
    const near = this.projection.toWorld(start), far = this.projection.toWorld(stop)
    const flying = this.pilots.filter(({ body }) => body.alive)
    const landed = new Set(), airborne = new Set()
    this.runwayLandings = flying.map((pilot, order) => {
      this.controllers.splice(this.controllers.indexOf(pilot.keys), 1)
      pilot.body.setState('move')
      const runway = { start: near, stop: { ...far, z: Math.min(near.z, far.z + order * rules.runwayGap) } }
      return new RunwayLanding(pilot.body, { runway, rest: last ? Infinity : restTime, distanceScale,
        onLanded: () => {
          landed.add(pilot)
          if (landed.size < flying.length) return
          if (last) this.victory(text.victory)
          else this.service()
        },
        onRested: () => order === 0 && this.soundSirens(),
        onAirborne: () => {
          airborne.add(pilot)
          if (airborne.size === flying.length) this.nextStage()
        },
      })
    })
    this.controllers.push(...this.runwayLandings)
  }

  /** On an airfield the planes are repaired and their bombs are filled up to a full load; more than that they keep. */
  service() {
    for (const { body } of this.pilots) {
      if (body.dead) continue
      body.rearm()
      body.repair(1)
    }
  }

  /** The sirens wail as the enemy attacks the airfield, and the planes take off. */
  soundSirens() {
    this.siren.sounds[0].play()
    this.ui.showMessage(text.sirens)
  }

  /** A downed pilot flies a new plane of his model from the airfield, at its start, with full energy and bombs. */
  revive({ body, view }, index) {
    body.equip(body.performance)
    body.fireLevel = 0
    body.setState('move')
    body.lift = 1
    body.vx = body.vz = 0
    this.placeAtStart(body, index)
    view.show()
  }

  /** In the air again, the planes are the players', safe for a while, a downed one back with them, and the next stage begins. */
  nextStage() {
    const kept = this.controllers.filter(controller => !this.runwayLandings.includes(controller))
    this.controllers.splice(0, this.controllers.length, ...kept)
    this.runwayLandings = null
    this.pilots.forEach((pilot, index) => {
      if (pilot.body.dead) this.revive(pilot, index)
      pilot.body.shield = rules.shieldTime
      this.controllers.push(pilot.keys)
    })
    this.stage++
    this.waves = this.wavesOf(this.stage)
    this.landing = false
    this.baza.leave()
    this.add(this.ostrvo, this.zdravlje)
  }

  /** The world keeps moving behind the end screen, but the rules stop: no new waves, power-ups or landing. */
  update(dt, t) {
    if (this.session.state === 'running') this.audioWorldOffset.y -= speed * dt
    super.update(dt, t)
    for (const { body, engineSound } of this.pilots) engineSound.setPlaying(body.alive)
    this.countKills()
    if (this.session.state !== 'running') return

    this.watchPilots()
    this.waves.update(dt)
    this.powerUps.update()
    this.collectHealth()

    if (this.pilots.every(({ body }) => body.dead)) this.defeat()

    if (this.baza?.gone) {
      this.remove(this.baza)
      this.baza = null
    }
    if (this.waves.finished && !this.landing)
      this.landToBase()
    if (this.landing && !this.runwayLandings && this.baza.arrived && this.pilots.some(({ body }) => body.alive)) this.landOnRunway()
  }

  /** A pilot's energy and bombs. */
  pilotStatus({ body }) {
    return `${healthBar(body.health.current / body.health.maximum)} ${icons.bomb.repeat(body.bombs)}`
  }

  sceneUI() {
    const [first, second] = this.pilots
    return /* html */`
      <div class="top-left">
        <div>
          Score: ${this.score}
          ${this.pilotStatus(first)}
        </div>
      </div>
      ${second ? /* html */`<div class="top-right">${this.pilotStatus(second)}</div>` : ''}
      ${this.bossBar(second ? 'top-center' : 'top-right')}
      `
  }

  /** The boss's energy, in `place`: top right, or in the middle when the second player's stand there. */
  bossBar(place) {
    const boss = this.waves.boss?.body
    if (!boss?.alive) return ''
    return healthBar(boss.health.current / boss.health.maximum, place)
  }

  end() {
    this.input?.end()
    this.controls2UI?.end()
    super.end()
  }
}
