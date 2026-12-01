import Fighter, { fighterKinds } from '/core/gameplay/bodies/aircraft/Fighter.js'
import PictureAircraftSprite, { aircraftPictures } from '/core/actor/aircraft/PictureAircraftSprite.js'

/** The most a passing plane rises or sinks as it flies, in metres a second, and how fast it swings, in radians a second. */
const wobble = { speed: 1.25, rate: 1 }

/**
 * An Italian plane of `kind`, a key of `fighterKinds` and `aircraftPictures`, that now and then passes over the battle
 * from right to left, `height` metres up at `speed` metres a second, never firing: the first time `delay` seconds in if
 * given, then each second it is away with `chance` of coming. Each pass is a new plane, so its sound starts afresh.
 * Shot down, it falls by the shared aircraft physics and its wreck lies on the field until `restore()`. `show(parts)`
 * and `hide(parts)` put a plane's body and view on the scene and take them off; `right` is the screen's right edge.
 */
export default class Flyby {
  constructor({ kind, height, speed, delay, chance, right, clock, groundAt, views, show, hide, random = Math.random }) {
    Object.assign(this, { kind, height, speed, delay, chance, right, clock, groundAt, views, show, hide, random })
    this.plane = this.view = null
    this.away = 0
    /** The shells' target: the plane passing now, whose depth a shell in the picture's plane never misses. */
    const flyby = this
    this.target = {
      get x() {
        return flyby.plane?.x ?? -Infinity
      },
      get y() {
        return flyby.plane?.y ?? -Infinity
      },
      z: 0,
      get size() {
        return { ...fighterKinds[kind].size, width: Infinity }
      },
      get alive() {
        return Boolean(flyby.plane?.alive)
      },
      get dead() {
        return !this.alive
      },
      // a burst fells it (owner, 2026-11-27)
      takeHit: () => this.plane.takeHit(this.plane.health.current),
    }
  }

  /** Puts a new plane in at the right edge, its nose to the left. */
  pass() {
    const { size } = fighterKinds[this.kind]
    this.plane = new Fighter({ kind: fighterKinds[this.kind], x: this.right + size.length / 2, y: this.height,
      clock: this.clock, canFire: () => false, groundAt: this.groundAt })
    this.plane.face(-1)
    this.view = new PictureAircraftSprite(this.plane, { picture: aircraftPictures[this.kind], ...this.views })
    this.phase = 0
    this.show([this.plane, this.view])
  }

  /** Takes the plane off the scene. */
  leave() {
    this.hide([this.plane, this.view])
    this.plane = this.view = null
    this.away = 0
  }

  /** A plane that has flown out on the left, alive or falling, leaves; a wreck on the field stays. */
  update(dt) {
    const { plane } = this
    if (!plane) return this.wait(dt)
    if (plane.x + plane.size.length / 2 < 0) return this.leave()
    if (plane.dead) return
    this.phase += wobble.rate * dt
    plane.steer(-this.speed, Math.sin(this.phase) * wobble.speed)
  }

  wait(dt) {
    if (this.delay !== undefined) {
      this.delay -= dt
      if (this.delay > 0) return
      this.delay = undefined
      return this.pass()
    }
    this.away += dt
    for (; this.away >= 1 && !this.plane; this.away--) if (this.random() < this.chance) this.pass()
  }

  /** A new round clears a downed plane from the field; one in flight flies on. */
  restore() {
    if (this.plane?.dead) this.leave()
  }
}
