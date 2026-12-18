import { aimAt, swingTo } from '../Firearm.js'
import CoverPlaces from './CoverPlaces.js'
import SoldierAI, { distance } from './SoldierAI.js'

/**
 * How an attacker fights, in metres and seconds: he takes cover within `bound` of himself, stands `behind` beyond it
 * from the enemy, counts as there within `arrive`, and fires `rest` seconds from each cover on his way before the next
 * bound, leaving cover for the open only for a dash of `dash` at least; he closes on a line that holds to `close` of
 * its middle, where his shots tell. A line holds while more than
 * `holds` of its men live; fewer can no longer stop an attack, and the attackers storm the ground it held and finish
 * them there (owner, 2026-11-29).
 */
export const assault = { bound: 25, behind: .8, arrive: .6, rest: [1, 2.5], dash: 5, close: 20, holds: 1 / 3 }

/** The middle of `bodies`, `{ x, z }`. */
const middle = bodies => ({
  x: bodies.reduce((sum, { x }) => sum + x, 0) / bodies.length,
  z: bodies.reduce((sum, { z }) => sum + z, 0) / bodies.length,
})

/**
 * A squad's shared order: the enemy `lines` it takes one after another, each an array of bodies, and the cover
 * `spots` its men share, one man to a spot; a spot is `{ at, radius }`, `at` its `{ x, z }` middle, which may move
 * with what it marks, and `radius` how far that reaches out. Its men are two halves by turns as they join, and one
 * half runs only while the other stands and fires (owner, 2026-11-29).
 */
export class Squad {
  constructor({ lines, spots }) {
    this.lines = lines
    this.cover = new CoverPlaces()
    this.spots = []
    spots.forEach(spot => this.addSpot(spot))
    this.members = []
  }

  /** Adds a cover `spot`, such as one whose model has just loaded. */
  addSpot(spot) {
    this.spots.push({ ...spot })
  }

  /** Releases the cover at this position and the attacker who was using it. */
  removeSpot(at) {
    const index = this.spots.findIndex(spot => spot.at === at)
    if (index < 0) return
    const [spot] = this.spots.splice(index, 1)
    this.cover.holder(spot)?.take(null, null)
    this.cover.invalidate(spot)
  }

  /** Takes in `member`, an attacker, in the half after the last one's. */
  join(member) {
    member.half = this.members.length % 2
    this.members.push(member)
  }

  /** Whether `member` may run now: none of the other half is on the move. */
  covered(member) {
    return !this.members.some(other => other.half !== member.half && other.running)
  }

  /** The index of the first line that holds, or the number of lines once all are taken. */
  get front() {
    const index = this.lines.findIndex(line => line.filter(enemy => enemy.alive).length > line.length * assault.holds)
    return index < 0 ? this.lines.length : index
  }

  /** The middle of the living men of the line that holds in front, or null once all are taken. */
  get objective() {
    const living = this.lines[this.front]?.filter(enemy => enemy.alive)
    return living ? middle(living) : null
  }

  /** Where the line taken last stood, or null before the first falls. */
  get taken() {
    const { front } = this
    return front ? middle(this.lines[front - 1]) : null
  }
}

/**
 * An attacker of a `squad` who fights on his own: he goes forward in bounds, from cover to cover, firing from each at
 * the nearest living one of `enemies` in his reach that `sees(from, to)` finds in view; he closes on the line that
 * holds in front, and once it breaks he storms the ground it held and goes on at the next. He never falls back, waits
 * his turn for a cover another holds, and runs only while the other half of his squad covers him. In a squad with no
 * line to take he holds where he stands and fights from there, as a defender behind his cover. The body has `eye`,
 * `reach`, `gun`, `crouched`, `face(point)`, `steer({ ahead, running })` and `attack()`.
 */
export default class Assault {
  constructor(body, { squad, enemies, sees = () => true, random = Math.random }) {
    Object.assign(this, { body, squad, enemies, random })
    this.front = -1
    this.storming = false
    this.place = null
    this.spot = null
    this.resting = null
    squad.join(this)
    const seesEnemy = (_, enemy) => distance(body, enemy) < body.reach && sees(body.eye, enemy)
    this.fight = new SoldierAI(body, {
      id: squad.members.length - 1,
      profile: { range: body.reach },
      scene: { candidates: () => this.enemies, sees: seesEnemy, clearShot: seesEnemy, allowFire: () => true },
      actions: {
        fight: (dt, target) => {
          if (!target || body.swing || body.gun?.wait > 0 || !swingTo(body, body.eye, target, dt)) return
          aimAt(body, body.eye, target, random)
          body.attack()
        },
      },
    })
  }

