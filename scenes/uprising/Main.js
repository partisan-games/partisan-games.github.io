import { powerBar } from '/ui/components.js'
import { viewport } from '/core/io/canvas2d.js'
import Scene2D from '/core/Scene2D.js'
import { sideProjection } from '/core/actor/projection.js'
import Mortar, { mortar } from '/core/gameplay/bodies/artillery/Mortar.js'
import CannonCrew from '/core/gameplay/bodies/soldiers/CannonCrew.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import FlagBearer, { bearerKinds } from '/core/gameplay/bodies/soldiers/FlagBearer.js'
import MortarSprite from '/core/actor/artillery/MortarSprite.js'
import { wreckFor } from '/core/actor/sprites/wreckView.js'
import MortarCrewSprite from '/core/actor/soldiers/MortarCrewSprite.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanMovement } from '/core/actor/soldiers/actionArt.js'
import { italianRiflemanViews } from '/core/actor/soldiers/uprisingArt.js'
import FlagBearerSprite from '/core/actor/soldiers/FlagBearerSprite.js'
import { currentStyleClasses } from '/ui/styles.js'
import { keys, leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'
import Controls, { playerControls } from '/ui/Controls.js'
import Turns from './Turns.js'
import CrewRelief from './CrewRelief.js'
import CannonAI from '/core/gameplay/controllers/CannonAI.js'
import CannonKeys from '/core/gameplay/controllers/CannonKeys.js'
import { heldKey } from '/core/gameplay/controllers/heldKey.js'
import SwipeAim from './SwipeAim.js'
import { isTouchScreen } from '/config.js'
import Bunker from '/core/objects/Bunker.js'
import Battlefield, { landscapeFilter } from './Battlefield.js'
import Flyby from './Flyby.js'
import ShellMarkers from './ShellMarkers.js'
import AimHint from './AimHint.js'
import Wind from './Wind.js'
import WindEffects from './WindEffects.js'
import Terrain, { crater } from './Terrain.js'
import customStartScreen from './startScreen.js'
import { randomInRange } from '/core/utils/random.js'
import { texts } from '/scenes/texts.js'

const text = texts.uprising

/**
 * The field the two sides fight over, in pixels: 48 m wide and at least `height` high, which every screen shows whole,
 * a wider or taller one with more of the land and sky round it, so the duel is alike on each (owner, 2026-11-28); a
 * window 1920 px wide shows it as before, at its natural size. Its far edge is `ground` of what the screen shows down
 * from the top, the line the wheels and the feet stand on `floor` pixels lower, and the planes fly at `planes` of it.
 * On a phone the sides stand closer, on a field half as wide, 24 m, so they are drawn twice as big (owner), and the
 * ground lies near the bottom of the screen (owner), with the planes higher.
 */
const field = { width: 1920, height: 400, ground: .75, floor: 34.875, planes: [.4, .2] }
const phoneField = { ...field, width: 960, ground: .8, planes: [.2, .1] }
/**
 * On the half as wide field of a phone a mortar throws with 1/√2 of its force, charged as fast to the full, so each
 * shot flies half as far and half as high as the same one on a computer, and the duel is the same at half the size (owner).
 */
/**
 * How far off the power it means the computer lets fire go, a share of it, as a player who holds the key about a
 * tenth of a second too long or short: as sure as an average player, so he wins about half the matches.
 */
const computerSpread = .04
const phoneMortar = { ...mortar, ...Object.fromEntries(['minForce', 'maxForce', 'chargeRate']
  .map(setting => [setting, mortar[setting] * Math.SQRT1_2])) }
/**
 * The chance each second that a plane away from the battle flies over: rarely, yet they still come, each about
 * once in two and a half minutes, so one of the two a little more than once a minute (owner, 2026-11-27). The second waits from the start; the first
 * comes in once in the first half minute, `firstPass` seconds into the game.
 */
const airplaneChance = 1 / 150
const firstPass = [10, 25]
/** The two Italian planes and their speeds in metres a second, as they crossed the screen before (240 and 320 px a second). */
const flybyPlanes = [{ kind: 'fiatCr42', speed: 6 }, { kind: 'imamRo57', speed: 8 }]
/** Metres above the ground from which a burst is in the air. */
const airBurst = 3
/** How many pixels a metre of the battle is drawn: the bodies are in metres, the field and its craters in pixels. */
const pxPerMeter = 40
/**
 * Where each side stands, in metres from its own edge of the field: its mortar, the loader behind it, the partisan one
 * a little farther back (owner, 2026-11-27), its flag bearer, and the skirmishers in front of the mortar, far enough
 * that even its lowest shot rises over them: a shell kills only the men it falls on, of either side (owner, 2026-11-30).
 */
const places = { gun: 3.75, crew: [3.15, 3.45], bearer: { partisan: 1, italian: 2 }, skirmisher: 7.5 }
/** The crewman's hit box in metres: one man beside the mortar, so a shell at the mortar does not stop on him. */
const crewSize = { length: .7, height: 1.8, width: .55 }
/**
 * The two sides duel with mortars only (owner, 2026-11-27), over a hill `height` metres high and a `width` share of
 * the screen wide in the middle of the field: a low broad mound (owner, 2026-11-28).
 */
const hill = { height: 1.8, width: .42 }

/** The history before the match; the messages in play keep to the turns and how to play. */

/** The second player's keys in real time, beside the first one's. */
/** Each player aims his mortar up and down and fires it. */
const mortarActions = ['up', 'down', 'shoot']

export default class UstanakScene extends Scene2D {
  constructor() {
    super({ controlKeys: playerControls(leftPlayerKeys, mortarActions), customStartScreen, reportText: text.report,
      view: field, phoneView: phoneField })
  }

  init() {
    this.score = [0, 0]
    this.round = 1
    this.roundWinner = null
    this.turns = new Turns()
    this.vsComputer = true
    /** In real time both pieces aim and fire at once, each again once its last shot is over (owner, 2026-11-27). */
    this.realTime = false
    this.audioPlayer = () => this.gunViews[this.vsComputer || this.realTime ? 0 : this.turns.active]
    this.announcingTurn = false
    this.instructionsShown = false
    this.wind = new Wind()
    this.windEffects = new WindEffects(this.wind)
    // Craters stop 8 px above the bottom of the screen, so the layer never opens to nothing.
    this.field = viewport.onPhone ? phoneField : field
    /** The field's left edge on the screen, and its far edge and floor, in pixels. */
    this.fieldLeft = (viewport.width - this.field.width) / 2
    const groundLevel = viewport.height * this.field.ground
    this.floorY = groundLevel + this.field.floor
    this.terrain = new Terrain({ floorY: this.floorY, width: viewport.width, bottom: viewport.height - 8, hill: {
      middle: viewport.width / 2, width: this.field.width * hill.width, height: hill.height * pxPerMeter } })
    this.projection = sideProjection({ pxPerMeter, groundY: this.floorY })
    this.battlefield = new Battlefield({ canvas: this.canvas, groundY: groundLevel, wind: this.wind, terrain: this.terrain })
    this.audioChildren = [this.wind, this.battlefield]
    this.bunker = new Bunker({ x: this.fieldLeft + this.field.width * .75, smoky: true, z: 1, imageFilter: landscapeFilter })
    this.bunker.onload = () => this.bunker.placeOnGround(groundLevel + 20)
    this.flybys = flybyPlanes.map(({ kind, speed }, i) => new Flyby({ kind, speed, chance: airplaneChance,
      height: this.projection.toWorld({ x: 0, y: viewport.height * this.field.planes[i] }).y,
      delay: i === 0 ? randomInRange(...firstPass) : undefined, right: viewport.width / pxPerMeter,
      clock: this.session.clock, groundAt: x => this.groundAt(x), views: { projection: this.projection, camera: this },
      show: parts => this.add(...parts), hide: parts => this.remove(...parts) }))
    this.add(new ShellMarkers({ shells: () => this.guns.flatMap(gun => gun.shells.projectiles), projection: this.projection }))
    if (isTouchScreen) this.add(new AimHint({ piece: () => this.hintedGun, projection: this.projection }))
    this.setUpRound()
    this.setRoundScenery()
  }

  /** The height of the field in metres under `x` metres: a crater lowers it. */
  groundAt(x) {
    return (this.floorY - this.terrain.heightAt(x * pxPerMeter)) / pxPerMeter
  }

  /** `metres` from the left edge of the field for the partisans (side 0), from the right for the Italians. */
  placeOf(side, metres) {
    const edge = side === 0 ? this.fieldLeft : this.fieldLeft + this.field.width
    return edge / pxPerMeter + (side === 0 ? metres : -metres)
  }

  /**
   * Both sides of a round: each mortar with its crewman, flag bearer and skirmisher. The mortars fire at each other,
   * in turns or at once, with the round's wind; their shots dig craters and kill the men they strike. A side loses the
   * round when its mortar is destroyed or nobody is left to serve it.
   */
  setUpRound() {
    const groundAt = x => this.groundAt(x)
    const views = { projection: this.projection, camera: this }
    this.views = views
    const flagTime = () => this.battlefield.time
    const settings = viewport.onPhone ? phoneMortar : mortar
    this.guns = [0, 1].map(side => new Mortar({ x: this.placeOf(side, places.gun), yaw: side * Math.PI, groundAt, settings,
      wind: this.wind, bounds: { min: 0, max: viewport.width / pxPerMeter }, onBlast: (x, y) => this.blast(x, y),
      canFire: () => this.canShoot(side) }))
    // a bomb bursts on an airplane it meets in flight (owner, 2026-11-27)
    const aircraft = this.flybys.map(flyby => flyby.target)
    this.guns[0].targets.push(this.guns[1], ...aircraft)
    this.guns[1].targets.push(this.guns[0], ...aircraft)
    const crews = [0, 1].map(side => this.crewman(side, this.placeOf(side, places.crew[side])))
    const bearers = ['partisan', 'italian'].map((kind, side) => new FlagBearer({ kind: bearerKinds[kind],
      x: this.placeOf(side, places.bearer[kind]), yaw: side * Math.PI, groundAt }))
    // a kneeling skirmisher on each side, so both are as many (owner, 2026-11-27)
    const skirmishers = this.skirmishers = [0, 1].map(side => new SideSoldier({ kind: sideSoldiers.skirmisher, x: this.placeOf(side, places.skirmisher),
      yaw: side * Math.PI, groundAt }))
    skirmishers.forEach(skirmisher => skirmisher.setState('attack'))
    // the skirmisher is the first to take the fallen crewman's place, then the flag bearer
    this.reliefs = [0, 1].map(side => new CrewRelief({ crew: crews[side].body, reserves: [skirmishers[side], bearers[side]],
      onArrive: man => this.relieve(side, man) }))
    this.gunViews = this.guns.map(gun => new MortarSprite(gun, views))
    /** Each man's view, which leaves the field with him when he becomes the crewman. */
    this.manViews = new Map([
      ...skirmishers.map((skirmisher, side) => [skirmisher,
        new SideSoldierSprite(skirmisher, { art: side === 1 ? italianRiflemanViews.side : partisanMovement, ...views })]),
      ...bearers.map((bearer, side) => [bearer, new FlagBearerSprite(bearer, { italian: side === 1, flagTime, ...views })]),
    ])
    for (const gun of this.guns) gun.targets.push(...crews.map(crew => crew.body), ...skirmishers, ...bearers)
    this.roundObjects = [
      // the loader stands behind the mortar
      ...crews.flatMap(({ body, view }) => [body, view]),
      this.guns[1], this.gunViews[1], this.guns[0], this.gunViews[0],
      ...[...this.manViews].flat(),
    ]
    this.add(...this.roundObjects)
    this.shotsSeen = [0, 0]
    this.bindKeys()
    this.ai = new CannonAI({ cannon: this.guns[1], target: this.guns[0], clock: this.session.clock, spread: computerSpread })
  }

  /** A crewman of `side` at `x` metres, standing by its mortar, with his view. */
  crewman(side, x) {
    const body = new CannonCrew({ x, yaw: side * Math.PI, size: crewSize, groundAt: x => this.groundAt(x) })
    return { body, view: new MortarCrewSprite(body, { italian: side === 1, ...this.views }) }
  }

  /** `man` of `side` has reached the mortar: he leaves the field and serves it as its new crewman. */
  relieve(side, man) {
    const crew = this.crewman(side, this.reliefs[side].post)
    const leaving = [man, this.manViews.get(man)]
    this.remove(...leaving)
    for (const { targets } of this.guns) targets.splice(targets.indexOf(man), 1, crew.body)
    this.roundObjects = this.roundObjects.filter(object => !leaving.includes(object))
    this.roundObjects.push(crew.body, crew.view)
    this.add(crew.body, crew.view)
    return crew.body
  }

  /** The crewman serving the mortar of `side` now, alive or fallen. */
  crewOf(side) {
    return this.reliefs[side].crew
  }

  /** In turns both players aim with the same keys; in real time the second one has the arrows and Enter. */
  keysOf(side) {
    return this.realTime && side === 1 ? rightPlayerKeys : leftPlayerKeys
  }

  bindKeys() {
    // the touch screen aims for whoever has the first player's keys: the player against the computer, or in turns both
    this.cannonKeys = this.guns.map((gun, side) => new CannonKeys(gun, { keyboard: this.keyboard, keys: this.keysOf(side),
      screen: this.keysOf(side) === leftPlayerKeys ? this.touch : null }))
  }

  /** On a touch screen a finger dragged over the field aims the mortar and one held still fires it; one for the whole game. */
  get touch() {
    if (!isTouchScreen) return null
    if (!this.touchScreen) {
      this.touchScreen = new SwipeAim()
      this.session.scope.add(() => this.touchScreen.end())
    }
    return this.touchScreen
  }

  /** The mortar the screen aims now, until the player has aimed or fired by touch once; otherwise null. */
  get hintedGun() {
    if (this.touch.used) return null
    const side = this.realTime ? 0 : this.turns.active
    return this.cannonKeys[side].screen && this.canShoot(side) ? this.guns[side] : null
  }

  /** Whether the first player holds fire, on the keyboard or the screen. */
  get firstFireHeld() {
    return heldKey({ keyboard: this.keyboard, keys: leftPlayerKeys, screen: this.touch }, 'shoot')
  }

  /** The house is scenery, never a shell target; only a nearby explosion ruins it. A burst in the air digs nothing. */
  blast(x, y) {
    if (y > this.groundAt(x) + airBurst) return
    const screenX = x * pxPerMeter
    this.terrain.blast(screenX)
    if (this.round === 1 && this.bunker.alive
      && Math.abs(screenX - this.bunker.x) <= this.bunker.width / 2 + crater.halfWidth)
      this.bunker.die()
  }

  setRoundScenery() {
    this.remove(this.bunker)
    if (this.round === 1) this.add(this.bunker)
    else this.bunker.flame?.clear()
  }

  handleClick(e) {
    const button = e.target.closest('button')
    if (button?.id === 'next-round') return this.nextRound()
    if (button && ['jedan-igrac', 'dva-igraca'].includes(button.id)) this.play(button.id)
  }

  /** The players and the tempo chosen on the start screen. */
  prepare(mode) {
    this.vsComputer = mode !== 'dva-igraca'
    this.realTime = document.querySelector('#start-screen input[name="tempo"]:checked')?.value === 'real-time'
    this.bindKeys()
    if (this.realTime && !this.vsComputer) this.controls2UI = new Controls({ positionClass: 'bottom-right',
      controlKeys: playerControls(rightPlayerKeys, mortarActions), canToggle: () => this.ui.canToggleControls() })
  }

  canShoot(side) {
    return this.session.state === 'running' && !this.ui.outro
      && this.roundWinner === null && this.crewOf(side).alive
      && (this.realTime || (this.turns.phase === 'aim' && this.turns.active === side))
  }

  start() {
    this.battlefield.startRound()
    // the bunker's wreck loads in play: until it has, a destroyed bunker is drawn as it stood
    wreckFor(this.bunker.image.src)
    super.start()
    this.turns.waitForRelease = this.firstFireHeld
    // the report has told where the match begins, so the opening message is only the turn and how to play
    this.announceTurn()
  }

  announceTurn(newRound = false) {
    if (this.ui.outro || this.roundWinner !== null || this.session.state !== 'running') return
    this.turnNotice?.dispose()
    this.turnNotice = this.session.gameplay.child()
    this.announcingTurn = true
    // real time has no turns to name, only the place of a new round and how to play
    const turn = this.realTime ? '' : this.vsComputer
      ? (this.turns.active === 0 ? text.yourTurn : text.computerTurn)
      : text.playerTurn(this.turns.active + 1)
    const screen = document.createElement('div')
    screen.className = 'central-screen'
    if (turn) {
      const title = document.createElement('h3')
      title.textContent = turn
      screen.append(title)
    }
    if (newRound) {
      const location = document.createElement('p')
      location.textContent = this.battlefield.place.place.label
      screen.prepend(location)
    }
    const showInstructions = !this.instructionsShown && (!this.vsComputer || this.realTime || this.turns.active === 0)
    if (showInstructions) {
      const instructions = document.createElement('p')
      instructions.textContent = isTouchScreen ? text.howToPlayTouch : text.howToPlay
      if (this.realTime && !this.vsComputer) instructions.textContent += text.secondPlayer
      screen.append(instructions)
      this.instructionsShown = true
    }
    this.ui.message = turn
    this.ui.turnSound.play()
    this.ui.messageElement.replaceChildren(screen)
    this.ai.beginTurn()
    if (this.vsComputer && !this.realTime && this.turns.active === 1) this.crewOf(1).setState('load')
    this.turnNotice.after(showInstructions ? 5 : newRound ? 3 : 1.2, () => {
      this.ui.message = ''
      this.ui.messageElement.replaceChildren()
      this.announcingTurn = false
    })
  }

  handleInput(dt) {
    if (this.ui.outro || this.session.state !== 'running') return
    this.touchScreen?.update(dt)
    if (this.keyboard.isDown(keys.pause)) {
      this.pause()
      return
    }
    if (this.roundWinner !== null) return
    if (this.realTime) {
      for (const side of this.vsComputer ? [0] : [0, 1]) this.aim(side, dt)
      return
    }
    if (this.turns.waitForRelease && !this.firstFireHeld)
      this.turns.waitForRelease = false
    if (this.turns.phase !== 'aim' || (this.vsComputer && this.turns.active === 1)) return
    if (this.turns.waitForRelease) return
    this.aim(this.turns.active, dt)
  }

  /** A player aims and fires the piece of `side`; its crew loads while fire is held and stands by when it is let go. */
  aim(side, dt) {
    const crew = this.crewOf(side)
    if (crew.state !== 'attack') crew.setState(this.cannonKeys[side].held('shoot') ? 'load' : 'idle')
    this.cannonKeys[side].handleInput(dt)
  }

  /** A shot of a gun ends its side's aim: the turn waits for the shot, and the crew fires it. */
  watchShots() {
    this.guns.forEach((gun, side) => {
      if (gun.shotsFired === this.shotsSeen[side]) return
      this.shotsSeen[side] = gun.shotsFired
      if (!this.realTime) this.turns.fire(side)
      this.crewOf(side).setState('attack')
    })
  }

  clear() {
    this.battlefield?.render()
  }

  imagesLoaded() {
    return Promise.all([super.imagesLoaded(), this.battlefield.loaded()])
  }

  update(dt, t) {
    this.wind.update(dt)
    for (const flyby of this.flybys) flyby.update(dt)
    this.battlefield.update(dt)
    super.update(dt, t)
    this.watchShots()
    for (const relief of this.reliefs) relief.update()
    this.windEffects.update(this.children, dt)
    if (this.ui.outro || this.roundWinner !== null || this.session.state !== 'running') return
    const [own, enemy] = this.guns
    if (own.dead || this.reliefs[0].beaten) return this.finishRound(1)
    if (enemy.dead || this.reliefs[1].beaten) return this.finishRound(0)
    if (this.realTime) {
      // the computer looks where its shot fell before it aims the next
      if (this.vsComputer && this.ai.lastShot && !enemy.hasActiveShot) this.ai.beginTurn()
    // what a shot did is seen on the field, so the next turn is only announced (owner, 2026-11-30)
    } else if (this.turns.settle(own.hasActiveShot || enemy.hasActiveShot)) this.announceTurn()
    if (this.vsComputer && this.canShoot(1)) this.ai.update()
  }

  sideName(side) {
    return this.vsComputer ? (side === 0 ? text.you : text.computer) : text.player(side + 1)
  }

  finishRound(winner) {
    if (this.roundWinner !== null || this.ui.outro) return
    if (this.guns[1 - winner].dead) this.crewOf(1 - winner).setState('dead')
    this.roundWinner = winner
    this.score[winner]++
    this.turnNotice?.dispose()
    this.announcingTurn = false
    this.ui.message = ''
    this.ui.messageElement.replaceChildren()
    this.keyboard.reset()
    for (const gun of this.guns)
      gun.shells.projectiles.forEach(shell => shell.setState('idle'))
    if (this.score[winner] === 2) {
      const result = text.matchWon(this.sideName(winner), this.vsComputer && winner === 0, this.score.join(' : '))
      if (this.vsComputer && winner === 1) this.defeat(result)
      else this.victory(result)
      return
    }
    if (!this.vsComputer || winner === 0) this.ui.victorySound.play()
    this.showRoundResult()
  }

  /** Between rounds the match goes on, as a set does in tennis; the way out is the pause (owner). */
  showRoundResult() {
    this.ui.showScreen('round', /* html */`
      <div class="central-screen flex-column ${currentStyleClasses().container}">
        <h3>${text.roundWon(this.round, this.sideName(this.roundWinner), this.vsComputer && this.roundWinner === 0)}</h3>
        <p>${this.score.join(' : ')}</p>
        <button class="bg-olive" id="next-round">Next round</button>
      </div>
    `)
  }

  nextRound() {
    if (this.roundWinner === null || this.ui.outro || this.session.state !== 'running') return
    this.ui.sounds.forEach(sound => sound.stop())
    this.remove(...this.roundObjects)
    this.turnNotice?.dispose()
    this.keyboard.reset()
    this.round++
    this.wind.nextRound()
    this.terrain.reset()
    for (const flyby of this.flybys) flyby.restore()
    this.setUpRound()
    this.battlefield.startRound()
    this.setRoundScenery()
    this.roundWinner = null
    this.turns = new Turns()
    this.turns.active = (this.round - 1) % 2
    this.ui.hideScreen()
    this.focusCanvas()
    this.announceTurn(true)
  }

  unpause() {
    super.unpause()
    if (this.roundWinner !== null && !this.ui.outro) this.showRoundResult()
  }

  end() {
    super.end()
    this.controls2UI?.end()
    this.battlefield?.dispose()
  }

  sceneUI() {
    return /* html */`
    <div aria-label="Round score" class="top-center">${this.score.join(' : ')}</div>
    <div class='top-left'>
      ${powerBar(this.guns[0].force / this.guns[0].settings.maxForce)}
    </div>

    <div class='top-right'>
      ${this.vsComputer ? '' : powerBar(this.guns[1].force / this.guns[1].settings.maxForce)}
    </div>
    `
  }

}
