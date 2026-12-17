import { viewport } from '/core/io/canvas2d.js'
import SideSoldier, { sideGun, sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanArt } from '/core/actor/soldiers/reinforcementArt.js'
import { partisanWomanDrvar } from '/core/actor/soldiers/partisanWomenArt.js'
import PostFighter, { fireAhead } from '/core/gameplay/controllers/PostFighter.js'

/**
 * The partisan riflemen of the Fourth Army along the road: how many hold positions at a time, how far apart, in
 * metres, and how far behind the view's left edge one is, in pixels, before he takes a new position ahead, or a fallen
 * one is gone; and the seconds before a reinforcement takes the place of one who fell.
 */
export const escort = { count: 4, apart: 26, behind: 60, reinforce: 12 }

/**
 * The place in the column a woman holds, also the one who takes it when she falls: one of the four, as a fifth to a
 * quarter of the partisans are women (owner, 2026-12-02).
 */
const womanPlace = 1

/**
 * She runs as a rifleman but fires her Sten at its own rate, a stronger support than a rifle's (owner, 2026-12-04).
 */
const womanRunner = { ...sideSoldiers.runner, weapon: { ...sideSoldiers.runner.weapon, ...sideGun('sten') } }

/**
 * Three riflemen run with the tank while a machine gunner holds roadside positions. Their supporting fire
 * preserves the existing outcome rules. A passed gunner takes a position ahead. While the tank lives, a reinforcement
 * comes up from behind the view for each who falls, one at a time. The scene owns their bodies and views; `allies`
 * is its list of the partisans the enemy fires at, which the living riflemen are kept in.
 */
export default class Escort {
  constructor({ scene, projection, enemyInSight, z, allies }) {
    Object.assign(this, { scene, projection, enemyInSight, z, allies })
    const first = (scene.cameraX + viewport.width * .6) / projection.pxPerMeter
    this.soldiers = Array.from({ length: escort.count }, (_, i) =>
      this.enlist(i === 3 ? 'lmg' : 'runner', i === 3 ? first : scene.tank.x - 3 - i * 2, i))
    /** The fallen, who lie where they fell until the column has passed them, and the seconds to the next reinforcement. */
    this.fallen = []
    this.wait = escort.reinforce
  }

  /** A rifleman of `role` at `x` metres takes the `place` in the column. */
  enlist(role, x, place) {
    const { scene, projection } = this
    const woman = place === womanPlace
    const kind = woman ? womanRunner : sideSoldiers[role]
    const body = new SideSoldier({ kind, role, x, y: .9, yaw: 0, targets: scene.targets, bulletLife: 2 })
    const art = woman ? partisanWomanDrvar : partisanArt[role]
    const view = new SideSoldierSprite(body, { art, projection, camera: scene })
    view.position.z = this.z
    this.allies.push(body)
    scene.add(body, view)
    const fighter = role === 'runner' ? null : new PostFighter(body, { danger: this.enemyInSight })
    return { body, view, fighter }
  }

  /** The view's left edge in metres, less the margin behind it. */
  get rear() {
    return (this.scene.cameraX - escort.behind) / this.projection.pxPerMeter
  }

  /** While the tank lives, the first who fell is replaced from behind the view once the wait is over. */
  reinforce(dt) {
    const index = this.soldiers.findIndex(({ body }) => body.dead)
    if (index < 0 || this.scene.tank.dead) return
    this.wait -= dt
    if (this.wait > 0) return
    this.wait = escort.reinforce
    const fallen = this.soldiers[index]
    this.allies.splice(this.allies.indexOf(fallen.body), 1)
    this.fallen.push(fallen)
    this.soldiers[index] = this.enlist(fallen.body.role, this.rear, index)
  }

  /** The fallen the column has passed are gone. */
  bury() {
    for (const fallen of this.fallen.filter(({ body }) => body.x < this.rear)) {
      this.fallen.splice(this.fallen.indexOf(fallen), 1)
      this.scene.remove(fallen.body, fallen.view)
    }
  }

  update(dt = 0) {
    const { scene, projection } = this
    this.reinforce(dt)
    this.bury()
    const fighting = this.enemyInSight()
    for (const [i, { body, fighter }] of this.soldiers.entries()) {
      if (body.dead) continue
      if (body.role === 'runner') {
        const distance = scene.tank.x - 3 - i * 2 - body.x
        body.yaw = distance < 0 ? Math.PI : 0
        body.speed = dt > 0 ? Math.min(body.kind.speed, Math.abs(distance) / dt) : 0
        body.setState(Math.abs(distance) > .1 ? 'move' : 'idle')
        body.vx = body.forward * body.speed
        if (fighting && body.forward > 0) fireAhead(body)
        continue
      }
      if (projection.point(body).x < scene.cameraX - escort.behind) {
        body.x = Math.max(...this.soldiers.map(other => other.body.x)) + escort.apart
        body.setState('idle')
      }
      fighter.update()
    }
  }
}
