import Body from '../Body.js'
import { earthGravity } from '../../gravity.js'

/**
 * Fall acceleration in metres a second squared, chosen for play: dropped 10 m above the ground at takeoff speed, a
 * bomb falls about a second and lands some 11 m ahead of where it left the plane.
 */
export const bomb = { fall: 16.21 / earthGravity }

/** How hard a bomb is pulled down in a world of `gravity`. */
export const bombPull = gravity => gravity * bomb.fall

/** Seconds a bomb let go level falls `height` metres, pulled down by `pull`. */
export const fallTime = (height, pull) => Math.sqrt(2 * Math.max(0, height) / pull)

const states = {
  idle: {
    enter: bomb => {
      bomb.vx = bomb.vy = bomb.vz = 0
    },
  },
  flight: {
    update: (bomb, dt) => {
      bomb.vy -= bomb.pull * dt
      bomb.pitch = Math.atan2(bomb.vy, Math.abs(bomb.vx))
      const ground = bomb.groundAt(bomb.x)
      if (bomb.y + bomb.vy * dt > ground) return
      bomb.y = ground
      bomb.bursts++
      bomb.setState('idle')
      bomb.onImpact({ x: bomb.x, y: ground })
    },
  },
}

/**
 * An aerial bomb: out of play (`idle`) or falling with the velocity it was released with (`flight`), its nose along
 * its path, until it reaches `groundAt(x)`, where it bursts and `onImpact(point)` deals the damage. `bursts` counts
 * its bursts for the view; it stays where it burst.
 */
export default class Bomb extends Body {
  constructor({ groundAt = () => 0, onImpact = () => {}, ...rest } = {}) {
    super({ size: { length: .29, height: .64, width: .29 }, ...rest, states })
    Object.assign(this, { groundAt, onImpact })
    this.bursts = 0
  }

  /** How hard it is pulled down: its world's gravity, as much stronger as its games drop bombs. */
  get pull() {
    return bombPull(this.gravity)
  }

  get active() {
    return this.state !== 'idle'
  }

  /**
   * Falls from `point` the way the nose of `plane` points, with the plane's speed that way: never back nor up from a
   * plane that slows or climbs, so it always leaves at the plane's own angle. The plane has `forward`, `pitch`, `vx`
   * and `vy`.
   */
  release(point, plane) {
    Object.assign(this, point)
    const along = { x: plane.forward * Math.cos(plane.pitch), y: Math.sin(plane.pitch) }
    const speed = Math.max(0, plane.vx * along.x + plane.vy * along.y)
    this.yaw = plane.forward < 0 ? Math.PI : 0
    this.vx = speed * along.x
    this.vy = speed * along.y
    this.setState('idle')
    this.setState('flight')
  }
}
