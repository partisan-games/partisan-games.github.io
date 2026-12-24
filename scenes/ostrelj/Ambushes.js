import { machineGunNest } from '/core/gameplay/controllers/CoverFighter.js'
import FixedPostAI from '/core/gameplay/controllers/FixedPostAI.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import CoverSoldierModel from '/core3d/actor/soldiers/CoverSoldierModel.js'
import makeBomber from '/core3d/actor/soldiers/Bomber.js'
import makeMiner from '/core3d/actor/soldiers/Miner.js'
import { lineCovers } from '/core3d/actor/buildings/LineCover.js'
import { texts } from '/scenes/texts.js'
import { bombers, germanDressOf, modelsOf as enemyModelsOf, soldiers } from './enemies.js'
import { defence, menOf } from './defence.js'
import { firstGroupModels } from './men.js'
import { lineZ, ostrelj } from './settings.js'

const messages = texts.ostrelj
/** The enemies' models that load with the first ambush, before the start. */
const startModels = new Set(firstGroupModels)
/** How high a cover a man fires over from his knees, as logs or a stump, never rising from it (owner). */
const firesOver = .9
/** How high the part of a cover of `kind` that stops a round reaches, which a man crouched behind it is hidden by. */
const shelterOf = kind => Math.max(0, ...lineCovers[kind].parts.filter(({ stops }) => stops).map(({ top }) => top * lineCovers[kind].high))

/**
 * The enemies down the line of `scene`: the groups of the ambushes as the train comes (`groups`, each with its men
 * once they have come and whether it has opened fire), the station's waves while the train takes water (`station`:
 * the next wave, the seconds until it comes once the last has fallen, and the last's men), the waves at the felled fir
 * (`fir`, alike), the miner, and the groups
 * that have opened fire whose side a rider has yet to call out (`calls`).
 */
export default class Ambushes {
  constructor(scene) {
    this.scene = scene
    this.groups = defence.groups.map(group => ({ group, enemies: null, opened: false }))
    this.station = { next: 0, lull: 0, enemies: [] }
    this.fir = { next: 0, lull: 0, enemies: [] }
    this.calls = []
    this.germans = 0
  }

  /**
   * An enemy `man` of the ambushes `at` metres down the line, as the train nears: a bomber crouched on the rim of the
   * cut; the miner kneeling by the rail; or a rifleman or machine gunner crouched a pace beyond his cover, who rises
   * now and then to fire at the train once his group opens fire. A cover that does not stop a round does not hide him.
   */
  enemyAt(man, at) {
    const { scene } = this
    const z = lineZ(at), side = Math.sign(man.x)
    const groundAt = scene.heightAt
    const looks = { front: { x: 0, z }, viewer: scene.player, profile: 'distantFire' }
    const enemy = { man, at, parts: [], controllers: [] }
    if (man.bomber) {
      const { body, controller, parts } = makeBomber(bombers[man.bomber], { x: man.x, z, groundAt, yaw: side < 0 ? 0 : Math.PI,
        targets: scene.defenders, onBurst: point => scene.blast(point), landOn: (x, z) => scene.landOn(x, z) })
      Object.assign(enemy, { body, parts, controllers: [controller] })
    } else if (man.miner) {
      const { body, view } = makeMiner({ x: man.x, z, groundAt, soldier: soldiers.german, ...looks })
      Object.assign(enemy, { body, parts: [view] })
      this.miner = enemy
    } else {
      const box = scene.coverOf.get(man)
      const x = (side > 0 ? box.max.x : box.min.x) + side * ostrelj.beyondCover
      const nest = Boolean(man.soldier?.endsWith('Nest'))
      const { firearm, ...fight } = nest ? machineGunNest : {}
      const body = new FrontSoldier({ x, z, groundAt, firearm })
      body.goal = { x, z, cover: shelterOf(man.cover) }
      body.inCover = true
      const soldier = man.soldier ? soldiers[man.soldier] : { ...soldiers.german, dress: germanDressOf(this.germans++) }
      const fighter = new FixedPostAI(body, { id: scene.enemies.length, targets: scene.defenders, range: ostrelj.enemyRange, ...fight,
        sees: (body, target) => scene.sees(body, target), clearShot: (body, target) => scene.clearShot(body, target) })
      Object.assign(enemy, { body, parts: [new CoverSoldierModel(body, { ...looks, soldier,
        firesCrouched: !nest && lineCovers[man.cover].high <= firesOver })], controllers: [fighter],
      fighter, nest })
    }
    scene.add(enemy.body, ...enemy.parts)
    scene.enemies.push(enemy)
    return enemy
  }

  /** An enemy opens fire, a rifleman or machine gunner at once, as all his group does. */
  engage(enemy) {
    enemy.engaged = true
    this.scene.controllers.push(...enemy.controllers)
    enemy.fighter?.openFire()
  }

  /** The men of `enemies` open fire together, and a rider is to call out where it comes from. */
  open(enemies) {
    enemies.forEach(enemy => this.engage(enemy))
    this.calls.push(enemies)
  }

  /**
   * A rider calls out where the fire of each group that has opened it comes from, once its first round has flown and
   * the last message is gone: from behind the train if most of its men are, or else the side most of them are on,
   * right of it (+x) as it runs (-z), or left.
   */
  callOut() {
    const { ui, boarders, travel } = this.scene
    if (ui.message || boarders.every(({ body }) => body.dead)) return
    const at = this.calls.findIndex(enemies => enemies.some(({ body }) => body.shotsFired > 0))
    if (at < 0) return
    const [enemies] = this.calls.splice(at, 1)
    const most = count => count * 2 > enemies.length
    const { fireFrom } = messages
    if (most(enemies.filter(({ at }) => at < travel).length)) return ui.showMessage(fireFrom.behind)
    ui.showMessage(most(enemies.filter(({ man }) => man.x > 0).length) ? fireFrom.right : fireFrom.left)
  }

