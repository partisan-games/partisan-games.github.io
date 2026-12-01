import { bombPull, fallTime } from '../bodies/projectiles/Bomb.js'
import { nearest } from './nearest.js'

/**
 * How the computer flies a plane over a battle, in metres and seconds: the lowest it goes, and how far under its
 * ceiling it stays; the part of the view, as shares of its width, it picks the places it flies to from, and how long
 * it keeps to one; how far behind an enemy plane it takes its place, and how far ahead of it its gun reaches; how near
 * a place is near enough; and how far ahead it judges its height.
 */
export const escortPilot = { floor: 5, underCeiling: 1, area: { from: .1, to: .85 }, keep: { min: 2, max: 5 },
  standoff: 15, reach: 30, slack: .5, lookAhead: .5 }

/**
 * Flies a plane on its own over a battle in a view that moves on: it roams the view, now here, now there, and while
 * an enemy plane among the living `fighters` is in view it takes that plane's height behind it and fires its front
 * gun while it is ahead within reach and level with it. Flying over one of the living ground targets `ground()` gives,
 * it drops a bomb where the bomb will fall on it. It never goes below its floor. The body has `x`, `y`, `vx`, `vy`,
 * `size`, `bounds`, `ceiling`, `gravity`, `bombs`, `dead`, `speedUp(dt)`, `slowDown(dt)`, `climb(dt)`, `dive(dt)`,
 * `shoot()` and `dropBomb()`; each target has `x`, `y`, `size` and `alive`, and `inView(body)` tells whether it is in
 * view. Its choices go by `random`.
 */
export default class EscortPilot {
  constructor(body, { fighters, ground = () => [], inView = () => true, random = Math.random }) {
    Object.assign(this, { body, fighters, ground, inView, random })
    /** Where it roams to, as a share of the view's width and a height, and the seconds it keeps to it. */
    this.place = null
    this.keep = 0
  }

  /** The nearest living enemy plane in view, if any. */
  get target() {
    return nearest(this.body, this.fighters.filter(fighter => fighter.alive && this.inView(fighter)))
  }

  /** A new place in the view to fly to, and how long to keep to it. */
  roam() {
    const { area, keep, floor, underCeiling } = escortPilot
    const between = (min, max) => min + this.random() * (max - min)
    this.place = { share: between(area.from, area.to), y: between(floor, this.body.ceiling - underCeiling) }
    this.keep = between(keep.min, keep.max)
  }

  /** Where it flies now: behind the enemy plane it fights, or to the place it roams to in the view. */
  goal(target, dt) {
    if (target) return { x: target.x - escortPilot.standoff, y: target.y }
    this.keep -= dt
    if (!this.place || this.keep <= 0) this.roam()
    const { min, max } = this.body.bounds
    return { x: min + this.place.share * (max - min), y: this.place.y }
  }

  steer({ x, y }, dt) {
    const { body } = this
    const { slack, floor, lookAhead } = escortPilot
    // it steers by where its climb or dive carries it, so it levels off at its height instead of overshooting it
    const dy = Math.max(y, floor) - (body.y + body.vy * lookAhead)
    if (dy > slack) body.climb(dt)
    else if (dy < -slack) body.dive(dt)
    const dx = x - body.x
    if (dx > slack) body.speedUp(dt)
    else if (dx < -slack) body.slowDown(dt)
  }

  /** Fires at the enemy plane while it is ahead within reach and level with it. */
  fireAt(target) {
    const { body } = this
    const ahead = target.x - body.x
    const level = Math.abs(target.y - body.y) < (target.size.height + body.size.height) / 2
    if (ahead > 0 && ahead <= escortPilot.reach && level) body.shoot()
  }

  /** Drops a bomb when one let go now falls on a living ground target in view. */
  bomb() {
    const { body } = this
    if (!body.bombs) return
    const lands = body.x + body.vx * fallTime(body.y, bombPull(body.gravity))
    const below = this.ground().some(target => target.alive && this.inView(target) &&
      Math.abs(target.x - lands) < target.size.length / 2)
    if (below) body.dropBomb()
  }

  update(dt) {
    if (this.body.dead) return
    const { target } = this
    this.steer(this.goal(target, dt), dt)
    if (target) this.fireAt(target)
    this.bomb()
  }
}
