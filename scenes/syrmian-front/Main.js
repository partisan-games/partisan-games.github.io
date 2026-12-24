import { viewport } from '/core/io/canvas2d.js'
import Scene2D from '/core/Scene2D.js'
import BattleBackground from '/core/objects/BattleBackground.js'
import { battlefields } from './battlefields.js'
import { healthBar, powerBar } from '/ui/components.js'
import { currentStyleClasses } from '/ui/styles.js'
import Controls, { tankLeftControls, tankRightControls } from '/ui/Controls.js'
import Tank, { tankKinds } from '/core/gameplay/bodies/vehicles/Tank.js'
import TankSprite from '/core/actor/vehicles/TankSprite.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import Touch from '/core/io/Touch.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { isTouchScreen } from '/config.js'
import TankAI from '/core/gameplay/controllers/TankAI.js'
import { sideProjection } from '/core/actor/projection.js'
import { t34Brigade, panzerIV, m15, stug } from '/core/actor/vehicles/tankLooks.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import { leftPlayerKeys, rightPlayerKeys } from '/core/io/keys.js'
import { randomInRange } from '/core/utils/random.js'
import customStartScreen from './startScreen.js'
import { texts } from '/scenes/texts.js'

const text = texts['syrmian-front']

const groundLevel = viewport.height * 0.8
/** The battlefield is this many metres wide, whatever the screen, so the tanks keep their size to it. */
export const fieldLength = 74.8
/**
 * The battlefields in the order the rounds are fought, going on into the next match and starting over after the last
 * (owner's decision): the Srem front in autumn 1944, Batina, then the Srem breakthrough in 1945.
 */
export const battlefieldOrder = ['sremFront1944', 'batina', 'sremFront1945']
/** The last opponent retains the duel's established strength with the Panzer IV art. */
const opponents = { sremFront1944: m15, batina: stug, sremFront1945: panzerIV }
let nextBattlefield = 0
/**
 * How many seconds the computer takes to lay its gun again between two shots: a player's while, so the stronger
 * German tanks do not win on its quickness alone.
 */
const computerFireWait = 2.55
/** How many times its usual health a tank has here, so a duel lasts a few more hits (owner). */
export const duelToughness = 2
const dueling = performance => ({ ...performance, health: performance.health * duelToughness })

export default class TenkiciScene extends Scene2D {
  constructor() {
    super({ controlKeys: tankLeftControls, customStartScreen, reportText: text.report })
  }

  /** A match goes to two won rounds, at most three, as in Ustanak; each round is fought on the next battlefield. */
  init() {
    this.score = [0, 0]
    this.round = 1
    this.roundWinner = null
    this.mode = 'jedan-igrac'
    this.projection = sideProjection({ pxPerMeter: this.canvas.width / fieldLength, groundY: groundLevel })
    this.audioPlayer = () => this.tenkView
    this.setUpRound()
  }

  /** On a touch screen a joystick and a fire button drive the left tank, as its keys do; one for the whole game. */
  get touchScreen() {
    if (!isTouchScreen) return null
    if (!this.touch) {
      this.touch = new Touch({ useJoystick: true, ...inputLayouts.groundGun })
      this.session.scope.add(() => this.touch.end())
    }
    return this.touch
  }

  /** The next battlefield, two whole tanks on it and what drives them. */
  setUpRound() {
    this.battlefield = battlefieldOrder[nextBattlefield++ % battlefieldOrder.length]
    // These backgrounds are drawn in monochrome; preserve their authored values.
    this.background = new BattleBackground(this.canvas, battlefields[this.battlefield], {
      groundY: groundLevel, pictureFilter: 'none', gameAssets: this.gameAssets,
    })
    const { clock } = this.session
    const half = fieldLength / 2
    // its tanks do not break down: the fight is decided by health alone
    const breakdown = { drive: 0, gun: 0 }
    const enemy = opponents[this.battlefield]
    const enemyKind = enemy === panzerIV ? tankKinds.german : enemy.kind
    const leftRadius = tankKinds.partisan.size.length / 2, rightRadius = enemyKind.size.length / 2
    this.tenk = new Tank({ kind: tankKinds.partisan, performance: dueling(modelPerformance.partisanTank), x: randomInRange(leftRadius, fieldLength * .3), clock,
      bounds: { min: leftRadius, max: half - leftRadius }, breakdown })
    this.tenk2 = new Tank({ kind: enemyKind, rearAim: enemy.rearAim, performance: dueling(modelPerformance[enemy.id]), x: randomInRange(fieldLength * .7, fieldLength - rightRadius),
      yaw: Math.PI, clock, bounds: { min: half + rightRadius, max: fieldLength - rightRadius }, breakdown })
    this.tenk.targets.push(this.tenk2)
    this.tenk2.targets.push(this.tenk)
    const view = (body, art, barrel, facing) => new TankSprite(body, { art, facing, barrel, projection: this.projection,
      gameAssets: this.gameAssets })
    this.tenkView = view(this.tenk, t34Brigade.art, t34Brigade.barrel, t34Brigade.facing)
    this.tenk2View = view(this.tenk2, enemy.art, enemy.barrel, enemy.facing)
    this.add(this.tenk, this.tenkView, this.tenk2, this.tenk2View)
    this.controllers.splice(0, this.controllers.length,
      new TankKeys(this.tenk, { keyboard: this.keyboard, keys: leftPlayerKeys, screen: this.touchScreen }),
      this.mode === 'dva-igraca'
        ? new TankKeys(this.tenk2, { keyboard: this.keyboard, keys: rightPlayerKeys })
        : new TankAI(this.tenk2, { clock, targets: this.tenk2.targets, fireWait: computerFireWait }),
    )
  }

