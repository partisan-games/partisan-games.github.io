import Body from '../Body.js'
import { toughness } from '../../durability.js'

/** It stands, or it lies destroyed. */
const states = {
  idle: {},
  dead: {},
}

/**
 * A building on the ground, its hit box `size` with `x, y, z` its middle: a factory, a civil house, a warehouse or a
 * tower, as its `kind` says, as tough as a building of `durability` unless told otherwise. It does nothing; it only
 * stands until it is destroyed.
 */
export default class Building extends Body {
  constructor({ kind = 'building', ...rest } = {}) {
    super({ ...toughness('building'), ...rest, states })
    this.kind = kind
  }

  setState(name) {
    if (this.alive || name === 'dead') super.setState(name)
  }
}