  /** Whether he is on his way to his place. */
  get running() {
    return !this.body.dead && Boolean(this.place) && distance(this.place, this.body) > assault.arrive
  }

  /** Puts him at once behind the nearest cover, crouched, as a man already dug in when the fight begins. */
  takePosition() {
    const { body, squad } = this
    const { objective } = squad
    if (!objective) return
    this.front = squad.front
    this.take(this.nearestFree(spot => distance(spot.at, body)), objective)
    Object.assign(body, this.place)
    this.crouch(true)
  }

  /** Crouches the body, if it can. */
  crouch(down) {
    if ('crouched' in this.body) this.body.crouched = down
  }

  /** Takes `spot`, or none, and the place behind it from `from`, or `place` in the open. */
  take(spot, from, place = this.body) {
    if (spot && !this.squad.cover.claim(spot, this)) return
    if (this.spot && this.spot !== spot) this.squad.cover.release(this.spot, this)
    this.spot = spot
    if (!spot) {
      this.place = { x: place.x, z: place.z }
      return
    }
    const { at, radius } = spot
    const away = distance(at, from) || 1
    const out = radius + assault.behind
    this.fromSpot = { x: (at.x - from.x) / away * out, z: (at.z - from.z) / away * out }
    this.place = { x: at.x + this.fromSpot.x, z: at.z + this.fromSpot.z }
  }

  /** Keeps his place behind his spot where what it marks was pushed, as a wreck a tank shoves along. */
  followSpot() {
    const { spot, fromSpot, place } = this
    if (!spot) return
    place.x = spot.at.x + fromSpot.x
    place.z = spot.at.z + fromSpot.z
  }

  /** The free spot within a bound of him that `better(spot)` most, by `score`, lowest first. */
  nearestFree(score, better = () => true) {
    const { body } = this
    let best = null
    for (const spot of this.squad.spots)
      if (this.squad.cover.free(spot, this) && distance(spot.at, body) <= assault.bound && better(spot)
        && (!best || score(spot) < score(best))) best = spot
    return best
  }

  /**
   * His next bound toward `goal`, no nearer it than `close`, facing `facing`: the free cover a bound ahead nearest it,
   * or, where every cover ahead is held, his turn, or a bound across the open where there is none; whether he is as
   * near as he goes: at the cover nearest it, or there in the open.
   */
  nextBound(goal, facing, close = 0) {
    const { body } = this
    const own = distance(body, goal)
    // his own cover is where he is, never a bound ahead
    const ahead = spot => spot !== this.spot && distance(spot.at, goal) < own - 1 && distance(spot.at, goal) >= close
    const spot = this.nearestFree(spot => distance(spot.at, goal), ahead)
    if (spot) return this.take(spot, facing)
    if (this.squad.spots.some(spot => ahead(spot) && distance(spot.at, body) <= assault.bound)) return false
    if (own <= close + (this.spot ? assault.dash : assault.arrive)) return true
    const step = Math.min(assault.bound, own - close) / own
    this.take(null, null, { x: body.x + (goal.x - body.x) * step, z: body.z + (goal.z - body.z) * step })
  }

  update(dt) {
    const { body, squad } = this
    if (body.dead) return this.end()
    const { front, objective, taken } = squad
    if (front !== this.front) {
      // the line before him broke: he storms the ground it held
      this.front = front
      this.storming = Boolean(taken)
      this.resting = 0
    }
    if (!this.place) this.take(null, null)
    this.followSpot()

    if (this.running) {
      this.resting = null
      this.fight.reconsider('moving-to-cover')
      this.crouch(false)
      body.face(this.place)
      return body.steer({ ahead: 1, running: true })
    }
    body.steer()
    this.crouch(true)
    this.fight.update(dt)
    if (this.resting === null) {
      const [least, most] = assault.rest
      this.resting = least + this.random() * (most - least)
    }
    this.resting -= dt
    if (this.resting > 0) return
    // he waits for the other half to reach cover and cover him
    if (!squad.covered(this)) return
    this.resting = null
    if (this.storming) {
      if (this.nextBound(taken, objective ?? taken)) this.storming = false
    } else if (objective) this.nextBound(objective, objective, assault.close)
  }

  end() {
    if (this.fight.ended) return
    this.fight.end()
    this.take(null, null)
  }
}
