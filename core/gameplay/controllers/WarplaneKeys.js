/**
 * Flies a warplane from a player's input, which the scene makes: the arrows move it across and up, attack uses its
 * weapon, `attack`, which drops a bomber's bombs, and the second attack holds the fire of its `guns`, if it has them.
 */
export default class WarplaneKeys {
  constructor(body, input, { guns = null, attack = () => body.dropBomb() } = {}) {
    Object.assign(this, { body, input, guns, attack })
  }

  update() {
    const { body, input, guns } = this
    const way = (more, less) => (more ? 1 : 0) - (less ? 1 : 0)
    body.steer({ across: way(input.right, input.left), climb: way(input.up, input.down) })
    if (input.attack) this.attack()
    if (guns) guns.firing = !body.landing && Boolean(input.attack2)
  }

  end() {
    this.input.end?.()
  }
}