  /** An enemy the train has left behind is out of the fight. */
  standDown(enemy) {
    enemy.engaged = false
    const { controllers } = this.scene
    for (const controller of enemy.controllers) {
      const at = controllers.indexOf(controller)
      if (at >= 0) controllers.splice(at, 1)
    }
    enemy.fighter?.end()
  }

  /** An enemy beyond the haze behind the train leaves the scene, with all his parts. */
  dismiss(enemy) {
    const { scene } = this
    this.standDown(enemy)
    scene.remove(enemy.body, ...enemy.parts)
    enemy.parts.forEach(part => part.end?.())
    scene.seenAboard.delete(enemy.body)
    scene.enemies.splice(scene.enemies.indexOf(enemy), 1)
  }

  /** The ambushes the train would have met before `travel` left out, as it is moved on there. */
  skipTo(travel) {
    for (const ambush of this.groups) if (ambush.group.at < travel) Object.assign(ambush, { enemies: [], opened: true })
  }

  /**
   * The groups of the ambushes as the train comes (Left 4 Dead): each comes up once its first man is within the haze's
   * reach, and opens fire together as the train comes within `defence.open` of him; each man still alive is out of
   * the fight once the train is `behind` past him, a machine gunner `nestBehind`, as he fires on at its back, and gone
   * beyond the haze. The miner is called out once he comes out of the haze, if still alive.
   */
  update() {
    const { scene } = this
    const { open, behind, nestBehind } = defence
    const sight = ostrelj.visibility.metres
    for (const ambush of this.groups) {
      const { group } = ambush
      if (!ambush.enemies && group.at - scene.travel < sight && this.ready(group))
        ambush.enemies = menOf(group).map(({ man, at }) => this.enemyAt(man, at))
      if (ambush.enemies && !ambush.opened && scene.travel >= group.at - open) {
        ambush.opened = true
        this.open(ambush.enemies)
      }
    }
    for (const enemy of [...scene.enemies]) {
      const past = scene.travel - enemy.at
      if (enemy.engaged && !this.station.enemies.includes(enemy) && past > (enemy.nest ? nestBehind : behind))
        this.standDown(enemy)
      if (past > sight) this.dismiss(enemy)
    }
    const { miner } = this
    if (miner?.body.alive && !this.minerCalled && miner.at - scene.travel < ostrelj.visibility.clear) {
      this.minerCalled = true
      scene.ui.showMessage(messages.miner)
    }
  }

  /** Whether the men of the ambush `group` have loaded: with the first group's, as its riflemen, or with the fight. */
  ready(group) {
    return group.men.every(man => enemyModelsOf(man).every(model => startModels.has(model)))
      || Boolean(this.scene.fighters.learned.fight)
  }

  /** Whether the train stands at the water station. */
  get atWater() {
    const { speed, travel } = this.scene
    return speed === 0 && Math.abs(travel - defence.water.at) <= 1
  }

  /** Whether the station's waves have all come and fallen. */
  get stationCleared() {
    const { next, enemies } = this.station
    return next === defence.station.waves.length && enemies.every(enemy => !enemy.body.alive)
  }

  /**
   * At the water station the train takes water for its seconds (`watered` once it has), while the station's ambush
   * comes at it in waves: the first as it stands, each next `lull` seconds after the last has fallen.
   */
  holdStation(dt) {
    const { water } = defence
    if (!this.atWater) return
    if (this.watering === undefined) this.scene.ui.showMessage(messages.water)
    this.watering = (this.watering ?? 0) + dt
    if (this.watering >= water.seconds) this.watered = true
    this.sendWaves(this.station, defence.station, water.at, dt)
  }

  /** While the train stands before the felled fir and its riders are not back aboard, its ambush comes in waves. */
  holdFir(dt) {
    const { tree } = this.scene
    if (tree.trainBefore && !tree.done) this.sendWaves(this.fir, defence.tree, defence.tree.at, dt)
  }

  /**
   * The next of `waves` along the line from `at`, kept in `hold`: the first at once, each next `lull` seconds after the
   * last has fallen.
   */
  sendWaves(hold, { waves, lull }, at, dt) {
    if (hold.next === waves.length || hold.enemies.some(enemy => enemy.body.alive)) return
    hold.lull -= dt
    if (hold.lull > 0 || !this.scene.fighters.learned.fight) return
    hold.enemies = waves[hold.next++].map(man => this.enemyAt(man, at + man.along))
    this.open(hold.enemies)
    hold.lull = lull
  }

  /**
   * Where the enemies stop the train: at the water station until it has taken water and the station's ambush has
   * fallen, before a living miner, and, once it fights, before the next ambush while its men have yet to load. On a
   * slow connection the train stands short of where that group would come up out of the haze, or as soon as it can
   * once past there, rather than run by it unfought or have its men appear close by; the game must work on the
   * slowest connection (owner).
   */
  stops() {
    const { water, minerShort } = defence
    const stops = []
    if (!this.watered || !this.stationCleared) stops.push(water.at)
    if (this.miner?.body.alive) stops.push(this.miner.at - minerShort)
    const waiting = this.scene.fighting && this.groups.find(({ enemies }) => !enemies)
    if (waiting && !this.ready(waiting.group))
      stops.push(Math.max(waiting.group.at - ostrelj.visibility.metres, this.scene.travel))
    return stops
  }
}
