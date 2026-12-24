import { viewport } from '/core/io/canvas2d.js'
import { channel } from './Obala.js'
import Raider from '/core/gameplay/controllers/Raider.js'
import SBoat from '/core/gameplay/bodies/boats/SBoat.js'
import SBoatSprite from '/core/actor/boats/SBoatSprite.js'
import PatrolBoat, { patrolBoatKinds } from '/core/gameplay/bodies/boats/PatrolBoat.js'
import PatrolBoatSprite from '/core/actor/boats/PatrolBoatSprite.js'

/**
 * The vessels come along the way, not by the clock, so each one of the fleet comes whatever the boat's speed or the
 * screen (owner, 2026-11-28): the stretch of the stage before the last `clear` pixels is shared among them, each
 * coming `lead` of the way through its own part, so the first after a quiet start.
 */
const spacing = { clear: 800, lead: .5 }
/** The height of each lane, as a share of the view's, above and below the middle of the river. */
const lanes = { above: .3, below: .7 }

/**
 * One enemy vessel at a time comes from the right, following the stage's fleet in order, in a lane above the middle
 * or below it in turn, and raids the boat until it is sunk or left behind; the next comes once the boat has sailed
 * to its place on the stage, `length` pixels from `start`. The scene adds and removes the boat it makes; `boat` is the
 * one in play, `{ body, view, raider }`, or null.
 */
export default class SBoatEncounter {
  constructor({ scene, target, start, length, fleet = ['sboat'] }) {
    this.scene = scene
    this.target = target
    Object.assign(this, { start, length })
    this.boat = null
    this.side = 1
    this.fleet = fleet
    this.pass = 0
  }

  /** Makes the next pass, entering from the right edge of the view. */
  launch(id = 'sboat') {
    const { scene } = this
    const { projection, session } = scene
    const lane = projection.toWorld({ x: 0, y: channel.top + channel.height * (this.side > 0 ? lanes.below : lanes.above) }).z
    const Vessel = id === 'sboat' ? SBoat : PatrolBoat
    const body = new Vessel({ kind: patrolBoatKinds[id], lane, clock: session.clock, targets: [this.target], canFire: () => scene.running && scene.onScreen(body),
      view: scene.screenView })
    body.x = projection.toWorld({ x: scene.cameraX + viewport.width, y: 0 }).x + body.size.length / 2 + .8
    body.z = lane
    const view = id === 'sboat' ? new SBoatSprite(body, { projection, camera: scene })
      : new PatrolBoatSprite(body, { id, projection, camera: scene })
    // it steers by the width a window 1920 px wide shows, so a pass lasts as long on every screen
    const raider = new Raider(body, this.target, { viewWidth: () => 1920 / projection.pxPerMeter,
      sees: target => scene.onScreen(target) })
    this.boat = { body, view, raider, id, controllers: [raider] }
    this.side *= -1
    scene.enlist(this.boat, scene.targets)
  }

  /** How far along the stage, in pixels, the vessel of `pass` comes. */
  due(pass) {
    const part = (this.length - spacing.clear) / this.fleet.length
    return this.start + part * (pass + spacing.lead)
  }

  /** A pass ends when its wreck has sunk, or when the boat has left it behind the view. */
  update({ allowSpawn = true } = {}) {
    const { scene } = this
    if (!scene.running) return
    const { boat } = this
    if (boat) {
      const { body } = boat
      const left = scene.projection.toWorld({ x: scene.cameraX, y: 0 }).x
      if (body.sunk || (body.alive && body.x + body.size.length / 2 < left)) {
        scene.discharge(boat)
        this.boat = null
      }
    } else if (allowSpawn && this.pass < this.fleet.length && scene.projection.point(this.target).x >= this.due(this.pass))
      this.launch(this.fleet[this.pass++])
  }
}
