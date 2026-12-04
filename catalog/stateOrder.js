/**
 * The order of a block's state and action buttons, the same for every block (owner, 2026-12-01): rest, movement,
 * standing parked and landing, stance, preparing, attacks, being hit and the end. A variant (`crouchAttack`,
 * `aimWalk`, `commanderHit`) stands right after its standard name, a name of the block's own before the hit; names of
 * one rank keep the block's order.
 */
const standardOrder = ['idle', 'move', 'walk', 'run', 'drive', 'parked', 'land', 'jump', 'crouch', 'kneel', 'standUp',
  'aim', 'load', 'attack', 'attack2', 'special', 'salute', 'hit', 'dead', 'wreck']

const own = standardOrder.indexOf('hit') - .5

function rank(name) {
  const at = standardOrder.indexOf(name)
  if (at >= 0) return at
  const base = standardOrder.indexOf(name.match(/[A-Z][a-z]*$/)?.[0].toLowerCase())
  return base >= 0 ? base + .5 : own
}

/** The items in the standard order of their names. */
export const inStandardOrder = (items, nameOf = item => item) =>
  [...items].sort((a, b) => rank(nameOf(a)) - rank(nameOf(b)))
