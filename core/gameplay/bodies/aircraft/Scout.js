import Body from '../Body.js'
import { advanceCrash, placeWreck } from './wreck.js'
import { toughness } from '../../durability.js'
import modelStatistics from '../../../../data/modelStatistics.json' with { type: 'json' }
import { landing, mayEnter, staticState } from './planeStates.js'

/**
 * A Fieseler Storch: its slow level speed in metres a second; it is as tough as a light plane of `durability`.
 * Sized in the scale of the Kluz planes, from its 780 × 304 px picture.
 */
export const scout = { speed: 7.3, size: { length: 7.2, height: 2.8, width: 7.2 } }

/** The spotter flies level where it is put; set to land, it glides down and rolls to a stop; shot down, it falls and crashes. */
const cruising = { update: plane => plane.cruise() }

const states = {
  idle: cruising,
  move: cruising,
  static: staticState,
  land: landing(() => scout.speed),
  dead: {},
}

/**
 * An unarmed spotter plane, facing right (yaw 0) or left (yaw π). Its wreck crashes on `groundAt(x)` and
 * `onCrash(point)` destroys what it hits.
 */
export default class Scout extends Body {
  constructor({ groundAt = () => 0, onCrash = () => {}, ...rest } = {}) {
    super({ size: scout.size, ...toughness('lightPlane'), initial: 'move', ...rest, states, wreckState: true })
    this.physical = modelStatistics.storch
    Object.assign(this, { groundAt, onCrash })
    this.crashed = false
  }

  /** The way it flies: 1 right, -1 left. */
  get forward() {
    return Math.cos(this.yaw) < 0 ? -1 : 1
  }

  face(way) {
    this.yaw = way < 0 ? Math.PI : 0
  }

  setState(name) {
    if (!mayEnter(this, name)) return
    if (name === 'wreck') placeWreck(this)
    super.setState(name)
  }

  /** It flies level the way it faces. */
  cruise() {
    this.pitch = 0
    this.vx = this.forward * scout.speed
    this.vy = 0
  }

  /** A shot down Storch keeps flying on as it falls. */
  update(dt) {
    if (this.dead) advanceCrash(this, dt, step => super.update(step))
    else super.update(dt)
  }
}
