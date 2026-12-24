import WalkKeys from './WalkKeys.js'

/** The kinds of attack a key can start, in the order they are checked. */
const attacks = ['attack', 'attack2', 'special']

/**
 * Leads a character from a player's input: it walks as `WalkKeys` walks it, and the attack keys swing; one that
 * crouches stands up to swing, but to fire crouched.
 */
export default class CharacterKeys extends WalkKeys {
  update(dt) {
    super.update(dt)
    const { body, input } = this
    if (body.dead) return
    // a key is read only for an attack the character has, so a game is not reported for a touch button it needs none of
    const heldKind = attacks.find(name => body.acts.includes(name) && input[name])
    const tapped = input.consumeTapAttack?.()
    const kind = heldKind || (tapped && body.acts.includes('attack') ? 'attack' : null)
    // fired crouched, it stays down
    if ((kind || body.swing && body.swing.kind !== 'crouchAttack') && 'crouched' in body) body.crouched = false
    if (kind) body.attack(kind)
  }
}