  handleClick(e) {
    const button = e.target.closest('button')
    if (button?.id === 'next-round') return this.nextRound()
    if (button && ['jedan-igrac', 'dva-igraca'].includes(button.id)) this.play(button.id)
  }

  /** A later round's place and verified period stay on screen for three seconds of play. */
  announceBattlefield() {
    this.roundNotice?.dispose()
    this.roundNotice = this.session.gameplay.child()
    const { label } = this.background.place
    const screen = document.createElement('div'), title = document.createElement('h3')
    screen.className = 'central-screen'
    title.textContent = label
    screen.append(title)
    this.ui.message = label
    this.ui.messageElement.replaceChildren(screen)
    this.roundNotice.after(3, () => {
      this.ui.message = ''
      this.ui.messageElement.replaceChildren()
    })
  }

  /** With two players the right tank is driven by the right player's keys. */
  prepare(mode) {
    this.mode = mode
    if (mode !== 'dva-igraca') return
    const ai = this.controllers.findIndex(controller => controller.body === this.tenk2)
    this.controllers.splice(ai, 1, new TankKeys(this.tenk2, { keyboard: this.keyboard, keys: rightPlayerKeys }))
    this.controls2UI = new Controls({ positionClass: 'bottom-right', controlKeys: tankRightControls,
      canToggle: () => this.ui.canToggleControls() })
  }

  sideName(side) {
    return text.sides[side]
  }

  /** The round goes to the tank left standing; a match is won with two rounds. Both lost at once count for the left. */
  finishRound(winner) {
    if (this.roundWinner !== null || this.ui.outro) return
    this.roundNotice?.dispose()
    this.ui.message = ''
    this.ui.messageElement.replaceChildren()
    this.roundWinner = winner
    this.score[winner]++
    this.keyboard.reset()
    const result = text.destroyed(this.sideName(1 - winner), this.score.join(' : '))
    if (this.score[winner] === 2) {
      if (winner === 0) this.victory(result)
      else this.defeat(result)
      return
    }
    if (winner === 0) this.ui.victorySound.play()
    this.showRoundResult()
  }

  /** Between rounds the match goes on, as a set does in tennis; the way out is the pause (owner). */
  showRoundResult() {
    this.ui.showScreen('round', /* html */`
      <div class="central-screen flex-column ${currentStyleClasses().container}">
        <h3>${text.roundWon(this.round, this.sideName(this.roundWinner))}</h3>
        <p>${this.score.join(' : ')}</p>
        <button class="bg-olive" id="next-round">Next round</button>
      </div>
    `)
  }

  nextRound() {
    if (this.roundWinner === null || this.ui.outro || this.session.state !== 'running') return
    this.ui.sounds.forEach(sound => sound.stop())
    this.remove(this.tenk, this.tenkView, this.tenk2, this.tenk2View)
    this.keyboard.reset()
    this.round++
    this.roundWinner = null
    this.background.dispose()
    this.setUpRound()
    this.ui.hideScreen()
    this.focusCanvas()
    this.announceBattlefield()
  }

  unpause() {
    super.unpause()
    if (this.roundWinner !== null && !this.ui.outro) this.showRoundResult()
  }

  update(dt) {
    this.background.update(dt)
    super.update(dt)
    if (this.tenk2.dead) this.finishRound(0)
    else if (this.tenk.dead) this.finishRound(1)
  }

  sceneUI() {
    return /* html*/`
      <div class='top-left'>
        Partisan tank
        ${healthBar(this.tenk.health.current / this.tenk.health.maximum)}
        ${powerBar(this.tenk.forceShare)}
      </div>

      <div class='top-right'>
        German tank
        ${healthBar(this.tenk2.health.current / this.tenk2.health.maximum)}
        ${this.mode === 'dva-igraca' ? powerBar(this.tenk2.forceShare) : ''}
      </div>

      <div aria-label="Round score" class="top-center">
        ${this.score.join(' : ')}
      </div>
    `
  }

  end() {
    super.end()
    this.controls2UI?.end()
    this.background?.dispose()
  }
}
