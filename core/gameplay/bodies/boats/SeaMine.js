import Body from '../Body.js'
import { hullEntry } from '../projectiles/hits.js'
import { hits, toughness } from '../../durability.js'

export const seaMine = { radius: .6, damage: hits.bomb.damage }

/**
 * A floating contact mine, as tough as a mine of `durability`, which bursts with a bomb's force; the scene decides
 * which passing hulls may set it off.
 */
export default class SeaMine extends Body {
  constructor(options = {}) {
    super({ size: { length: 1.2, height: 1.2, width: 1.2 }, ...toughness('mine'), ...options,
      states: { idle: {}, dead: {} } })
  }

  hitTime(start, end) {
    return hullEntry({ start, end }, this)
  }
}
