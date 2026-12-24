import { findFarthestPoints } from '/core/utils/math.js'
import { getRandomCoords } from '/core/utils/random.js'
import Scene2D from '/core/Scene2D.js'
import { viewport } from '/core/io/canvas2d.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { attackLabels } from '/core/io/keys.js'
import { baseControls } from '/ui/Controls.js'
import Bunker, { gunnerWindow } from '/core/objects/Bunker.js'
import { topProjection } from '/core/actor/projection.js'
import { screenView } from '/core/actor/sprites/worldView.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import { grenade } from '/core/gameplay/bodies/projectiles/Grenade.js'
import MachineGunner, { machineGun } from '/core/gameplay/bodies/soldiers/MachineGunner.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { grenadierArt } from '/core/actor/soldiers/grenadierArt.js'
import MachineGunnerSprite from '/core/actor/soldiers/MachineGunnerSprite.js'
import Gunner from '/core/gameplay/controllers/Gunner.js'
import GrenadierKeys from '/core/gameplay/controllers/GrenadierKeys.js'
import Mina from '/core/actor/Mina.js'
import Scenery from './Scenery.js'
import { roundArt } from './roundArt.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'
import blast from '/core/gameplay/blast.js'
import { icons } from '/core/io/icons.js'
import { currentStyleClasses } from '/ui/styles.js'

const text = texts.krupanj

/** How many grenades the grenadier carries (owner, 2026-12-18). */
const GRENADES = 4
/** Seconds the destroyed bunker is seen burning before the victory screen (owner, 2026-12-23). */
export const burningSeconds = 1.5
const fieldSize = 100
/**
 * The yard every screen shows whole, in pixels: a window 1920 px wide shows it as before, at its natural size, a
 * narrower one smaller (owner, 2026-11-28); a phone shows a yard half as wide and high, drawn twice as big (owner).
 */
const view = { width: 1920, height: 900 }
const phoneView = { width: 960, height: 450 }
/** A quarter of the squares of `fieldSize` of a `yard` hold an obstacle. */
const obstaclesIn = yard => Math.round((yard.width / fieldSize) * (yard.height / fieldSize) / 4)
/** How many pixels a metre of the field is drawn. */
const pxPerMeter = 40

export default class BunkerScene extends Scene2D {
  constructor() {
    super({ goal: text.goal,
      reportText: text.report,
      view, phoneView,
      controlKeys: { ...baseControls, [attackLabels.Space]: uiTexts.controls.grenade } })
  }

  /** Played without a token (owner). */
  get free() {
    return true
  }

  init() {
    this.projection = topProjection({ pxPerMeter })
    /** What the screen shows, where rounds leave play. */
    this.screenView = screenView(this.projection, this)
    // in the part every screen shows, whichever way the phone was held as the game began
    const yard = viewport.onPhone ? phoneView : view
    const pozicije = getRandomCoords({ n: obstaclesIn(yard), fieldSize, margin: 40, width: yard.width, height: yard.height })
    const najdaljeTacke = findFarthestPoints(pozicije)

    this.player = new SideSoldier({ kind: sideSoldiers.grenadier, ...this.projection.toWorld(najdaljeTacke[0]), grenades: GRENADES, onBurst: point => this.blast(point) })
    this.playerView = new SideSoldierSprite(this.player, { art: grenadierArt, projection: this.projection, z: -1, gameAssets: this.gameAssets })
    this.audioPlayer = () => this.playerView
    this.input = new Input(inputLayouts.grenadier)
    this.controllers.push(new GrenadierKeys(this.player, { input: this.input }))
    this.bunker = new Bunker({ ...najdaljeTacke[1], gameAssets: this.gameAssets })
    // he sets out facing the bunker, to throw that way
    this.player.face(Math.sign(najdaljeTacke[1].x - najdaljeTacke[0].x) || -1)
    // the gunner lies at the bunker's window, his rounds flying at the grenadier
    this.mitraljezac = new MachineGunner({ ...this.projection.toWorld({ x: this.bunker.x + gunnerWindow.x, y: this.bunker.y + gunnerWindow.y }),
      clock: this.session.clock, targets: [this.player], canFire: () => this.session.state === 'running', view: this.screenView,
      // the first burst comes late, so the player is not cut down at once (owner, 2026-12-18)
      firstBurst: 6,
      // on a phone his rounds fly slower, so the player has time to get out of their way (owner, 2026-12-18)
      roundSpeed: viewport.onPhone ? 10 : machineGun.speed })
    this.gunnerView = new MachineGunnerSprite(this.mitraljezac, { projection: this.projection, roundArt })
    this.controllers.push(new Gunner(this.mitraljezac, this.player))

    this.mine = pozicije
      .filter(p => !najdaljeTacke.some(tacka => tacka.x === p.x && tacka.y === p.y))
      .map(p => new Mina(p))
    this.add(this.bunker, this.mitraljezac, this.gunnerView, this.player, this.playerView, ...this.mine)
    this.background = new Scenery({ yard, gameAssets: this.gameAssets, actors: [
      { ...this.projection.point(this.player), radius: 65 },
      { x: this.bunker.x, y: this.bunker.y, radius: 170 },
      ...this.mine.map(({ x, y }) => ({ x, y, radius: 32 })),
    ] })
  }

