import { viewport } from '/core/io/canvas2d.js'
import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanArt } from '/core/actor/reinforcementArt.js'

/**
 * The partisan riflemen of the Fourth Army along the road: how many hold positions at a time, how far apart, in
 * metres, and how far behind the view's left edge one is, in pixels, before he takes a new position ahead.
 */
export const escort = { count: 4, apart: 26, behind: 60 }

/**
 * Three riflemen run with the tank while a machine gunner holds roadside positions. Their supporting fire
 * preserves the existing outcome rules. A passed gunner takes a position ahead; the scene owns their bodies and views.
 */
export default class Escort {
  constructor({ scene, projection, enemyInSight, z }) {
    Object.assign(this, { scene, projection, enemyInSight })
    const first = (scene.cameraX + viewport.width * .6) / projection.pxPerMeter
    this.soldiers = Array.from({ length: escort.count }, (_, i) => {
      const role = i === 3 ? 'lmg' : 'runner'
      const body = new SideSoldier({ kind: sideSoldiers[role], role,
        x: i === 3 ? first : scene.player.x - 3 - i * 2, y: .9, yaw: 0, targets: scene.targets, bulletLife: 2 })
      const view = new SideSoldierSprite(body, { art: partisanArt[role], projection, camera: scene })
      view.position.z = z
      return { body, view }
    })
    scene.add(...this.soldiers.flatMap(({ body, view }) => [body, view]))
  }

  update(dt = 0) {
    const { scene, projection } = this
    const fighting = this.enemyInSight()
    for (const [i, { body }] of this.soldiers.entries()) {
      if (body.dead) continue
      if (body.role === 'runner') {
        const distance = scene.player.x - 3 - i * 2 - body.x
        body.yaw = distance < 0 ? Math.PI : 0
        body.speed = dt > 0 ? Math.min(body.kind.speed, Math.abs(distance) / dt) : 0
        body.setState(Math.abs(distance) > .1 ? 'move' : 'idle')
        body.vx = body.forward * body.speed
        if (fighting && body.forward > 0) {
          body.aimAt(body.ahead(15))
          body.setState('attack')
        }
        continue
      }
      if (projection.point(body).x < scene.cameraX - escort.behind) {
        body.x = Math.max(...this.soldiers.map(other => other.body.x)) + escort.apart
        body.setState('idle')
      }
      body.aimAt(body.ahead(15))
      body.setState(fighting ? 'attack' : 'idle')
    }
  }
}