  proveriPobedu() {
    const { x, y } = this.projection.point(this.player)
    if (Math.hypot(x - this.bunker.x, y - this.bunker.y) < this.bunker.width / 2) this.destroyBunker()
  }

  /**
   * A grenade destroys the mines its burst reaches; one that bursts at the bunker deals its damage to the machine gunner
   * inside, and the bunker falls with him. The burst reaches the grenade's own size beyond the edge of what it strikes,
   * measured on the screen, where the mines and the bunker lie.
   */
  blast(point) {
    if (this.session.state !== 'running') return
    const onScreen = item => ({ x: item.x, y: item.y, alive: item.alive, size: { length: item.width }, item })
    const struck = blast(this.projection.point(point), [...this.mine, this.bunker].map(onScreen), 'grenade',
      { radius: this.projection.length(grenade.radius), reach: 'edge', plane: 'xy' })
    for (const { body: { item }, damage } of struck)
      if (item === this.bunker) {
        this.mitraljezac.takeHit(damage)
        if (this.mitraljezac.dead) this.destroyBunker()
      } else item.die()
  }

  /** The game is won at once, but runs on for `burningSeconds`, so the bunker is seen burning; nothing harms the grenadier then. */
  destroyBunker() {
    this.won = true
    this.bunker.die()
    this.mitraljezac.setState('dead')
    // his rounds still in the air fly past
    this.mitraljezac.targets = []
    this.session.gameplay.after(burningSeconds, () => this.victory(text.victory))
  }

  /** A grenade thrown before the grenadier fell may still win the game while his defeat waits: the win stands. */
  defeat(reason) {
    if (!this.won) super.defeat(reason)
  }

  /** A mine the grenadier steps on goes off under him. */
  checkMines() {
    for (const mina of this.mine) if (mina.alive && mina.visible && this.touches(mina)) {
      mina.die()
      this.player.setState('dead')
    }
  }

  /** Whether the grenadier touches `item`, a picture on the screen. */
  touches(item) {
    const { x, y } = this.projection.point(this.player)
    const halfX = this.projection.length(this.player.size.length) / 2, halfY = this.projection.length(this.player.size.width) / 2
    return Math.abs(item.x - x) < halfX + item.width / 2 && Math.abs(item.y - y) < halfY + item.height / 2
  }

  update(dt, t) {
    this.background?.update(dt)
    super.update(dt, t)
    if (this.ui.outro || this.won) return
    this.checkMines()

    if (this.player.dead) this.lose(text.fallen)

    this.proveriPobedu()
  }

  /** The grenades he still carries, drawn one by one as the bombs in Franjo Kluz (owner); the game has no time limit (owner). */
  sceneUI() {
    return /* html */`
      <div class="top-left ${currentStyleClasses().score}">
        <div>
          <span aria-label="Grenades: ${this.player.grenades}">${icons.grenade.repeat(this.player.grenades)}</span>
        </div>
      </div>
    `
  }

  end() {
    this.input?.end()
    super.end()
  }
}
